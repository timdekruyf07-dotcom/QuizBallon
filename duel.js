/* ============================================================
   QUIZBALLON DUEL V9.4
   Centrale antwoordbanken en gesynchroniseerde vragen
============================================================ */

import "./quizballon-antwoorden-extra.js";

import {
  initializeApp
} from "https://www.gstatic.com/firebasejs/10.12.5/firebase-app.js";

import {
  getAuth,
  signInAnonymously
} from "https://www.gstatic.com/firebasejs/10.12.5/firebase-auth.js";

import {
  getDatabase,
  ref,
  set,
  onValue,
  runTransaction,
  serverTimestamp
} from "https://www.gstatic.com/firebasejs/10.12.5/firebase-database.js";

/* ============================================================
   FIREBASE
============================================================ */

const firebaseConfig = {
  apiKey: "AIzaSyB7eejfy_9B3ibVguN6AORzP8BRe5XG43g",
  authDomain: "quizballon.firebaseapp.com",
  databaseURL: "https://quizballon-default-rtdb.europe-west1.firebasedatabase.app/",
  projectId: "quizballon",
  storageBucket: "quizballon.firebasestorage.app",
  messagingSenderId: "883055960100",
  appId: "1:883055960100:web:98a48a205954471d6fb8b1"
};

const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const database = getDatabase(app);

/* ============================================================
   SPELINSTELLINGEN
============================================================ */

const VERSION = "9.4.0";

const TURN_DURATION = 14000;
const MAX_ANSWERS = 12;
const MAX_LIVES = 3;
const EXTRA_LIFE_POINTS = 250;

const ROOM_ALPHABET =
  "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";

const NAME_PATTERN =
  /^[A-Za-zÀ-ÿ0-9][A-Za-zÀ-ÿ0-9 ._-]{1,17}$/;

const LOADER =
  window.QUIZBALLON_ANTWOORD_LOADER;

const BASE_URL = new URL(
  "./antwoorden/gebouwd/",
  import.meta.url
);

/* ============================================================
   HTML-ELEMENTEN
============================================================ */

const byId = id => document.getElementById(id);

const ui = {};

const elementIds = [
  "connection-status",
  "lobby-start",
  "player-name",
  "avatar-picker",
  "room-input",
  "create-button",
  "join-button",
  "room-panel",
  "room-code",
  "copy-button",
  "host-card",
  "guest-card",
  "host-avatar",
  "guest-avatar",
  "host-name",
  "guest-name",
  "host-hearts",
  "guest-hearts",
  "host-score",
  "guest-score",
  "host-progress-track",
  "guest-progress-track",
  "host-progress-fill",
  "guest-progress-fill",
  "host-progress-label",
  "guest-progress-label",
  "host-status",
  "guest-status",
  "host-heart-effects",
  "guest-heart-effects",
  "room-status",
  "start-duel-button",
  "game-section",
  "round-display",
  "turn-timer",
  "timer-balloon",
  "question-category",
  "question-text",
  "host-answer-lane",
  "guest-answer-lane",
  "host-turn-label",
  "guest-turn-label",
  "host-turn-status",
  "guest-turn-status",
  "host-answer-input",
  "guest-answer-input",
  "turn-message",
  "answer-form",
  "answer-button",
  "answer-feedback",
  "used-count",
  "used-list",
  "last-event",
  "winner-section",
  "winner-title",
  "winner-description",
  "new-room-button"
];

for (const id of elementIds) {
  ui[id] = byId(id);
}

/* ============================================================
   KARAKTERS
============================================================ */

const avatars = [
  ["astro", "Astronaut", "#b9e8ff"],
  ["robot", "Robot", "#d7d0ff"],
  ["alien", "Alien", "#d4f7bd"],
  ["piraat", "Piraat", "#ffe2ac"],
  ["tovenaar", "Tovenaar", "#eacaff"],
  ["vos", "Vos", "#ffddb7"]
];

/* ============================================================
   LOKALE STATUS
============================================================ */

let currentUserId = null;

let roomCode = "";
let room = null;
let myRole = "";

let selectedAvatar = "astro";

let stopRoomListener = null;
let serverOffset = 0;

let busy = false;
let sendingAnswer = false;
let processingTimeout = false;

let typingTimer = null;

let previousTurn = "";
let previousEvent = "";

let burnTimer = null;
let hasFocused = false;

let rematchBusy = false;

let questions = [];
let catalogHash = "";

let catalogReady = false;

const questionMap = new Map();

const loadedBanks = new Map();

const bankDownloads = new Map();

let activeBank = null;
let activeBankKey = "";

let preparingBank = false;
let bankError = "";

let lastPreparationKey = "";

/* ============================================================
   NORMALISEREN
============================================================ */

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

function hashCode(text) {
  let hash = 0;

  for (const character of text) {
    hash = (
      Math.imul(hash, 31) +
      character.charCodeAt(0)
    ) >>> 0;
  }

  return hash;
}

async function contentHash(value) {

  const bytes = new TextEncoder().encode(
    JSON.stringify(value)
  );

  const result = await crypto.subtle.digest(
    "SHA-256",
    bytes
  );

  return Array.from(
    new Uint8Array(result)
  ).map(
    byte => byte.toString(16).padStart(2, "0")
  ).join("");
}

/* ============================================================
   ANTWOORDEN OMZETTEN NAAR EEN VAST FORMAAT
============================================================ */

function canonicalAnswer(entry) {

  const name =
    typeof entry === "string"
      ? entry
      : String(
          entry.answer ||
          entry.name ||
          ""
        );

  const aliases =
    Array.isArray(entry.aliases)
      ? entry.aliases
      : typeof entry.aliases === "string"
        ? entry.aliases.split("|")
        : [];

  let points = 10;

  const originalPoints = Number(entry.points);
  const rarity = Number(entry.rarity);

  if (entry.isRocket === true) {

    points = 100;

  } else if (
    Number.isFinite(originalPoints) &&
    originalPoints > 0
  ) {

    points = Math.max(
      10,
      Math.min(
        100,
        Math.round(originalPoints)
      )
    );

  } else if (Number.isFinite(rarity)) {

    points = Math.max(
      10,
      Math.min(
        99,
        Math.round(9 + rarity * 0.86)
      )
    );

  }

  return {
    answer: name,
    aliases: aliases.map(String),
    points,
    isRocket: points === 100
  };

}

/* ============================================================
   BESTAANDE VRAGENBANK
============================================================ */

function readLegacyQuestions() {

  const source =
    window.QUIZBALLON_EXPANDED_QUESTIONS || [];

  const result = [];

  const seen = new Set();

  for (const question of source) {

    if (
      !question ||
      typeof question.question !== "string" ||
      !Array.isArray(question.answers)
    ) {
      continue;
    }

    const title =
      question.question.toLowerCase();

    if (
      /sterrenbeeld|historische vrouw/.test(title)
    ) {
      continue;
    }

    if (question.answers.length < 50) {
      continue;
    }

    const category =
      question.category || "KENNIS";

    const uniqueKey =
      normalize(category) +
      "|" +
      normalize(question.question);

    if (seen.has(uniqueKey)) {
      continue;
    }

    seen.add(uniqueKey);

    const id =
      "legacy-" +
      hashCode(uniqueKey).toString(16);

    result.push({

      id,

      category,

      question: question.question,

      hint: question.hint || "",

      source: "legacy",

      answers: question.answers
        .map(canonicalAnswer)
        .filter(answer => answer.answer.trim())

    });

  }

  return result;

}

/* ============================================================
   CENTRALE MANIFESTEN LADEN
============================================================ */

async function readManifest(category) {

  const url = new URL(
    category + "/manifest.json",
    BASE_URL
  );

  const response = await fetch(url.href, {
    cache: "no-cache"
  });

  if (!response.ok) {

    throw new Error(
      "Manifest ontbreekt: " +
      category +
      " (HTTP " +
      response.status +
      ")"
    );

  }

  const manifest = await response.json();

  if (
    !manifest ||
    manifest.buildVerified !== true ||
    !Array.isArray(manifest.questions)
  ) {

    throw new Error(
      "Ongeldige antwoorddatabase: " +
      category
    );

  }

  return manifest;

}

