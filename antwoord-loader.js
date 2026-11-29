/* ============================================================
   QUIZBALLON V9.4
   UNIVERSELE ANTWOORD-LOADER

   - Centrale antwoordendatabase
   - Vaste vraag-ID's
   - Antwoorden laden wanneer nodig
   - Ondersteuning voor synoniemen
   - Nieuwe puntentelling
   - Ondersteuning voor raketantwoorden
   - Tijdelijk geheugen voor geladen vragen
   - Uitbreidbaar naar toekomstige categorieën
============================================================ */

(function () {

  "use strict";

  const VERSION = "9.4.0";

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
     3. VRAAG-ID HERKENNEN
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

      id: "qb650-" +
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
     4. CONTROLEREN OF EEN VRAAG BESCHIKBAAR IS
  ========================================================== */

  function ondersteunt(vraag) {

    return herkenVraag(vraag) !== null;

  }


  /* ==========================================================
     5. ANTWOORDBANK CONTROLEREN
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
     6. ANTWOORDBANK LADEN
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
     7. SNELLE ANTWOORDINDEX MAKEN
  ========================================================== */

  function maakIndex(antwoorden) {

    if (!Array.isArray(antwoorden)) {

      return new Map();

    }

    if (antwoordIndexen.has(antwoorden)) {

      return antwoordIndexen.get(antwoorden);

    }

    const index = new Map();

    // Eerst alle officiële hoofdnamen toevoegen.

    for (const antwoord of antwoorden) {

      const sleutel = normaliseer(

        antwoord.answer

      );

      if (sleutel && !index.has(sleutel)) {

        index.set(sleutel, antwoord);

      }

    }

    // Daarna alle alternatieve namen toevoegen.

    for (const antwoord of antwoorden) {

      const aliases = Array.isArray(antwoord.aliases)

        ? antwoord.aliases

        : [];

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
     8. ANTWOORD CONTROLEREN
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
     9. BESTAANDE SPELVRAAG UITBREIDEN

     Andere categorieën blijven hun oude
     antwoordendatabase gebruiken.

     Lettervragen worden later afzonderlijk
     aangesloten vanuit daily.js.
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
     10. MEERDERE VRAGEN VOORBEREIDEN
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
     11. VRAAG ALVAST OP DE ACHTERGROND LADEN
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
     12. TOEKOMSTIGE CATEGORIEËN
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
     13. CACHE BEHEREN
  ========================================================== */

  function cacheLeegmaken() {

    cache.clear();

  }


  /* ==========================================================
     14. STATISTIEKEN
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
     15. BESCHIKBAAR MAKEN VOOR ALLE SPELMODI
  ========================================================== */

  window.QUIZBALLON_ANTWOORD_LOADER = Object.freeze({

    version: VERSION,

    normaliseer,

    ondersteunt,

    herkenVraag,

    laad,

    zoekAntwoord,

    bereidVraagVoor,

    bereidVragenVoor,

    voorladen,

    registreerCategorie,

    cacheLeegmaken,

    statistieken

  });


  console.info(

    "🎈 QuizBallon antwoord-loader " +

    VERSION +

    " gereed."

  );

})();
