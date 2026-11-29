/* ============================================================
   QUIZBALLON DUEL V9.4.1
   DAILY-STYLE ANTWOORDSUGGESTIES

   - Kleine typefouten herkennen
   - Maximaal drie suggesties
   - Aanklikbare correcties
   - Bedenktijd blijft doorlopen
   - Geen automatische punten
   - Reeds gebruikte antwoorden uitsluiten
   - Centrale en bestaande antwoordbanken
   - Bestaande multiplayerlogica behouden
============================================================ */

(function () {

  "use strict";

  const VERSION = "9.4.1";

  const MAX_SUGGESTIONS = 3;

  const LOADER = window.QUIZBALLON_ANTWOORD_LOADER;

  if (!LOADER || !LOADER.zoekSuggesties) {

    console.error(
      "QuizBallon: de nieuwe antwoord-loader ontbreekt."
    );

    return;

  }

  /* ==========================================================
     1. HTML-ELEMENTEN
  ========================================================== */

  const form = document.getElementById(
    "answer-form"
  );

  const feedback = document.getElementById(
    "answer-feedback"
  );

  const answerButton = document.getElementById(
    "answer-button"
  );

  const hostInput = document.getElementById(
    "host-answer-input"
  );

  const guestInput = document.getElementById(
    "guest-answer-input"
  );

  if (
    !form ||
    !feedback ||
    !answerButton ||
    !hostInput ||
    !guestInput
  ) {

    console.error(
      "QuizBallon: vereiste Duel-elementen ontbreken."
    );

    return;

  }

  /* ==========================================================
     2. LOKALE STATUS
  ========================================================== */

  const cache = new Map();

  const downloads = new Map();

  let activeQuestion = null;

  let activeQuestionId = "";

  let activeTurnKey = "";

  let shownTurnKey = "";

  let selectedSuggestion = false;

  let displayedSuggestions = [];

  let suggestionCount = 0;

  let confirmedCount = 0;

  /* ==========================================================
     3. SUGGESTIEVAK MAKEN
  ========================================================== */

  const suggestionBox = document.createElement(
    "div"
  );

  suggestionBox.id = "duel-suggestion-box";

  suggestionBox.className =
    "duel-suggestion-box";

  suggestionBox.hidden = true;

  suggestionBox.setAttribute(
    "aria-live",
    "polite"
  );

  const suggestionTitle = document.createElement(
    "div"
  );

  suggestionTitle.className =
    "duel-suggestion-title";

  suggestionTitle.textContent =
    "💡 Bedoel je misschien:";

  const suggestionList = document.createElement(
    "div"
  );

  suggestionList.className =
    "duel-suggestion-list";

  suggestionBox.appendChild(
    suggestionTitle
  );

  suggestionBox.appendChild(
    suggestionList
  );

  feedback.insertAdjacentElement(
    "afterend",
    suggestionBox
  );

  /* ==========================================================
     4. DUELSTATUS OPHALEN
  ========================================================== */

  function getDebug() {

    return window.QUIZBALLON_DUEL_DEBUG || null;

  }

  function getState() {

    const debug = getDebug();

    if (!debug || !debug.getState) {

      return null;

    }

    return debug.getState();

  }

  function getTurnKey(state) {

    if (!state || !state.game) {

      return "";

    }

    return [

      state.roomCode,

      state.game.matchNumber,

      state.game.round,

      state.game.turnId,

      state.game.questionId

    ].join(":");

  }

  /* ==========================================================
     5. ACTIEF ANTWOORDVAK
  ========================================================== */

  function getInput(state) {

    if (!state) {

      return null;

    }

    if (state.myRole === "host") {

      return hostInput;

    }

    if (state.myRole === "guest") {

      return guestInput;

    }

    return null;

  }

  function canSuggest(state) {

    if (
      !state ||
      !state.game ||
      !state.ready ||
      state.game.status !== "playing" ||
      state.game.turn !== state.myRole
    ) {

      return false;

    }

    const input = getInput(state);

    if (
      !input ||
      input.disabled ||
      answerButton.disabled
    ) {

      return false;

    }

    return true;

  }

  /* ==========================================================
     6. NORMALISEREN

     Voor het herkennen van bestaande Duelvragen.
  ========================================================== */

  function normalize(value) {

    return String(value || "")

      .normalize("NFD")

      .replace(/[\u0300-\u036f]/g, "")

      .toLowerCase()

      .replace(/[’'`]/g, "")

      .replace(/[-–—_]/g, " ")

      .replace(/[^a-z0-9 ]/g, " ")

      .replace(/\s+/g, " ")

      .trim();

  }

  /* ==========================================================
     7. OUDE ANTWOORDEN OMZETTEN
  ========================================================== */

  function prepareLegacyAnswer(entry) {

    if (typeof entry === "string") {

      return {

        answer: entry,

        aliases: []

      };

    }

    if (!entry || typeof entry !== "object") {

      return {

        answer: "",

        aliases: []

      };

    }

    const aliases = Array.isArray(entry.aliases)

      ? entry.aliases

      : typeof entry.aliases === "string"

        ? entry.aliases.split("|")

        : [];

    return {

      answer: String(

        entry.answer ||

        entry.name ||

        ""

      ),

      aliases: aliases.map(String)

    };

  }

  /* ==========================================================
     8. BESTAANDE DUELVRAGEN VINDEN

     Hierdoor werkt typefoutcorrectie ook
     voor categorieën die nog niet zijn uitgebreid.
  ========================================================== */

  function findLegacyQuestion(questionId) {

    const debug = getDebug();

    if (!debug || !debug.getCatalog) {

      return null;

    }

    const descriptor = debug

      .getCatalog()

      .find(question =>

        question.id === questionId

      );

    if (!descriptor) {

      return null;

    }

    const source =
      window.QUIZBALLON_EXPANDED_QUESTIONS || [];

    const question = source.find(entry => {

      if (
        !entry ||
        !Array.isArray(entry.answers) ||
        entry.answers.length < 50
      ) {

        return false;

      }

      return (

        normalize(entry.question) ===

        normalize(descriptor.question) &&

        normalize(entry.category || "KENNIS") ===

        normalize(descriptor.category || "KENNIS")

      );

    });

    if (!question) {

      return null;

    }

    return {

      id: questionId,

      question: descriptor.question,

      category: descriptor.category,

      answers: question.answers

        .map(prepareLegacyAnswer)

        .filter(answer =>

          answer.answer.trim()

        )

    };

  }

  /* ==========================================================
     9. ANTWOORDBANK OPHALEN
  ========================================================== */

  async function loadQuestion(questionId) {

    if (!questionId) {

      return null;

    }

    if (cache.has(questionId)) {

      return cache.get(questionId);

    }

    if (downloads.has(questionId)) {

      return downloads.get(questionId);

    }

    const request = (async function () {

      let question = null;

      if (LOADER.ondersteunt(questionId)) {

        question = await LOADER.laad(
          questionId
        );

      } else {

        question = findLegacyQuestion(
          questionId
        );

      }

      if (

        question &&

        Array.isArray(question.answers)

      ) {

        cache.set(

          questionId,

          question

        );

      }

      return question;

    })();

    downloads.set(

      questionId,

      request

    );

    try {

      return await request;

    } finally {

      downloads.delete(questionId);

    }

  }

  /* ==========================================================
     10. REEDS GEBRUIKTE ANTWOORDEN
  ========================================================== */

  function getUsedKeys(state) {

    if (!state || !state.game) {

      return [];

    }

    return Object.keys(

      state.game.used || {}

    );

  }

  /* ==========================================================
     11. SUGGESTIES VERBERGEN
  ========================================================== */

  function hideSuggestions() {

    suggestionBox.hidden = true;

    suggestionList.replaceChildren();

    displayedSuggestions = [];

    shownTurnKey = "";

  }

  /* ==========================================================
     12. SUGGESTIE BEVESTIGEN

     Het gekozen antwoord wordt via de bestaande
     Duel-antwoordcontrole opnieuw ingediend.

     Firebase blijft verantwoordelijk voor
     de gezamenlijke punten en spelstatus.
  ========================================================== */

  function confirmSuggestion(suggestion) {

    const state = getState();

    if (!canSuggest(state)) {

      hideSuggestions();

      return;

    }

    if (

      shownTurnKey !== getTurnKey(state)

    ) {

      hideSuggestions();

      return;

    }

    if (

      getUsedKeys(state).includes(
        suggestion.key
      )

    ) {

      hideSuggestions();

      return;

    }

    const input = getInput(state);

    selectedSuggestion = true;

    input.value = suggestion.answer;

    hideSuggestions();

    input.dispatchEvent(

      new Event("input", {

        bubbles: true

      })

    );

    confirmedCount++;

    try {

      form.requestSubmit();

    } finally {

      selectedSuggestion = false;

    }

  }

  /* ==========================================================
     13. SUGGESTIES WEERGEVEN
  ========================================================== */

  function showSuggestions(

    suggestions,

    state

  ) {

    hideSuggestions();

    if (!suggestions.length) {

      return;

    }

    shownTurnKey = getTurnKey(state);

    displayedSuggestions = suggestions.slice(

      0,

      MAX_SUGGESTIONS

    );

    for (const suggestion of displayedSuggestions) {

      const button = document.createElement(

        "button"

      );

      button.type = "button";

      button.className =
        "duel-suggestion-button";

      button.textContent =

        suggestion.answer;

      button.addEventListener(

        "click",

        function () {

          confirmSuggestion(suggestion);

        }

      );

      suggestionList.appendChild(

        button

      );

    }

    feedback.textContent =

      "Bijna goed! Kies het antwoord dat je bedoelde.";

    feedback.className =

      "answer-feedback suggestion";

    suggestionBox.hidden = false;

    suggestionCount++;

  }

  /* ==========================================================
     14. ANTWOORD CONTROLEREN VOOR VERZENDEN

     Exacte antwoorden worden gewoon doorgegeven
     aan de bestaande Duel-code.

     Bij een kleine typefout verschijnt eerst
     een aanklikbare suggestie.
  ========================================================== */

  function interceptAnswer(event) {

    if (selectedSuggestion) {

      return;

    }

    const state = getState();

    if (!canSuggest(state)) {

      hideSuggestions();

      return;

    }

    if (

      !activeQuestion ||

      activeQuestionId !==
        state.activeQuestionId

    ) {

      return;

    }

    const input = getInput(state);

    const typed = input.value.trim();

    if (typed.length < 4) {

      hideSuggestions();

      return;

    }

    const exactAnswer = LOADER.zoekAntwoord(

      activeQuestion,

      typed

    );

    // Een exact antwoord wordt door de bestaande
    // multiplayercode verwerkt.

    if (exactAnswer) {

      hideSuggestions();

      return;

    }

    const suggestions = LOADER.zoekSuggesties(

      activeQuestion,

      typed,

      {

        gebruikteSleutels:

          getUsedKeys(state)

      }

    );

    // Geen passende suggestie?
    // Laat Duel zijn normale foutmelding geven.

    if (!suggestions.length) {

      hideSuggestions();

      return;

    }

    // Stop uitsluitend deze inzending.
    // De timer en multiplayer blijven doorlopen.

    event.preventDefault();

    event.stopImmediatePropagation();

    showSuggestions(

      suggestions,

      state

    );

  }

  /* ==========================================================
     15. ANTWOORDVAK GEWIJZIGD
  ========================================================== */

  function handleInput() {

    hideSuggestions();

    if (

      feedback.classList.contains(
        "suggestion"
      )

    ) {

      feedback.textContent = "";

      feedback.className =
        "answer-feedback";

    }

  }

  /* ==========================================================
     16. ACTIEVE VRAAG VOORBEREIDEN
  ========================================================== */

  async function prepareActiveQuestion(

    questionId

  ) {

    try {

      const question = await loadQuestion(

        questionId

      );

      const current = getState();

      if (

        !current ||

        current.activeQuestionId !== questionId

      ) {

        return;

      }

      activeQuestion = question;

      activeQuestionId = questionId;

    } catch (error) {

      console.warn(

        "Duel-suggesties konden niet worden voorbereid:",

        error

      );

    }

  }

  /* ==========================================================
     17. BEURTWISSELING CONTROLEREN

     Oude suggesties verdwijnen automatisch
     wanneer een beurt of vraag verandert.
  ========================================================== */

  function synchronize() {

    const state = getState();

    if (!state || !state.game) {

      hideSuggestions();

      activeQuestion = null;

      activeQuestionId = "";

      activeTurnKey = "";

      return;

    }

    const turnKey = getTurnKey(state);

    if (turnKey !== activeTurnKey) {

      activeTurnKey = turnKey;

      hideSuggestions();

    }

    if (!canSuggest(state)) {

      hideSuggestions();

    }

    const questionId = state.activeQuestionId;

    if (

      questionId &&

      questionId !== activeQuestionId &&

      !downloads.has(questionId)

    ) {

      activeQuestion = null;

      activeQuestionId = "";

      prepareActiveQuestion(

        questionId

      );

    }

  }

  /* ==========================================================
     18. EVENTLISTENERS

     Capture zorgt ervoor dat een typefout eerst
     gecontroleerd wordt voordat de bestaande
     Duel-inzending wordt verwerkt.
  ========================================================== */

  form.addEventListener(

    "submit",

    interceptAnswer,

    true

  );

  hostInput.addEventListener(

    "input",

    handleInput

  );

  guestInput.addEventListener(

    "input",

    handleInput

  );

  document.addEventListener(

    "visibilitychange",

    function () {

      if (!document.hidden) {

        synchronize();

      }

    }

  );

  /* ==========================================================
     19. DEBUG-INFORMATIE
  ========================================================== */

  window.QUIZBALLON_DUEL_SUGGESTIES_DEBUG = {

    version: VERSION,

    getState() {

      return {

        activeQuestionId,

        activeQuestion:

          activeQuestion?.question || null,

        activeAnswers:

          activeQuestion?.answers?.length || 0,

        cachedQuestions:

          cache.size,

        displayedSuggestions:

          displayedSuggestions.map(

            suggestion => suggestion.answer

          ),

        suggestionCount,

        confirmedCount

      };

    },

    async test(questionId, typed) {

      const question = await loadQuestion(

        questionId

      );

      if (!question) {

        return {

          error: "Vraag niet gevonden."

        };

      }

      return {

        question: question.question,

        input: typed,

        suggestions: LOADER.zoekSuggesties(

          question,

          typed

        )

      };

    }

  };

  /* ==========================================================
     20. STARTEN
  ========================================================== */

  setInterval(

    synchronize,

    150

  );

  synchronize();

  console.info(

    "🎈 QuizBallon Duel-suggesties " +

    VERSION +

    " gereed."

  );

  console.info(

    "💡 Daily-style typefoutcorrectie beschikbaar."

  );

})();