/* ============================================================
   VRAGENCATALOGUS OPBOUWEN

   Alleen metadata laden.
   Grote antwoordbanken worden pas tijdens
   het duel opgehaald.
============================================================ */

async function initializeQuestionCatalog() {

  if (!LOADER) {

    throw new Error(
      "De centrale antwoord-loader ontbreekt."
    );

  }

  const legacy = readLegacyQuestions();

  const central = [];

  const categories =
    LOADER.statistieken().categorieen;

  for (const category of categories) {

    const manifest =
      await readManifest(category);

    for (const entry of manifest.questions) {

      if (
        !entry.id ||
        !entry.question ||
        !LOADER.ondersteunt(entry.id)
      ) {
        continue;
      }

      central.push({

        id: entry.id,

        category:
          entry.category ||
          category.toUpperCase(),

        question: entry.question,

        hint: entry.hint || "",

        answerCount:
          Number(entry.answerCount) || 0,

        source: "central",

        databaseVersion:
          manifest.version || "unknown",

        bankFile:
          entry.file || ""

      });

    }

  }

  // Voorkom dubbele centrale vragen.

  const centralTitles = new Set(

    central.map(question =>
      normalize(question.question)
    )

  );

  const combined = [

    ...legacy.filter(question =>
      !centralTitles.has(
        normalize(question.question)
      )
    ),

    ...central

  ];

  combined.sort((a, b) => {

    if (a.id < b.id) return -1;
    if (a.id > b.id) return 1;

    return 0;

  });

  questions = combined;

  questionMap.clear();

  for (const question of questions) {

    if (questionMap.has(question.id)) {

      throw new Error(
        "Dubbele vraag-ID: " +
        question.id
      );

    }

    questionMap.set(
      question.id,
      question
    );

  }

  if (!questions.length) {

    throw new Error(
      "Geen geldige duelvragen gevonden."
    );

  }

  // Beide spelers controleren dezelfde
  // catalogusversie voordat ze spelen.

  catalogHash = await contentHash(

    questions.map(question => ({

      id: question.id,

      title: question.question,

      category: question.category,

      source: question.source,

      version:
        question.databaseVersion || "",

      answerCount:
        question.answerCount ||
        question.answers?.length ||
        0,

      legacyAnswers:
        question.source === "legacy"
          ? question.answers
          : null

    }))

  );

  catalogReady = true;

  console.log(
    "🎈 Duelcatalogus gereed."
  );

  console.table({

    versie: VERSION,

    totaleVragen: questions.length,

    centraleVragen: central.length,

    oudeVragen:
      questions.length - central.length,

    catalogHash

  });

}

/* ============================================================
   ANTWOORDBANK LADEN
============================================================ */

async function loadQuestionBank(questionId) {

  if (loadedBanks.has(questionId)) {

    return loadedBanks.get(questionId);

  }

  if (bankDownloads.has(questionId)) {

    return bankDownloads.get(questionId);

  }

  const request = (async () => {

    const descriptor =
      questionMap.get(questionId);

    if (!descriptor) {

      throw new Error(
        "Onbekende vraag: " +
        questionId
      );

    }

    let question;

    if (descriptor.source === "central") {

      const bank =
        await LOADER.laad(questionId);

      if (
        !bank ||
        bank.id !== questionId
      ) {

        throw new Error(
          "Verkeerde antwoordbank ontvangen."
        );

      }

      if (
        normalize(bank.question) !==
        normalize(descriptor.question)
      ) {

        throw new Error(
          "De vraagtekst komt niet overeen."
        );

      }

      question = {

        ...bank,

        id: questionId,

        source: "central",

        answers: bank.answers
          .map(canonicalAnswer)

      };

    } else {

      question = {

        ...descriptor,

        answers: descriptor.answers
          .map(canonicalAnswer)

      };

    }

    if (!question.answers.length) {

      throw new Error(
        "Deze vraag heeft geen antwoorden."
      );

    }

    // Controleer de volledige inhoud:
    // antwoorden, synoniemen, punten en raketten.

    const fingerprint =
      await contentHash({

        id: question.id,

        question: question.question,

        answers: question.answers

      });

    question.fingerprint = fingerprint;

    loadedBanks.set(
      questionId,
      question
    );

    return question;

  })();

  bankDownloads.set(
    questionId,
    request
  );

  try {

    return await request;

  } finally {

    bankDownloads.delete(questionId);

  }

}

/* ============================================================
   SERVERKLOK
============================================================ */

function serverNow() {

  return Date.now() + serverOffset;

}

onValue(

  ref(database, ".info/serverTimeOffset"),

  snapshot => {

    serverOffset =
      Number(snapshot.val()) || 0;

  }

);

/* ============================================================
   MELDINGEN
============================================================ */

function connectionNotice(message, type = "") {

  ui["connection-status"].textContent =
    message;

  ui["connection-status"].className =
    "duel-notice " + type;

}

function roomNotice(message, type = "") {

  ui["room-status"].textContent =
    message;

  ui["room-status"].className =
    "duel-notice room-notice " + type;

}

function answerFeedback(message, type = "") {

  ui["answer-feedback"].textContent =
    message;

  ui["answer-feedback"].className =
    "answer-feedback " + type;

}

function updateLobbyControls() {

  const enabled =
    Boolean(currentUserId) &&
    catalogReady &&
    questions.length > 0 &&
    !busy;

  ui["create-button"].disabled = !enabled;
  ui["join-button"].disabled = !enabled;

}

/* ============================================================
   GETEKENDE KARAKTERS
============================================================ */

