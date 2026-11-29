/* ==========================================================
   QUIZBALLON DAILY V9.4

   - 650 basisvragen
   - 13 categorieën
   - 10 vragen per dag
   - 6 t/m 9 verschillende categorieën
   - Maximaal 2 vragen per categorie
   - 10 dagen geen herhaling
   - 1 lettervraag en 9 gewone vragen
   - Centrale antwoord-loader
   - Uitgebreide dierendatabase
   - Nieuwe vraagafhankelijke puntentelling
   - Behoud van bestaande dagresultaten
   - Alleen benodigde antwoordbanken laden
========================================================== */

(function () {

  "use strict";

  /* ========================================================
     1. INSTELLINGEN
  ======================================================== */

  const TZ = "Europe/Amsterdam";

  const DAILY_COUNT = 10;
  const BLOCK_DAYS = 10;
  const MIN_CATEGORIES = 6;
  const MAX_CATEGORIES = 9;

  const EPOCH =
    Date.UTC(2026, 10, 27) / 86400000;

  const STORAGE = "quizballon-daily-result-v1";

  // Oude versie behouden voor dezelfde dagplanning.

  const VERSION = "QB650-2026-11-27-1";

  const DATA_VERSION = "9.4.0";

  const QUESTIONS = window.QB650_QUESTIONS;

  const BY_CATEGORY = window.QB650_BY_CATEGORY;

  const LOADER = window.QUIZBALLON_ANTWOORD_LOADER;

  const ui = {

    start: document.getElementById("start-button"),

    restart: document.getElementById("restart-button"),

    home: document.getElementById("home-button"),

    quit: document.getElementById("quit-button"),

    startScreen: document.getElementById("start-screen"),

    end: document.getElementById("end-screen"),

    date: document.getElementById("daily-date"),

    description: document.getElementById("daily-description"),

    status: document.getElementById("daily-status"),

    countdown: document.getElementById("daily-countdown"),

    endMessage: document.getElementById("daily-end-message"),

    endScore: document.getElementById("end-score"),

    endHeight: document.getElementById("end-height"),

    endCorrect: document.getElementById("end-correct")

  };


  /* ========================================================
     2. FOUTAFHANDELING
  ======================================================== */

  function fail(message) {

    console.error(

      "QuizBallon Daily V9.4: " + message

    );

    if (ui.description) {

      ui.description.textContent =

        "Daily tijdelijk niet beschikbaar: " +

        message;

    }

    if (ui.start) {

      ui.start.disabled = true;

    }

    if (ui.restart) {

      ui.restart.disabled = true;

    }

    if (ui.status) {

      ui.status.textContent = "NIET BESCHIKBAAR";

    }

  }


  /* ========================================================
     3. VRAGENBANK CONTROLEREN
  ======================================================== */

  if (

    !Array.isArray(QUESTIONS) ||

    QUESTIONS.length !== 650 ||

    !BY_CATEGORY ||

    Object.keys(BY_CATEGORY).length !== 13

  ) {

    fail("De basisvragenbank is niet volledig geladen.");

    return;

  }

  if (!ui.start || !ui.end || !ui.endScore) {

    fail("Vereiste HTML-elementen ontbreken.");

    return;

  }

  if (!LOADER) {

    fail("De centrale antwoord-loader ontbreekt.");

    return;

  }


  /* ========================================================
     4. DETERMINISTISCHE RANDOM GENERATOR
  ======================================================== */

  function hash(value) {

    let h = 2166136261;

    for (let i = 0; i < value.length; i++) {

      h ^= value.charCodeAt(i);

      h = Math.imul(h, 16777619);

    }

    return h >>> 0;

  }


  function rng(seed) {

    let x = seed >>> 0;

    return function () {

      x += 0x6d2b79f5;

      let t = x;

      t = Math.imul(t ^ (t >>> 15), t | 1);

      t ^= t + Math.imul(t ^ (t >>> 7), t | 61);

      return (

        ((t ^ (t >>> 14)) >>> 0) /

        4294967296

      );

    };

  }


  function shuffle(list, seed) {

    const result = list.slice();

    const rand = rng(seed);

    for (let i = result.length - 1; i > 0; i--) {

      const j = Math.floor(rand() * (i + 1));

      [result[i], result[j]] =

        [result[j], result[i]];

    }

    return result;

  }


  /* ========================================================
     5. NEDERLANDSE DATUM EN TIJD
  ======================================================== */

  function dutchDate(date) {

    return new Intl.DateTimeFormat("sv-SE", {

      timeZone: TZ,

      year: "numeric",

      month: "2-digit",

      day: "2-digit"

    }).format(date || new Date());

  }


  function numberOfDay(key) {

    const [y, m, d] = key.split("-").map(Number);

    return Math.floor(

      Date.UTC(y, m - 1, d) / 86400000

    );

  }


  function keyOfDay(number) {

    return new Date(

      number * 86400000

    ).toISOString().slice(0, 10);

  }


  /* ========================================================
     6. CATEGORIEËN VOORBEREIDEN
  ======================================================== */

  const categoryNames =

    Object.keys(BY_CATEGORY).sort();

  const pools = {};

  categoryNames.forEach(function (name) {

    if (BY_CATEGORY[name].length !== 50) {

      throw Error("Geen 50 vragen in " + name);

    }

    pools[name] = shuffle(

      BY_CATEGORY[name].slice().sort(

        function (a, b) {

          return a.id.localeCompare(b.id);

        }

      ),

      hash(VERSION + "|pool|" + name)

    );

  });


  /* ========================================================
     7. DAGELIJKSE CATEGORIEVERDELING
  ======================================================== */

  function categorySlots(day) {

    const key = keyOfDay(day);

    const order = shuffle(

      categoryNames,

      hash(VERSION + "|cats|" + key)

    );

    const count = MIN_CATEGORIES +

      (

        hash(VERSION + "|count|" + key) %

        (MAX_CATEGORIES - MIN_CATEGORIES + 1)

      );

    const chosen = order.slice(0, count);

    const extras = shuffle(

      chosen,

      hash(VERSION + "|extra|" + key)

    ).slice(0, DAILY_COUNT - count);

    return shuffle(

      chosen.concat(extras),

      hash(VERSION + "|slots|" + key)

    );

  }


  /* ========================================================
     8. DAGPLANNING EN HERHALINGSBLOKKADE
  ======================================================== */

  const used = {};

  categoryNames.forEach(function (name) {

    used[name] = 0;

  });

  const planCache = new Map();

  let highestBuilt = EPOCH - 1;


  function ensurePlan(day) {

    if (!Number.isInteger(day) || day < EPOCH) {

      throw Error(

        "Daily ondersteunt datums vanaf 2026-11-27."

      );

    }

    for (

      let d = highestBuilt + 1;

      d <= day;

      d++

    ) {

      const slots = categorySlots(d);

      const entry = slots.map(function (category) {

        const pool = pools[category];

        const question =

          pool[used[category] % pool.length];

        used[category]++;

        return {

          category: category,

          id: question.id,

          question: question

        };

      });

      planCache.set(d, entry);

      highestBuilt = d;

    }

    return planCache.get(day);

  }


  /* ========================================================
     9. LETTERVRAGEN
  ======================================================== */

  function letters(value) {

    return String(value || "")

      .normalize("NFD")

      .replace(/[\u0300-\u036f]/g, "")

      .toLowerCase()

      .replace(/[^a-z]/g, "");

  }


  const RULES = [

    {

      name: "de naam heeft minstens 5 letters",

      test: function (n) {

        return letters(n).length >= 5;

      }

    },

    {

      name: "de naam heeft minstens 6 letters",

      test: function (n) {

        return letters(n).length >= 6;

      }

    },

    {

      name: "de naam bevat de letter A",

      test: function (n) {

        return letters(n).includes("a");

      }

    },

    {

      name: "de naam bevat de letter E",

      test: function (n) {

        return letters(n).includes("e");

      }

    },

    {

      name: "de naam bevat de letter O",

      test: function (n) {

        return letters(n).includes("o");

      }

    },

    {

      name: "de naam bevat minstens 2 klinkers",

      test: function (n) {

        return (

          letters(n).match(/[aeiou]/g) || []

        ).length >= 2;

      }

    },

    {

      name: "de naam begint met een medeklinker",

      test: function (n) {

        return /^[bcdfghjklmnpqrstvwxyz]$/.test(

          letters(n).charAt(0)

        );

      }

    },

    {

      name: "de naam eindigt op een medeklinker",

      test: function (n) {

        return /[bcdfghjklmnpqrstvwxyz]$/.test(

          letters(n)

        );

      }

    }

  ];


  /* ========================================================
     10. LETTERVRAAG OPBOUWEN

     De oorspronkelijke letterregel blijft behouden.

     Eerst worden de nieuwe antwoorden geladen.
     Daarna wordt de letterregel toegepast.

     Ook synoniemen moeten aan de letterregel voldoen.
  ======================================================== */

  function makeLetterQuestion(

    question,

    dayKey,

    fixedRuleName = null

  ) {

    const rules = fixedRuleName

      ? RULES.filter(function (rule) {

          return rule.name === fixedRuleName;

        })

      : shuffle(

          RULES,

          hash(

            VERSION +

            "|rules|" +

            dayKey +

            "|" +

            question.id

          )

        );

    for (const rule of rules) {

      const accepted = question.answers.filter(

        function (answer) {

          return rule.test(answer.answer);

        }

      );

      if (accepted.length < 4) {

        continue;

      }

      const copy = accepted.map(

        function (answer) {

          return {

            ...answer,

            aliases: (answer.aliases || [])

              .filter(rule.test),

            isRocket: false,

            points: Math.min(

              99,

              Number(answer.points) || 10

            )

          };

        }

      );

      const originalRocket = question.answers.find(

        function (answer) {

          return (

            answer.isRocket &&

            rule.test(answer.answer)

          );

        }

      );

      const rocket =

        (

          originalRocket &&

          copy.find(function (answer) {

            return (

              answer.answer ===

              originalRocket.answer

            );

          })

        ) ||

        copy.reduce(function (a, b) {

          return a.points >= b.points

            ? a

            : b;

        });

      rocket.points = 100;

      rocket.isRocket = true;

      return {

        ...question,

        isLetterQuestion: true,

        letterRuleName: rule.name,

        question:

          question.question.replace(

            /[.!?\s]+$/,

            ""

          ) +

          ". Extra eis: " +

          rule.name +

          ".",

        hint:

          "Alleen antwoorden die voldoen aan de extra lettereis tellen mee.",

        answers: copy

      };

    }

    return null;

  }


  /* ========================================================
     11. DAGVRAGEN SELECTEREN
  ======================================================== */

  function select(key) {

    const day = numberOfDay(key);

    const base = ensurePlan(day);

    const items = base.map(function (entry) {

      return {

        id: entry.id,

        category: entry.category,

        question: entry.question

      };

    });

    const eligible = shuffle(

      items.map(function (item, index) {

        return {

          index: index,

          question: makeLetterQuestion(

            item.question,

            key

          )

        };

      }).filter(function (item) {

        return item.question !== null;

      }),

      hash(VERSION + "|letter|" + key)

    );

    if (!eligible.length) {

      throw Error(

        "Geen geschikte lettervraag op " + key

      );

    }

    const winner = eligible[0];

    items[winner.index].question =

      winner.question;

    return items;

  }


  /* ========================================================
     12. DAGPLANNING CONTROLEREN
  ======================================================== */

  function verify(key) {

    const day = numberOfDay(key);

    const today = select(key);

    if (today.length !== DAILY_COUNT) {

      return false;

    }

    const ids = new Set(

      today.map(function (item) {

        return item.id;

      })

    );

    const counts = {};

    today.forEach(function (item) {

      counts[item.category] =

        (counts[item.category] || 0) + 1;

    });

    const categoryCount =

      Object.keys(counts).length;

    if (

      ids.size !== DAILY_COUNT ||

      categoryCount < MIN_CATEGORIES ||

      categoryCount > MAX_CATEGORIES ||

      Object.values(counts).some(

        function (number) {

          return number > 2;

        }

      )

    ) {

      return false;

    }

    if (

      today.filter(function (item) {

        return item.question.isLetterQuestion;

      }).length !== 1

    ) {

      return false;

    }

    for (

      let offset = 1;

      offset <= BLOCK_DAYS;

      offset++

    ) {

      if (day - offset < EPOCH) {

        break;

      }

      const previous = ensurePlan(day - offset);

      if (

        previous.some(function (item) {

          return ids.has(item.id);

        })

      ) {

        return false;

      }

    }

    return true;

  }


  /* ========================================================
     13. CENTRALE ANTWOORDBANK AANSLUITEN

     Alleen de benodigde antwoordbanken worden geladen.

     Normale vragen krijgen de volledige antwoordbank.

     Lettervragen krijgen dezelfde uitgebreide bank,
     maar gefilterd op de oorspronkelijke letterregel.
  ======================================================== */

  const baseById = new Map(

    QUESTIONS.map(function (question) {

      return [question.id, question];

    })

  );


  async function prepareDailyQuestions(

    selected,

    dayKey

  ) {

    return Promise.all(

      selected.map(async function (item) {

        const question = item.question;

        if (!LOADER.ondersteunt(question)) {

          return item;

        }

        // Normale vraag.

        if (!question.isLetterQuestion) {

          const prepared =

            await LOADER.bereidVraagVoor(question);

          return {

            ...item,

            question: prepared

          };

        }

        // Lettervraag.

        const original = baseById.get(item.id);

        if (!original) {

          throw new Error(

            "Basisvraag ontbreekt: " + item.id

          );

        }

        const expanded =

          await LOADER.bereidVraagVoor(original);

        const letterQuestion = makeLetterQuestion(

          expanded,

          dayKey,

          question.letterRuleName

        );

        if (!letterQuestion) {

          throw new Error(

            "Lettervraag kon niet worden opgebouwd: " +

            item.id

          );

        }

        return {

          ...item,

          question: {

            ...letterQuestion,

            answerCount:

              letterQuestion.answers.length,

            rocketCount:

              letterQuestion.answers.filter(

                function (answer) {

                  return answer.isRocket;

                }

              ).length

          }

        };

      })

    );

  }


  /* ========================================================
     14. SPELSTATUS
  ======================================================== */

  const todayKey = dutchDate();

  let startedKey = null;

  let completed = null;

  let endWasActive = false;

  let ready = false;


  function readCompletion() {

    try {

      const result = JSON.parse(

        localStorage.getItem(STORAGE) || "null"

      );

      return result && result.date === todayKey

        ? result

        : null;

    } catch (error) {

      return null;

    }

  }


  function isDone() {

    return Boolean(completed);

  }


  /* ========================================================
     15. DAGELIJKSE COUNTDOWN
  ======================================================== */

  function clock() {

    const result = {

      hour: 0,

      minute: 0,

      second: 0

    };

    new Intl.DateTimeFormat("en-GB", {

      timeZone: TZ,

      hour: "2-digit",

      minute: "2-digit",

      second: "2-digit",

      hourCycle: "h23"

    }).formatToParts(new Date())

      .forEach(function (part) {

        if (part.type in result) {

          result[part.type] = Number(part.value);

        }

      });

    return result;

  }


  function timeRemaining() {

    const c = clock();

    const n =

      86400 -

      c.hour * 3600 -

      c.minute * 60 -

      c.second;

    return [

      Math.floor(n / 3600),

      Math.floor(n % 3600 / 60),

      n % 60

    ].map(function (value) {

      return String(value).padStart(2, "0");

    }).join(":");

  }


  /* ========================================================
     16. KNOPTEKST
  ======================================================== */

  function buttonText(button, value) {

    if (!button) {

      return;

    }

    button.replaceChildren(

      document.createTextNode(value + " ")

    );

    const arrow = document.createElement("span");

    arrow.textContent = "↗";

    button.appendChild(arrow);

  }


  /* ========================================================
     17. STARTSCHERM BIJWERKEN
  ======================================================== */

  function updateHome() {

    if (ui.date) {

      ui.date.textContent =

        new Intl.DateTimeFormat("nl-NL", {

          timeZone: TZ,

          weekday: "long",

          day: "numeric",

          month: "long",

          year: "numeric"

        }).format(new Date());

    }

    if (ui.countdown) {

      ui.countdown.textContent = timeRemaining();

    }

    if (ui.status) {

      ui.status.textContent = isDone()

        ? "VOLTOOID ✓"

        : ready

          ? "BESCHIKBAAR"

          : "LADEN...";

      ui.status.classList.toggle(

        "completed",

        isDone()

      );

    }

    if (ui.description) {

      ui.description.textContent = isDone()

        ? "Vandaag gespeeld: " +

          (completed.score || 0) +

          " punten. Morgen nieuwe vragen!"

        : ready

          ? "10 verrassende vragen uit 13 onderwerpen. Minstens 6 categorieën per dag en 10 dagen geen herhaling."

          : "De vragen en antwoordbanken worden voorbereid.";

    }

    ui.start.disabled = !ready || isDone();

    if (ui.restart) {

      ui.restart.disabled = !ready || isDone();

    }

    buttonText(

      ui.start,

      isDone()

        ? "MORGEN WEER SPELEN"

        : ready

          ? "START DE DAGELIJKSE VLUCHT"

          : "VRAGEN LADEN..."

    );

    buttonText(

      ui.restart,

      "MORGEN WEER SPELEN"

    );

  }


  /* ========================================================
     18. DAGRESULTATEN OPSLAAN
  ======================================================== */

  function recordEnd() {

    const active =

      ui.end.classList.contains("active");

    if (!active) {

      endWasActive = false;

      return;

    }

    if (endWasActive) {

      return;

    }

    endWasActive = true;

    if (startedKey !== todayKey || isDone()) {

      return;

    }

    const scoreText = (

      ui.endScore.textContent || ""

    ).replace(/[^0-9]/g, "");

    const score = Number(scoreText);

    if (!Number.isFinite(score)) {

      return;

    }

    completed = {

      date: todayKey,

      score: score,

      height: (

        ui.endHeight &&

        ui.endHeight.textContent ||

        ""

      ).trim(),

      correct: (

        ui.endCorrect &&

        ui.endCorrect.textContent ||

        ""

      ).trim(),

      completedAt: new Date().toISOString(),

      dailyVersion: VERSION,

      answerDataVersion: DATA_VERSION

    };

    try {

      localStorage.setItem(

        STORAGE,

        JSON.stringify(completed)

      );

    } catch (error) {

      console.warn(

        "Daily kon niet worden opgeslagen.",

        error

      );

    }

    startedKey = null;

    if (ui.endMessage) {

      ui.endMessage.textContent =

        "📅 Daily voltooid! Morgen om 00.00 uur Nederlandse tijd nieuwe vragen.";

    }

    updateHome();

  }


  /* ========================================================
     19. SPEL STARTEN
  ======================================================== */

  function startListener(event) {

    if (!ready || isDone()) {

      event.preventDefault();

      event.stopImmediatePropagation();

      return;

    }

    startedKey = todayKey;

  }


  /* ========================================================
     20. TIJD BIJHOUDEN
  ======================================================== */

  function tick() {

    if (dutchDate() !== todayKey) {

      window.location.reload();

      return;

    }

    if (ui.countdown) {

      ui.countdown.textContent =

        timeRemaining();

    }

  }


  /* ========================================================
     21. DEBUG EN CONTROLES
  ======================================================== */

  window.QUIZBALLON_DAILY_DEBUG = {

    version: VERSION,

    dataVersion: DATA_VERSION,

    totalUnique: 650,

    categories: 13,


    selectDate: function (key) {

      return select(key).map(function (item) {

        return {

          category: item.category,

          id: item.id,

          question: item.question.question

        };

      });

    },


    historyOK: verify,


    compare: function (a, b) {

      const first = new Set(

        select(a).map(function (item) {

          return item.id;

        })

      );

      return select(b)

        .filter(function (item) {

          return first.has(item.id);

        })

        .map(function (item) {

          return item.id;

        });

    },


    simulate: function (startKey, days) {

      const output = {

        tested: 0,

        errors: []

      };

      const first = numberOfDay(startKey);

      for (let i = 0; i < days; i++) {

        const key = keyOfDay(first + i);

        if (!verify(key)) {

          output.errors.push(key);

        }

        output.tested++;

      }

      return output;

    },


    loadedQuestions: function () {

      return (

        window.QUIZBALLON_EXPANDED_QUESTIONS || []

      ).map(function (question) {

        return {

          id: question.id,

          question: question.question,

          answers: question.answers.length,

          centralBank:

            question.qbCentraleAntwoorden === true,

          letterQuestion:

            question.isLetterQuestion === true,

          rockets: question.answers.filter(

            function (answer) {

              return answer.isRocket === true;

            }

          ).length

        };

      });

    },


    loaderStats: function () {

      return LOADER.statistieken();

    }

  };


  /* ========================================================
     22. DAILY INITIALISEREN
  ======================================================== */

  async function initializeDaily() {

    try {

      completed = readCompletion();

      ready = false;

      updateHome();

      // Voorkom starten voordat alle antwoorden klaarstaan.

      ui.start.addEventListener(

        "click",

        startListener,

        true

      );

      if (ui.restart) {

        ui.restart.addEventListener(

          "click",

          startListener,

          true

        );

      }

      // Controleer de oorspronkelijke dagplanning.

      if (!verify(todayKey)) {

        throw new Error(

          "Controle op verdeling of 10-dagenblokkade is mislukt."

        );

      }

      const selected = select(todayKey);

      // Laad de nieuwe antwoordbanken.

      const prepared = await prepareDailyQuestions(

        selected,

        todayKey

      );

      if (dutchDate() !== todayKey) {

        window.location.reload();

        return;

      }

      // Controleer de uiteindelijke dagvragen.

      if (prepared.length !== DAILY_COUNT) {

        throw new Error(

          "Onjuist aantal dagvragen."

        );

      }

      const letterCount = prepared.filter(

        function (item) {

          return item.question.isLetterQuestion;

        }

      ).length;

      if (letterCount !== 1) {

        throw new Error(

          "De Daily moet precies één lettervraag hebben."

        );

      }

      // Definitieve vragen doorgeven aan script.js.

      window.QUIZBALLON_EXPANDED_QUESTIONS =

        prepared.map(function (item) {

          return item.question;

        });

      // Dagelijkse informatie bewaren.

      window.QUIZBALLON_DAILY_INFO = {

        date: todayKey,

        version: VERSION,

        dataVersion: DATA_VERSION,

        uniqueBaseQuestions: 650,

        topics: prepared.map(function (item) {

          return item.id;

        }),

        questions: prepared.map(function (item) {

          return item.question.question;

        }),

        letterQuestionCount: letterCount,

        categories: [

          ...new Set(

            prepared.map(function (item) {

              return item.category;

            })

          )

        ],

        centralQuestionCount: prepared.filter(

          function (item) {

            return (

              item.question.qbCentraleAntwoorden === true

            );

          }

        ).length

      };

      // Resultaten automatisch registreren.

      new MutationObserver(recordEnd).observe(

        ui.end,

        {

          attributes: true,

          attributeFilter: ["class"]

        }

      );

      document.addEventListener(

        "visibilitychange",

        function () {

          if (

            document.visibilityState === "visible"

          ) {

            tick();

          }

        }

      );

      setInterval(tick, 1000);

      // Alle antwoordbanken staan klaar.

      ready = true;

      updateHome();

      console.log(

        "🎈 QuizBallon Daily V9.4 actief."

      );

      console.log(

        "✅ Centrale antwoord-loader aangesloten."

      );

      console.log(

        "✅ Uitgebreide dierendatabase beschikbaar."

      );

      console.log(

        "✅ Nieuwe puntentelling actief."

      );

      console.log(

        "✅ Dagplanning en letterregels behouden."

      );

      console.table(

        window.QUIZBALLON_DAILY_DEBUG.loadedQuestions()

      );

    } catch (error) {

      ready = false;

      fail(error.message);

    }

  }


  /* ========================================================
     23. STARTEN
  ======================================================== */

  initializeDaily();

})();
