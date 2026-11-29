/* ============================================================
   QUIZBALLON V9.4.1
   UNIVERSELE ANTWOORD-LOADER

   - Centrale antwoordendatabase
   - Vaste vraag-ID's
   - Antwoorden laden wanneer nodig
   - Synoniemen
   - Vraagafhankelijke puntentelling
   - Raketantwoorden
   - Typefoutcorrectie zoals in Daily
   - Maximaal drie suggesties
   - Uitbreidbaar naar toekomstige categorieën
============================================================ */

(function () {

  "use strict";

  const VERSION = "9.4.1";

  const MAX_SUGGESTIONS = 3;

  /* ==========================================================
     1. INSTELLINGEN
  ========================================================== */

  const basisURL = new URL(
    "./antwoorden/gebouwd/",
    document.currentScript.src
  );

  const categorieen = new Map([
    ["dieren", "dieren"]
  ]);

  const cache = new Map();

  const actieveDownloads = new Map();

  const antwoordIndexen = new WeakMap();

  const suggestieIndexen = new WeakMap();


  /* ==========================================================
     2. ANTWOORDEN NORMALISEREN
  ========================================================== */

  function normaliseer(tekst) {

    return String(tekst ?? "")

      .normalize("NFKD")

      .replace(/[\u0300-\u036f]/g, "")

      .toLowerCase()

      .replace(/ß/g, "ss")

      .replace(/æ/g, "ae")

      .replace(/œ/g, "oe")

      .replace(/[^a-z0-9]/g, "");

  }


  /* ==========================================================
     3. DAILY NORMALISATIE

     Dezelfde normalisatie die de Daily gebruikt
     voor het berekenen van typefouten.
  ========================================================== */

  function normaliseerSuggestie(value) {

    if (typeof value !== "string") {

      return "";

    }

    return value

      .normalize("NFD")

      .replace(/[\u0300-\u036f]/g, "")

      .toLowerCase()

      .replace(/['’‘`]/g, "")

      .replace(/[-–—_]/g, " ")

      .replace(/[.,!?;:()]/g, " ")

      .replace(/\s+/g, " ")

      .trim();

  }


  /* ==========================================================
     4. VRAAG-ID HERKENNEN
  ========================================================== */

  function herkenVraag(vraag) {

    if (!vraag) {

      return null;

    }

    const id = typeof vraag === "string"

      ? vraag

      : (
          vraag.baseQuestionId ||
          vraag.id ||
          vraag.topicId ||
          ""
        );

    const match = String(id).match(

      /^qb650-([a-z0-9-]+)-(\d{2})$/i

    );

    if (!match) {

      return null;

    }

    const categorie = match[1].toLowerCase();

    const nummer = Number(match[2]);

    if (!categorieen.has(categorie)) {

      return null;

    }

    if (nummer < 1 || nummer > 50) {

      return null;

    }

    return {

      id:

        "qb650-" +

        categorie +

        "-" +

        String(nummer).padStart(2, "0"),

      categorie,

      nummer,

      map: categorieen.get(categorie),

      bestand:

        String(nummer).padStart(2, "0") +

        ".json"

    };

  }


  /* ==========================================================
     5. VRAAG ONDERSTEUND?
  ========================================================== */

  function ondersteunt(vraag) {

    return herkenVraag(vraag) !== null;

  }


  /* ==========================================================
     6. ANTWOORDBANK CONTROLEREN
  ========================================================== */

  function controleerBank(data, verwacht) {

    if (

      !data ||

      data.id !== verwacht.id ||

      !Array.isArray(data.answers) ||

      data.answers.length === 0

    ) {

      throw new Error(

        "Ongeldige antwoordbank: " +

        verwacht.id

      );

    }

    for (const antwoord of data.answers) {

      if (

        !antwoord ||

        typeof antwoord.answer !== "string" ||

        !antwoord.answer.trim()

      ) {

        throw new Error(

          "Ongeldig antwoord in " +

          verwacht.id

        );

      }

      if (

        !Number.isInteger(antwoord.points) ||

        antwoord.points < 10 ||

        antwoord.points > 100

      ) {

        throw new Error(

          "Ongeldige punten voor: " +

          antwoord.answer

        );

      }

      if (

        (antwoord.isRocket === true) !==

        (antwoord.points === 100)

      ) {

        throw new Error(

          "Ongeldig raketantwoord: " +

          antwoord.answer

        );

      }

    }

    return data;

  }


  /* ==========================================================
     7. ANTWOORDBANK LADEN
  ========================================================== */

  async function laad(vraag) {

    const info = herkenVraag(vraag);

    if (!info) {

      return null;

    }

    if (cache.has(info.id)) {

      return cache.get(info.id);

    }

    if (actieveDownloads.has(info.id)) {

      return actieveDownloads.get(info.id);

    }

    const download = (async function () {

      const url = new URL(

        info.map + "/" + info.bestand,

        basisURL

      );

      const response = await fetch(url.href, {

        cache: "no-cache"

      });

      if (!response.ok) {

        throw new Error(

          "Antwoordbank kon niet worden geladen: " +

          info.id +

          " (HTTP " +

          response.status +

          ")"

        );

      }

      const data = await response.json();

      const bank = controleerBank(

        data,

        info

      );

      cache.set(info.id, bank);

      return bank;

    })();

    actieveDownloads.set(info.id, download);

    try {

      return await download;

    } finally {

      actieveDownloads.delete(info.id);

    }

  }


  /* ==========================================================
     8. SYNONIEMEN OPHALEN
  ========================================================== */

  function haalAliases(antwoord) {

    if (Array.isArray(antwoord.aliases)) {

      return antwoord.aliases;

    }

    if (typeof antwoord.aliases === "string") {

      return antwoord.aliases

        .split("|")

        .map(alias => alias.trim())

        .filter(Boolean);

    }

    return [];

  }


  /* ==========================================================
     9. SNELLE ANTWOORDINDEX MAKEN
  ========================================================== */

  function maakIndex(antwoorden) {

    if (!Array.isArray(antwoorden)) {

      return new Map();

    }

    if (antwoordIndexen.has(antwoorden)) {

      return antwoordIndexen.get(antwoorden);

    }

    const index = new Map();

    // Eerst alle officiële hoofdnamen.

    for (const antwoord of antwoorden) {

      const sleutel = normaliseer(

        antwoord.answer

      );

      if (sleutel && !index.has(sleutel)) {

        index.set(sleutel, antwoord);

      }

    }

    // Daarna alle alternatieve namen.

    for (const antwoord of antwoorden) {

      const aliases = haalAliases(antwoord);

      for (const alias of aliases) {

        const sleutel = normaliseer(alias);

        if (sleutel && !index.has(sleutel)) {

          index.set(sleutel, antwoord);

        }

      }

    }

    antwoordIndexen.set(antwoorden, index);

    return index;

  }


  /* ==========================================================
     10. EXACT ANTWOORD CONTROLEREN
  ========================================================== */

  function zoekAntwoord(vraag, invoer) {

    if (

      !vraag ||

      !Array.isArray(vraag.answers)

    ) {

      return null;

    }

    const sleutel = normaliseer(invoer);

    if (!sleutel) {

      return null;

    }

    const index = maakIndex(vraag.answers);

    return index.get(sleutel) || null;

  }


  /* ==========================================================
     11. LEVENSHTEIN-AFSTAND

     Dezelfde berekening als in script.js.

     olifamt -> olifant = afstand 1
     flamingp -> flamingo = afstand 1
  ========================================================== */

  function levenshteinDistance(first, second) {

    if (first === second) {

      return 0;

    }

    if (!first.length) {

      return second.length;

    }

    if (!second.length) {

      return first.length;

    }

    let previous = [];

    for (let j = 0; j <= second.length; j++) {

      previous[j] = j;

    }

    for (let i = 1; i <= first.length; i++) {

      const current = [i];

      for (let j = 1; j <= second.length; j++) {

        const cost =

          first[i - 1] === second[j - 1]

            ? 0

            : 1;

        current[j] = Math.min(

          current[j - 1] + 1,

          previous[j] + 1,

          previous[j - 1] + cost

        );

      }

      previous = current;

    }

    return previous[second.length];

  }


  /* ==========================================================
     12. SUGGESTIEINDEX VOORBEREIDEN

     Namen hoeven hierdoor niet bij iedere
     typefout opnieuw genormaliseerd te worden.
  ========================================================== */

  function maakSuggestieIndex(antwoorden) {

    if (!Array.isArray(antwoorden)) {

      return [];

    }

    if (suggestieIndexen.has(antwoorden)) {

      return suggestieIndexen.get(antwoorden);

    }

    const index = [];

    antwoorden.forEach((antwoord, positie) => {

      const namen = [

        antwoord.answer,

        ...haalAliases(antwoord)

      ];

      const genormaliseerdeNamen = [

        ...new Set(

          namen

            .map(normaliseerSuggestie)

            .filter(Boolean)

        )

      ];

      index.push({

        antwoord,

        positie,

        namen: genormaliseerdeNamen

      });

    });

    suggestieIndexen.set(antwoorden, index);

    return index;

  }


  /* ==========================================================
     13. SLIMME TYPEFOUTSUGGESTIES

     Dezelfde selectiecriteria als Daily:

     - Minimaal 4 letters
     - Eén letter verschil
     - Gedeeltelijke namen vanaf 5 letters
     - Minimaal 60% van de volledige naam
     - Maximaal 3 suggesties

     Suggesties zijn nooit automatisch correct.
  ========================================================== */

  function zoekSuggesties(

    vraag,

    invoer,

    opties = {}

  ) {

    if (

      !vraag ||

      !Array.isArray(vraag.answers)

    ) {

      return [];

    }

    const input = normaliseerSuggestie(invoer);

    if (input.length < 4) {

      return [];

    }

    // Een exact geldig antwoord heeft geen suggestie nodig.

    if (zoekAntwoord(vraag, invoer)) {

      return [];

    }

    const index = maakSuggestieIndex(

      vraag.answers

    );

    const suggestions = [];

    const uitgesloten = new Set(

      Array.from(

        opties.gebruikteSleutels || []

      ).map(String)

    );

    for (const entry of index) {

      const sleutel = "a" + entry.positie;

      // In Duel mogen reeds gebruikte antwoorden
      // niet opnieuw worden voorgesteld.

      if (uitgesloten.has(sleutel)) {

        continue;

      }

      let bestMatch = Infinity;

      for (const candidate of entry.namen) {

        if (candidate === input) {

          continue;

        }

        const lengthDifference = Math.abs(

          candidate.length - input.length

        );

        // Eén letter verschil.

        if (lengthDifference <= 1) {

          const distance = levenshteinDistance(

            input,

            candidate

          );

          if (distance === 1) {

            bestMatch = Math.min(

              bestMatch,

              1

            );

          }

        }

        // Een duidelijk herkenbaar gedeelte
        // van een langere naam.

        if (

          input.length >= 5 &&

          candidate.startsWith(input) &&

          input.length >= candidate.length * 0.6

        ) {

          bestMatch = Math.min(

            bestMatch,

            2

          );

        }

        if (bestMatch === 1) {

          break;

        }

      }

      if (bestMatch === Infinity) {

        continue;

      }

      suggestions.push({

        answer: entry.antwoord.answer,

        key: sleutel,

        matchScore: bestMatch

      });

    }

    suggestions.sort(function (a, b) {

      if (a.matchScore !== b.matchScore) {

        return a.matchScore - b.matchScore;

      }

      return a.answer.localeCompare(

        b.answer,

        "nl"

      );

    });

    return suggestions.slice(

      0,

      MAX_SUGGESTIONS

    );

  }


  /* ==========================================================
     14. ANTWOORD CONTROLEREN MET SUGGESTIES

     Geeft één centraal resultaat terug:

     correct  = geldig antwoord
     suggestie = mogelijke typefout
     incorrect = onbekend antwoord
  ========================================================== */

  function controleerAntwoord(

    vraag,

    invoer,

    opties = {}

  ) {

    const antwoord = zoekAntwoord(

      vraag,

      invoer

    );

    if (antwoord) {

      const positie = vraag.answers.indexOf(

        antwoord

      );

      const sleutel = "a" + positie;

      const gebruikt = new Set(

        Array.from(

          opties.gebruikteSleutels || []

        ).map(String)

      );

      if (gebruikt.has(sleutel)) {

        return {

          status: "gebruikt",

          correct: false,

          answer: null,

          suggestions: []

        };

      }

      return {

        status: "correct",

        correct: true,

        answer: antwoord,

        key: sleutel,

        suggestions: []

      };

    }

    const suggestions = zoekSuggesties(

      vraag,

      invoer,

      opties

    );

    return {

      status: suggestions.length

        ? "suggestie"

        : "incorrect",

      correct: false,

      answer: null,

      suggestions

    };

  }


  /* ==========================================================
     15. BESTAANDE SPELVRAAG UITBREIDEN
  ========================================================== */

  async function bereidVraagVoor(vraag) {

    if (!vraag) {

      return vraag;

    }

    if (vraag.isLetterQuestion) {

      return vraag;

    }

    if (!ondersteunt(vraag)) {

      return vraag;

    }

    const bank = await laad(vraag);

    return {

      ...vraag,

      answers: bank.answers,

      answerCount: bank.answers.length,

      rocketCount: bank.answers.filter(

        antwoord => antwoord.isRocket === true

      ).length,

      dataVersion:

        bank.dataVersion || null,

      qbCentraleAntwoorden: true,

      qbLoaderVersion: VERSION

    };

  }


  /* ==========================================================
     16. MEERDERE VRAGEN VOORBEREIDEN
  ========================================================== */

  async function bereidVragenVoor(vragen) {

    if (!Array.isArray(vragen)) {

      return [];

    }

    return Promise.all(

      vragen.map(bereidVraagVoor)

    );

  }


  /* ==========================================================
     17. VRAAG OP DE ACHTERGROND LADEN
  ========================================================== */

  async function voorladen(vraag) {

    if (!ondersteunt(vraag)) {

      return null;

    }

    try {

      return await laad(vraag);

    } catch (error) {

      console.warn(

        "QuizBallon voorladen mislukt:",

        error

      );

      return null;

    }

  }


  /* ==========================================================
     18. TOEKOMSTIGE CATEGORIEËN
  ========================================================== */

  function registreerCategorie(naam, map) {

    const categorie = String(naam)

      .trim()

      .toLowerCase();

    const mapNaam = String(map)

      .trim()

      .toLowerCase();

    if (

      !/^[a-z0-9-]+$/.test(categorie) ||

      !/^[a-z0-9-]+$/.test(mapNaam)

    ) {

      throw new Error(

        "Ongeldige categorie of mapnaam."

      );

    }

    categorieen.set(categorie, mapNaam);

  }


  /* ==========================================================
     19. CACHE BEHEREN
  ========================================================== */

  function cacheLeegmaken() {

    cache.clear();

  }


  /* ==========================================================
     20. STATISTIEKEN
  ========================================================== */

  function statistieken() {

    let aantalAntwoorden = 0;

    let aantalRaketten = 0;

    for (const bank of cache.values()) {

      aantalAntwoorden += bank.answers.length;

      aantalRaketten += bank.answers.filter(

        antwoord => antwoord.isRocket === true

      ).length;

    }

    return {

      versie: VERSION,

      categorieen: [...categorieen.keys()],

      geladenVragen: cache.size,

      actieveDownloads: actieveDownloads.size,

      aantalAntwoorden,

      aantalRaketten,

      geladenVraagIds: [...cache.keys()]

    };

  }


  /* ==========================================================
     21. AUTOMATISCHE TYPEFOUTTESTS

     Testen met een kleine, onafhankelijke
     voorbeeldbank.
  ========================================================== */

  function testTypefouten() {

    const testVraag = {

      answers: [

        {

          answer: "Olifant",

          aliases: ["Elephant"],

          points: 10,

          isRocket: false

        },

        {

          answer: "Flamingo",

          aliases: [],

          points: 35,

          isRocket: false

        },

        {

          answer: "Zeeslang",

          aliases: [],

          points: 42,

          isRocket: false

        },

        {

          answer: "Neushoornvogel",

          aliases: [],

          points: 65,

          isRocket: false

        }

      ]

    };

    const tests = [

      {

        invoer: "Olifant",

        verwacht: "correct"

      },

      {

        invoer: "Elephant",

        verwacht: "correct"

      },

      {

        invoer: "Olifamt",

        verwacht: "suggestie",

        suggestie: "Olifant"

      },

      {

        invoer: "Flamingp",

        verwacht: "suggestie",

        suggestie: "Flamingo"

      },

      {

        invoer: "Zeeslan",

        verwacht: "suggestie",

        suggestie: "Zeeslang"

      },

      {

        invoer: "Neushoorn",

        verwacht: "suggestie",

        suggestie: "Neushoornvogel"

      },

      {

        invoer: "Auto",

        verwacht: "incorrect"

      },

      {

        invoer: "abc",

        verwacht: "incorrect"

      }

    ];

    const resultaten = tests.map(test => {

      const resultaat = controleerAntwoord(

        testVraag,

        test.invoer

      );

      const geslaagd =

        resultaat.status === test.verwacht &&

        (

          !test.suggestie ||

          resultaat.suggestions.some(

            item => item.answer === test.suggestie

          )

        );

      return {

        invoer: test.invoer,

        verwacht: test.verwacht,

        resultaat: resultaat.status,

        suggesties: resultaat.suggestions

          .map(item => item.answer)

          .join(", "),

        geslaagd

      };

    });

    // Controleer ook een reeds gebruikt antwoord.

    const gebruikt = controleerAntwoord(

      testVraag,

      "Olifant",

      {

        gebruikteSleutels: ["a0"]

      }

    );

    resultaten.push({

      invoer: "Olifant, reeds gebruikt",

      verwacht: "gebruikt",

      resultaat: gebruikt.status,

      suggesties: "",

      geslaagd: gebruikt.status === "gebruikt"

    });

    const gebruikteSuggestie = zoekSuggesties(

      testVraag,

      "Olifamt",

      {

        gebruikteSleutels: ["a0"]

      }

    );

    resultaten.push({

      invoer: "Olifamt, reeds gebruikt",

      verwacht: "Geen suggestie Olifant",

      resultaat: gebruikteSuggestie

        .map(item => item.answer)

        .join(", "),

      suggesties: "",

      geslaagd: !gebruikteSuggestie.some(

        item => item.answer === "Olifant"

      )

    });

    console.table(resultaten);

    return {

      geslaagd: resultaten.filter(

        test => test.geslaagd

      ).length,

      totaal: resultaten.length,

      resultaten

    };

  }


  /* ==========================================================
     22. BESCHIKBAAR VOOR ALLE SPELMODI
  ========================================================== */

  window.QUIZBALLON_ANTWOORD_LOADER = Object.freeze({

    version: VERSION,

    normaliseer,

    normaliseerSuggestie,

    ondersteunt,

    herkenVraag,

    laad,

    zoekAntwoord,

    zoekSuggesties,

    controleerAntwoord,

    levenshteinDistance,

    bereidVraagVoor,

    bereidVragenVoor,

    voorladen,

    registreerCategorie,

    cacheLeegmaken,

    statistieken,

    testTypefouten

  });


  console.info(

    "🎈 QuizBallon antwoord-loader " +

    VERSION +

    " gereed."

  );

  console.info(

    "💡 Daily-typefoutcorrectie beschikbaar."

  );

})();