function avatarSvg(id) {

  const avatar =
    avatars.find(item => item[0] === id) ||
    avatars[0];

  const background = `
    <circle cx="60" cy="60" r="55"
      fill="${avatar[2]}"/>

    <ellipse cx="60" cy="103"
      rx="33" ry="9"
      fill="#24466b" opacity=".1"/>
  `;

  const drawings = {

    astro: `
      <path d="M25 105 Q30 76 60 76 Q90 76 95 105"
        fill="#fff" stroke="#447cbd"
        stroke-width="4"/>

      <circle cx="60" cy="52" r="37"
        fill="#fff" stroke="#4b88c9"
        stroke-width="5"/>

      <circle cx="60" cy="53" r="27"
        fill="#a8e7ff"/>

      <ellipse cx="60" cy="58"
        rx="21" ry="23" fill="#f2bc93"/>

      <path d="M39 52 Q43 29 60 33 Q77 30 81 53"
        fill="#593b38"/>

      <circle cx="50" cy="58" r="3" fill="#263e61"/>
      <circle cx="70" cy="58" r="3" fill="#263e61"/>

      <path d="M53 69 Q60 75 67 69"
        stroke="#a75b5b" stroke-width="3"
        fill="none"/>

      <rect x="50" y="86" width="20"
        height="12" rx="4" fill="#ff6379"/>
    `,

    robot: `
      <rect x="30" y="79" width="60"
        height="30" rx="14" fill="#526ec4"/>

      <rect x="29" y="29" width="62"
        height="58" rx="15" fill="#f4f6ff"
        stroke="#536fbe" stroke-width="5"/>

      <rect x="37" y="42" width="46"
        height="26" rx="9" fill="#283b80"/>

      <circle cx="49" cy="55" r="7" fill="#85f5ff"/>
      <circle cx="71" cy="55" r="7" fill="#85f5ff"/>

      <path d="M50 76 H70"
        stroke="#536fbe" stroke-width="4"/>

      <path d="M60 28 V15"
        stroke="#536fbe" stroke-width="5"/>

      <circle cx="60" cy="13" r="7"
        fill="#ff7187"/>
    `,

    alien: `
      <path d="M30 108 Q36 78 60 78 Q84 78 90 108"
        fill="#6fbf83"/>

      <path d="M36 40 Q20 16 24 11 Q40 17 45 34
               M84 40 Q100 16 96 11 Q80 17 75 34"
        fill="#84d878"/>

      <ellipse cx="60" cy="53"
        rx="37" ry="38" fill="#a3e98d"
        stroke="#5bae73" stroke-width="4"/>

      <ellipse cx="45" cy="56"
        rx="11" ry="15" fill="#263d5a"/>

      <ellipse cx="75" cy="56"
        rx="11" ry="15" fill="#263d5a"/>

      <circle cx="41" cy="51" r="3" fill="#fff"/>
      <circle cx="71" cy="51" r="3" fill="#fff"/>

      <path d="M52 77 Q60 84 68 77"
        stroke="#39855f" stroke-width="3"
        fill="none"/>
    `,

    piraat: `
      <path d="M24 109 Q30 81 60 81 Q90 81 96 109"
        fill="#e24f63"/>

      <ellipse cx="60" cy="58"
        rx="29" ry="34" fill="#edb98e"/>

      <path d="M26 50 Q21 15 60 15 Q99 15 94 50"
        fill="#233d5b"/>

      <path d="M18 45 Q60 55 102 45"
        stroke="#233d5b" stroke-width="10"/>

      <circle cx="60" cy="29" r="10" fill="#fff"/>
      <circle cx="60" cy="29" r="5" fill="#233d5b"/>
      <circle cx="43" cy="55" r="7" fill="#273d5b"/>

      <path d="M43 55 L73 50"
        stroke="#273d5b" stroke-width="3"/>

      <circle cx="75" cy="57" r="3" fill="#273d5b"/>

      <path d="M53 72 Q62 79 70 72"
        stroke="#a35b52" stroke-width="3"
        fill="none"/>
    `,

    tovenaar: `
      <path d="M22 109 Q27 80 60 80 Q93 80 98 109"
        fill="#7958ba"/>

      <ellipse cx="60" cy="59"
        rx="28" ry="33" fill="#f3c6a9"/>

      <path d="M60 4 L95 49 H25 Z"
        fill="#6950b9" stroke="#4a3999"
        stroke-width="3"/>

      <path d="M21 47 Q60 37 99 47"
        stroke="#5540a2" stroke-width="9"/>

      <path d="M43 69 Q60 109 77 69"
        fill="#fff"/>

      <circle cx="49" cy="57" r="3" fill="#33456d"/>
      <circle cx="71" cy="57" r="3" fill="#33456d"/>

      <path d="M58 15 L62 24 L72 24 L64 30
               L67 40 L58 34 L49 40 L52 30
               L44 24 L55 24 Z"
        fill="#ffe36a"/>
    `,

    vos: `
      <path d="M22 100 Q37 75 60 80 Q83 75 98 100"
        fill="#ec874a"/>

      <path d="M26 49 L22 13 L49 31
               M94 49 L98 13 L71 31"
        fill="#e7813c" stroke="#9e4b2d"
        stroke-width="4"/>

      <ellipse cx="60" cy="58"
        rx="37" ry="35" fill="#f69c4e"/>

      <path d="M25 62 Q38 72 60 67 Q82 72
               95 62 Q83 95 60 96 Q37 95 25 62"
        fill="#fff5e3"/>

      <circle cx="47" cy="56" r="4" fill="#3c3540"/>
      <circle cx="73" cy="56" r="4" fill="#3c3540"/>

      <path d="M54 70 Q60 65 66 70 L60 77 Z"
        fill="#3c3540"/>
    `

  };

  return `
    <svg xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 120 120"
      role="img"
      aria-label="${avatar[1]}">
      ${background}
      ${drawings[avatar[0]]}
    </svg>
  `;

}

/* ============================================================
   KARAKTERKIEZER
============================================================ */

function renderAvatarPicker() {

  ui["avatar-picker"].replaceChildren();

  for (const avatar of avatars) {

    const button =
      document.createElement("button");

    button.type = "button";
    button.className = "avatar-option";
    button.dataset.avatar = avatar[0];

    button.setAttribute(
      "aria-label",
      "Kies " + avatar[1]
    );

    button.innerHTML =
      avatarSvg(avatar[0]) +
      "<span>" +
      avatar[1] +
      "</span>";

    button.addEventListener("click", () => {

      selectedAvatar = avatar[0];

      updateAvatarPicker();

    });

    ui["avatar-picker"].appendChild(button);

  }

  updateAvatarPicker();

}

function updateAvatarPicker() {

  const buttons =
    ui["avatar-picker"].querySelectorAll(
      "button"
    );

  buttons.forEach(button => {

    const selected =
      button.dataset.avatar ===
      selectedAvatar;

    button.classList.toggle(
      "selected",
      selected
    );

    button.setAttribute(
      "aria-pressed",
      String(selected)
    );

  });

}

/* ============================================================
   ANTWOORD CONTROLEREN

   Centrale antwoorden gebruiken de loader.
   Synoniemen krijgen dezelfde unieke sleutel.
============================================================ */

function findAnswer(question, typed) {

  if (!question || !typed.trim()) {
    return null;
  }

  if (question.source === "central") {

    const entry =
      LOADER.zoekAntwoord(
        question,
        typed
      );

    if (!entry) {
      return null;
    }

    const index =
      question.answers.indexOf(entry);

    if (index < 0) {
      return null;
    }

    return {

      key: "a" + index,

      name: entry.answer,

      points: entry.isRocket
        ? 100
        : entry.points

    };

  }

  const wanted = normalize(typed);

  for (
    let index = 0;
    index < question.answers.length;
    index++
  ) {

    const entry =
      question.answers[index];

    const possibleNames = [

      entry.answer,

      ...entry.aliases

    ];

    if (

      possibleNames.some(
        name => normalize(name) === wanted
      )

    ) {

      return {

        key: "a" + index,

        name: entry.answer,

        points: entry.points

      };

    }

  }

  return null;

}

/* ============================================================
   SPELERS EN ROOMCODES
============================================================ */

function otherRole(role) {

  return role === "host"
    ? "guest"
    : "host";

}

function playerNameFor(role) {

  if (role === "host") {

    return room?.hostName || "Speler 1";

  }

  return room?.guest?.name || "Speler 2";

}

function myAnswerInput() {

  return ui[myRole + "-answer-input"];

}

function cleanRoomCode(value) {

  return String(value || "")
    .toUpperCase()
    .replace(/[^A-Z0-9]/g, "")
    .slice(0, 6);

}

function getPlayerName() {

  const name =
    ui["player-name"].value.trim();

  if (!NAME_PATTERN.test(name)) {

    connectionNotice(
      "❌ Kies een spelersnaam van 2 tot 18 tekens.",
      "error"
    );

    ui["player-name"].focus();

    return "";

  }

  return name;

}

function generateRoomCode() {

  const randomBytes =
    new Uint8Array(6);

  crypto.getRandomValues(
    randomBytes
  );

  return [...randomBytes]
    .map(byte =>
      ROOM_ALPHABET[
        byte % ROOM_ALPHABET.length
      ]
    )
    .join("");

}

/* ============================================================
   GEZAMENLIJKE VRAAG OPHALEN
============================================================ */

function questionFor(game) {

  if (!game) {
    return null;
  }

  if (
    activeBank &&
    activeBank.id === game.questionId &&
    activeBankKey === preparationKey(game)
  ) {

    return activeBank;

  }

  return null;

}

function preparationKey(game) {

  return [

    roomCode,

    game.matchNumber,

    game.round,

    game.questionId

  ].join(":");

}

/* ============================================================
   STARTGEGEVENS

   Deadline 0 betekent:
   beide spelers moeten nog laden.
============================================================ */

function initialGame(matchNumber = 1) {

  const questionIndex =

    (
      hashCode(roomCode) +
      matchNumber - 1
    ) % questions.length;

  return {

    status: "playing",

    protocolVersion: VERSION,

    catalogHash,

    matchNumber,

    questionIndex,

    questionId:
      questions[questionIndex].id,

    round: 1,

    turn: "host",

    turnId: 1,

    turnCount: 0,

    deadline: 0,

    readyHost: "",

    readyGuest: "",

    bankFingerprint: "",

    hostLives: 2,

    guestLives: 2,

    hostScore: 0,

    guestScore: 0,

    hostProgress: 0,

    guestProgress: 0,

    bonusTurn: false,

    resetStarter: "host",

    winner: "",

    lastEvent:
      "🎈 Beide spelers laden de eerste vraag.",

    lastType: "start",

    lastLoser: "",

    eventNumber: 1

  };

}

/* ============================================================
   ROOM TONEN
============================================================ */

function showRoom(code) {

  roomCode = code;

  activeBank = null;
  activeBankKey = "";

  lastPreparationKey = "";
  preparingBank = false;
  bankError = "";

  previousTurn = "";
  previousEvent = "";

  ui["lobby-start"].hidden = true;
  ui["room-panel"].hidden = false;

  ui["room-code"].textContent = code;

}

/* ============================================================
   ROOM VOLGEN
============================================================ */

function watchRoom() {

  if (stopRoomListener) {

    stopRoomListener();

  }

  const roomReference = ref(

    database,

    "duelRooms/" + roomCode

  );

  stopRoomListener = onValue(

    roomReference,

    snapshot => {

      if (!snapshot.exists()) {

        roomNotice(
          "❌ De room bestaat niet meer.",
          "error"
        );

        return;

      }

      room = snapshot.val();

      if (
        room.hostUid === currentUserId
      ) {

        myRole = "host";

      } else if (

        room.guest?.uid === currentUserId

      ) {

        myRole = "guest";

      } else {

        myRole = "";

      }

      if (!myRole) {

        roomNotice(
          "❌ Je bent geen speler in deze room.",
          "error"
        );

        return;

      }

      renderRoom();

    },

    error => {

      console.error(error);

      roomNotice(

        "❌ Database lezen mislukt. " +
        "Controleer je Firebase Rules.",

        "error"

      );

    }

  );

}

/* ============================================================
   ROOM AANMAKEN
============================================================ */

async function createRoom() {

  if (
    !currentUserId ||
    !catalogReady ||
    busy
  ) {

    return;

  }

  const name = getPlayerName();

  if (!name) {
    return;
  }

  busy = true;

  updateLobbyControls();

  connectionNotice(
    "🏠 Room aanmaken..."
  );

  try {

    let lastError;

    for (
      let attempt = 0;
      attempt < 5;
      attempt++
    ) {

      const code =
        generateRoomCode();

      try {

        await set(

          ref(
            database,
            "duelRooms/" + code
          ),

          {

            hostUid: currentUserId,

            hostName: name,

            hostAvatar: selectedAvatar,

            createdAt: serverTimestamp()

          }

        );

        showRoom(code);

        watchRoom();

        connectionNotice(
          "✅ Room aangemaakt!",
          "success"
        );

        return;

      } catch (error) {

        lastError = error;

        if (

          error.code !== "PERMISSION_DENIED" &&

          error.code !== "permission-denied"

        ) {

          throw error;

        }

      }

    }

    throw lastError ||
      new Error(
        "Room aanmaken mislukt."
      );

  } catch (error) {

    console.error(error);

    connectionNotice(

      "❌ Room aanmaken mislukt. " +
      "Controleer de Firebase Rules.",

      "error"

    );

  } finally {

    busy = false;

    updateLobbyControls();

  }

}

/* ============================================================
   DEELNEMEN
============================================================ */

async function joinRoom() {

  if (

    !currentUserId ||

    !catalogReady ||

    busy

  ) {

    return;

  }

  const name = getPlayerName();

  const code = cleanRoomCode(

    ui["room-input"].value

  );

  if (!name) {
    return;
  }

  if (code.length !== 6) {

    connectionNotice(

      "❌ Vul een code van 6 tekens in.",

      "error"

    );

    return;

  }

  busy = true;

  updateLobbyControls();

  connectionNotice(
    "🔄 Deelnemen..."
  );

  try {

    await set(

      ref(

        database,

        "duelRooms/" +
        code +
        "/guest"

      ),

      {

        uid: currentUserId,

        name,

        avatar: selectedAvatar

      }

    );

    showRoom(code);

    watchRoom();

    connectionNotice(
      "✅ Je bent lid van de room!",
      "success"
    );

  } catch (error) {

    console.error(error);

    connectionNotice(

      "❌ Deelnemen mislukt. " +
      "Controleer de roomcode.",

      "error"

    );

  } finally {

    busy = false;

    updateLobbyControls();

  }

}

/* ============================================================
   EERSTE DUEL STARTEN
============================================================ */

async function startDuel() {

  if (

    myRole !== "host" ||

    !room?.guest ||

    !catalogReady

  ) {

    return;

  }

  ui["start-duel-button"].disabled = true;

  try {

    await runTransaction(

      ref(

        database,

        "duelRooms/" +
        roomCode +
        "/game"

      ),

      game => {

        if (game !== null) {

          return;

        }

        return initialGame();

      },

      {

        applyLocally: false

      }

    );

  } catch (error) {

    console.error(error);

    roomNotice(

      "❌ Duel starten mislukt: " +
      error.message,

      "error"

    );

  } finally {

    ui["start-duel-button"].disabled = false;

  }

}

/* ============================================================
   ANTWOORDBANK SYNCHRONISEREN

   Beide spelers moeten dezelfde inhoud
   en dezelfde puntentelling hebben.

   Pas bij twee identieke fingerprints
   begint de timer.
============================================================ */

async function prepareSharedQuestion(game) {

  if (

    !game ||

    game.status !== "playing" ||

    !myRole

  ) {

    return;

  }

  if (

    game.protocolVersion !== VERSION ||

    game.catalogHash !== catalogHash

  ) {

    bankError =
      "De spelers gebruiken verschillende " +
      "versies van QuizBallon. " +
      "Vernieuw beide pagina's en maak een nieuwe room.";

    roomNotice(
      "❌ " + bankError,
      "error"
    );

    updateAnswerControls();

    return;

  }

  const key =
    preparationKey(game);

  if (

    activeBankKey === key &&

    activeBank

  ) {

    return;

  }

  if (

    preparingBank &&

    lastPreparationKey === key

  ) {

    return;

  }

  if (

    lastPreparationKey === key &&

    bankError

  ) {

    return;

  }

  lastPreparationKey = key;

  preparingBank = true;

  activeBank = null;

  activeBankKey = "";

  bankError = "";

  updateAnswerControls();

  try {

    const selected =
      await loadQuestionBank(
        game.questionId
      );

    // Controleer of de room intussen
    // niet naar een andere vraag is gegaan.

    if (

      !room?.game ||

      preparationKey(room.game) !== key

    ) {

      return;

    }

    activeBank = selected;

    activeBankKey = key;

    const role = myRole;

    const readyField =

      role === "host"
        ? "readyHost"
        : "readyGuest";

    const localFingerprint =
      selected.fingerprint;

    await runTransaction(

      ref(

        database,

        "duelRooms/" +
        roomCode +
        "/game"

      ),

      current => {

        if (

          !current ||

          current.status !== "playing" ||

          preparationKey(current) !== key ||

          current.catalogHash !== catalogHash

        ) {

          return;

        }

        // Een bestaande actieve timer
        // nooit opnieuw starten.

        if (current.deadline > 0) {

          return;

        }

        const next =
          structuredClone(current);

        next[readyField] =
          localFingerprint;

        if (

          next.readyHost &&

          next.readyGuest &&

          next.readyHost === next.readyGuest

        ) {

          next.bankFingerprint =
            next.readyHost;

          next.deadline =
            Math.round(

              serverNow() +
              TURN_DURATION

            );

          next.lastEvent =
            "✅ Beide spelers hebben dezelfde vraag geladen!";

        }

        return next;

      },

      {

        applyLocally: false

      }

    );

    if (

      room?.game &&

      preparationKey(room.game) === key

    ) {

      renderRoom();

    }

    // Volgende vraag alvast op de
    // achtergrond voorbereiden.

    const nextIndex =

      (
        game.questionIndex + 1
      ) % questions.length;

    const nextQuestionId =
      questions[nextIndex]?.id;

    if (nextQuestionId) {

      loadQuestionBank(nextQuestionId)
        .catch(error => {

          console.warn(
            "Voorladen mislukt:",
            error
          );

        });

    }

  } catch (error) {

    console.error(error);

    if (lastPreparationKey === key) {

      bankError =
        "Antwoordbank laden mislukt: " +
        error.message;

      roomNotice(
        "❌ " + bankError,
        "error"
      );

    }

  } finally {

    if (lastPreparationKey === key) {

      preparingBank = false;

    }

    updateAnswerControls();

  }

}

/* ============================================================
   ANTWOORDBANK BESCHIKBAAR?
============================================================ */

function sharedBankReady(game) {

  if (

    !game ||

    game.protocolVersion !== VERSION ||

    game.catalogHash !== catalogHash ||

    !activeBank ||

    activeBankKey !== preparationKey(game) ||

    !game.bankFingerprint ||

    activeBank.fingerprint !==
      game.bankFingerprint ||

    game.readyHost !== game.readyGuest ||

    game.readyHost !== game.bankFingerprint ||

    game.deadline <= 0

  ) {

    return false;

  }

  return true;

}

/* ============================================================
   VOLGENDE VRAAG

   Firebase bepaalt de volgende unieke ID.
   De timer wordt opnieuw geblokkeerd totdat
   beide spelers klaar zijn.
============================================================ */

function nextQuestion(
  game,
  starter,
  time
) {

  game.questionIndex =

    (
      game.questionIndex + 1
    ) % questions.length;

  game.questionId =

    questions[game.questionIndex].id;

  game.round += 1;

  game.turn = starter;

  game.turnCount = 0;

  game.turnId += 1;

  game.deadline = 0;

  game.readyHost = "";

  game.readyGuest = "";

  game.bankFingerprint = "";

  game.bonusTurn = false;

  game.resetStarter = starter;

  delete game.used;

}

/* ============================================================
   PUNTEN EN EXTRA LEVENS
============================================================ */

function addPoints(
  game,
  role,
  points
) {

  game[role + "Score"] += points;

  if (

    game[role + "Lives"] >= MAX_LIVES

  ) {

    game[role + "Progress"] = 0;

    return false;

  }

  game[role + "Progress"] += points;

  if (

    game[role + "Progress"] >=
    EXTRA_LIFE_POINTS

  ) {

    game[role + "Progress"] -=
      EXTRA_LIFE_POINTS;

    game[role + "Lives"] += 1;

    if (

      game[role + "Lives"] >=
      MAX_LIVES

    ) {

      game[role + "Progress"] = 0;

    }

    return true;

  }

  return false;

}

/* ============================================================
   LIVE TYPEN
============================================================ */

function canType() {

  const game = room?.game;

  return Boolean(

    game &&

    game.status === "playing" &&

    sharedBankReady(game) &&

    game.turn === myRole &&

    serverNow() < game.deadline &&

    !sendingAnswer

  );

}

function cancelTyping() {

  clearTimeout(typingTimer);

  typingTimer = null;

}

function scheduleTyping() {

  cancelTyping();

  if (!canType()) {

    return;

  }

  typingTimer =
    setTimeout(
      sendTyping,
      160
    );

}

async function sendTyping() {

  if (

    !canType() ||

    !roomCode

  ) {

    return;

  }

  const game = room.game;

  const turnId = game.turnId;

  const text =

    myAnswerInput()
      .value
      .slice(0, 100);

  try {

    await set(

      ref(

        database,

        "duelRooms/" +
        roomCode +
        "/typing/" +
        myRole

      ),

      {

        turnId,

        text

      }

    );

  } catch (error) {

    // De beurt kan inmiddels zijn veranderd.

  }

}

/* ============================================================
   ANTWOORD VERSTUREN
============================================================ */

async function submitAnswer(event) {

  event.preventDefault();

  if (!canType()) {
    return;
  }

  const game = room.game;

  const input =
    myAnswerInput();

  const typed =
    input.value.trim();

  const question =
    questionFor(game);

  if (!question) {

    answerFeedback(

      "❌ De vraag kon niet worden geladen.",

      "bad"

    );

    return;

  }

  const answer =
    findAnswer(question, typed);

  if (!answer) {

    answerFeedback(

      "❌ Dit antwoord staat nog niet " +
      "in onze lijst. Probeer opnieuw.",

      "bad"

    );

    return;

  }

  if (

    game.used &&

    game.used[answer.key]

  ) {

    answerFeedback(

      "🚫 Dit antwoord is al gebruikt.",

      "bad"

    );

    return;

  }

  sendingAnswer = true;

  cancelTyping();

  updateAnswerControls();

  const submittedRole =
    myRole;

  const submittedTurnId =
    game.turnId;

  const submittedMatch =
    game.matchNumber;

  const submittedQuestionId =
    game.questionId;

  const submittedFingerprint =
    game.bankFingerprint;

  try {

    const gameReference = ref(

      database,

      "duelRooms/" +
      roomCode +
      "/game"

    );

    const result =
      await runTransaction(

        gameReference,

        currentGame => {

          if (

            !currentGame ||

            currentGame.status !== "playing" ||

            currentGame.turn !== submittedRole ||

            currentGame.turnId !== submittedTurnId ||

            currentGame.matchNumber !== submittedMatch ||

            currentGame.questionId !== submittedQuestionId ||

            currentGame.bankFingerprint !== submittedFingerprint ||

            currentGame.deadline <= 0 ||

            serverNow() >= currentGame.deadline

          ) {

            return;

          }

          if (

            currentGame.used &&

            currentGame.used[answer.key]

          ) {

            return;

          }

          const next =
            structuredClone(currentGame);

          if (!next.used) {

            next.used = {};

          }

          next.used[answer.key] = {

            name: answer.name,

            by: submittedRole,

            points: answer.points,

            order: next.turnCount + 1

          };

          next.turnCount += 1;

          const earnedExtraLife =
            addPoints(

              next,

              submittedRole,

              answer.points

            );

          next.lastEvent =

            "✅ " +

            playerNameFor(submittedRole) +

            ": " +

            answer.name +

            " (+" +

            answer.points +

            " punten)" +

            (

              earnedExtraLife
                ? " 💖 EXTRA LEVEN!"
                : ""

            );

          next.lastType =

            earnedExtraLife
              ? "extraLife"
              : "answer";

          next.lastLoser =
            submittedRole;

          next.eventNumber += 1;

          const time = serverNow();

          if (next.bonusTurn) {

            nextQuestion(

              next,

              next.resetStarter,

              time

            );

          } else if (

            next.turnCount >=
            MAX_ANSWERS

          ) {

            nextQuestion(

              next,

              otherRole(submittedRole),

              time

            );

          } else {

            next.turn =
              otherRole(submittedRole);

            next.turnId += 1;

            next.deadline =
              Math.round(

                time +
                TURN_DURATION

              );

          }

          return next;

        },

        {

          applyLocally: false

        }

      );

    if (result.committed) {

      input.value = "";

      answerFeedback(

        "✅ Goed! +" +
        answer.points +
        " punten.",

        "good"

      );

    } else {

      answerFeedback(

        "⏱️ De beurt is intussen veranderd.",

        "bad"

      );

    }

  } catch (error) {

    console.error(error);

    answerFeedback(

      "❌ Verzenden mislukt.",

      "bad"

    );

  } finally {

    sendingAnswer = false;

    updateAnswerControls();

  }

}

/* ============================================================
   TIMER VERWERKEN
============================================================ */

async function processTimeout() {

  const game = room?.game;

  if (

    processingTimeout ||

    !roomCode ||

    !game ||

    game.status !== "playing" ||

    !sharedBankReady(game) ||

    game.deadline <= 0 ||

    serverNow() < game.deadline

  ) {

    return;

  }

  processingTimeout = true;

  const expectedTurn =
    game.turnId;

  const expectedMatch =
    game.matchNumber;

  const expectedQuestion =
    game.questionId;

  try {

    await runTransaction(

      ref(

        database,

        "duelRooms/" +
        roomCode +
        "/game"

      ),

      currentGame => {

        if (

          !currentGame ||

          currentGame.status !== "playing" ||

          currentGame.turnId !== expectedTurn ||

          currentGame.matchNumber !== expectedMatch ||

          currentGame.questionId !== expectedQuestion ||

          currentGame.deadline <= 0 ||

          serverNow() < currentGame.deadline

        ) {

          return;

        }

        const next =
          structuredClone(currentGame);

        const loser = next.turn;

        const winner =
          otherRole(loser);

        next[loser + "Lives"] =
          Math.max(

            0,

            next[loser + "Lives"] - 1

          );

        next.lastType = "timeout";

        next.lastLoser = loser;

        next.eventNumber += 1;

        const time =
          serverNow();

        if (

          next[loser + "Lives"] === 0

        ) {

          next.status = "finished";

          next.winner = winner;

          next.deadline = 0;

          next.lastEvent =

            "💔 " +

            playerNameFor(loser) +

            " heeft geen levens meer!";

          return next;

        }

        if (next.bonusTurn) {

          next.lastEvent =

            "💔 " +

            playerNameFor(loser) +

            " verloor een leven. " +

            "Nieuwe vraag!";

          nextQuestion(

            next,

            next.resetStarter,

            time

          );

          return next;

        }

        next.bonusTurn = true;

        next.resetStarter = loser;

        next.turn = winner;

        next.turnId += 1;

        next.deadline =
          Math.round(

            time +
            TURN_DURATION

          );

        next.lastEvent =

          "💔 " +

          playerNameFor(loser) +

          " verloor een leven! " +

          "Laatste beurt op deze vraag.";

        return next;

      },

      {

        applyLocally: false

      }

    );

  } catch (error) {

    console.error(error);

  } finally {

    processingTimeout = false;

  }

}

/* ============================================================
   HARTJES EN VOORTGANG
============================================================ */

function heartText(lives) {

  return (

    "❤️".repeat(
      Math.max(0, lives)
    ) +

    "🖤".repeat(
      Math.max(0, 3 - lives)
    )

  );

}

function updateLifeProgress(
  playerRole,
  game
) {

  const full =

    game[playerRole + "Lives"] === 3;

  const progress =

    game[playerRole + "Progress"];

  const percentage = full

    ? 100

    : Math.round(

        progress /
        EXTRA_LIFE_POINTS *
        100

      );

  ui[playerRole + "-progress-fill"]
    .style.width =
      percentage + "%";

  ui[playerRole + "-progress-label"]
    .textContent =

      full

        ? "MAX LEVENS ❤️"

        : percentage + "%";

  ui[playerRole + "-progress-track"]
    .setAttribute(

      "aria-valuenow",

      String(percentage)

    );

}

/* ============================================================
   SPELERSKAARTEN TEKENEN
============================================================ */

function drawPlayers() {

  ui["host-name"].textContent =

    room.hostName || "Speler 1";

  ui["guest-name"].textContent =

    room.guest?.name || "Nog niemand";

  ui["host-avatar"].innerHTML =

    avatarSvg(
      room.hostAvatar || "astro"
    );

  ui["guest-avatar"].innerHTML =

    avatarSvg(
      room.guest?.avatar || "robot"
    );

  ui["host-turn-label"].textContent =

    "🔴 " +

    (
      room.hostName || "Speler 1"
    );

  ui["guest-turn-label"].textContent =

    "🔵 " +

    (
      room.guest?.name || "Speler 2"
    );

  ui["host-status"].textContent =

    myRole === "host"

      ? "Jij bent speler 1 ✅"

      : "Speler 1 verbonden";

  ui["guest-status"].textContent =

    !room.guest

      ? "Wachten..."

      : myRole === "guest"

        ? "Jij bent speler 2 ✅"

        : "Speler 2 verbonden";

  const game = room.game;

  for (const role of ["host", "guest"]) {

    ui[role + "-hearts"].textContent =

      heartText(

        game
          ? game[role + "Lives"]
          : 2

      );

    ui[role + "-score"].textContent =

      String(

        game
          ? game[role + "Score"]
          : 0

      );

    if (game) {

      updateLifeProgress(
        role,
        game
      );

    } else {

      ui[role + "-progress-fill"]
        .style.width = "0%";

      ui[role + "-progress-label"]
        .textContent = "0%";

    }

    ui[role + "-card"]
      .classList.toggle(

        "active",

        Boolean(

          game &&

          game.status === "playing" &&

          sharedBankReady(game) &&

          game.turn === role

        )

      );

  }

}

/* ============================================================
   ANTWOORDVAKKEN AAN- OF UITZETTEN
============================================================ */

function updateAnswerControls() {

  const game =
    room?.game;

  const ready =
    sharedBankReady(game);

  for (const role of ["host", "guest"]) {

    const active =

      ready &&

      game?.status === "playing" &&

      game.turn === role;

    ui[role + "-answer-lane"]
      .classList.toggle(

        "active",

        Boolean(active)

      );

    ui[role + "-turn-status"]
      .textContent =

        !ready

          ? "Antwoorden laden..."

          : active

            ? "🎯 AAN DE BEURT"

            : "Wachten...";

    ui[role + "-answer-input"]
      .disabled = !(

        role === myRole &&

        canType()

      );

    ui[role + "-answer-input"]
      .placeholder =

        !ready

          ? "Vraag wordt geladen..."

          : active

            ? (

                role === myRole

                  ? "Typ jouw antwoord..."

                  : "Tegenstander typt..."

              )

            : "Wachten op beurt...";

  }

  ui["answer-button"].disabled =
    !canType();

}

/* ============================================================
   TEGENSTANDER LIVE TONEN
============================================================ */

function renderTyping() {

  const game =
    room.game;

  if (

    !game ||

    game.status !== "playing" ||

    !sharedBankReady(game)

  ) {

    return;

  }

  for (const role of ["host", "guest"]) {

    if (role === myRole) {

      continue;

    }

    const entry =
      room.typing?.[role];

    ui[role + "-answer-input"].value =

      game.turn === role &&

      entry?.turnId === game.turnId

        ? entry.text || ""

        : "";

  }

}

/* ============================================================
   HARTJESANIMATIES
============================================================ */

function animateHeart(
  playerRole,
  gained
) {

  const particle =
    document.createElement("span");

  particle.className =

    "heart-particle" +

    (
      gained ? " gained" : ""
    );

  particle.textContent =

    gained ? "💖" : "💔";

  ui[playerRole + "-heart-effects"]
    .appendChild(particle);

  setTimeout(

    () => particle.remove(),

    1400

  );

}

/* ============================================================
   BALLON LATEN BRANDEN
============================================================ */

function animateBalloonBurn() {

  clearTimeout(burnTimer);

  ui["timer-balloon"]
    .classList.remove("burning");

  void ui["timer-balloon"].offsetWidth;

  ui["timer-balloon"]
    .classList.add("burning");

  burnTimer = setTimeout(

    () => {

      ui["timer-balloon"]
        .classList.remove("burning");

    },

    1100

  );

}

/* ============================================================
   NIEUWE GEBEURTENISSEN HERKENNEN
============================================================ */

function handleGameEvent(game) {

  const eventKey =

    game.matchNumber +

    ":" +

    game.eventNumber;

  if (previousEvent === "") {

    previousEvent = eventKey;

    return;

  }

  if (previousEvent === eventKey) {

    return;

  }

  previousEvent = eventKey;

  if (game.lastType === "timeout") {

    animateBalloonBurn();

    if (

      ["host", "guest"].includes(
        game.lastLoser
      )

    ) {

      animateHeart(
        game.lastLoser,
        false
      );

    }

  } else if (

    game.lastType === "extraLife" &&

    ["host", "guest"].includes(
      game.lastLoser
    )

  ) {

    animateHeart(
      game.lastLoser,
      true
    );

  }

}

/* ============================================================
   GEBRUIKTE ANTWOORDEN TONEN
============================================================ */

function renderUsedAnswers(game) {

  const answers =
    Object.values(
      game.used || {}
    );

  answers.sort(

    (a, b) =>
      a.order - b.order

  );

  ui["used-count"].textContent =
    String(answers.length);

  ui["used-list"].replaceChildren();

  if (answers.length === 0) {

    ui["used-list"].textContent =
      "Nog geen antwoorden.";

    return;

  }

  for (const answer of answers) {

    const element =
      document.createElement("span");

    element.className =
      "used-answer";

    element.textContent =

      answer.name +

      " (+" +

      answer.points +

      ")";

    ui["used-list"]
      .appendChild(element);

  }

}

/* ============================================================
   AUTOMATISCH BEGINNEN MET TYPEN
============================================================ */

function focusMyAnswer() {

  if (

    !canType() ||

    document.hidden

  ) {

    return;

  }

  const input =
    myAnswerInput();

  if (input.disabled) {

    return;

  }

  input.focus({

    preventScroll: true

  });

}

/* ============================================================
   WACHTEN OP GEZAMENLIJKE ANTWOORDBANK
============================================================ */

function renderLoadingQuestion(game) {

  const descriptor =
    questionMap.get(game.questionId);

  ui["round-display"].textContent =

    "VRAAG " +

    game.round +

    " · LADEN";

  ui["question-category"].textContent =

    descriptor?.category ||

    "KENNISVRAAG";

  ui["question-text"].textContent =

    "🎈 Volgende vraag voorbereiden...";

  ui["turn-timer"].textContent =

    "14";

  ui["turn-timer"]
    .classList.remove("urgent");

  ui["timer-balloon"]
    .classList.remove("danger");

  ui["timer-balloon"].style.setProperty(
    "--flame-scale",
    "0.15"
  );

  ui["timer-balloon"].style.setProperty(
    "--flame-opacity",
    "0.2"
  );

  ui["turn-message"].textContent =

    "Wachten totdat beide spelers " +

    "dezelfde antwoorden hebben geladen.";

  ui["host-answer-input"].value = "";

  ui["guest-answer-input"].value = "";

  ui["last-event"].textContent =

    game.lastEvent || "";

  hasFocused = false;

  renderUsedAnswers(game);

  updateAnswerControls();

  handleGameEvent(game);

}

/* ============================================================
   SPELSCHERM BIJWERKEN
============================================================ */

function renderGame(game) {

  if (!sharedBankReady(game)) {

    renderLoadingQuestion(game);

    return;

  }

  const question =
    questionFor(game);

  if (!question) {

    roomNotice(

      "❌ Vraag ontbreekt in de lokale vragenbank.",

      "error"

    );

    return;

  }

  const turnKey =

    game.matchNumber +

    ":" +

    game.turnId;

  if (turnKey !== previousTurn) {

    previousTurn = turnKey;

    cancelTyping();

    ui["host-answer-input"].value = "";

    ui["guest-answer-input"].value = "";

    answerFeedback("");

    hasFocused = false;

  }

  ui["round-display"].textContent =

    "VRAAG " +

    game.round +

    " · " +

    game.turnCount +

    "/12 ANTWOORDEN";

  ui["question-category"].textContent =

    question.category ||

    "KENNISVRAAG";

  ui["question-text"].textContent =

    question.question;

  if (game.turn === myRole) {

    ui["turn-message"].textContent =

      "🎯 JIJ BENT AAN DE BEURT! " +

      "Je hebt 14 seconden.";

  } else {

    ui["turn-message"].textContent =

      "👀 " +

      playerNameFor(game.turn) +

      " typt een antwoord...";

  }

  if (game.bonusTurn) {

    ui["turn-message"].textContent +=

      " Laatste beurt op deze vraag.";

  }

  ui["last-event"].textContent =

    game.lastEvent;

  renderUsedAnswers(game);

  updateAnswerControls();

  renderTyping();

  handleGameEvent(game);

  if (

    game.turn === myRole &&

    !hasFocused

  ) {

    hasFocused = true;

    requestAnimationFrame(
      focusMyAnswer
    );

    setTimeout(
      focusMyAnswer,
      70
    );

  }

}

/* ============================================================
   WINNAAR + OPNIEUW SPELEN
============================================================ */

function renderWinner(game) {

  ui["winner-title"].textContent =

    "🏆 " +

    playerNameFor(game.winner) +

    " WINT!";

  ui["winner-description"].textContent =

    playerNameFor("host") +

    ": " +

    game.hostScore +

    " punten · " +

    playerNameFor("guest") +

    ": " +

    game.guestScore +

    " punten";

  const myVote =

    room.rematch?.[myRole] ===

    game.matchNumber;

  const opponentVote =

    room.rematch?.[otherRole(myRole)] ===

    game.matchNumber;

  if (!myVote) {

    ui["new-room-button"].textContent =

      "🔄 OPNIEUW SPELEN IN DEZELFDE ROOM";

    ui["new-room-button"].disabled =
      false;

  } else if (opponentVote) {

    ui["new-room-button"].textContent =

      "✅ Nieuw duel wordt gestart...";

    ui["new-room-button"].disabled =
      true;

  } else {

    ui["new-room-button"].textContent =

      "✅ Klaar! Wachten op tegenstander...";

    ui["new-room-button"].disabled =
      true;

  }

}

/* ============================================================
   COMPLETE ROOM TONEN
============================================================ */

function renderRoom() {

  if (!room) {
    return;
  }

  drawPlayers();

  const game =
    room.game;

  ui["start-duel-button"].hidden = !(

    myRole === "host" &&

    Boolean(room.guest) &&

    !game

  );

  // Wachtkamer.

  if (!game) {

    ui["game-section"].hidden = true;

    ui["winner-section"].hidden = true;

    if (room.guest) {

      roomNotice(

        "✅ Beide spelers zijn verbonden! " +

        (

          myRole === "host"

            ? "Start het duel."

            : "Wacht op de maker."

        ),

        "success"

      );

    } else {

      roomNotice(

        "⏳ Deel de roomcode met een vriend."

      );

    }

    return;

  }

  // Eindscherm.

  if (game.status === "finished") {

    handleGameEvent(game);

    ui["game-section"].hidden = true;

    ui["winner-section"].hidden = false;

    renderWinner(game);

    roomNotice(

      "🏆 Het duel is afgelopen!",

      "success"

    );

    if (myRole === "host") {

      tryStartRematch();

    }

    return;

  }

  // Actief duel.

  ui["game-section"].hidden = false;

  ui["winner-section"].hidden = true;

  // Controleer de versie.

  if (

    game.protocolVersion !== VERSION ||

    game.catalogHash !== catalogHash

  ) {

    roomNotice(

      "❌ Verschillende QuizBallon-versies. " +

      "Vernieuw beide pagina's en maak een nieuwe room.",

      "error"

    );

    renderLoadingQuestion(game);

    return;

  }

  // Controleer of beide banken gelijk zijn.

  if (

    game.readyHost &&

    game.readyGuest &&

    game.readyHost !== game.readyGuest

  ) {

    roomNotice(

      "❌ De antwoordbanken verschillen. " +

      "Vernieuw beide pagina's en maak een nieuwe room.",

      "error"

    );

    renderLoadingQuestion(game);

    return;

  }

  if (sharedBankReady(game)) {

    roomNotice(

      "⚔️ Het duel is bezig!",

      "success"

    );

    renderGame(game);

    return;

  }

  // Antwoordbank nog niet gereed.

  renderLoadingQuestion(game);

  if (bankError &&

      lastPreparationKey === preparationKey(game)

  ) {

    roomNotice(

      "❌ " + bankError,

      "error"

    );

  } else {

    roomNotice(

      "⏳ Beide spelers laden dezelfde vraag..."

    );

  }

  prepareSharedQuestion(game);

}

/* ============================================================
   OPNIEUW SPELEN: STEM UITBRENGEN
============================================================ */

async function voteForRematch() {

  const game =
    room?.game;

  if (

    !game ||

    game.status !== "finished" ||

    !myRole

  ) {

    return;

  }

  try {

    await set(

      ref(

        database,

        "duelRooms/" +

        roomCode +

        "/rematch/" +

        myRole

      ),

      game.matchNumber

    );

  } catch (error) {

    console.error(error);

    roomNotice(

      "❌ Opnieuw spelen kon niet " +

      "worden bevestigd.",

      "error"

    );

  }

}

/* ============================================================
   OPNIEUW SPELEN: NIEUW POTJE
============================================================ */

async function tryStartRematch() {

  const game =
    room?.game;

  if (

    rematchBusy ||

    myRole !== "host" ||

    game?.status !== "finished"

  ) {

    return;

  }

  const hostReady =

    room.rematch?.host ===

    game.matchNumber;

  const guestReady =

    room.rematch?.guest ===

    game.matchNumber;

  if (!hostReady || !guestReady) {

    return;

  }

  rematchBusy = true;

  try {

    const nextMatchNumber =

      game.matchNumber + 1;

    await runTransaction(

      ref(

        database,

        "duelRooms/" +

        roomCode +

        "/game"

      ),

      currentGame => {

        if (

          !currentGame ||

          currentGame.status !== "finished" ||

          currentGame.matchNumber !==
            game.matchNumber

        ) {

          return;

        }

        return initialGame(
          nextMatchNumber
        );

      },

      {

        applyLocally: false

      }

    );

  } catch (error) {

    console.error(error);

    roomNotice(

      "❌ Opnieuw starten mislukt.",

      "error"

    );

  } finally {

    rematchBusy = false;

  }

}

/* ============================================================
   TIMER EN GROEIENDE VLAM
============================================================ */

function updateTimer() {

  const game =
    room?.game;

  if (

    !game ||

    game.status !== "playing"

  ) {

    return;

  }

  // Geen timer tijdens het laden.

  if (!sharedBankReady(game)) {

    ui["turn-timer"].textContent =
      "14";

    updateAnswerControls();

    return;

  }

  const timeLeft =

    game.deadline - serverNow();

  const secondsLeft = Math.max(

    0,

    Math.ceil(
      timeLeft / 1000
    )

  );

  const progress = Math.max(

    0,

    Math.min(

      1,

      1 - timeLeft / TURN_DURATION

    )

  );

  ui["turn-timer"].textContent =

    String(secondsLeft);

  const urgent =

    secondsLeft <= 4;

  ui["turn-timer"]
    .classList.toggle(

      "urgent",

      urgent

    );

  ui["timer-balloon"]
    .classList.toggle(

      "danger",

      urgent

    );

  const flameScale =

    0.15 + progress * 2.3;

  const flameOpacity =

    0.2 + progress * 0.8;

  ui["timer-balloon"].style.setProperty(

    "--flame-scale",

    flameScale.toFixed(2)

  );

  ui["timer-balloon"].style.setProperty(

    "--flame-opacity",

    flameOpacity.toFixed(2)

  );

  updateAnswerControls();

  if (timeLeft <= 0) {

    processTimeout();

  }

}

setInterval(
  updateTimer,
  150
);

/* ============================================================
   ROOMCODE KOPIËREN
============================================================ */

async function copyCode() {

  try {

    await navigator.clipboard.writeText(

      roomCode

    );

    ui["copy-button"].textContent =

      "✅ Gekopieerd";

    setTimeout(() => {

      ui["copy-button"].textContent =

        "📋 Kopieer code";

    }, 2000);

  } catch (error) {

    roomNotice(

      "Selecteer de code om te kopiëren."

    );

  }

}

/* ============================================================
   KNOPPEN VERBINDEN
============================================================ */

ui["create-button"].addEventListener(

  "click",

  createRoom

);

ui["join-button"].addEventListener(

  "click",

  joinRoom

);

ui["start-duel-button"].addEventListener(

  "click",

  startDuel

);

ui["answer-form"].addEventListener(

  "submit",

  submitAnswer

);

ui["new-room-button"].addEventListener(

  "click",

  voteForRematch

);

ui["copy-button"].addEventListener(

  "click",

  copyCode

);

/* ============================================================
   ROOMCODE INVOEREN
============================================================ */

ui["room-input"].addEventListener(

  "input",

  () => {

    ui["room-input"].value =

      cleanRoomCode(

        ui["room-input"].value

      );

  }

);

ui["room-input"].addEventListener(

  "keydown",

  event => {

    if (event.key === "Enter") {

      event.preventDefault();

      joinRoom();

    }

  }

);

/* ============================================================
   LIVE TYPEN EN ENTER
============================================================ */

for (const role of ["host", "guest"]) {

  const input =

    ui[role + "-answer-input"];

  input.addEventListener(

    "input",

    scheduleTyping

  );

  input.addEventListener(

    "keydown",

    event => {

      if (event.key === "Enter") {

        event.preventDefault();

        ui["answer-form"].requestSubmit();

      }

    }

  );

}

/* ============================================================
   AUTOMATISCHE FOCUS BIJ TERUGKEREN
============================================================ */

document.addEventListener(

  "visibilitychange",

  () => {

    if (!document.hidden) {

      focusMyAnswer();

    }

  }

);

/* ============================================================
   DEBUG-INFORMATIE

   Hiermee kunnen we later precies controleren
   welke vraag-ID en antwoordbank actief zijn.
============================================================ */

window.QUIZBALLON_DUEL_DEBUG = {

  version: VERSION,

  getCatalog() {

    return questions.map(question => ({

      id: question.id,

      question: question.question,

      category: question.category,

      source: question.source

    }));

  },

  getState() {

    return {

      roomCode,

      myRole,

      catalogHash,

      questions:
        questions.length,

      loadedBanks:
        loadedBanks.size,

      activeQuestionId:
        room?.game?.questionId || null,

      activeQuestion:
        activeBank?.question || null,

      activeAnswers:
        activeBank?.answers?.length || 0,

      fingerprint:
        activeBank?.fingerprint || null,

      sharedFingerprint:
        room?.game?.bankFingerprint || null,

      ready:
        sharedBankReady(room?.game),

      bankError,

      game:
        room?.game || null

    };

  },

  async testAnswer(questionId, answer) {

    const bank =

      await loadQuestionBank(questionId);

    return {

      question: bank.question,

      answers: bank.answers.length,

      result: findAnswer(bank, answer)

    };

  }

};

/* ============================================================
   FIREBASE INITIALISEREN
============================================================ */

async function initialize() {

  renderAvatarPicker();

  ui["turn-timer"].textContent =
    "14";

  const footer =

    document.querySelector(

      ".duel-footer-note"

    );

  if (footer) {

    footer.textContent =

      footer.textContent.replace(

        "12 seconden",

        "14 seconden"

      );

  }

  updateLobbyControls();

  connectionNotice(

    "🔄 QuizBallon wordt voorbereid..."

  );

  try {

    const [

      authResult

    ] = await Promise.all([

      signInAnonymously(auth),

      initializeQuestionCatalog()

    ]);

    currentUserId =

      authResult.user.uid;

    connectionNotice(

      "✅ Verbonden! Kies je naam en karakter.",

      "success"

    );

    updateLobbyControls();

    console.log(

      "🎈 QuizBallon Duel V9.4 gestart!"

    );

    console.log(

      "📚 Aantal duelvragen:",

      questions.length

    );

    console.log(

      "✅ Centrale antwoord-loader actief."

    );

    console.log(

      "✅ Gezamenlijke vraag-ID's actief."

    );

    console.log(

      "✅ Controle op identieke antwoordbanken actief."

    );

    console.log(

      "✅ Nieuwe puntentelling beschikbaar."

    );

  } catch (error) {

    console.error(error);

    connectionNotice(

      "❌ Kon QuizBallon niet starten: " +

      error.message,

      "error"

    );

  }

}

initialize();
