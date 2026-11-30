/* ============================================================

   QUIZBALLON V10.0
   AARDRIJKSKUNDE - CENTRALE ANTWOORDENDATABASE

   50 unieke vragen
   Vaste vraagafhankelijke puntentelling
   Uitgebreide geografische antwoordrecords
   Nederlandse en internationale benamingen
   Alternatieve schrijfwijzen
   Automatische antwoordkoppelingen
   Afzonderlijke antwoordbanken
   Positieve en negatieve kwaliteitscontroles

   DEEL 1
   Basisstructuur, landen en hoofdsteden

============================================================ */

(function () {

  "use strict";

  const VERSION = "10.0.0";

  const CATEGORY = "Aardrijkskunde";

  const CATEGORY_SLUG = "aardrijkskunde";

  const CATEGORY_LABEL = "🌍 AARDRIJKSKUNDE";

  const QUESTION_COUNT = 50;

  const TARGET_ANSWERS = 1000;

  const BUILD_STARTED = Date.now();

  /* ==========================================================
     1. ALLE 50 BESTAANDE VRAGEN

     De vraag-ID's blijven identiek aan V8.
  ========================================================== */

  const vragen = [

    null,

    "Noem een land in Europa.",

    "Noem een land in Afrika.",

    "Noem een land in Azië.",

    "Noem een land in Noord- of Zuid-Amerika.",

    "Noem een land waar je op vakantie kunt gaan.",

    "Noem een land dat aan zee ligt.",

    "Noem een land waar je bergen kunt vinden.",

    "Noem een land dat groter is dan Nederland.",

    "Noem een Europees land waar je met de auto naartoe kunt.",

    "Noem een land met een beroemde hoofdstad.",

    "Noem een stad in Nederland.",

    "Noem een stad in België.",

    "Noem een Europese hoofdstad.",

    "Noem een hoofdstad buiten Europa.",

    "Noem een stad waar veel toeristen naartoe gaan.",

    "Noem een stad die aan een rivier ligt.",

    "Noem een plaats aan de kust.",

    "Noem een bekende wereldstad.",

    "Noem een plaats in Duitsland.",

    "Noem een plaats in Frankrijk.",

    "Noem een eiland.",

    "Noem een eiland waar mensen wonen.",

    "Noem een eiland dat bekendstaat als vakantiebestemming.",

    "Noem een plek waar je op het strand kunt liggen.",

    "Noem een eilandengroep.",

    "Noem een rivier.",

    "Noem een rivier in Europa.",

    "Noem een rivier buiten Europa.",

    "Noem een meer.",

    "Noem een zee of oceaan.",

    "Noem een berg.",

    "Noem een gebergte.",

    "Noem een gebied met veel zand.",

    "Noem een woestijn.",

    "Noem een vulkaan.",

    "Noem een natuurgebied dat op een kaart staat.",

    "Noem een provincie in Nederland.",

    "Noem een provincie in België.",

    "Noem een streek in Nederland.",

    "Noem een land dat aan Duitsland grenst.",

    "Noem een land dat aan de Middellandse Zee ligt.",

    "Noem een geografische plek met veel water.",

    "Noem iets wat je op een wereldkaart kunt aanwijzen.",

    "Noem een beroemd natuurwonder dat je op reis kunt bezoeken.",

    "Noem een beroemde plek in Azië.",

    "Noem een beroemde plek in Amerika.",

    "Noem een plek die boven de poolcirkel ligt.",

    "Noem een plaats waar je kunt skiën.",

    "Noem een land waar een bekende voetbalcompetitie wordt gespeeld.",

    "Noem een plek die je in een reisgids kunt tegenkomen."

  ];

  /* ==========================================================
     2. REALISTISCHE STREEFGETALLEN

     Dit zijn ontwikkeldoelen, geen automatische
     garanties van volledigheid.

     Synoniemen worden niet als nieuwe plaatsen geteld.
  ========================================================== */

  const doelen = {

    1: 45,
    2: 54,
    3: 48,
    4: 35,
    5: 195,
    6: 150,
    7: 100,
    8: 100,
    9: 40,
    10: 100,

    11: 1000,
    12: 600,
    13: 45,
    14: 150,
    15: 1000,
    16: 1000,
    17: 1000,
    18: 1000,
    19: 1000,
    20: 1000,

    21: 1000,
    22: 1000,
    23: 500,
    24: 1000,
    25: 300,

    26: 1000,
    27: 1000,
    28: 1000,
    29: 1000,
    30: 100,

    31: 1000,
    32: 500,
    33: 500,
    34: 100,
    35: 1000,
    36: 1000,

    37: 12,
    38: 10,
    39: 300,
    40: 9,
    41: 21,

    42: 1000,
    43: 1000,
    44: 500,
    45: 1000,
    46: 1000,
    47: 300,
    48: 1000,
    49: 100,
    50: 1000

  };

  /* ==========================================================
     3. CENTRALE DATASTRUCTUREN
  ========================================================== */

  const records = new Map();

  const naamIndex = new Map();

  const landen = new Map();

  const hoofdsteden = new Map();

  const positieveTests = [];

  const negatieveTests = [];

  const scoreTests = [];

  const raketTests = [];

  const waarschuwingen = [];

  const conflicten = [];

  const statistieken = {

    nieuweRecords: 0,

    bestaandeRecords: 0,

    nieuweKoppelingen: 0,

    bestaandeKoppelingen: 0,

    nieuweAliases: 0,

    ongeldigeKoppelingen: 0

  };

  /* ==========================================================
     4. NORMALISATIE

     Identiek aan de centrale antwoord-loader.
  ========================================================== */

  function normaal(value) {

    return String(value ?? "")

      .normalize("NFKD")

      .replace(/[\u0300-\u036f]/g, "")

      .toLowerCase()

      .replace(/ß/g, "ss")

      .replace(/æ/g, "ae")

      .replace(/œ/g, "oe")

      .replace(/[^a-z0-9]/g, "");

  }

  /* ==========================================================
     5. TEKSTLIJSTEN VERWERKEN
  ========================================================== */

  function lijst(value) {

    if (Array.isArray(value)) {

      return value

        .map(item => String(item).trim())

        .filter(Boolean);

    }

    return String(value || "")

      .split(";")

      .map(item => item.trim())

      .filter(Boolean);

  }

  function uniek(value) {

    return [...new Set(lijst(value))];

  }

  function regels(value) {

    return String(value || "")

      .split(/\r?\n/)

      .map(line => line.trim())

      .filter(line =>

        line &&

        !line.startsWith("#") &&

        !line.startsWith("//")

      );

  }

  /* ==========================================================
     6. VASTE VRAAG-ID
  ========================================================== */

  function vraagId(nummer) {

    return "qb650-" +

      CATEGORY_SLUG +

      "-" +

      String(nummer).padStart(2, "0");

  }

  /* ==========================================================
     7. PUNTEN CONTROLEREN

     Normale antwoorden: 10 - 99
     Expliciete raketantwoorden: 100
  ========================================================== */

  function normalePunten(value) {

    const number = Number(value);

    if (!Number.isFinite(number)) {

      return 60;

    }

    return Math.max(

      10,

      Math.min(

        99,

        Math.round(number)

      )

    );

  }

  /* ==========================================================
     8. NAMEN INDEXEREN
  ========================================================== */

  function indexeer(naam, record) {

    const key = normaal(naam);

    if (!key) {

      return;

    }

    if (!naamIndex.has(key)) {

      naamIndex.set(key, new Set());

    }

    naamIndex.get(key).add(record.id);

  }

  /* ==========================================================
     9. RECORD ZOEKEN
  ========================================================== */

  function zoekAlle(naam, type = null) {

    const key = normaal(naam);

    const ids = naamIndex.get(key);

    if (!ids) {

      return [];

    }

    return [...ids]

      .map(id => records.get(id))

      .filter(Boolean)

      .filter(record =>

        !type || record.type === type

      );

  }

  function zoekEen(naam, type = null) {

    const gevonden = zoekAlle(naam, type);

    if (gevonden.length === 1) {

      return gevonden[0];

    }

    const exact = gevonden.filter(

      record =>

        normaal(record.naam) === normaal(naam)

    );

    if (exact.length === 1) {

      return exact[0];

    }

    return null;

  }

  /* ==========================================================
     10. ALTERNATIEVE NAMEN TOEVOEGEN
  ========================================================== */

  function voegAliasToe(record, alias) {

    alias = String(alias || "").trim();

    if (!alias || !normaal(alias)) {

      return false;

    }

    if (alias === record.naam) {

      return false;

    }

    if (record.aliases.has(alias)) {

      return false;

    }

    record.aliases.add(alias);

    indexeer(alias, record);

    statistieken.nieuweAliases++;

    return true;

  }

  /* ==========================================================
     11. GEOGRAFISCH RECORD TOEVOEGEN

     Een rivier en een land kunnen dezelfde naam
     hebben zonder hetzelfde record te zijn.

     Voorbeeld:
     Congo als land
     Congo als rivier
  ========================================================== */

  function voegRecordToe(

    naam,

    type,

    aliases = [],

    metadata = {}

  ) {

    naam = String(naam || "").trim();

    type = String(type || "").trim();

    if (!normaal(naam) || !type) {

      throw new Error(

        "Ongeldig geografisch record."

      );

    }

    const id = [

      normaal(type),

      normaal(metadata.land || ""),

      normaal(metadata.regio || ""),

      normaal(naam)

    ].join(":");

    let record = records.get(id);

    if (!record) {

      record = {

        id,

        naam,

        type,

        aliases: new Set(),

        vragen: new Map(),

        raketten: new Set(),

        metadata: {

          ...metadata

        }

      };

      records.set(id, record);

      indexeer(naam, record);

      statistieken.nieuweRecords++;

    } else {

      statistieken.bestaandeRecords++;

    }

    for (const alias of lijst(aliases)) {

      voegAliasToe(record, alias);

    }

    return record;

  }

  /* ==========================================================
     12. ANTWOORD AAN VRAAG KOPPELEN
  ========================================================== */

  function koppel(

    record,

    nummer,

    punten = 60,

    overschrijven = false

  ) {

    nummer = Number(nummer);

    if (

      !record ||

      !Number.isInteger(nummer) ||

      nummer < 1 ||

      nummer > QUESTION_COUNT

    ) {

      statistieken.ongeldigeKoppelingen++;

      return false;

    }

    punten = normalePunten(punten);

    if (record.vragen.has(nummer)) {

      if (overschrijven) {

        record.vragen.set(nummer, punten);

      }

      statistieken.bestaandeKoppelingen++;

      return false;

    }

    record.vragen.set(nummer, punten);

    statistieken.nieuweKoppelingen++;

    return true;

  }

  function koppelMeerdere(

    record,

    nummers,

    punten = 60

  ) {

    for (const nummer of nummers) {

      koppel(record, nummer, punten);

    }

    return record;

  }

  /* ==========================================================
     13. GROEPEN ANTWOORDEN TOEVOEGEN
  ========================================================== */

  function voegGroepToe(

    type,

    tekst,

    nummers,

    punten = 60,

    metadata = {}

  ) {

    for (const invoer of lijst(tekst)) {

      const onderdelen = invoer

        .split("=")

        .map(item => item.trim())

        .filter(Boolean);

      const naam = onderdelen.shift();

      if (!naam) {

        continue;

      }

      const record = voegRecordToe(

        naam,

        type,

        onderdelen,

        metadata

      );

      koppelMeerdere(

        record,

        nummers,

        punten

      );

    }

  }

  /* ==========================================================
     14. BESTAANDE RECORDS EXTRA KOPPELEN
  ========================================================== */

  function koppelNamen(

    type,

    tekst,

    nummers,

    punten = 60,

    overschrijven = false

  ) {

    for (const naam of lijst(tekst)) {

      const record = zoekEen(

        naam,

        type

      );

      if (!record) {

        waarschuwingen.push({

          type: "ontbrekende-naam",

          naam,

          recordType: type,

          vragen: nummers

        });

        continue;

      }

      for (const nummer of nummers) {

        koppel(

          record,

          nummer,

          punten,

          overschrijven

        );

      }

    }

  }

  /* ==========================================================
     15. VASTE PUNTEN PER VRAAG

     De databasegrootte verandert de punten niet.
  ========================================================== */

  function stelPuntenIn(

    naam,

    type,

    nummer,

    punten

  ) {

    const record = zoekEen(

      naam,

      type

    );

    if (!record) {

      waarschuwingen.push({

        type: "score-record-ontbreekt",

        naam,

        nummer

      });

      return;

    }

    if (!record.vragen.has(nummer)) {

      waarschuwingen.push({

        type: "score-koppeling-ontbreekt",

        naam,

        nummer

      });

      return;

    }

    record.vragen.set(

      nummer,

      normalePunten(punten)

    );

  }

  /* ==========================================================
     16. EXPLICIETE RAKETANTWOORDEN

     Een onbekend antwoord wordt niet automatisch
     een raket door de grootte van de database.
  ========================================================== */

  function maakRaket(

    naam,

    type,

    nummer

  ) {

    const record = zoekEen(

      naam,

      type

    );

    if (

      !record ||

      !record.vragen.has(nummer)

    ) {

      waarschuwingen.push({

        type: "ongeldige-raket",

        naam,

        nummer

      });

      return false;

    }

    record.raketten.add(nummer);

    raketTests.push({

      nummer,

      naam,

      punten: 100

    });

    return true;

  }

  /* ==========================================================
     17. AUTOMATISCHE TESTS REGISTREREN
  ========================================================== */

  function verwachtGeldig(nummer, tekst) {

    for (const naam of lijst(tekst)) {

      positieveTests.push({

        nummer,

        naam,

        geldig: true

      });

    }

  }

  function verwachtOngeldig(nummer, tekst) {

    for (const naam of lijst(tekst)) {

      negatieveTests.push({

        nummer,

        naam,

        geldig: false

      });

    }

  }

  function verwachtPunten(

    nummer,

    naam,

    punten

  ) {

    scoreTests.push({

      nummer,

      naam,

      punten

    });

  }

  /* ==========================================================
     18. LANDENREGISTRATIE

     Codes:
     EU = Europa
     AF = Afrika
     AS = Azië
     AM = Amerika
     OC = Oceanië

     De landen worden gekoppeld op basis van
     expliciete geografische eigenschappen.

     Grenzen, bergen en zeekust worden niet
     zomaar afgeleid uit de naam van een land.

     Formaat:

     Land | Aliassen | Hoofdstad | Aliassen hoofdstad
  ========================================================== */

  function registreerLanden(continent, tekst) {

    for (const regel of regels(tekst)) {

      const [

        naam,

        aliasTekst = "",

        hoofdstad = "",

        hoofdstadAliases = ""

      ] = regel

        .split("|")

        .map(item => item.trim());

      if (!naam) {

        continue;

      }

      const land = voegRecordToe(

        naam,

        "land",

        aliasTekst,

        {

          continent

        }

      );

      landen.set(

        normaal(naam),

        land

      );

      if (continent === "EU") {

        koppel(land, 1, 45);

      }

      if (continent === "AF") {

        koppel(land, 2, 45);

      }

      if (continent === "AS") {

        koppel(land, 3, 45);

      }

      if (continent === "AM") {

        koppel(land, 4, 45);

      }

      koppel(land, 43, 40);

      if (!hoofdstad) {

        continue;

      }

      const stad = voegRecordToe(

        hoofdstad,

        "stad",

        hoofdstadAliases,

        {

          land: naam,

          continent,

          hoofdstad: true

        }

      );

      hoofdsteden.set(

        normaal(naam),

        stad

      );

      koppel(

        stad,

        continent === "EU" ? 13 : 14,

        60

      );

      koppel(stad, 43, 55);

    }

  }

  /* ==========================================================
     19. EUROPA
  ========================================================== */

  registreerLanden("EU", `

    Nederland|Netherlands;The Netherlands|Amsterdam|

    België|Belgium|Brussel|Brussels;Bruxelles

    Duitsland|Germany;Deutschland|Berlijn|Berlin

    Frankrijk|France|Parijs|Paris

    Spanje|Spain;España;Espana|Madrid|

    Portugal||Lissabon|Lisbon;Lisboa

    Italië|Italy;Italia|Rome|Roma

    Verenigd Koninkrijk|United Kingdom;UK;Groot-Brittannië;Groot Brittannië|Londen|London

    Ierland|Ireland|Dublin|

    IJsland|Iceland|Reykjavik|Reykjavík

    Noorwegen|Norway;Norge|Oslo|

    Zweden|Sweden;Sverige|Stockholm|

    Finland|Suomi|Helsinki|Helsingfors

    Denemarken|Denmark;Danmark|Kopenhagen|Copenhagen;København

    Zwitserland|Switzerland;Schweiz;Suisse;Svizzera|Bern|Berne

    Oostenrijk|Austria;Österreich|Wenen|Vienna;Wien

    Luxemburg|Luxembourg|Luxemburg|Luxembourg;Luxemburg-stad

    Liechtenstein||Vaduz|

    Monaco||Monaco|

    Andorra||Andorra la Vella|

    San Marino||San Marino|

    Vaticaanstad|Vatican City;Vaticaan|Vaticaanstad|Vatican City

    Malta||Valletta|La Valletta

    Griekenland|Greece;Hellas|Athene|Athens;Athina

    Polen|Poland;Polska|Warschau|Warsaw;Warszawa

    Tsjechië|Czechia;Tsjechische Republiek;Czech Republic|Praag|Prague;Praha

    Slowakije|Slovakia|Bratislava|

    Hongarije|Hungary|Boedapest|Budapest

    Roemenië|Romania|Boekarest|Bucharest;Bucuresti;București

    Bulgarije|Bulgaria|Sofia|Sofiya

    Slovenië|Slovenia|Ljubljana|

    Kroatië|Croatia;Hrvatska|Zagreb|

    Bosnië en Herzegovina|Bosnie;Bosnia and Herzegovina|Sarajevo|

    Servië|Serbia|Belgrado|Belgrade;Beograd

    Montenegro||Podgorica|

    Albanië|Albania;Shqipëria|Tirana|Tiranë

    Noord-Macedonië|North Macedonia;Macedonië|Skopje|

    Kosovo||Pristina|Prishtina;Priština

    Oekraïne|Ukraine|Kyiv|Kiev;Kyïv

    Belarus|Wit-Rusland;Wit Rusland|Minsk|

    Moldavië|Moldova|Chisinau|Chișinău

    Litouwen|Lithuania|Vilnius|

    Letland|Latvia|Riga|

    Estland|Estonia|Tallinn|

    Rusland|Russia;Russische Federatie|Moskou|Moscow;Moskva

  `);

  /* ==========================================================
     20. AFRIKA - 54 VN-LIDSTATEN
  ========================================================== */

  registreerLanden("AF", `

    Algerije|Algeria|Algiers|Alger

    Angola||Luanda|

    Benin|Bénin|Porto-Novo|Porto Novo

    Botswana||Gaborone|

    Burkina Faso||Ouagadougou|

    Burundi||Gitega|

    Centraal-Afrikaanse Republiek|CAR;Central African Republic|Bangui|

    Comoren|Comoros|Moroni|

    Congo-Brazzaville|Republiek Congo;Republic of the Congo|Brazzaville|

    Democratische Republiek Congo|DR Congo;DRC;Congo-Kinshasa;Congo Kinshasa|Kinshasa|

    Djibouti||Djibouti|

    Egypte|Egypt|Caïro|Cairo;Al Qahirah

    Equatoriaal-Guinea|Equatorial Guinea|Malabo|

    Eritrea||Asmara|

    Eswatini|Swaziland|Mbabane|

    Ethiopië|Ethiopia|Addis Abeba|Addis Ababa

    Gabon||Libreville|

    Gambia|The Gambia|Banjul|

    Ghana||Accra|

    Guinee|Guinea|Conakry|

    Guinee-Bissau|Guinea-Bissau|Bissau|

    Ivoorkust|Côte d'Ivoire;Cote d Ivoire;Ivory Coast|Yamoussoukro|

    Kaapverdië|Cabo Verde;Cape Verde|Praia|

    Kameroen|Cameroon|Yaoundé|Yaounde

    Kenia|Kenya|Nairobi|

    Lesotho||Maseru|

    Liberia||Monrovia|

    Libië|Libya|Tripoli|

    Madagaskar|Madagascar|Antananarivo|Tananarive

    Malawi||Lilongwe|

    Mali||Bamako|

    Marokko|Morocco|Rabat|

    Mauritanië|Mauritania|Nouakchott|

    Mauritius||Port Louis|

    Mozambique||Maputo|

    Namibië|Namibia|Windhoek|

    Niger||Niamey|

    Nigeria||Abuja|

    Oeganda|Uganda|Kampala|

    Rwanda||Kigali|

    Sao Tomé en Principe|São Tomé and Príncipe;Sao Tome en Principe|Sao Tomé|São Tomé

    Senegal||Dakar|

    Seychellen|Seychelles|Victoria|

    Sierra Leone||Freetown|

    Soedan|Sudan|Khartoem|Khartoum

    Somalië|Somalia|Mogadishu|Mogadiscio

    Tanzania||Dodoma|

    Togo||Lomé|Lome

    Tsjaad|Chad|N'Djamena|Ndjamena

    Tunesië|Tunisia|Tunis|

    Zambia||Lusaka|

    Zimbabwe||Harare|

    Zuid-Afrika|South Africa|Pretoria|Tshwane

    Zuid-Soedan|South Sudan|Juba|

  `);

  /* ==========================================================
     21. AZIË
  ========================================================== */

  registreerLanden("AS", `

    Afghanistan||Kabul|Kaboel

    Armenië|Armenia|Jerevan|Yerevan;Erevan

    Azerbeidzjan|Azerbaijan|Bakoe|Baku

    Bahrein|Bahrain|Manama|

    Bangladesh||Dhaka|Dacca

    Bhutan||Thimphu|

    Brunei|Brunei Darussalam|Bandar Seri Begawan|

    Cambodja|Cambodia|Phnom Penh|

    China|Volksrepubliek China;People's Republic of China|Peking|Beijing

    Cyprus||Nicosia|Lefkosia

    Filipijnen|Philippines;Filippijnen|Manilla|Manila

    Georgië|Georgia|Tbilisi|

    India||New Delhi|Nieuw-Delhi;Nieuw Delhi

    Indonesië|Indonesia|Jakarta|

    Irak|Iraq|Bagdad|Baghdad

    Iran||Teheran|Tehran

    Israël|Israel||

    Japan||Tokio|Tokyo

    Jemen|Yemen|Sanaa|Sana'a

    Jordanië|Jordan|Amman|

    Kazachstan|Kazakhstan|Astana|

    Kirgizië|Kirgistan;Kyrgyzstan;Kyrgyzstan|Bisjkek|Bishkek

    Koeweit|Kuwait|Koeweit-Stad|Kuwait City;Koeweit

    Laos||Vientiane|

    Libanon|Lebanon|Beiroet|Beirut

    Maleisië|Malaysia|Kuala Lumpur|

    Maldiven|Maldives|Malé|Male

    Mongolië|Mongolia|Ulaanbaatar|Ulan Bator;Ulaan Baatar

    Myanmar|Birma;Burma|Naypyidaw|Nay Pyi Taw;Naypyitaw

    Nepal||Kathmandu|Katmandu

    Noord-Korea|North Korea;DPRK|Pyongyang|

    Oman||Masqat|Muscat;Maskat

    Oezbekistan|Uzbekistan|Tasjkent|Tashkent

    Pakistan||Islamabad|

    Palestina|Palestine||

    Qatar|Katar|Doha|

    Saoedi-Arabië|Saudi-Arabië;Saudi Arabia|Riyad|Riyadh

    Singapore||Singapore|

    Sri Lanka||Sri Jayawardenapura Kotte|Kotte;Sri Jayewardenepura Kotte

    Syrië|Syria|Damascus|

    Tadzjikistan|Tajikistan|Doesjanbe|Dushanbe

    Taiwan||Taipei|

    Thailand||Bangkok|Krung Thep

    Timor-Leste|Oost-Timor;East Timor|Dili|

    Turkije|Turkey;Türkiye;Turkiye|Ankara|

    Turkmenistan||Asjchabad|Ashgabat;Ashkhabad

    Verenigde Arabische Emiraten|VAE;UAE;United Arab Emirates|Abu Dhabi|Abu Zabi

    Vietnam||Hanoi|Ha Noi

    Zuid-Korea|South Korea;Republic of Korea|Seoel|Seoul

  `);

  /* ==========================================================
     22. NOORD-AMERIKA, MIDDEN-AMERIKA,
         CARIBISCH GEBIED EN ZUID-AMERIKA
  ========================================================== */

  registreerLanden("AM", `

    Antigua en Barbuda|Antigua and Barbuda|Saint John's|St Johns;Saint Johns

    Argentinië|Argentina|Buenos Aires|

    Bahama's|Bahamas;Bahamas|Nassau|

    Barbados||Bridgetown|

    Belize||Belmopan|

    Bolivia||Sucre|

    Brazilië|Brazil;Brasil|Brasilia|Brasília

    Canada||Ottawa|

    Chili|Chile|Santiago|Santiago de Chile

    Colombia||Bogota|Bogotá

    Costa Rica||San José|San Jose

    Cuba||Havana|La Habana

    Dominica||Roseau|

    Dominicaanse Republiek|Dominican Republic|Santo Domingo|

    Ecuador||Quito|

    El Salvador||San Salvador|

    Grenada||Saint George's|St Georges;Saint Georges

    Guatemala||Guatemala-Stad|Guatemala City;Ciudad de Guatemala

    Guyana||Georgetown|

    Haïti|Haiti|Port-au-Prince|Port au Prince

    Honduras||Tegucigalpa|

    Jamaica||Kingston|

    Mexico||Mexico-Stad|Mexico City;Ciudad de México

    Nicaragua||Managua|

    Panama||Panama-Stad|Panama City;Ciudad de Panamá

    Paraguay||Asunción|Asuncion

    Peru||Lima|

    Saint Kitts en Nevis|Saint Kitts and Nevis;St Kitts and Nevis|Basseterre|

    Saint Lucia|St Lucia|Castries|

    Saint Vincent en de Grenadines|Saint Vincent and the Grenadines|Kingstown|

    Suriname||Paramaribo|

    Trinidad en Tobago|Trinidad and Tobago|Port of Spain|Port-of-Spain

    Uruguay||Montevideo|

    Venezuela||Caracas|

    Verenigde Staten|VS;USA;US;United States;Verenigde Staten van Amerika|Washington D.C.|Washington DC

  `);

  /* ==========================================================
     23. OCEANIË

     Deze landen tellen niet mee bij vragen 1-4,
     maar wel bij vakantie, zeekust en wereldkaart.
  ========================================================== */

  registreerLanden("OC", `

    Australië|Australia|Canberra|

    Nieuw-Zeeland|New Zealand|Wellington|

    Fiji||Suva|

    Kiribati||Zuid-Tarawa|South Tarawa

    Marshalleilanden|Marshall Islands|Majuro|

    Micronesië|Federale Staten van Micronesië;Federated States of Micronesia|Palikir|

    Nauru|||

    Palau||Ngerulmud|

    Papoea-Nieuw-Guinea|Papua New Guinea|Port Moresby|

    Samoa||Apia|

    Salomonseilanden|Solomon Islands|Honiara|

    Tonga||Nuku'alofa|Nukualofa

    Tuvalu||Funafuti|

    Vanuatu||Port Vila|

  `);

  /* ==========================================================
     24. TRANSCONTINENTALE LANDEN

     Rusland, Turkije en Kazachstan liggen
     geografisch in meer dan één continent.

     Voor de Europese landen-vraag accepteren
     we daarnaast Cyprus als gebruikelijke
     politiek-Europese quizconventie.

     Ankara blijft een hoofdstad in Azië.
  ========================================================== */

  koppelNamen(

    "land",

    "Rusland",

    [3],

    20

  );

  koppelNamen(

    "land",

    "Turkije;Kazachstan;Cyprus",

    [1],

    45

  );

  koppelNamen(

    "land",

    "Georgië;Azerbeidzjan",

    [1],

    70

  );

  /* ==========================================================
     25. LANDEN MET EEN BIJZONDERE STAATKUNDIGE
         STATUS EN MEERDERE HOOFDSTEDEN

     Geen automatische gelijkstelling van
     verschillende landen of gebieden.
  ========================================================== */

  function extraHoofdstad(

    naam,

    land,

    continent,

    aliases,

    punten

  ) {

    const record = voegRecordToe(

      naam,

      "stad",

      aliases,

      {

        land,

        continent,

        hoofdstad: true

      }

    );

    koppel(

      record,

      continent === "EU" ? 13 : 14,

      punten

    );

    koppel(record, 43, punten);

    return record;

  }

  extraHoofdstad(

    "Kaapstad",

    "Zuid-Afrika",

    "AF",

    "Cape Town",

    35

  );

  extraHoofdstad(

    "Bloemfontein",

    "Zuid-Afrika",

    "AF",

    "",

    75

  );

  extraHoofdstad(

    "La Paz",

    "Bolivia",

    "AM",

    "",

    55

  );

  extraHoofdstad(

    "Lobamba",

    "Eswatini",

    "AF",

    "",

    90

  );

  /*
     Jeruzalem wordt als hoofdstadantwoord
     opgenomen wegens de bestaande Israëlische
     regeringszetel en Palestijnse aanspraken.

     De politieke status van de stad is betwist.
  */

  extraHoofdstad(

    "Jeruzalem",

    "Israël",

    "AS",

    "Jerusalem;Yerushalayim;Al Quds",

    35

  );

  /* ==========================================================
     26. LANDEN MET EEN ZEEKUST

     De Kaspische Zee wordt hier niet behandeld
     als een open verbinding met de wereldoceaan.
  ========================================================== */

  koppelNamen(

    "land",

    `

      Nederland;België;Duitsland;Frankrijk;

      Spanje;Portugal;Italië;

      Verenigd Koninkrijk;Ierland;IJsland;

      Noorwegen;Zweden;Finland;Denemarken;

      Polen;Estland;Letland;Litouwen;

      Rusland;Oekraïne;Roemenië;Bulgarije;

      Turkije;Griekenland;Cyprus;Malta;

      Slovenië;Kroatië;Bosnië en Herzegovina;

      Montenegro;Albanië;Monaco;

      Georgië;

      Marokko;Algerije;Tunesië;Libië;Egypte;

      Mauritanië;Senegal;Gambia;

      Guinee-Bissau;Guinee;Sierra Leone;

      Liberia;Ivoorkust;Ghana;Togo;Benin;

      Nigeria;Kameroen;Equatoriaal-Guinea;

      Gabon;Congo-Brazzaville;

      Democratische Republiek Congo;

      Angola;Namibië;Zuid-Afrika;

      Mozambique;Tanzania;Kenia;

      Somalië;Djibouti;Eritrea;Soedan;

      Madagaskar;Mauritius;Seychellen;

      Comoren;Kaapverdië;

      Sao Tomé en Principe;

      Libanon;Israël;Palestina;Syrië;

      Jordanië;Saoedi-Arabië;Jemen;Oman;

      Verenigde Arabische Emiraten;

      Qatar;Bahrein;Koeweit;Irak;Iran;

      Pakistan;India;Bangladesh;

      Sri Lanka;Maldiven;Myanmar;Thailand;

      Maleisië;Singapore;Vietnam;

      Cambodja;Brunei;Indonesië;

      Filipijnen;Timor-Leste;

      China;Taiwan;Japan;

      Noord-Korea;Zuid-Korea;

      Canada;Verenigde Staten;Mexico;

      Belize;Guatemala;Honduras;

      El Salvador;Nicaragua;Costa Rica;

      Panama;Cuba;Jamaica;Haïti;

      Dominicaanse Republiek;

      Bahama's;Barbados;Dominica;

      Grenada;Saint Lucia;

      Saint Kitts en Nevis;

      Antigua en Barbuda;

      Saint Vincent en de Grenadines;

      Trinidad en Tobago;

      Colombia;Venezuela;Guyana;

      Suriname;Brazilië;Uruguay;

      Argentinië;Chili;Peru;Ecuador;

      Australië;Nieuw-Zeeland;

      Papoea-Nieuw-Guinea;

      Salomonseilanden;Vanuatu;

      Fiji;Samoa;Tonga;Tuvalu;

      Nauru;Kiribati;Palau;

      Marshalleilanden;Micronesië

    `,

    [6],

    55

  );

  /* ==========================================================
     27. LANDEN MET BERGEN
  ========================================================== */

  koppelNamen(

    "land",

    `

      Frankrijk;Duitsland;Spanje;Portugal;

      Italië;Zwitserland;Oostenrijk;

      Liechtenstein;Andorra;

      Noorwegen;Zweden;Finland;

      IJsland;Verenigd Koninkrijk;Ierland;

      Polen;Tsjechië;Slowakije;

      Roemenië;Bulgarije;Griekenland;

      Slovenië;Kroatië;Servië;

      Bosnië en Herzegovina;

      Montenegro;Albanië;

      Noord-Macedonië;Kosovo;

      Oekraïne;Rusland;

      Hongarije;Cyprus;

      Turkije;Georgië;Armenië;

      Azerbeidzjan;Iran;Irak;

      Afghanistan;Pakistan;India;

      Nepal;Bhutan;China;

      Mongolië;Kazachstan;

      Kirgizië;Tadzjikistan;

      Oezbekistan;Turkmenistan;

      Japan;Taiwan;

      Noord-Korea;Zuid-Korea;

      Myanmar;Thailand;Laos;

      Vietnam;Maleisië;Indonesië;

      Filipijnen;Brunei;Timor-Leste;

      Sri Lanka;Jemen;Oman;

      Saoedi-Arabië;Jordanië;

      Libanon;Israël;Syrië;

      Verenigde Arabische Emiraten;

      Marokko;Algerije;Tunesië;

      Egypte;Soedan;Eritrea;

      Ethiopië;Kenia;Oeganda;

      Tanzania;Rwanda;Burundi;

      Democratische Republiek Congo;

      Angola;Namibië;Zuid-Afrika;

      Lesotho;Eswatini;

      Zimbabwe;Mozambique;Malawi;

      Zambia;Madagaskar;

      Kameroen;Nigeria;Guinee;

      Sierra Leone;Liberia;

      Gabon;Equatoriaal-Guinea;

      Kaapverdië;Comoren;

      Sao Tomé en Principe;

      Mauritius;Seychellen;

      Canada;Verenigde Staten;Mexico;

      Guatemala;Honduras;El Salvador;

      Nicaragua;Costa Rica;Panama;

      Cuba;Jamaica;Haïti;

      Dominicaanse Republiek;

      Dominica;Saint Lucia;Grenada;

      Saint Kitts en Nevis;

      Saint Vincent en de Grenadines;

      Colombia;Venezuela;Guyana;

      Suriname;Brazilië;

      Argentinië;Chili;Peru;

      Bolivia;Ecuador;

      Australië;Nieuw-Zeeland;

      Papoea-Nieuw-Guinea;

      Fiji;Samoa;Vanuatu;

      Salomonseilanden;Palau

    `,

    [7],

    55

  );

  /* ==========================================================
     28. LANDEN GROTER DAN NEDERLAND

     Conservatieve oppervlaktecontrole.
     Alleen duidelijk grotere landen in deze lijst.

     Geen bevolkingsaantallen gebruiken.
  ========================================================== */

  koppelNamen(

    "land",

    `

      Duitsland;Frankrijk;Spanje;

      Portugal;Italië;Verenigd Koninkrijk;

      Ierland;IJsland;Noorwegen;

      Zweden;Finland;Denemarken;

      Zwitserland;Oostenrijk;

      Griekenland;Polen;Tsjechië;

      Slowakije;Hongarije;Roemenië;

      Bulgarije;Kroatië;

      Bosnië en Herzegovina;Servië;

      Oekraïne;Belarus;Litouwen;

      Letland;Estland;Rusland;

      Turkije;Georgië;Azerbeidzjan;

      Afghanistan;Bangladesh;

      Bhutan;Cambodja;China;

      India;Indonesië;Iran;Irak;

      Japan;Jemen;Jordanië;

      Kazachstan;Kirgizië;Laos;

      Maleisië;Mongolië;Myanmar;

      Nepal;Noord-Korea;Oman;

      Oezbekistan;Pakistan;

      Filipijnen;Saoedi-Arabië;

      Sri Lanka;Syrië;Tadzjikistan;

      Thailand;Turkmenistan;

      Verenigde Arabische Emiraten;

      Vietnam;Zuid-Korea;

      Algerije;Angola;Benin;

      Botswana;Burkina Faso;

      Centraal-Afrikaanse Republiek;

      Congo-Brazzaville;

      Democratische Republiek Congo;

      Egypte;Eritrea;Ethiopië;

      Gabon;Ghana;Guinee;

      Ivoorkust;Kameroen;Kenia;

      Liberia;Libië;Madagaskar;

      Malawi;Mali;Marokko;

      Mauritanië;Mozambique;

      Namibië;Niger;Nigeria;

      Oeganda;Senegal;Sierra Leone;

      Soedan;Somalië;Tanzania;

      Togo;Tsjaad;Tunesië;

      Zambia;Zimbabwe;

      Zuid-Afrika;Zuid-Soedan;

      Argentinië;Bolivia;Brazilië;

      Canada;Chili;Colombia;

      Costa Rica;Cuba;

      Dominicaanse Republiek;

      Ecuador;Guatemala;Guyana;

      Honduras;Mexico;Nicaragua;

      Panama;Paraguay;Peru;

      Suriname;Uruguay;Venezuela;

      Verenigde Staten;

      Australië;Nieuw-Zeeland;

      Papoea-Nieuw-Guinea

    `,

    [8],

    55

  );

  // Bhutan is kleiner dan Nederland bij vergelijking
  // van de totale gebruikelijke landoppervlakten.

  {

    const record = zoekEen(

      "Bhutan",

      "land"

    );

    if (record) {

      record.vragen.delete(8);

    }

  }

  /* ==========================================================
     29. EUROPESE LANDEN DIE OVER DE WEG
         BEREIKBAAR ZIJN

     Bruggen en tunnels zijn toegestaan.
     Eilandbestemmingen die uitsluitend
     per veerboot bereikbaar zijn, niet.
  ========================================================== */

  koppelNamen(

    "land",

    `

      België;Duitsland;Frankrijk;

      Luxemburg;Spanje;Portugal;

      Italië;Zwitserland;Oostenrijk;

      Liechtenstein;Andorra;

      Monaco;San Marino;Vaticaanstad;

      Denemarken;Zweden;Noorwegen;

      Finland;Polen;Tsjechië;

      Slowakije;Hongarije;

      Slovenië;Kroatië;

      Bosnië en Herzegovina;

      Servië;Montenegro;Albanië;

      Noord-Macedonië;Kosovo;

      Roemenië;Bulgarije;

      Griekenland;Estland;

      Letland;Litouwen;

      Belarus;Oekraïne;Rusland;

      Turkije;Verenigd Koninkrijk

    `,

    [9],

    50

  );

  /* ==========================================================
     30. LANDEN DIE AAN DUITSLAND GRENZEN

     Exact negen landen.
  ========================================================== */

  koppelNamen(

    "land",

    `

      Nederland;

      België;

      Luxemburg;

      Frankrijk;

      Zwitserland;

      Oostenrijk;

      Tsjechië;

      Polen;

      Denemarken

    `,

    [40],

    35

  );

  /* ==========================================================
     31. LANDEN AAN DE MIDDELLANDSE ZEE
  ========================================================== */

  koppelNamen(

    "land",

    `

      Spanje;Frankrijk;Monaco;

      Italië;Slovenië;Kroatië;

      Bosnië en Herzegovina;

      Montenegro;Albanië;

      Griekenland;Turkije;

      Cyprus;Malta;

      Syrië;Libanon;Israël;

      Egypte;Libië;Tunesië;

      Algerije;Marokko

    `,

    [41],

    45

  );

  // Palestina heeft via de Gazastrook
  // eveneens een mediterrane kust.

  koppelNamen(

    "land",

    "Palestina",

    [41],

    75

  );

  /* ==========================================================
     32. LANDEN ALS VAKANTIEBESTEMMING

     Dit beschrijft de geografische bestemming,
     niet de actuele veiligheid of een reisadvies.

     Geen automatische koppeling van alle landen
     aan de categorie toeristische bestemmingen.
  ========================================================== */

  koppelNamen(

    "land",

    `

      Nederland;België;Duitsland;

      Frankrijk;Spanje;Portugal;

      Italië;Griekenland;Malta;

      Cyprus;Kroatië;Slovenië;

      Montenegro;Albanië;

      Oostenrijk;Zwitserland;

      Noorwegen;Zweden;Finland;

      Denemarken;IJsland;

      Verenigd Koninkrijk;Ierland;

      Polen;Tsjechië;Slowakije;

      Hongarije;Roemenië;Bulgarije;

      Estland;Letland;Litouwen;

      Luxemburg;Liechtenstein;

      Monaco;Andorra;San Marino;

      Vaticaanstad;Turkije;

      Georgië;Armenië;Azerbeidzjan;

      Marokko;Tunesië;Egypte;

      Algerije;Zuid-Afrika;

      Namibië;Botswana;Zimbabwe;

      Zambia;Kenia;Tanzania;

      Oeganda;Rwanda;Ethiopië;

      Madagaskar;Mauritius;

      Seychellen;Kaapverdië;

      Gambia;Senegal;Ghana;

      Mozambique;Malawi;

      Japan;China;Taiwan;

      Zuid-Korea;Thailand;

      Vietnam;Cambodja;Laos;

      Maleisië;Singapore;

      Indonesië;Filipijnen;

      Brunei;India;Nepal;

      Bhutan;Sri Lanka;Maldiven;

      Oman;Qatar;Bahrein;

      Verenigde Arabische Emiraten;

      Saoedi-Arabië;Jordanië;

      Mongolië;Kazachstan;

      Kirgizië;Oezbekistan;

      Australië;Nieuw-Zeeland;

      Fiji;Samoa;Tonga;

      Vanuatu;Palau;

      Canada;Verenigde Staten;

      Mexico;Belize;Guatemala;

      Costa Rica;Panama;

      Cuba;Jamaica;Bahama's;

      Barbados;Dominica;

      Dominicaanse Republiek;

      Saint Lucia;Grenada;

      Antigua en Barbuda;

      Saint Kitts en Nevis;

      Saint Vincent en de Grenadines;

      Trinidad en Tobago;

      Colombia;Peru;Ecuador;

      Bolivia;Brazilië;

      Argentinië;Chili;Uruguay;

      Paraguay;Suriname;Guyana

    `,

    [5, 50],

    50

  );

  /* ==========================================================
     33. LANDEN MET BEROEMDE HOOFDSTEDEN
  ========================================================== */

  koppelNamen(

    "land",

    `

      Nederland;België;Duitsland;

      Frankrijk;Spanje;Portugal;

      Italië;Verenigd Koninkrijk;

      Ierland;IJsland;Noorwegen;

      Zweden;Finland;Denemarken;

      Oostenrijk;Zwitserland;

      Polen;Tsjechië;Hongarije;

      Griekenland;Rusland;

      Oekraïne;Turkije;

      Egypte;Marokko;Tunesië;

      Kenia;Ethiopië;Senegal;

      Zuid-Afrika;Ghana;

      Japan;China;Thailand;

      Zuid-Korea;India;Nepal;

      Indonesië;Singapore;

      Maleisië;Vietnam;

      Cambodja;Filipijnen;

      Jordanië;Iran;Irak;

      Verenigde Arabische Emiraten;

      Qatar;Saoedi-Arabië;

      Argentinië;Brazilië;Chili;

      Peru;Colombia;Venezuela;

      Mexico;Cuba;Canada;

      Verenigde Staten;

      Australië;Nieuw-Zeeland

    `,

    [10],

    45

  );

  /* ==========================================================
     34. LANDEN MET BEKENDE VOETBALCOMPETITIES
  ========================================================== */

  koppelNamen(

    "land",

    `

      Nederland;België;

      Verenigd Koninkrijk;

      Duitsland;Frankrijk;

      Spanje;Portugal;Italië;

      Turkije;Griekenland;

      Oostenrijk;Zwitserland;

      Schotland;Denemarken;

      Noorwegen;Zweden;Finland;

      Polen;Tsjechië;

      Slowakije;Hongarije;

      Roemenië;Bulgarije;

      Kroatië;Servië;

      Slovenië;Oekraïne;Rusland;

      Argentinië;Brazilië;

      Uruguay;Chili;Colombia;

      Peru;Ecuador;Mexico;

      Verenigde Staten;Canada;

      Japan;Zuid-Korea;China;

      Australië;Nieuw-Zeeland;

      Saoedi-Arabië;Qatar;

      Verenigde Arabische Emiraten;

      Egypte;Marokko;Tunesië;

      Algerije;Zuid-Afrika

    `,

    [49],

    55

  );

  /* ==========================================================
     35. ENGELAND, SCHOTLAND, WALES EN NOORD-IERLAND

     Afzonderlijke constituent countries.

     Worden niet als afzonderlijke soevereine
     VN-lidstaten meegeteld.

     Wel geldige gebruikelijke quizantwoorden.
  ========================================================== */

  const britseLanden = [

    [

      "Engeland",

      "England",

      [1,5,6,7,8,9,10,43,49,50],

      20

    ],

    [

      "Schotland",

      "Scotland",

      [1,5,6,7,8,9,10,43,49,50],

      30

    ],

    [

      "Wales",

      "Cymru",

      [1,5,6,7,9,10,43,49,50],

      45

    ],

    [

      "Noord-Ierland",

      "Northern Ireland",

      [1,5,6,7,43,49,50],

      55

    ]

  ];

  for (

    const [naam, aliases, nummers, punten]

    of britseLanden

  ) {

    const record = voegRecordToe(

      naam,

      "land",

      aliases,

      {

        continent: "EU",

        soeverein: false,

        hoofdland: "Verenigd Koninkrijk"

      }

    );

    koppelMeerdere(

      record,

      nummers,

      punten

    );

  }

  extraHoofdstad(

    "Edinburgh",

    "Schotland",

    "EU",

    "",

    40

  );

  extraHoofdstad(

    "Cardiff",

    "Wales",

    "EU",

    "Caerdydd",

    55

  );

  extraHoofdstad(

    "Belfast",

    "Noord-Ierland",

    "EU",

    "",

    55

  );

  /* ==========================================================
     36. SPECIFIEKE EILANDEN DIE OOK LANDEN ZIJN

     Een eiland en een land hoeven niet
     dezelfde geografische grenzen te hebben.

     Alleen duidelijke gevallen koppelen.
  ========================================================== */

  koppelNamen(

    "land",

    `

      IJsland;

      Madagaskar;

      Sri Lanka;

      Cyprus;

      Cuba;

      Jamaica;

      Barbados;

      Dominica;

      Nauru;

      Saint Lucia

    `,

    [21, 22],

    45

  );

  koppelNamen(

    "land",

    `

      IJsland;

      Madagaskar;

      Sri Lanka;

      Cyprus;

      Cuba;

      Jamaica;

      Barbados;

      Saint Lucia

    `,

    [23],

    45

  );

  koppelNamen(

    "land",

    `

      Bahama's;

      Maldiven;

      Seychellen;

      Kaapverdië;

      Comoren;

      Filipijnen;

      Indonesië;

      Japan;

      Fiji;

      Tonga;

      Samoa;

      Salomonseilanden;

      Marshalleilanden;

      Vanuatu;

      Palau;

      Tuvalu;

      Kiribati

    `,

    [25],

    55

  );

  /* ==========================================================
     37. BEKENDE LANDEN - VASTE PUNTEN

     De bekendheid wordt per vraag ingesteld.
     Dit zijn geschatte spelwaarden.

     De punten stijgen niet automatisch wanneer
     er meer landen worden toegevoegd.
  ========================================================== */

  const landScores = [

    [

      1,

      10,

      "Nederland;België;Duitsland;Frankrijk;Spanje;Italië"

    ],

    [

      1,

      15,

      "Portugal;Engeland;Griekenland;Verenigd Koninkrijk"

    ],

    [

      1,

      20,

      "Oostenrijk;Zwitserland;Polen;Zweden;Noorwegen"

    ],

    [

      1,

      25,

      "Denemarken;Finland;Ierland;IJsland;Rusland"

    ],

    [

      1,

      35,

      "Kroatië;Roemenië;Bulgarije;Tsjechië;Hongarije;Turkije"

    ],

    [

      1,

      40,

      "Slovenië;Slowakije;Oekraïne;Servië;Albanië"

    ],

    [

      1,

      50,

      "Estland;Letland;Litouwen;Belarus;Malta;Cyprus"

    ],

    [

      1,

      60,

      "Monaco;Montenegro;Bosnië en Herzegovina;Luxemburg"

    ],

    [

      1,

      75,

      "Liechtenstein;San Marino;Andorra;Kosovo;Noord-Macedonië;Moldavië"

    ],

    [

      2,

      10,

      "Egypte;Marokko;Zuid-Afrika"

    ],

    [

      2,

      20,

      "Kenia;Tanzania;Nigeria;Tunesië"

    ],

    [

      2,

      30,

      "Algerije;Ethiopië;Ghana;Senegal;Libië;Somalië"

    ],

    [

      2,

      40,

      "Zimbabwe;Zambia;Namibië;Botswana;Oeganda;Madagaskar"

    ],

    [

      2,

      50,

      "Rwanda;Sudan;Mali;Niger;Kameroen;Angola;Mozambique"

    ],

    [

      2,

      65,

      "Benin;Togo;Gabon;Liberia;Sierra Leone;Gambia;Eritrea"

    ],

    [

      2,

      80,

      "Djibouti;Lesotho;Eswatini;Comoren;Guinee-Bissau"

    ],

    [

      3,

      10,

      "China;Japan;India;Thailand"

    ],

    [

      3,

      20,

      "Indonesië;Vietnam;Zuid-Korea;Pakistan;Turkije"

    ],

    [

      3,

      30,

      "Maleisië;Singapore;Iran;Irak;Nepal;Filipijnen"

    ],

    [

      3,

      40,

      "Cambodja;Laos;Mongolië;Myanmar;Sri Lanka;Bangladesh"

    ],

    [

      3,

      55,

      "Kazachstan;Oezbekistan;Oman;Jordanië;Libanon;Qatar"

    ],

    [

      3,

      70,

      "Bhutan;Brunei;Kirgizië;Turkmenistan;Tadzjikistan;Timor-Leste"

    ],

    [

      4,

      10,

      "Verenigde Staten;Canada;Brazilië;Mexico"

    ],

    [

      4,

      20,

      "Argentinië;Chili;Peru;Colombia"

    ],

    [

      4,

      30,

      "Suriname;Cuba;Venezuela;Jamaica"

    ],

    [

      4,

      40,

      "Ecuador;Bolivia;Uruguay;Paraguay;Costa Rica"

    ],

    [

      4,

      50,

      "Panama;Guatemala;Honduras;Nicaragua;Haïti"

    ],

    [

      4,

      60,

      "Belize;Guyana;El Salvador;Bahama's;Barbados"

    ],

    [

      4,

      75,

      "Grenada;Dominica;Saint Lucia;Antigua en Barbuda"

    ],

    [

      5,

      10,

      "Frankrijk;Spanje;Italië;Griekenland"

    ],

    [

      5,

      20,

      "Portugal;Turkije;Duitsland;Kroatië;Oostenrijk"

    ],

    [

      5,

      35,

      "Thailand;Japan;Mexico;Egypte;Marokko;Indonesië"

    ],

    [

      5,

      50,

      "Vietnam;Cambodja;Sri Lanka;Tanzania;Zuid-Afrika"

    ],

    [

      6,

      10,

      "Nederland;België;Frankrijk;Spanje;Italië"

    ],

    [

      6,

      25,

      "Portugal;Noorwegen;Griekenland;Zweden;Denemarken"

    ],

    [

      7,

      10,

      "Zwitserland;Oostenrijk;Frankrijk;Nepal"

    ],

    [

      7,

      25,

      "Italië;Duitsland;Spanje;Noorwegen"

    ],

    [

      7,

      40,

      "India;China;Chili;Peru;Nieuw-Zeeland"

    ],

    [

      8,

      10,

      "Duitsland;Frankrijk;Spanje;Rusland;China"

    ],

    [

      8,

      20,

      "Verenigde Staten;Canada;Brazilië;Australië"

    ],

    [

      9,

      10,

      "België;Duitsland;Frankrijk"

    ],

    [

      9,

      20,

      "Spanje;Italië;Oostenrijk;Zwitserland"

    ],

    [

      10,

      10,

      "Frankrijk;Verenigd Koninkrijk;Italië;Nederland"

    ],

    [

      10,

      25,

      "Spanje;Duitsland;Griekenland;Rusland"

    ],

    [

      40,

      10,

      "Nederland;België;Frankrijk"

    ],

    [

      40,

      25,

      "Denemarken;Polen;Oostenrijk"

    ],

    [

      40,

      40,

      "Zwitserland;Tsjechië"

    ],

    [

      40,

      65,

      "Luxemburg"

    ],

    [

      41,

      10,

      "Spanje;Frankrijk;Italië;Griekenland"

    ],

    [

      41,

      20,

      "Turkije;Kroatië;Egypte"

    ],

    [

      41,

      35,

      "Marokko;Tunesië;Cyprus;Malta"

    ],

    [

      41,

      45,

      "Algerije;Libië;Albanië;Montenegro"

    ],

    [

      41,

      55,

      "Israël;Libanon;Syrië"

    ],

    [

      41,

      70,

      "Monaco;Slovenië"

    ],

    [

      41,

      85,

      "Bosnië en Herzegovina"

    ],

    [

      49,

      10,

      "Nederland;Spanje;Engeland;Duitsland;Italië"

    ],

    [

      49,

      20,

      "Frankrijk;Portugal;België;Brazilië;Argentinië"

    ],

    [

      49,

      35,

      "Turkije;Schotland;Saoedi-Arabië;Verenigde Staten"

    ],

    [

      49,

      50,

      "Japan;Zuid-Korea;Mexico;Egypte;Marokko"

    ]

  ];

  for (

    const [nummer, punten, tekst]

    of landScores

  ) {

    for (const naam of lijst(tekst)) {

      stelPuntenIn(

        naam,

        "land",

        nummer,

        punten

      );

    }

  }

  /* ==========================================================
     38. HOOFDSTEDEN - VASTE PUNTEN
  ========================================================== */

  const hoofdstadScores = [

    [

      13,

      10,

      "Amsterdam;Parijs;Londen;Berlijn;Rome"

    ],

    [

      13,

      20,

      "Madrid;Brussel;Athene;Lissabon;Wenen"

    ],

    [

      13,

      30,

      "Praag;Oslo;Stockholm;Kopenhagen;Dublin"

    ],

    [

      13,

      40,

      "Warschau;Boedapest;Helsinki;Moskou"

    ],

    [

      13,

      50,

      "Bern;Boekarest;Sofia;Zagreb;Belgrado"

    ],

    [

      13,

      60,

      "Riga;Tallinn;Vilnius;Reykjavik;Bratislava"

    ],

    [

      13,

      70,

      "Ljubljana;Sarajevo;Tirana;Skopje;Minsk"

    ],

    [

      13,

      80,

      "Podgorica;Chisinau;Pristina;Vaduz"

    ],

    [

      14,

      10,

      "Tokio;Washington D.C.;Peking;Caïro"

    ],

    [

      14,

      20,

      "Bangkok;New Delhi;Buenos Aires;Brasilia;Ottawa"

    ],

    [

      14,

      30,

      "Canberra;Mexico-Stad;Seoel;Jakarta;Nairobi"

    ],

    [

      14,

      40,

      "Hanoi;Manilla;Lima;Santiago;Rabat;Wellington"

    ],

    [

      14,

      50,

      "Quito;Bogota;Caracas;Havana;Kathmandu"

    ],

    [

      14,

      60,

      "Accra;Dakar;Kigali;Lusaka;Harare"

    ],

    [

      14,

      70,

      "Lilongwe;Maputo;Gaborone;Bamako;Lomé"

    ],

    [

      14,

      85,

      "Gitega;Maseru;Moroni;Palikir;Majuro"

    ]

  ];

  for (

    const [nummer, punten, tekst]

    of hoofdstadScores

  ) {

    for (const naam of lijst(tekst)) {

      stelPuntenIn(

        naam,

        "stad",

        nummer,

        punten

      );

    }

  }

  /* ==========================================================
     39. HOOFDSTEDEN DIE OOK BEKENDE
         TOERISTISCHE STEDEN ZIJN

     Niet iedere hoofdstad is automatisch een
     wereldstad of massatoeristische bestemming.
  ========================================================== */

  koppelNamen(

    "stad",

    `

      Amsterdam;Parijs;Londen;

      Rome;Madrid;Berlijn;

      Lissabon;Praag;Wenen;

      Athene;Brussel;Dublin;

      Kopenhagen;Stockholm;

      Oslo;Helsinki;Boedapest;

      Edinburgh;Reykjavik;

      Tokio;Bangkok;Peking;

      Seoel;Singapore;Kuala Lumpur;

      Hanoi;Jeruzalem;Caïro;

      Abu Dhabi;Doha;

      Buenos Aires;Mexico-Stad;

      Havana;Lima;

      Washington D.C.;Kaapstad

    `,

    [15, 50],

    35

  );

  koppelNamen(

    "stad",

    `

      Amsterdam;Parijs;Londen;

      Rome;Madrid;Berlijn;

      Wenen;Brussel;Athene;

      Moskou;Tokio;Peking;

      Seoel;Bangkok;Singapore;

      New Delhi;Caïro;

      Buenos Aires;Mexico-Stad;

      Washington D.C.;Jakarta;

      Kuala Lumpur;Manilla;

      Kaapstad

    `,

    [18],

    35

  );

  /* ==========================================================
     40. HOOFDSTEDEN AAN RIVIEREN
  ========================================================== */

  koppelNamen(

    "stad",

    `

      Amsterdam;Parijs;Londen;

      Rome;Berlijn;Wenen;

      Boedapest;Praag;

      Bratislava;Belgrado;

      Warschau;Moskou;

      Dublin;Lissabon;

      Riga;Vilnius;Kyiv;

      Ljubljana;Sarajevo;

      Skopje;Tbilisi;

      Bagdad;Caïro;Khartoem;

      Bangkok;Hanoi;

      Phnom Penh;Vientiane;

      Seoul;Pyongyang;

      Jakarta;Kuala Lumpur;

      Dhaka;Kabul;

      Washington D.C.;

      Ottawa;Asunción;

      Buenos Aires;Paramaribo;

      Georgetown;Kinshasa;

      Brazzaville;Niamey;Bamako

    `,

    [16],

    45

  );

  /* ==========================================================
     41. HOOFDSTEDEN EN KUSTPLAATSEN
  ========================================================== */

  koppelNamen(

    "stad",

    `

      Kopenhagen;Stockholm;

      Oslo;Helsinki;Tallinn;

      Reykjavik;Dublin;

      Lissabon;Monaco;

      Valletta;Belfast;

      Tokio;Manilla;

      Singapore;Jakarta;

      Doha;Abu Dhabi;

      Muscat;Manama;

      Koeweit-Stad;

      Beiroet;Tripoli;

      Algiers;Tunis;

      Dakar;Banjul;Conakry;

      Freetown;Monrovia;

      Accra;Lomé;

      Libreville;Luanda;

      Maputo;Mogadishu;

      Djibouti;Moroni;

      Port Louis;Victoria;

      Praia;Sao Tomé;

      Havana;Nassau;

      Bridgetown;Kingston;

      Santo Domingo;

      Port-au-Prince;

      Port of Spain;

      Castries;Kingstown;

      Roseau;Basseterre;

      Georgetown;Montevideo;

      Panama-Stad;

      Wellington;Suva;

      Apia;Port Vila;

      Honiara;Port Moresby

    `,

    [17],

    55

  );

  /* ==========================================================
     42. HOOFDSTEDEN PER SPECIFIEK LAND
  ========================================================== */

  koppelNamen(

    "stad",

    "Amsterdam",

    [11],

    10,

    true

  );

  koppelNamen(

    "stad",

    "Brussel",

    [12],

    10,

    true

  );

  koppelNamen(

    "stad",

    "Berlijn",

    [19],

    10,

    true

  );

  koppelNamen(

    "stad",

    "Parijs",

    [20],

    10,

    true

  );

  /* ==========================================================
     43. HOOFDSTEDEN ALS BEKENDE PLEKKEN
         IN AZIË EN AMERIKA
  ========================================================== */

  koppelNamen(

    "stad",

    `

      Tokio;Peking;Bangkok;

      Seoel;New Delhi;Kathmandu;

      Singapore;Kuala Lumpur;

      Hanoi;Jakarta;Manilla;

      Taipei;Phnom Penh;

      Ulaanbaatar;Jeruzalem;

      Abu Dhabi;Doha;

      Riyad;Muscat;

      Amman;Beiroet

    `,

    [45],

    40

  );

  koppelNamen(

    "stad",

    `

      Washington D.C.;

      Ottawa;Mexico-Stad;

      Buenos Aires;

      Brasilia;Lima;

      Santiago;Quito;

      Bogota;Havana;

      Panama-Stad;Montevideo;

      San José;Caracas

    `,

    [46],

    45

  );

  /* ==========================================================
     44. VRAAGAFHANKELIJKE PUNTEN
         VOOR ENKELE ALGEMENE ANTWOORDEN
  ========================================================== */

  const individueleScores = [

    ["Nederland","land",1,10],

    ["Nederland","land",6,10],

    ["Nederland","land",40,10],

    ["Frankrijk","land",1,10],

    ["Frankrijk","land",5,10],

    ["Frankrijk","land",7,20],

    ["Frankrijk","land",41,10],

    ["Japan","land",3,10],

    ["Japan","land",7,45],

    ["Japan","land",49,50],

    ["Egypte","land",2,10],

    ["Egypte","land",6,35],

    ["Egypte","land",41,20],

    ["Egypte","land",49,50],

    ["Brazilië","land",4,10],

    ["Brazilië","land",7,45],

    ["Brazilië","land",49,15],

    ["Portugal","land",1,15],

    ["Portugal","land",6,20],

    ["Portugal","land",41,90],

    ["Amsterdam","stad",11,10],

    ["Amsterdam","stad",13,10],

    ["Amsterdam","stad",15,15],

    ["Amsterdam","stad",16,20],

    ["Amsterdam","stad",18,20],

    ["Parijs","stad",13,10],

    ["Parijs","stad",15,10],

    ["Parijs","stad",16,20],

    ["Parijs","stad",18,10],

    ["Parijs","stad",20,10],

    ["Berlijn","stad",13,10],

    ["Berlijn","stad",19,10],

    ["Tokio","stad",14,10],

    ["Tokio","stad",18,15],

    ["Tokio","stad",45,10],

    ["Bangkok","stad",14,20],

    ["Bangkok","stad",16,45],

    ["Bangkok","stad",45,20],

    ["Caïro","stad",14,10],

    ["Caïro","stad",16,20],

    ["Kaapstad","stad",14,35],

    ["Kaapstad","stad",17,35]

  ];

  for (

    const [naam, type, nummer, punten]

    of individueleScores

  ) {

    const record = zoekEen(naam, type);

    // Score-instellingen voegen zelf geen
    // nieuwe geografische eigenschappen toe.

    if (

      record &&

      record.vragen.has(nummer)

    ) {

      stelPuntenIn(

        naam,

        type,

        nummer,

        punten

      );

    }

  }

  /* ==========================================================
     45. EXPLICIETE RAKETTEN VOOR LANDEN

     Kleine vragen krijgen bewust weinig raketten.
     Raketselectie wordt niet gebaseerd op de
     rangpositie binnen de volledige database.
  ========================================================== */

  maakRaket(

    "Moldavië",

    "land",

    1

  );

  maakRaket(

    "Sao Tomé en Principe",

    "land",

    2

  );

  maakRaket(

    "Timor-Leste",

    "land",

    3

  );

  maakRaket(

    "Saint Vincent en de Grenadines",

    "land",

    4

  );

  maakRaket(

    "Palau",

    "land",

    5

  );

  maakRaket(

    "Guinee-Bissau",

    "land",

    6

  );

  maakRaket(

    "Comoren",

    "land",

    7

  );

  maakRaket(

    "Togo",

    "land",

    8

  );

  maakRaket(

    "Vaticaanstad",

    "land",

    9

  );

  maakRaket(

    "Luxemburg",

    "land",

    40

  );

  maakRaket(

    "Bosnië en Herzegovina",

    "land",

    41

  );

  maakRaket(

    "Vaduz",

    "stad",

    13

  );

  maakRaket(

    "Ngerulmud",

    "stad",

    14

  );

  /* ==========================================================
     46. VERPLICHTE BASISCONTROLES

     De meest voor de hand liggende antwoorden
     moeten altijd geldig blijven.

     Dit voorkomt het probleem dat we bij
     Olifant en Neushoorn hadden.
  ========================================================== */

  verwachtGeldig(

    1,

    `

      Nederland;België;Duitsland;

      Frankrijk;Spanje;Portugal;

      Italië;Engeland;Griekenland;

      Zwitserland;Oostenrijk;

      Polen;Noorwegen;Zweden;

      Denemarken;Finland;

      Ierland;IJsland;

      Kroatië;Tsjechië;

      Tsjechische Republiek;

      Rusland;Luxemburg

    `

  );

  verwachtGeldig(

    2,

    `

      Egypte;Marokko;Zuid-Afrika;

      Kenia;Tanzania;Ghana;

      Nigeria;Tunesië;Algerije;

      Senegal;Ethiopië;Somalië;

      Madagaskar;Namibië;

      Botswana;Zimbabwe;

      Kaapverdië;Cabo Verde;

      Democratische Republiek Congo

    `

  );

  verwachtGeldig(

    3,

    `

      China;Japan;India;

      Thailand;Vietnam;

      Indonesië;Maleisië;

      Singapore;Zuid-Korea;

      Noord-Korea;Pakistan;

      Nepal;Sri Lanka;

      Filipijnen;Filippijnen;

      Cambodja;Laos;

      Mongolië;Rusland;

      Turkije

    `

  );

  verwachtGeldig(

    4,

    `

      Verenigde Staten;VS;USA;

      Canada;Mexico;

      Brazilië;Argentinië;

      Chili;Peru;Colombia;

      Ecuador;Suriname;

      Venezuela;Bolivia;

      Uruguay;Paraguay;

      Cuba;Jamaica

    `

  );

  verwachtGeldig(

    5,

    `

      Frankrijk;Spanje;Italië;

      Griekenland;Portugal;

      Turkije;Kroatië;

      Oostenrijk;Zwitserland;

      Thailand;Indonesië;

      Australië;Nieuw-Zeeland;

      Verenigde Staten

    `

  );

  verwachtGeldig(

    6,

    `

      Nederland;België;Duitsland;

      Frankrijk;Spanje;Portugal;

      Italië;Noorwegen;

      Griekenland;Egypte;

      Japan;Australië;

      Canada;Verenigde Staten;

      Brazilië;Chili;

      Suriname;Zuid-Afrika

    `

  );

  verwachtGeldig(

    7,

    `

      Zwitserland;Oostenrijk;

      Frankrijk;Italië;

      Nepal;China;India;

      Pakistan;Noorwegen;

      Peru;Chili;Argentinië;

      Nieuw-Zeeland;

      Georgië;Marokko

    `

  );

  verwachtGeldig(

    8,

    `

      Duitsland;Frankrijk;Spanje;

      Portugal;Italië;

      Verenigd Koninkrijk;

      Zwitserland;Oostenrijk;

      China;Rusland;

      Canada;Australië;

      Verenigde Staten;Brazilië;

      Oekraïne;Polen;Zweden

    `

  );

  verwachtGeldig(

    9,

    `

      België;Duitsland;Frankrijk;

      Spanje;Portugal;

      Italië;Oostenrijk;

      Zwitserland;Polen;

      Denemarken;Noorwegen;

      Zweden;Tsjechië

    `

  );

  verwachtGeldig(

    10,

    `

      Frankrijk;

      Verenigd Koninkrijk;

      Nederland;

      Italië;

      Duitsland;

      Griekenland;

      Spanje;

      Japan;

      Egypte;

      Verenigde Staten

    `

  );

  verwachtGeldig(

    13,

    `

      Amsterdam;Brussel;

      Parijs;Paris;

      Londen;London;

      Berlijn;Berlin;

      Madrid;Rome;Roma;

      Athene;Athens;

      Praag;Prague;

      Wenen;Vienna;

      Oslo;Stockholm;

      Helsinki;Kopenhagen;

      Lissabon;Lisbon;

      Warschau;Warsaw;

      Boedapest;Budapest;

      Bern;Dublin;Reykjavik

    `

  );

  verwachtGeldig(

    14,

    `

      Tokio;Tokyo;

      Peking;Beijing;

      Bangkok;Caïro;Cairo;

      Washington D.C.;

      Washington DC;

      Ottawa;Canberra;

      Wellington;Buenos Aires;

      Brasilia;Mexico-Stad;

      Mexico City;

      Nairobi;Rabat;

      Hanoi;Jakarta;

      Seoel;Seoul;

      Singapore;Lima;

      New Delhi

    `

  );

  verwachtGeldig(

    40,

    `

      Nederland;

      België;

      Luxemburg;

      Frankrijk;

      Zwitserland;

      Oostenrijk;

      Tsjechië;

      Polen;

      Denemarken

    `

  );

  verwachtGeldig(

    41,

    `

      Spanje;

      Frankrijk;

      Monaco;

      Italië;

      Slovenië;

      Kroatië;

      Bosnië en Herzegovina;

      Montenegro;

      Albanië;

      Griekenland;

      Turkije;

      Cyprus;

      Syrië;

      Libanon;

      Israël;

      Egypte;

      Libië;

      Tunesië;

      Algerije;

      Marokko;

      Malta

    `

  );

  verwachtGeldig(

    49,

    `

      Nederland;

      België;

      Engeland;

      Spanje;

      Duitsland;

      Italië;

      Frankrijk;

      Portugal;

      Brazilië;

      Argentinië;

      Turkije;

      Schotland

    `

  );

  /* ==========================================================
     47. NEGATIEVE KWALITEITSCONTROLES

     Geldige plaatsnamen mogen niet bij
     verkeerde vragen worden geaccepteerd.
  ========================================================== */

  verwachtOngeldig(

    1,

    "Japan;China;Australië;Brazilië;Canada;Egypte"

  );

  verwachtOngeldig(

    2,

    "Nederland;Japan;Canada;Brazilië;Australië"

  );

  verwachtOngeldig(

    3,

    "Brazilië;Canada;Nederland;Australië;Kenia"

  );

  verwachtOngeldig(

    4,

    "Japan;China;Duitsland;Australië;Egypte"

  );

  verwachtOngeldig(

    6,

    `

      Zwitserland;

      Oostenrijk;

      Hongarije;

      Tsjechië;

      Slowakije;

      Nepal;

      Mongolië;

      Bolivia;

      Paraguay;

      Botswana;

      Lesotho

    `

  );

  verwachtOngeldig(

    7,

    "Maldiven;Tuvalu;Nauru"

  );

  verwachtOngeldig(

    8,

    `

      België;

      Luxemburg;

      Malta;

      Monaco;

      San Marino;

      Liechtenstein;

      Andorra;

      Vaticaanstad;

      Bhutan

    `

  );

  verwachtOngeldig(

    9,

    "IJsland;Malta;Japan;Australië;Canada"

  );

  verwachtOngeldig(

    13,

    `

      New York;

      Sydney;

      Tokio;

      Peking;

      Bangkok;

      Caïro;

      Rotterdam;

      Barcelona;

      Milaan

    `

  );

  verwachtOngeldig(

    14,

    `

      Amsterdam;

      Parijs;

      Londen;

      Berlijn;

      Rome;

      Madrid;

      Barcelona;

      New York;

      Sydney;

      Dubai

    `

  );

  verwachtOngeldig(

    40,

    `

      Italië;

      Spanje;

      Portugal;

      Zweden;

      Noorwegen;

      Hongarije;

      Slowakije;

      Rusland;

      Engeland

    `

  );

  verwachtOngeldig(

    41,

    `

      Nederland;

      België;

      Duitsland;

      Portugal;

      Zwitserland;

      Oostenrijk;

      Polen;

      Zweden;

      Noorwegen;

      Ierland;

      Verenigd Koninkrijk

    `

  );

  /* ==========================================================
     48. PUNTENTESTS

     Algemene antwoorden moeten weinig punten
     geven, ongeacht toekomstige uitbreidingen.
  ========================================================== */

  verwachtPunten(

    1,

    "Nederland",

    10

  );

  verwachtPunten(

    1,

    "Duitsland",

    10

  );

  verwachtPunten(

    1,

    "Frankrijk",

    10

  );

  verwachtPunten(

    2,

    "Egypte",

    10

  );

  verwachtPunten(

    2,

    "Marokko",

    10

  );

  verwachtPunten(

    3,

    "Japan",

    10

  );

  verwachtPunten(

    3,

    "China",

    10

  );

  verwachtPunten(

    4,

    "Verenigde Staten",

    10

  );

  verwachtPunten(

    4,

    "USA",

    10

  );

  verwachtPunten(

    13,

    "Parijs",

    10

  );

  verwachtPunten(

    13,

    "Paris",

    10

  );

  verwachtPunten(

    13,

    "Amsterdam",

    10

  );

  verwachtPunten(

    14,

    "Tokio",

    10

  );

  verwachtPunten(

    14,

    "Tokyo",

    10

  );

  verwachtPunten(

    40,

    "Nederland",

    10

  );

  verwachtPunten(

    40,

    "Polen",

    25

  );

  verwachtPunten(

    41,

    "Spanje",

    10

  );

  verwachtPunten(

    41,

    "Slovenië",

    70

  );

  /* ==========================================================
     49. EXACTE CONTROLE VAN KLEINE VRAGEN
  ========================================================== */

  const exacteVraagOmvang = new Map([

    [37, 12],

    [38, 10],

    [40, 9]

  ]);

  /* ==========================================================
     50. HULPFUNCTIE VOOR STEDEN

     Wordt uitgebreid gebruikt vanaf Deel 2.

     Formaat:

     Stad=alias=alias|punten|extra vragen

     Steden worden uitsluitend gekoppeld aan
     eigenschappen die expliciet zijn opgegeven.

     Een Nederlandse stad krijgt bijvoorbeeld
     niet automatisch de eigenschap kustplaats.
  ========================================================== */

  function registreerSteden(

    land,

    continent,

    tekst,

    standaardVragen = [],

    standaardPunten = 60

  ) {

    for (const regel of regels(tekst)) {

      const [

        naamTekst,

        scoreTekst = "",

        vraagTekst = ""

      ] = regel

        .split("|")

        .map(item => item.trim());

      const namen = naamTekst

        .split("=")

        .map(item => item.trim())

        .filter(Boolean);

      const naam = namen.shift();

      if (!naam) {

        continue;

      }

      const punten = scoreTekst

        ? normalePunten(scoreTekst)

        : standaardPunten;

      const record = voegRecordToe(

        naam,

        "stad",

        namen,

        {

          land,

          continent

        }

      );

      const extraVragen = vraagTekst

        .split(",")

        .map(Number)

        .filter(nummer =>

          Number.isInteger(nummer) &&

          nummer >= 1 &&

          nummer <= QUESTION_COUNT

        );

      koppelMeerdere(

        record,

        [

          ...new Set([

            ...standaardVragen,

            ...extraVragen

          ])

        ],

        punten

      );

    }

  }

  /* ==========================================================
     51. VOORBEREIDING VOOR VOLGENDE DELEN

     Deze functie registreert geografische
     objecten met expliciete eigenschappen.

     Bijvoorbeeld eilanden, rivieren, bergen,
     meren, natuurgebieden en vulkanen.
  ========================================================== */

  function registreerObjecten(

    type,

    tekst,

    standaardVragen = [],

    standaardPunten = 65,

    metadata = {}

  ) {

    for (const regel of regels(tekst)) {

      const [

        naamTekst,

        scoreTekst = "",

        vraagTekst = ""

      ] = regel

        .split("|")

        .map(item => item.trim());

      const namen = naamTekst

        .split("=")

        .map(item => item.trim())

        .filter(Boolean);

      const naam = namen.shift();

      if (!naam) {

        continue;

      }

      const record = voegRecordToe(

        naam,

        type,

        namen,

        metadata

      );

      const punten = scoreTekst

        ? normalePunten(scoreTekst)

        : standaardPunten;

      const extraVragen = vraagTekst

        .split(",")

        .map(Number)

        .filter(nummer =>

          Number.isInteger(nummer) &&

          nummer >= 1 &&

          nummer <= QUESTION_COUNT

        );

      koppelMeerdere(

        record,

        [

          ...new Set([

            ...standaardVragen,

            ...extraVragen

          ])

        ],

        punten

      );

    }

  }

  /* ==========================================================
     52. TUSSENTIJDSE RAPPORTAGE - DEEL 1
  ========================================================== */

  function tussenRapport(deel) {

    const aantalKoppelingen =

      [...records.values()].reduce(

        (totaal, record) =>

          totaal + record.vragen.size,

        0

      );

    console.info(

      "QuizBallon Aardrijkskunde - Deel " +

      deel +

      " verwerkt."

    );

    console.table({

      versie: VERSION,

      records: records.size,

      landen: landen.size,

      hoofdsteden: hoofdsteden.size,

      koppelingen: aantalKoppelingen,

      positieveTests: positieveTests.length,

      negatieveTests: negatieveTests.length,

      scoreTests: scoreTests.length,

      raketTests: raketTests.length,

      waarschuwingen: waarschuwingen.length

    });

  }

  tussenRapport(1);

  /* ==========================================================

     EINDE DEEL 1

     PLAATS DEEL 2 DIRECT HIERONDER.

     De hoofdfunctie wordt pas in het laatste
     deel afgesloten.

     Nog geen definitieve export uitvoeren.

  ========================================================== */
   /* ==========================================================

     QUIZBALLON V10.0 - AARDRIJKSKUNDE
     DEEL 2
     NEDERLAND EN BELGIË

  ========================================================== */

  /* ==========================================================
     53. NEDERLANDSE PROVINCIES
  ========================================================== */

  registreerObjecten("provincie", `
    Gelderland|15
    Overijssel|20
    Friesland=Fryslân|10
    Groningen|15
    Drenthe|20
    Flevoland|25
    Utrecht|15
    Noord-Holland=Noord Holland|10
    Zuid-Holland=Zuid Holland|10
    Noord-Brabant=Noord Brabant|10
    Limburg|10
    Zeeland|15
  `, [37,43], 20, {
    land: "Nederland",
    continent: "EU"
  });

  verwachtGeldig(37, `
    Gelderland;Overijssel;Friesland;Fryslân;
    Groningen;Drenthe;Flevoland;Utrecht;
    Noord-Holland;Zuid-Holland;Noord-Brabant;
    Limburg;Zeeland
  `);

  verwachtOngeldig(37, `
    Amsterdam;Rotterdam;Apeldoorn;
    Vlaanderen;Antwerpen;Twente;
    Veluwe;Achterhoek;Brabant;
    België;Nederland
  `);

  maakRaket("Flevoland","provincie",37);

  /* ==========================================================
     54. BELGISCHE PROVINCIES
  ========================================================== */

  registreerObjecten("provincie", `
    Antwerpen|10
    Limburg|15
    Oost-Vlaanderen=Oost Vlaanderen|20
    West-Vlaanderen=West Vlaanderen|20
    Vlaams-Brabant=Vlaams Brabant|30
    Waals-Brabant=Waals Brabant=Brabant wallon|55
    Henegouwen=Hainaut|45
    Luik=Liège=Liege|25
    Namen=Namur|35
    Luxemburg=Belgisch Luxemburg|40
  `, [38,43], 30, {
    land: "België",
    continent: "EU"
  });

  verwachtGeldig(38, `
    Antwerpen;Limburg;Oost-Vlaanderen;
    West-Vlaanderen;Vlaams-Brabant;
    Waals-Brabant;Henegouwen;
    Luik;Namen;Luxemburg
  `);

  verwachtOngeldig(38, `
    Brussel;Brugge;Gent;Vlaanderen;
    Wallonië;Gelderland;Zeeland;
    Noord-Brabant;Nederland
  `);

  maakRaket("Waals-Brabant","provincie",38);

  /* ==========================================================
     55. NEDERLANDSE STEDEN EN DORPEN

     Vraag 11 vraagt specifiek om steden.
     Dorpen krijgen daarom niet automatisch
     een koppeling met vraag 11.
  ========================================================== */

  function registreerPlaatsenNL(
    provincie,
    tekst,
    standaardVragen = [],
    standaardPunten = 65
  ) {

    for (const regel of regels(tekst)) {

      const [
        naamTekst,
        scoreTekst = "",
        vraagTekst = "",
        soort = "stad"
      ] = regel.split("|").map(item => item.trim());

      const namen = naamTekst
        .split("=")
        .map(item => item.trim())
        .filter(Boolean);

      const naam = namen.shift();

      if (!naam) continue;

      const punten = scoreTekst
        ? normalePunten(scoreTekst)
        : standaardPunten;

      const record = voegRecordToe(
        naam,
        soort,
        namen,
        {
          land: "Nederland",
          continent: "EU"
        }
      );

      record.metadata.provincie = provincie;

      const extraVragen = vraagTekst
        .split(",")
        .map(Number)
        .filter(nummer =>
          nummer >= 1 &&
          nummer <= QUESTION_COUNT &&
          Number.isInteger(nummer)
        );

      koppelMeerdere(
        record,
        [...new Set([
          ...standaardVragen,
          ...extraVragen
        ])],
        punten
      );

    }

  }

  /* ==========================================================
     56. GELDERLAND
  ========================================================== */

  registreerPlaatsenNL("Gelderland", `
    Apeldoorn|20|15,50
    Arnhem|15|15,16,50
    Nijmegen|15|15,16,50
    Ede|30|
    Wageningen|35|16,50
    Zutphen|30|16,50
    Doetinchem|35|
    Tiel|40|16
    Harderwijk|35|15,50
    Nijkerk|45|
    Elburg|50|15,50
    Hattem|50|16,50
    Doesburg|45|16,50
    Lochem|55|
    Borculo|65|
    Groenlo|55|50
    Bredevoort|75|50
    Aalten|60||dorp
    Winterswijk|40|50|dorp
    Lichtenvoorde|55||dorp
    Dinxperlo|65||dorp
    Varsseveld|70||dorp
    Ruurlo|65|50|dorp
    Vorden|60|50|dorp
    Hummelo|75||dorp
    Keijenborg|85||dorp
    Zelhem|65||dorp
    Hengelo Gelderland=Hengelo (Gelderland)|65||dorp
    Steenderen|75||dorp
    Bronkhorst|75|16,50
    Brummen|60||dorp
    Eerbeek|55||dorp
    Loenen|60||dorp
    Beekbergen|55|50|dorp
    Lieren|80||dorp
    Klarenbeek|70||dorp
    Ugchelen|60||dorp
    Uddel|65||dorp
    Hoog Soeren|70|50|dorp
    Hoenderloo|55|50|dorp
    Radio Kootwijk|75|50|dorp
    Kootwijk|70|50|dorp
    Kootwijkerbroek|75||dorp
    Barneveld|35||dorp
    Voorthuizen|45|50|dorp
    Garderen|55|50|dorp
    Stroe|70||dorp
    Putten|45|50|dorp
    Ermelo|40|50|dorp
    Nunspeet|40|50|dorp
    Hulshorst|70||dorp
    Vierhouten|65|50|dorp
    Elspeet|60||dorp
    Epe|40|50|dorp
    Vaassen|55|50|dorp
    Oene|75||dorp
    Emst|75||dorp
    Heerde|55||dorp
    Wapenveld|65||dorp
    Veessen|75|16|dorp
    Vorchten|90||dorp
    Wezep|55||dorp
    Oldebroek|55||dorp
    Oosterwolde Gelderland|80||dorp
    Doornspijk|75||dorp
    't Harde|65||dorp
    Harskamp|65||dorp
    Otterlo|45|50|dorp
    Lunteren|45|50|dorp
    Bennekom|55||dorp
    Ederveen|75||dorp
    Wekerom|75||dorp
    De Klomp|80||dorp
    Renkum|55|16|dorp
    Oosterbeek|40|50|dorp
    Doorwerth|55|50|dorp
    Heelsum|70||dorp
    Wolfheze|65||dorp
    Driel|65|16|dorp
    Heteren|65|16|dorp
    Randwijk|75|16|dorp
    Zetten|65||dorp
    Andelst|75||dorp
    Herveld|75||dorp
    Valburg|70||dorp
    Elst|40||dorp
    Bemmel|50||dorp
    Huissen|45|16
    Gendt|65|16
    Doornenburg|65|50|dorp
    Angeren|75||dorp
    Haalderen|80||dorp
    Lent|50||dorp
    Oosterhout Gelderland|75||dorp
    Ressen|85||dorp
    Slijk-Ewijk|85||dorp
    Dodewaard|60|16|dorp
    Opheusden|60|16|dorp
    Kesteren|55||dorp
    Lienden|65||dorp
    Maurik|65|16|dorp
    Ingen|75||dorp
    Ommeren|80||dorp
    Eck en Wiel|80|16|dorp
    Beusichem|65|16|dorp
    Zoelmond|85||dorp
    Buren|55|50
    Culemborg|35|16,50
    Geldermalsen|45||dorp
    Beesd|55||dorp
    Tricht|75||dorp
    Deil|75||dorp
    Enspijk|80||dorp
    Rumpt|80||dorp
    Rhenoy|85||dorp
    Acquoy|85||dorp
    Asperen|65|16
    Heukelum|75|16
    Vuren|75|16|dorp
    Herwijnen|70|16|dorp
    Hellouw|85|16|dorp
    Haaften|65|16|dorp
    Tuil|85|16|dorp
    Waardenburg|60|16|dorp
    Neerijnen|70|16|dorp
    Opijnen|80|16|dorp
    Varik|75|16|dorp
    Heesselt|80|16|dorp
    Ophemert|70|16|dorp
    Zennewijnen|90|16|dorp
    Zaltbommel|35|16,50
    Gameren|70|16|dorp
    Nieuwaal|80||dorp
    Zuilichem|75|16|dorp
    Brakel|60|16|dorp
    Poederoijen|75|16|dorp
    Aalst Gelderland|75||dorp
    Nederhemert|70||dorp
    Kerkwijk|85||dorp
    Delwijnen|90||dorp
    Bruchem|75||dorp
    Rossum|65|16|dorp
    Hurwenen|80|16|dorp
    Heerewaarden|75|16|dorp
    Kerkdriel|55|16|dorp
    Velddriel|75||dorp
    Hedel|55|16|dorp
    Ammerzoden|65|16,50|dorp
    Well Gelderland|80|16|dorp
    Dreumel|65|16|dorp
    Wamel|65|16|dorp
    Beneden-Leeuwen|55|16|dorp
    Boven-Leeuwen|70|16|dorp
    Maasbommel|65|16,50
    Alphen aan de Maas|75|16|dorp
    Appeltern|60|16,50|dorp
    Altforst|85||dorp
    Horssen|75||dorp
    Druten|45|16|dorp
    Afferden Gelderland|75|16|dorp
    Deest|75|16|dorp
    Winssen|75|16|dorp
    Ewijk|60|16|dorp
    Beuningen|45||dorp
    Weurt|65|16|dorp
    Wijchen|30||dorp
    Alverna|75||dorp
    Niftrik|85|16|dorp
    Batenburg|70|16,50
    Bergharen|75||dorp
    Hernen|75|50|dorp
    Leur Gelderland|85||dorp
    Balgoij|85|16|dorp
    Overasselt|65|16|dorp
    Nederasselt|75|16|dorp
    Heumen|65|16|dorp
    Malden|45||dorp
    Molenhoek|60||dorp
    Groesbeek|40|50|dorp
    Berg en Dal|50|50|dorp
    Beek-Ubbergen=Beek (Ubbergen)|65||dorp
    Ubbergen|65||dorp
    Ooij|65|16,50|dorp
    Persingen|90||dorp
    Leuth|75||dorp
    Kekerdom|80|16|dorp
    Millingen aan de Rijn|60|16|dorp
    Pannerden|65|16|dorp
    Tolkamer|65|16|dorp
    Lobith|50|16|dorp
    Spijk Gelderland|75|16|dorp
    Herwen|75||dorp
    Aerdt|85||dorp
    Zevenaar|35|
    Duiven|40||dorp
    Westervoort|45|16|dorp
    Loo Gelderland|80||dorp
    Groessen|75||dorp
    Babberich|65||dorp
    Didam|40||dorp
    Nieuw-Dijk|75||dorp
    Loil|85||dorp
    's-Heerenberg|45|50
    Zeddam|60|50|dorp
    Braamt|75||dorp
    Kilder|75||dorp
    Stokkum|80||dorp
    Beek Montferland|75||dorp
    Lengel|85||dorp
    Azewijn|80||dorp
    Netterden|85||dorp
    Gendringen|55||dorp
    Ulft|45||dorp
    Silvolde|55||dorp
    Terborg|55|
    Etten Gelderland|70||dorp
    Gaanderen|55||dorp
    Sinderen|80||dorp
    Megchelen|80||dorp
    Voorst Gelderland|65||dorp
    Twello|45||dorp
    Wilp|60|16|dorp
    Terwolde|65|16|dorp
    Teuge|60||dorp
    De Vecht|85||dorp
    Nijbroek|85||dorp
    Steenenkamer|85||dorp
    Gorssel|55|16,50|dorp
    Eefde|60||dorp
    Almen|65||dorp
    Harfsen|70||dorp
    Epse|65||dorp
    Joppe|80||dorp
    Laren Gelderland|55||dorp
    Barchem|65||dorp
    Geesteren Gelderland|75||dorp
    Gelselaar|85||dorp
    Beltrum|65||dorp
    Rekken|75||dorp
    Eibergen|45||dorp
    Neede|45||dorp
    Lievelde|65||dorp
    Harreveld|75||dorp
    Zieuwent|75||dorp
    Mariënvelde|80||dorp
    Vragender|80||dorp
    Meddo|80||dorp
    Kotten|85||dorp
    Miste|85||dorp
    Woold|85||dorp
    Ratum|90||dorp
    Corle|85||dorp
    Henxel|90||dorp
    Huppel|90||dorp
    Barlo|80||dorp
    IJzerlo|85||dorp
    De Heurne|80||dorp
    Silvolde|55||dorp
    Westendorp|75||dorp
    Halle|65||dorp
    Halle-Heide|90||dorp
    Drempt|75||dorp
    Achter-Drempt|85||dorp
    Laag-Keppel|75|16,50
    Hoog-Keppel|75||dorp
    Angerlo|70||dorp
    Lathum|70||dorp
    Giesbeek|65||dorp
    Rheden|45|16,50|dorp
    Velp|30||dorp
    Rozendaal|55|50|dorp
    De Steeg|65|16|dorp
    Ellecom|75||dorp
    Dieren|40|16|dorp
    Spankeren|75||dorp
    Laag-Soeren|70||dorp
    Renswoude|65||dorp
  `, [], 65);

  /* Renswoude ligt in Utrecht. */

  {
    const record = zoekEen("Renswoude","dorp");
    if (record) {
      record.metadata.provincie = "Utrecht";
    }
  }

  /* Alleen plaatsen met een stedelijke status
     aan de specifieke steden-vraag koppelen. */

  for (const record of records.values()) {

    if (
      record.type === "stad" &&
      record.metadata.land === "Nederland" &&
      record.metadata.provincie === "Gelderland"
    ) {

      const scores = {
        Apeldoorn: 20,
        Arnhem: 15,
        Nijmegen: 15,
        Ede: 30,
        Wageningen: 35,
        Zutphen: 30,
        Doetinchem: 35,
        Tiel: 40,
        Harderwijk: 35,
        Nijkerk: 45,
        Elburg: 50,
        Hattem: 50,
        Doesburg: 45,
        Lochem: 55,
        Borculo: 65,
        Groenlo: 55,
        Bredevoort: 75,
        Bronkhorst: 80,
        Huissen: 45,
        Culemborg: 35,
        Zaltbommel: 35,
        Buren: 55,
        Zevenaar: 35
      };

      koppel(
        record,
        11,
        scores[record.naam] ?? 70
      );

    }

  }

  /* ==========================================================
     57. OVERIJSSEL
  ========================================================== */

  registreerPlaatsenNL("Overijssel", `
    Zwolle|10|15,16,50
    Enschede|15|50
    Deventer|15|15,16,50
    Almelo|25|
    Hengelo|20|
    Kampen|30|16,50
    Oldenzaal|35|50
    Steenwijk|35|50
    Ommen|40|16,50
    Hardenberg|35|16
    Rijssen|40|
    Holten|45|50|dorp
    Goor|45|
    Delden|45|50
    Diepenheim|60|50
    Ootmarsum|45|50
    Denekamp|50||dorp
    Losser|45||dorp
    Overdinkel|65||dorp
    Glane|80||dorp
    De Lutte|55|50|dorp
    Beuningen Overijssel|75||dorp
    Lattrop|75||dorp
    Tilligte|80||dorp
    Breklenkamp|90||dorp
    Oud Ootmarsum|75||dorp
    Nutter|90||dorp
    Agelo|85||dorp
    Reutum|75||dorp
    Fleringen|75||dorp
    Tubbergen|45||dorp
    Geesteren Overijssel|65||dorp
    Langeveen|70||dorp
    Mander|85||dorp
    Manderveen|85||dorp
    Vasse|65|50|dorp
    Harbrinkhoek|75||dorp
    Mariaparochie|80||dorp
    Albergen|60||dorp
    Weerselo|55||dorp
    Rossum Overijssel|65||dorp
    Saasveld|70||dorp
    Deurningen|65||dorp
    Borne|35||dorp
    Zenderen|65||dorp
    Hertme|75||dorp
    Bornerbroek|70||dorp
    Aadorp|70||dorp
    Vriezenveen|40||dorp
    Westerhaar-Vriezenveensewijk|75||dorp
    Vroomshoop|45||dorp
    Daarlerveen|70||dorp
    Daarle|65||dorp
    Den Ham|50||dorp
    Hellendoorn|40|50|dorp
    Nijverdal|30||dorp
    Haarle|60||dorp
    Hulsen|80||dorp
    Marle Overijssel|80||dorp
    Wierden|35||dorp
    Enter|45||dorp
    Hoge Hexel|75||dorp
    Ypelo|90||dorp
    Notter|85||dorp
    Zuna|85||dorp
    Markelo|40|50|dorp
    Hengevelde|60||dorp
    Bentelo|65||dorp
    Beckum|65||dorp
    Boekelo|45|50|dorp
    Usselo|65||dorp
    Twekkelo|75||dorp
    Lonneker|50||dorp
    Glanerbrug|45||dorp
    Haaksbergen|30||dorp
    Buurse|55|50|dorp
    Sint Isidorushoeve|75||dorp
    Rietmolen|75||dorp
    Heino|45||dorp
    Raalte|30||dorp
    Mariënheem|65||dorp
    Luttenberg|60||dorp
    Nieuw Heeten|70||dorp
    Heeten|55||dorp
    Broekland|65||dorp
    Laag Zuthem|75||dorp
    Lierderholthuis|85||dorp
    Wijhe|45|16|dorp
    Olst|40|16|dorp
    Den Nul|75|16|dorp
    Welsum|70|16|dorp
    Wesepe|65||dorp
    Boskamp|75||dorp
    Diepenveen|45||dorp
    Schalkhaar|45||dorp
    Lettele|65||dorp
    Okkenbroek|80||dorp
    Bathmen|40||dorp
    Averlo|85||dorp
    Colmschate|45||dorp
    Dalfsen|30|16,50|dorp
    Nieuwleusen|40||dorp
    Oudleusen|65||dorp
    Hoonhorst|65||dorp
    Lemelerveld|50||dorp
    Ankum|85||dorp
    Vilsteren|65|50|dorp
    Lemele|55|50|dorp
    Arriën|75||dorp
    Stegeren|75||dorp
    Beerze|60|16,50|dorp
    Junne|80|16|dorp
    Witharen|75||dorp
    Beerzerveld|75||dorp
    Kloosterhaar|65||dorp
    Sibculo|65||dorp
    Bergentheim|50||dorp
    Bruchterveld|65||dorp
    Brucht|80||dorp
    Mariënberg|55||dorp
    Rheeze|65|16,50|dorp
    Diffelen|75|16|dorp
    Heemse|65||dorp
    Gramsbergen|55|16
    Ane|75||dorp
    Anevelde|90||dorp
    Anerveen|85||dorp
    De Krim|55||dorp
    Slagharen|30|50|dorp
    Lutten|55||dorp
    Dedemsvaart|35||dorp
    Balkbrug|45||dorp
    Oud Avereest|75|50|dorp
    Heemserveen|85||dorp
    Radewijk|80||dorp
    Holtheme|85||dorp
    Den Velde|85||dorp
    Loozen|85||dorp
    Zwartsluis|40|16,50
    Hasselt|40|16,50
    Genemuiden|35|16
    IJsselmuiden|40|16|dorp
    Grafhorst|70|16|dorp
    Wilsum|65|16
    Zalk|65|16|dorp
    's-Heerenbroek|75|16|dorp
    Kamperveen|70||dorp
    Mastenbroek|65||dorp
    Kalenberg|65|50|dorp
    Giethoorn|10|15,50|dorp
    Wanneperveen|55|50|dorp
    Belt-Schutsloot|65|50|dorp
    Dwarsgracht|80|50|dorp
    Jonen|90||dorp
    Blokzijl|50|50
    Vollenhove|45|50
    Sint Jansklooster|60|50|dorp
    Heetveld|80||dorp
    Barsbeek|90||dorp
    Wetering|85||dorp
    Nederland Overijssel|90||dorp
    Muggenbeet|95||dorp
    Scheerwolde|75||dorp
    Steenwijkerwold|55||dorp
    Tuk|65||dorp
    Zuidveen|75||dorp
    Onna|85||dorp
    Basse|85||dorp
    Baars|90||dorp
    Willemsoord|70||dorp
    Eesveen|80||dorp
    Kallenkote|80||dorp
    De Pol|85||dorp
    Paasloo|80||dorp
    Oldemarkt|55||dorp
    Ossenzijl|60|50|dorp
    Oldetrijne|85||dorp
    Kuinre|55|50
    Blankenham|75||dorp
    Baarlo Overijssel|85||dorp
    Witte Paarden|90||dorp
    Manderveen|85||dorp
  `, [], 65);

  for (const record of records.values()) {

    if (
      record.type === "stad" &&
      record.metadata.land === "Nederland" &&
      record.metadata.provincie === "Overijssel"
    ) {

      const scores = {
        Zwolle: 10,
        Enschede: 15,
        Deventer: 15,
        Almelo: 25,
        Hengelo: 20,
        Kampen: 30,
        Oldenzaal: 35,
        Steenwijk: 35,
        Ommen: 40,
        Hardenberg: 35,
        Rijssen: 40,
        Goor: 45,
        Delden: 45,
        Diepenheim: 60,
        Ootmarsum: 45,
        Gramsbergen: 55,
        Zwartsluis: 40,
        Hasselt: 40,
        Genemuiden: 35,
        Blokzijl: 50,
        Vollenhove: 45,
        Wilsum: 75,
        Kuinre: 65
      };

      koppel(
        record,
        11,
        scores[record.naam] ?? 70
      );

    }

  }

  /* ==========================================================
     58. NOORD-HOLLAND
  ========================================================== */

  registreerPlaatsenNL("Noord-Holland", `
    Amsterdam|10|11,15,16,18,50
    Haarlem|15|11,15,16,50
    Alkmaar|20|11,15,50
    Hoorn|25|11,15,50
    Enkhuizen|35|11,15,50
    Den Helder|25|11,17,50
    Schagen|40|11,50
    Medemblik|45|11,50
    Purmerend|25|11
    Zaandam|20|11,16,50
    Edam|35|11,15,50
    Monnickendam|40|11,50
    Weesp|40|11,16,50
    Muiden|45|11,16,50
    Naarden|35|11,50
    Hilversum|20|11,50
    Bussum|30||dorp
    Huizen|30||dorp
    Laren Noord-Holland|40|50|dorp
    Blaricum|40|50|dorp
    Eemnes|45||stad
    Uithoorn|35|16|dorp
    Aalsmeer|35|50|dorp
    Amstelveen|20|11
    Diemen|25||dorp
    Duivendrecht|55||dorp
    Ouderkerk aan de Amstel|50|16,50|dorp
    Nes aan de Amstel|75|16|dorp
    De Kwakel|65||dorp
    Kudelstaart|60||dorp
    Rijsenhout|65||dorp
    Hoofddorp|25||dorp
    Nieuw-Vennep|35||dorp
    Badhoevedorp|40||dorp
    Zwanenburg|45||dorp
    Halfweg|45||dorp
    Lijnden|70||dorp
    Vijfhuizen|55||dorp
    Cruquius|65|50|dorp
    Bennebroek|45||dorp
    Heemstede|30||dorp
    Aerdenhout|40||dorp
    Bloemendaal|30|17,24,50|dorp
    Overveen|40||dorp
    Zandvoort|15|15,17,24,50|dorp
    Vogelenzang|60||dorp
    Bentveld|70||dorp
    Santpoort-Noord|45||dorp
    Santpoort-Zuid|55||dorp
    Driehuis|55||dorp
    IJmuiden|20|17,24,50|stad
    Velsen-Noord|40|17|dorp
    Velsen-Zuid|45||dorp
    Velserbroek|45||dorp
    Beverwijk|25|11
    Wijk aan Zee|30|17,24,50|dorp
    Heemskerk|30||dorp
    Uitgeest|45||dorp
    Castricum|25|50|dorp
    Bakkum|50|50|dorp
    Akersloot|55||dorp
    Limmen|50||dorp
    Heiloo|35||dorp
    Egmond aan Zee|25|17,24,50|dorp
    Egmond aan den Hoef|50|50|dorp
    Egmond-Binnen|55||dorp
    Bergen Noord-Holland|30|50|dorp
    Bergen aan Zee|25|17,24,50|dorp
    Schoorl|30|50|dorp
    Groet|55|50|dorp
    Camperduin|60|17,24,50|dorp
    Hargen|70||dorp
    Petten|40|17,24,50|dorp
    Sint Maartenszee|45|17,24,50|dorp
    Sint Maartensvlotbrug|65||dorp
    Sint Maarten|60||dorp
    Callantsoog|30|17,24,50|dorp
    Groote Keeten|60|17,24,50|dorp
    Julianadorp|35|17,24,50|dorp
    Huisduinen|55|17,50|dorp
    Breezand|50||dorp
    Anna Paulowna|40||dorp
    Van Ewijcksluis|75||dorp
    Wieringerwaard|65||dorp
    Oudesluis|65||dorp
    't Zand|55||dorp
    Schagerbrug|60||dorp
    Burgerbrug|65||dorp
    Burgervlotbrug|75||dorp
    Warmenhuizen|50||dorp
    Tuitjenhorn|55||dorp
    Dirkshorn|60||dorp
    Stroet|80||dorp
    Kalverdijk|85||dorp
    Eenigenburg|90||dorp
    Krabbendam|75||dorp
    Harenkarspel|75||streek
    Waarland|60||dorp
    Zijdewind|80||dorp
    't Veld|65||dorp
    Nieuwe Niedorp|55||dorp
    Oude Niedorp|70||dorp
    Winkel|55||dorp
    Lutjewinkel|70||dorp
    Barsingerhorn|70||dorp
    Kolhorn|65|50|dorp
    Haringhuizen|85||dorp
    Wieringerwerf|45||dorp
    Middenmeer|45||dorp
    Slootdorp|60||dorp
    Kreileroord|75||dorp
    Hippolytushoef|55||dorp
    Den Oever|45|17,50|dorp
    Westerland|65||dorp
    Oosterland|70||dorp
    Stroe Noord-Holland|80||dorp
    De Haukes|85||dorp
    Opperdoes|65||dorp
    Twisk|65|50|dorp
    Abbekerk|65||dorp
    Lambertschaag|80||dorp
    Oostwoud|70||dorp
    Midwoud|65||dorp
    Hauwert|75||dorp
    Nibbixwoud|65||dorp
    Wognum|45||dorp
    Zwaagdijk-Oost|65||dorp
    Zwaagdijk-West|70||dorp
    Zwaag|40||dorp
    Blokker|45||dorp
    Oosterblokker|65||dorp
    Westwoud|65||dorp
    Hoogkarspel|45||dorp
    Venhuizen|50||dorp
    Hem|65||dorp
    Wijdenes|65||dorp
    Oosterleek|85||dorp
    Schellinkhout|65||dorp
    Bovenkarspel|35||dorp
    Grootebroek|40||dorp
    Lutjebroek|55||dorp
    Andijk|40||dorp
    Wervershoof|45||dorp
    Onderdijk|70||dorp
    Avenhorn|45||dorp
    De Goorn|45||dorp
    Berkhout|55||dorp
    Bobeldijk|80||dorp
    Spierdijk|65||dorp
    Ursem|50||dorp
    Rustenburg|75||dorp
    Obdam|45||dorp
    Hensbroek|65||dorp
    Oterleek|75||dorp
    Schermerhorn|55|50|dorp
    Stompetoren|55||dorp
    Grootschermer|65|50|dorp
    Driehuizen|75||dorp
    Zuidschermer|75||dorp
    Graft|65||dorp
    De Rijp|45|50|dorp
    Noordeinde Noord-Holland|80||dorp
    West-Graftdijk|75||dorp
    Oost-Graftdijk|80||dorp
    Markenbinnen|85||dorp
    Starnmeer|90||dorp
    Westbeemster|65||dorp
    Middenbeemster|45|50|dorp
    Noordbeemster|65||dorp
    Zuidoostbeemster|55||dorp
    Oosthuizen|50||dorp
    Beets|70||dorp
    Schardam|80||dorp
    Etersheim|85||dorp
    Kwadijk|65||dorp
    Middelie|70||dorp
    Warder|65||dorp
    Hobrede|85||dorp
    Volendam|15|15,50|dorp
    Marken|20|15,50|dorp
    Broek in Waterland|35|50|dorp
    Ilpendam|50||dorp
    Watergang|65||dorp
    Katwoude|65||dorp
    Uitdam|70||dorp
    Zuiderwoude|70||dorp
    Holysloot|75||dorp
    Ransdorp|65||dorp
    Durgerdam|55|50|dorp
    Zunderdorp|75||dorp
    Schellingwoude|55||dorp
    Landsmeer|35||dorp
    Den Ilp|60||dorp
    Purmerland|65||dorp
    Oostzaan|30||dorp
    Westzaan|40||dorp
    Koog aan de Zaan|40|16|dorp
    Zaandijk|40|16,50|dorp
    Wormerveer|35|16|dorp
    Wormer|40||dorp
    Jisp|60||dorp
    Neck|75||dorp
    Spijkerboor|75||dorp
    Oostknollendam|75||dorp
    Westknollendam|80||dorp
    Krommenie|35||dorp
    Assendelft|30||dorp
    Nauerna|75||dorp
    Kwadijk|65||dorp
    Muiderberg|40|50|dorp
    Nederhorst den Berg|50||dorp
    Ankeveen|55||dorp
    Kortenhoef|45||dorp
    's-Graveland|45|50|dorp
    Loosdrecht|30|50|dorp
    Oud-Loosdrecht|45|50|dorp
    Nieuw-Loosdrecht|45||dorp
    Hollandsche Rading|60||dorp
    Den Burg|30|50|dorp
    De Koog|30|17,24,50|dorp
    De Cocksdorp|45|17,24,50|dorp
    Oudeschild|45|50|dorp
    Den Hoorn Texel|50|50|dorp
    Oosterend Texel|55||dorp
    De Waal|65||dorp
    Oost Texel|80||dorp
    Midden-Eierland|80||dorp
    Zuid-Eierland|80||dorp
  `, [], 65);

  /* Eemnes ligt in Utrecht. */

  {
    const record = zoekEen("Eemnes","stad");
    if (record) {
      record.metadata.provincie = "Utrecht";
      koppel(record,11,45);
    }
  }

  /* ==========================================================
     59. ZUID-HOLLAND
  ========================================================== */

  registreerPlaatsenNL("Zuid-Holland", `
    Rotterdam|10|11,15,16,18,50
    Den Haag='s-Gravenhage=The Hague|10|11,15,50
    Leiden|15|11,15,16,50
    Delft|15|11,15,50
    Dordrecht|20|11,15,16,50
    Gouda|20|11,15,16,50
    Zoetermeer|25|11
    Schiedam|25|11,16,50
    Vlaardingen|30|11,16
    Maassluis|35|11,16,50
    Spijkenisse|30|11
    Hellevoetsluis|35|11,50
    Brielle=Den Briel|35|11,50
    Middelharnis|45||dorp
    Goedereede|50|11,50
    Ouddorp|25|17,24,50|dorp
    Stellendam|45|50|dorp
    Melissant|65||dorp
    Dirksland|50||dorp
    Herkingen|60||dorp
    Sommelsdijk|50||dorp
    Nieuwe-Tonge|60||dorp
    Oude-Tonge|55||dorp
    Den Bommel|65||dorp
    Ooltgensplaat|60||dorp
    Achthuizen|75||dorp
    Langstraat|85||dorp
    Zuid-Beijerland|50||dorp
    Oud-Beijerland|30||dorp
    Nieuw-Beijerland|55||dorp
    Piershil|65||dorp
    Goudswaard|65||dorp
    Numansdorp|45||dorp
    Klaaswaal|50||dorp
    Strijen|45||dorp
    Strijensas|75||dorp
    's-Gravendeel|45|16|dorp
    Maasdam|50||dorp
    Puttershoek|40|16|dorp
    Mijnsheerenland|60||dorp
    Westmaas|65||dorp
    Heinenoord|55||dorp
    Zinkweg|80||dorp
    Tiengemeten|45|21,36,50|eiland
    Barendrecht|25||dorp
    Ridderkerk|25||dorp
    Bolnes|45||dorp
    Slikkerveer|45|16|dorp
    Rijsoord|55||dorp
    Heerjansdam|50||dorp
    Zwijndrecht|20|11,16
    Hendrik-Ido-Ambacht|30||dorp
    Alblasserdam|30|16|dorp
    Papendrecht|25|16|dorp
    Sliedrecht|30|16|dorp
    Hardinxveld-Giessendam|40|16|dorp
    Boven-Hardinxveld|65|16|dorp
    Gorinchem=Gorcum|25|11,16,50
    Arkel|55|16|dorp
    Hoogblokland|65||dorp
    Hoornaar|60||dorp
    Noordeloos|55||dorp
    Giessenburg|55||dorp
    Giessen-Oudekerk|75||dorp
    Schelluinen|60||dorp
    Spijk Zuid-Holland|75|16|dorp
    Meerkerk|45||dorp
    Ameide|55|11,16
    Tienhoven aan de Lek|75|16|dorp
    Nieuwpoort|60|11,16,50
    Langerak|65|16|dorp
    Groot-Ammers|50|16|dorp
    Streefkerk|55|16|dorp
    Nieuw-Lekkerland|45|16|dorp
    Kinderdijk|15|15,16,50|dorp
    Oud-Alblas|55||dorp
    Bleskensgraaf|60||dorp
    Molenaarsgraaf|65||dorp
    Brandwijk|70||dorp
    Goudriaan|70||dorp
    Ottoland|70||dorp
    Wijngaarden|75||dorp
    Schoonhoven|35|11,16,50
    Bergambacht|45|16|dorp
    Ammerstol|65|16|dorp
    Berkenwoude|65||dorp
    Stolwijk|45||dorp
    Haastrecht|50|11,16
    Vlist|65||dorp
    Lekkerkerk|40|16|dorp
    Krimpen aan de Lek|45|16|dorp
    Krimpen aan den IJssel|30|16|dorp
    Ouderkerk aan den IJssel|50|16|dorp
    Gouderak|55|16|dorp
    Moordrecht|45|16|dorp
    Nieuwerkerk aan den IJssel|35|16|dorp
    Capelle aan den IJssel|25|11,16
    Zevenhuizen|40||dorp
    Moerkapelle|50||dorp
    Waddinxveen|30||dorp
    Boskoop|30||dorp
    Reeuwijk|35|50|dorp
    Bodegraven|30|16|dorp
    Nieuwerbrug|60|16|dorp
    Waarder|65||dorp
    Driebruggen|65||dorp
    Woerden|25|11,16,50
    Alphen aan den Rijn|20|11,16
    Aarlanderveen|60||dorp
    Zwammerdam|55|16|dorp
    Ter Aar|45||dorp
    Langeraar|55||dorp
    Papenveer|75||dorp
    Korteraar|80||dorp
    Nieuwkoop|35|50|dorp
    Noorden|55||dorp
    Zevenhoven|55||dorp
    Nieuwveen|50||dorp
    Nieuwendijk|75||dorp
    Woerdense Verlaat|75||dorp
    Hazerswoude-Dorp|45||dorp
    Hazerswoude-Rijndijk|50|16|dorp
    Koudekerk aan den Rijn|50|16|dorp
    Benthuizen|50||dorp
    Zoeterwoude|40||dorp
    Leiderdorp|30|16|dorp
    Hoogmade|55||dorp
    Woubrugge|50||dorp
    Rijnsaterwoude|65||dorp
    Leimuiden|45||dorp
    Roelofarendsveen|45||dorp
    Oude Wetering|50||dorp
    Nieuwe Wetering|60||dorp
    Rijpwetering|60||dorp
    Oud Ade|65||dorp
    Kaag|50|50|dorp
    Warmond|40|50|dorp
    Sassenheim|30||dorp
    Voorhout|35||dorp
    Lisse|25|15,50|dorp
    Hillegom|30||dorp
    Noordwijk|15|15,17,24,50|dorp
    Noordwijkerhout|30||dorp
    De Zilk|50||dorp
    Katwijk aan Zee=Katwijk|15|17,24,50|dorp
    Katwijk aan den Rijn|35|16|dorp
    Rijnsburg|35||dorp
    Valkenburg Zuid-Holland|40||dorp
    Oegstgeest|25||dorp
    Voorschoten|30||dorp
    Wassenaar|25|50|dorp
    Leidschendam|25||dorp
    Voorburg|20||stad
    Stompwijk|55||dorp
    Nootdorp|30||dorp
    Pijnacker|30||dorp
    Delfgauw|40||dorp
    Oude Leede|75||dorp
    Berkel en Rodenrijs|30||dorp
    Bergschenhoek|35||dorp
    Bleiswijk|35||dorp
    Moerwijk|65||wijk
    Rijswijk|20|11
    Wateringen|35||dorp
    Kwintsheul|50||dorp
    Poeldijk|40||dorp
    Monster|35|17,24,50|dorp
    Ter Heijde|50|17,24,50|dorp
    's-Gravenzande|30|11,50
    Naaldwijk|25||dorp
    Honselersdijk|35||dorp
    Maasdijk|40||dorp
    De Lier|35||dorp
    Hoek van Holland|20|17,24,50|dorp
    Maasland|40||dorp
    Schipluiden|45||dorp
    Den Hoorn Zuid-Holland|40||dorp
    Woudt|'55'||dorp
    Kethel|60||dorp
    Pernis|35|16|dorp
    Hoogvliet|30|16|dorp
    Rozenburg|35|16|dorp
    Heenvliet|50|11
    Geervliet|55|11
    Abbenbroek|60||dorp
    Oudenhoorn|60||dorp
    Zuidland|50||dorp
    Simonshaven|70||dorp
    Biert|85||dorp
    Hekelingen|55||dorp
    Vierpolders|55||dorp
    Zwartewaal|50||dorp
    Rockanje|30|17,24,50|dorp
    Oostvoorne|30|17,24,50|dorp
    Tinte|65||dorp
    Nieuwenhoorn|60||dorp
    Nieuw-Helvoet|60||dorp
  `, [], 65);

  {
    const record = zoekEen("Woerden","stad");
    if (record) {
      record.metadata.provincie = "Utrecht";
    }
  }

  /* ==========================================================
     60. UTRECHT
  ========================================================== */

  registreerPlaatsenNL("Utrecht", `
    Utrecht|10|11,15,16,50
    Amersfoort|15|11,15,50
    Zeist|20|50|dorp
    Nieuwegein|25|11
    IJsselstein|30|11,50
    Vianen|35|11,16
    Woerden|25|11,16,50
    Wijk bij Duurstede|35|11,16,50
    Rhenen|35|11,16,50
    Montfoort|40|11,16
    Oudewater|40|11,16,50
    Bunschoten|40|11
    Spakenburg|35|50|dorp
    Bunschoten-Spakenburg|40|50|dorp
    Baarn|25|50|dorp
    Soest|25||dorp
    Soesterberg|35||dorp
    Eemnes|45|11
    Eemdijk|65|16|dorp
    Eembrugge|75|16|dorp
    Hoogland|35||dorp
    Hooglanderveen|45||dorp
    Leusden|25||dorp
    Achterveld|50||dorp
    Stoutenburg|70||dorp
    Hamersveld|60||dorp
    Woudenberg|35||dorp
    Scherpenzeel|35||dorp
    Maarn|35|50|dorp
    Maarsbergen|45||dorp
    Doorn|25|50|dorp
    Driebergen=Driebergen-Rijsenburg|25|50|dorp
    Langbroek|45||dorp
    Cothen|45|16|dorp
    Werkhoven|45||dorp
    Odijk|35||dorp
    Bunnik|30|16|dorp
    Houten|20||dorp
    Schalkwijk|45||dorp
    Tull en 't Waal|65||dorp
    't Goy|65||dorp
    Vreeswijk|45|16,50|dorp
    Jutphaas|45||dorp
    Lopik|35||dorp
    Lopikerkapel|60||dorp
    Benschop|45||dorp
    Polsbroek|55||dorp
    Jaarsveld|55|16|dorp
    Cabauw|55||dorp
    Willige Langerak|75|16|dorp
    Snelrewaard|65||dorp
    Linschoten|40||dorp
    Harmelen|35||dorp
    Kamerik|40||dorp
    Kanis|70||dorp
    Zegveld|45||dorp
    Kockengen|45||dorp
    Portengen|75||dorp
    Teckop|85||dorp
    Nieuwer ter Aa|60||dorp
    Breukelen|25|16,50|dorp
    Loenen aan de Vecht|35|16,50|dorp
    Vreeland|40|16,50|dorp
    Nigtevecht|45|16|dorp
    Loenersloot|55||dorp
    Nieuwersluis|55|16|dorp
    Maarssen|25|16,50|dorp
    Oud-Zuilen|45|16,50|dorp
    Tienhoven Utrecht|55||dorp
    Maarsseveen|45||dorp
    Westbroek|50||dorp
    Achttienhoven|75||dorp
    Groenekan|45||dorp
    De Bilt|20||dorp
    Bilthoven|25||dorp
    Maartensdijk|35||dorp
    Hollandsche Rading|50||dorp
    Den Dolder|35||dorp
    Bosch en Duin|45||dorp
    Huis ter Heide|40||dorp
    Austerlitz|40|50|dorp
    Driebergen-Rijsenburg|30||dorp
    Amerongen|30|16,50|dorp
    Leersum|30|50|dorp
    Overberg|50||dorp
    Elst Utrecht|35|16|dorp
    Achterberg|50||dorp
    Veenendaal|20||dorp
    Renswoude|40||dorp
    De Meern|25||dorp
    Vleuten|25||dorp
    Haarzuilens|45|50|dorp
    De Haar|65|50|dorp
    Maarssenbroek|40||dorp
    Wilnis|35||dorp
    Mijdrecht|25||dorp
    Vinkeveen|25|50|dorp
    Waverveen|55||dorp
    Amstelhoek|55|16|dorp
    De Hoef|60||dorp
    Baambrugge|50||dorp
    Abcoude|30|50|dorp
    Demmerik|75||dorp
    Botshol|65|36,50|natuurgebied
    Benschop|45||dorp
    Lexmond|40|16|dorp
    Hei- en Boeicop|65||dorp
    Schoonrewoerd|45||dorp
    Zijderveld|55||dorp
    Everdingen|45|16|dorp
    Hagestein|45|16|dorp
    Leerdam|25|11,16,50
    Kedichem|55|16|dorp
    Oosterwijk Utrecht|65|16|dorp
    Leerbroek|55||dorp
    Nieuwland Utrecht|60||dorp
    Meerkerk|45||dorp
    Tienhoven aan de Lek|65|16|dorp
    Ameide|50|11,16
  `, [], 65);

  /* ==========================================================
     61. FLEVOLAND
  ========================================================== */

  registreerPlaatsenNL("Flevoland", `
    Almere|10|11
    Lelystad|15|11,50
    Dronten|25||dorp
    Zeewolde|25|50|dorp
    Emmeloord|20||dorp
    Urk|20|50|dorp
    Swifterbant|40||dorp
    Biddinghuizen|35|50|dorp
    Espel|55||dorp
    Tollebeek|50||dorp
    Nagele|45|50|dorp
    Ens|45||dorp
    Kraggenburg|50||dorp
    Marknesse|40||dorp
    Luttelgeest|50||dorp
    Bant|55||dorp
    Rutten|55||dorp
    Creil|60||dorp
    Schokland|40|50|voormalig eiland
    Ketelhaven|60||dorp
    Almere Haven|30||stadsdeel
    Almere Buiten|30||stadsdeel
    Almere Stad|30||stadsdeel
    Almere Poort|40||stadsdeel
    Almere Hout|45||stadsdeel
    Almere Pampus|60||stadsdeel
    Oosterwold|50||buurtschap
    Harderhaven|70||buurtschap
    Roggebotsluis|75||buurtschap
  `, [], 65);

  /* ==========================================================
     62. GRONINGEN
  ========================================================== */

  registreerPlaatsenNL("Groningen", `
    Groningen|10|11,15,50
    Winschoten|25|11
    Veendam|25||dorp
    Delfzijl|25|11,17
    Appingedam|30|11,50
    Stadskanaal|25||dorp
    Hoogezand|25||dorp
    Sappemeer|30||dorp
    Zuidhorn|35||dorp
    Leek|30||dorp
    Roden|25||dorp
    Haren|25||dorp
    Glimmen|45||dorp
    Onnen|55||dorp
    Noordlaren|55||dorp
    Engelbert|50||dorp
    Middelbert|60||dorp
    Ruischerbrug|70||dorp
    Meerstad|40||dorp
    Ten Boer|35||dorp
    Ten Post|50||dorp
    Lellens|75||dorp
    Winneweer|65||dorp
    Wittewierum|75||dorp
    Garmerwolde|55||dorp
    Thesinge|55||dorp
    Sint Annen|70||dorp
    Woltersum|60||dorp
    Bedum|30||dorp
    Onderdendam|50||dorp
    Noordwolde Groningen|65||dorp
    Zuidwolde Groningen|45||dorp
    Sauwerd|40||dorp
    Adorp|50||dorp
    Wetsinge|75||dorp
    Winsum|30||dorp
    Baflo|40||dorp
    Rasquert|70||dorp
    Tinallinge|80||dorp
    Mensingeweer|65||dorp
    Eenrum|45||dorp
    Pieterburen|25|50|dorp
    Westernieland|60||dorp
    Den Andel|60||dorp
    Saaxumhuizen|85||dorp
    Warffum|40|50|dorp
    Usquert|45||dorp
    Uithuizen|35||dorp
    Uithuizermeeden|40||dorp
    Roodeschool|40||dorp
    Oudeschip|70||dorp
    Eemshaven|35|17|haven
    Spijk Groningen|50||dorp
    Godlinze|65||dorp
    Losdorp|70||dorp
    Bierum|55||dorp
    Holwierde|55||dorp
    Krewerd|80||dorp
    Marsum Groningen|80||dorp
    Uitwierde|75||dorp
    Biessum|85||dorp
    Farmsum|40||dorp
    Weiwerd|80||dorp
    Heveskes|85||dorp
    Oterdum|85||dorp
    Termunten|45|17,50|dorp
    Termunterzijl|45|17,50|dorp
    Borgsweer|75||dorp
    Woldendorp|55||dorp
    Nieuwolda|45||dorp
    Nieuw-Scheemda|60||dorp
    't Waar|80||dorp
    Scheemda|35||dorp
    Midwolda|45||dorp
    Oostwold|45||dorp
    Finsterwolde|45||dorp
    Beerta|45||dorp
    Nieuw-Beerta|60||dorp
    Drieborg|65||dorp
    Bad Nieuweschans=Nieuweschans|40|50|dorp
    Bellingwolde|40||dorp
    Blijham|45||dorp
    Wedde|45||dorp
    Vriescheloo|55||dorp
    Veelerveen|65||dorp
    Bourtange|25|15,50|dorp
    Vlagtwedde|40||dorp
    Sellingen|40|50|dorp
    Ter Apel|25|50|dorp
    Ter Apelkanaal|50||dorp
    Jipsinghuizen|75||dorp
    Jipsingboermussel|80||dorp
    Mussel|50||dorp
    Musselkanaal|40||dorp
    Onstwedde|40||dorp
    Alteveer Groningen|50||dorp
    Pekela|35||streek
    Oude Pekela|35||dorp
    Nieuwe Pekela|35||dorp
    Boven Pekela|55||dorp
    Wildervank|35||dorp
    Ommelanderwijk|55||dorp
    Zuidwending|65||dorp
    Borgercompagnie|55||dorp
    Tripscompagnie|65||dorp
    Muntendam|40||dorp
    Meeden|45||dorp
    Zuidbroek|35||dorp
    Noordbroek|40||dorp
    Slochteren|30|50|dorp
    Schildwolde|45||dorp
    Hellum|55||dorp
    Siddeburen|40||dorp
    Tjuchem|65||dorp
    Meedhuizen|60||dorp
    Steendam|55|50|dorp
    Overschild|60||dorp
    Luddeweer|85||dorp
    Lageland|65||dorp
    Harkstede|40||dorp
    Scharmer|50||dorp
    Kolham|45||dorp
    Froombosch|55||dorp
    Kropswolde|40||dorp
    Foxhol|40||dorp
    Kiel-Windeweer|55||dorp
    Westerbroek|45||dorp
    Waterhuizen|60||dorp
    Tolbert|35||dorp
    Oostwold Westerkwartier|55||dorp
    Lettelbert|65||dorp
    Midwolde|55||dorp
    Enumatil|55||dorp
    Niebert|50||dorp
    Nuis|50||dorp
    Marum|30||dorp
    Noordwijk Groningen|65||dorp
    Jonkersvaart|65||dorp
    De Wilp|45||dorp
    Opende|40||dorp
    Kornhorn|50||dorp
    Doezum|50||dorp
    Grootegast|35||dorp
    Sebaldeburen|60||dorp
    Oldekerk|45||dorp
    Niekerk|45||dorp
    Faan|85||dorp
    Lutjegast|50||dorp
    Grijpskerk|40||dorp
    Niezijl|55||dorp
    Pieterzijl|70||dorp
    Visvliet|55||dorp
    Burum|55||dorp
    Kommerzijl|55||dorp
    Oldehove|45||dorp
    Saaksum|65||dorp
    Ezinge|40|50|dorp
    Feerwerd|60||dorp
    Garnwerd|45|50|dorp
    Aduard|35|50|dorp
    Den Ham Groningen|65||dorp
    Fransum|80||dorp
    Den Horn|60||dorp
    Noordhorn|45||dorp
    Niehove|50|50|dorp
    Electra|85||buurtschap
    Zuurdijk|70||dorp
    Leens|35||dorp
    Ulrum|40||dorp
    Vierhuizen|65||dorp
    Zoutkamp|35|50|dorp
    Lauwersoog|30|17,50|dorp
    Hornhuizen|65||dorp
    Kloosterburen|45||dorp
    Molenrij|70||dorp
    Kruisweg|70||dorp
    Wehe-den Hoorn|50||dorp
    Warfhuizen|60||dorp
    Schouwerzijl|75||dorp
    Schouwen Groningen|85||buurtschap
    Houwerzijl|65||dorp
    Niekerk Het Hogeland|70||dorp
    Zuurdijk|70||dorp
    Stedum|45||dorp
    Loppersum|30||dorp
    Middelstum|35||dorp
    Toornwerd|80||dorp
    Kantens|45||dorp
    Rottum|55||dorp
    Eppenhuizen|85||dorp
    Zandeweer|55||dorp
    Doodstil|75||dorp
    Zeerijp|55||dorp
    Eenum|70||dorp
    Leermens|65||dorp
    Oosterwijtwerd|65||dorp
    Westeremden|60||dorp
    Garrelsweer|50||dorp
    Wirdum Groningen|55||dorp
    Huizinge|65||dorp
    Westerwijtwerd|65||dorp
  `, [], 65);

  {
    const record = zoekEen("Roden","dorp");
    if (record) {
      record.metadata.provincie = "Drenthe";
    }

    const burum = zoekEen("Burum","dorp");
    if (burum) {
      burum.metadata.provincie = "Friesland";
    }
  }

  /* ==========================================================
     63. DRENTHE
  ========================================================== */

  registreerPlaatsenNL("Drenthe", `
    Assen|10|11,50
    Emmen|15|11,15,50
    Hoogeveen|20|11
    Meppel|20|11,50
    Coevorden|25|11,50
    Beilen|30||dorp
    Roden|25||dorp
    Zuidlaren|30|50|dorp
    Vries|35||dorp
    Eelde|30||dorp
    Paterswolde|30|50|dorp
    Yde|50||dorp
    De Punt|55||dorp
    Bunne|65||dorp
    Winde|75||dorp
    Donderen|55||dorp
    Tynaarlo|35||dorp
    Zeegse|45|50|dorp
    Oudemolen|55|50|dorp
    Taarlo|60||dorp
    Loon|50||dorp
    Balloo|50|50|dorp
    Rolde|30|50|dorp
    Grolloo|35|50|dorp
    Schoonloo|45|50|dorp
    Elp|50||dorp
    Orvelte|35|15,50|dorp
    Westerbork|20|50|dorp
    Zwiggelte|55||dorp
    Zwinderen|60||dorp
    Witteveen|45||dorp
    Mantinge|55||dorp
    Balinge|65||dorp
    Garminge|70||dorp
    Nieuw-Balinge|60||dorp
    Bruntinge|80||dorp
    Wijster|40||dorp
    Spier|45|50|dorp
    Drijber|55||dorp
    Tiendeveen|50||dorp
    Stuifzand|55||dorp
    Pesse|40||dorp
    Fluitenberg|55||dorp
    Echten|45|50|dorp
    Ruinen|30|50|dorp
    Ansen|55||dorp
    Dwingeloo|25|50|dorp
    Lhee|60||dorp
    Lheebroek|75||dorp
    Diever|30|50|dorp
    Dieverbrug|45||dorp
    Wapse|45||dorp
    Wapserveen|45||dorp
    Uffelte|40|50|dorp
    Havelte|30|50|dorp
    Darp|55||dorp
    Havelterberg|55||dorp
    Nijensleek|55||dorp
    Vledder|35|50|dorp
    Vledderveen|50||dorp
    Frederiksoord|40|50|dorp
    Wilhelminaoord|45|50|dorp
    Zorgvlied|45|50|dorp
    Wateren|55||dorp
    Doldersum|55||dorp
    Boschoord|65||dorp
    Wapse|45||dorp
    Oude Willem|65|50|dorp
    Appelscha|30|50|dorp
    Hoogersmilde|40||dorp
    Smilde|30||dorp
    Bovensmilde|35||dorp
    Hijken|45||dorp
    Hooghalen|35|50|dorp
    Laaghalen|60||dorp
    Laaghalerveen|70||dorp
    Halerbrug|80||buurtschap
    Zeyerveld|65||dorp
    Zeijerveen|65||dorp
    Zeijen|45||dorp
    Peest|55||dorp
    Norg|30|50|dorp
    Westervelde|55|50|dorp
    Zuidvelde|60||dorp
    Een|45||dorp
    Een-West|60||dorp
    Veenhuizen|30|50|dorp
    Huis ter Heide Drenthe|55||dorp
    Langelo|45||dorp
    Lieveren|55||dorp
    Roderesch|50||dorp
    Steenbergen Drenthe|55||dorp
    Alteveer Drenthe|50||dorp
    Nieuw-Roden|40||dorp
    Nietap|45||dorp
    Roderwolde|45||dorp
    Foxwolde|60||dorp
    Sandebuur|75||dorp
    Matsloot|70||dorp
    Peize|30||dorp
    Peizermade|55||dorp
    Peizerwold|55||dorp
    Eexterveen|50||dorp
    Eext|35|50|dorp
    Annen|30||dorp
    Anloo|35|50|dorp
    Anderen|50||dorp
    Gasteren|45|50|dorp
    Schipborg|40|50|dorp
    Annerveenschekanaal|55||dorp
    Eexterveenschekanaal|65||dorp
    Spijkerboor Drenthe|65||dorp
    Oud-Annerveen|70||dorp
    Nieuw-Annerveen|70||dorp
    Gieten|30||dorp
    Gieterveen|40||dorp
    Bonnerveen|75||dorp
    Gasselte|35|50|dorp
    Gasselternijveen|40||dorp
    Gasselternijveenschemond|65||dorp
    Drouwenermond|55||dorp
    Drouwenerveen|50||dorp
    Drouwen|35|50|dorp
    Bronneger|55||dorp
    Bronnegerveen|65||dorp
    Borger|25|50|dorp
    Buinen|40||dorp
    Buinerveen|50||dorp
    Nieuw-Buinen|35||dorp
    Westdorp|55||dorp
    Ees|45|50|dorp
    Eeserveen|55||dorp
    Eesergroen|55||dorp
    Exloo|30|50|dorp
    Odoorn|30|50|dorp
    Valthe|35|50|dorp
    Klijndijk|45||dorp
    Odoornerveen|55||dorp
    Tweede Exloërmond|45||dorp
    Eerste Exloërmond|50||dorp
    Valthermond|35||dorp
    Zandberg|55||dorp
    Nieuw-Weerdinge|35||dorp
    Weerdinge|45||dorp
    Roswinkel|45||dorp
    Emmer-Compascuum|30||dorp
    Barger-Compascuum|40|50|dorp
    Klazienaveen|25||dorp
    Klazienaveen-Noord|45||dorp
    Nieuw-Dordrecht|35||dorp
    Barger-Oosterveld|40||dorp
    Erica|30||dorp
    Nieuw-Amsterdam|25||dorp
    Veenoord|35||dorp
    Schoonebeek|30||dorp
    Nieuw-Schoonebeek|40||dorp
    Weiteveen|40||dorp
    Zwartemeer|35||dorp
    Oranjedorp|45||dorp
    Zuidbarge|45||dorp
    Noordbarge|45||dorp
    Westenesch|55||dorp
    Erm|40|50|dorp
    Sleen|30|50|dorp
    Noord-Sleen|40||dorp
    Diphoorn|65||dorp
    't Haantje|60||dorp
    Kibbelveen|65||dorp
    Schoonoord|35|50|dorp
    De Kiel|50||dorp
    Wezup|55||dorp
    Wezuperbrug|65||dorp
    Aalden|40|50|dorp
    Zweeloo|40|50|dorp
    Meppen|45|50|dorp
    Benneveld|55||dorp
    Oosterhesselen|40||dorp
    Gees|45|50|dorp
    Geesbrug|45||dorp
    Zwinderen|60||dorp
    Dalen|30|50|dorp
    Dalerveen|45||dorp
    Stieltjeskanaal|60||dorp
    Wachtum|50||dorp
    Holsloot|55||dorp
    Den Hool|75||dorp
    Steenwijksmoer|55||dorp
    Nieuwe Krim|65||dorp
    Pikveld|80||buurtschap
    Dalerpeel|45||dorp
    Nieuwe-Schoonebeek|45||dorp
    Elim|35||dorp
    Hollandscheveld|30||dorp
    Nieuwlande|35||dorp
    Nieuw Moscou|50||dorp
    Noordscheschut|35||dorp
    Alteveer Hoogeveen|50||dorp
    Kerkenveld|45||dorp
    Zuidwolde|25||dorp
    Linde Drenthe|50||dorp
    Drogteropslagen|65||dorp
    Schottershuizen|70||dorp
    Nolde|75||dorp
    Veeningen|45||dorp
    Fort|55||dorp
    Bazuin|75||dorp
    Ten Arlo|65||dorp
    Eursinge|60||dorp
    Koekange|35||dorp
    Koekangerveld|50||dorp
    De Wijk|35||dorp
    IJhorst|40|50|dorp
    Rogat|45||dorp
    Nijeveen|30||dorp
    Kolderveen|50||dorp
    Kolderveense Bovenboer|75||dorp
    Nijeveense Bovenboer|75||dorp
    Ruinerwold|30||dorp
    Oosteinde Drenthe|50||dorp
    Berghuizen|60||dorp
    Haakswold|65||dorp
    Buitenhuizen|65||dorp
    Blijdenstein|65||dorp
    Broekhuizen Drenthe|65||dorp
  `, [], 65);

  /* ==========================================================
     64. FRIESLAND
  ========================================================== */

  registreerPlaatsenNL("Friesland", `
    Leeuwarden=Ljouwert|10|11,15,50
    Sneek=Snits|15|11,15,50
    Harlingen=Harns|20|11,17,50
    Franeker=Frjentsjer|25|11,50
    Dokkum|25|11,50
    Bolsward=Boalsert|30|11,50
    Workum=Warkum|35|11,50
    Hindeloopen=Hylpen|40|11,50
    Stavoren=Starum|35|11,50
    Sloten=Sleat|45|11,50
    IJlst=Drylts|45|11,50
    Drachten|15||dorp
    Heerenveen=It Hearrenfean|15||dorp
    Joure=De Jouwer|25||dorp
    Lemmer=De Lemmer|25|50|dorp
    Wolvega|30||dorp
    Oosterwolde Friesland|35||dorp
    Appelscha=Appelskea|30|50|dorp
    Gorredijk=De Gordyk|30||dorp
    Beetsterzwaag=Beetstersweach|35|50|dorp
    Akkrum|35|50|dorp
    Grou=Grouw|30|50|dorp
    Earnewâld=Eernewoude|35|50|dorp
    Burgum=Bergum|30||dorp
    Hurdegaryp=Hardegarijp|40||dorp
    Feanwâlden=Veenwouden|40||dorp
    De Westereen=Zwaagwesteinde|40||dorp
    Kollum|35||dorp
    Buitenpost=Bûtenpost|30||dorp
    Surhuisterveen=Surhústerfean|30||dorp
    Harkema=De Harkema|30||dorp
    Drogeham=Droegeham|40||dorp
    Kootstertille=Koatstertille|40||dorp
    Augustinusga=Stynsgea|50||dorp
    Gerkesklooster|45||dorp
    Stroobos|50||dorp
    Twijzel=Twizel|45||dorp
    Twijzelerheide=Twizelerheide|50||dorp
    Boelenslaan=Boelensloane|50||dorp
    Surhuizum=Surhuzum|45||dorp
    Houtigehage=Houtigehaach|50||dorp
    Rottevalle=De Rottefalle|45||dorp
    Opeinde=De Pein|45||dorp
    Nijega=Nyegea|55||dorp
    Oudega Smallingerland=Aldegea|50||dorp
    De Tike|55||dorp
    De Veenhoop=De Feanhoop|50|50|dorp
    Goëngahuizen=Goaiïngahuzen|65||dorp
    Boornbergum=Boarnburgum|45||dorp
    Kortehemmen=Koartehimmen|55||dorp
    Drachtstercompagnie=Drachtster Kompenije|50||dorp
    Ureterp=Oerterp|30||dorp
    Siegerswoude=Sigerswâld|45||dorp
    Frieschepalen=Fryske Peallen|50||dorp
    Bakkeveen=Bakkefean|35|50|dorp
    Wijnjewoude=Wynjewâld|40||dorp
    Hemrik=De Himrik|45||dorp
    Lippenhuizen=Lippenhuzen|45||dorp
    Terwispel|45||dorp
    Tijnje=De Tynje|40||dorp
    Luxwoude=Luxwâld|55||dorp
    Langezwaag=Langsweagen|45||dorp
    Jonkerslân=Jonkersland|60||dorp
    Katlijk=Ketlik|50||dorp
    Mildam|45||dorp
    Oranjewoud=Oranjewâld|30|50|dorp
    Bontebok|55||dorp
    Nieuwehorne=Nijehoarne|45||dorp
    Oudehorne=Aldehoarne|50||dorp
    Jubbega=Jobbegea|35||dorp
    Hoornsterzwaag=Hoarnstersweach|55||dorp
    Donkerbroek|35||dorp
    Haulerwijk=Haulerwyk|35||dorp
    Haule=De Haule|45||dorp
    Waskemeer|45||dorp
    Fochteloo=De Fochtel|45||dorp
    Ravenswoud=Ravenswâld|50||dorp
    Langedijke=Langedike|55||dorp
    Elsloo Friesland=Elslo|40||dorp
    Makkinga=Makkenga|40||dorp
    Nijeberkoop|45||dorp
    Oldeberkoop=Aldeberkeap|35|50|dorp
    Noordwolde Friesland=Noardwâlde|30||dorp
    Noordwolde-Zuid|50||dorp
    Boijl=Boyl|50||dorp
    Zandhuizen|55||dorp
    Steggerda|40||dorp
    De Hoeve|50||dorp
    Vinkega|55||dorp
    Finkega|55||dorp
    Peperga|55||dorp
    Blesdijke|45||dorp
    Blesse=De Blesse|40||dorp
    Oldeholtpade|45||dorp
    Nijeholtpade|50||dorp
    Oldeholtwolde|55||dorp
    Ter Idzard|55||dorp
    Nijelamer|55||dorp
    Oldelamer|55||dorp
    Munnekeburen|50||dorp
    Scherpenzeel Friesland|50||dorp
    Spanga|55||dorp
    Nijetrijne|55||dorp
    Oldetrijne|55||dorp
    Sonnega|50||dorp
    Langelille|55||dorp
    Echtenerbrug|40|50|dorp
    Delfstrahuizen|45|50|dorp
    Echten Friesland|50||dorp
    Oosterzee|45||dorp
    Bantega|45||dorp
    Follega|50||dorp
    Eesterga|65||dorp
    Tacozijl|75||buurtschap
    Oudemirdum|35|50|dorp
    Nijemirdum|45||dorp
    Sondel|45||dorp
    Bakhuizen|40||dorp
    Mirns|50|50|dorp
    Rijs Friesland|40|50|dorp
    Hemelum=Himmelum|45||dorp
    Koudum|30|50|dorp
    Warns|35||dorp
    Molkwerum=Molkwar|45|50|dorp
    Scharl|60||dorp
    Laaxum|55|50|dorp
    Nijhuizum|55||dorp
    It Heidenskip=Heidenschap|50||dorp
    Ferwoude=Ferwâlde|50||dorp
    Gaast|45||dorp
    Piaam|50|50|dorp
    Makkum|25|50|dorp
    Cornwerd=Koarnwert|55||dorp
    Zurich=Surch|50||dorp
    Kornwerderzand|45|50|dorp
    Pingjum=Penjum|40||dorp
    Witmarsum|35||dorp
    Arum|40||dorp
    Kimswerd=Kimswert|40|50|dorp
    Achlum|45||dorp
    Hitzum|55||dorp
    Herbaijum=Hjerbeam|55||dorp
    Midlum|45||dorp
    Wijnaldum=Winaam|50||dorp
    Sexbierum=Seisbierrum|40||dorp
    Pietersbierum=Pitersbierrum|55||dorp
    Oosterbierum=Easterbierrum|45||dorp
    Tzummarum=Tsjummearum|40||dorp
    Firdgum=Furdgum|65||dorp
    Minnertsga=Minnertsgea|40||dorp
    Berlikum=Berltsum|35||dorp
    Wier|55||dorp
    Menaam=Menaldum|35||dorp
    Dronryp=Dronrijp|35||dorp
    Deinum|40||dorp
    Boksum|45||dorp
    Blessum|60||dorp
    Jellum|55||dorp
    Bears=Beers|55||dorp
    Weidum|45||dorp
    Jorwert=Jorwerd|40|50|dorp
    Mantgum|40||dorp
    Easterwierrum=Oosterwierum|55||dorp
    Reduzum=Roordahuizum|45||dorp
    Idaerd=Idaard|55||dorp
    Eagum=Aegum|70||dorp
    Friens|60||dorp
    Warten=Wartena|40||dorp
    Wergea=Warga|40||dorp
    Warstiens|60||dorp
    Swichum|65||dorp
    Goutum|35||dorp
    Wirdum Friesland|40||dorp
    Wytgaard=Wijtgaard|45||dorp
    Hempens|50||dorp
    Teerns|60||dorp
    Lekkum|45||dorp
    Miedum|65||dorp
    Snakkerburen|55||dorp
    Bilgaard|50||wijk
    Stiens|30||dorp
    Britsum|40||dorp
    Koarnjum=Cornjum|45||dorp
    Jelsum|45||dorp
    Hijum|50||dorp
    Feinsum=Finkum|55||dorp
    Alde Leie=Oude Leije|55||dorp
    Sint Annaparochie|30||dorp
    Sint Jacobiparochie|35||dorp
    Vrouwenparochie|40||dorp
    Oudebildtzijl|45||dorp
    Nieuwe Bildtzijl|65||dorp
    Westhoek|55||dorp
    Zwarte Haan|55|17,50|dorp
    Holwert=Holwerd|25|17,50|dorp
    Ferwert=Ferwerd|30||dorp
    Marrum|35||dorp
    Hallum|30||dorp
    Hegebeintum=Hogebeintum|55|50|dorp
    Blije|40||dorp
    Burdaard=Birdaard|40|50|dorp
    Jannum|60||dorp
    Wânswert=Wanswerd|50||dorp
    Reitsum|55||dorp
    Ginnum|60||dorp
    Lichtaard|65||dorp
    Raard|55||dorp
    Foudgum|60||dorp
    Bornwird=Bornwerd|65||dorp
    Brantgum|55||dorp
    Waaksens|65||dorp
    Ternaard|40||dorp
    Hantum|45||dorp
    Hantumeruitburen|65||dorp
    Hantumhuizen|55||dorp
    Nes Friesland|45||dorp
    Wierum|40|17,50|dorp
    Paesens=Paasens|40|17,50|dorp
    Moddergat|40|17,50|dorp
    Anjum=Eanjum|35||dorp
    Oostmahorn|45|50|dorp
    Ezumazijl|60||dorp
    Lioessens|55||dorp
    Morra|55||dorp
    Metslawier|40||dorp
    Niawier|45||dorp
    Jouswier|65||dorp
    Wetsens|65||dorp
    Aalsum|55||dorp
    Oostrum Friesland|50||dorp
    Ee=Ie|40|50|dorp
    Engwierum=Ingwierrum|45||dorp
    Dokkumer Nieuwe Zijlen|55|50|dorp
    Kollumerpomp|50||dorp
    Warfstermolen|55||dorp
    Munnekezijl|45||dorp
    Burum|55||dorp
    Augsbuurt|65||dorp
    Oudwoude=Aldwâld|45||dorp
    Westergeest=Westergeast|40||dorp
    Triemen|60||dorp
    Zwagerbosch|50||dorp
    Kollumerzwaag=Kollumersweach|40||dorp
    Veenklooster=Feankleaster|45|50|dorp
    De Falom|50||dorp
    Broeksterwâld=Broeksterwoude|45||dorp
    Damwâld=Damwoude|30||dorp
    Driezum=Driesum|45||dorp
    Wâlterswâld=Wouterswoude|45||dorp
    Rinsumageast=Rinsumageest|40||dorp
    Sibrandahûs=Sijbrandahuis|60||dorp
    Deinum|40||dorp
    Tytsjerk=Tietjerk|35||dorp
    Ryptsjerk=Rijperkerk|45||dorp
    Gytsjerk=Giekerk|35||dorp
    Oentsjerk=Oenkerk|35||dorp
    Aldtsjerk=Oudkerk|45||dorp
    Mûnein=Moleneind|55||dorp
    Readtsjerk=Roodkerk|55||dorp
    Sumar=Suameer|40||dorp
    Eastermar=Oostermeer|40|50|dorp
    Jistrum=Eestrum|45||dorp
    Noardburgum=Noordbergum|40||dorp
    Suwâld=Suawoude|45||dorp
    Garyp=Garijp|40||dorp
    Sigerswâld|55||dorp
    Sânhuzen=Zandhuizen|55||dorp
    Terherne=Terhorne|35|50|dorp
    Terkaple|50||dorp
    Akmarijp=Eagmaryp|55||dorp
    Goingarijp=Goaiïngaryp|50||dorp
    Broek Friesland|50||dorp
    Langweer=Langwar|35|50|dorp
    Boornzwaag=Boarnsweach|55||dorp
    Dijken|65||dorp
    Legemeer|55||dorp
    Sint Nicolaasga|30||dorp
    Idskenhuizen|45||dorp
    Tjerkgaast=Tsjerkgaast|50||dorp
    Spannenburg|55||dorp
    Scharsterbrug=Skarsterbrêge|45||dorp
    Haskerhorne|45||dorp
    Oudehaske|35||dorp
    Nijehaske|45||dorp
    Vegelinsoord|50||dorp
    Rottum Friesland|45||dorp
    Sintjohannesga|40||dorp
    Rotsterhaule|45||dorp
    Rotstergaast|55||dorp
    Rohel|50||dorp
    Vierhuis|65||dorp
    Snikzwaag|65||dorp
    Haskerdijken|55||dorp
    Nieuwebrug|60||dorp
    Nes Akkrum|55||dorp
    Aldeboarn=Oldeboorn|40||dorp
    Goënga=Goaiïngea|45||dorp
    Gauw|55||dorp
    Sibrandabuorren=Sijbrandaburen|55||dorp
    Terzool|55||dorp
    Poppingawier=Poppenwier|55||dorp
    Raerd=Rauwerd|45||dorp
    Dearsum=Deersum|55||dorp
    Scharnegoutum=Skernegoutum|40||dorp
    Loënga=Loaiïngea|60||dorp
    Offingawier|55||dorp
    Uitwellingerga|45||dorp
    Oppenhuizen=Toppenhuzen|45||dorp
    Hommerts|40||dorp
    Jutrijp|50||dorp
    Heeg|30|50|dorp
    Gaastmeer=De Gaastmar|40|50|dorp
    Oudega Súdwest-Fryslân|45|50|dorp
    Sandfirden=Sânfurd|70||dorp
    Idzega|60||dorp
    Ypecolsga=Ypekolsgea|60||dorp
    Woudsend=De Welle|30|50|dorp
    Smallebrugge|70||dorp
    Indijk=Yndyk|60||dorp
    Elahuizen|45||dorp
    Oudega De Fryske Marren|45||dorp
    Harich|45||dorp
    Balk|30|50|dorp
    Wijckel=Wikel|40||dorp
    Ruigahuizen=Rûgehuzen|55||dorp
    Kolderwolde|55||dorp
    Nijega De Fryske Marren|65||dorp
    Tjerkwerd=Tsjerkwert|45||dorp
    Dedgum|55||dorp
    Parrega=Parregea|45||dorp
    Hieslum|60||dorp
    Exmorra=Eksmoarre|50||dorp
    Allingawier|50|50|dorp
    Schraard=Skraard|55||dorp
    Longerhouw=Longerhou|65||dorp
    Schettens=Skettens|55||dorp
    Hichtum|65||dorp
    Burgwerd=Burchwert|50||dorp
    Hartwerd=Hartwert|55||dorp
    Hidaard=Hidaard|65||dorp
    Wommels|35||dorp
    Easterein=Oosterend Friesland|40||dorp
    Itens|55||dorp
    Rien|55||dorp
    Lytsewierrum|70||dorp
    Hinnaard|65||dorp
    Iens=Edens|65||dorp
    Spannum|50||dorp
    Kubaard=Kûbaard|55||dorp
    Waaksens Súdwest-Fryslân|65||dorp
    Lollum|50||dorp
    Tzum=Tsjom|40||dorp
    Welsrijp=Wjelsryp|45||dorp
    Baaium=Baijum|60||dorp
    Winsum Friesland|45||dorp
    Wjelsryp|45||dorp
    Oosterlittens=Easterlittens|45||dorp
    Baard|50||dorp
    Leons=Lions|65||dorp
    Húns=Huins|65||dorp
    Hilaard=Hijlaard|55||dorp
    Winsum Friesland|45||dorp
    Tersoal=Terzool|55||dorp
    Boazum=Bozum|45||dorp
    Britswert=Britswerd|55||dorp
    Wiuwert=Wieuwerd|50|50|dorp
    Gysbert Japicxbuurt|85||buurtschap
    West-Terschelling|30|17,50|dorp
    Midsland|35|50|dorp
    Formerum|45|50|dorp
    Lies|55||dorp
    Hoorn Terschelling|45||dorp
    Oosterend Terschelling|45|17,50|dorp
    Baaiduinen|55||dorp
    Kaard|65||dorp
    Kinnum|65||dorp
    Striep|65||dorp
    Hee|60||dorp
    Horp|70||dorp
    Landerum|60||dorp
    Seerijp|70||dorp
    Oost-Vlieland|30|17,24,50|dorp
    Nes Ameland|25|50|dorp
    Buren Ameland|35|50|dorp
    Ballum|35|50|dorp
    Hollum|30|17,50|dorp
    Schiermonnikoog|25|17,24,50|dorp
  `, [], 65);

  /* ==========================================================
     65. ZEELAND
  ========================================================== */

  registreerPlaatsenNL("Zeeland", `
    Middelburg|10|11,15,50
    Vlissingen|15|11,17,24,50
    Goes|20|11,50
    Terneuzen|20|11,17
    Zierikzee|25|11,15,50
    Veere|30|11,50
    Domburg|20|11,17,24,50
    Westkapelle|25|17,24,50|dorp
    Zoutelande|20|17,24,50|dorp
    Oostkapelle|25|17,24,50|dorp
    Vrouwenpolder|30|17,24,50|dorp
    Serooskerke Walcheren|40||dorp
    Grijpskerke|45||dorp
    Aagtekerke|45||dorp
    Meliskerke|45||dorp
    Biggekerke|45||dorp
    Koudekerke|35||dorp
    Dishoek|35|17,24,50|dorp
    Ritthem|45||dorp
    Oost-Souburg|30||dorp
    West-Souburg|40||dorp
    Nieuw- en Sint Joosland|45||dorp
    Arnemuiden|30|11,50
    Kleverskerke|60||dorp
    Gapinge|55||dorp
    Sint Laurens|45||dorp
    Brigdamme|60||dorp
    Nieuwdorp|40||dorp
    Lewedorp|40||dorp
    's-Heer Arendskerke|45||dorp
    's-Heer Hendrikskinderen|50||dorp
    Wolphaartsdijk|40|50|dorp
    Oud-Sabbinge|55||dorp
    Wilhelminadorp|40||dorp
    Kattendijke|45||dorp
    Wemeldinge|30|50|dorp
    Kapelle|25||dorp
    Biezelinge|40||dorp
    Schore|55||dorp
    Hansweert|35||dorp
    Kruiningen|30||dorp
    Yerseke|25|50|dorp
    Krabbendijke|30||dorp
    Waarde|40||dorp
    Rilland|35||dorp
    Bath|55||dorp
    Oostdijk|50||dorp
    Hoedekenskerke|45||dorp
    Kwadendamme|45||dorp
    Baarland|45||dorp
    Oudelande|50||dorp
    Ellewoutsdijk|55||dorp
    Driewegen|50||dorp
    Ovezande|40||dorp
    Nisse|45|50|dorp
    Heinkenszand|30||dorp
    's-Heerenhoek|40||dorp
    's-Gravenpolder|35||dorp
    Borssele|30||dorp
    Ossenisse|50||dorp
    Hengstdijk|50||dorp
    Hontenisse|45||streek
    Kloosterzande|35||dorp
    Walsoorden|50||dorp
    Lamswaarde|50||dorp
    Graauw|45||dorp
    Nieuw-Namen|45||dorp
    Clinge|35||dorp
    Sint Jansteen|35||dorp
    Kapellebrug|50||dorp
    Heikant|40||dorp
    Hulst|20|11,50
    Axel|25|11
    Koewacht|35||dorp
    Zuiddorpe|45||dorp
    Overslag|55||dorp
    Westdorpe|35||dorp
    Sas van Gent|25|11
    Sluiskil|30||dorp
    Philippine|30|50|dorp
    Hoek|35||dorp
    Biervliet|40|11
    IJzendijke|35|11,50
    Waterlandkerkje|50||dorp
    Sint Kruis|55||dorp
    Aardenburg|30|11,50
    Eede|45||dorp
    Sluis|20|11,15,50
    Retranchement|40|50|dorp
    Cadzand|20|50|dorp
    Cadzand-Bad|25|17,24,50|dorp
    Nieuwvliet|30|17,24,50|dorp
    Groede|35|50|dorp
    Breskens|20|17,24,50|dorp
    Schoondijke|35||dorp
    Oostburg|25|11
    Zuidzande|40||dorp
    Hoofdplaat|40|17|dorp
    Nummer Een|65||dorp
    Driewegen Zeeuws-Vlaanderen|65||buurtschap
    Zaamslag|35||dorp
    Reuzenhoek|65||buurtschap
    Spui|55||dorp
    Magrette|65||buurtschap
    Schuddebeurs|50||dorp
    Noordgouwe|40||dorp
    Zonnemaire|40||dorp
    Dreischor|35|50|dorp
    Sirjansland|45||dorp
    Oosterland|35||dorp
    Nieuwerkerk Zeeland|35||dorp
    Ouwerkerk|35|50|dorp
    Bruinisse|30|50|dorp
    Brouwershaven|30|11,50
    Den Osse|40|50|dorp
    Scharendijke|30|17,24,50|dorp
    Ellemeet|40||dorp
    Renesse|15|15,17,24,50|dorp
    Noordwelle|45||dorp
    Serooskerke Schouwen-Duiveland|45||dorp
    Burgh-Haamstede|20|50|dorp
    Westenschouwen|35|17,24,50|dorp
    Burghsluis|40|50|dorp
    Moriaanshoofd|60||buurtschap
    Kerkwerve|45||dorp
    Tholen|25|11,50
    Oud-Vossemeer|35||dorp
    Sint-Annaland|30|50|dorp
    Stavenisse|35||dorp
    Sint-Maartensdijk|30|11
    Scherpenisse|35||dorp
    Poortvliet|35||dorp
    Sint Philipsland|35||dorp
    Anna Jacobapolder|50||dorp
    Kamperland|25|50|dorp
    Wissenkerke|35||dorp
    Geersdijk|45||dorp
    Kortgene|35|11,50
    Colijnsplaat|35|50|dorp
    Kats|45||dorp
  `, [], 65);

  /* ==========================================================
     66. NOORD-BRABANT
  ========================================================== */

  registreerPlaatsenNL("Noord-Brabant", `
    Eindhoven|10|11,15,50
    Tilburg|10|11,15,50
    Breda|10|11,15,50
    's-Hertogenbosch=Den Bosch|10|11,15,50
    Helmond|20|11
    Oss|20|11
    Roosendaal|20|11
    Bergen op Zoom|20|11,50
    Oosterhout|25|11
    Waalwijk|25|11
    Uden|25||dorp
    Veghel|25||dorp
    Veldhoven|25||dorp
    Best|25||dorp
    Boxtel|25||dorp
    Oisterwijk|25|50|dorp
    Goirle|25||dorp
    Hilvarenbeek|30|50|dorp
    Diessen|40||dorp
    Esbeek|45||dorp
    Baarschot|55||dorp
    Haghorst|50||dorp
    Biest-Houtakker|50||dorp
    Riel|35||dorp
    Alphen Noord-Brabant|35||dorp
    Chaam|35|50|dorp
    Galder|45||dorp
    Strijbeek|50||dorp
    Ulvenhout|30|50|dorp
    Bavel|30||dorp
    Prinsenbeek|30||dorp
    Teteringen|30||dorp
    Terheijden|35||dorp
    Wagenberg|40||dorp
    Langeweg|50||dorp
    Zevenbergschen Hoek|45||dorp
    Zevenbergen|25|11
    Klundert|30|11
    Moerdijk|25|16|dorp
    Willemstad|30|11,50
    Fijnaart|30||dorp
    Heijningen|45||dorp
    Oudemolen Noord-Brabant|50||dorp
    Standdaarbuiten|40||dorp
    Noordhoek|45||dorp
    Stampersgat|45||dorp
    Oud Gastel|30||dorp
    Bosschenhoofd|40||dorp
    Hoeven|30||dorp
    Oudenbosch|25|50|dorp
    Zegge|40||dorp
    Rucphen|30||dorp
    Sprundel|35||dorp
    Schijf|45||dorp
    Sint Willebrord|30||dorp
    Etten-Leur|20|11
    Zundert|25|50|dorp
    Klein Zundert|40||dorp
    Wernhout|40||dorp
    Achtmaal|40||dorp
    Rijsbergen|30||dorp
    Nispen|40||dorp
    Wouw|30||dorp
    Wouwse Plantage|45||dorp
    Heerle|40||dorp
    Moerstraten|45||dorp
    Halsteren|30||dorp
    Lepelstraat|40||dorp
    Steenbergen|25|11
    Welberg|45||dorp
    De Heen|45||dorp
    Kruisland|35||dorp
    Dinteloord|30||dorp
    Nieuw-Vossemeer|35||dorp
    Woensdrecht|30||dorp
    Hoogerheide|30||dorp
    Huijbergen|40||dorp
    Ossendrecht|30||dorp
    Putte|30||dorp
    Hoogerheide|30||dorp
    Kaatsheuvel|20|15,50|dorp
    Loon op Zand|30|50|dorp
    De Moer|45||dorp
    Sprang-Capelle|30||dorp
    Waspik|30||dorp
    Raamsdonk|35||dorp
    Raamsdonksveer|25||dorp
    Geertruidenberg|25|11,16,50
    Made|30||dorp
    Drimmelen|30|16,50|dorp
    Hooge Zwaluwe|40||dorp
    Lage Zwaluwe|35|16|dorp
    Helkant|55||dorp
    Den Hout|40||dorp
    Dorst|35||dorp
    Oosteind|40||dorp
    Dongen|25||dorp
    's Gravenmoer|35||dorp
    Klein-Dongen|45||dorp
    Dongense Vaart|45||dorp
    Rijen|25||dorp
    Gilze|25||dorp
    Hulten|45||dorp
    Molenschot|40||dorp
    Baarle-Nassau|25|50|dorp
    Ulicoten|40||dorp
    Castelré|55||dorp
    Berkel-Enschot|30||dorp
    Udenhout|30||dorp
    Biezenmortel|40||dorp
    Haaren|30||dorp
    Helvoirt|30||dorp
    Esch|40||dorp
    Moergestel|30||dorp
    Heukelom|50||dorp
    Liempde|35||dorp
    Lennisheuvel|45||dorp
    Gemonde|40||dorp
    Sint-Michielsgestel|25||dorp
    Den Dungen|30||dorp
    Maaskantje|35||dorp
    Berlicum|30||dorp
    Middelrode|40||dorp
    Schijndel|25||dorp
    Wijbosch|40||dorp
    Eerde|40||dorp
    Sint-Oedenrode|25|11
    Nijnsel|35||dorp
    Boskant|40||dorp
    Olland|40||dorp
    Zijtaart|40||dorp
    Mariaheide|35||dorp
    Eikelkamp|65||buurtschap
    Erp|30||dorp
    Keldonk|40||dorp
    Boerdonk|45||dorp
    Boekel|30||dorp
    Venhorst|40||dorp
    Volkel|30||dorp
    Odiliapeel|35||dorp
    Zeeland Noord-Brabant|30||dorp
    Reek|40||dorp
    Schaijk|30||dorp
    Herpen|35||dorp
    Overlangel|45||dorp
    Neerloon|50||dorp
    Ravenstein|35|11,16,50
    Huisseling|50||dorp
    Deursen-Dennenburg|55||dorp
    Dieden|55|16|dorp
    Demen|55|16|dorp
    Neerlangel|60|16|dorp
    Megen|40|11,16,50
    Haren Noord-Brabant|40||dorp
    Macharen|40|16|dorp
    Oijen|40|16|dorp
    Teeffelen|55||dorp
    Lith|30|16|dorp
    Lithoijen|40|16|dorp
    Maren-Kessel|40|16|dorp
    Het Wild|55||dorp
    Alem|45|16|dorp
    Nuland|30||dorp
    Geffen|30||dorp
    Vinkel|35||dorp
    Heesch|25||dorp
    Nistelrode|30||dorp
    Vorstenbosch|40||dorp
    Heeswijk-Dinther|30|50|dorp
    Loosbroek|40||dorp
    Vught|20||dorp
    Cromvoirt|35||dorp
    Empel|25||dorp
    Engelen|30||dorp
    Bokhoven|45|16|dorp
    Rosmalen|20||dorp
    Hintham|35||dorp
    Kruisstraat|40||dorp
    Maliskamp|45||dorp
    Heusden|25|11,16,50
    Vlijmen|25||dorp
    Nieuwkuijk|30||dorp
    Drunen|25||dorp
    Elshout|35||dorp
    Haarsteeg|35||dorp
    Hedikhuizen|50|16|dorp
    Herpt|45||dorp
    Oudheusden|40||dorp
    Doeveren|55|16|dorp
    Heesbeen|55|16|dorp
    Genderen|35||dorp
    Eethen|40||dorp
    Meeuwen|40||dorp
    Drongelen|45|16|dorp
    Babyloniënbroek|55||dorp
    Hill|65||buurtschap
    Dussen|35||dorp
    Hank|30|50|dorp
    Nieuwendijk Noord-Brabant|35||dorp
    Almkerk|30||dorp
    Uitwijk|45||dorp
    Waardhuizen|45||dorp
    Giessen|30||dorp
    Rijswijk Noord-Brabant|35||dorp
    Andel|30|16|dorp
    Veen|35|16|dorp
    Wijk en Aalburg|30|16|dorp
    Woudrichem|30|11,16,50
    Oudendijk|45||dorp
    Sleeuwijk|30|16|dorp
    Werkendam|25|16,50|dorp
    De Werken|55||dorp
    Nieuwendijk Noord-Brabant|35||dorp
    Dinteloord|30||dorp
    Grave|25|11,16,50
    Escharen|35||dorp
    Gassel|35||dorp
    Velp Noord-Brabant|35||dorp
    Cuijk|20|11,16
    Katwijk Noord-Brabant|35|16|dorp
    Linden Noord-Brabant|45||dorp
    Beers Noord-Brabant|35||dorp
    Vianen Noord-Brabant|45||dorp
    Haps|30||dorp
    Sint Agatha|35|16|dorp
    Oeffelt|30|16|dorp
    Beugen|30||dorp
    Rijkevoort|35||dorp
    Boxmeer|20||dorp
    Sambeek|30|16|dorp
    Vortum-Mullem|40|16|dorp
    Groeningen|40||dorp
    Vierlingsbeek|30||dorp
    Maashees|35|16|dorp
    Overloon|25|50|dorp
    Holthees|40||dorp
    Stevensbeek|35||dorp
    Westerbeek|40||dorp
    Oploo|30||dorp
    Sint Anthonis|30||dorp
    Ledeacker|40||dorp
    Wanroij|30||dorp
    Landhorst|40||dorp
    Sint Hubert|35||dorp
    Mill|25||dorp
    Langenboom|35||dorp
    Wilbertoord|40||dorp
    Sint Anthonis|30||dorp
    Gemert|25||dorp
    Bakel|25||dorp
    Milheeze|35||dorp
    De Rips|40||dorp
    Handel|35||dorp
    Elsendorp|35||dorp
    De Mortel|35||dorp
    Aarle-Rixtel|30||dorp
    Beek en Donk|25||dorp
    Lieshout|25||dorp
    Mariahout|35||dorp
    Stiphout|30||dorp
    Mierlo|25||dorp
    Geldrop|20||dorp
    Nuenen|20|50|dorp
    Gerwen|30||dorp
    Nederwetten|35||dorp
    Son en Breugel|25||dorp
    Breugel|30||dorp
    Oirschot|25|50|dorp
    Spoordonk|35||dorp
    Oostelbeers|35||dorp
    Middelbeers|35||dorp
    Westelbeers|45||dorp
    Vessem|35||dorp
    Wintelre|35||dorp
    Knegsel|40||dorp
    Steensel|35||dorp
    Eersel|25|50|dorp
    Duizel|35||dorp
    Riethoven|35||dorp
    Westerhoven|35||dorp
    Bergeijk|25||dorp
    Luyksgestel|30||dorp
    Weebosch|45||dorp
    Borkel en Schaft|40||dorp
    Dommelen|30||dorp
    Valkenswaard|20||dorp
    Waalre|25||dorp
    Aalst Noord-Brabant|25||dorp
    Leende|25||dorp
    Leenderstrijp|40||dorp
    Heeze|25|50|dorp
    Sterksel|30||dorp
    Maarheeze|25||dorp
    Budel|25||dorp
    Budel-Dorplein|35||dorp
    Budel-Schoot|35||dorp
    Gastel Noord-Brabant|40||dorp
    Soerendonk|30||dorp
    Someren|25||dorp
    Someren-Eind|30||dorp
    Someren-Heide|35||dorp
    Lierop|30||dorp
    Asten|25||dorp
    Heusden Asten|35||dorp
    Ommel|35||dorp
    Vlierden|30||dorp
    Deurne|20||dorp
    Liessel|30||dorp
    Neerkant|30||dorp
    Helenaveen|35|50|dorp
    Griendtsveen|40|50|dorp
    Zeilberg|35||dorp
    Bladel|25||dorp
    Hapert|25||dorp
    Casteren|35||dorp
    Hoogeloon|30||dorp
    Netersel|35||dorp
    Reusel|25||dorp
    Hooge Mierde|35||dorp
    Lage Mierde|35||dorp
    Hulsel|40||dorp
  `, [], 65);

  /* ==========================================================
     67. LIMBURG
  ========================================================== */

  registreerPlaatsenNL("Limburg", `
    Maastricht|10|11,15,16,50
    Venlo|15|11,16,50
    Roermond|15|11,16,50
    Heerlen|20|11
    Sittard|20|11,50
    Geleen|25|11
    Weert|20|11
    Kerkrade|20|11,50
    Landgraaf|25||dorp
    Brunssum|25||dorp
    Valkenburg=Valkenburg aan de Geul|15|11,15,50
    Vaals|20|50|dorp
    Gulpen|25|50|dorp
    Wijlre|35|50|dorp
    Epen|30|50|dorp
    Mechelen Limburg|30|50|dorp
    Slenaken|30|50|dorp
    Heijenrath|40|50|dorp
    Eys|35|50|dorp
    Nijswiller|40||dorp
    Wahlwiller|45||dorp
    Wittem|30|50|dorp
    Partij|45||dorp
    Reijmerstok|40||dorp
    Ingber|45||dorp
    Margraten|25|50|dorp
    Bemelen|35|50|dorp
    Cadier en Keer|30||dorp
    Sint Geertruid|35|50|dorp
    Mheer|35|50|dorp
    Noorbeek|30|50|dorp
    Banholt|40||dorp
    Eckelrade|40||dorp
    Eijsden|20|16,50|dorp
    Gronsveld|30||dorp
    Rijckholt|35|50|dorp
    Oost-Maarland|40|16|dorp
    Moerslag|55||dorp
    Libeek|55||dorp
    Terlinden|50||dorp
    Schin op Geul|25|50|dorp
    Oud-Valkenburg|35|50|dorp
    Sibbe|30|50|dorp
    IJzeren|45||dorp
    Berg en Terblijt|25|50|dorp
    Houthem|30|50|dorp
    Geulhem|35|50|dorp
    Broekhem|35||dorp
    Hulsberg|25||dorp
    Klimmen|25|50|dorp
    Ransdaal|35||dorp
    Schimmert|25||dorp
    Nuth|25||dorp
    Wijnandsrade|35|50|dorp
    Vaesrade|40||dorp
    Hunnecum|50||dorp
    Aalbeek|45||dorp
    Arensgenhout|50||dorp
    Oirsbeek|25||dorp
    Schinnen|25||dorp
    Puth|30||dorp
    Sweikhuizen|35|50|dorp
    Amstenrade|30||dorp
    Doenrade|35||dorp
    Merkelbeek|30||dorp
    Bingelrade|35||dorp
    Jabeek|35||dorp
    Schinveld|25||dorp
    Onderbanken|40||streek
    Hoensbroek|20||dorp
    Treebeek|30||dorp
    Amstenrade|30||dorp
    Ubach over Worms|35||dorp
    Waubach|30||dorp
    Rimburg|35|50|dorp
    Schaesberg|25||dorp
    Nieuwenhagen|25||dorp
    Eygelshoven|25||dorp
    Bocholtz|25||dorp
    Simpelveld|25|50|dorp
    Huls|40||dorp
    Ubachsberg|35||dorp
    Voerendaal|25|50|dorp
    Kunrade|30||dorp
    Retersbeek|45||dorp
    Benzenrade|40||dorp
    Welten|30||dorp
    Bunde|25||dorp
    Meerssen|20||dorp
    Rothem|30||dorp
    Ulestraten|30||dorp
    Geulle|25|16,50|dorp
    Moorveld|40||dorp
    Brommelen|45||dorp
    Itteren|35|16|dorp
    Borgharen|30|16|dorp
    Limmel|35||dorp
    Amby|30||dorp
    Oud-Caberg|35||dorp
    Wolder|35||dorp
    Sint Pieter|30|50|dorp
    Lanaken|25||dorp
    Elsloo|25|16,50|dorp
    Stein|20|16|dorp
    Urmond|25|16|dorp
    Berg aan de Maas|30|16|dorp
    Meers|35|16|dorp
    Maasband|45|16|dorp
    Obbicht|30|16|dorp
    Grevenbicht|25|16|dorp
    Papenhoven|40||dorp
    Born|20||dorp
    Buchten|25||dorp
    Holtum|30||dorp
    Limbricht|25|50|dorp
    Einighausen|30||dorp
    Guttecoven|30||dorp
    Munstergeleen|25||dorp
    Windraak|40||dorp
    Hillensberg|50||dorp
    Broeksittard|35||dorp
    Nieuwstadt|25|11
    Susteren|20|11
    Roosteren|25|16|dorp
    Dieteren|30||dorp
    Baakhoven|55||dorp
    Echt|20||dorp
    Pey|25||dorp
    Koningsbosch|30||dorp
    Maria Hoop|35||dorp
    Sint Joost|30||dorp
    Hingen|40||dorp
    Slek|40||dorp
    Berkelaar|45||dorp
    Aasterberg|45|16|dorp
    Ohé en Laak|30|16,50|dorp
    Stevensweert|25|16,50|dorp
    Maasbracht|20|16|dorp
    Brachterbeek|30||dorp
    Linne|25|16|dorp
    Montfort|25|11,50
    Posterholt|25||dorp
    Sint Odiliënberg|25|50|dorp
    Vlodrop|25|50|dorp
    Herkenbosch|25|50|dorp
    Melick|25||dorp
    Paarlo|45||dorp
    Lerop|45||dorp
    Herten|25||dorp
    Merum|30|16|dorp
    Ool|35|16|dorp
    Asenray|35||dorp
    Swalmen|20||dorp
    Asselt|35|16,50|dorp
    Boukoul|35||dorp
    Beesel|25|16|dorp
    Reuver|20|16|dorp
    Offenbeek|30||dorp
    Kessel|25|16,50|dorp
    Kessel-Eik|35|16|dorp
    Baarlo Limburg|20|16,50|dorp
    Maasbree|20||dorp
    Panningen|20||dorp
    Helden|20||dorp
    Beringe|25||dorp
    Grashoek|30||dorp
    Koningslust|30||dorp
    Egchel|30||dorp
    Meijel|20||dorp
    Roggel|20||dorp
    Neer|20|16|dorp
    Heibloem|30||dorp
    Heythuysen|20||dorp
    Baexem|25||dorp
    Grathem|25||dorp
    Kelpen-Oler|30||dorp
    Ell|25||dorp
    Hunsel|25||dorp
    Haler|35||dorp
    Ittervoort|25||dorp
    Neeritter|30||dorp
    Thorn|20|11,15,50
    Wessem|25|11,16,50
    Panheel|35||dorp
    Heel|20|50|dorp
    Beegden|25|16|dorp
    Horn|20||dorp
    Buggenum|25|16|dorp
    Nunhem|30||dorp
    Haelen|20||dorp
    Leveroy|25||dorp
    Nederweert|20||dorp
    Ospel|20|50|dorp
    Ospeldijk|30||dorp
    Nederweert-Eind|25||dorp
    Budschop|30||dorp
    Laar Limburg|30||dorp
    Stramproy|20||dorp
    Tungelroy|25||dorp
    Swartbroek|25||dorp
    Altweerterheide|35||dorp
    Boshoven|25||dorp
    Hushoven|35||dorp
    Blerick|20||dorp
    Tegelen|20||dorp
    Steyl|25|16,50|dorp
    Belfeld|20|16|dorp
    Hout-Blerick|25||dorp
    Boekend|30||dorp
    Velden|20|16|dorp
    Lomm|25|16|dorp
    Arcen|20|16,50|dorp
    Schandelo|35||dorp
    Grubbenvorst|20|16|dorp
    Lottum|20|16,50|dorp
    Broekhuizen Limburg|25|16|dorp
    Broekhuizenvorst|30|16|dorp
    Horst|20||dorp
    Meterik|25||dorp
    Hegelsom|25||dorp
    America Limburg|25||dorp
    Griendtsveen|30|50|dorp
    Evertsoord|35||dorp
    Sevenum|20|50|dorp
    Kronenberg|25||dorp
    Melderslo|25||dorp
    Tienray|25||dorp
    Swolgen|25||dorp
    Meerlo|25||dorp
    Blitterswijck|25|16|dorp
    Wanssum|20|16|dorp
    Geijsteren|25|16,50|dorp
    Venray|20||dorp
    Oostrum Limburg|25||dorp
    Leunen|25||dorp
    Veulen|35||dorp
    Heide Limburg|35||dorp
    Ysselsteyn|25||dorp
    Merselo|25||dorp
    Vredepeel|35||dorp
    Smakt|30||dorp
    Holthees|35||dorp
    Oirlo|25||dorp
    Castenray|25||dorp
    Oosterbos|50||buurtschap
    Bergen Limburg|25|16,50|dorp
    Nieuw Bergen|25||dorp
    Afferden Limburg|25|16|dorp
    Heijen|25|16|dorp
    Gennep|20|11,16,50
    Ottersum|25||dorp
    Ven-Zelderheide|35||dorp
    Milsbeek|25||dorp
    Plasmolen|25|50|dorp
    Mook|20|16,50|dorp
    Middelaar|25|16|dorp
    Molenhoek|25||dorp
    Well Limburg|25|16,50|dorp
    Wellerlooi|25|16|dorp
    Aijen|35|16|dorp
    Siebengewald|25||dorp
  `, [], 65);

  /* ==========================================================
     68. CORRECTIES PROVINCIE- EN LANDGRENZEN
  ========================================================== */

  const plaatsCorrectiesNL = [

    ["Appelscha","dorp","Friesland"],

    ["Rietmolen","dorp","Gelderland"],

    ["Scherpenzeel","dorp","Gelderland"],

    ["IJhorst","dorp","Overijssel"],

    ["Alem","dorp","Gelderland"],

    ["Holthees","dorp","Noord-Brabant"],

    ["Oldetrijne","dorp","Friesland"],

    ["Griendtsveen","dorp","Limburg"],

    ["Meerkerk","dorp","Utrecht"],

    ["Ameide","stad","Utrecht"],

    ["Tienhoven aan de Lek","dorp","Utrecht"]

  ];

  for (const [
    naam,
    type,
    provincie
  ] of plaatsCorrectiesNL) {

    const record = zoekEen(naam,type);

    if (record) {

      record.metadata.provincie = provincie;

    }

  }

  // Belgische en Duitse plaatsen mogen niet
  // als Nederlandse plaats geregistreerd blijven.

  for (const naam of [
    "Lanaken",
    "Hillensberg"
  ]) {

    const record = zoekEen(naam,"dorp");

    if (
      record &&
      record.metadata.land === "Nederland"
    ) {

      records.delete(record.id);

    }

  }

  /* ==========================================================
     69. BEKENDE NEDERLANDSE STEDEN
  ========================================================== */

  verwachtGeldig(11, `
    Amsterdam;Rotterdam;Den Haag;
    's-Gravenhage;Utrecht;Eindhoven;
    Tilburg;Groningen;Almere;Breda;
    Nijmegen;Apeldoorn;Arnhem;
    Haarlem;Enschede;Amersfoort;
    Zwolle;Leeuwarden;Maastricht;
    Leiden;Dordrecht;Delft;Gouda;
    Alkmaar;Deventer;Assen;
    Lelystad;Venlo;Roermond;
    Helmond;Oss;Roosendaal;
    Bergen op Zoom;Middelburg;
    Vlissingen;Goes;Terneuzen;
    Hoorn;Enkhuizen;Kampen;
    Zutphen;Tiel;Harderwijk;
    Purmerend;Schiedam;Vlaardingen
  `);

  verwachtOngeldig(11, `
    Parijs;Londen;Berlijn;
    Brussel;Antwerpen;Gent;
    New York;Tokio;Sydney;
    Gelderland;Veluwe;Texel;
    Noordzee;België
  `);

  verwachtPunten(11,"Amsterdam",10);
  verwachtPunten(11,"Rotterdam",10);
  verwachtPunten(11,"Utrecht",10);
  verwachtPunten(11,"Den Haag",10);

  maakRaket("Bronkhorst","stad",11);
  maakRaket("Bredevoort","stad",11);
  maakRaket("Wilsum","stad",11);

  /* ==========================================================
     70. BELGISCHE STEDEN EN PLAATSEN

     Stad en dorp worden afzonderlijk opgeslagen.
     Alleen als stad geregistreerde plaatsen
     krijgen automatisch vraag 12.
  ========================================================== */

  function registreerPlaatsenBE(
    provincie,
    tekst,
    standaardPunten = 65
  ) {

    for (const regel of regels(tekst)) {

      const [
        naamTekst,
        scoreTekst = "",
        vraagTekst = "",
        soort = "stad"
      ] = regel.split("|").map(item => item.trim());

      const namen = naamTekst
        .split("=")
        .map(item => item.trim())
        .filter(Boolean);

      const naam = namen.shift();

      if (!naam) continue;

      const record = voegRecordToe(
        naam,
        soort,
        namen,
        {
          land: "België",
          continent: "EU"
        }
      );

      record.metadata.provincie = provincie;

      const punten = scoreTekst
        ? normalePunten(scoreTekst)
        : standaardPunten;

      if (soort === "stad") {

        koppel(record,12,punten);

      }

      const extraVragen = vraagTekst
        .split(",")
        .map(Number)
        .filter(nummer =>
          nummer >= 1 &&
          nummer <= QUESTION_COUNT &&
          Number.isInteger(nummer)
        );

      koppelMeerdere(
        record,
        extraVragen,
        punten
      );

    }

  }

  /* ==========================================================
     71. BRUSSELS HOOFDSTEDELIJK GEWEST
  ========================================================== */

  registreerPlaatsenBE("Brussels Hoofdstedelijk Gewest", `
    Brussel=Brussels=Bruxelles|10|13,15,18,50
    Anderlecht|25||gemeente
    Oudergem=Auderghem|50||gemeente
    Sint-Agatha-Berchem=Berchem-Sainte-Agathe|65||gemeente
    Etterbeek|40||gemeente
    Evere|40||gemeente
    Vorst=Forest|45||gemeente
    Ganshoren|55||gemeente
    Elsene=Ixelles|35||gemeente
    Jette|40||gemeente
    Koekelberg|45|50|gemeente
    Sint-Jans-Molenbeek=Molenbeek-Saint-Jean=Molenbeek|25||gemeente
    Sint-Gillis=Saint-Gilles|40||gemeente
    Sint-Joost-ten-Node=Saint-Josse-ten-Noode|60||gemeente
    Schaarbeek=Schaerbeek|30||gemeente
    Ukkel=Uccle|35||gemeente
    Watermaal-Bosvoorde=Watermael-Boitsfort|60||gemeente
    Sint-Lambrechts-Woluwe=Woluwe-Saint-Lambert|60||gemeente
    Sint-Pieters-Woluwe=Woluwe-Saint-Pierre|60||gemeente
    Laken=Laeken|35|50|stadsdeel
    Haren Brussel|55||stadsdeel
    Neder-Over-Heembeek|60||stadsdeel
  `);

  /* ==========================================================
     72. PROVINCIE ANTWERPEN
  ========================================================== */

  registreerPlaatsenBE("Antwerpen", `
    Antwerpen=Antwerp=Anvers|10|15,16,18,50
    Mechelen=Malines|20|15,16,50
    Turnhout|25|50
    Lier|30|16,50
    Geel|30|
    Herentals|35|
    Hoogstraten|40|50
    Mortsel|35|
    Herentals|35|
    Westerlo|40||gemeente
    Mol|30||gemeente
    Dessel|40||gemeente
    Retie|45||gemeente
    Kasterlee|40|50|gemeente
    Lichtaart|40|50|dorp
    Tielen|50||dorp
    Oud-Turnhout|40||gemeente
    Ravels|40||gemeente
    Weelde|45||dorp
    Poppel|45||dorp
    Baarle-Hertog|35|50|gemeente
    Merksplas|40||gemeente
    Rijkevorsel|40||gemeente
    Beerse|40||gemeente
    Vosselaar|40||gemeente
    Lille België|45||gemeente
    Gierle|50||dorp
    Wechelderzande|55||dorp
    Poederlee|55||dorp
    Vorselaar|45||gemeente
    Grobbendonk|45||gemeente
    Bouwel|55||dorp
    Herenthout|45||gemeente
    Olen|35||gemeente
    Oevel|45||dorp
    Tongerlo Antwerpen|40|50|dorp
    Zoerle-Parwijs|60||dorp
    Heultje|55||dorp
    Herselt|40||gemeente
    Ramsel|45||dorp
    Blauberg|55||dorp
    Hulshout|45||gemeente
    Houtvenne|55||dorp
    Westmeerbeek|55||dorp
    Heist-op-den-Berg|30||gemeente
    Hallaar|50||dorp
    Itegem|45||dorp
    Wiekevorst|50||dorp
    Booischot|45||dorp
    Schriek|45||dorp
    Putte België|35||gemeente
    Beerzel|45||dorp
    Grasheide|55||dorp
    Peulis|60||dorp
    Berlaar|40||gemeente
    Gestel Antwerpen|55||dorp
    Koningshooikt|45||dorp
    Nijlen|35||gemeente
    Kessel Antwerpen|45||dorp
    Bevel|50||dorp
    Ranst|35||gemeente
    Broechem|45||dorp
    Emblem|50||dorp
    Oelegem|45||dorp
    Zandhoven|35||gemeente
    Massenhoven|50||dorp
    Pulderbos|50||dorp
    Pulle|50||dorp
    Viersel|55||dorp
    Zoersel|35||gemeente
    Halle Zoersel|50||dorp
    Sint-Antonius|45||dorp
    Malle|35||gemeente
    Oostmalle|40||dorp
    Westmalle|35|50|dorp
    Brecht|30||gemeente
    Sint-Job-in-'t-Goor|40||dorp
    Sint-Lenaarts|45||dorp
    Wuustwezel|35||gemeente
    Loenhout|40||dorp
    Gooreind|45||dorp
    Kalmthout|25|50|gemeente
    Heide Kalmthout|45||dorp
    Essen België|30||gemeente
    Wildert|45||dorp
    Horendonk|50||dorp
    Kapellen|30||gemeente
    Stabroek|35||gemeente
    Hoevenen|40||dorp
    Putte Stabroek|45||dorp
    Brasschaat|25||gemeente
    Schoten|25||gemeente
    Schilde|30||gemeente
    's-Gravenwezel|40||dorp
    Wijnegem|30||gemeente
    Wommelgem|30||gemeente
    Borsbeek|35||stadsdeel
    Deurne Antwerpen|25||stadsdeel
    Borgerhout|25||stadsdeel
    Berchem Antwerpen|25||stadsdeel
    Wilrijk|25||stadsdeel
    Hoboken|25|16|stadsdeel
    Merksem|25||stadsdeel
    Ekeren|30||stadsdeel
    Berendrecht|40|16|stadsdeel
    Zandvliet|40|16|stadsdeel
    Lillo|45|16,50|stadsdeel
    Hemiksem|30|16|gemeente
    Schelle|30|16|gemeente
    Niel|30|16|gemeente
    Boom|25|16,50|gemeente
    Rumst|30||gemeente
    Reet|35||dorp
    Terhagen|40||dorp
    Aartselaar|30||gemeente
    Kontich|25||gemeente
    Waarloos|40||dorp
    Hove|30||gemeente
    Boechout|30||gemeente
    Vremde|40||dorp
    Edegem|25||gemeente
    Lint|30||gemeente
    Duffel|30|16|gemeente
    Sint-Katelijne-Waver|30||gemeente
    Onze-Lieve-Vrouw-Waver|40||dorp
    Bonheiden|30||gemeente
    Rijmenam|40||dorp
    Muizen Mechelen|40||dorp
    Heffen|45||dorp
    Hombeek|40||dorp
    Leest|45||dorp
    Walem|45||dorp
    Battel|45||dorp
    Willebroek|25||gemeente
    Blaasveld|40||dorp
    Tisselt|40||dorp
    Heindonk|45||dorp
    Puurs-Sint-Amands|30||gemeente
    Puurs|30||dorp
    Breendonk|30|50|dorp
    Liezele|40||dorp
    Ruisbroek Antwerpen|40||dorp
    Sint-Amands|35|16,50|dorp
    Lippelo|45||dorp
    Oppuurs|45||dorp
    Bornem|30|16,50|gemeente
    Hingene|40|16|dorp
    Mariekerke|40|16|dorp
    Weert Bornem|45|16|dorp
    Wintam|45||dorp
    Eikevliet|55||dorp
    Balen|30||gemeente
    Olmen|35||dorp
    Meerhout|30||gemeente
    Laakdal|35||gemeente
    Eindhout|45||dorp
    Vorst Laakdal|45||dorp
    Veerle|40||dorp
    Varendonk|55||dorp
    Eindhout|45||dorp
    Punt|55||dorp
    Bel Geel|50||dorp
    Ten Aard|45||dorp
    Winkelomheide|50||dorp
    Zammel|50||dorp
    Stelen|50||dorp
  `);

  /* ==========================================================
     73. OOST-VLAANDEREN
  ========================================================== */

  registreerPlaatsenBE("Oost-Vlaanderen", `
    Gent=Ghent=Gand|10|15,16,18,50
    Aalst=Alost|20|16,50
    Sint-Niklaas|20|50
    Dendermonde=Termonde|25|16,50
    Lokeren|25|
    Oudenaarde=Audenarde|25|16,50
    Ronse=Renaix|30|50
    Geraardsbergen=Grammont|30|16,50
    Zottegem|30|
    Ninove|30|16
    Deinze|25|16,50
    Eeklo|25|
    Aalter|30||gemeente
    Maldegem|30||gemeente
    Assenede|35||gemeente
    Zelzate|30||gemeente
    Kaprijke|35||gemeente
    Lembeke|40||dorp
    Sint-Laureins|35||gemeente
    Watervliet|45||dorp
    Sint-Jan-in-Eremo|50||dorp
    Sint-Margriete|50||dorp
    Waterland-Oudeman|55||dorp
    Adegem|40||dorp
    Middelburg België|45|50|dorp
    Kleit|45||dorp
    Donk Maldegem|50||dorp
    Knesselare|35||dorp
    Ursel|40||dorp
    Bellem|40||dorp
    Lotenhulle|40||dorp
    Poeke|45|50|dorp
    Sint-Maria-Aalter|45||dorp
    Landegem|40||dorp
    Nevele|35||dorp
    Hansbeke|40||dorp
    Merendree|40||dorp
    Vosselare|50||dorp
    Poesele|50||dorp
    Meigem|50||dorp
    Vinkt|45||dorp
    Wontergem|50||dorp
    Grammene|50||dorp
    Gottem|50||dorp
    Machelen aan de Leie|40|16,50|dorp
    Petegem aan de Leie|35||dorp
    Astene|35|16|dorp
    Bachte-Maria-Leerne|45|16,50|dorp
    Sint-Martens-Leerne|45||dorp
    Zeveren|50||dorp
    Zulte|30||gemeente
    Olsene|40||dorp
    Machelen Zulte|40||dorp
    Nazareth|30||dorp
    Eke|35||dorp
    De Pinte|30||dorp
    Zevergem|40|16|dorp
    Sint-Martens-Latem|30|16,50|gemeente
    Deurle|35|16,50|dorp
    Drongen|30|16|dorp
    Mariakerke Gent|30||dorp
    Wondelgem|30||dorp
    Oostakker|30||dorp
    Sint-Amandsberg|30||dorp
    Gentbrugge|30|16|dorp
    Ledeberg|30||dorp
    Zwijnaarde|30||dorp
    Sint-Denijs-Westrem|35||dorp
    Afsnee|40|16|dorp
    Mendonk|50||dorp
    Desteldonk|45||dorp
    Sint-Kruis-Winkel|45||dorp
    Evergem|25||gemeente
    Ertvelde|30||dorp
    Sleidinge|30||dorp
    Wippelgem|45||dorp
    Doornzele|45||dorp
    Kluizen|40||dorp
    Rieme|40||dorp
    Belzele|45||dorp
    Waarschoot|30||dorp
    Zomergem|30||dorp
    Lovendegem|30||dorp
    Ronsele|45||dorp
    Oostwinkel|45||dorp
    Bassevelde|35||dorp
    Boekhoute|35||dorp
    Oosteeklo|35||dorp
    Burcht|30|16|dorp
    Zwijndrecht België|25|16|dorp
    Beveren-Waas=Beveren|25||dorp
    Kallo|30|16|dorp
    Doel|35|16,50|dorp
    Kieldrecht|35||dorp
    Verrebroek|35||dorp
    Vrasene|35||dorp
    Melsele|30||dorp
    Haasdonk|35||dorp
    Kruibeke|25|16|dorp
    Bazel|35|16,50|dorp
    Rupelmonde|35|16,50|dorp
    Temse|25|16|gemeente
    Tielrode|35|16|dorp
    Steendorp|35|16|dorp
    Elversele|40||dorp
    Sint-Gillis-Waas|25||gemeente
    De Klinge|35||dorp
    Meerdonk|40||dorp
    Sint-Pauwels|35||dorp
    Stekene|25||gemeente
    Kemzeke|35||dorp
    Klein-Sinaai|45||dorp
    Sinaai|30||dorp
    Nieuwkerken-Waas|30||dorp
    Belsele|30||dorp
    Waasmunster|25||gemeente
    Daknam|40||dorp
    Eksaarde|30||dorp
    Moerbeke-Waas=Moerbeke|30||dorp
    Wachtebeke|30||dorp
    Lochristi|25||gemeente
    Zaffelare|35||dorp
    Zeveneken|40||dorp
    Beervelde|35||dorp
    Destelbergen|25||gemeente
    Heusden Oost-Vlaanderen|30|16|dorp
    Melle|25|16|dorp
    Gontrode|35||dorp
    Merelbeke|25||dorp
    Bottelare|35||dorp
    Melsen|40|16|dorp
    Schelderode|35|16|dorp
    Munte|40||dorp
    Lemberge|40||dorp
    Oosterzele|30||gemeente
    Balegem|35||dorp
    Scheldewindeke|35||dorp
    Moortsele|40||dorp
    Landskouter|45||dorp
    Gijzenzele|45||dorp
    Wetteren|25|16|gemeente
    Massemen|35||dorp
    Westrem|40||dorp
    Serskamp|35||dorp
    Wichelen|30|16|gemeente
    Schellebelle|35|16|dorp
    Laarne|30|50|gemeente
    Kalken|30||dorp
    Berlare|30|50|gemeente
    Overmere|30|50|dorp
    Uitbergen|35|16|dorp
    Zele|25||gemeente
    Hamme|25|16|gemeente
    Moerzeke|35|16|dorp
    Kastel|40|16|dorp
    Baasrode|30|16|dorp
    Grembergen|30|16|dorp
    Appels|35|16|dorp
    Oudegem|35||dorp
    Mespelare|45||dorp
    Schoonaarde|35|16|dorp
    Sint-Gillis-bij-Dendermonde|35||dorp
    Lebbeke|25||gemeente
    Denderbelle|35|16|dorp
    Wieze|30||dorp
    Buggenhout|25||gemeente
    Opdorp|35||dorp
    Opstal|35||dorp
    Lede|25||gemeente
    Oordegem|30||dorp
    Impe|40||dorp
    Smetlede|40||dorp
    Wanzele|40||dorp
    Erpe-Mere|25||gemeente
    Erpe|30||dorp
    Mere|30||dorp
    Erondegem|40||dorp
    Ottergem|40||dorp
    Vlekkem|45||dorp
    Burst|35||dorp
    Bambrugge|40||dorp
    Aaigem|35||dorp
    Haaltert|25||gemeente
    Kerksken|35||dorp
    Heldergem|35||dorp
    Denderhoutem|30||dorp
    Erembodegem|25|16|dorp
    Nieuwerkerken Aalst|30||dorp
    Hofstade Aalst|30||dorp
    Gijzegem|35||dorp
    Herdersem|35||dorp
    Moorsel|30||dorp
    Baardegem|35||dorp
    Meldert Aalst|35||dorp
    Denderleeuw|25|16|gemeente
    Iddergem|35||dorp
    Welle|30||dorp
    Okegem|35|16|dorp
    Meerbeke|30||dorp
    Neigem|40||dorp
    Lieferinge|45||dorp
    Denderwindeke|30||dorp
    Pollare|40|16|dorp
    Outer|35||dorp
    Voorde|35||dorp
    Aspelare|35||dorp
    Nederhasselt|40||dorp
    Appelterre-Eichem|40|16|dorp
    Smeerebbe-Vloerzegem|50||dorp
    Ophasselt|35||dorp
    Schendelbeke|35|16|dorp
    Idegem|35|16|dorp
    Zandbergen|35|16|dorp
    Grimminge|40|16|dorp
    Waarbeke|45||dorp
    Nieuwenhove|45||dorp
    Onkerzele|35||dorp
    Overboelare|35|16|dorp
    Goeferdinge|40||dorp
    Zarlardinge|40||dorp
    Nederboelare|40|16|dorp
    Viane|35||dorp
    Moerbeke Geraardsbergen|35||dorp
    Galmaarden|35||dorp
    Brakel|25|50|gemeente
    Nederbrakel|30||dorp
    Opbrakel|35||dorp
    Elst België|35||dorp
    Michelbeke|35||dorp
    Sint-Maria-Oudenhove|35||dorp
    Zegelsem|40||dorp
    Everbeek|35||dorp
    Parike|40||dorp
    Lierde|30||gemeente
    Sint-Maria-Lierde|35||dorp
    Sint-Martens-Lierde|35||dorp
    Deftinge|35||dorp
    Hemelveerdegem|45||dorp
    Erwetegem|35||dorp
    Godveerdegem|40||dorp
    Grotenberge|35||dorp
    Strijpen|35||dorp
    Velzeke-Ruddershove|40|50|dorp
    Leeuwergem|35||dorp
    Elene|40||dorp
    Oombergen|40||dorp
    Sint-Goriks-Oudenhove|45||dorp
    Zwalm|30||gemeente
    Munkzwalm|35||dorp
    Nederzwalm|40||dorp
    Hermelgem|50||dorp
    Roborst|40||dorp
    Rozebeke|40||dorp
    Sint-Blasius-Boekel|50||dorp
    Sint-Denijs-Boekel|50||dorp
    Dikkele|45||dorp
    Beerlegem|45||dorp
    Meilegem|45||dorp
    Paulatem|45||dorp
    Hundelgem|45||dorp
    Horebeke|35|50|gemeente
    Sint-Maria-Horebeke|40||dorp
    Sint-Kornelis-Horebeke|45||dorp
    Maarkedal|30|50|gemeente
    Etikhove|35||dorp
    Maarke-Kerkem|40||dorp
    Nukerke|35||dorp
    Schorisse|35||dorp
    Melden|35|16|dorp
    Leupegem|35||dorp
    Edelare|40||dorp
    Volkegem|40||dorp
    Ename|30|16,50|dorp
    Nederename|35|16|dorp
    Mater|35||dorp
    Welden|40|16|dorp
    Heurne|40|16|dorp
    Eine|35|16|dorp
    Bevere|35||dorp
    Ooike|40||dorp
    Moregem|40||dorp
    Wortegem|35||dorp
    Petegem aan de Schelde|35|16|dorp
    Elsegem|40|16|dorp
    Kaster|40||dorp
    Anzegem|30||gemeente
    Kluisbergen|30|50|gemeente
    Berchem Kluisbergen|35|16|dorp
    Ruien|35|16|dorp
    Kwaremont|35|50|dorp
    Zulzeke|40||dorp
    Zulzeke|40||dorp
    Leupegem|35||dorp
    Kruisem|30||gemeente
    Kruishoutem|30||dorp
    Zingem|30|16|dorp
    Ouwegem|35||dorp
    Huise|35||dorp
    Nokere|35|50|dorp
    Wannegem-Lede|40||dorp
    Lozer|45||dorp
  `);

  /* ==========================================================
     74. WEST-VLAANDEREN
  ========================================================== */

  registreerPlaatsenBE("West-Vlaanderen", `
    Brugge=Bruges|10|15,50
    Oostende=Ostend=Ostende|10|15,17,24,50
    Kortrijk=Courtrai|20|16,50
    Roeselare=Roulers|20|
    Ieper=Ypres|20|15,50
    Veurne=Furnes|30|50
    Diksmuide=Dixmude|30|16,50
    Tielt|30|
    Waregem|25|
    Menen=Menin|30|16
    Wervik|35|16
    Izegem|30|
    Torhout|30|
    Poperinge|30|50
    Nieuwpoort=Nieuport|25|17,24,50
    Blankenberge=Blankenberghe|20|15,17,24,50
    Damme|30|50
    Gistel|35|
    Oudenburg|40|50
    Lo-Reninge|50|50
    Mesen=Messines|60|50
    Harelbeke|30|16
    Knokke-Heist|15|15,17,24,50|gemeente
    Knokke|15|17,24,50|dorp
    Heist aan Zee|25|17,24,50|dorp
    Duinbergen|35|17,24,50|dorp
    Ramskapelle Knokke-Heist|45||dorp
    Westkapelle België|35||dorp
    Zeebrugge|20|17,24,50|dorp
    Lissewege|35|50|dorp
    Dudzele|35||dorp
    Koolkerke|40||dorp
    Sint-Jozef Brugge|45||stadsdeel
    Sint-Kruis Brugge|30||dorp
    Assebroek|30||dorp
    Sint-Andries Brugge|30||dorp
    Sint-Michiels Brugge|30||dorp
    Sint-Pieters Brugge|35||dorp
    Varsenare|35||dorp
    Jabbeke|25||gemeente
    Snellegem|35||dorp
    Stalhille|40||dorp
    Zerkegem|40||dorp
    Zedelgem|25||gemeente
    Loppem|30|50|dorp
    Aartrijke|30||dorp
    Veldegem|30||dorp
    Oostkamp|25||gemeente
    Hertsberge|35||dorp
    Ruddervoorde|30||dorp
    Waardamme|35||dorp
    Beernem|25||gemeente
    Oedelem|30||dorp
    Sint-Joris Beernem|40||dorp
    Sijsele|30||dorp
    Moerkerke|35||dorp
    Hoeke|40||dorp
    Oostkerke Damme|40||dorp
    Lapscheure|40||dorp
    Vivenkapelle|45||dorp
    Sint-Rita|50||dorp
    Zuienkerke|30||gemeente
    Houtave|40||dorp
    Meetkerke|40||dorp
    Nieuwmunster|40||dorp
    De Haan|20|15,17,24,50|gemeente
    Wenduine|25|17,24,50|dorp
    Klemskerke|35||dorp
    Vlissegem|40||dorp
    Vosseslag|40|17,24,50|dorp
    Bredene|20|17,24,50|gemeente
    Sas-Slijkens|40||dorp
    Stene|30||dorp
    Zandvoorde Oostende|35||dorp
    Mariakerke Oostende|25|17,24,50|dorp
    Raversijde|30|17,24,50|dorp
    Middelkerke|20|17,24,50|gemeente
    Westende|25|17,24,50|dorp
    Lombardsijde|35|50|dorp
    Wilskerke|40||dorp
    Leffinge|35||dorp
    Slijpe|35||dorp
    Mannekensvere|45||dorp
    Schore België|45||dorp
    Sint-Pieters-Kapelle Middelkerke|50||dorp
    Ramskapelle Nieuwpoort|40||dorp
    Sint-Joris Nieuwpoort|40||dorp
    Oostduinkerke|20|17,24,50|dorp
    Koksijde|20|17,24,50|gemeente
    Sint-Idesbald|30|17,24,50|dorp
    Wulpen|40||dorp
    De Panne|15|17,24,50|gemeente
    Adinkerke|25||dorp
    Houtem Veurne|40||dorp
    Bulskamp|40||dorp
    Steenkerke|40||dorp
    Beauvoorde|35|50|dorp
    Wulveringem|40||dorp
    Vinkem|40||dorp
    Avekapelle|45||dorp
    Booitshoeke|45||dorp
    Eggewaartskapelle|50||dorp
    Zoutenaaie|65||dorp
    Alveringem|30||gemeente
    Hoogstade|40||dorp
    Gijverinkhove|45||dorp
    Izenberge|40||dorp
    Leisele|40||dorp
    Beveren aan de IJzer|40|16|dorp
    Stavele|35|16|dorp
    Oeren|55||dorp
    Sint-Rijkers|50||dorp
    Lo|40|50
    Reninge|40||dorp
    Noordschote|45||dorp
    Pollinkhove|45||dorp
    Fintele|55|16|dorp
    Pervijze|35||dorp
    Stuivekenskerke|45||dorp
    Tervaete|55|16|dorp
    Keiem|35||dorp
    Beerst|35||dorp
    Leke|35||dorp
    Vladslo|35|50|dorp
    Esen|35||dorp
    Woumen|35||dorp
    Klerken|35||dorp
    Houthulst|30||gemeente
    Jonkershove|40||dorp
    Merkem|35||dorp
    Koksijde|20|17,24,50|gemeente
    Kortemark|25||gemeente
    Handzame|30||dorp
    Werken|35||dorp
    Zarren|30||dorp
    Edewalle|45||dorp
    Koekelare|25||gemeente
    Bovekerke|35||dorp
    Zande|40||dorp
    Ichtegem|25||gemeente
    Eernegem|30||dorp
    Bekegem|40||dorp
    Moere|35||dorp
    Zevekote|35||dorp
    Snaaskerke|40||dorp
    Westkerke|35||dorp
    Ettelgem|35||dorp
    Roksem|40||dorp
    Gits|25||dorp
    Hooglede|25||gemeente
    Staden|25||gemeente
    Oostnieuwkerke|30||dorp
    Westrozebeke|30||dorp
    Passendale=Passchendaele|25|50|dorp
    Zonnebeke|25|50|gemeente
    Beselare|30||dorp
    Geluveld|35||dorp
    Zandvoorde Zonnebeke|35||dorp
    Langemark-Poelkapelle|25||gemeente
    Langemark|25|50|dorp
    Poelkapelle|30|50|dorp
    Bikschote|35||dorp
    Sint-Juliaan|35|50|dorp
    Boezinge|30|50|dorp
    Zuidschote|35||dorp
    Elverdinge|30||dorp
    Vlamertinge|30||dorp
    Brielen|35||dorp
    Dikkebus|30||dorp
    Voormezele|35||dorp
    Hollebeke|35|50|dorp
    Zillebeke|30|50|dorp
    Sint-Jan Ieper|35||dorp
    Kemmel|25|50|dorp
    Wijtschate|30|50|dorp
    Westouter|30|50|dorp
    Loker|35|50|dorp
    Dranouter|25|50|dorp
    Nieuwkerke|35||dorp
    Wulvergem|40||dorp
    De Klijte|40||dorp
    Heuvelland|25|50|gemeente
    Reningelst|30||dorp
    Proven|30||dorp
    Roesbrugge-Haringe|35|16|dorp
    Haringe|40||dorp
    Watou|25|50|dorp
    Krombeke|35||dorp
    Sint-Sixtus|40|50|dorp
    Vleteren|30|50|gemeente
    Westvleteren|25|50|dorp
    Oostvleteren|30||dorp
    Woesten|35||dorp
    Ploegsteert|35|50|dorp
    Le Bizet|40||dorp
    Komen=Comines|30|16
    Waasten=Warneton|35|16
    Houthem België|40||dorp
    Komen-Waasten=Comines-Warneton|35|
    Geluwe|30||dorp
    Kruiseke|40||dorp
    Lauwe|30|16|dorp
    Rekkem|30||dorp
    Wevelgem|25|16|gemeente
    Gullegem|25||dorp
    Moorsele|30||dorp
    Ledegem|25||gemeente
    Rollegem-Kapelle|35||dorp
    Sint-Eloois-Winkel|30||dorp
    Dadizele|30|50|dorp
    Moorslede|25||gemeente
    Beitem|35||dorp
    Rumbeke|25||dorp
    Oekene|35||dorp
    Beveren Roeselare|30||dorp
    Ardooie|25||gemeente
    Koolskamp|30||dorp
    Pittem|25||gemeente
    Egem|30||dorp
    Meulebeke|25||dorp
    Ingelmunster|25||gemeente
    Emelgem|30||dorp
    Kachtem|30||dorp
    Lendelede|25||gemeente
    Heule|25||dorp
    Bissegem|25|16|dorp
    Marke|25|16|dorp
    Aalbeke|30||dorp
    Rollegem|30||dorp
    Bellegem|30||dorp
    Kooigem|35||dorp
    Kuurne|25|16|gemeente
    Bavikhove|30|16|dorp
    Hulste|30||dorp
    Deerlijk|25||gemeente
    Sint-Lodewijk|35||dorp
    Vichte|30||dorp
    Ingooigem|30||dorp
    Tiegem|30|50|dorp
    Kaster|35||dorp
    Anzegem|25||gemeente
    Gijzelbrechtegem|40||dorp
    Zwevegem|25||gemeente
    Heestert|30||dorp
    Otegem|30||dorp
    Sint-Denijs|30||dorp
    Moen|30||dorp
    Bossuit|35|16|dorp
    Avelgem|25|16|gemeente
    Outrijve|35|16|dorp
    Kerkhove|35|16|dorp
    Waarmaarde|35|16|dorp
    Espierres=Spiere|35|16|dorp
    Helkijn=Helchin|35|16|dorp
    Spiere-Helkijn|35|16|gemeente
    Desselgem|25|16|dorp
    Beveren-Leie|25|16|dorp
    Sint-Eloois-Vijve|25|16|dorp
    Wielsbeke|25|16|gemeente
    Ooigem|25|16|dorp
    Sint-Baafs-Vijve|30|16|dorp
    Oostrozebeke|25||gemeente
    Dentergem|25||gemeente
    Wakken|30||dorp
    Markegem|35||dorp
    Oeselgem|35|16|dorp
    Ruiselede|25||dorp
    Doomkerke|35||dorp
    Kruiskerke|35||dorp
    Wingene|25||gemeente
    Zwevezele|25||dorp
    Schuiferskapelle|35||dorp
    Kanegem|30||dorp
    Aarsele|30||dorp
    Egem|30||dorp
    Sint-Henricus|40||dorp
  `);

  /* ==========================================================
     75. BELGISCH LIMBURG
  ========================================================== */

  registreerPlaatsenBE("Limburg", `
    Hasselt|10|50
    Genk|15|50
    Tongeren=Tongres|20|50
    Bilzen|25|
    Sint-Truiden=Saint-Trond|20|50
    Maaseik|25|16,50
    Lommel|20|50
    Bree|25|
    Peer|25|50
    Beringen|25|50
    Borgloon|30|50
    Hamont-Achel|35|
    Dilsen-Stokkem|35|16,50
    Halen|35|
    Herk-de-Stad|35|
    Houthalen-Helchteren|25||gemeente
    Heusden-Zolder|25||gemeente
    Zonhoven|25||gemeente
    Lummen|25||gemeente
    Diepenbeek|25||gemeente
    Alken|25||gemeente
    Wellen|30||gemeente
    Kortessem|30||dorp
    Hoeselt|30||dorp
    Riemst|25||gemeente
    Lanaken|25||gemeente
    Maasmechelen|20|16,50|gemeente
    As|30||gemeente
    Zutendaal|30|50|gemeente
    Oudsbergen|30||gemeente
    Opglabbeek|30||dorp
    Meeuwen|30||dorp
    Gruitrode|35||dorp
    Ellikom|40||dorp
    Wijshagen|40||dorp
    Neerglabbeek|40||dorp
    Louwel|45||dorp
    Nieuwe Kempen|45||wijk
    Niel-bij-As|35||dorp
    Zwartberg|30||stadsdeel
    Waterschei|25||stadsdeel
    Winterslag|25|50|stadsdeel
    Termien|35||stadsdeel
    Sledderlo|35||stadsdeel
    Gelieren|35||stadsdeel
    Bokrijk|20|15,50|domein
    Kiewit|25||dorp
    Kuringen|25||dorp
    Stokrooie|30||dorp
    Tuilt|35||dorp
    Stevoort|25||dorp
    Runkst|30||stadsdeel
    Sint-Lambrechts-Herk|30||dorp
    Wimmertingen|35||dorp
    Rapertingen|35||dorp
    Godsheide|30||dorp
    Spalbeek|35||dorp
    Terdonk|40||dorp
    Kermt|25||dorp
    Stokrooie|30||dorp
    Berbroek|35||dorp
    Schakkebroek|40||dorp
    Schulen|30||dorp
    Donk Herk-de-Stad|35||dorp
    Zelem|30||dorp
    Loksbergen|35||dorp
    Zelk|40||dorp
    Linkhout|30||dorp
    Meldert Lummen|35||dorp
    Genenbos|40||dorp
    Kermt|25||dorp
    Heusden België|25||dorp
    Zolder|25||dorp
    Viversel|35||dorp
    Boekt|35||dorp
    Bolderberg|30|50|dorp
    Eversel|35||dorp
    Berkenbos|35||dorp
    Zolder-Centrum|35||dorp
    Houthalen|25||dorp
    Helchteren|25||dorp
    Houthalen-Oost|30||dorp
    Meulenberg|35||wijk
    Helchteren|25||dorp
    Zelem|30||dorp
    Paal|25||dorp
    Koersel|25||dorp
    Beverlo|25||dorp
    Beringen-Mijn|25|50|dorp
    Stal|35||dorp
    Tervant|35||dorp
    Kwaadmechelen|25||dorp
    Oostham|25||dorp
    Ham Limburg|25||gemeente
    Leopoldsburg=Beverlo-Kamp|20|50|gemeente
    Heppen|25||dorp
    Eksel|25||dorp
    Hechtel|25||dorp
    Hechtel-Eksel|25||gemeente
    Wijchmaal|25||dorp
    Kleine-Brogel|25||dorp
    Grote-Brogel|25||dorp
    Linde Peer|35||dorp
    Erpekom|35||dorp
    Kaulille|25||dorp
    Bocholt|25||gemeente
    Reppel|30||dorp
    Lozen|30||dorp
    Achel|25|50|dorp
    Hamont|25|
    Sint-Huibrechts-Lille|30||dorp
    Neerpelt|25||dorp
    Overpelt|25||dorp
    Pelt|25||gemeente
    Boseind|35||dorp
    Grote Heide|35||dorp
    Herent Pelt|35||dorp
    Holheide|35||dorp
    Lindel|35||dorp
    Kerkhoven|30||dorp
    Kattenbos|30||dorp
    Werkplaatsen|40||wijk
    Stevensvennen|40||dorp
    Kolonie|40||wijk
    Barrier|40||dorp
    Lommel-Heide|35||dorp
    Meeswijk|30|16|dorp
    Leut|30|16|dorp
    Vucht|30|16|dorp
    Eisden|25|50|dorp
    Mechelen-aan-de-Maas|25|16|dorp
    Opgrimbie|30||dorp
    Boorsem|30|16|dorp
    Uikhoven|30|16|dorp
    Kotem|35|16|dorp
    Rekem|25|50|dorp
    Neerharen|30|16|dorp
    Smeermaas|30|16|dorp
    Gellik|30||dorp
    Veldwezelt|30||dorp
    Kesselt|35||dorp
    Vroenhoven|30||dorp
    Vlijtingen|30||dorp
    Lafelt|40||dorp
    Herderen|30||dorp
    Genoelselderen|35|50|dorp
    Membruggen|35||dorp
    Millen|30||dorp
    Val-Meer|35||dorp
    Zichen-Zussen-Bolder|35||dorp
    Kanne|25|50|dorp
    Eben-Emael|30|50|dorp
    Mopertingen|35||dorp
    Eigenbilzen|30||dorp
    Grote-Spouwen|30||dorp
    Kleine-Spouwen|35||dorp
    Rijkhoven|30|50|dorp
    Martenslinde|35||dorp
    Waltwilder|35||dorp
    Munsterbilzen|25||dorp
    Beverst|25||dorp
    Schoonbeek|30||dorp
    Hees België|35||dorp
    Rosmeer|35||dorp
    Hoelbeek|35||dorp
    Werm|35||dorp
    Romershoven|35||dorp
    Schalkhoven|35||dorp
    Sint-Huibrechts-Hern|35||dorp
    Alt-Hoeselt|35||dorp
    Guigoven|35||dorp
    Vliermaal|30||dorp
    Vliermaalroot|35||dorp
    Wintershoven|40||dorp
    Zammelen|40||dorp
    Kerniel|35||dorp
    Gors-Opleeuw|35|50|dorp
    Jesseren|35||dorp
    Piringen|35||dorp
    Riksingen|35||dorp
    Neerrepen|35||dorp
    Overrepen|35||dorp
    Henis|35||dorp
    Berg Tongeren|35||dorp
    Mal|35||dorp
    Sluizen|35||dorp
    Nerem|30||dorp
    Vreren|30||dorp
    Diets-Heur|40||dorp
    Rutten|30||dorp
    Lauw|30||dorp
    Koninksem|35||dorp
    Widooie|35||dorp
    Bommershoven|35||dorp
    Haren Borgloon|40||dorp
    Burcht Borgloon|40||dorp
    Kuttekoven|40||dorp
    Rullingen|40||dorp
    Broekom|35||dorp
    Voort België|35||dorp
    Gotem|40||dorp
    Hendrieken|40||dorp
    Hoepertingen|30||dorp
    Rijkel|35||dorp
    Helshoven|40||dorp
    Zepperen|30||dorp
    Ordingen|30||dorp
    Brustem|25||dorp
    Aalst Sint-Truiden|35||dorp
    Engelmanshoven|35||dorp
    Gelinden|30||dorp
    Groot-Gelmen|30||dorp
    Klein-Gelmen|35||dorp
    Mettekoven|35||dorp
    Heks=Hex|35|50|dorp
    Vechmaal|35||dorp
    Horpmaal|35||dorp
    Heers|25||gemeente
    Batsheers|35||dorp
    Opheers|35||dorp
    Mechelen-Bovelingen|30||dorp
    Rukkelingen-Loon|35||dorp
    Gutschoven|40||dorp
    Veulen België|40||dorp
    Boekhout|35||dorp
    Gingelom|25||gemeente
    Jeuk|30||dorp
    Montenaken|30||dorp
    Niel-bij-Sint-Truiden|35||dorp
    Borlo|30||dorp
    Buvingen|35||dorp
    Muizen Gingelom|40||dorp
    Mielen-boven-Aalst|35||dorp
    Vorsen|35||dorp
    Kortijs|40||dorp
    Velm|25||dorp
    Halmaal|35||dorp
    Kerkom-bij-Sint-Truiden|35||dorp
    Bevingen|35||dorp
    Wilderen|25||dorp
    Duras|30|50|dorp
    Gorsem|35||dorp
    Runkelen|35||dorp
    Metsteren|40||dorp
    Melveren|30||dorp
    Kortenbos|30||dorp
    Schurhoven|35||dorp
    Nieuwerkerken België|25||gemeente
    Binderveld|35||dorp
    Kozen|30||dorp
    Wijer|30||dorp
    Terkoest|35||dorp
    Sint-Joris Alken|35||dorp
    Ulbeek|35||dorp
    Berlingen|35||dorp
    Herten België|35||dorp
    Voeren=Fourons|25|50|gemeente
    Moelingen=Mouland|35|16|dorp
    's-Gravenvoeren=Fouron-le-Comte|35|50|dorp
    Sint-Martens-Voeren=Fouron-Saint-Martin|40|50|dorp
    Sint-Pieters-Voeren=Fouron-Saint-Pierre|40|50|dorp
    Teuven|35|50|dorp
    Remersdaal=Rémersdael|40|50|dorp
    Kinrooi|25||gemeente
    Molenbeersel|30||dorp
    Kessenich|30|16|dorp
    Geistingen|35|16|dorp
    Ophoven|30|16|dorp
    Neeroeteren|25||dorp
    Opoeteren|25||dorp
    Aldeneik|30|16,50|dorp
    Heppeneert|35|16,50|dorp
    Elen|30|16|dorp
    Rotem|30|16|dorp
    Stokkem|25|16,50
    Dilsen|25|16
    Lanklaar|30||dorp
    Waterloos|35||dorp
    Voorshoven|35||dorp
    Tongerlo Bree|30||dorp
    Opitter|25||dorp
    Beek Bree|30||dorp
    Gerdingen|30||dorp
    Vostert|35||wijk
  `);

  /* ==========================================================
     76. VLAAMS-BRABANT
  ========================================================== */

  registreerPlaatsenBE("Vlaams-Brabant", `
    Leuven=Louvain|10|15,50
    Halle België=Hal|20|50
    Vilvoorde=Vilvorde|20|
    Aarschot|25|16,50
    Diest|25|16,50
    Tienen=Tirlemont|25|
    Scherpenheuvel-Zichem|30|50
    Zoutleeuw=Léau|45|50
    Landen|30|
    Overijse|25||gemeente
    Tervuren|25|50|gemeente
    Hoeilaart|30||gemeente
    Huldenberg|30||gemeente
    Neerijse|35||dorp
    Loonbeek|40||dorp
    Sint-Agatha-Rode|40||dorp
    Ottenburg|35||dorp
    Duisburg België|35||dorp
    Vossem|35||dorp
    Moorsel Tervuren|40||dorp
    Sterrebeek|30||dorp
    Wezembeek-Oppem|35||gemeente
    Kraainem|30||gemeente
    Zaventem|20||gemeente
    Nossegem|35||dorp
    Sint-Stevens-Woluwe|35||dorp
    Machelen|25||gemeente
    Diegem|25||dorp
    Peutie|35||dorp
    Houtem Vilvoorde|35||dorp
    Grimbergen|20|50|gemeente
    Strombeek-Bever|25||dorp
    Beigem|35||dorp
    Humbeek|30||dorp
    Verbrande Brug|45||dorp
    Meise|25|50|gemeente
    Wolvertem|25||dorp
    Oppem|40||dorp
    Amelgem|45||dorp
    Wemmel|25||gemeente
    Merchtem|25||gemeente
    Brussegem|35||dorp
    Hamme Merchtem|40||dorp
    Peizegem|30||dorp
    Londerzeel|25||gemeente
    Malderen|30||dorp
    Steenhuffel|30||dorp
    Sint-Jozef Londerzeel|35||dorp
    Kapelle-op-den-Bos|25||gemeente
    Ramsdonk|35||dorp
    Nieuwenrode|35||dorp
    Zemst|25||gemeente
    Eppegem|30||dorp
    Weerde|30||dorp
    Hofstade Zemst|30|50|dorp
    Elewijt|30||dorp
    Berg Kampenhout|35||dorp
    Kampenhout|25||gemeente
    Nederokkerzeel|35||dorp
    Buken|40||dorp
    Boortmeerbeek|25||gemeente
    Hever|30||dorp
    Schiplaken|35||dorp
    Haacht|25||gemeente
    Tildonk|30||dorp
    Wespelaar|30||dorp
    Wakkerzeel|40||dorp
    Keerbergen|25||gemeente
    Tremelo|25||gemeente
    Baal|30||dorp
    Betekom|30||dorp
    Begijnendijk|25||gemeente
    Rotselaar|25||gemeente
    Werchter|20|50|dorp
    Wezemaal|30||dorp
    Gelrode|30||dorp
    Rillaar|30||dorp
    Langdorp|30||dorp
    Wolfsdonk|35||dorp
    Gijmel|40||dorp
    Tielt-Winge|25||gemeente
    Tielt Vlaams-Brabant|30||dorp
    Sint-Joris-Winge|30||dorp
    Houwaart|35||dorp
    Meensel-Kiezegem|35||dorp
    Bekkevoort|25||gemeente
    Assent|30||dorp
    Molenbeek-Wersbeek|35||dorp
    Kaggevinne|30||dorp
    Schaffen|30||dorp
    Webbekom|35||dorp
    Deurne Diest|35||dorp
    Molenstede|30||dorp
    Zichem|25|16,50
    Scherpenheuvel|25|50
    Averbode|25|50|dorp
    Testelt|30|16|dorp
    Messelbroek|35||dorp
    Keiberg|35||dorp
    Okselaar|40||dorp
    Zichem|25|16,50
    Kortenaken|25||gemeente
    Waanrode|30||dorp
    Hoeleden|30||dorp
    Kersbeek-Miskom|35||dorp
    Ransberg|35||dorp
    Linter|25||gemeente
    Neerlinter|30||dorp
    Drieslinter|30||dorp
    Orsmaal|30||dorp
    Gussenhoven|35||dorp
    Melkwezer|35||dorp
    Wommersom|30||dorp
    Overhespen|35||dorp
    Neerhespen|35||dorp
    Oplinter|30||dorp
    Bost|35||dorp
    Goetsenhoven|35||dorp
    Hakendover|30||dorp
    Kumtich|30||dorp
    Oorbeek|35||dorp
    Sint-Margriete-Houtem|35||dorp
    Vissenaken|30||dorp
    Grimde|35||dorp
    Bunsbeek|30||dorp
    Glabbeek|25||gemeente
    Attenrode|35||dorp
    Kapellen Glabbeek|35||dorp
    Wever|40||dorp
    Zuurbemde|40||dorp
    Hoeleden|30||dorp
    Budingen|30||dorp
    Halle-Booienhoven|35||dorp
    Dormaal|35||dorp
    Helen-Bos|35||dorp
    Neerlanden|35||dorp
    Attenhoven|30||dorp
    Rumsdorp|40||dorp
    Walsbets|40||dorp
    Waasmont|35||dorp
    Wezeren|40||dorp
    Wange|35||dorp
    Laar Landen|35||dorp
    Neerwinden|30||dorp
    Overwinden|35||dorp
    Rukkelingen-Loon|35||dorp
    Eliksem|35||dorp
    Ezemaal|35||dorp
    Neerheylissem|35||dorp
    Hoegaarden|25|50|gemeente
    Outgaarden|35||dorp
    Meldert Hoegaarden|35||dorp
    Hauthem|40||dorp
    Rommersom|40||dorp
    Boutersem|25||gemeente
    Vertrijk|30||dorp
    Roosbeek|30||dorp
    Neervelp|35||dorp
    Willebringen|35||dorp
    Kerkom Boutersem|35||dorp
    Bierbeek|25||gemeente
    Korbeek-Lo|30||dorp
    Lovenjoel|30||dorp
    Opvelp|35||dorp
    Haasrode|25||dorp
    Blanden|30||dorp
    Oud-Heverlee|25|50|gemeente
    Sint-Joris-Weert|30||dorp
    Vaalbeek|35||dorp
    Heverlee|20|50|dorp
    Kessel-Lo|20||dorp
    Wilsele|25||dorp
    Wijgmaal|25||dorp
    Wijgmaalbroek|40||buurtschap
    Herent|25||gemeente
    Winksele|30||dorp
    Veltem-Beisem|30||dorp
    Bovenberg|45||buurtschap
    Kortenberg|25||gemeente
    Erps-Kwerps|30||dorp
    Everberg|30||dorp
    Meerbeek|30||dorp
    Leefdaal|30||dorp
    Bertem|25||gemeente
    Korbeek-Dijle|35||dorp
    Neerijse|35||dorp
    Sint-Pieters-Leeuw|25||gemeente
    Ruisbroek Vlaams-Brabant|30||dorp
    Negenmanneke|35||dorp
    Zuun|35||dorp
    Vlezenbeek|30||dorp
    Oudenaken|35||dorp
    Sint-Laureins-Berchem|40||dorp
    Pepingen|25||gemeente
    Beert|35||dorp
    Bellingen|30||dorp
    Bogaarden|35||dorp
    Elingen|35||dorp
    Heikruis|35||dorp
    Lembeek|25||dorp
    Buizingen|25||dorp
    Lot|25||dorp
    Beersel|25|50|gemeente
    Alsemberg|25||dorp
    Dworp|30||dorp
    Huizingen|25|50|dorp
    Linkebeek|25||gemeente
    Drogenbos|25||gemeente
    Sint-Genesius-Rode=Rhode-Saint-Genèse|25||gemeente
    Sint-Martens-Bodegem|35||dorp
    Dilbeek|25||gemeente
    Groot-Bijgaarden|25|50|dorp
    Itterbeek|30||dorp
    Schepdaal|30||dorp
    Sint-Ulriks-Kapelle|35||dorp
    Ternat|25||gemeente
    Sint-Katherina-Lombeek|35||dorp
    Wambeek|30||dorp
    Liedekerke|25||gemeente
    Denderleeuw|25||gemeente
    Roosdaal|25||gemeente
    Pamel|30||dorp
    Onze-Lieve-Vrouw-Lombeek|35||dorp
    Strijtem|35||dorp
    Borchtlombeek|35||dorp
    Gooik|25||dorp
    Kester|30||dorp
    Leerbeek|30||dorp
    Oetingen|30||dorp
    Lennik|25||gemeente
    Sint-Kwintens-Lennik|30||dorp
    Sint-Martens-Lennik|30||dorp
    Gaasbeek|25|50|dorp
    Eizeringen|35||dorp
    Vollezele|30||dorp
    Tollembeek|30||dorp
    Galmaarden|30||dorp
    Herne|25||dorp
    Herfelingen|30||dorp
    Sint-Pieters-Kapelle Herne|35||dorp
    Bever België|30||gemeente
    Asse|25||gemeente
    Bekkerzeel|35||dorp
    Kobbegem|35||dorp
    Mollem|30||dorp
    Relegem|35||dorp
    Zellik|25||dorp
    Affligem|25|50|gemeente
    Hekelgem|30||dorp
    Teralfene|30||dorp
    Essene|30||dorp
    Opwijk|25||gemeente
    Mazenzele|35||dorp
    Nijverseel|35||dorp
    Droeshout|35||dorp
  `);

  /* ==========================================================
     77. WAALS-BRABANT
  ========================================================== */

  registreerPlaatsenBE("Waals-Brabant", `
    Waver=Wavre|20|16,50
    Nijvel=Nivelles|25|50
    Geldenaken=Jodoigne|35|
    Genappe|35|
    Tubeke=Tubize|30|
    Ottignies-Louvain-la-Neuve|25|50
    Ottignies|30|16
    Louvain-la-Neuve=Nieuw Leuven|25|50
    Waterloo|20|15,50|gemeente
    Eigenbrakel=Braine-l'Alleud|25||gemeente
    Kasteelbrakel=Braine-le-Château|35|50|gemeente
    Rebecq|35||gemeente
    Ittre|35||gemeente
    Virginal-Samme|45||dorp
    Haut-Ittre|45||dorp
    Clabecq|40||dorp
    Oisquercq|45||dorp
    Saintes België|40||dorp
    Quenast|40||dorp
    Bierghes|45||dorp
    Wisbecq|50||dorp
    Wauthier-Braine|40||dorp
    Ophain-Bois-Seigneur-Isaac|45||dorp
    Lillois-Witterzée|45||dorp
    Baulers|40||dorp
    Thines|45||dorp
    Monstreux|45||dorp
    Bornival|50||dorp
    Arquennes|40||dorp
    Houtain-le-Val|45||dorp
    Baisy-Thy|40|50|dorp
    Bousval|40||dorp
    Ways|45||dorp
    Loupoigne|45||dorp
    Vieux-Genappe|45||dorp
    Glabais|45||dorp
    Villers-la-Ville|30|50|gemeente
    Marbais|35||dorp
    Mellery|40||dorp
    Sart-Dames-Avelines|40||dorp
    Tilly|40||dorp
    Court-Saint-Étienne|30||gemeente
    Tangissart|45||dorp
    Sart-Messire-Guillaume|45||dorp
    Céroux-Mousty|40||dorp
    Limelette|35||dorp
    Rixensart|25||gemeente
    Genval|25|50|dorp
    Rosières|35||dorp
    La Hulpe=Terhulpen|25|50|gemeente
    Lasne|30||gemeente
    Ohain|35||dorp
    Maransart|40||dorp
    Plancenoit|35|50|dorp
    Couture-Saint-Germain|45||dorp
    Chapelle-Saint-Lambert|45||dorp
    Chapelle-lez-Herlaimont|35||gemeente
    Limal|35||dorp
    Bierges|35||dorp
    Basse-Wavre|35||dorp
    Dion-Valmont|40||dorp
    Chaumont-Gistoux|30||gemeente
    Bonlez|40||dorp
    Corroy-le-Grand|40||dorp
    Longueville|40||dorp
    Grez-Doiceau|30||gemeente
    Archennes|35||dorp
    Biez|40||dorp
    Bossut-Gottechain|40||dorp
    Nethen|35||dorp
    Hamme-Mille|35||dorp
    Beauvechain=Bevekom|30||gemeente
    Tourinnes-la-Grosse|40||dorp
    L'Écluse|45||dorp
    Nodebais|40||dorp
    Piétrebais|40||dorp
    Incourt|35||gemeente
    Opprebais|40||dorp
    Roux-Miroir|45||dorp
    Glimes|40||dorp
    Saint-Jean-Geest|45||dorp
    Saint-Remy-Geest|45||dorp
    Mélin|40|50|dorp
    Jodoigne-Souveraine|40||dorp
    Jauchelette|45||dorp
    Piétrain|40||dorp
    Lathuy|45||dorp
    Dongelberg|45||dorp
    Zétrud-Lumay|45||dorp
    Hélécine|35||gemeente
    Opheylissem|40||dorp
    Neerheylissem|40||dorp
    Linsmeau|45||dorp
    Orp-Jauche|35||gemeente
    Orp-le-Grand|40||dorp
    Jauche|35||dorp
    Noduwez|40||dorp
    Marilles|45||dorp
    Énines|45||dorp
    Folx-les-Caves|45|50|dorp
    Jandrain-Jandrenouille|45||dorp
    Ramillies|35||gemeente
    Autre-Église|40||dorp
    Gérompont|40||dorp
    Geest-Gérompont-Petit-Rosière|50||dorp
    Grand-Rosière-Hottomont|45||dorp
    Huppaye|40||dorp
    Mont-Saint-André|45||dorp
    Bomal Ramillies|45||dorp
    Perwez=Perwijs|30||gemeente
    Thorembais-Saint-Trond|40||dorp
    Thorembais-les-Béguines|45||dorp
    Orbais|40||dorp
    Malèves-Sainte-Marie-Wastines|45||dorp
    Walhain|30||gemeente
    Tourinnes-Saint-Lambert|40||dorp
    Nil-Saint-Vincent-Saint-Martin|40||dorp
    Mont-Saint-Guibert|30||gemeente
    Hévillers|40||dorp
    Corbais|35||dorp
    Chastre|30||gemeente
    Blanmont|35||dorp
    Cortil-Noirmont|40||dorp
    Gentinnes|40||dorp
    Saint-Géry|40||dorp
    Walhain-Saint-Paul|35||dorp
  `);

  /* ==========================================================
     78. HENEGOUWEN
  ========================================================== */

  registreerPlaatsenBE("Henegouwen", `
    Bergen België=Mons|15|15,50
    Charleroi|15|16
    Doornik=Tournai|20|16,50
    La Louvière=La Louviere|20|
    Moeskroen=Mouscron|25|
    Aat=Ath|30|50
    Zinnik=Soignies|30|50
    Edingen=Enghien|30|50
    Binche|30|50
    Châtelet|30|16
    Fleurus|35|
    Fontaine-l'Évêque|35|
    Thuin|35|16,50
    Chimay|30|50
    Beaumont België|35|50
    Braine-le-Comte='s-Gravenbrakel|30|
    Lessines=Lessen|35|16
    Leuze-en-Hainaut|35|
    Péruwelz=Peruwelz|35|
    Saint-Ghislain|35|
    Le Rœulx=Le Roeulx|40|50
    Antoing|40|16
    Komen-Waasten=Comines-Warneton|35|
    Komen=Comines|30|16
    Waasten=Warneton|35|16
    Ploegsteert|35|50|dorp
    Ellezelles=Elzele|40|50|gemeente
    Flobecq=Vloesberg|40||gemeente
    Frasnes-lez-Anvaing|40||gemeente
    Mont-de-l'Enclus=Kluisberg|40|50|gemeente
    Celles Henegouwen|40||gemeente
    Pecq|35|16|gemeente
    Estaimpuis|35||gemeente
    Leers-Nord|45||dorp
    Néchin|40||dorp
    Bailleul België|45||dorp
    Saint-Léger Estaimpuis|45||dorp
    Évregnies|45||dorp
    Dottignies=Dottenijs|35||dorp
    Herseaux=Herzeeuw|35||dorp
    Luingne=Lowingen|40||dorp
    Templeuve|35||dorp
    Blandain|40||dorp
    Hertain|45||dorp
    Lamain|45||dorp
    Froyennes|35|16|dorp
    Marquain|40||dorp
    Ramegnies-Chin|45||dorp
    Esquelmes|45|16|dorp
    Ramegnies|45||dorp
    Warcoing|40|16|dorp
    Hérinnes|40|16|dorp
    Obigies|45|16|dorp
    Mont-Saint-Aubert|40|50|dorp
    Mourcourt|45||dorp
    Kain|35||dorp
    Warchin|40||dorp
    Rumillies|40||dorp
    Gaurain-Ramecroix|40||dorp
    Havinnes|40||dorp
    Beclers|45||dorp
    Thimougies|45||dorp
    Quartes|50||dorp
    Melles|45||dorp
    Maulde|45||dorp
    Barry|40||dorp
    Vezon|40||dorp
    Vaulx|40|16|dorp
    Chercq|45|16|dorp
    Saint-Maur|45||dorp
    Willemeau|45||dorp
    Ere|45||dorp
    Froidmont|40||dorp
    Orcq|45||dorp
    Rumes|35||gemeente
    La Glanerie|40||dorp
    Taintignies|40||dorp
    Brunehaut|35||gemeente
    Bléharies|40|16|dorp
    Hollain|40|16|dorp
    Lesdain|40||dorp
    Wez-Velvain|40||dorp
    Guignies|40||dorp
    Jollain-Merlin|45||dorp
    Howardries|50||dorp
    Rongy|40||dorp
    Laplaigne|40|16|dorp
    Péronnes-lez-Antoing|40|16|dorp
    Fontenoy|35|50|dorp
    Maubray|40||dorp
    Bruyelle|40|16|dorp
    Calonne|45|16|dorp
    Callenelle|40||dorp
    Wiers|35||dorp
    Roucourt|40||dorp
    Bon-Secours|35|50|dorp
    Baugnies|40||dorp
    Braffe|45||dorp
    Brasménil|45||dorp
    Bury|40||dorp
    Wasmes-Audemez-Briffœil|50||dorp
    Quevaucamps|35||dorp
    Beloeil=Belœil|30|50|gemeente
    Basècles|35||dorp
    Ramegnies|45||dorp
    Thumaide|45||dorp
    Wadelincourt|45||dorp
    Ellignies-Sainte-Anne|45||dorp
    Aubechies|40|50|dorp
    Stambruges|35|50|dorp
    Grandglise|40||dorp
    Blaton|35||dorp
    Bernissart|30|50|gemeente
    Harchies|35|50|dorp
    Ville-Pommerœul|40||dorp
    Pommerœul|40||dorp
    Hautrage|35||dorp
    Tertre|35||dorp
    Baudour|35||dorp
    Sirault|35||dorp
    Neufmaison|40||dorp
    Villerot|40||dorp
    Hornu|30|50|dorp
    Boussu|30||gemeente
    Dour|30|50|gemeente
    Élouges|35||dorp
    Wihéries|40||dorp
    Petit-Dour|40||dorp
    Hensies|35||gemeente
    Montrœul-sur-Haine|40|16|dorp
    Thulin|35||dorp
    Hainin|40||dorp
    Quiévrain|35||gemeente
    Baisieux België|40||dorp
    Audregnies|40||dorp
    Quiévrain|35||gemeente
    Angre|40||dorp
    Angreau|45||dorp
    Fayt-le-Franc|40||dorp
    Marchipont|45||dorp
    Montignies-sur-Roc|45||dorp
    Onnezies|45||dorp
    Roisin|40|50|dorp
    Honnelles|35||gemeente
    Quaregnon|30||gemeente
    Wasmuel|35||dorp
    Frameries|30||gemeente
    La Bouverie|35||dorp
    Eugies|35||dorp
    Sars-la-Bruyère|40||dorp
    Noirchain|40||dorp
    Quévy|35||gemeente
    Asquillies|45||dorp
    Aulnois|40||dorp
    Blaregnies|40||dorp
    Bougnies|45||dorp
    Genly|40||dorp
    Givry|40||dorp
    Goegnies-Chaussée|45||dorp
    Havay|45||dorp
    Quévy-le-Grand|40||dorp
    Quévy-le-Petit|45||dorp
    Jemappes|25||dorp
    Flénu|30||dorp
    Cuesmes|30||dorp
    Hyon|30||dorp
    Nimy|30||dorp
    Maisières|35||dorp
    Obourg|35||dorp
    Saint-Denis Mons|40||dorp
    Saint-Symphorien|35||dorp
    Spiennes|35|50|dorp
    Harmignies|35||dorp
    Harveng|40||dorp
    Mesvin|35||dorp
    Ciply|35||dorp
    Ghlin|30||dorp
    Havré|30|50|dorp
    Villers-Saint-Ghislain|40||dorp
    Gottignies|40||dorp
    Thieusies|40||dorp
    Ville-sur-Haine|40|16|dorp
    Thieu|35|50|dorp
    Strépy-Bracquegnies|35|50|dorp
    Houdeng-Goegnies|35||dorp
    Houdeng-Aimeries|35||dorp
    Haine-Saint-Pierre|35||dorp
    Haine-Saint-Paul|35||dorp
    Saint-Vaast|35||dorp
    Trivières|35||dorp
    Maurage|35||dorp
    Boussoit|40||dorp
    Besonrieux|40||dorp
    Manage|30||gemeente
    Fayt-lez-Manage|35||dorp
    La Hestre|35||dorp
    Bellecourt|40||dorp
    Bois-d'Haine|35||dorp
    Seneffe|30|50|gemeente
    Arquennes|35||dorp
    Familleureux|35||dorp
    Feluy|35|50|dorp
    Petit-Rœulx-lez-Nivelles|45||dorp
    Écaussinnes|30|50|gemeente
    Écaussinnes-d'Enghien|35||dorp
    Écaussinnes-Lalaing|35||dorp
    Marche-lez-Écaussinnes|40||dorp
    Hennuyères|35||dorp
    Henripont|40||dorp
    Ronquières|30|50|dorp
    Steenkerque=Steenkerke|40|50|dorp
    Petit-Rœulx-lez-Braine|45||dorp
    Naast|35||dorp
    Neufvilles|35||dorp
    Horrues|35||dorp
    Chaussée-Notre-Dame-Louvignies|45||dorp
    Casteau|35||dorp
    Cambron-Saint-Vincent|40||dorp
    Lens België|35||gemeente
    Bauffe|40||dorp
    Lombise|40||dorp
    Montignies-lez-Lens|40||dorp
    Jurbise=Jurbeke|30||gemeente
    Erbaut|40||dorp
    Erbisœul|40||dorp
    Herchies|35||dorp
    Masnuy-Saint-Jean|40||dorp
    Masnuy-Saint-Pierre|40||dorp
    Brugelette|35|50|gemeente
    Attre|40|50|dorp
    Cambron-Casteau|30|15,50|dorp
    Gages|45||dorp
    Mévergnies-lez-Lens|45||dorp
    Arbre Henegouwen|40||dorp
    Ghislenghien|35||dorp
    Meslin-l'Évêque|40||dorp
    Isières|40||dorp
    Lanquesaint|45||dorp
    Rebaix|40||dorp
    Bouvignies|40||dorp
    Ostiches|40||dorp
    Houtaing|40||dorp
    Mainvault|40||dorp
    Villers-Notre-Dame|45||dorp
    Villers-Saint-Amand|45||dorp
    Moulbaix|40||dorp
    Ligne|35||dorp
    Ormeignies|40||dorp
    Blicquy|40||dorp
    Chapelle-à-Wattines|45||dorp
    Grandmetz|45||dorp
    Pipaix|40||dorp
    Thieulain|40||dorp
    Gallaix|45||dorp
    Willaupuis|45||dorp
    Tourpes|40||dorp
    Chapelle-à-Oie|45||dorp
    Frasnes-lez-Buissenal|35||dorp
    Anvaing|35|50|dorp
    Arc-Wattripont|40||dorp
    Cordes|45||dorp
    Ellignies-lez-Frasnes|45||dorp
    Hacquegnies|45||dorp
    Herquegies|45||dorp
    Montroeul-au-Bois|45||dorp
    Moustier|40||dorp
    Oeudeghien|45||dorp
    Saint-Sauveur|40||dorp
    Buissenal|40||dorp
    Dergneau|40||dorp
    Wattripont|40||dorp
    Amougies|35|50|dorp
    Orroir|40||dorp
    Russeignies|40||dorp
    Anserœul|45||dorp
    Escanaffles|40|16|dorp
    Pottes|40|16|dorp
    Molenbaix|45||dorp
    Velaines|40||dorp
    Popuelles|45||dorp
    Boussu-lez-Walcourt|35|50|dorp
    Froidchapelle|35|50|gemeente
    Fourbechies|45||dorp
    Vergnies|40||dorp
    Erpion|40||dorp
    Cerfontaine|35|50|gemeente
    Silenrieux|40||dorp
    Soumoy|45||dorp
    Senzeille|40||dorp
    Villers-deux-Églises|45||dorp
    Daussois|45||dorp
    Sivry-Rance|35||gemeente
    Sivry|35||dorp
    Rance|35||dorp
    Grandrieu|40||dorp
    Montbliart|45||dorp
    Sautin|40||dorp
    Momignies|35||gemeente
    Macon|40||dorp
    Macquenoise|40||dorp
    Beauwelz|45||dorp
    Seloignes|45||dorp
    Forge-Philippe|45||dorp
    Monceau-Imbrechies|50||dorp
    Virelles|35|50|dorp
    Forges Chimay|40||dorp
    Bourlers|40||dorp
    Baileux|35||dorp
    Boutonville|45||dorp
    Lompret|40|50|dorp
    Vaulx Chimay|45||dorp
    Villers-la-Tour|40||dorp
    Saint-Remy Chimay|40||dorp
    Rièzes|40||dorp
    L'Escaillère|45||dorp
    Salles|40||dorp
    Robechies|45||dorp
    Bailièvre|45||dorp
    Forges Chimay|40||dorp
    Barbençon|40|50|dorp
    Leugnies|45||dorp
    Leval-Chaudeville|45||dorp
    Renlies|45||dorp
    Solre-Saint-Géry|45||dorp
    Strée Beaumont|40||dorp
    Thirimont|45||dorp
    Merbes-le-Château|35|16|gemeente
    Merbes-Sainte-Marie|40||dorp
    Labuissière|40|16|dorp
    Fontaine-Valmont|40|16|dorp
    Erquelinnes|30|16|gemeente
    Grand-Reng|35||dorp
    Hantes-Wihéries|40||dorp
    Montignies-Saint-Christophe|40||dorp
    Solre-sur-Sambre|35|16|dorp
    Bersillies-l'Abbaye|45||dorp
    Lobbes|30|16,50|gemeente
    Bienne-lez-Happart|40||dorp
    Mont-Sainte-Geneviève|40||dorp
    Sars-la-Buissière|40||dorp
    Leers-et-Fosteau|40||dorp
    Ragnies|40|50|dorp
    Thuillies|35||dorp
    Biesme-sous-Thuin|40||dorp
    Gozée|35||dorp
    Donstiennes|40||dorp
    Biercée|40||dorp
    Ham-sur-Heure-Nalinnes|30||gemeente
    Ham-sur-Heure|30|50|dorp
    Nalinnes|30||dorp
    Cour-sur-Heure|40||dorp
    Jamioulx|35||dorp
    Marbaix-la-Tour|40||dorp
    Montigny-le-Tilleul|30||gemeente
    Landelies|35|16|dorp
    Gilly|25||stadsdeel
    Gosselies|25||stadsdeel
    Jumet|25||stadsdeel
    Marchienne-au-Pont|25|16|stadsdeel
    Monceau-sur-Sambre|25|16|stadsdeel
    Montignies-sur-Sambre|25|16|stadsdeel
    Couillet|25|16|stadsdeel
    Marcinelle|25|50|stadsdeel
    Dampremy|30||stadsdeel
    Lodelinsart|30||stadsdeel
    Roux|30||stadsdeel
    Ransart|30||stadsdeel
    Goutroux|35||stadsdeel
    Mont-sur-Marchienne|30||stadsdeel
    Bouffioulx|30||dorp
    Châtelineau|30|16|dorp
    Aiseau-Presles|30||gemeente
    Aiseau|30|16|dorp
    Presles|35||dorp
    Roselies|35|16|dorp
    Pont-de-Loup|35|16|dorp
    Farciennes|30|16|gemeente
    Pironchamps|35||dorp
    Lambusart|30||dorp
    Wangenies|35||dorp
    Heppignies|35||dorp
    Ransart|30||stadsdeel
    Saint-Amand Fleurus|35||dorp
    Brye|40||dorp
    Wagnelée|40||dorp
    Wanfercée-Baulet|30||dorp
    Mellet|35||dorp
    Les Bons Villers|30||gemeente
    Frasnes-lez-Gosselies|35||dorp
    Villers-Perwin|35||dorp
    Rèves|35||dorp
    Wayaux|40||dorp
    Pont-à-Celles|30||gemeente
    Luttre|30||dorp
    Liberchies|35|50|dorp
    Obaix|35||dorp
    Buzet|35||dorp
    Thiméon|35||dorp
    Viesville|35||dorp
    Courcelles|30||gemeente
    Trazegnies|30|50|dorp
    Gouy-lez-Piéton|35||dorp
    Souvret|35||dorp
    Forchies-la-Marche|35||dorp
    Leernes|35||dorp
    Anderlues|30||gemeente
    Morlanwelz|30||gemeente
    Carnières|30||dorp
    Mont-Sainte-Aldegonde|35||dorp
    Chapelle-lez-Herlaimont|30||gemeente
    Godarville|35||dorp
    Piéton|35||dorp
    Leval-Trahegnies|30||dorp
    Ressaix|35||dorp
    Péronnes-lez-Binche|35||dorp
    Épinois|35||dorp
    Buvrinnes|35||dorp
    Bray|35||dorp
    Waudrez|35||dorp
    Estinnes|30||gemeente
    Estinnes-au-Val|35||dorp
    Estinnes-au-Mont|35||dorp
    Haulchin|35||dorp
    Rouveroy|40||dorp
    Croix-lez-Rouveroy|45||dorp
    Vellereille-le-Sec|45||dorp
    Vellereille-les-Brayeux|40|50|dorp
    Peissant|40||dorp
    Fauroeulx|40||dorp
  `);

  /* ==========================================================
     79. PROVINCIE NAMEN
  ========================================================== */

  registreerPlaatsenBE("Namen", `
    Namen=Namur|10|15,16,50
    Dinant|20|15,16,50
    Ciney|25|
    Andenne|30|16
    Gembloux=Gembloers|25|
    Philippeville|30|50
    Couvin|30|50
    Walcourt|30|50
    Florennes|30|
    Fosses-la-Ville|35|50
    Rochefort|25|50
    Beauraing|30|50
    Houyet|35|50|gemeente
    Celles Houyet|40|50|dorp
    Vêves|45|50|dorp
    Ciergnon|40|50|dorp
    Custinne|45||dorp
    Hulsonniaux|45||dorp
    Mesnil-Saint-Blaise|40||dorp
    Mesnil-Église|45||dorp
    Finnevaux|45||dorp
    Hour|40||dorp
    Wanlin|40||dorp
    Honnay|40||dorp
    Dion Beauraing|45||dorp
    Feschaux|45||dorp
    Focant|45||dorp
    Gozin|45||dorp
    Haversin|40||dorp
    Pondrôme|40||dorp
    Vonêche|45||dorp
    Wancennes|45||dorp
    Wiesme|45||dorp
    Winenne|40||dorp
    Gedinne|30|50|gemeente
    Bourseigne-Neuve|45||dorp
    Bourseigne-Vieille|45||dorp
    Louette-Saint-Denis|40||dorp
    Louette-Saint-Pierre|40||dorp
    Malvoisin|45||dorp
    Patignies|45||dorp
    Rienne|40||dorp
    Sart-Custinne|45||dorp
    Vencimont|40|50|dorp
    Willerzie|45||dorp
    Bièvre|35|50|gemeente
    Bellefontaine Bièvre|45||dorp
    Cornimont|45||dorp
    Graide|40||dorp
    Gros-Fays|45|50|dorp
    Monceau-en-Ardenne|45||dorp
    Naomé|45||dorp
    Oizy|40||dorp
    Petit-Fays|45||dorp
    Vresse-sur-Semois|30|16,50|gemeente
    Alle-sur-Semois|35|16,50|dorp
    Bohan|35|16,50|dorp
    Chairière|40|16|dorp
    Laforêt|40|16,50|dorp
    Membre|40|16|dorp
    Mouzaive|45|16|dorp
    Nafraiture|45||dorp
    Orchimont|40|50|dorp
    Pussemange|45||dorp
    Sugny|40||dorp
    Bagimont|50||dorp
    Givet|30|16,50
    Hastière|30|16,50|gemeente
    Hastière-Lavaux|35|16|dorp
    Hastière-par-delà|35|16|dorp
    Hermeton-sur-Meuse|40|16|dorp
    Heer België|40|16|dorp
    Agimont|40|50|dorp
    Gochenée|45||dorp
    Blaimont|40|50|dorp
    Waulsort|35|16,50|dorp
    Falmignoul|40||dorp
    Falmagne|40||dorp
    Anseremme|30|16,50|dorp
    Bouvignes-sur-Meuse|35|16,50|dorp
    Dréhance|40||dorp
    Furfooz|35|36,50|dorp
    Thynes|40||dorp
    Lisogne|40||dorp
    Sorinnes|40||dorp
    Foy-Notre-Dame|40|50|dorp
    Awagne|45||dorp
    Anhée|30|16,50|gemeente
    Annevoie-Rouillon|35|16,50|dorp
    Bioul|35|50|dorp
    Denée|40||dorp
    Haut-le-Wastia|40|50|dorp
    Sosoye|40|50|dorp
    Warnant|35||dorp
    Yvoir|30|16,50|gemeente
    Godinne|35|16,50|dorp
    Mont Yvoir|40||dorp
    Purnode|40||dorp
    Spontin|35|50|dorp
    Dorinne|40||dorp
    Durnal|40||dorp
    Évrehailles|40||dorp
    Crupet|35|50|dorp
    Assesse|30||gemeente
    Courrière|35||dorp
    Maillen|35||dorp
    Sart-Bernard|35||dorp
    Sorinne-la-Longue|45||dorp
    Florée|40||dorp
    Jassogne|45||dorp
    Natoye|35||dorp
    Hamois|30||gemeente
    Emptinne|35||dorp
    Mohiville|40||dorp
    Scy|40||dorp
    Schaltin|40||dorp
    Achet|40||dorp
    Havelange|30||gemeente
    Barvaux-Condroz|40||dorp
    Flostoy|40||dorp
    Jeneffe Namen|40||dorp
    Maffe|35||dorp
    Méan|35||dorp
    Miécret|40||dorp
    Porcheresse Havelange|45||dorp
    Verlée|45||dorp
    Buzin|45||dorp
    Somme-Leuze|30|50|gemeente
    Baillonville|40||dorp
    Bonsin|40||dorp
    Chardeneux|40|50|dorp
    Heure|35||dorp
    Nettinne|40||dorp
    Noiseux|35|16|dorp
    Sinsin|40||dorp
    Waillet|40||dorp
    Hogne|40||dorp
    Leignon|35||dorp
    Braibant|40||dorp
    Achêne|35||dorp
    Conneux|40||dorp
    Pessoux|40||dorp
    Serinchamps|40||dorp
    Sovet|40||dorp
    Haversin|35||dorp
    Chevetogne|30|50|dorp
    Buissonville|40||dorp
    Éprave|40|50|dorp
    Han-sur-Lesse|25|16,44,50|dorp
    Jemelle|30||dorp
    Lessive|40||dorp
    Lavaux-Sainte-Anne|35|50|dorp
    Mont-Gauthier|40||dorp
    Villers-sur-Lesse|40|16|dorp
    Wavreille|40||dorp
    Ave-et-Auffe|40||dorp
    Belvaux|40|16|dorp
    Forzée|45||dorp
    Resteigne|35|50|dorp
    Tellin|35||gemeente
    Nassogne|30|50|gemeente
    Marche-en-Famenne|25|50
    Saint-Hubert|25|50
    Jambes|20|16|stadsdeel
    Wépion|25|16,50|dorp
    Dave|30|16|dorp
    Naninne|30||dorp
    Wierde|35||dorp
    Erpent|30||dorp
    Loyers|35||dorp
    Lives-sur-Meuse|35|16|dorp
    Beez|30|16|dorp
    Marche-les-Dames|30|16,50|dorp
    Champion|30||dorp
    Boninne|35||dorp
    Bouge|30||dorp
    Vedrin|30||dorp
    Saint-Marc|35||dorp
    Saint-Servais|25||dorp
    Belgrade|30||dorp
    Flawinne|30||dorp
    Malonne|30||dorp
    Floreffe|25|16,50|gemeente
    Floriffoux|35|16|dorp
    Franière|30|16|dorp
    Soye|35||dorp
    Ham-sur-Sambre|30|16|dorp
    Jemeppe-sur-Sambre|25|16|gemeente
    Moustier-sur-Sambre|30|16|dorp
    Mornimont|35|16|dorp
    Balâtre|40||dorp
    Saint-Martin Jemeppe|35||dorp
    Onoz|35||dorp
    Spy|30|50|dorp
    Sambreville|25|16|gemeente
    Auvelais|25|16|dorp
    Tamines|25|16|dorp
    Arsimont|30||dorp
    Falisolle|30||dorp
    Keumiée|35||dorp
    Moignelée|35|16|dorp
    Velaine-sur-Sambre|30||dorp
    Aisemont|35||dorp
    Le Roux|35||dorp
    Sart-Saint-Laurent|35||dorp
    Sart-Eustache|35||dorp
    Vitrival|35||dorp
    Bambois|35|50|dorp
    Mettet|25||gemeente
    Biesme|30||dorp
    Biesmerée|35||dorp
    Furnaux|35||dorp
    Graux|40||dorp
    Oret|35||dorp
    Saint-Gérard|30|50|dorp
    Stave|35||dorp
    Ermeton-sur-Biert|40||dorp
    Biesmerée|35||dorp
    Corenne|40||dorp
    Saint-Aubin|35||dorp
    Flavion|35||dorp
    Rosée|35||dorp
    Hemptinne|35||dorp
    Hanzinelle|35||dorp
    Hanzinne|30||dorp
    Thy-le-Bauduin|35||dorp
    Morialmé|30||dorp
    Morville|40||dorp
    Chaumont Florennes|45||dorp
    Jamagne|35||dorp
    Jamiolle|40||dorp
    Neuville Philippeville|35||dorp
    Roly|35|50|dorp
    Samart|40||dorp
    Sautour|40|50|dorp
    Sart-en-Fagne|40||dorp
    Surice|35||dorp
    Merlemont|40||dorp
    Franchimont|35||dorp
    Villers-le-Gambon|35||dorp
    Romedenne|40||dorp
    Vodecée|40||dorp
    Villers-en-Fagne|40||dorp
    Viroinval|30|50|gemeente
    Nismes|30|50|dorp
    Olloy-sur-Viroin|35|16,50|dorp
    Oignies-en-Thiérache|35|50|dorp
    Dourbes|40|16,50|dorp
    Mazée|40|16|dorp
    Vierves-sur-Viroin|40|16,50|dorp
    Treignes|35|16,50|dorp
    Le Mesnil|45||dorp
    Petigny|35||dorp
    Pesche|35||dorp
    Frasnes-lez-Couvin|35||dorp
    Mariembourg|30|50
    Brûly|40||dorp
    Brûly-de-Pesche|40|50|dorp
    Cul-des-Sarts|40||dorp
    Gonrieux|40||dorp
    Dailly|40||dorp
    Aublain|40||dorp
    Boussu-en-Fagne|40||dorp
    Petite-Chapelle|45||dorp
    Presgaux|45||dorp
    Olloy-sur-Viroin|35|16,50|dorp
    Thy-le-Château|35|50|dorp
    Berzée|35||dorp
    Chastrès|35||dorp
    Castillon|35||dorp
    Clermont Walcourt|35||dorp
    Fontenelle|40||dorp
    Fraire|35||dorp
    Gourdinne|35||dorp
    Laneffe|35||dorp
    Pry|35||dorp
    Rognée|40||dorp
    Somzée|30||dorp
    Tarcienne|35||dorp
    Vogenée|40||dorp
    Yves-Gomezée|35||dorp
    Silenrieux|35||dorp
    Florennes|30|
    Doische|35||gemeente
    Gimnée|40||dorp
    Niverlée|40||dorp
    Romerée|40||dorp
    Matagne-la-Grande|40||dorp
    Matagne-la-Petite|40||dorp
    Vaucelles|40||dorp
    Soulme|40|50|dorp
    Vodelée|45||dorp
    Gochenée|40||dorp
    Fernelmont|30||gemeente
    Noville-les-Bois|35||dorp
    Hingeon|35||dorp
    Franc-Waret|40|50|dorp
    Forville|35||dorp
    Seron|40||dorp
    Cortil-Wodon|40||dorp
    Marchovelette|35||dorp
    Tillier|40||dorp
    Pontillas|40||dorp
    Bierwart|35||dorp
    Gelbressée|35||dorp
    Cognelée|35||dorp
    Daussoulx|35||dorp
    Émines|35||dorp
    La Bruyère|30||gemeente
    Rhisnes|30||dorp
    Saint-Denis La Bruyère|35||dorp
    Villers-lez-Heest|40||dorp
    Meux|35||dorp
    Bovesse|35||dorp
    Warisoulx|40||dorp
    Suarlée|35||dorp
    Temploux|30||dorp
    Sombreffe|30||gemeente
    Ligny|30|50|dorp
    Tongrinne|35||dorp
    Boignée|35||dorp
    Grand-Leez|30||dorp
    Sauvenière|30||dorp
    Lonzée|30||dorp
    Beuzet|30||dorp
    Bossière|35||dorp
    Mazy|35||dorp
    Corroy-le-Château|35|50|dorp
    Bothey|40||dorp
    Grand-Manil|35||dorp
    Ernage|35||dorp
    Les Isnes|35||dorp
    Éghezée|30||gemeente
    Aische-en-Refail|40||dorp
    Bolinne|40||dorp
    Boneffe|40||dorp
    Branchon|40||dorp
    Hanret|40||dorp
    Leuze Namen|35||dorp
    Liernu|35||dorp
    Longchamps|35||dorp
    Mehaigne|35||dorp
    Noville-sur-Mehaigne|40||dorp
    Saint-Germain Namen|40||dorp
    Taviers|40||dorp
    Upigny|45||dorp
    Warêt-la-Chaussée|40||dorp
    Dhuy|35||dorp
    Les Boscailles|45||dorp
    Andenelle|35|16|dorp
    Seilles|30|16|dorp
    Sclayn|30|16|dorp
    Namêche|30|16|dorp
    Thon-Samson|35|16,50|dorp
    Bonneville|35||dorp
    Coutisse|35||dorp
    Landenne|35||dorp
    Petit-Warêt|35||dorp
    Vezin|35||dorp
    Ohey|30||gemeente
    Évelette|35||dorp
    Goesnes|40||dorp
    Haillot|35||dorp
    Jallet|40||dorp
    Perwez Ohey|40||dorp
    Filée|45||dorp
    Gesves|30|50|gemeente
    Faulx-les-Tombes|35|50|dorp
    Haltinne|35|50|dorp
    Mozet|35|50|dorp
    Sorée|35||dorp
    Strud|40||dorp
  `);

  /* ==========================================================
     80. PROVINCIE LUIK
  ========================================================== */

  registreerPlaatsenBE("Luik", `
    Luik=Liège=Liege=Lüttich|10|15,16,18,50
    Verviers|20|16
    Seraing|20|16
    Hoei=Huy|25|16,50
    Borgworm=Waremme|30|
    Eupen|25|50
    Malmedy|25|50
    Spa|20|15,50
    Stavelot|30|50
    Sankt Vith=Saint-Vith|30|50
    Wezet=Visé=Vise|25|16,50
    Herve|25|50
    Hannuit=Hannut|30|
    Limburg België=Limbourg|35|50
    Fléron|30||gemeente
    Ans|25||gemeente
    Herstal|20|16
    Oupeye|25|16|gemeente
    Blegny|25|50|gemeente
    Bassenge=Bitsingen|30||gemeente
    Dalhem|30|50|gemeente
    Aubel|25|50|gemeente
    Thimister-Clermont|30||gemeente
    Welkenraedt|25||gemeente
    Kelmis=La Calamine|25||gemeente
    Lontzen|30||gemeente
    Raeren|25|50|gemeente
    Baelen|30||gemeente
    Jalhay|30|50|gemeente
    Theux|25|50|gemeente
    Pepinster|25|16|gemeente
    Dison|25||gemeente
    Andrimont|30||dorp
    Ensival|30|16|dorp
    Heusy|30||dorp
    Stembert|30||dorp
    Petit-Rechain|35||dorp
    Lambermont|30||dorp
    Grand-Rechain|35||dorp
    Chaineux|35||dorp
    Battice|25||dorp
    Bolland|35||dorp
    Charneux|35||dorp
    Xhendelesse|40||dorp
    Julémont|35||dorp
    Bruyères Herve|45||dorp
    José|40||dorp
    Manaihant|40||dorp
    Clermont-sur-Berwinne|35|50|dorp
    Thimister|30||dorp
    La Minerie|40||dorp
    Froidthier|40||dorp
    Elsaute|35||dorp
    Henri-Chapelle=Hendrik-Kapelle|30|50|dorp
    Hombourg|30||dorp
    Montzen|30||dorp
    Moresnet|30|50|dorp
    Gemmenich|30||dorp
    Sippenaeken|35||dorp
    Plombières=Bleiberg|25||gemeente
    Neu-Moresnet|35||dorp
    Hergenrath|30||dorp
    Hauset|30||dorp
    Eynatten|30||dorp
    Berlotte|40||dorp
    Kettenis|30||dorp
    Nispert|40||dorp
    Membach|30||dorp
    Goé|35||dorp
    Dolhain|30|16|dorp
    Bilstain|35||dorp
    Béthane|40||dorp
    Hèvremont|40||dorp
    Sart-lez-Spa|30|50|dorp
    Tiège|35||dorp
    Solwaster|35|50|dorp
    Nivezé|35||dorp
    Hockai|35|50|dorp
    Francorchamps|20|50|dorp
    Coo|20|44,50|dorp
    Trois-Ponts|25|16,50|gemeente
    Wanne|35|50|dorp
    Basse-Bodeux|35||dorp
    Haute-Bodeux|40||dorp
    Grand-Halleux|35||dorp
    Vielsalm|25|50|gemeente
    Grand-Halleux|35||dorp
    Rahier|35||dorp
    Chevron|35||dorp
    Stoumont|30|50|gemeente
    La Gleize|30|50|dorp
    Lorcé|35||dorp
    Moulin du Ruy|40||dorp
    Borgoumont|40||dorp
    Ruy|45||dorp
    Cheneux|40||dorp
    Roanne|40||dorp
    Roanne-Coo|40||dorp
    Parfondruy|45||dorp
    Ster Stavelot|40||dorp
    Amermont|40||dorp
    Bêche|45||dorp
    Bellevaux-Ligneuville|30||dorp
    Ligneuville|30||dorp
    Xhoffraix|30|50|dorp
    Longfaye|35|50|dorp
    Bévercé|30||dorp
    Chôdes|35||dorp
    Bernister|35||dorp
    Geromont|35||dorp
    Pont Malmedy|40||dorp
    Baugnez|35|50|dorp
    Waimes=Weismes|25|50|gemeente
    Robertville|30|50|dorp
    Ovifat|30|48,50|dorp
    Sourbrodt|30|50|dorp
    Walk|35||dorp
    Faymonville|30||dorp
    Thirimont Waimes|35||dorp
    Ondenval|35||dorp
    Steinbach Waimes|40||dorp
    Bruyères Waimes|40||dorp
    Champagne Waimes|40||dorp
    Bütgenbach=Bütgenbach|25|50|gemeente
    Berg Bütgenbach|35||dorp
    Elsenborn|30|50|dorp
    Küchelscheid|40||dorp
    Leykaul|40||dorp
    Nidrum|30||dorp
    Weywertz|30||dorp
    Büllingen=Bullange|30||gemeente
    Honsfeld|35||dorp
    Hünningen|35||dorp
    Manderfeld|35||dorp
    Mürringen|35||dorp
    Rocherath|35|50|dorp
    Krinkelt|35||dorp
    Wirtzfeld|35||dorp
    Hergersberg|40||dorp
    Holzheim|40||dorp
    Medendorf|45||dorp
    Eimerscheid|45||dorp
    Krewinkel|45||dorp
    Merlscheid|45||dorp
    Lanzerath|40||dorp
    Losheimergraben|40||dorp
    Schönberg|35||dorp
    Amel=Amblève|25||gemeente
    Born Amel|35||dorp
    Deidenberg|35||dorp
    Eibertingen|40||dorp
    Heppenbach|35||dorp
    Hepscheid|40||dorp
    Herresbach|40||dorp
    Iveldingen|40||dorp
    Mirfeld|40||dorp
    Möderscheid|40||dorp
    Montenau|35||dorp
    Schoppen|35||dorp
    Valender|40||dorp
    Wereth|40||dorp
    Recht|30||dorp
    Rodt|35||dorp
    Hinderhausen|40||dorp
    Crombach|35||dorp
    Neundorf|35||dorp
    Emmels|35||dorp
    Wallerode|35||dorp
    Hünningen Sankt Vith|40||dorp
    Breitfeld|40||dorp
    Lommersweiler|35||dorp
    Steinebrück|40||dorp
    Setz|40||dorp
    Atzerath|40||dorp
    Mackenbach|40||dorp
    Alfersteg|45||dorp
    Schlierbach|40||dorp
    Schoenberg Sankt Vith=Schönberg Sankt Vith|35||dorp
    Bracht|40||dorp
    Steffeshausen|40||dorp
    Auel|40||dorp
    Reuland=Burg-Reuland|30|50|gemeente
    Oudler|35||dorp
    Thommen|35||dorp
    Braunlauf|35||dorp
    Espeler|40||dorp
    Grüfflingen|40||dorp
    Aldringen|40||dorp
    Maldingen|40||dorp
    Maspelt|40||dorp
    Dürler|40||dorp
    Lascheid|40||dorp
    Malscheid|40||dorp
    Lengeler|40||dorp
    Ouren|35|16,50|dorp
    Peterskirchen|40||dorp
    Stoubach|40||dorp
    Richtenberg|45||dorp
    Aywaille|25|16,50|gemeente
    Remouchamps=Sougné-Remouchamps|25|44,50|dorp
    Harzé|30|50|dorp
    Ernonheid|35||dorp
    Nonceveux|35|16,50|dorp
    Quarreux|35|44,50|dorp
    Sedoz|40|44,50|dorp
    Comblain-au-Pont|25|16,50|gemeente
    Poulseur|30|16|dorp
    Géromont Comblain|35||dorp
    Mont Comblain|40||dorp
    Hamoir|25|16,50|gemeente
    Comblain-la-Tour|30|16,50|dorp
    Fairon|35|16|dorp
    Xhignesse|35|50|dorp
    Filot|35||dorp
    Ferrières|30|50|gemeente
    My|35|50|dorp
    Vieuxville|35|50|dorp
    Sy|30|16,50|dorp
    Werbomont|30||dorp
    Xhoris|30|50|dorp
    Izier|35||dorp
    Ouffet|30||gemeente
    Ellemelle|35||dorp
    Warzée|35||dorp
    Anthisnes|30|50|gemeente
    Hody|35||dorp
    Tavier|35||dorp
    Villers-aux-Tours|35||dorp
    Esneux|25|16,50|gemeente
    Tilff|25|16,50|dorp
    Hony|30|16|dorp
    Méry|30|16|dorp
    Avister|40||dorp
    Ham Esneux|40||dorp
    Neupré|25||gemeente
    Rotheux-Rimière|30||dorp
    Neuville-en-Condroz|30||dorp
    Plainevaux|30||dorp
    Éhein|35||dorp
    Nandrin|25||gemeente
    Saint-Séverin|30|50|dorp
    Villers-le-Temple|30|50|dorp
    Yernée-Fraineux|35||dorp
    Tinlot|30||gemeente
    Abée|35||dorp
    Fraiture Tinlot|35||dorp
    Ramelot|35||dorp
    Seny|35||dorp
    Scry|40||dorp
    Soheit-Tinlot|35||dorp
    Clavier|30||gemeente
    Bois-et-Borsu|35||dorp
    Les Avins|35||dorp
    Ocquier|35|50|dorp
    Pailhe|35||dorp
    Terwagne|35||dorp
    Modave|30|50|gemeente
    Vierset-Barse|35||dorp
    Strée Modave|35||dorp
    Outrelouxhe|35||dorp
    Marchin|25||gemeente
    Vyle-et-Tharoul|35||dorp
    Ben-Ahin|30|16|dorp
    Tihange|25|16|dorp
    Neuville-sous-Huy|35||dorp
    Statte|35|16|dorp
    Amay|25|16|gemeente
    Ampsin|30|16|dorp
    Flône|35|16,50|dorp
    Jehay|30|50|dorp
    Ombret|35|16|dorp
    Engis|25|16|gemeente
    Clermont-sous-Huy|35|16|dorp
    Hermalle-sous-Huy|30|16|dorp
    Saint-Georges-sur-Meuse|30|16|gemeente
    Stockay|35||dorp
    Warfusée|35||dorp
    Dommartin|35||dorp
    Yernawe|40||dorp
    Horion-Hozémont|35||dorp
    Flémalle|25|16|gemeente
    Flémalle-Grande|30|16|dorp
    Flémalle-Haute|30|16|dorp
    Ivoz-Ramet|30|16|dorp
    Mons-lez-Liège|30||dorp
    Awirs|30||dorp
    Chokier|30|16,50|dorp
    Ougrée|25|16|dorp
    Jemeppe-sur-Meuse|25|16|dorp
    Boncelles|25||dorp
    Tilleur|25|16|dorp
    Saint-Nicolas Luik|25||gemeente
    Montegnée|25||dorp
    Grâce-Hollogne|25||gemeente
    Bierset|25||dorp
    Grâce-Berleur|30||dorp
    Hollogne-aux-Pierres|30||dorp
    Velroux|35||dorp
    Loncin|25|50|dorp
    Alleur|25||dorp
    Xhendremael|35||dorp
    Rocourt|25||stadsdeel
    Jupille-sur-Meuse|25|16|stadsdeel
    Wandre|25|16|stadsdeel
    Bressoux|25||stadsdeel
    Grivegnée|25||stadsdeel
    Angleur|25|16|stadsdeel
    Chênée|25|16|stadsdeel
    Glain|30||stadsdeel
    Sclessin|25|16|stadsdeel
    Kinkempois|30|16|stadsdeel
    Vottem|25||dorp
    Milmort|30||dorp
    Liers|30||dorp
    Vivegnis|30|16|dorp
    Hermée|30||dorp
    Haccourt|30|16|dorp
    Hermalle-sous-Argenteau|30|16|dorp
    Heure-le-Romain|35||dorp
    Houtain-Saint-Siméon|35||dorp
    Otrange|35||dorp
    Slins|30||dorp
    Fexhe-Slins|30||dorp
    Lantin|25||dorp
    Juprelle|25||gemeente
    Paifve|30||dorp
    Wihogne|35||dorp
    Villers-Saint-Siméon|35||dorp
    Voroux-lez-Liers|35||dorp
    Glons=Glaaien|30||dorp
    Boirs|30||dorp
    Roclenge-sur-Geer|30||dorp
    Wonck|30||dorp
    Eben-Emael|30|50|dorp
    Bassenge|30||gemeente
    Emael|35||dorp
    Eben|35||dorp
    Lixhe|30|16|dorp
    Lanaye=Ternaaien|30|16|dorp
    Nivelle Visé|35|16|dorp
    Richelle|30|16|dorp
    Argenteau|30|16|dorp
    Cheratte|30|16|dorp
    Berneau|30||dorp
    Bombaye|35||dorp
    Feneur|35||dorp
    Mortroux|35||dorp
    Neufchâteau Dalhem|35||dorp
    Saint-André Dalhem|35||dorp
    Warsage|30||dorp
    Trembleur|30||dorp
    Mortier|35||dorp
    Housse|35||dorp
    Barchon|30||dorp
    Saive|30||dorp
    Saint-Remy Blegny|35||dorp
    Cerexhe-Heuseux|35||dorp
    Melen|30||dorp
    Micheroux|30||dorp
    Retinne|30||dorp
    Magnée|35||dorp
    Romsée|30||dorp
    Queue-du-Bois|30||dorp
    Bellaire|30||dorp
    Beyne-Heusay|25||gemeente
    Heusay|35||dorp
    Soumagne|25||gemeente
    Ayeneux|30||dorp
    Évegnée-Tignée|35||dorp
    Olne|30|50|gemeente
    Nessonvaux|30|16|dorp
    Fraipont|30|16|dorp
    Trooz|25|16|gemeente
    Forêt|30||dorp
    Prayon|30|16|dorp
    Goffontaine|35|16|dorp
    Cornesse|35||dorp
    Wegnez|30||dorp
    Soiron|35|50|dorp
    Cornémont|35||dorp
    Louveigné|30||dorp
    Banneux|25|50|dorp
    Sprimont|25|50|gemeente
    Dolembreux|30||dorp
    Gomzé-Andoumont|35||dorp
    Rouvreux|35||dorp
    Presseux|35||dorp
    Florzé|35||dorp
    Chanxhe|35|16|dorp
    Lincé|35||dorp
    Beaufays|25||dorp
    Embourg|25||dorp
    Vaux-sous-Chèvremont|30|16|dorp
    Chaudfontaine|20|16,50|gemeente
    Ninane|35||dorp
    Mehagne|35||dorp
    Chênée|25|16|stadsdeel
  `);

  /* ==========================================================
     81. PROVINCIE LUXEMBURG
  ========================================================== */

  registreerPlaatsenBE("Luxemburg", `
    Aarlen=Arlon|20|50
    Bastenaken=Bastogne|20|15,50
    Marche-en-Famenne|25|50
    Durbuy|20|15,16,50
    La Roche-en-Ardenne|20|15,16,50
    Bouillon|25|15,16,50
    Saint-Hubert|25|50
    Neufchâteau België|30|
    Virton|30|
    Florenville|30|16,50
    Chiny|35|16,50
    Houffalize|25|16,50
    Vielsalm|25|50|gemeente
    Gouvy|30|50|gemeente
    Lierneux|30|50|gemeente
    Manhay|30|50|gemeente
    Érezée|30|50|gemeente
    Hotton|25|16,50|gemeente
    Rendeux|30|16,50|gemeente
    Tenneville|30|50|gemeente
    Sainte-Ode|30|50|gemeente
    Bertogne|30||dorp
    Fauvillers|30||gemeente
    Martelange|25|16|gemeente
    Attert|30||gemeente
    Habay|30|50|gemeente
    Étalle|30||gemeente
    Tintigny|30|16|gemeente
    Meix-devant-Virton|35||gemeente
    Rouvroy|35||gemeente
    Musson|30||gemeente
    Saint-Léger Luxembourg|30||gemeente
    Messancy|25||gemeente
    Aubange|25|
    Athus|25||dorp
    Halanzy|30||dorp
    Rachecourt|35||dorp
    Battincourt|35||dorp
    Aix-sur-Cloie|40||dorp
    Sélange|30||dorp
    Hondelange|30||dorp
    Wolkrange|35||dorp
    Buvange|40||dorp
    Longeau|40||dorp
    Turpange|35||dorp
    Udange|35||dorp
    Weyler|30||dorp
    Toernich|35||dorp
    Autelbas|35|50|dorp
    Autelhaut|35||dorp
    Barnich|40||dorp
    Sterpenich|35||dorp
    Clairefontaine|30|50|dorp
    Guirsch|35|50|dorp
    Heckbous|40||dorp
    Frassem|30||dorp
    Freylange|35||dorp
    Fouches|35||dorp
    Hachy|35||dorp
    Stockem|30||dorp
    Sampont|35||dorp
    Tontelange|35||dorp
    Nobressart|35|50|dorp
    Thiaumont|35||dorp
    Lottert|35||dorp
    Nothomb|35||dorp
    Parette|40||dorp
    Grendel|40||dorp
    Schadeck|40||dorp
    Metzert|35||dorp
    Lischert|35||dorp
    Post Attert|40||dorp
    Heinstert|35||dorp
    Oberpallen|45||dorp
    Habay-la-Neuve|30||dorp
    Habay-la-Vieille|35||dorp
    Marbehan|30||dorp
    Orsinfaing|40||dorp
    Rulles|35||dorp
    Houdemont|35||dorp
    Anlier|35|50|dorp
    Nantimont|40||dorp
    Hachy|35||dorp
    Houdrigny|40||dorp
    Vance|30||dorp
    Villers-sur-Semois|35|16|dorp
    Sainte-Marie-sur-Semois|35|16|dorp
    Mortinsart|40||dorp
    Chantemelle|35||dorp
    Buzenol|35|50|dorp
    Fratin|35||dorp
    Sivry Étalle|40||dorp
    Bellefontaine Tintigny|35||dorp
    Rossignol|35|50|dorp
    Saint-Vincent|35||dorp
    Ansart|35||dorp
    Lahage|40||dorp
    Poncelle|40||dorp
    Breuvanne|40||dorp
    Gérouville|35|50|dorp
    Robelmont|35||dorp
    Villers-la-Loue|40||dorp
    Houdrigny|40||dorp
    Bellefontaine Tintigny|35||dorp
    Dampicourt|35||dorp
    Lamorteau|35||dorp
    Torgny|30|50|dorp
    Harnoncourt|35||dorp
    Couvreux|40||dorp
    Montquintin|40|50|dorp
    Écouviez|40||dorp
    Ethe|30||dorp
    Bleid|35||dorp
    Saint-Mard|30||dorp
    Ruette|35||dorp
    Grandcourt|35||dorp
    Latour|35|50|dorp
    Chenois|35||dorp
    Gomery|35||dorp
    Belmont Belgique|40||dorp
    Baranzy|35||dorp
    Signeulx|35||dorp
    Mussy-la-Ville|30||dorp
    Willancourt|35||dorp
    Châtillon Belgique|35||dorp
    Meix-le-Tige|35||dorp
    Chassepierre|30|16,50|dorp
    Lacuisine|35|16,50|dorp
    Martué|35|16|dorp
    Muno|35|50|dorp
    Sainte-Cécile|35|16,50|dorp
    Fontenoille|35||dorp
    Villers-devant-Orval|35|50|dorp
    Orval|25|50|dorp
    Izel|35|16|dorp
    Jamoigne|30|16|dorp
    Les Bulles|35||dorp
    Suxy|35|50|dorp
    Termes|35||dorp
    Valansart|40||dorp
    Prouvy|40||dorp
    Moyen|40||dorp
    Pin|35||dorp
    Frenois|40||dorp
    Herbeumont|25|16,50|gemeente
    Saint-Médard|35||dorp
    Straimont|35||dorp
    Martilly|40||dorp
    Gribomont|40||dorp
    Menugoutte|40||dorp
    Auby-sur-Semois|35|16,50|dorp
    Cugnon|35|16,50|dorp
    Mortehan|35|16,50|dorp
    Bertrix|25||gemeente
    Jehonville|35||dorp
    Orgeo|35||dorp
    Ochamps|35||dorp
    Rossart|40||dorp
    Assenois Bertrix|40||dorp
    Biourge|40||dorp
    Sart Bertrix|40||dorp
    Blanche-Oreille|45||dorp
    Glaumont|45||dorp
    Sensenruth|35||dorp
    Ucimont|35||dorp
    Botassart|35|50|dorp
    Rochehaut|25|16,50|dorp
    Frahan|35|16,50|dorp
    Poupehan|30|16,50|dorp
    Corbion|30|50|dorp
    Les Hayons|35|50|dorp
    Dohan|35|16,50|dorp
    Noirefontaine|35||dorp
    Bellevaux Bouillon|35||dorp
    Curfoz|40||dorp
    Mogimont|40||dorp
    Vivy|35||dorp
    Laviot|40|16|dorp
    Paliseul|25|50|gemeente
    Carlsbourg|30||dorp
    Fays-les-Veneurs|35||dorp
    Framont|35||dorp
    Maissin|30||dorp
    Nollevaux|35||dorp
    Opont|35||dorp
    Our Paliseul|40|50|dorp
    Beth|45||dorp
    Offagne|35||dorp
    Merny|35||dorp
    Fays-Famenne|45||dorp
    Libin|25|50|gemeente
    Redu|25|15,50|dorp
    Transinne|30|50|dorp
    Villance|30||dorp
    Smuid|35|50|dorp
    Anloy|35||dorp
    Lesse Libin|35|16,50|dorp
    Ochamps|35||dorp
    Daverdisse|30|50|gemeente
    Gembes|35||dorp
    Haut-Fays|35||dorp
    Porcheresse Daverdisse|35||dorp
    Séchery|40||dorp
    Wellin|25||gemeente
    Chanly|30|16|dorp
    Halma|35||dorp
    Lomprez|35||dorp
    Sohier|35|50|dorp
    Froidlieu|40||dorp
    Tellin|30||gemeente
    Bure|30||dorp
    Grupont|30||dorp
    Resteigne|30|50|dorp
    Mirwart|30|50|dorp
    Arville|30||dorp
    Awenne|30|50|dorp
    Hatrival|30||dorp
    Lorcy|40||dorp
    Vesqueville|35||dorp
    Bras|30||dorp
    Freux|30||dorp
    Moircy|35||dorp
    Libramont-Chevigny|25||gemeente
    Libramont|25||dorp
    Saint-Pierre|30||dorp
    Sainte-Marie-Chevigny|30||dorp
    Recogne|30||dorp
    Sberchamps|35||dorp
    Séviscourt|35||dorp
    Remagne|35||dorp
    Rondu|35||dorp
    Jenneville|40||dorp
    Bougnimont|40||dorp
    Bernimont|40||dorp
    Bonnerue Libramont|40||dorp
    Wideumont|35||dorp
    Flohimont|35||dorp
    Tronquoy|35||dorp
    Longlier|30||dorp
    Hamipré|30||dorp
    Warmifontaine|35||dorp
    Grapfontaine|35||dorp
    Nolinfaing|40||dorp
    Namoussart|40||dorp
    Verlaine Neufchâteau|40||dorp
    Lahérie|40||dorp
    Petitvoir|35||dorp
    Tournay Neufchâteau|35||dorp
    Grandvoir|35||dorp
    Martilly|40||dorp
    Léglise|25||gemeente
    Mellier|30||dorp
    Thibessart|35||dorp
    Nivelet|35||dorp
    Assenois Léglise|35||dorp
    Bernimont Léglise|40||dorp
    Chêne Léglise|35||dorp
    Ébly|30||dorp
    Volaiville|35||dorp
    Witry|30||dorp
    Traimont|35||dorp
    Vlessart|35||dorp
    Louftémont|35||dorp
    Les Fossés|40||dorp
    Rancimont|40||dorp
    Habaru|40||dorp
    Fauvillers|30||gemeente
    Hotte|40||dorp
    Menufontaine|40||dorp
    Sainlez|35||dorp
    Strainchamps|35||dorp
    Bodange|40||dorp
    Wisembach|40||dorp
    Hollange|35||dorp
    Tintange|35||dorp
    Warnach|40||dorp
    Grumelange|40||dorp
    Radelange|40||dorp
    Bodange|40||dorp
    Sibret|30||dorp
    Vaux-sur-Sûre|25||gemeente
    Vaux-lez-Rosières|30||dorp
    Nives|35||dorp
    Remichampagne|35||dorp
    Remience|40||dorp
    Morhet|35||dorp
    Rosières|35||dorp
    Juseret|35||dorp
    Lescheret|40||dorp
    Bercheux|35||dorp
    Hompré|35||dorp
    Assenois Vaux-sur-Sûre|35||dorp
    Cobreville|40||dorp
    Chenogne|35|50|dorp
    Mande-Sainte-Marie|40||dorp
    Isle-la-Hesse|40||dorp
    Senonchamps|35||dorp
    Mageret|35||dorp
    Bizory|35|50|dorp
    Neffe|35||dorp
    Wardin|35||dorp
    Marvie|35||dorp
    Benonchamps|35||dorp
    Harzy|40||dorp
    Moinet|40||dorp
    Bourcy|35||dorp
    Longvilly|35||dorp
    Arloncourt|35||dorp
    Michamps|35||dorp
    Oubourcy|40||dorp
    Noville Bastogne|30|50|dorp
    Foy Bastogne|35|50|dorp
    Rachamps|35||dorp
    Vaux Noville|40||dorp
    Cobru|40||dorp
    Luzery|35||dorp
    Hemroulle|35||dorp
    Savy|35||dorp
    Champs Bastogne|35||dorp
    Flamierge|35||dorp
    Givry Bertogne|35||dorp
    Roumont|35||dorp
    Wigny|40||dorp
    Givroulle|40||dorp
    Compogne|35||dorp
    Longchamps Bertogne|35||dorp
    Bethomont|40||dorp
    Gives|40||dorp
    Rolley|40||dorp
    Troismont|45||dorp
    Amberloup|30||dorp
    Lavacherie|30|16,50|dorp
    Tillet|35||dorp
    Tonny|35||dorp
    Sprimont Sainte-Ode|35||dorp
    Aviscourt|40||dorp
    Gérimont|40||dorp
    Beauplateau|40||dorp
    Ménil Sainte-Ode|40||dorp
    Wyompont|35|16|dorp
    Erneuville|35||dorp
    Champlon|30||dorp
    Journal|35||dorp
    Laneuville-au-Bois|35|50|dorp
    Ramont|40||dorp
    Nassogne|30|50|gemeente
    Ambly|35||dorp
    Bande|30||dorp
    Forrières|30||dorp
    Grune|35||dorp
    Harsin|35||dorp
    Lesterny|35||dorp
    Masbourg|35||dorp
    Mormont Nassogne|40||dorp
    Chavanne|35||dorp
    Waha|30|50|dorp
    Marloie|25||dorp
    Aye|25||dorp
    Hargimont|30||dorp
    On|30||dorp
    Humain|30||dorp
    Grimbiémont|35||dorp
    Roy|35||dorp
    Lignières|35||dorp
    Verdenne|35||dorp
    Champlon-Famenne|35||dorp
    Hollogne Marche|35||dorp
    Bourdon|30||dorp
    Menil-Favay|35||dorp
    Marenne|35||dorp
    Fronville|30|16|dorp
    Hampteau|30|16,50|dorp
    Ny|35|50|dorp
    Melreux|30||dorp
    Deulin|35|16,50|dorp
    Monville|35|16|dorp
    Werpin|35||dorp
    Fisenne|35||dorp
    Soy|30||dorp
    Amonines|35||dorp
    Blier|35||dorp
    Briscol|35||dorp
    Éveux|40||dorp
    Sadzot|35||dorp
    Mormont Érezée|35||dorp
    Aisne|35|16|dorp
    Fanzel|35|16|dorp
    Estiné|40||dorp
    Bomal Durbuy|25|16,50|dorp
    Barvaux-sur-Ourthe|25|16,50|dorp
    Wéris|25|50|dorp
    Oppagne|35|50|dorp
    Morville Durbuy|35||dorp
    Heyd|30||dorp
    Lignely|35||dorp
    Aisne Durbuy|35||dorp
    Villers-Sainte-Gertrude|30|50|dorp
    Izier|35||dorp
    Ozo|40||dorp
    Tohogne|30||dorp
    Verlaine-sur-Ourthe|35|16,50|dorp
    Longueville Durbuy|35||dorp
    Houmart|35||dorp
    Bende|35||dorp
    Jenneret|35||dorp
    Borlon|35||dorp
    Septon|30||dorp
    Palenge|35||dorp
    Petithan|30||dorp
    Grandhan|30|16|dorp
    Rome Durbuy|35||dorp
    Warre|35||dorp
    Famenne Durbuy|40||dorp
    Grandmenil|30||dorp
    Malempré|30||dorp
    Vaux-Chavanne|30||dorp
    Odeigne|30|50|dorp
    Dochamps|30|50|dorp
    Lamormenil|35||dorp
    Oster|35||dorp
    Chêne-al-Pierre|35||dorp
    Harre|30||dorp
    Fays Manhay|35||dorp
    Deux-Rys|35||dorp
    Basse-Monchenoul|40||dorp
    Haute-Monchenoul|40||dorp
    Roche-à-Frêne|40||dorp
    Lierneux|30|50|gemeente
    Bra|35||dorp
    Arbrefontaine|35||dorp
    Jevigné|35||dorp
    Lansival|40||dorp
    Odrimont|35||dorp
    Verleumont|40||dorp
    Baneux|40||dorp
    Hierlot|40||dorp
    Amcomont|40||dorp
    La Vaux Lierneux|40||dorp
    Hébronval|35||dorp
    Regné|35||dorp
    Bihain|35||dorp
    Petites-Tailles|35||dorp
    Les Tailles|35|50|dorp
    Chabrehez|35||dorp
    Dinez|35||dorp
    Wilogne|35||dorp
    Mont Houffalize|35||dorp
    Achouffe|25|50|dorp
    Wibrin|30|50|dorp
    Nadrin|25|16,50|dorp
    Ollomont|35|50|dorp
    Filly|35|50|dorp
    Engreux|30|16,50|dorp
    Bonnerue Houffalize|35||dorp
    Vellereux|35||dorp
    Vissoule|35||dorp
    Taverneux|35||dorp
    Cetturu|35||dorp
    Tavigny|35|50|dorp
    Buret|35||dorp
    Boeur|35||dorp
    Cowan|35||dorp
    Wandebourcy|40||dorp
    Alhoumont|40||dorp
    Sommerain|35||dorp
    Steinbach Gouvy|35||dorp
    Limerlé|30||dorp
    Cherain|30||dorp
    Cierreux|35||dorp
    Halconreux|35||dorp
    Honvelez|35||dorp
    Rettigny|35||dorp
    Brisy|35||dorp
    Baclain|35||dorp
    Montleban|35||dorp
    Lomré|35||dorp
    Halonreux|40||dorp
    Langlire|35||dorp
    Rogery|35||dorp
    Bovigny|30||dorp
    Courtil|35||dorp
    Cierreux|35||dorp
    Beho|30||dorp
    Deiffelt|35||dorp
    Ourthe Gouvy|35||dorp
    Wathermal|35||dorp
    Gouvy|30|50|gemeente
    Salmchâteau|30|16,50|dorp
    Cahay|35||dorp
    Petit-Thier|30||dorp
    Burtonville|35||dorp
    Neuville Vielsalm|35||dorp
    Rencheux|30||dorp
    Ville-du-Bois|35||dorp
    Priesmont|35||dorp
    Goronne|35||dorp
    Farnières|35|50|dorp
    Provedroux|35||dorp
    Commanster|35||dorp
    Hourt|35||dorp
    Grand-Halleux|30||dorp
    Ennal|35||dorp
    Mont Vielsalm|35||dorp
    Dairomont|35||dorp
    Rochelinval|35||dorp
    Recht Vielsalm|40||dorp
    Beausaint|30||dorp
    Hives|30||dorp
    Ortho|30|50|dorp
    Samrée|30||dorp
    Halleux La Roche|35||dorp
    Cielle|35||dorp
    Maboge|30|16,50|dorp
    Borzée|35||dorp
    Hubermont|35||dorp
    Floumont|35||dorp
    Nisramont|30|50|dorp
    Warempage|35||dorp
    Herlinval|35||dorp
    Mousny|35|50|dorp
    Roupage|35||dorp
    Thimont|35||dorp
    Mierchamps|35||dorp
    Lavaux La Roche|35||dorp
    Vecmont|35||dorp
    Ronchampay|40||dorp
    Marcourt|30|16,50|dorp
    Marcouray|35||dorp
    Hodister|35||dorp
    Jupille Rendeux|30|16,50|dorp
    Waharday|35||dorp
    Ronzon|35||dorp
    Chéoux|30||dorp
    Rendeux-Bas|30|16|dorp
    Rendeux-Haut|30||dorp
    Hamoul|35||dorp
    Werpin|35||dorp
    Genes|35||dorp
    Verdenne|35||dorp
    Beffe|35||dorp
    Trinal|35||dorp
    Magoster|35||dorp
    Devantave|35||dorp
  `);
    /* ==========================================================
     82. GRENS- EN PROVINCIECONTROLE BELGIË
  ========================================================== */

  const provincieCorrectiesBE = [
    ["Komen","Henegouwen"],
    ["Waasten","Henegouwen"],
    ["Komen-Waasten","Henegouwen"],
    ["Ploegsteert","Henegouwen"],
    ["Le Bizet","Henegouwen"],
    ["Houthem België","Henegouwen"],
    ["Anzegem","West-Vlaanderen"],
    ["Kaster","West-Vlaanderen"],
    ["Galmaarden","Vlaams-Brabant"],
    ["Neerheylissem","Waals-Brabant"],
    ["Chapelle-lez-Herlaimont","Henegouwen"],
    ["Arquennes","Henegouwen"],
    ["Rukkelingen-Loon","Limburg"],
    ["Cerfontaine","Namen"],
    ["Silenrieux","Namen"],
    ["Soumoy","Namen"],
    ["Senzeille","Namen"],
    ["Villers-deux-Églises","Namen"],
    ["Daussois","Namen"],
    ["Marche-en-Famenne","Luxemburg"],
    ["Saint-Hubert","Luxemburg"],
    ["Nassogne","Luxemburg"],
    ["Resteigne","Luxemburg"],
    ["Tellin","Luxemburg"],
    ["Vielsalm","Luxemburg"],
    ["Grand-Halleux","Luxemburg"],
    ["Lierneux","Luik"],
    ["Izier","Luxemburg"],
    ["Eben-Emael","Luik"],
    ["Denderleeuw","Oost-Vlaanderen"],
    ["Bêche","Luxemburg"],
    ["Aldringen","Luxemburg"],
    ["Maldingen","Luik"],
    ["Haversin","Namen"],
    ["Sy","Luxemburg"],
    ["Otrange","Luik"],
    ["Hamme Merchtem","Vlaams-Brabant"],
    ["Houdrigny","Luxemburg"],
    ["Hampteau","Luxemburg"],
    ["Wanne","Luik"],
    ["Arbrefontaine","Luik"],
    ["Jevigné","Luik"],
    ["Odrimont","Luik"],
    ["Verleumont","Luik"],
    ["Hierlot","Luik"],
    ["Amcomont","Luik"]
  ];

  for (const [naam,provincie] of provincieCorrectiesBE) {

    for (const record of zoekAlle(naam)) {

      if (
        record.metadata.land === "België" &&
        record.type !== "provincie"
      ) {

        record.metadata.provincie = provincie;

      }

    }

  }

  /* ==========================================================
     83. ONGELDIGE LANDKOPPELINGEN VERWIJDEREN
  ========================================================== */

  const buitenlandsePlaatsenBE = [
    "Givet",
    "Oberpallen",
    "Écouviez"
  ];

  for (const naam of buitenlandsePlaatsenBE) {

    for (const record of zoekAlle(naam)) {

      if (record.metadata.land === "België") {

        records.delete(record.id);

      }

    }

  }

  for (const ids of naamIndex.values()) {

    for (const id of [...ids]) {

      if (!records.has(id)) {

        ids.delete(id);

      }

    }

  }

  /* ==========================================================
     84. AANVULLING NEDERLANDSE STEDEN
  ========================================================== */

  const aanvullendeStedenNL = [
    ["IJmuiden","Noord-Holland",30],
    ["Voorburg","Zuid-Holland",30],
    ["Hilversum","Noord-Holland",20],
    ["Amstelveen","Noord-Holland",20],
    ["Nieuwegein","Utrecht",25],
    ["Etten-Leur","Noord-Brabant",25],
    ["Capelle aan den IJssel","Zuid-Holland",25],
    ["Spijkenisse","Zuid-Holland",25],
    ["Zwijndrecht","Zuid-Holland",25],
    ["Rijswijk","Zuid-Holland",25],
    ["Alphen aan den Rijn","Zuid-Holland",25],
    ["Heerlen","Limburg",20],
    ["Geleen","Limburg",30],
    ["Sittard","Limburg",25],
    ["Kerkrade","Limburg",25],
    ["Valkenburg","Limburg",25],
    ["Weert","Limburg",25],
    ["Maastricht","Limburg",10],
    ["Beverwijk","Noord-Holland",30],
    ["Medemblik","Noord-Holland",40],
    ["Schagen","Noord-Holland",40],
    ["Naarden","Noord-Holland",35],
    ["Muiden","Noord-Holland",40],
    ["Weesp","Noord-Holland",35],
    ["Edam","Noord-Holland",30],
    ["Monnickendam","Noord-Holland",40],
    ["Den Helder","Noord-Holland",25],
    ["Purmerend","Noord-Holland",25],
    ["Zaandam","Noord-Holland",20],
    ["Huissen","Gelderland",45],
    ["Terborg","Gelderland",55],
    ["Gendt","Gelderland",65],
    ["Batenburg","Gelderland",75],
    ["Maasbommel","Gelderland",75],
    ["Asperen","Gelderland",65],
    ["Heukelum","Gelderland",70],
    ["Buren","Gelderland",55],
    ["Bronkhorst","Gelderland",80],
    ["Gennep","Limburg",35],
    ["Nieuwstadt","Limburg",65],
    ["Susteren","Limburg",55],
    ["Montfort","Limburg",60],
    ["Thorn","Limburg",45],
    ["Wessem","Limburg",65],
    ["Vianen","Utrecht",35],
    ["Leerdam","Utrecht",25],
    ["Oudewater","Utrecht",40],
    ["Montfoort","Utrecht",45],
    ["IJsselstein","Utrecht",30],
    ["Wijk bij Duurstede","Utrecht",35],
    ["Rhenen","Utrecht",35],
    ["Eemnes","Utrecht",45],
    ["Echt","Limburg",35],
    ["Grave","Noord-Brabant",35],
    ["Woudrichem","Noord-Brabant",40],
    ["Ravenstein","Noord-Brabant",45],
    ["Megen","Noord-Brabant",65],
    ["Heusden","Noord-Brabant",35],
    ["Geertruidenberg","Noord-Brabant",35],
    ["Willemstad","Noord-Brabant",40],
    ["Klundert","Noord-Brabant",50],
    ["Steenbergen","Noord-Brabant",40],
    ["Zevenbergen","Noord-Brabant",40],
    ["Sint-Oedenrode","Noord-Brabant",45],
    ["Hulst","Zeeland",35],
    ["Axel","Zeeland",45],
    ["Sluis","Zeeland",35],
    ["Aardenburg","Zeeland",55],
    ["IJzendijke","Zeeland",60],
    ["Biervliet","Zeeland",65],
    ["Oostburg","Zeeland",45],
    ["Sas van Gent","Zeeland",45],
    ["Brouwershaven","Zeeland",50],
    ["Arnemuiden","Zeeland",50],
    ["Veere","Zeeland",35],
    ["Domburg","Zeeland",30],
    ["Kortgene","Zeeland",60],
    ["Tholen","Zeeland",35],
    ["Sint-Maartensdijk","Zeeland",60],
    ["Zierikzee","Zeeland",30],
    ["Blokzijl","Overijssel",45],
    ["Vollenhove","Overijssel",50],
    ["Ootmarsum","Overijssel",40],
    ["Diepenheim","Overijssel",60],
    ["Delden","Overijssel",50],
    ["Gramsbergen","Overijssel",65],
    ["Genemuiden","Overijssel",50],
    ["Hasselt","Overijssel",45],
    ["Ommen","Overijssel",35],
    ["Rijssen","Overijssel",35],
    ["Goor","Overijssel",45],
    ["Coevorden","Drenthe",35],
    ["Meppel","Drenthe",25],
    ["Hoogeveen","Drenthe",25],
    ["Emmen","Drenthe",15],
    ["Appingedam","Groningen",45],
    ["Delfzijl","Groningen",35],
    ["Winschoten","Groningen",30]
  ];

  for (const [naam,provincie,punten] of aanvullendeStedenNL) {

    const kandidaten = zoekAlle(naam).filter(record =>

      record.type === "stad" &&
      record.metadata.land === "Nederland"

    );

    if (kandidaten.length) {

      for (const record of kandidaten) {

        koppel(record,11,punten);

      }

    } else {

      const record = voegRecordToe(
        naam,
        "stad",
        [],
        {
          land: "Nederland",
          continent: "EU",
          provincie
        }
      );

      koppel(record,11,punten);

    }

  }

  /* ==========================================================
     85. HEDENDAAGSE STEDELIJKE PLAATSEN

     Historische stadsrechten zijn niet de enige
     maatstaf voor het hedendaagse begrip stad.
  ========================================================== */

  const moderneStedenNL = [
    ["Veenendaal","Utrecht",25],
    ["Drachten","Friesland",25],
    ["Heerenveen","Friesland",25],
    ["Hoofddorp","Noord-Holland",25],
    ["Emmeloord","Flevoland",35],
    ["Uden","Noord-Brabant",30],
    ["Veghel","Noord-Brabant",35],
    ["Veldhoven","Noord-Brabant",30],
    ["Venray","Limburg",35],
    ["Hoogezand","Groningen",40],
    ["Stadskanaal","Groningen",35],
    ["Veendam","Groningen",35],
    ["Brunssum","Limburg",35]
  ];

  for (const [naam,provincie,punten] of moderneStedenNL) {

    const kandidaten = zoekAlle(naam).filter(record =>

      record.metadata.land === "Nederland" &&
      record.metadata.provincie === provincie &&
      ["stad","dorp"].includes(record.type)

    );

    if (kandidaten.length) {

      for (const record of kandidaten) {

        koppel(record,11,punten);

      }

    } else {

      const record = voegRecordToe(
        naam,
        "stad",
        [],
        {
          land: "Nederland",
          continent: "EU",
          provincie
        }
      );

      koppel(record,11,punten);

    }

  }

  /* ==========================================================
     86. BELGISCHE STEDEN EN ALTERNATIEVE NAMEN
  ========================================================== */

  registreerPlaatsenBE("Henegouwen", `
    Bergen=Mons|15|15,50
    Beaumont|40|50
  `);

  registreerPlaatsenBE("Vlaams-Brabant", `
    Halle=Hal|20|50
  `);

  registreerPlaatsenBE("Luik", `
    Hannut=Hannuit|35
    Limbourg=Limburg België|45|50
  `);

  registreerPlaatsenBE("Luxemburg", `
    Neufchâteau=Neufchateau|35
  `);

  registreerPlaatsenBE("West-Vlaanderen", `
    Lo|55|50
    Reninge|65|50
  `);

  verwachtGeldig(12, `
    Brussel;Bruxelles;Brussels;
    Antwerpen;Antwerp;Anvers;
    Gent;Ghent;Gand;
    Brugge;Bruges;
    Leuven;Louvain;
    Luik;Liège;Liege;
    Namen;Namur;
    Bergen;Mons;
    Charleroi;Hasselt;Genk;
    Oostende;Ostend;
    Mechelen;Malines;
    Kortrijk;Courtrai;
    Ieper;Ypres;
    Aalst;Dendermonde;
    Sint-Niklaas;Turnhout;
    Doornik;Tournai;
    Dinant;Spa;Malmedy;
    Eupen;Aarlen;Arlon;
    Bastenaken;Bastogne;
    Durbuy;Bouillon;
    Tongeren;Sint-Truiden;
    Roeselare;Waregem;
    Blankenberge;Nieuwpoort
  `);

  verwachtOngeldig(12, `
    Amsterdam;Rotterdam;Parijs;
    Londen;Berlijn;Keulen;
    Vlaanderen;Wallonië;
    België;Nederland;
    Noord-Holland;Waals-Brabant;
    Noordzee;Schelde;Maas
  `);

  verwachtPunten(12,"Brussel",10);
  verwachtPunten(12,"Antwerpen",10);
  verwachtPunten(12,"Gent",10);
  verwachtPunten(12,"Brugge",10);

  /* ==========================================================
     87. NEDERLANDSE STREKEN
  ========================================================== */

  registreerObjecten("streek", `
    Veluwe=De Veluwe|10|50
    Achterhoek=De Achterhoek|10|50
    Twente|10|50
    Betuwe=De Betuwe|15|50
    Salland|25|50
    Liemers=De Liemers|35
    Gelderse Vallei|30|50
    IJsselvallei|35|50
    Rijk van Nijmegen|35|50
    Land van Maas en Waal|40|50
    Bommelerwaard|40
    Tielerwaard|50
    Neder-Betuwe|45
    Over-Betuwe|45
    Ooijpolder|40|50
    Duffelt|65
    Montferland|35|50
    Graafschap=De Graafschap|40|50
    Noord-Veluwe|30|50
    Zuid-Veluwe|35|50
    Veluwezoom|25|36,50
    Kop van Overijssel|30|50
    Vechtdal|25|50
    Reggedal|45|50
    IJsseldelta|40|50
    Noordoost-Twente|35|50
    Sallandse Heuvelrug|30|36,50
    Weerribben-Wieden|35|36,50
    De Wieden|40|36,50
    De Weerribben|35|36,50
    Ronde Venen|35
    Utrechtse Heuvelrug|20|36,50
    Kromme Rijnstreek|40|50
    Lopikerwaard|45
    Vechtstreek|30|50
    Eemland|40
    Het Gooi=Gooi|15|50
    Eemvallei|45
    Groene Hart=Het Groene Hart|15|50
    Bollenstreek=Duin- en Bollenstreek|15|50
    Rijnstreek|40
    Haaglanden|30
    Westland=Het Westland|25
    Midden-Delfland|35|50
    Delfland|40
    Krimpenerwaard|30|50
    Alblasserwaard|30|50
    Vijfheerenlanden|35
    Drechtsteden|25
    Hoeksche Waard|30|50
    Voorne-Putten|35|50
    Goeree-Overflakkee|30|50
    Rijnmond|25
    Waterland|25|50
    Zaanstreek=De Zaanstreek|20|50
    Kennemerland|25|50
    Zuid-Kennemerland|30|36,50
    West-Friesland=West Friesland|20|50
    Kop van Noord-Holland|25|50
    Wieringermeer|35
    Schermer|40|50
    Beemster=De Beemster|25|50
    Purmer=De Purmer|40
    Haarlemmermeer|25
    Zeeuws-Vlaanderen=Zeeuws Vlaanderen|15|50
    Walcheren|20|50
    Zuid-Beveland|25|50
    Noord-Beveland|30|50
    Schouwen-Duiveland|25|50
    Tholen|30|50
    Sint Philipsland|40
    Zak van Zuid-Beveland|45|50
    Brabantse Kempen=De Brabantse Kempen|25|50
    Meierij van 's-Hertogenbosch=Meierij|40
    Land van Cuijk|30|50
    Land van Heusden en Altena|35|50
    Baronie van Breda=De Baronie van Breda|35
    Langstraat=De Langstraat|40
    De Peel=Peel|20|50
    Groote Peel=De Groote Peel|30|36,50
    Strabrechtse Heide|45|36,50
    West-Brabant|20
    Midden-Brabant|25
    Oost-Brabant|25
    Noord-Limburg|20|50
    Midden-Limburg|25|50
    Zuid-Limburg|10|50
    Limburgse Heuvelland=Heuvelland Limburg|20|50
    Maasduinen=De Maasduinen|25|36,50
    Maasvallei|30|50
    Mijnstreek Limburg|40
    Parkstad Limburg|30
    Mergelland|35|50
    Graetheide|50
    Grensmaas|40|50
    Hondsrug=De Hondsrug|20|50
    Drents Plateau|35|50
    Drentsche Aa=Drentse Aa|25|36,50
    Dwingelderveld|25|36,50
    Bargerveen|35|36,50
    Drents-Friese Wold|30|36,50
    Veenkoloniën=Veenkolonien|30|50
    Westerwolde|30|50
    Oldambt|30|50
    Hogeland=Het Hogeland|30|50
    Westerkwartier|35|50
    Hunsingo|50
    Fivelingo|55
    Reiderland|50
    Duurswold|55
    Gorecht|60
    Middag-Humsterland|55|50
    Gaasterland|30|50
    Friese Wouden=Fryske Wâlden|30|50
    Noardlike Fryske Wâlden|50|50
    Friese Meren|20|50
    Stellingwerven=De Stellingwerven|40
    Oostergo|50
    Westergo|50
    Zevenwouden|55
    Het Bildt=Bildt|40|50
    Friese Greidhoek=Greidhoek|55
    Lauwersland|40|50
    Noordoostpolder|25|50
    Oostelijk Flevoland|35
    Zuidelijk Flevoland|35
    Flevopolder|20|50
    Waddengebied|15|50
    Waddenkust|25|50
    Friese Waddenkust|35|50
    Groningse Waddenkust|35|50
    Loonse en Drunense Duinen|25|36,50
    Maashorst=De Maashorst|35|36,50
    Kampina|45|36,50
    Oisterwijkse Bossen en Vennen|40|36,50
    Leenderbos|50|36,50
    Brabantse Wal|35|50
    Kalmthoutse Heide|40|36,50
  `, [], 45, {
    land: "Nederland",
    continent: "EU"
  });

  /* ==========================================================
     88. BELGISCHE STREKEN
  ========================================================== */

  registreerObjecten("streek", `
    Ardennen=De Ardennen=Ardennes|10|50
    Vlaamse Ardennen|20|50
    Kempen=De Kempen|15|50
    Belgische Kempen|25|50
    Antwerpse Kempen|30|50
    Limburgse Kempen|30|50
    Haspengouw=Hesbaye|25|50
    Hageland|30|50
    Pajottenland|30|50
    Vlaamse Rand|30
    Groene Gordel|35|50
    Brabantse Kouters|45
    Dijleland|40|50
    Zennevallei|40|50
    Denderstreek|30|50
    Waasland|25|50
    Meetjesland|30|50
    Leiestreek|25|50
    Scheldeland|30|50
    Vlaamse Vallei|40
    Westhoek=De Westhoek|25|50
    Belgische Westhoek|35|50
    Brugse Ommeland|30|50
    Houtland|35|50
    Heuvelland|25|50
    Vlaamse kust=Belgische kust|15|50
    Oostkust België|35|50
    Westkust België|35|50
    Vlaamse polders|30|50
    IJzervallei|35|50
    Mandelstreek|45
    Condroz|30|50
    Famenne|35|50
    Calestienne|60|50
    Gaume=Belgische Lotharingen|40|50
    Hoge Venen=Hautes Fagnes=Hohes Venn|20|36,50
    Land van Herve=Pays de Herve|25|50
    Land van Namen|45
    Pays de Liège|45
    Borinage=De Borinage|35|50
    Entre-Sambre-et-Meuse|45|50
    Fagne|45|50
    Thiérache|50|50
    Semoisvallei|30|50
    Ourthevallei|30|50
    Amblèvevallei|40|50
    Lessevallei|35|50
    Oostkantons=Ostbelgien|25|50
    Duitstalig België|30|50
    Voerstreek=De Voerstreek|25|50
    Maasland België|30|50
    Maasvallei België|30|50
    Limburgs Maasland|35|50
    Rupelstreek|35|50
    Klein-Brabant|35|50
    Vlaamse ruit=Vlaamse Ruit|40
    Tournaisis|45
    Pays des Collines|40|50
    Picardisch Wallonië=Wallonie picarde|40|50
    Centre Henegouwen|45
  `, [], 45, {
    land: "België",
    continent: "EU"
  });

  /* ==========================================================
     89. NEDERLANDSE RIVIEREN
  ========================================================== */

  registreerObjecten("rivier", `
    Rijn=Rhine=Rhein|10|50
    Maas=Meuse|10|50
    Waal|10|50
    IJssel=Gelderse IJssel|10|50
    Lek|15|50
    Nederrijn=Neder-Rijn|20|50
    Oude Rijn|20|50
    Kromme Rijn|30|50
    Vecht=Utrechtse Vecht|20|50
    Overijsselse Vecht=Vechte|25|50
    Amstel|15|50
    Rotte|25|50
    Schie|30|50
    Delftse Schie|40
    Rotterdamse Schie|45
    Delfshavense Schie|50
    Hollandse IJssel=Hollandsche IJssel|20|50
    Gelderse IJssel|20|50
    Nieuwe Maas|20|50
    Oude Maas|20|50
    Bergsche Maas=Bergse Maas|25|50
    Afgedamde Maas|30|50
    Nieuwe Merwede|30|50
    Boven-Merwede=Boven Merwede|35|50
    Beneden-Merwede=Beneden Merwede|35|50
    Noord=De Noord|35|50
    Dordtsche Kil=Dordtse Kil|40
    Spui=Het Spui|40
    Amer|30|50
    Donge|35|50
    Dommel=De Dommel|25|50
    Aa Brabant=Brabantse Aa|35|50
    Dieze|40|50
    Reusel|40|50
    Beerze|40|50
    Kleine Beerze|45
    Grote Beerze|45
    Esschestroom|55
    Run=De Run|55
    Tongelreep|40|50
    Keersop|50|50
    Sterkselse Aa|50
    Kleine Dommel|35|50
    Grote Dommel|45
    Strijper Aa|55
    Buulder Aa|55
    Goorloop|45
    Astense Aa|45
    Bakelse Aa|50
    Esperloop|60
    Snelle Loop|55
    Leij|40
    Nieuwe Leij|45
    Oude Leij|50
    Poppelsche Leij=Poppelse Leij|55
    Rovertsche Leij=Rovertse Leij|55
    Mark=De Mark|25|50
    Dintel|35|50
    Vliet=Roosendaalse Vliet|40
    Steenbergse Vliet|45
    Kleine Aa West-Brabant|55
    Merkske=Het Merkske|45|50
    Aa of Weerijs|40|50
    Bijloop|55
    Turfvaart|50
    Bavelse Leij|55
    Chaaamse Beken=Chaamse Beken|65
    Raam=De Raam|40
    Graafsche Raam=Graafse Raam|45
    Lage Raam|50
    Hoge Raam|50
    Sint Anthonisloop|60
    Oeffeltse Raam|55
    Tovensche Beek|60
    Hertogswetering|50
    Hooge Raam|50
    Niers|30|50
    Swalm=De Swalm|35|50
    Roer=Rur|25|50
    Geul=De Geul|20|50
    Gulp=De Gulp|30|50
    Jeker=Geer|30|50
    Geleenbeek|35|50
    Rode Beek|40|50
    Vloedgraaf|45
    Molenbeek Limburg|45
    Tungelroyse Beek|40|50
    Leukerbeek|55
    Itterbeek|45
    Uffelse Beek|55
    Haelense Beek|45
    Neerbeek|40
    Leubeek|55
    Zelsterbeek|55
    Eckeltse Beek|55
    Looise Graaf|60
    Heukelomse Beek|60
    Aalsbeek|55
    Everlose Beek|50
    Groote Molenbeek=Grote Molenbeek|45
    Kabroekse Beek|55
    Lollebeek|55
    Oostrumse Beek|50
    Loobeek|50
    Oostrumsche Beek|55
    Putbeek|55
    Pepinusbeek|55
    Worm=Wurm|40
    Anselderbeek|55
    Selzerbeek|50
    Eyserbeek|45
    Sinselbeek|60
    Mechelderbeek|55
    Oude IJssel|20|50
    Berkel|25|50
    Schipbeek|30|50
    Buurserbeek|30|50
    Slinge|35|50
    Boven-Slinge=Boven Slinge|40|50
    Baakse Beek|40|50
    Veengoot|40
    Groenlose Slinge|40|50
    Heksenlaak|55
    Leerinkbeek|50
    Bolksbeek|50
    Dortherbeek|50
    Eefse Beek|45
    Dommerbeek|55
    Voorsterbeek|45
    Fliert=De Fliert|50
    Grote Wetering Veluwe|45
    Nieuwe Wetering Veluwe|50
    Grift=Apeldoornse Grift|30
    Ugchelse Beek|45
    Eerbeekse Beek|45
    Renkumse Beek|40|50
    Heelsumse Beek|45
    Leuvenumse Beek|35|50
    Hierdense Beek|35|50
    Staverdense Beek|45
    Tongerense Beek|45
    Verloren Beek|45
    Smallertse Beek|45
    Wisselse Beek|50
    Klaarbeek|45
    Vlasbeek|55
    Puttenerbeek|55
    Schuitenbeek|45
    Veldbeek|50
    Beekhuizense Beek|45
    Rozendaalse Beek|45
    Jansbeek|35
    Sint-Jansbeek|40
    Aaltense Slinge|45
    Regge|25|50
    Boven-Regge|40
    Midden-Regge|40
    Beneden-Regge|40
    Dinkel|25|50
    Bovendinkel|40
    Beneden-Dinkel|40
    Glanerbeek|45
    Ruhenbergerbeek|50
    Elsbeek|50
    Linderbeek|45
    Beneden-Randbeek|60
    Azelerbeek|45
    Oelerbeek|45
    Hagmolenbeek|50
    Hegebeek|50
    Rutbeek|45
    Boekelerbeek|50
    Hagbeek|55
    Deurningerbeek|45
    Gammelkerbeek|50
    Saasvelderbeek|50
    Bornse Beek|45
    Loolee|40
    Azelerbeek|45
    Doorbraak=De Doorbraak|40
    Lolee|45
    Eksosche Aa=Eksosche A|65
    Reest=De Reest|25|50
    Lutterhoofdwijk|50
    Meppelerdiep|30|50
    Wold Aa|35|50
    Oude Vaart Drenthe|40
    Oude Diep|40
    Oude Diepje|50
    Drentsche Aa=Drentse Aa|20|50
    Schipborgsche Diep|45
    Oudemolensche Diep|45
    Loonerdiep|40
    Taarlosche Diep|45
    Gasterensche Diep|40
    Rolderdiep|40
    Andersche Diep|45
    Amerdiep|45
    Anreeperdiep|50
    Deurzerdiep|45
    Ruimsloot|55
    Zeegserloopje|55
    Anloërdiepje|50
    Westerdiep|45
    Oostervoortsche Diep|50
    Groote Masloot|50
    Peizerdiep|35|50
    Lieversche Diep|45
    Eelderdiep|40
    Steenbergerloop|55
    Slokkert=De Slokkert|45
    Grote Diep|45
    Kleine Diep|50
    Leekster Hoofddiep|45
    Dwarsdiep|40
    Oude Riet=Oude Ried|45
    Lauwers=De Lauwers|30|50
    Reitdiep|25|50
    Hunze=De Hunze|25|50
    Oostermoerse Vaart|40
    Voorste Diep|40
    Achterste Diep|45
    Drentsche Diep|40
    Westerwoldse Aa=Westerwoldsche Aa|30|50
    Ruiten Aa|35|50
    Mussel Aa|40|50
    Pekel Aa|40
    Eems=Ems|15|50
    Boorne=Boarn|30|50
    Tjonger=Kuunder=Tsjonger|25|50
    Linde=Lende|25|50
    Koningsdiep=Boarn|35|50
    Dokkumer Ee=Dokumer Ie|30|50
    Ee=Ie|35|50
    Zwette=Swette|35|50
    Wijde Ee=Wite Ie|45
    Smalle Ee=Smelle Ie|45
    Lauwersmeergebied Lauwers|50
  `, [], 45, {
    land: "Nederland",
    continent: "EU"
  });

  /* ==========================================================
     90. BELGISCHE RIVIEREN
  ========================================================== */

  registreerObjecten("rivier", `
    Schelde=Escaut=Scheldt|10|50
    Maas=Meuse|10|50
    Leie=Lys|15|50
    IJzer=Yser|20|50
    Dender=Dendre|20|50
    Dijle=Dyle|20|50
    Zenne=Senne|20|50
    Demer|20|50
    Rupel|25|50
    Nete|20|50
    Grote Nete|25|50
    Kleine Nete|25|50
    Sambre=Samber|20|50
    Ourthe|15|50
    Amblève=Ambleve|25|50
    Lesse|20|50
    Semois=Semoy|20|50
    Vesder=Vesdre|30|50
    Geul=Gueule|30|50
    Gulp=Galoppe|40
    Jeker=Geer|30|50
    Voer=Fouron|40
    Berwijn=Berwinne|40|50
    Our|35|50
    Sauer=Sûre=Sure|30|50
    Viroin|35|50
    Eau Noire|40|50
    Eau Blanche|40|50
    Houille|40|50
    Hermeton|40|50
    Molignée=Molignee|40|50
    Bocq|35|50
    Samson|40|50
    Burnot|45
    Molignette|55
    Flavion|45
    Ry de Vesse|55
    Leffe|40
    Yssche=IJse|35|50
    Lasne=Laan|35|50
    Argentine|45
    Nethen|40
    Train|40
    Gete=Gette|30|50
    Grote Gete=Grande Gette|35|50
    Kleine Gete=Petite Gette|35|50
    Velpe|40|50
    Winge|35|50
    Motte|40
    Begijnenbeek|45
    Herk|35|50
    Mombeek|40
    Melsterbeek|40|50
    Cicindria|50
    Molenbeek Haspengouw|50
    Zwarte Beek|30|50
    Dommel=De Dommel|25|50
    Warmbeek|35|50
    Abeek|35|50
    Itterbeek|40|50
    Bosbeek|40|50
    Zanderbeek|45
    Kikbeek|45|50
    Asbeek|50
    Lossing|45
    Witbeek|45
    Uffelse Beek|50
    Jabeek|55
    Gulpbeek|50
    Veurs|45|50
    Noorbeek|50
    Magne|45
    Bolland|45
    Hoëgne=Hoegne|35|50
    Wayai|40
    Statte|45
    Sawe|45
    Helle|35|50
    Soor|40|50
    Gileppe|35|50
    Getzbach|45
    Hill=Helle|40
    Warche|35|50
    Warchenne|45
    Bayehon|40|44,50
    Trôs Marets=Trôs-Marets|45|50
    Eau Rouge|30|50
    Salm|35|50
    Lienne|35|50
    Chavanne|45
    Chevron|45
    Bodeux|45
    Roannay|45
    Rahier|50
    Ninglinspo|35|50
    Chefna|45|50
    Aisne|35|50
    Lembrée=Lembree|40|50
    Néblon=Neblon|40|50
    Hoyoux|35|50
    Triffoy|45
    Bonne|45
    Solières|45
    Flône=Flone|45
    Fond d'Oxhe|50|50
    Ourthe occidentale=Westelijke Ourthe|40|50
    Ourthe orientale=Oostelijke Ourthe|40|50
    Laval|45
    Bronze|45
    Hérou=Herou|45
    Wamme|35|50
    Lhomme=Lomme|35|50
    Masblette|40|50
    Lomme de Mirwart|45
    Almache|40|50
    Biran|45
    Wimbe|40|50
    Hilan|50
    Vachaux|55
    Hileau|45
    Wimbe de Lavaux|50
    Vierre|35|50
    Rulles|35|50
    Vire|40|50
    Ton|35|50
    Chiers|35|50
    Messancy|40
    Moulaine|45
    Attert|35|50
    Sûre de Martelange|40|50
    Wiltz|40|50
    Clerve=Clerve|45|50
    Woltz|45
    Bleid|50
    Rabais|45
    Mellier|45
    Anlier|45
    Ruisseau de la Munoch|55
    Basseille|50
    Laval de Sainte-Ode|45
    Mandel|30|50
    Heulebeek|35
    Gaverbeek|40
    Oude Leie|35|50
    Douvebeek=Douve|40
    Kemmelbeek|35
    Grote Kemmelbeek|40
    Kleine Kemmelbeek|45
    Ieperlee|35|50
    Zillebekevijverbeek|55
    Steenbeek|45
    Handzamevaart=Handzamebeek|35
    Krekebeek|45
    Martjevaart|45
    Boezingegracht|50
    Poperingevaart|35
    Vleterbeek|40
    Haringebeek|50
    Grote Beverdijkvaart|45
    Bergenvaart|40
    Koolhofvaart|45
    Vladslo Ambachtvaart|55
    Moerdijkvaart|45
    Blankenbergse Vaart|40
    Lisseweegse Vaart|40
    Noordede|40
    Zuidervaartje|45
    Rivierbeek|35|50
    Waardammebeek|40
    Hertsbergebeek|45
    Kerkebeek|40
    Ede=Eede|40
    Lieve=De Lieve|30
    Kale=De Kale|35
    Oude Kale|35|50
    Nieuwe Kale|40
    Poekebeek|40
    Neerbeek Oost-Vlaanderen|50
    Zeverenbeek|50
    Zwalm|25|50
    Molenbeek-Zwalm|40
    Maarkebeek|35|50
    Rone=De Rone|45
    Molenbeek Ronse|40
    Traveinsbeek|50
    Bellebeek|35
    Mark Dender=Markrivier|35|50
    Molenbeek-Ter Erpenbeek|45
    Molenbeek-Graadbeek|45
    Beverbeek|45
    Vondelbeek|40
    Grote Molenbeek Vlaams-Brabant|45
    Kleine Molenbeek Vlaams-Brabant|50
    Vliet Rupel|40
    Zielbeek|50
    Barbierbeek|40
    Durme|20|50
    Moervaart|30|50
    Zuidlede|35
    Stekense Vaart|35
    Molenbeek Waasland|45
    Kleine Durme|35
    Vrouwenhofbeek|55
    Aa Antwerpen|30|50
    Wamp|35
    Witte Nete|35
    Zwarte Nete|35
    Desselse Nete|40
    Breiloop|45
    Rode Loop|45
    Voorste Nete|45
    Achterste Nete|45
    Molenbeek Antwerpen|40
    Laak|35
    Grote Laak|35
    Kleine Laak|40
    Grote Schijn|30|50
    Klein Schijn|35
    Antitankgracht|35
    Laarse Beek|40
    Bollaak|40
    Tappelbeek|40
    Kleine Beek Antwerpen|50
    Mark Antwerpen|35|50
    Merkske|40|50
    Aa Weerijs|40
    Weerijsbeek|45
    Molenbeek Hoogstraten|45
    Mehaigne|30|50
    Burdinale|35|50
    Yerne|45
    Roua|45
    Geer van Waremme|45
    Kleine Gete van Hannuit|50
    Orneau|35|50
    Ligne|40
    Ernage|45
    Lonzée|45
    Hain|35
    Samme|35
    Sennette=Zennette|35
    Thines|40
    Thisnes|45
    Brainette|45
    Haine=Hene|25|50
    Trouille|35|50
    Honnelle|35|50
    Grande Honnelle=Grote Honnelle|40
    Petite Honnelle=Kleine Honnelle|40
    Hogneau|45
    Aunelle|45
    Rhonelle|45
    Anneau|45
    Grande Gette|35
    Grande Honnelle|40
    Grande Haye|50
    Rieu de Barges|50
    Rieu d'Amour|45
    Rieu de Maulde|50
    Rieu de Barge|50
    Rieu de Templeuve|50
    Rieu de Warchin|45
    Rieu de Tournai|50
    Espierres=Spierebeek|40
    Rhosnes=Ronsebeek|45
  `, [], 45, {
    land: "België",
    continent: "EU"
  });

  /* ==========================================================
     91. NEDERLANDSE MEREN
  ========================================================== */

  registreerObjecten("meer", `
    IJsselmeer|10|50
    Markermeer|10|50
    Veluwemeer|15|50
    Wolderwijd|25|50
    Nuldernauw|30|50
    Nijkerkernauw|35|50
    Eemmeer|25|50
    Gooimeer|20|50
    IJmeer|20|50
    Drontermeer|25|50
    Vossemeer|35|50
    Ketelmeer|25|50
    Zwarte Meer|30|50
    Lauwersmeer|20|36,50
    Sneekermeer=Snitser Mar|15|50
    Tjeukemeer=Tsjûkemar|20|50
    Slotermeer=Sleattemer Mar|25|50
    Heegermeer=Hegemer Mar|20|50
    Fluessen=De Fluezen|25|50
    Morra=De Morra|35|50
    Grote Brekken=Grutte Brekken|35|50
    Kleine Brekken=Lytse Brekken|40|50
    Koevordermeer=Kûfurd|35|50
    Langweerder Wielen=Langwarder Wielen|30|50
    Witte Brekken|40|50
    Zwarte Brekken|40|50
    Oudegaaster Brekken=Aldegeaster Brekken|40|50
    Oudhof=It Aldhôf|45
    Goëngarijpsterpoelen=Goaiïngarypster Puollen|40
    Terkaplesterpoelen|45
    Akmarijpsterpoel|50
    Zoutpoel|50
    Modderige Bol|55
    Jentjemeer=Jentjemar|55
    Botmeer=Botmar|45
    Pikmeer=Pikmar|25|50
    Wijde Ee=Wide Ie|35|50
    Peanster Ee|45|50
    Veenhoopstermeer|55
    Bergumermeer=Burgumer Mar|25|50
    Leien=De Leien|35|50
    Eernewoudster Wijde=Earnewâldster Wiid|40|50
    Saiterpetten|45|50
    Princenhof=Prinsenhof|30|50
    Grutte Krite|45
    Grutte Wielen=Grote Wielen|30|50
    Kleine Wielen=Lytse Wielen|35|50
    Houtwiel|40|50
    Jan Durkspolder|45|50
    Nannewiid=Nannewijd|35|50
    Oosterschar|45|50
    Brandemeer|35|50
    Rottige Meente|40|36,50
    Leekstermeer|25|50
    Paterswoldsemeer=Paterswoldse Meer|25|50
    Hoornsemeer|30|50
    Hoornseplas|35|50
    Zuidlaardermeer|25|50
    Schildmeer|30|50
    Oldambtmeer|30|50
    Hondshalstermeer|40|50
    Botjes Zandgat|45
    Meerwijck|35|50
    De Leijen Drenthe|45
    Baggelhuizerplas|45|50
    Grote Rietplas|35|50
    Kleine Rietplas|40|50
    Ermerstrand|35|50
    Schoonhovenplas|45
    Gasselterveld|30|50
    't Nije Hemelriek=Het Nije Hemelriek|35|50
    Loosdrechtse Plassen|15|50
    Vinkeveense Plassen|15|50
    Nieuwkoopse Plassen|20|36,50
    Reeuwijkse Plassen|20|50
    Langeraarse Plassen|30|50
    Kagerplassen=Kaag|20|50
    Braassemermeer|25|50
    Westeinderplassen|20|50
    Ankeveense Plassen|30|50
    Spiegelplas|30|50
    Kortenhoefse Plassen|35|50
    Wijde Blik|35|50
    Naardermeer|20|36,50
    Horstermeer|35
    Botshol|35|36,50
    Maarsseveense Plassen|25|50
    Henschotermeer|25|50
    Haarrijnseplas|30|50
    Strijkviertelplas|35
    Plas Laagraven|40
    Nedereindse Plas|40
    Gravenbol|35|50
    Gouden Ham=De Gouden Ham|30|50
    Rhederlaag|30|50
    Bussloo|20|50
    Zeumeren|30|50
    Zandenplas|35|50
    Heerderstrand|35|50
    Kievitsveld|35|50
    Berendonck|25|50
    Groene Heuvels|30|50
    Wylerbergmeer|35|50
    Mookerplas|25|50
    Kraaijenbergse Plassen|25|50
    Lithse Ham|35|50
    Zandmeren|35|50
    Zilverstrand|40
    Almeerderstrand|30|50
    Weerwater|25|50
    Noorderplassen|30|50
    Leeghwaterplas|35
    Beatrixparkplas Almere|45
    Bovenwater|30|50
    Oostvaardersplassen|15|36,50
    Lepelaarplassen|35|36,50
    Harderbroek|45|36,50
    Kinselmeer|30|50
    Nieuwe Meer|20|50
    Sloterplas|20|50
    Gaasperplas|20|50
    Ouderkerkerplas|25|50
    Amstelmeer|25|50
    Alkmaardermeer|25|50
    Uitgeestermeer|25|50
    Geestmerambacht|30|50
    Zwaansmeer|40
    Jagersplas|35
    Twiske=Het Twiske|25|50
    Grote Stootersplas|40
    Noorder IJplas|30
    Zuider IJplas|35
    Toolenburgerplas|35
    Haarlemmermeerse Bosplas|35
    Meer van Luna|35|50
    Oosterdel|40|50
    Westerdel|45
    Lutjestrand|40|50
    Den Oeverse Voorhaven|50
    Veerse Meer|15|50
    Grevelingenmeer=Grevelingen|15|50
    Zoommeer|30|50
    Volkerak|25|50
    Haringvliet|15|50
    Hollands Diep|20|50
    Binnenschelde|30|50
    Markiezaatsmeer|30|36,50
    Oostvoornse Meer|25|50
    Brielse Meer|25|50
    Bernisse|30|50
    Kralingse Plas|20|50
    Bergse Voorplas|25|50
    Bergse Achterplas|25|50
    Zevenhuizerplas|25|50
    Rottemeren|25|50
    Bleiswijkse Zoom|35|50
    Dobbeplas|35|50
    Delftse Hout|30|50
    Grote Plas Delft|35|50
    Vlietland|25|50
    Valkenburgse Meer|25|50
    Joppe=Het Joppe|35
    Oosterduinse Meer|35|50
    Valkenburgse Plas|35
    Madestein|30|50
    Krabbeplas|30|50
    Broekpolderplas|40
    Surfplas Vlaardingen|40
    Waalboezem|40
    Waalplas|45
    Devel|35|50
    Binnenbedijkte Maas=Binnenmaas|25|50
    Spuiplas|40
    Donkse Laagten|40|36,50
    Merwelanden|35|50
    Wantij|30|50
    Biesbosch spaarbekkens|35|50
    De Gijster|40
    Honderd en Dertig|45
    Petrusplaat|45
    Galderse Meren|25|50
    Asterdplas|35
    Kraaijenbergse Plassen|25|50
    IJzeren Man Vught|25|50
    IJzeren Man Weert|30|50
    Oosterplas|30|50
    Zuiderplas|30|50
    Engelermeer|30|50
    Ertveldplas|35
    Rosmalense Plas|35
    Heeswijkse Plas|40
    Geffense Plas|35|50
    Hemelrijk|35|50
    De Kuil Prinsenbeek|40
    Surae|40|50
    Blauwe Meer Loon op Zand|40
    Leemputten Udenhout|40|50
    Beekse Bergen meer|30|50
    E3 Strand|30|50
    Aquabest|30|50
    Landsard|40
    Karpendonkse Plas|30|50
    IJzeren Man Eindhoven|35|50
    Hanevoetplas|45
    Langspier|40|50
    Oisterwijkse Vennen|25|50
    Groot Kolkven|40|50
    Voorste Goorven|45|50
    Achterste Goorven|45|50
    Van Esschenven|45|50
    Brandven|45|50
    Brouwkuip|50
    Choorven|50
    Belversven|40|50
    Huisvennen|40|50
    Zwartven|45
    Kogelvangersven|50
    Beuven|35|50
    Grafven|45
    Starven|45
    Waschven|45
    Meerven|45
    Witven|45
    Ringselven|40|50
    De Banen|40|50
    Sarsven|40|50
    Groote Peelvennen|40|50
    Maasplassen|15|50
    Leukermeer|25|50
    Reindersmeer|25|50
    Mookerplas|25|50
    Grote Hegge|30|50
    Lange Vlieter|30|50
    Boschmolenplas|30|50
    Polderveld|35
    Oolderplas|25|50
    Ooldergreend|35|50
    Asseltse Plassen|25|50
    Heelderpeel|30|50
    Dilkensplas|40|50
    Molenplas|35|50
    Bungalowpark De Leistert plas|45
    Grote Peel Meerbaansblaak|45|50
    Bergerheide vennen|45|50
    Driessenven|40|50
    Eendenmeer|40|50
    Pikmeeuwenwater|45|50
    Ravenvennen|35|50
    Zwart Water Venlo|35|50
    Venkoelen|40|50
    De Hamert vennen|40|50
  `, [], 45, {
    land: "Nederland",
    continent: "EU"
  });

  /* ==========================================================
     92. BELGISCHE MEREN EN STUWMEREN
  ========================================================== */

  registreerObjecten("meer", `
    Meren van de Eau d'Heure=Lacs de l'Eau d'Heure|25|50
    Meer van Plate Taille=Lac de la Plate Taille|35|50
    Meer van Eau d'Heure|35|50
    Meer van Falemprise=Lac de Falemprise|45|50
    Meer van Féronval=Lac de Feronval|50|50
    Meer van Ri Jaune=Lac du Ri Jaune|50|50
    Meer van Robertville=Lac de Robertville|30|50
    Meer van Bütgenbach=Lac de Bütgenbach|30|50
    Meer van Eupen=Weserstausee|30|50
    Meer van Gileppe=Lac de la Gileppe|35|50
    Meer van Nisramont=Lac de Nisramont|35|50
    Meer van Genval=Lac de Genval|30|50
    Meer van Warfaaz=Lac de Warfaaz|40|50
    Meer van Vielsalm=Lac des Doyards|35|50
    Meer van Chérapont=Lac de Cherapont|45|50
    Meer van Neufchâteau=Lac de Neufchâteau|35|50
    Meer van Rabais=Lac de Rabais|40|50
    Meer van Conchibois=Lac de Conchibois|45|50
    Meer van Bambois=Lac de Bambois|35|50
    Meer van Virelles=Étang de Virelles|35|50
    Meer van Roly=Étangs de Roly|45|50
    Meer van Donk=Donkmeer|20|50
    Schulensmeer=Schulens Meer|25|50
    Paalse Plas|30|50
    Zilvermeer=Het Zilvermeer|25|50
    Zilverstrand Mol|30|50
    Rauwse Meer|40|50
    Miramar Mol|40|50
    Put van Rauw|45
    De Maat waterplassen|40|50
    De Most waterplassen|45|50
    Molse Meren|25|50
    Grote Vijver Mechelen|35|50
    Kleine Vijver Mechelen|40
    Hazewinkel|25|50
    De Bocht Willebroek|35|50
    Hombeekse Plas|40
    Eglegemvijver|35|50
    Broek De Naeyer|40|50
    Hofstade vijvers|30|50
    Meerdalwoud vijvers|45
    Zoet Water Oud-Heverlee|35|50
    Abdij van Park vijvers|35|50
    Vijvers van Bellefroid|45
    Vijvers van Tervuren|30|50
    Grote Vijver Tervuren|35
    Kleine Vijver Tervuren|40
    Mellaertsvijvers=Vijvers van Mellaerts|35|50
    Vijvers van Bosvoorde|40|50
    Vijvers van Elsene=Étangs d'Ixelles|30|50
    Meer van het Ter Kamerenbos|35|50
    Meer van het Koning Boudewijnpark|45
    Vijvers van Groenendaal|35|50
    Vijvers van het Zoniënwoud|35|50
    De Gavers Harelbeke|25|50
    De Gavers Geraardsbergen|25|50
    Blaarmeersen|20|50
    Watersportbaan Gent|25|50
    Damslootmeer|35|50
    Damvallei vijvers|35|50
    Nieuwdonk|30|50
    Berlare Broek vijvers|40|50
    Putten van Niel|40|50
    De Ster Sint-Niklaas|25|50
    Puyenbroeck vijvers|30|50
    Kreken van Assenede|35|50
    Boerekreek=Boerenkreek|35|50
    Oostpolderkreek|45
    Roeselarekreek|45
    Molenkreek|45
    Hollandersgatkreek|45
    Grote Geul|40|50
    Kleine Geul|45
    Grote Kreek|45
    Kleine Kreek|45
    Zwinmeer|40|50
    Spuikom Oostende|25|50
    Maria-Hendrikapark vijvers|35|50
    Minnewater|25|50
    Boudewijnpark vijver|35
    Damse Vaart vijvers|40
    Ryckevelde vijvers|40
    Rode Dopheideven|50
    Stropersbos vennen|45|50
    De Blankaart=Blankaartvijver|30|36,50
    Zillebekevijver|30|50
    Dikkebusvijver|30|50
    Bellewaerdevijver|35|50
    Verdronken Weide|35|50
    De Palingbeek vijvers|40|50
    Vijvers van Bokrijk|30|50
    Vijvergebied Midden-Limburg|30|36,50
    De Wijers=Wijers|25|36,50
    Platwijers|35|50
    Tommelen|40|50
    De Maten vijvers|35|36,50
    Hengelhoef vijvers|30|50
    Kelchterhoef vijvers|30|50
    Molenheide vijvers|35|50
    De Plas Houthalen|35|50
    Heerenlaak|30|50
    Maasplassen België|25|50
    Spaanjerd|30|50
    Dilkensplas België|35|50
    Bichterweert|40|50
    Negenoord|35|36,50
    Kerkeweerd|40|36,50
    Hochter Bampd|45|36,50
    Mechelse Heide vennen|35|50
    Ven onder de Berg|45|50
    Ruwmortelven|45|50
    Aspermansvijver|50
    Groot Ven Kalmthout|40|50
    Putse Moer|35|50
    Stappersven|35|50
    Van Ganzenven|45|50
    Drielingenven|45|50
    Biezenkuilen|45|50
    Withoefse Heide vennen|45|50
    Kalmthoutse Heide vennen|35|50
    Turnhouts Vennengebied|35|36,50
    Zwart Water Turnhout|40|50
    Grote Klotteraard|45|50
    Kleine Klotteraard|45|50
    Haverven|45|50
    Koeiven|45|50
    Zandven|45|50
    Roodven|45|50
    Dombergheide vennen|45|50
    Landschap De Liereman vennen|40|36,50
  `, [], 45, {
    land: "België",
    continent: "EU"
  });

  /* ==========================================================
     93. NEDERLANDSE EILANDEN
  ========================================================== */

  registreerObjecten("eiland", `
    Texel|10|21,50
    Vlieland|10|21,50
    Terschelling|10|21,50
    Ameland|10|21,50
    Schiermonnikoog|15|21,50
    Rottumeroog|40|21,50
    Rottumerplaat|45|21,50
    Zuiderduin|65|21
    Griend|45|21,50
    Richel=De Richel|65|21,50
    Engelsmanplaat|55|21,50
    Het Rif=Rif|65|21
    Simonszand|70|21
    Noorderhaaks=Razende Bol|55|21,50
    Neeltje Jans|25|21,50
    Noord-Beveland|25|21,50
    Walcheren|20|21,50
    Schouwen-Duiveland|25|21,50
    Tholen|30|21,50
    Sint Philipsland|35|21,50
    Goeree-Overflakkee|25|21,50
    Voorne|30|21,50
    Putten Zuid-Holland|35|21,50
    Hoeksche Waard|30|21,50
    Eiland van Dordrecht|25|21,50
    IJsselmonde|30|21,50
    Rozenburg|35|21,50
    Tiengemeten|25|21,36,50
    Hompelvoet|50|21,50
    Veermansplaat|55|21,50
    Stampersplaat|55|21,50
    Dwars in den Weg|60|21
    Mosselbank|60|21
    Kabbelaarsbank|50|21,50
    Archipel Grevelingen|65|21
    Middelplaten|55|21,50
    Haringvreter|45|21,50
    Goudplaat|55|21,50
    Schutteplaat|55|21,50
    Aardbeieneiland|55|21,50
    Spieringplaat|60|21
    Soelekerkeplaat|60|21
    Zandkreekplaat|65|21
    Schelphoek|50|21,50
    Roggenplaat|45|21,50
    Hooge Platen|45|21,50
    Hooge Springer|65|21
    Lage Springer|65|21
    Marker Wadden|30|21,36,50
    IJsseloog|45|21,50
    Pampus|20|21,50
    Vuurtoreneiland|35|21,50
    Zeeburgereiland|30|21,50
    Centrumeiland Amsterdam|40|21
    Haveneiland Amsterdam|40|21
    Steigereiland|40|21
    Buiteneiland IJburg|45|21
    Java-eiland|25|21,50
    KNSM-eiland|35|21,50
    Borneo-eiland Amsterdam|35|21
    Sporenburg|40|21
    Prinseneiland|40|21,50
    Realeneiland|45|21,50
    Bickerseiland|40|21,50
    Oostenburg|35|21,50
    Kattenburg|35|21,50
    Wittenburg|40|21,50
    Uilenburg|35|21,50
    Rapenburg Amsterdam|40|21
    Marken Amsterdam|45|21
    Oostenburger eiland|45|21
    Koudenhoorn|40|21,50
    Kaageiland|35|21,50
    De Kaag|35|21,50
    Kagerplassen eilanden|45|21
    Kevereiland|50|21
    Lakerpolder|50|21
    Faljeril|60|21
    Boterhuispolder eiland|65|21
    De Zegge eiland|55|21
    Vogeleiland Zwarte Meer|50|21,50
    Ramspol eiland|55|21
    Eiland De Dode Hond|40|21,50
    De Schelp|45|21,50
    Huizerhoef|45|21,50
    Hooft=Hooft eiland|50|21,50
    De Zegge Gooimeer|55|21
    De Ral|60|21
    De Snip|60|21
    De Kluut|50|21,50
    De Krooneend|50|21,50
    De Kwak|55|21
    De Pierland|55|21
    De Biezen|50|21,50
    De Zegge Veluwemeer|55|21
    De Rietgors|55|21
    De Grutto|55|21
    De Kwabaal|60|21
    De Winde|60|21
    De Zalm|60|21
    De Brasem|60|21
  `, [], 45, {
    land: "Nederland",
    continent: "EU"
  });

  /* ==========================================================
     94. VOORMALIGE NEDERLANDSE EILANDEN
  ========================================================== */

  registreerObjecten("voormalig eiland", `
    Urk|20|50
    Schokland|25|50
    Wieringen|30|50
    Marken|20|50
    Zuid-Beveland|25|50
    Eiland van Cadzand|40|50
    Borssele eiland|45|50
    Wolphaartsdijk eiland|45|50
    Orisant|65
    Noordstrand Nederland|80
  `, [], 45, {
    land: "Nederland",
    continent: "EU"
  });

  /* ==========================================================
     95. CARIBISCH NEDERLAND EN KONINKRIJK
  ========================================================== */

  registreerObjecten("eiland", `
    Bonaire|15|21,50
    Saba|20|21,50
    Sint Eustatius=Statia|25|21,50
    Klein Bonaire|35|21,50
    Green Island Saba|65|21
  `, [], 45, {
    land: "Nederland",
    continent: "NA",
    regio: "Caribisch Nederland"
  });

  registreerObjecten("eiland", `
    Aruba|10|21,50
    Curaçao=Curacao|10|21,50
    Klein Curaçao=Klein Curacao|30|21,50
    Sint Maarten=Saint Martin|15|21,50
  `, [], 40, {
    continent: "NA",
    regio: "Caribisch gebied"
  });

  /* ==========================================================
     96. NEDERLANDSE ZEEËN EN ZEEARMEN
  ========================================================== */

  registreerObjecten("zee", `
    Noordzee=North Sea|10|50
    Waddenzee=Wadden Sea|10|50
  `, [], 20, {
    continent: "EU"
  });

  registreerObjecten("zeearm", `
    Westerschelde|15|50
    Oosterschelde|15|50
    Eems-Dollard|30|50
    Dollard=Dollart|25|50
    Marsdiep|30|50
    Vlie|35|50
    Borndiep=Amelander Gat|40|50
    Pinkegat|45|50
    Friesche Zeegat=Friese Zeegat|40|50
    Lauwers=De Lauwers zeegat|40|50
    Schild Waddenzee|55
    Robbengat|45
    Eilanderbalg|55
    Zoutkamperlaag|50
    Westgat|45
    Oostgat|45
    Schulpengat|50
    Molengat|50
    Stortemelk|50
    Vliestroom|45
    Blauwe Slenk|45
    Inschot|50
    Scheurrak|55
    Omdraai|60
    Gat van Stompe|65
    Doove Balg=Dove Balg|50
    Texelstroom|40
    Malzwin|55
    Visjagersgaatje|60
    Amsteldiep|45
    Balgzand|40|50
    Breezand Waddenzee|45
    Waardgronden|55
    Gat van de Stier|60
    Meep|45
    Slenk|45
    Boschgat|50
    Zwarte Haan vaargeul|60
    Holwerderbalg|55
    Zuiderspruit|60
    Dantziggat|55
    Kimstergat|55
    Oosterom|45
    Terschellinger Gronden|50
    Noordmeep|50
    Zuidermeep|50
    Zuidergat Westerschelde|45
    Honte|40
    Pas van Terneuzen|45
    Everingen|45
    Middelgat|45
    Schaar van Waarde|50
    Schaar van Ossenisse|50
    Schaar van de Noord|55
    Nauw van Bath|45
    Pas van Rilland|50
    Geul van de Walvischstaart|60
    Gat van Ossenisse|50
    Roompot|30|50
    Hammen|40
    Engelsche Vaarwater|45
    Brabantsche Vaarwater|45
    Keeten|40
    Mastgat|45
    Zijpe|40
    Krabbenkreek|45
    Witte Tonnen Vlije|50
    Geul van de Roggenplaat|50
    Schelphoekgeul|55
    Oliegeul|55
    Krammer|35
  `, [], 45, {
    land: "Nederland",
    continent: "EU"
  });

  /* ==========================================================
     97. NEDERLANDSE KANALEN
  ========================================================== */

  registreerObjecten("kanaal", `
    Noordzeekanaal|10|50
    Amsterdam-Rijnkanaal=Amsterdam Rijnkanaal|10|50
    Nieuwe Waterweg|15|50
    Maas-Waalkanaal=Maas Waal kanaal|20|50
    Julianakanaal|20|50
    Twentekanaal|15|50
    Twentekanalen|20|50
    Kanaal Almelo-De Haandrik|30|50
    Kanaal Almelo-Nordhorn|30|50
    Apeldoorns Kanaal=Apeldoornse Kanaal|25|50
    Zuid-Willemsvaart|20|50
    Wilhelminakanaal|20|50
    Máximakanaal=Maximakanaal|30|50
    Beatrixkanaal|30|50
    Eindhovens Kanaal|25|50
    Kanaal Wessem-Nederweert|35|50
    Kanaal van Deurne|40|50
    Helenavaart|40|50
    Afwateringskanaal 's-Hertogenbosch-Drongelen|45
    Drongelens Kanaal|40
    Markkanaal|35|50
    Mark-Vlietkanaal|35|50
    Schelde-Rijnkanaal=Schelde Rijnverbinding|20|50
    Kanaal door Zuid-Beveland|25|50
    Kanaal door Walcheren|25|50
    Kanaal Gent-Terneuzen=Kanaal Gent Terneuzen|15|50
    Kanaal door Voorne|35|50
    Hartelkanaal|30|50
    Calandkanaal|30|50
    Beerkanaal|35|50
    Yangtzekanaal|40|50
    Europoortkanaal|40
    Brielse Gat|40
    Voedingskanaal|45
    Spuikanaal Bath|45
    Bathse Spuikanaal|45
    Kanaal door de Hoeksche Waard|50
    Merwedekanaal|20|50
    Lekkanaal|25|50
    Vaartsche Rijn=Vaartse Rijn|25|50
    Doorslag|35
    Hollandse IJssel kanaalverbinding|45
    Gouwe|20|50
    Gouwekanaal|35
    Heimanswetering|40
    Aarkanaal|35|50
    Oude Wetering|35
    Ringvaart Haarlemmermeer|20|50
    Ringvaart van de Haarlemmermeerpolder|25
    Leidsevaart=Leidse Trekvaart|30|50
    Haarlemmertrekvaart|30|50
    Haarlemmervaart|25|50
    Singelgracht|25|50
    Kostverlorenvaart|30|50
    Hugo de Grootgracht|35
    Nieuwe Vaart Amsterdam|30
    Entrepotdok|35|50
    Lozingskanaal Amsterdam|40
    Nieuwe Herengracht|35|50
    Herengracht|10|50
    Keizersgracht|10|50
    Prinsengracht|10|50
    Singel Amsterdam|15|50
    Brouwersgracht|20|50
    Leliegracht|25|50
    Bloemgracht|25|50
    Egelantiersgracht|30|50
    Lauriergracht|30|50
    Looiersgracht|35|50
    Passeerdersgracht|35|50
    Leidsegracht|25|50
    Spiegelgracht|25|50
    Reguliersgracht|25|50
    Utrechtsedwarsgracht|35
    Achtergracht|30|50
    Lijnbaansgracht|25|50
    Zwanenburgwal|30|50
    Kloveniersburgwal|25|50
    Oudezijds Voorburgwal|20|50
    Oudezijds Achterburgwal|20|50
    Nieuwezijds Voorburgwal|30
    Geldersekade|25|50
    Waalseilandsgracht|35|50
    Recht Boomssloot|35|50
    Krom Boomssloot|35|50
    Oudeschans|25|50
    Montelbaanstoren gracht|40
    Onbekendegracht|35|50
    Schippersgracht|35|50
    Rapenburgwal|40
    Markengracht|40
    Uilenburgergracht|35
    Houtkopersburgwal|35
    Nieuwe Keizersgracht|30
    Nieuwe Prinsengracht|30
    Plantage Muidergracht|25|50
    Plantage Parklaan gracht|40
    Muidergracht|35
    Dijksgracht|30
    Kattenburgervaart|35
    Wittenburgervaart|35
    Oostenburgervaart|35
    Nieuwe Achtergracht|30
    Mauritskade kanaal|35
    Weespertrekvaart|25|50
    Muidertrekvaart|30|50
    Naardertrekvaart|35|50
    Gaasp|25|50
    Smal Weesp|35|50
    Gein|25|50
    Angstel|30|50
    Winkel Utrecht|35
    Holendrecht|35
    Waver|35|50
    Bullewijk|35
    Oude Waver|40
    Boerenwetering|30
    Amstel-Drechtkanaal|35
    Drecht|30
    Tolhuissluisvaart|45
    Aar=De Aar|30
    Kromme Mijdrecht|30|50
    Bijleveld|35
    Heicop|40
    Heycop|40
    Leidse Rijn|20|50
    Oude Rijn Leiden|20|50
    Mallegatsluis kanaal|50
    Rijn-Schiekanaal=Rijn Schiekanaal|30|50
    Vliet=De Vliet|20|50
    Trekvliet|30|50
    Haagse Trekvliet|30
    Haagvliet|40
    Laakhaven|30|50
    Laakkanaal|30
    Loosduinsevaart|35
    Erasmusvaart|40
    Houtvaart|40
    Monsterse Vaart|35
    Gantel|30
    Strijpwetering|40
    Zweth|35
    Vlaardingse Vaart|30|50
    Noordvliet|35|50
    Middelvliet|35|50
    Boonervliet|35|50
    Zuidvliet|40
    Gaag|35|50
    Oostgaag|40
    Westgaag|40
    Groote Gantel|40
    Nieuwe Water|35
    Oranjekanaal Westland|35
    Oranjekanaal Drenthe|25|50
    Drentsche Hoofdvaart=Drentse Hoofdvaart|20|50
    Hoogeveensche Vaart=Hoogeveense Vaart|20|50
    Verlengde Hoogeveensche Vaart|30|50
    Noord-Willemskanaal|25|50
    Coevorden-Vechtkanaal|30|50
    Stieltjeskanaal|35|50
    Dommerskanaal|35
    Schoonebeekerdiep|35|50
    Bargermeerkanaal|40
    Bladderswijk|40
    Scholtenskanaal|35
    Oosterdiep Emmen|35
    Runde=De Runde|30|50
    Compascuumkanaal|35
    Veenparkkanaal|40
    Kanaal Buinen-Schoonoord|35|50
    Borgerzijtak|40
    Linthorst Homankanaal|35|50
    Beilervaart|30|50
    Dwingelerstroom|35|50
    Norgervaart|35|50
    Kolonievaart|35|50
    Smildervaart|35
    Nieuwe Vaart Smilde|40
    Witte Wijk|40
    Veenhuizerkanaal|35|50
    Bakkeveense Vaart|35|50
    Opsterlandse Compagnonsvaart|30|50
    Drachtster Compagnonsvaart|35|50
    Schoterlandse Compagnonsvaart|35|50
    Turfroute|30|50
    Hooivaart|35
    Engelenvaart|35
    Heerensloot|35
    Heerenveense Vaart|30|50
    Nieuwe Heerenveense Kanaal|35
    Van Harinxmakanaal|20|50
    Prinses Margrietkanaal|20|50
    Johan Frisokanaal|25|50
    PM-kanaal=Prinses Margriet Kanaal|25
    Sneekertrekvaart|30|50
    Dokkumer Grootdiep|35|50
    Dokkumer Ee|25|50
    Dokkumer Nieuwe Zijlen|35|50
    Stroobosser Trekvaart|35|50
    Strobosser Trekfeart|40
    Oudwoudstervaart|40
    Kollumer Kanaal|35
    Nije Feart|35
    Kromme Ie|40
    Alde Feanen vaarwegen|40
    Grouster Ie|35
    Kromme Grou|40
    Sitebuorster Ie|40
    Grutte Krite vaargeul|45
    Folkertssloot|40
    Holstmeer vaart|45
    Biggemeer vaart|45
    Modderige Bol vaart|45
    Hooidamsloot|40
    Hooidamssloot|40
    Lange Sloot|40
    Geeuw=Geau|35|50
    Zwette=Swette|30|50
    Franekervaart|30|50
    Bolswardervaart|30|50
    Workumertrekvaart|35|50
    Makkumervaart|35|50
    Van Panhuyskanaal|35|50
    Wijmerts|35|50
    Jeltesloot|35|50
    Johan Willem Frisokanaal|30|50
    Nauwe Wimerts|40
    Wijde Wimerts|40
    Yntemasloot|40
    Galamadammen|35|50
    Warnservaart|35
    Stavorense Vaart|35
    Oudvaart|35
    Houkesloot|25|50
    Houkesleat|30
    Langstaartenpoel vaart|45
    Woudsender Rakken|35
    Luts=De Luts|30|50
    Sleattemer Gat|40
    Rienstrafeart|45
    Hegemer Feart|40
    Ee Sloten|35
    Kuinder of Tjonger|30|50
    Tjongerkanaal|35
    Helomavaart|40|50
    Scheene=De Scheene|35|50
    Jonkersvaart|35|50
    Munnekeburenvaart|40
    Gracht Weststellingwerf|40
    Kuinre vaart|40
    Lindevallei vaarweg|40
    Lindevaart|35
    Kuinderkanaal|40
    Urkervaart|25|50
    Lemstervaart|30|50
    Zwolse Vaart|30|50
    Espelervaart|35
    Creilervaart|35
    Ruttenervaart|35
    Tollebeekervaart|35
    Enservaart|35
    Nagelervaart|35
    Marknesservaart|35
    Luttelgeestervaart|35
    Oosterringvaart|35
    Westerringvaart|35
    Hoge Vaart|25|50
    Lage Vaart|25|50
    Larservaart|30|50
    Biddingringvaart|35
    Swiftervaart|35
    Oostervaart|35
    Gelderse Diep|35
    Praamwegvaart|40
    Knardijkvaart|40
    Knarvaart|40
    Wulptocht|40
    Kottertocht|40
    Vogeltocht|40
    Ooievaarsplas tocht|45
    Hoge Dwarsvaart|35
    Lage Dwarsvaart|35
    Vaartplas|35
    Noorderringdijkvaart|40
    Ketelhaventocht|40
    Ramspolvaart|40
    Ganzendiep|25|50
    Goot=De Goot|35
    Scheepvaartgat|35
    Ramsdiep|30|50
    Veneriet|35
    Kadoelermeer vaarweg|35
    Kadoelersluisvaart|40
    Steenwijkerdiep|25|50
    Linde bij Kuinre|35
    Kalenbergergracht|30|50
    Wetering Overijssel|30|50
    Roomsloot|35|50
    Thijssengracht|35|50
    Cornelisgracht|35|50
    Walengracht|40|50
    Beukersgracht|35|50
    Beukers-Steenwijkkanaal|35|50
    Giethoornse Meer kanaal|40
    Dorpsgracht Giethoorn|25|50
    Arembergergracht|30|50
    Belterwijde vaarweg|35
    Beulakerwijde vaarweg|35
    Bovenwijde vaarweg|35
    Molengat Giethoorn|40
    Dwarsgracht|30|50
    Jonen vaart|40
    Muggenbeet vaart|40
    Blokzijlerdiep|35
    Kanaal Beukers|35
    Dedemsvaart|25|50
    Lutterhoofdwijk|30|50
    Overijssels Kanaal|25|50
    Kanaal Zwolle-Almelo|30|50
    Kanaal Deventer-Raalte|30|50
    Kanaal Raalte-Lemelerveld|35
    Nieuwe Wetering Overijssel|35
    Soestwetering|30|50
    Zandwetering|35|50
    Boxbergerwetering|40
    Ramelerwetering|40
    Heinose Vloedgraven|40
    Sallandse Weteringen|35
    Willemsvaart Zwolle|30|50
    Nieuwe Vecht|30|50
    Almelose Aa|35
    Lateraalkanaal Almelo|35
    Kanaal F35 Enschede|40
    Binnenhaven Enschede|30|50
    Eemskanaal|20|50
    Winschoterdiep|20|50
    Van Starkenborghkanaal|25|50
    Hoendiep|25|50
    Aduarderdiep|30|50
    Kommerzijlsterdiep|35|50
    Niezijlsterdiep|35
    Zijldiep|40
    Oldehovediep|40
    Niehoofsterdiep|40
    Lauwersdiep|35
    Grijpskerksterdiep|40
    Matsloot|40
    Lettelberterdiep|40
    Noordhornerdiep|40
    Enumatilsterdiep|40
    Wolddiep|35|50
    Niekerkerdiep|40
    Grootegasterdiep|35
    Peebosvaart|40
    Doezumertocht|40
    Kornhornstervaart|40
    Jonkersvaart Groningen|35
    Leeksterhoofddiep|35|50
    Zevenhuisterhoofddiep|35|50
    Rodervaart|35
    Rodermond|40
    Matsloot Drenthe|40
    Peizerdiep kanaal|35
    Koningsdiep Groningen|35
    Eelderdiep kanaal|40
    Piccardthofplas verbinding|45
    Noordelijk Hoofddiep|40
    Zuidelijk Hoofddiep|40
    Noord-Willemsvaart|30|50
    Verbindingskanaal Groningen|30|50
    Oosterhaven Groningen|25|50
    Eemskanaal Groningen|20|50
    Damsterdiep|25|50
    Boterdiep|25|50
    Reitdiep Groningen|20|50
    Selwerderdiepje|35|50
    Winsumerdiep|30|50
    Rasquerdermaar|40
    Warffumermaar|35|50
    Usquerdermaar|40
    Uithuizermeedstermaar|40
    Uithuizermaar|35
    Meedstermaar|40
    Meedenerdiep|40
    Oude Maar Groningen|40
    Groote Tjariet|40|50
    Kleine Tjariet|45
    Spijksterriet|45
    Bierumermaar|40
    Godlinzermaar|40
    Losdorpermaar|45
    Holwierdermaar|45
    Krewerdermaar|45
    Uitwierdermaar|45
    Marsumermaar|45
    Woldendiep|40
    Loppersumer Wijmers|40
    Wijmers|40
    Zeerijpstermaar|40
    Leermensstermaar|45
    Eenumermaar|45
    Garrelsweerstermaar|45
    Westeremdermaar|40
    Stedumermaar|40
    Westerwijtwerdermaar|40
    Huizingermaar|40
    Middelstumermaar|40
    Kantstermaar|40
    Toornwerdermaar|45
    Rottumermaar|45
    Koksmaar|45
    Zandeweerstermaar|45
    Helwerdermaar|45
    Eppenhuizermaar|45
    Oude Delthe|45
    Delthe|40
    Warffumer Oude Maar|45
    Westernielandermaar|40
    Pieterbuurstermaar|40
    Eenrumermaar|40
    Mensingeweersterloopdiep|45
    Kromme Raken|40
    Abelstokstertocht|45
    Schouwerzijlstermaar|40
    Hoornse Vaart|35|50
    Hunsingokanaal|30|50
    Hunsingo kanaal|35
    Pansertocht|45
    Leenstermaar|40
    Ulrummermaar|40
    Vierhuizermaar|45
    Hornhuizermaar|45
    Kloosterbuurstermaar|45
    Zoutkamperril|40
    Zoutkampsterdiep|40
    Lauwersmeer vaargeul|35
    Dokkumer Grootdiep|35
    Termunterzijldiep|30|50
    Oosterhornkanaal|35|50
    Afwateringskanaal Duurswold|35
    Afwateringskanaal Fiemel|40
    Schildmaar|40
    Groote Heekt|45
    Heekt|40
    Oude Eemskanaal|35
    Oude Winschoterdiep|35
    Sappemeersterdiep|35
    Kielsterdiep|35
    Kieldiep|30
    Borgercompagniesterdiep|35
    Tripscompagniesterdiep|35
    Tripscompagniediep|35
    Kalkwijksterdiep|40
    Nieuwe Compagniediep|40
    Oude Compagniediep|40
    Grevelingskanaal|35
    Annerveenschekanaal|35
    Bareveld kanaal|40
    Stadskanaal|25|50
    Musselkanaal|30|50
    Ter Apelkanaal|30|50
    Pagediep|35|50
    Mussel-Aakanaal|35|50
    Ruiten-Aakanaal|30|50
    Boelo Tijdenskanaal|35|50
    B.L. Tijdenskanaal|35
    Verenigd Kanaal|40
    Veendiep|35
    B.L. Tijdenskanaal|35
    Bellingwolderdiep|40
    Veelerveensterdiep|40
    Vlagtwedderdiep|40
    Rensel|35
    Pekelder Hoofddiep|30|50
    Pekelderdiep|30|50
    Ommelanderwijksterdiep|40
    Zuidwendingerhoofddiep|40
    Wildervanckkanaal|30|50
    A.G. Wildervanckkanaal|35
    Oosterdiep Veendam|30
    Westerdiep Veendam|30
    Boven Westerdiep|35
    Beneden Westerdiep|35
    Boven Oosterdiep|35
    Beneden Oosterdiep|35
    Muntendammerdiep|35
    Nieuwe Pekela kanaal|35
    Oude Pekela kanaal|35
    De Dollard boezemkanaal|40
    Finsterwolderhamrik kanaal|40
    Nieuweschanskerdiep|40
    Beertsterdiep|40
    Beersterdiep|40
    Reiderwolderpolder kanaal|45
    Hongerige Wolf kanaal|45
  `, [], 45, {
    land: "Nederland",
    continent: "EU"
  });

  /* ==========================================================
     98. BELGISCHE KANALEN
  ========================================================== */

  registreerObjecten("kanaal", `
    Albertkanaal=Albert Canal|10|50
    Kanaal Gent-Terneuzen|10|50
    Kanaal Brussel-Charleroi|15|50
    Zeekanaal Brussel-Schelde|20|50
    Kanaal Brussel-Willebroek=Kanaal van Willebroek|20|50
    Kanaal Leuven-Dijle=Leuvense Vaart|25|50
    Kanaal Bocholt-Herentals|25|50
    Kanaal Dessel-Turnhout-Schoten|25|50
    Kanaal Dessel-Kwaadmechelen|30|50
    Kanaal naar Beverlo|35|50
    Zuid-Willemsvaart|20|50
    Kanaal Briegden-Neerharen|35|50
    Kanaal van Haccourt|40
    Kanaal van Monsin|35
    Kanaal van Lanaye=Kanaal van Ternaaien|30|50
    Kanaal Luik-Maastricht|25|50
    Kanaal van Bernistap|45|50
    Kanaal van Ourthe=Ourthekanaal|35|50
    Kanaal van de Vesder|40
    Centrumkanaal=Canal du Centre|20|50
    Historisch Centrumkanaal|30|50
    Nieuw Centrumkanaal|30|50
    Kanaal Nimy-Blaton-Péronnes|30|50
    Kanaal Blaton-Aat=Canal Blaton-Ath|35|50
    Kanaal Pommerœul-Condé|35|50
    Kanaal van Antoing|40
    Kanaal van Espierres|40|50
    Kanaal van Bossuit-Kortrijk|25|50
    Kanaal Bossuit-Kortrijk|25|50
    Afleidingskanaal van de Leie=Schipdonkkanaal|20|50
    Kanaal Gent-Brugge|15|50
    Kanaal Brugge-Oostende|20|50
    Boudewijnkanaal|20|50
    Kanaal Brugge-Zeebrugge|25|50
    Damse Vaart=Napoleonkanaal|20|50
    Leopoldkanaal|25|50
    Kanaal Plassendale-Nieuwpoort|30|50
    Kanaal Nieuwpoort-Duinkerke|30|50
    Kanaal Ieper-IJzer=Ieperleekanaal|30|50
    Kanaal Ieper-Komen|40|50
    Kanaal van Veurne|35
    Bergenvaart|35|50
    Lo-vaart=Lovaart|30|50
    Kanaal van Roeselare naar de Leie|25|50
    Kanaal Roeselare-Leie|25|50
    Kanaal van de Moervaart|30|50
    Moervaart|25|50
    Stekense Vaart|30|50
    Sassevaart|35|50
    Lievekanaal=De Lieve|30|50
    Ringvaart om Gent=Gentse Ringvaart|20|50
    Coupure Gent|25|50
    Brugse Vaart Gent|25|50
    Visserijvaart Gent|30|50
    Handelsdok Gent|30|50
    Houtdok Gent|30|50
    Achterdok Gent|35
    Voorhaven Gent|30|50
    Tolhuisdok Gent|35
    Verbindingskanaal Gent|35
    Muide Gent kanaal|40
    Bijlokekaai kanaal|40
    Verbindingsvaart Brugge|35
    Ringvaart Brugge|30|50
    Brugse Reien=Reien|20|50
    Groenerei|30|50
    Dijver=De Dijver|25|50
    Spiegelrei|30|50
    Spinolarei|35|50
    Langerei|30|50
    Sint-Annarei|35|50
    Gouden-Handrei|35|50
    Augustijnenrei|35|50
    Spaanse Loskaai rei|40
    Potterierei|35|50
    Predikherenrei|35|50
    Steenhouwersdijk rei|40
    Coupure Brugge|30|50
    Bakkersrei|35|50
    Verversdijk rei|35
    Vuldersreitje|40
    Speelmansrei|35|50
    Smedenrei|35|50
    Westmeers rei|40
    Minnewaterrei|35|50
    Kolenkaai kanaal|35
    Handelskom Brugge|30|50
  `, [], 45, {
    land: "België",
    continent: "EU"
  });

  /* ==========================================================
     99. NEDERLANDSE NATIONALE PARKEN
  ========================================================== */

  registreerObjecten("nationaal park", `
    Hoge Veluwe=De Hoge Veluwe=Nationaal Park De Hoge Veluwe|10|36,50
    Veluwezoom=Nationaal Park Veluwezoom|15|36,50
    Biesbosch=De Biesbosch=Nationaal Park De Biesbosch|10|36,50
    Oosterschelde=Nationaal Park Oosterschelde|20|36,50
    Schiermonnikoog=Nationaal Park Schiermonnikoog|15|36,50
    Lauwersmeer=Nationaal Park Lauwersmeer|20|36,50
    Dwingelderveld=Nationaal Park Dwingelderveld|25|36,50
    Drents-Friese Wold=Nationaal Park Drents-Friese Wold|25|36,50
    Drentsche Aa=Nationaal Park Drentsche Aa|25|36,50
    Weerribben-Wieden=Nationaal Park Weerribben-Wieden|20|36,50
    Sallandse Heuvelrug=Nationaal Park Sallandse Heuvelrug|25|36,50
    Utrechtse Heuvelrug=Nationaal Park Utrechtse Heuvelrug|20|36,50
    Zuid-Kennemerland=Nationaal Park Zuid-Kennemerland|25|36,50
    Duinen van Texel=Nationaal Park Duinen van Texel|20|36,50
    Hollandse Duinen=Nationaal Park Hollandse Duinen|25|36,50
    Nieuw Land=Nationaal Park Nieuw Land|25|36,50
    Alde Feanen=De Alde Feanen=Nationaal Park De Alde Feanen|30|36,50
    Loonse en Drunense Duinen=Nationaal Park De Loonse en Drunense Duinen|20|36,50
    Groote Peel=De Groote Peel=Nationaal Park De Groote Peel|25|36,50
    Maasduinen=De Maasduinen=Nationaal Park De Maasduinen|25|36,50
    Meinweg=De Meinweg=Nationaal Park De Meinweg|30|36,50
    Grenspark Kalmthoutse Heide=Grenspark De Zoom-Kalmthoutse Heide|30|36,50
    Van Gogh Nationaal Park=Van Gogh NP|30|36,50
  `, [], 35, {
    land: "Nederland",
    continent: "EU"
  });

  /* ==========================================================
     100. BELGISCHE NATIONALE PARKEN
  ========================================================== */

  registreerObjecten("nationaal park", `
    Hoge Kempen=Nationaal Park Hoge Kempen|15|36,50
    Bosland=Nationaal Park Bosland|25|36,50
    Brabantse Wouden=Nationaal Park Brabantse Wouden|25|36,50
    Scheldevallei=Nationaal Park Scheldevallei|25|36,50
    Semoisvallei=Parc national de la Vallée de la Semois|30|36,50
    Entre-Sambre-et-Meuse=Parc national de l'Entre-Sambre-et-Meuse|35|36,50
  `, [], 35, {
    land: "België",
    continent: "EU"
  });

  /* ==========================================================
     101. NEDERLANDSE NATUURGEBIEDEN GELDERLAND
  ========================================================== */

  registreerObjecten("natuurgebied", `
    Posbank=De Posbank|15|36,50
    Herikhuizerveld|35|36,50
    Nationaal Park De Hoge Veluwe|10|36,50
    Planken Wambuis|25|36,50
    Mossel=De Mossel|35|36,50
    Ginkelse Heide|20|36,50
    Edese Heide|25|36,50
    Eder Heide|30|36,50
    Noord-Ginkel|35|36,50
    Zuid-Ginkel|35|36,50
    Sysselt=De Sysselt|35|36,50
    Bennekomse Bos|35|36,50
    Wageningse Berg|25|36,50
    Wageningse Eng|35|36,50
    Arboretum Belmonte|30|36,50
    Renkums Beekdal|25|36,50
    Heelsums Beekdal|35|36,50
    Jufferswaard|35|36,50
    Noordberg|40|36,50
    Bilderberg|35|36,50
    Mariëndaal|30|36,50
    Lichtenbeek|35|36,50
    Warnsborn|30|36,50
    Vijverberg|35|36,50
    Park Sonsbeek=Sonsbeek|15|36,50
    Park Zypendaal=Zypendaal|25|36,50
    Gulden Bodem|35|36,50
    Klarenbeek Arnhem|35|36,50
    Angerenstein|35|36,50
    Meinerswijk|20|36,50
    Stadsblokken-Meinerswijk|25|36,50
    Bakenhof|35|36,50
    Rosandepolder|35|36,50
    Doorwerthse Waarden|35|36,50
    Wolfhezer Heide|30|36,50
    Wodanseiken|35|36,50
    Wolfhezerbossen|30|36,50
    Laag-Wolfheze|35|36,50
    Oosterbeekse Hemelse Berg|35|36,50
    Pietersberg Oosterbeek|40|36,50
    Westerbouwing|25|36,50
    Buunderkamp|35|36,50
    Johannahoeve|35|36,50
    Papendal bosgebied|35|36,50
    Schaarsbergen|30|36,50
    Deelense Veld|35|36,50
    Oud-Reemsterveld|35|36,50
    Otterlose Zand|30|36,50
    Pampelse Zand|35|36,50
    Rieselo|45|36,50
    Hoog Baarlo|40|36,50
    Hoog Buurlo|25|36,50
    Hoog Buurlose Heide|25|36,50
    Kootwijkerzand|15|36,50
    Kootwijkse Veld|30|36,50
    Kootwijkerduinen|25|36,50
    Caitwickerzand|35|36,50
    Stroese Zand|35|36,50
    Garderense Veld|35|36,50
    Speulderbos|20|36,50
    Sprielderbos|25|36,50
    Speulder- en Sprielderbos|25|36,50
    Solse Gat|30|36,50
    Drie bosgebied|35|36,50
    Ermelose Heide|20|36,50
    Houtdorperveld|35|36,50
    Speulderveld|35|36,50
    Groevenbeekse Heide|35|36,50
    Oud Groevenbeek|30|36,50
    Nieuw Groevenbeek|35|36,50
    Putterbos|25|36,50
    Schovenhorst|25|36,50
    Boeschoten|30|36,50
    Gerven|35|36,50
    Hell bosgebied|35|36,50
    Appelse Heide|35|36,50
    Kruishaarsche Heide|35|36,50
    Hulshorsterzand|20|36,50
    Beekhuizerzand|20|36,50
    Leuvenumse Bossen|20|36,50
    Leuvenhorst|30|36,50
    Hierdense Beekdal|30|36,50
    Hulshorster Bossen|30|36,50
    Strokel|35|36,50
    Cyriasische Veld|40|36,50
    Mosterdveen|35|36,50
    Zandenbos|25|36,50
    Willemsbos|35|36,50
    Belvedere Nunspeet|35|36,50
    Waschkolk|35|36,50
    Vierhouterbos|30|36,50
    Elspeetse Heide|20|36,50
    Noorderheide|25|36,50
    Vierhouter Heide|30|36,50
    Westeindse Heide|35|36,50
    Wisselse Veen|25|36,50
    Tongerense Heide|25|36,50
    Tongerense Veen|35|36,50
    Landgoed Tongeren|30|36,50
    Renderklippen=De Renderklippen|20|36,50
    Heerderstrand natuurgebied|25|36,50
    Petrea|35|36,50
    Wezepsche Heide=Wezepse Heide|25|36,50
    Oldebroekse Heide|25|36,50
    Vuursteenberg|35|36,50
    Zwaluwenburg|30|36,50
    Landgoed Morren|40|36,50
    Dellen=De Dellen|25|36,50
    De Haere|30|36,50
    Doornspijkse Heide|30|36,50
    Kamperklippen|35|36,50
    Woldberg Veluwe|35|36,50
    Zwolsche Bos=Zwolse Bos|25|36,50
    Heerderbos|30|36,50
    Landgoed De Bonenburg|35|36,50
    Landgoed Vosbergen|30|36,50
    Vossenberg Heerde|35|36,50
    Het Loo bosgebied|20|36,50
    Kroondomein Het Loo|15|36,50
    Paleispark Het Loo|20|36,50
    Wieselse Bos|30|36,50
    Gortelse Bos|30|36,50
    Gortelse Heide|30|36,50
    Niersense Bos|30|36,50
    Niersense Veld|35|36,50
    Uddelermeer natuurgebied|20|36,50
    Bleeke Meer|30|36,50
    Echoput bosgebied|25|36,50
    Asselse Heide|25|36,50
    Asselse Bos|30|36,50
    Hoog Soerense Bos|25|36,50
    Wilsacker|35|36,50
    Orderbos|20|36,50
    Willemsbos Apeldoorn|30|36,50
    Berg en Bos=Stadspark Berg en Bos|20|36,50
    Apenheul bosgebied|25|36,50
    Ugchelse Bos|25|36,50
    Bruggelen|30|36,50
    Engelanderholt|35|36,50
    Het Leesten=Leesten|20|36,50
    Leesterheide|25|36,50
    Salamandergat|35|36,50
    Het Woudhuis=Woudhuis|25|36,50
    Landgoed Woudhuizen|30|36,50
    De Maten natuurpark|35|36,50
    Beekbergerwoud|25|36,50
    Beekbergse Bos|30|36,50
    Spelderholt|25|36,50
    Schenkenshul|35|36,50
    Engelanders Bos|35|36,50
    Loenense Waterval natuurgebied|25|36,50
    Loenermark=De Loenermark|20|36,50
    Zilvense Heide|30|36,50
    Reeënberg|35|36,50
    Groenouwe|30|36,50
    Eerbeekse Bos|30|36,50
    Hallse Bos|35|36,50
    Landgoed Huis te Eerbeek|35|36,50
    Voorstonden|30|36,50
    Leusveld|30|36,50
    Empese en Tondense Heide|30|36,50
    Tondense Heide|35|36,50
    Soerense Broek|35|36,50
    De Elsberg=Elsberg|30|36,50
    Onzalige Bossen|25|36,50
    Imbosch=De Imbosch|30|36,50
    Eerbeekse Heide|30|36,50
    Terletse Heide|25|36,50
    Rheder- en Worth-Rhederheide|30|36,50
    Rozendaalse Veld|25|36,50
    Rozendaalse Bos|30|36,50
    Beekhuizense Bos|30|36,50
    Beekhuizen landgoed|30|36,50
    Landgoed Biljoen|25|36,50
    Landgoed Middachten|25|36,50
    Middachter Bossen|25|36,50
    Hof te Dieren|25|36,50
    Landgoed Rhederoord|30|36,50
    Landgoed Heuven|30|36,50
    Landgoed De Valkenberg|35|36,50
    Landgoed De Gelderse Toren|35|36,50
    Havikerwaard|30|36,50
    Fraterwaard|35|36,50
    Vaalwaard|35|36,50
    Koppenwaard|35|36,50
    Velperwaarden|30|36,50
    Giesbeekse Waard|35|36,50
    Doesburgse Waard|35|36,50
    Olburgen uiterwaarden|35|36,50
    Cortenoever|30|36,50
    Rammelwaard|30|36,50
    Reuversweerd|35|36,50
    Tichelbeeksewaard|35|36,50
    Ravenswaarden|30|36,50
    Gorsselse Heide|25|36,50
    Joppe landgoed|30|36,50
    Landgoed Dorth|30|36,50
    Landgoed Ampsen|25|36,50
    Landgoed Verwolde|25|36,50
    Grote Veld|25|36,50
    Lochemse Berg|20|36,50
    Kale Berg Barchem|25|36,50
    Kalenberg Lochem|35|36,50
    Paaschberg Lochem|25|36,50
    Wildenborch=De Wildenborch|25|36,50
    Wiersse=De Wiersse|25|36,50
    Kieftskamp|30|36,50
    Vordense Beekdal|30|36,50
    Hackfort|25|36,50
    Landgoed Hackfort|25|36,50
    Landgoed Suideras|30|36,50
    Landgoed Den Bramel|30|36,50
    Landgoed De Kranenburg|30|36,50
    Landgoed Zelle|25|36,50
    Landgoed Wientjesvoort|35|36,50
    Landgoed Het Enzerinck|35|36,50
    Landgoed Kranengoor|35|36,50
    Medler=Het Medler|35|36,50
    Slangenburg=De Slangenburg|20|36,50
    Koekendaal=De Koekendaal|25|36,50
    Zumpe=De Zumpe|30|36,50
    Wrange=De Wrange|30|36,50
    Kruisbergse Bossen|25|36,50
    Hagen=De Hagen|35|36,50
    Landgoed Ulenpas|30|36,50
    Landgoed Keppel|30|36,50
    Keppelse Bossen|30|36,50
    Landgoed Enghuizen|30|36,50
    Landgoed 't Regelink|35|36,50
    Landgoed Het Onland|35|36,50
    Montferlandse Bossen|20|36,50
    Bergherbos=Het Bergherbos|20|36,50
    Hulzenberg|25|36,50
    Hettenheuvel|25|36,50
    Galgenberg Montferland|30|36,50
    Eltenberg|25|36,50
    Bijvanck=De Bijvanck|30|36,50
    Landgoed De Bijvanck|30|36,50
    Azewijnse Broek|35|36,50
    Zwanenbroek|35|36,50
    Stroombroek|25|36,50
    Landgoed Wisch|25|36,50
    Engbergen|25|36,50
    Idinkbos|30|36,50
    Nibbelinkbos|35|36,50
    Tandem natuurgebied|45|36,50
    Vennebulten=De Vennebulten|25|36,50
    Zwarte Veen|30|36,50
    Aaltense Goor=Het Aaltense Goor|25|36,50
    Aaltense Slinge natuurgebied|30|36,50
    Loohuis|30|36,50
    Kloosterbos Aalten|35|36,50
    Bekendelle|25|36,50
    Buskersbos|30|36,50
    Bönnink=Bonnink|30|36,50
    Dottinkrade|30|36,50
    Willinks Weust|30|36,50
    Korenburgerveen|25|36,50
    Vragenderveen|25|36,50
    Meddose Veen|30|36,50
    Corlese Veen|30|36,50
    Wooldse Veen|25|36,50
    Burlo-Vardingholter Venn|40|36,50
    Masterveld|35|36,50
    Steengroeve Winterswijk|25|36,50
    Kooiveld|35|36,50
    Rommelgebergte|35|36,50
    Hilgelo=Het Hilgelo|25|36,50
    Zwillbrocker Venn|25|36,50
    Leemputten Groenlo|30|36,50
    Koolmansdijk|35|36,50
    Lievelderveld|35|36,50
    Besselinkschans|30|36,50
    Hagenbeek|35|36,50
    Stelkampsveld|30|36,50
    Beekvliet=Landgoed Beekvliet|25|36,50
    Lebbenbrugge|30|36,50
    Needse Berg|20|36,50
    Teeselinkven|35|36,50
    Lankheet=Het Lankheet|25|36,50
    Haaksbergerveen|20|36,50
    Rekken Berkelgebied|30|36,50
    Ramsbeek natuurgebied|35|36,50
    Berkelvallei|25|36,50
    Mallumse Molen natuurgebied|30|36,50
    Hambroekplas|25|36,50
    Hambroek natuurgebied|30|36,50
    Boswachterij Ruurlo|25|36,50
    Ruurlose Broek|35|36,50
    Landgoed Ruurlo|25|36,50
    Kasteel Ruurlo park|30|36,50
    Landgoed De Wiersse|25|36,50
    Kranengoor|35|36,50
    Landgoed Het Velde|30|36,50
    Landgoed 't Joppe|30|36,50
    Landgoed Dorth|30|36,50
  `, [], 45, {
    land: "Nederland",
    provincie: "Gelderland",
    continent: "EU"
  });

  /* ==========================================================
     102. NEDERLANDSE NATUURGEBIEDEN OVERIJSSEL
  ========================================================== */

  registreerObjecten("natuurgebied", `
    Holterberg|20|36,50
    Hellendoornse Berg|25|36,50
    Haarlerberg|25|36,50
    Koningsbelt|30|36,50
    Grote Koningsbelt|30|36,50
    Kleine Koningsbelt|35|36,50
    Noetselerberg|30|36,50
    Noetselerbergse Heide|35|36,50
    Sprengenberg=De Sprengenberg|25|36,50
    Palthetoren natuurgebied|35|36,50
    Numendal|35|36,50
    Beuseberg|30|36,50
    Zunasche Heide=Zunase Heide|30|36,50
    Wierdense Veld|25|36,50
    Notterveld|35|36,50
    Elsenerveld|35|36,50
    Borkeld=De Borkeld|25|36,50
    Friezenberg=De Friezenberg|30|36,50
    Herikerberg|25|36,50
    Markelose Berg|25|36,50
    Kattenberg Markelo|30|36,50
    Dingspelerberg|35|36,50
    Apenberg Markelo|35|36,50
    Landgoed Weldam|25|36,50
    Landgoed Twickel=Twickel|15|36,50
    Bornse Veld|30|36,50
    Schijvenveld|35|36,50
    Bokdammerveld|35|36,50
    Azelerbeekdal|30|36,50
    Landgoed De Wendel|35|36,50
    Landgoed Nijenhuis|30|36,50
    Landgoed Westerflier|30|36,50
    Landgoed Warmelo|25|36,50
    Landgoed Het Stedeke|35|36,50
    Landgoed Olidam|35|36,50
    Landgoed Hooge Boekel|30|36,50
    Landgoed Het Stroot|30|36,50
    Landgoed Smalenbroek|30|36,50
    Landgoed Groot Brunink|30|36,50
    Landgoed Hof Espelo|20|36,50
    Landgoed Lonnekermeer|20|36,50
    Lonnekerberg|20|36,50
    Lonnekerbos|25|36,50
    Snippert=Het Snippert|25|36,50
    Hoge Boekelerberg|30|36,50
    Oldenzaalse Stuwwal|25|36,50
    Tankenberg|20|36,50
    Paasberg Oldenzaal|25|36,50
    Hakenberg|30|36,50
    Landgoed Egheria|25|36,50
    Duivelshof=De Duivelshof|25|36,50
    Haagse Bos Enschede|25|36,50
    Haagse Bos Losser|25|36,50
    Boerskotten=De Boerskotten|25|36,50
    Kalheupink|30|36,50
    Het Hulsbeek=Hulsbeek|20|36,50
    Het Rutbeek=Rutbeek|20|36,50
    Het Lageveld=Lageveld|25|36,50
    Het Lutterzand=Lutterzand|15|36,50
    Dinkelgebied|20|36,50
    Punthuizen|30|36,50
    Stroothuizen|30|36,50
    Beuninger Achterveld|35|36,50
    Beuninger Veld|35|36,50
    Ottershagen|30|36,50
    Bergvennen=De Bergvennen|25|36,50
    Brecklenkampse Veld|30|36,50
    Lattropper Veld|35|36,50
    Springendal=Het Springendal|20|36,50
    Dal van de Mosbeek|20|36,50
    Mosbeekdal|25|36,50
    Manderheide|25|36,50
    Mandercirkels|25|36,50
    Paardenslenkte|30|36,50
    Hazelbekke|30|36,50
    Braamberg|30|36,50
    Galgenberg Mander|35|36,50
    Tutenberg|35|36,50
    Kuiperberg|25|36,50
    Agelerbroek|30|36,50
    Voltherbroek|30|36,50
    Roderveld|30|36,50
    Achter de Voort|35|36,50
    Tilligter Veld|35|36,50
    Weerselerbroek|35|36,50
    Lemselermaten|30|36,50
    Weusthag=Het Weusthag|25|36,50
    Kristalbad|25|36,50
    Woldbeekdal|35|36,50
    Woolde natuurgebied|30|36,50
    Twekkelerbeekdal|35|36,50
    Driene|30|36,50
    Landgoed Driene|30|36,50
    Landgoed Wiene|35|36,50
    Landgoed De Wilmersberg|25|36,50
    Buurserzand=Het Buurserzand|20|36,50
    Witte Veen=Het Witte Veen|25|36,50
    Buursermeertje|30|36,50
    Buurserbeekdal|25|36,50
    Aamsveen=Het Aamsveen|25|36,50
    Horsterveld Enschede|35|36,50
    Usselerveen|35|36,50
    Usseleres|30|36,50
    Landgoed Zonnebeek|30|36,50
    Landgoed Het Lankheet|25|36,50
    Stepelerveld|35|36,50
    Steenhaarplassen|35|36,50
    Galgenslat|35|36,50
    Wissinkbrink|30|36,50
    Het Assink=Assink|30|36,50
    Dievelaar|35|36,50
    Het Horsterveld|35|36,50
    Het Veldsnijdersven|35|36,50
    Lemelerberg|15|36,50
    Archemerberg|20|36,50
    Besthmenerberg|25|36,50
    Steile Oever|25|36,50
    Junner Koeland|25|36,50
    Beerzerzand|25|36,50
    Beerzerbulten|25|36,50
    Beerze natuurgebied|20|36,50
    Landgoed Beerze|25|36,50
    Landgoed Eerde|25|36,50
    Eerder Achterbroek|25|36,50
    Eerder Veld|30|36,50
    Eerder Bossen|30|36,50
    Landgoed Junne|25|36,50
    Stegerense Veld|30|36,50
    Arriërveld|30|36,50
    Arriër Koeland|30|36,50
    Ommerbos|25|36,50
    Wolfskuil=De Wolfskuil|25|36,50
    Laarbos=Het Laarbos|25|36,50
    Landgoed Het Laer|30|36,50
    Landgoed Vilsteren|25|36,50
    Vilsterse Bossen|25|36,50
    Vilsterse Veld|30|36,50
    Hessumse Veld|30|36,50
    Hessumse Kolk|35|36,50
    Landgoed Rechteren|20|36,50
    Rechterense Veld|30|36,50
    Landgoed Den Berg|30|36,50
    Landgoed Den Aalshorst|25|36,50
    Landgoed De Horte|25|36,50
    Landgoed Mataram|30|36,50
    Landgoed Het Rozendael|30|36,50
    Landgoed Den Alerdinck|25|36,50
    Colckhof=De Colckhof|25|36,50
    Landgoed Windesheim|25|36,50
    Tichelgaten Windesheim|30|36,50
    Engelse Werk=Het Engelse Werk|20|36,50
    Spoolderbos|25|36,50
    Vreugderijkerwaard|25|36,50
    Zalkerbos|25|36,50
    Scherenwelle|30|36,50
    Duursche Waarden=Duursche Waard|25|36,50
    Buitenwaarden Wijhe|30|36,50
    Fortmond|25|36,50
    Hengforderwaarden|30|36,50
    Ossenwaard|25|36,50
    Keizersrande|25|36,50
    Rande landgoed|25|36,50
    Landgoed Nieuw Rande|25|36,50
    Landgoed De Haere Olst|25|36,50
    Landgoed Boxbergen|25|36,50
    Landgoed De Kranenkamp|30|36,50
    Landgoed Frieswijk|30|36,50
    Landgoed Het Oostermaet|25|36,50
    Landgoed De Bannink|30|36,50
    Gooiermars|30|36,50
    Banninksveld|35|36,50
    Schoonheten=Landgoed Schoonheten|25|36,50
    Landgoed 't Relaer|30|36,50
    Landgoed De Velner|35|36,50
    Boetelerveld|25|36,50
    Luttenberg natuurgebied|25|36,50
    Luttenbergerven|30|36,50
    Veldhoek Salland|35|36,50
    Schuilenburg Hellendoorn|25|36,50
    Eversberg Hellendoorn|30|36,50
    Reggegebied|20|36,50
    Velderberg|35|36,50
    Kalvenhaar|35|36,50
    Rhanerveld|30|36,50
    Rhaander Esch|35|36,50
    Landgoed Egede|30|36,50
    Landgoed Schuilenburg|25|36,50
    Hankate natuurgebied|30|36,50
    Eelerberg|25|36,50
    Landgoed Eelerberg|25|36,50
    Kasteel Eerde park|25|36,50
    Rheezerbelten|25|36,50
    Rheezerveen|30|36,50
    Heemsermars|30|36,50
    Rheezermaten|30|36,50
    Engelandse Bos|30|36,50
    Vechtdal Hardenberg|20|36,50
    Oldemeijer=De Oldemeijer|20|36,50
    Boswachterij Hardenberg|25|36,50
    De Klimberg=Klimberg|25|36,50
    Bruchterveld natuurgebied|30|36,50
    Engbertsdijksvenen|20|36,50
    Fayersheide|25|36,50
    Veenschap|30|36,50
    Paterswal|30|36,50
    Aamsveen Overijssel|25|36,50
    Itterbecker Heide|35|36,50
    Reestdal|20|36,50
    Wildenberg=De Wildenberg|30|36,50
    Rabbinge|30|36,50
    Takkenhoogte|30|36,50
    Meeuwenveen|30|36,50
    Carstenbos|30|36,50
    Haardennen|25|36,50
    Zwarte Dennen=De Zwarte Dennen|20|36,50
    Boswachterij Staphorst|25|36,50
    Vier Bergen Staphorst|35|36,50
    Staatsbos Staphorst|25|36,50
    IJhorster Bossen|30|36,50
    Olde Maten=De Olde Maten|25|36,50
    Veerslootslanden|30|36,50
    Rouveen veengebied|30|36,50
    Mastenbroekerpolder|25|36,50
    Polder Mastenbroek|25|36,50
    Mandjeswaard|30|36,50
    Kampereiland|20|36,50
    Kattenwaard|30|36,50
    Zwarte Meer natuurgebied|25|36,50
    Vogeleiland Zwarte Meer|30|36,50
    Kadoelerbos|30|36,50
    Voorsterbos Overijssel|30|36,50
    Woldberg Steenwijk|20|36,50
    Eese=De Eese|25|36,50
    Landgoed De Eese|25|36,50
    Woldeberg|25|36,50
    Havelterberg|20|36,50
    Bisschopsberg|25|36,50
    Eesveense Hooilanden|30|36,50
    Meenthebos|25|36,50
    Steenwijker Kamp|30|36,50
    Kiersche Wijde|30|36,50
    Dwarsgracht natuurgebied|25|36,50
    Giethoornse Meer|20|36,50
    Beulakerwijde|20|36,50
    Belterwijde|20|36,50
    Bovenwijde|25|36,50
    Molengat Weerribben|30|36,50
    Kalenbergergracht natuurgebied|30|36,50
    Rietgebied Kalenberg|30|36,50
    De Weerribben=Weerribben|15|36,50
    De Wieden=Wieden|15|36,50
    Weerribben-Wieden|15|36,50
    Auken=De Auken|25|36,50
    Duinigermeer|30|36,50
    Schutsloterwijde|25|36,50
    Zuideindigerwijde|30|36,50
    Kerkweg Wieden|35|36,50
    Beulakerpolder|30|36,50
    Barsbekerbinnenpolder|30|36,50
    Leeuwterveld|30|36,50
    Vollenhovermeer|25|36,50
    Landgoed Oldruitenborgh|25|36,50
    Landgoed Marxveld|30|36,50
    Landgoed De Oldenhof|25|36,50
    Landgoed Toutenburg|25|36,50
  `, [], 45, {
    land: "Nederland",
    provincie: "Overijssel",
    continent: "EU"
  });

  /* ==========================================================
     103. CONTROLE VAN AANGEVULDE ANTWOORDEN
  ========================================================== */

  verwachtGeldig(21, `
    Texel;Vlieland;Terschelling;
    Ameland;Schiermonnikoog;
    Rottumeroog;Rottumerplaat;
    Griend;Bonaire;Saba;
    Sint Eustatius;Aruba;Curaçao;
    Klein Bonaire;Klein Curaçao
  `);

  verwachtGeldig(36, `
    Hoge Veluwe;
    De Hoge Veluwe;
    Veluwezoom;
    Biesbosch;
    Weerribben-Wieden;
    Sallandse Heuvelrug;
    Utrechtse Heuvelrug;
    Drents-Friese Wold;
    Dwingelderveld;
    Oostvaardersplassen;
    Maasduinen;
    Hoge Kempen;
    Hoge Venen;
    Kootwijkerzand;
    Buurserzand;
    Haaksbergerveen
  `);

  verwachtGeldig(50, `
    Veluwe;Ardennen;Texel;
    IJsselmeer;Markermeer;
    Rijn;Maas;Waal;IJssel;
    Biesbosch;Hoge Veluwe;
    Oostvaardersplassen;
    Hoge Venen;Hoge Kempen;
    Posbank;Kootwijkerzand;
    Noordzee;Waddenzee;
    Afsluitdijk
  `);

  /* ==========================================================
     104. AANVULLENDE CONTROLE RAKETTEN
  ========================================================== */

  maakRaket("Rottumerplaat","eiland",21);
  maakRaket("Simonszand","eiland",21);
  maakRaket("Zuiderduin","eiland",21);
  maakRaket("Teeselinkven","natuurgebied",36);
  maakRaket("Willinks Weust","natuurgebied",36);
  maakRaket("Brecklenkampse Veld","natuurgebied",36);
  maakRaket("Empese en Tondense Heide","natuurgebied",36);

  /* ==========================================================
     EINDE DEEL 2B
     VOLGEND ONDERDEEL: 105

     De overkoepelende antwoordbank blijft open.
  ========================================================== */
   /* ==========================================================
     105. NEDERLANDSE NATUURGEBIEDEN NOORD-HOLLAND
  ========================================================== */

  registreerObjecten("natuurgebied", `
    Amsterdamse Waterleidingduinen=Waterleidingduinen|15|36,50
    Kennemerduinen=De Kennemerduinen|15|36,50
    Nationaal Park Zuid-Kennemerland|20|36,50
    Midden-Herenduin|45|36,50
    Duin en Kruidberg|25|36,50
    Heerenduinen|35|36,50
    Kennemerstrand|30|36,50
    Kennemermeer|35|36,50
    Kraansvlak|30|36,50
    Koningshof|35|36,50
    Elswout=Landgoed Elswout|25|36,50
    Middenduin|35|36,50
    Brouwerskolkpark|40|36,50
    Caprera|35|36,50
    Schapenduinen|40|36,50
    Landgoed Duinlust|40|36,50
    Landgoed Leyduin|35|36,50
    Vinkenduin|40|36,50
    Woestduin|40|36,50
    Groenendaal=Wandelbos Groenendaal|30|36,50
    Linnaeushof|30|50
    Het Naaldenveld=Naaldenveld|40|36,50
    Noordhollands Duinreservaat=Noord-Hollands Duinreservaat|20|36,50
    Schoorlse Duinen|15|36,50
    Schoorlse Bos|25|36,50
    Klimduin Schoorl=Klimduin|25|50
    Bergerbos|30|36,50
    Berger Heide|35|36,50
    Verbrande Pan|40|36,50
    Uilenvanger|50|36,50
    Pirolavallei|50|36,50
    Meeuwenlek|50|36,50
    Baaknol|55|36,50
    Harger- en Pettemerpolder|40|36,50
    Abtskolk|45|36,50
    De Putten|35|36,50
    Zwanenwater=Het Zwanenwater|20|36,50
    Kooibosch|40|36,50
    Luttickduin|45|36,50
    Nollenland van Abbestede|50|36,50
    Wildrijk=Het Wildrijk|35|36,50
    Pettemerduinen|25|36,50
    Botgat=Het Botgat|35|36,50
    Grafelijkheidsduinen|30|36,50
    Donkere Duinen|25|36,50
    Mariëndal Den Helder|30|36,50
    Refugium Den Helder|45|36,50
    Balgzand|30|36,50
    Amstelmeer|25|36,50
    Robbenoordbos|30|36,50
    Dijkgatbos|35|36,50
    Wieringermeerbos|40|36,50
    Wieringen|30|50
    Normerven|45|36,50
    Vatrop|45|36,50
    De Haukes natuurgebied|45|36,50
    Waddenzee|10|36,50
    Duinen van Texel|15|36,50
    De Slufter=Slufter|20|36,50
    De Muy=Muy|30|36,50
    De Nederlanden Texel|40|36,50
    De Geul Texel|30|36,50
    De Hors=Hors|25|36,50
    Horsmeertjes|35|36,50
    Bollekamer=De Bollekamer|35|36,50
    Bleekersvallei|35|36,50
    Dennenbos Texel=De Dennen|25|36,50
    De Seeting|45|36,50
    De Westen Texel|40|36,50
    Fonteinsnol|35|36,50
    Loodsmansduin|30|36,50
    Mokbaai|25|36,50
    Mokweg natuurgebied|45|36,50
    Wagejot=Het Wagejot|35|36,50
    Dijkmanshuizen|40|36,50
    Ottersaat|40|36,50
    Utopia Texel|35|36,50
    De Schorren=Schorren Texel|35|36,50
    Volharding Texel|45|36,50
    Krimbos|30|36,50
    Eierlandse Duinen|30|36,50
    De Petten Texel|40|36,50
    Waalenburg|30|36,50
    Hoge Berg Texel|25|36,50
    Doolhof Texel|40|36,50
    Naardermeer=Het Naardermeer|15|36,50
    Ankeveense Plassen|20|36,50
    Kortenhoefse Plassen|25|36,50
    Spiegel- en Blijkpolderplas|35|36,50
    Wijde Blik|30|36,50
    Horstermeerpolder|35|36,50
    Hollands Ankeveense Polder|40|36,50
    Stichts Ankeveense Polder|40|36,50
    Goois Natuurreservaat|20|36,50
    Bussumerheide|20|36,50
    Westerheide|20|36,50
    Zuiderheide|25|36,50
    Tafelbergheide|25|36,50
    Blaricummerheide|25|36,50
    Hoorneboegse Heide|20|36,50
    Laarder Wasmeer|30|36,50
    Hilversums Wasmeer|25|36,50
    Spanderswoud|25|36,50
    Corversbos|30|36,50
    Cronebos|35|36,50
    Smithuyserbos|35|36,50
    Einde Gooi|30|36,50
    Zwarte Berg Hilversum|40|36,50
    Anna's Hoeve|25|36,50
    Monnikenberg=Monnikenbos Hilversum|35|36,50
    Bikbergen|30|36,50
    Crailo natuurgebied|30|36,50
    Limitische Heide|35|36,50
    Nieuw Bussummerheide|35|36,50
    Sijsjesberg|35|36,50
    Oud Naarden|35|36,50
    Valkeveen|25|36,50
    Naarder Eng|35|36,50
    Warandebergen|40|36,50
    Aalberg Huizen|40|36,50
    Wolfskamer|35|36,50
    Huizer Eng|35|36,50
    Houtzagersheide|45|36,50
    Landgoed Gooilust=Gooilust|25|36,50
    Hilverbeek=Landgoed Hilverbeek|30|36,50
    Spanderswoud landgoed|30|36,50
    Boekesteyn=Landgoed Boekesteyn|30|36,50
    Schaep en Burgh|30|36,50
    Bantam=Landgoed Bantam|35|36,50
    Trompenburgh|30|50
    Jagtlust=Landgoed Jagtlust|35|36,50
    Amsterdamse Bos|10|36,50
    Oeverlanden=Nieuwe Meer Oeverlanden|20|36,50
    Diemerbos|20|36,50
    Gaasperpark|20|36,50
    Gaasperplas|20|36,50
    Gaasperzoom|30|36,50
    Bijlmerweide|30|36,50
    Nelson Mandelapark Amsterdam|25|50
    Vondelpark|10|50
    Rembrandtpark|15|50
    Westerpark Amsterdam|15|50
    Flevopark|20|50
    Sloterpark|20|50
    Beatrixpark Amsterdam|20|50
    Amstelpark|20|50
    Oosterpark Amsterdam|15|50
    Frankendael=Park Frankendael|25|50
    Sarphatipark|20|50
    Noorderpark Amsterdam|25|50
    Baanakkerspark|35|50
    Vliegenbos|25|36,50
    Ransdorper Die|35|36,50
    Uitdammer Die|35|36,50
    Holysloter Die|40|36,50
    Waterland-Oost|25|36,50
    Ilperveld|20|36,50
    Varkensland|30|36,50
    Oostzanerveld|30|36,50
    Twiske=Het Twiske|20|36,50
    Wormer- en Jisperveld|25|36,50
    Kalverpolder|25|36,50
    Westzijderveld|35|36,50
    Guisveld|30|36,50
    Polder Westzaan|30|36,50
    Jagersveld=Het Jagersveld|30|36,50
    Zaanse Rietvelden|40|36,50
    Hempolder|35|36,50
    Polder Zeevang|30|36,50
    Etersheimer Braak|40|36,50
    Oosterkoog|45|36,50
    De Kleiput|40|36,50
    De Hulk|30|36,50
    Robbenoord natuurgebied|40|36,50
    Streekbos=Het Streekbos|25|36,50
    Egboetswater|35|36,50
    Vooroever Andijk|30|36,50
    Koopmanspolder|35|36,50
    De Weelen|30|36,50
    Lutjebroeker Weel|35|36,50
    Grote Vliet|30|36,50
    Kleine Vliet|35|36,50
    De Ven Enkhuizen|40|36,50
    Uiterdijk Enkhuizen|45|36,50
    De Hulk Hoorn|30|36,50
    Julianapark Hoorn|25|50
    Geestmerambacht|25|36,50
    Oosterdelgebied|30|36,50
    Kleimeer=De Kleimeer|35|36,50
    Vroonermeer|35|36,50
    Oudorperhout|30|36,50
    Alkmaarderhout|20|36,50
    Heilooërbos=Heilooerbos|25|36,50
    Nijenburg=Landgoed Nijenburg|30|36,50
    Egmondermeer|35|36,50
    Bergermeer|35|36,50
    Eilandspolder|25|36,50
    Eilandspolder-Oost|35|36,50
    Eilandspolder-West|35|36,50
    Mijzenpolder|35|36,50
    Polder de Schermer|30|50
    Polder de Beemster|20|50
    Polder de Purmer|30|50
    De Hout Alkmaar|25|50
    Park Oosterhout Alkmaar|30|50
    Spaarnwoude=Recreatiegebied Spaarnwoude|20|36,50
    Houtrak|25|36,50
    Buitenhuizen|30|36,50
    Oosterbroek|35|36,50
    Westbroekplas|30|36,50
    Mooie Nel|25|36,50
    Veerplas|25|36,50
    Schoteroog|30|36,50
    Haarlemmermeerse Bos|20|36,50
    Groene Weelde|25|36,50
    Boseilanden Haarlemmermeer|35|36,50
    Park21|25|50
    Toolenburgerplas|25|36,50
    Wandelbos Hoofddorp|25|36,50
    Landgoed De Olmenhorst|25|50
    Westeinderplassen|20|36,50
    Oosteinderpoel|30|36,50
    Schinkelbos|30|36,50
    Bovenkerkerpolder|30|36,50
    Middelpolder Amstelveen|30|36,50
    Amstelveense Poel=De Poel|25|36,50
    Jac. P. Thijssepark=Thijssepark|30|50
    De Braak Amstelveen|35|50
    Dr. Koos Landwehrpark|45|50
  `, [], 50, {
    land: "Nederland",
    provincie: "Noord-Holland",
    continent: "EU"
  });

  /* ==========================================================
     106. NEDERLANDSE NATUURGEBIEDEN ZUID-HOLLAND
  ========================================================== */

  registreerObjecten("natuurgebied", `
    Meijendel|15|36,50
    Berkheide|20|36,50
    Solleveld|25|36,50
    Kapittelduinen|30|36,50
    Westduinpark|20|36,50
    Wapendal|35|36,50
    Bosjes van Poot|30|36,50
    Scheveningse Bosjes|20|36,50
    Nieuwe Scheveningse Bosjes|30|36,50
    Hubertuspark|30|36,50
    Oostduin en Arendsdorp|35|36,50
    Haagse Bos=Het Haagse Bos|15|36,50
    Clingendael=Landgoed Clingendael|15|36,50
    Oosterbeek Wassenaar|35|36,50
    Landgoed Reigersbergen|35|36,50
    Marlot=Landgoed Marlot|30|36,50
    Landgoed Voorlinden|20|50
    Landgoed Duinrell|20|50
    Landgoed Backershagen|35|36,50
    Landgoed De Horsten=Koninklijke Landgoederen De Horsten|25|36,50
    Raaphorst|35|36,50
    Eikenhorst|35|36,50
    Ter Horst Voorschoten|35|36,50
    Landgoed Duivenvoorde|25|36,50
    Landgoed Zuidwijk|40|36,50
    Landgoed Rust en Vreugd|35|36,50
    Landgoed De Paauw|25|36,50
    Landgoed Clingebos|40|36,50
    Pan van Persijn=Panbos|25|36,50
    Vlaggeduin|30|36,50
    Coepelduynen=Coepelduinen|25|36,50
    Noordduinen Katwijk|25|36,50
    Zuidduinen Katwijk|25|36,50
    Noordwijkse Duinen|20|36,50
    Hollands Duin|20|36,50
    Langeveld|30|36,50
    Langevelderslag|25|36,50
    Noordvoort|30|36,50
    Vogelenveld|40|36,50
    Leeuwenhorst=Nieuw Leeuwenhorst|25|36,50
    Offem=Landgoed Offem|30|36,50
    Keukenhofbos|25|36,50
    Landgoed Keukenhof|10|50
    Huys te Warmont=Huis te Warmond|35|36,50
    Koudenhoorn|25|36,50
    Polders Poelgeest|30|36,50
    Leidse Hout|20|36,50
    Bos van Bosman|35|36,50
    Cronesteyn=Polderpark Cronesteyn|20|36,50
    Oostvlietpolder|30|36,50
    Vlietland|20|36,50
    Vogelplas Starrevaart|25|36,50
    Meeslouwerplas|30|36,50
    Nieuwe Driemanspolder|25|36,50
    Buytenpark|20|36,50
    Westerpark Zoetermeer|25|36,50
    Noord Aa|20|36,50
    Bentwoud=Het Bentwoud|20|36,50
    Noordhovense Plas|30|36,50
    Benthuizerplas|30|36,50
    Balijbos=De Balij|25|36,50
    Bieslandse Bos|25|36,50
    Dobbeplas|25|36,50
    Delftse Hout|20|36,50
    Hertenkamp Delft|30|36,50
    Abtswoudse Bos|25|36,50
    Ackerdijkse Plassen|25|36,50
    Midden-Delfland|20|36,50
    Vlietlanden=De Vlietlanden|25|36,50
    Broekpolder|20|36,50
    Krabbeplas|25|36,50
    Aalkeetbuitenpolder|35|36,50
    Aalkeetbinnenpolder|35|36,50
    Rietputten=De Rietputten|30|36,50
    Lickebaert|30|36,50
    Oeverbos Vlaardingen|30|36,50
    Volksbos Lickebaert|35|36,50
    Oranjebonnen|35|36,50
    Staelduinse Bos|20|36,50
    Roomse Duin|30|36,50
    Van Dixhoorndriehoek|35|36,50
    Hoekse Bosjes|35|36,50
    Nieuwlands Duin|40|36,50
    Nieuwe Waterweg|15|50
    De Banken Westland|35|36,50
    Prinsenbos Naaldwijk|25|36,50
    Wollebrand|25|36,50
    Plas van alle Winden|35|36,50
    Madestein|20|36,50
    Ockenburgh=Landgoed Ockenburgh|20|36,50
    Hyacintenbos|30|36,50
    Ockenrode|35|36,50
    Kijkduin|15|50
    Zandmotor=De Zandmotor|20|36,50
    Monsterse Duinen|25|36,50
    Voornes Duin=Voornse Duinen|20|36,50
    Quackjeswater|25|36,50
    Brede Water|25|36,50
    Tenellaplas|25|36,50
    Beningerslikken|35|36,50
    Slikken van Voorne|30|36,50
    Oostvoornse Meer|20|36,50
    Brielse Meer|20|36,50
    Bernisse=Recreatiegebied Bernisse|25|36,50
    Hartelpark|30|36,50
    Park Vogelenzang Spijkenisse|35|50
    Ruigeplaatbos|30|36,50
    Hoogvliet natuurgebied|35|36,50
    Rhoonse Grienden|25|36,50
    Carnisse Grienden|25|36,50
    Klein Profijt|30|36,50
    Johannapolder|30|36,50
    Zuidpolder Barendrecht|30|36,50
    Oude Maas natuurgebied|25|36,50
    Develbos|30|36,50
    Waalbos|25|36,50
    Ridderkerkse Griend|30|36,50
    Crezéepolder=Crezeepolder|30|36,50
    Gorzenpark|30|36,50
    Donckse Bos|35|36,50
    Huys ten Donck|30|36,50
    Kralingse Bos|10|36,50
    Kralingse Plas|15|36,50
    Lage Bergse Bos|20|36,50
    Hoge Bergse Bos|20|36,50
    Rottemeren|15|36,50
    Zevenhuizerplas|20|36,50
    Nessebos|25|36,50
    Zevenhuizer Zoom|30|36,50
    Bleiswijkse Fles|35|36,50
    Koornmolengat|35|36,50
    Bergse Bos|20|36,50
    Schiebroekse Park|25|36,50
    Wilgenplaspark|30|36,50
    Vroesenpark|15|50
    Zuiderpark Rotterdam|15|50
    Het Park Rotterdam|15|50
    Museumpark Rotterdam|15|50
    Park Schoonoord|25|50
    Essenburgpark|25|36,50
    Dakpark Rotterdam|20|50
    Park Zestienhoven|30|36,50
    Eiland van Brienenoord|20|36,50
    Mallegatpark|30|50
    Nassauhavenpark|30|50
    Park De Twee Heuvels|25|50
    Beverwaardse Park|35|50
    Hitland=Park Hitland|25|36,50
    Schollebos|25|36,50
    Krimpenerhout|25|36,50
    Loetbos=Het Loetbos|25|36,50
    Berkenwoudse Driehoek|30|36,50
    Berkenwoudse Boezem|35|36,50
    Veerstalblok|35|36,50
    Bilwijk|35|36,50
    Kattendijksblok|40|36,50
    Oudeland Krimpenerwaard|40|36,50
    De Hooge Boezem achter Haastrecht|30|36,50
    Stein=Steinse Groen|25|36,50
    Goudse Hout|20|36,50
    Reeuwijkse Hout|20|36,50
    Reeuwijkse Plassen|15|36,50
    Broekvelden-Vettenbroek|30|36,50
    Sluipwijkse Plassen|30|36,50
    Oukoopse Tiendweg|40|36,50
    Oukoop Reeuwijk|40|36,50
    Polder Stein Noord|40|36,50
    Polder Stein Zuid|40|36,50
    Nieuwkoopse Plassen|15|36,50
    De Haeck=De Haeck Nieuwkoop|30|36,50
    Lusthof De Haeck|30|36,50
    Groene Jonker|25|36,50
    Ruygeborg|30|36,50
    Meijegraslanden|30|36,50
    Schraallanden langs de Meije|35|36,50
    Langeraarse Plassen|25|36,50
    Zegerplas|25|36,50
    Park Zegersloot|25|36,50
    Weteringpark Alphen|30|36,50
    Landgoed De Houtkamp|25|36,50
    Wijde Aa Zuid-Holland|30|36,50
    Braassemermeer|25|36,50
    Kagerplassen|20|36,50
    Donkse Laagten|25|36,50
    Zouweboezem|25|36,50
    Kinderdijkse Boezems|20|36,50
    Achterwaterschap natuurgebied|35|36,50
    Alblasserbos|25|36,50
    Souburgh=Park Souburgh|30|36,50
    Kortland natuurgebied|35|36,50
    Merwelanden|25|36,50
    Dordtse Biesbosch|15|36,50
    Sliedrechtse Biesbosch|20|36,50
    Hollandse Biesbosch|15|36,50
    Nieuwe Dordtse Biesbosch|20|36,50
    Tongplaat|25|36,50
    Zuidplaatje|35|36,50
    Louisa- en Cannemanspolder|35|36,50
    Elzen=De Elzen|25|36,50
    Wantijpark|20|50
    Dubbelmondepark|25|50
    Park Merwestein|25|50
    Weizigtpark|25|50
    Tiengemeten|15|36,50
    Korendijkse Slikken|25|36,50
    Spuimonding|30|36,50
    Leenheerenpolder|35|36,50
    Oosterse Bekade Gorzen|40|36,50
    Polder Oude Land van Strijen|25|36,50
    Oudeland van Strijen|25|36,50
    Oeverlanden Hollands Diep|30|36,50
    Zeehondenplaat|30|36,50
    Ventjagersplaten|30|36,50
    Hellegatsplaten|25|36,50
    Krammerse Slikken|30|36,50
    Slikken van Flakkee|20|36,50
    Battenoord|30|36,50
    Preekhilpolder|30|36,50
    Kleistee=De Kleistee|30|36,50
    Westduinen Goeree|20|36,50
    Middelduinen Goeree|25|36,50
    Oostduinen Goeree|25|36,50
    Kwade Hoek=De Kwade Hoek|20|36,50
    Springertduinen|30|36,50
    Brouwersdam|15|50
  `, [], 50, {
    land: "Nederland",
    provincie: "Zuid-Holland",
    continent: "EU"
  });

  /* ==========================================================
     107. NEDERLANDSE NATUURGEBIEDEN UTRECHT
  ========================================================== */

  registreerObjecten("natuurgebied", `
    Utrechtse Heuvelrug|10|36,50
    Kaapse Bossen|15|36,50
    Leersumse Veld|20|36,50
    Leersumse Plassen|25|36,50
    Amerongse Bos|20|36,50
    Amerongse Berg|20|36,50
    Amerongse Bovenpolder|25|36,50
    Elster Buitenwaarden|35|36,50
    Plantage Willem III|25|36,50
    Remmerdense Heide|30|36,50
    Grebbeberg=De Grebbeberg|15|36,50
    Blauwe Kamer=De Blauwe Kamer|20|36,50
    Laarsenberg|25|36,50
    Kwintelooijen|25|36,50
    Prattenburg=Landgoed Prattenburg|25|36,50
    Elsterberg|25|36,50
    Rhenense Heuvelrug|30|36,50
    Landgoed Remmerstein|30|36,50
    Landgoed Zuylestein|25|36,50
    Darthuizerberg|30|36,50
    Darthuizerpoort|35|36,50
    Landgoed Broekhuizen|25|36,50
    Landgoed Sandenburg|30|36,50
    Landgoed Lunenburg|30|36,50
    Landgoed Hindersteyn|35|36,50
    Landgoed Walenburg|35|36,50
    Landgoed Weerdesteyn|35|36,50
    Landgoed Sterkenburg|30|36,50
    Landgoed Leeuwenburg|35|36,50
    Landgoed Moersbergen|30|36,50
    Landgoed Huis Doorn|20|50
    Doornse Gat|20|36,50
    Ruiterberg=Landgoed Ruiterberg|25|36,50
    Hoog Moersbergen|30|36,50
    Stameren|30|36,50
    Hoog Kanje|25|36,50
    Heidestein|20|36,50
    Bornia|20|36,50
    Noordhout|25|36,50
    Landgoed Den Treek-Henschoten=Den Treek-Henschoten|20|36,50
    Henschotermeer|15|36,50
    Treekerpunt|30|36,50
    Leusderheide|20|36,50
    Kozakkenput=De Kozakkenput|25|36,50
    Zeisterbos|15|36,50
    Zeister Heide|25|36,50
    Panbos Zeist|20|36,50
    Biltse Duinen|25|36,50
    Houdringe=Landgoed Houdringe|25|36,50
    Beerschoten=Landgoed Beerschoten|20|36,50
    Landgoed Vollenhoven|25|36,50
    Landgoed Sandwijck|25|36,50
    Landgoed Oostbroek|20|36,50
    Niënhof=Landgoed Niënhof|25|36,50
    Amelisweerd|10|36,50
    Oud-Amelisweerd|15|36,50
    Nieuw-Amelisweerd|15|36,50
    Rhijnauwen=Rhijnauwen landgoed|15|36,50
    Landgoed Wulperhorst|25|36,50
    Landgoed Blikkenburg|30|36,50
    Landgoed Schoonoord Zeist|30|36,50
    Slot Zeist park|20|50
    Landgoed Pavia|25|36,50
    Landgoed Molenbosch|30|36,50
    Landgoed De Breul|30|36,50
    Landgoed Bornia|25|36,50
    Landgoed Heidestein|25|36,50
    Austerlitz natuurgebied|20|36,50
    Pyramide van Austerlitz=Piramide van Austerlitz|15|50
    Boswachterij Austerlitz|20|36,50
    De Krakeling|25|36,50
    Wallenburg|30|36,50
    De Laagt|35|36,50
    De Paltz=Landgoed De Paltz|25|36,50
    Park Vliegbasis Soesterberg|20|36,50
    Soesterbergse Heide|25|36,50
    Oude Kamp Soesterberg|30|36,50
    De Stompert|25|36,50
    Vlasakkers|25|36,50
    Soester Duinen=Soesterduinen|15|36,50
    Lange Duinen|15|36,50
    Korte Duinen|20|36,50
    Monnikenbosch=Monnikenbos Soest|25|36,50
    De Zoom Soest|30|36,50
    Birkhoven|20|36,50
    Bokkeduinen|25|36,50
    Bos Birkhoven|20|36,50
    Klein Zwitserland Amersfoort|25|36,50
    Nimmerdor|25|36,50
    Schothorst=Park Schothorst|20|36,50
    Waterwingebied Amersfoort|25|36,50
    Park Randenbroek|20|50
    Heiligenbergerbeekdal|25|36,50
    Landgoed Heiligenberg|25|36,50
    Landgoed Den Treek|20|36,50
    Landgoed De Boom|25|36,50
    Landgoed Geerestein|30|36,50
    Landgoed Lockhorst|30|36,50
    De Schoolsteegbosjes|35|36,50
    Bloeidaal|25|36,50
    De Schammer|25|36,50
    Stoutenburg=Landgoed Stoutenburg|25|36,50
    Landgoed Emelaar|35|36,50
    De Birkt|30|36,50
    Pijnenburg=Landgoed Pijnenburg|25|36,50
    Baarnse Bos|20|36,50
    Landgoed Groeneveld=Kasteel Groeneveld park|20|36,50
    Landgoed Buitenzorg|30|36,50
    Landgoed Drakenburg|30|36,50
    Hoge Vuursche|20|36,50
    Lage Vuursche|15|36,50
    De Vuursche|20|36,50
    Boswachterij De Vuursche|20|36,50
    Maartensdijkse Bos|25|36,50
    Smithuyserbos Utrecht|35|36,50
    Ridderoordse Bossen|30|36,50
    Ridderoordse Heide|30|36,50
    Eyckenstein=Landgoed Eyckenstein|25|36,50
    Landgoed Rustenhoven|30|36,50
    Landgoed Persijn|35|36,50
    Landgoed Roverestein|35|36,50
    Westbroekse Zodden|25|36,50
    Oostelijke Binnenpolder van Tienhoven|30|36,50
    Molenpolder=De Molenpolder|25|36,50
    Bethunepolder|25|36,50
    Maarsseveense Plassen|15|36,50
    Tienhovense Plassen|20|36,50
    Loosdrechtse Plassen|15|36,50
    Breukeleveense Plas|25|36,50
    Stille Plas|30|36,50
    Kievitsbuurt|30|36,50
    Scheendijk|25|50
    Vinkeveense Plassen|15|36,50
    Botshol|20|36,50
    Waverhoek|25|36,50
    Groot Wilnis-Vinkeveen|30|36,50
    Demmerikse Polder|30|36,50
    Marickenland|25|36,50
    Polderreservaat Demmerik|30|36,50
    Landgoed Gunterstein|30|36,50
    Landgoed Nijenrode|25|36,50
    Landgoed Over-Holland|30|36,50
    Landgoed Sterreschans|35|36,50
    Landgoed Rupelmonde|35|36,50
    Landgoed Vreedenhoff|35|36,50
    Landgoed Beek en Hoff|30|36,50
    Landgoed Goudestein|25|36,50
    Landgoed Doornburgh|25|36,50
    Landgoed Vechtoever|35|36,50
    Zuylen=Slot Zuylen park|25|50
    Haarzuilens|20|36,50
    Landgoed Haarzuilens|20|36,50
    Wielrevelt|25|36,50
    Parkbos De Haar|30|36,50
    Maximapark=Máximapark|15|50
    Haarrijnseplas|20|36,50
    Park Leidsche Rijn|20|50
    Park Voorn|30|50
    Park Transwijk|20|50
    Julianapark Utrecht|20|50
    Griftpark|15|50
    Wilhelminapark Utrecht|15|50
    Lepelenburg|20|50
    Park Bloeyendael|25|36,50
    Voorveldse Polder|25|36,50
    Noorderpark Utrecht|25|36,50
    Ruigenhoek=Fort Ruigenhoek natuurgebied|25|36,50
    Gagelbos|25|36,50
    Gagelpolder|30|36,50
    Utrechtse Botanische Tuinen|20|50
    De Uithof natuurgebied|25|36,50
    Laagraven|25|36,50
    Nedereindse Plas|25|36,50
    IJsselbos|25|36,50
    Park Oudegein|20|36,50
    Park Kokkebogaard|30|50
    Tull en 't Waal natuurgebied|30|36,50
    Steenwaard|25|36,50
    Honswijkerplas|25|36,50
    Schalkwijkse Buitenwaard|30|36,50
    Fort Honswijk natuurgebied|25|36,50
    Lunet aan de Snel|30|36,50
    Verdronken Bos Houten|30|36,50
    Kooikersplas|25|36,50
    Rietplas Houten|25|36,50
    Nieuw Wulven|25|36,50
    Landgoed Wickenburgh|30|36,50
    Landgoed Schonauwen|30|36,50
    Kromme Rijngebied|20|36,50
    Gravenbol|25|36,50
    Lunenburgerwaard|30|36,50
    Sandenburgerwaard|35|36,50
    Waarden van Gravenbol|35|36,50
    Bosscherwaarden|30|36,50
    Scherpenzeelse Heide|35|36,50
    Groot Zandbrink|35|36,50
    Valleikanaalgebied|25|36,50
    Binnenveld=Het Binnenveld|20|36,50
    Binnenveldse Hooilanden|25|36,50
    Bennekomse Meent|30|36,50
    Hel Blauwe Hel=Blauwe Hel|30|36,50
    De Hel|30|36,50
    Fort bij Vechten natuurgebied|25|36,50
    Bokkengat|40|36,50
    Willeskop=Vogelreservaat Willeskop|25|36,50
    Benschopper Boezem|30|36,50
    Linschoten=Landgoed Linschoten|25|36,50
    Polder Achthoven|35|36,50
    De Kievit Woerden|30|36,50
    Brediuspark|25|50
    Cattenbroekplas|25|36,50
    Harmelerwaard|30|36,50
    Jaarsveldse Uiterwaarden|30|36,50
    Lopikerwaard|25|36,50
    Zouweboezem|20|36,50
    Bolgerijense Grienden|25|36,50
    Autenase Grienden|30|36,50
    Polder Bolgerijen|35|36,50
    Polder Autena|35|36,50
    Middelwaard Vianen|30|36,50
    Vianense Bos|30|36,50
    Viaanse Bos|30|36,50
  `, [], 50, {
    land: "Nederland",
    provincie: "Utrecht",
    continent: "EU"
  });

  /* ==========================================================
     108. NEDERLANDSE NATUURGEBIEDEN FLEVOLAND
  ========================================================== */

  registreerObjecten("natuurgebied", `
    Oostvaardersplassen=De Oostvaardersplassen|10|36,50
    Oostvaardersveld|25|36,50
    Kotterbos|20|36,50
    Oostvaardersbos|20|36,50
    Hollandse Hout|25|36,50
    Praambult|30|36,50
    Knardijk|25|50
    Lepelaarplassen|20|36,50
    Trekvogelgrasland|30|36,50
    Natte Graslanden Almere|35|36,50
    Wilgenbos|25|36,50
    Pampushout|20|36,50
    Kromslootpark|20|36,50
    Beginbos|25|36,50
    Vroege Vogelbos|25|36,50
    Waterlandse Bos|25|36,50
    Cirkelbos|25|36,50
    Museumbos|30|36,50
    Almeerderhout|20|36,50
    Kathedralenbos|25|36,50
    Bos der Onverzettelijken|25|36,50
    Leeghwaterbos|30|36,50
    Meridiaanpark|25|36,50
    Beatrixpark Almere|20|50
    Hannie Schaftpark|25|50
    Lumièrepark=Lumierepark|25|50
    Den Uylpark|25|50
    Stadslandgoed De Kemphaan=De Kemphaan|20|36,50
    Gooimeerkust|25|36,50
    Zilverstrand|20|50
    Almeerderstrand|20|50
    Kuinderbos|20|36,50
    Kuinderplas|25|36,50
    Schoterveld|30|36,50
    Waterloopbos=Het Waterloopbos|15|36,50
    Voorsterbos|20|36,50
    Wendelbos|25|36,50
    Kadoelerbos|25|36,50
    Kraggenburgerbos|25|36,50
    Reve-Abbertbos|25|36,50
    Abbertbos|25|36,50
    Roggebotzand|25|36,50
    Wisentbos|25|36,50
    Lage Vaart natuurgebied|30|36,50
    Hoge Vaart natuurgebied|30|36,50
    Harderbos|20|36,50
    Harderbroek|25|36,50
    Harderbos Horsterwold|30|36,50
    Horsterwold|15|36,50
    Stille Kern=De Stille Kern|20|36,50
    Hulkesteinse Bos|25|36,50
    Nulderhoek|30|36,50
    Tulpeiland|25|50
    Wolderwijd natuurgebied|25|36,50
    Spiekbos|30|36,50
    Bremerbergbos|25|36,50
    Spijkbos=Spijk-Bremerberg|25|36,50
    Ellerslenk|30|36,50
    Larserbos|25|36,50
    Natuurpark Lelystad|15|36,50
    Overijsselse Hout|25|36,50
    Gelderse Hout|25|36,50
    Oostrandpark|25|50
    Zuigerplasbos|25|36,50
    Bergbos Lelystad|25|36,50
    Visvijverbos|25|36,50
    Houtribbos|25|36,50
    Houtribhoogte|30|36,50
    Batavia natuurgebied|25|36,50
    Marker Wadden|15|36,50
    Trintelzand|25|36,50
    IJsseloog|30|50
    Schokland|15|50
    Schokkerbos|25|36,50
    Urkerbos|20|36,50
    Toppad Urk|30|36,50
    Staartreservaat Urk|35|36,50
    Casteleynsplas|25|36,50
    Emmelerbos|20|36,50
    Burchttocht|30|36,50
    Tollebekerbos|30|36,50
    Nagelerbos|30|36,50
    Ens bosgebied|30|36,50
    Vogeleiland Zwarte Meer|30|36,50
    Ramspol natuurgebied|30|36,50
  `, [], 50, {
    land: "Nederland",
    provincie: "Flevoland",
    continent: "EU"
  });

  /* ==========================================================
     109. NEDERLANDSE NATUURGEBIEDEN FRIESLAND
  ========================================================== */

  registreerObjecten("natuurgebied", `
    Alde Feanen=De Alde Feanen|15|36,50
    Princenhof=Prinsenhof|25|36,50
    Jan Durkspolder|30|36,50
    Wikelslân=Wikelslan|35|36,50
    Reid om 'e Krite|35|36,50
    Laban=De Laban|40|36,50
    Rottige Meente|25|36,50
    Brandemeer|25|36,50
    Lindevallei|25|36,50
    Lendevallei|25|36,50
    Helomavaart natuurgebied|35|36,50
    Oosterschar=It Easterskar|25|36,50
    Nannewiid=Nannewijd|20|36,50
    Tjongerdellen|30|36,50
    Tjongervallei|25|36,50
    Tjongerdal|25|36,50
    Katlijker Schar=Ketliker Skar|25|36,50
    Katlijker Heide|30|36,50
    Oranjewoud=Oranjewâld|15|36,50
    Landgoed Oranjewoud|20|36,50
    Reigersbos Oranjewoud|30|36,50
    Overtuin Oranjewoud|25|50
    Tjaarda's Bos|25|36,50
    De Kiekenberg|30|36,50
    Delleboersterheide|25|36,50
    Diakonievene=Diaconievene|30|36,50
    Schaopedobbe=Schapedobbe|30|36,50
    Stuttebosch|30|36,50
    Bekhofschans|30|50
    De Blesse natuurgebied|35|36,50
    Spokedam|35|36,50
    Koepelbos|30|36,50
    Noordwolder Meente|30|36,50
    Fochteloërveen=Fochteloerveen|15|36,50
    Drents-Friese Wold|15|36,50
    Bosberg Appelscha|20|36,50
    Kale Duinen=Aekingerzand|20|36,50
    Canadameer|25|36,50
    Ravenswoud natuurgebied|25|36,50
    Compagnonsbossen|30|36,50
    Mandefjild=Mandefield|25|36,50
    Bakkeveense Duinen|20|36,50
    Slotplaats=De Slotplaats|20|36,50
    Heide van Allardsoog|25|36,50
    Duurswouderheide|20|36,50
    Wijnjeterper Schar=Wijnjeterper Skar|25|36,50
    Van Oordt's Mersken|25|36,50
    Hemrikker Schar|30|36,50
    Lippenhuisterheide|25|36,50
    Terwispeler Grootschar|30|36,50
    Koningsdiep natuurgebied|25|36,50
    Beetsterzwaagse Bossen|20|36,50
    Lauswolt=Landgoed Lauswolt|25|36,50
    Wallebos|20|36,50
    Lyndensteyn|25|50
    Harinxmastate|30|50
    Drachtster Bos|25|36,50
    Slingepark|25|50
    De Folgeren|30|36,50
    De Naturij|25|50
    De Veenhoop natuurgebied|25|36,50
    Kraanlannen|30|36,50
    Petgatten De Feanhoop|30|36,50
    Polder De Dulf|30|36,50
    De Leijen=De Leien|20|36,50
    De Putten Rottevalle|30|36,50
    Burgumer Mar=Bergumermeer|20|36,50
    Polder Burgumer Mar|35|36,50
    Noardlike Fryske Wâlden|20|36,50
    Noorderpark Dokkum|30|50
    Fogelsanghstate|25|36,50
    Veenkloosterbos|25|36,50
    Kollumerwaard|25|36,50
    Lauwersmeer|10|36,50
    Ezumakeeg|20|36,50
    Bantpolder|25|36,50
    Anjumer Kolken|30|36,50
    De Kolken Anjum|30|36,50
    Peazemerlannen=Paezemerlannen|30|36,50
    Wierumer Wad|30|36,50
    Noard-Fryslân Bûtendyks=Noord-Friesland Buitendijks|25|36,50
    kweldergebied Noord-Friesland|25|36,50
    Zwarte Haan|25|36,50
    Bildtpollen|30|36,50
    Ried natuurgebied|35|36,50
    Hegewiersterfjild|30|36,50
    Makkumer Noordwaard|25|36,50
    Makkumer Zuidwaard|25|36,50
    Kooiwaard|30|36,50
    Piaam natuurgebied|25|36,50
    Workumerwaard|25|36,50
    Workumer Buitenwaard|30|36,50
    Stoenckherne|35|36,50
    Bocht van Molkwerum|30|36,50
    Mokkebank|30|36,50
    Mirnser Klif|20|36,50
    Rode Klif=Reaklif|20|36,50
    Oudemirdumer Klif|25|36,50
    Gaasterlandse Bossen|20|36,50
    Rijsterbos=Rysterbosk|15|36,50
    Starnumanbossen|25|36,50
    Bremer Wildernis|25|36,50
    Elfbergen|25|36,50
    Fonteinbos|20|36,50
    Jolderenbos|25|36,50
    Lycklamabos=Lycklama-bos|25|36,50
    Harichsterbos|30|36,50
    Sondeler Leien|25|36,50
    Steile Bank|25|36,50
    Mokkebank Gaasterland|30|36,50
    Fluessen|20|36,50
    Heegermeer|20|36,50
    Witte en Zwarte Brekken|25|36,50
    Oudegaaster Brekken|25|36,50
    De Gouden Boaiem=Gouden Bodem|25|36,50
    Polder Graverij|35|36,50
    Potskar|35|36,50
    Skrok|25|36,50
    Skrins|25|36,50
    Lionserpolder|30|36,50
    Wommels natuurgebied|35|36,50
    Eendekooi van Goënga|35|36,50
    Sneekermeergebied|20|36,50
    Terkaplesterpoelen|25|36,50
    Grutte Wielen=Grote Wielen|20|36,50
    Ryptsjerksterpolder=Rijperkerkerpolder|25|36,50
    Binnemiede|30|36,50
    Koekoekspetten|30|36,50
    Kleine Wielen|20|36,50
    Leeuwarder Bos|20|36,50
    Rengerspark|20|50
    Prinsentuin Leeuwarden|15|50
    Froskepôlle=Froskepolle|25|36,50
    Potmarge|25|36,50
    De Groene Ster|20|36,50
    Park Vijversburg=Bos van Ypey|25|50
    Tusken Mar en Leyen|30|36,50
    Waddengebied Friesland|15|36,50
    Duinen van Vlieland|15|36,50
    Vliehors=De Vliehors|20|36,50
    Kroon's Polders=Kroonspolders|20|36,50
    Oude Kooi Vlieland|25|36,50
    Nieuwe Kooi Vlieland|30|36,50
    Bomenland Vlieland|25|36,50
    Lange Paal|25|36,50
    Kooispleklid|35|36,50
    Meeuwenduinen Vlieland|30|36,50
    Pad van Dertig|35|36,50
    Vuurboetsduin|25|36,50
    Posthuiswad|30|36,50
    Oostervallei Vlieland|30|36,50
    Duinen van Terschelling|15|36,50
    Boschplaat=De Boschplaat|15|36,50
    Noordsvaarder|20|36,50
    Groene Strand Terschelling|20|36,50
    Kroonpolders Terschelling|25|36,50
    Griltjeplak|30|36,50
    Waterplak|30|36,50
    Doodemanskisten|30|36,50
    Formerumerbos|25|36,50
    Hoornse Bos|25|36,50
    West-Terschellinger Bos|25|36,50
    Hoorner Kooi|30|36,50
    Liesingerplak|35|36,50
    Sterneplak|35|36,50
    Koegelwieck|25|36,50
    Landerumerheide|25|36,50
    Bessenschuur natuurgebied|30|36,50
    Cupido's Polder|30|36,50
    Koggegronden|35|36,50
    Amelander Duinen|15|36,50
    Oerd=Het Oerd|20|36,50
    Hon=De Hon|25|36,50
    Hagedoornveld|25|36,50
    Hollumerbos|25|36,50
    Ballumerbos|25|36,50
    Nesserbos|25|36,50
    Vleijen=De Vleijen|25|36,50
    Lange Duinen Ameland|25|36,50
    Roosduinen|25|36,50
    Kooiduinen Ameland|30|36,50
    Zwanewaterduinen|25|36,50
    Noordkeeg|30|36,50
    Feugelpôlle=Feugelpölle|30|36,50
    Nationaal Park Schiermonnikoog|15|36,50
    Kobbeduinen|20|36,50
    Oosterkwelder|20|36,50
    Westerplas|20|36,50
    Westerstrand Schiermonnikoog|20|36,50
    Groenglop|25|36,50
    Kapenglop|25|36,50
    Hertenbosvallei|30|36,50
    Bospad Schiermonnikoog|30|36,50
    Berkenplas|25|36,50
    Willemsduin|30|36,50
    Rif Schiermonnikoog|30|36,50
    Engelsmanplaat|30|36,50
    Griend|25|36,50
    Richel Waddenzee|35|36,50
  `, [], 50, {
    land: "Nederland",
    provincie: "Friesland",
    continent: "EU"
  });

  /* ==========================================================
     110. NEDERLANDSE NATUURGEBIEDEN GRONINGEN
  ========================================================== */

  registreerObjecten("natuurgebied", `
    Lauwersmeer|15|36,50
    Ballastplaatbos|25|36,50
    Marnewaard|25|36,50
    Schildhoek|30|36,50
    Pompsterplaat|35|36,50
    Kollumerplaat|30|36,50
    Sennerplaat|35|36,50
    Zuidelijke Ballastplaat|35|36,50
    Zoutkamperplaat|35|36,50
    Vlinderbalg|35|36,50
    Rottumeroog|25|36,50
    Rottumerplaat|30|36,50
    Zuiderduin|35|36,50
    Noordpolderzijl|20|36,50
    Noordpolder|25|36,50
    Uithuizerwad|30|36,50
    Ruidhorn|30|36,50
    Dollard=De Dollard|15|36,50
    Breebaartpolder=Polder Breebaart|25|36,50
    Punt van Reide|20|36,50
    Reiderwolderpolder|30|36,50
    Termunten natuurgebied|25|36,50
    Johannes Kerkhovenpolder|30|36,50
    Kweldergebied Dollard|25|36,50
    Midwolderbos|20|36,50
    Landgoed Ennemaborg|20|36,50
    Oldambtmeer|15|36,50
    Tjamme=De Tjamme|25|36,50
    Reiderwolde|25|36,50
    Finsterwolder Bos|30|36,50
    Beertsterplas|25|36,50
    Bellingwolderbos|25|36,50
    Lethe natuurgebied|30|36,50
    Westerwolde|15|36,50
    Dal van de Ruiten Aa|20|36,50
    Dal van de Mussel Aa|25|36,50
    Smeerling|20|36,50
    Metbroekbos|25|36,50
    Lieftinghsbroek|25|36,50
    Eemboerveld|30|36,50
    Ter Wupping|25|36,50
    Tichelberg|30|36,50
    Giezelbaarg|30|36,50
    Holte natuurgebied|30|36,50
    Ter Apeler Bossen|20|36,50
    Roelage|30|36,50
    Kloosterbos Ter Apel|20|36,50
    Sellingerbossen|20|36,50
    Sellingerbeetse|25|36,50
    Beetser Koele|25|36,50
    Ter Borg|25|36,50
    Ter Borgerveld|30|36,50
    Jipsinghuizerveld|30|36,50
    Bourtangerveld|25|36,50
    Bourtangermoeras|25|36,50
    Bourtanger Moor|25|36,50
    Klooster Ter Apel|20|50
    Vlagtwedder natuurgebied|30|36,50
    Wedderbergen|25|36,50
    Weddermeeden|30|36,50
    Hoorndermeeden|30|36,50
    De Gaast natuurgebied|35|36,50
    Pekelder Bos|25|36,50
    Heeresmeer|25|36,50
    Pagedal|25|36,50
    Pagebos|25|36,50
    Veenkoloniaal Museumpark|30|50
    Borgerswold|20|36,50
    Langebosschemeer|25|36,50
    Adriaan Tripbos|30|36,50
    Gorechtpark|25|36,50
    Drevenbos|25|36,50
    Zuidlaardermeergebied|15|36,50
    Onnerpolder|25|36,50
    Oostpolder Zuidlaardermeer|25|36,50
    Kropswolderbuitenpolder|30|36,50
    Westerbroekstermadepolder|30|36,50
    Leinwijk|25|36,50
    Wolfsbarge|25|36,50
    Westerbroek natuurgebied|25|36,50
    Foxholstermeer|25|36,50
    Scharmerplas|25|36,50
    Borgmeren|25|36,50
    Roegwold='t Roegwold|20|36,50
    Dannemeer|25|36,50
    Tetjehorn|25|36,50
    Schildmeer|20|36,50
    Westerpolder|30|36,50
    Ae's Woudbloem|30|36,50
    Baggerputten Slochteren|25|36,50
    Fraeylemaborg=Landgoed Fraeylemaborg|20|36,50
    Hooge Meeden|35|36,50
    Slochterbos|25|36,50
    Heemtuin Muntendam|25|36,50
    Tussen de Venen|25|36,50
    Woldmeer|25|36,50
    Kardingermaar natuurgebied|30|36,50
    Kardinge|15|36,50
    Beijumerbos|25|36,50
    Lewenborg natuurgebied|25|36,50
    Eelderbaan|25|36,50
    Stadspark Groningen|15|50
    Noorderplantsoen|10|50
    Sterrebos Groningen|20|50
    Martinikerkhof|20|50
    Prinsentuin Groningen|15|50
    Hoornsemeer|20|36,50
    Hoornseplas|20|36,50
    Piccardthofplas|25|36,50
    Piccardthof|25|36,50
    Paterswoldsemeer|20|36,50
    Friesche Veen|25|36,50
    De Braak Eelde|25|36,50
    Quintusbos|25|36,50
    Appèlbergen=Appelbergen|20|36,50
    Noordlaarderbos|20|36,50
    Besloten Venen|30|36,50
    Oosterpolder|30|36,50
    Helperzoom|25|36,50
    Polder Oosterland|30|36,50
    Reitdiepgebied|20|36,50
    Koningslaagte|25|36,50
    Paddepoel natuurgebied|30|36,50
    Oude Ae|30|36,50
    Selwerderhof|25|50
    Middag-Humsterland|20|36,50
    Polder Oude Riet|30|36,50
    Dwarsdiepgebied|25|36,50
    Leekstermeergebied|20|36,50
    Lettelberterpetten|30|36,50
    Matsloot natuurgebied|30|36,50
    Tolberter Petten|30|36,50
    Nienoord=Landgoed Nienoord|20|36,50
    Coendersborg=Landgoed Coendersborg|25|36,50
    Nanninga's Bosch|30|36,50
    Curringherveld|25|36,50
    Trimunt|25|36,50
    Jilt Dijksheide|30|36,50
    Haarsterbos|30|36,50
    Polder Bombay|35|36,50
    Abelstok|25|36,50
    Landgoed Verhildersum=Verhildersum|25|36,50
    Borgterrein Allersma|30|36,50
    Allersmaborg|25|50
    Menkemaborg|20|50
    Rensumaborg|25|50
    Ewsum=Landgoed Ewsum|25|36,50
    Borg Welgelegen|30|50
    Loppersumer Wijmers|30|36,50
    Damsterdiep natuurgebied|25|36,50
    Biessumerbos|30|36,50
    Tuikwerderrak|35|36,50
    Vennebroek natuurgebied|30|36,50
  `, [], 50, {
    land: "Nederland",
    provincie: "Groningen",
    continent: "EU"
  });

  /* ==========================================================
     111. NEDERLANDSE NATUURGEBIEDEN DRENTHE
  ========================================================== */

  registreerObjecten("natuurgebied", `
    Dwingelderveld|10|36,50
    Dwingeloo boswachterij|20|36,50
    Lheebroekerzand|25|36,50
    Lheederzand|25|36,50
    Kraloërheide=Kraloerheide|20|36,50
    Dwingeloosche Heide=Dwingeloose Heide|20|36,50
    Benderse|25|36,50
    Holtveen|25|36,50
    Davidsplassen|25|36,50
    Smitsveen|30|36,50
    Poort II|35|36,50
    Drostenveen|30|36,50
    Anserdennen|20|36,50
    Anserveld|25|36,50
    Anser Es|30|36,50
    Ruiner Es|30|36,50
    Ruinerweide|30|36,50
    Boswachterij Ruinen|20|36,50
    Het Echtenerzand=Echtenerzand|25|36,50
    Gijsselterkoelen|30|36,50
    Bovenveen|30|36,50
    Klein Zwitserland Zuidwolde|25|36,50
    Faliebergbos|25|36,50
    Nolderveld|25|36,50
    Zandstuve Zuidwolde|30|36,50
    Het Zwarte Gat=Zwarte Gat|30|36,50
    Kremboong=Het Kremboong|25|36,50
    Oude Kene|25|36,50
    Steenbergerpark|25|50
    Schoonhoven Hoogeveen|25|36,50
    Spaarbankbos|20|36,50
    Mantingerveld=Het Mantingerveld|20|36,50
    Mantingerzand|20|36,50
    Mantingerbos|25|36,50
    Mantingerweiden|25|36,50
    Hullenzand|25|36,50
    Lentsche Veen=Lentscheveen|30|36,50
    Martensplek|25|36,50
    Balingerheide|30|36,50
    Nieuw-Balingerbos|30|36,50
    Scharreveld|25|36,50
    Bruntingerveld|30|36,50
    Terhorsterzand|25|36,50
    Terhorster Es|30|36,50
    Hijkerveld|20|36,50
    Diependal|25|36,50
    Hijkermeer|30|36,50
    Oranje natuurgebied|30|36,50
    Boswachterij Hooghalen|20|36,50
    Groote Zand=Het Groote Zand|20|36,50
    Hingsteveen|25|36,50
    Heuvingerzand|25|36,50
    Westerborkerveld|25|36,50
    Grolloërveen=Grolloerveen|25|36,50
    Boswachterij Grolloo|20|36,50
    Grolloërveld=Grolloerveld|25|36,50
    Elperstroom|20|36,50
    Holmers-Halkenbroek|25|36,50
    Halkenbroek|30|36,50
    Holmers|30|36,50
    Boswachterij Schoonloo|20|36,50
    Schoonloërveld=Schoonloerveld|25|36,50
    Tweelingen=De Tweelingen|25|36,50
    Meeuwenplas|30|36,50
    Boswachterij Sleenerzand|20|36,50
    Sleenerzand|20|36,50
    Kibbelkoele|25|36,50
    Galgenberg Sleen|30|36,50
    Noord-Sleener Es|30|36,50
    Boswachterij Gees|20|36,50
    Hooge Stoep|25|36,50
    Geeserstroom|25|36,50
    Geeserveld|25|36,50
    Geeseres|30|36,50
    Mekelermeer|25|36,50
    Mepper Hooilanden|30|36,50
    Mepperdennen|25|36,50
    Orvelterzand|25|36,50
    Orvelterveld|25|36,50
    Orvelter Es|30|36,50
    Odoornerdennen|25|36,50
    Odoornerveld|25|36,50
    Boswachterij Odoorn|20|36,50
    Boswachterij Exloo|20|36,50
    Exloërzand=Exloerzand|25|36,50
    Molenveld Exloo|20|36,50
    Leewal|25|36,50
    Zoersche Landen|30|36,50
    Valtherbos|20|36,50
    Emmerdennen|15|36,50
    Emmermeer natuurgebied|25|36,50
    Noordbargerbos|20|36,50
    Oosterbos Emmen|20|36,50
    Oosterbos Barger-Compascuum|25|36,50
    Schansbelt|30|36,50
    Bargerveen|10|36,50
    Meerstalblok|20|36,50
    Amsterdamsche Veld=Amsterdamse Veld|20|36,50
    Schoonebeekerveld|20|36,50
    Weiteveen natuurgebied|20|36,50
    Bargermeer|25|36,50
    Berkenrode|25|36,50
    Runde natuurgebied|25|36,50
    Dalerveen natuurgebied|30|36,50
    Holsloot natuurgebied|30|36,50
    De Klencke=Landgoed De Klencke|20|36,50
    Klenckerveld|25|36,50
    Coevorder Bos|25|36,50
    Huttenheugte natuurgebied|25|36,50
    Katshaar=De Katshaar|30|50
    De Mepperdennen|25|36,50
    Drouwenerzand|15|36,50
    Boswachterij Gieten-Borger|20|36,50
    Boomkroonpad|15|50
    Lunsveen|25|36,50
    Drouwenerveld|25|36,50
    Gasselterveld|20|36,50
    Nije Hemelriek=Het Nije Hemelriek|20|36,50
    Hemelrijk Gasselte|25|36,50
    Bonnerklap|25|36,50
    Hunzedal|20|36,50
    Torenveen|25|36,50
    Elzemaat|25|36,50
    Tusschenwater|25|36,50
    Annermoeras|25|36,50
    Wolfsbarge Drenthe|30|36,50
    Noordma|30|36,50
    Drouwenerveen natuurgebied|30|36,50
    Drentsche Aa=Drentse Aa|10|36,50
    Ballooërveld=Ballooerveld|15|36,50
    Gasterse Duinen|15|36,50
    Kampsheide|20|36,50
    Tumulibos|25|36,50
    Kampsbos|30|36,50
    Ballooëres=Ballooeres|25|36,50
    Smalbroeken|30|36,50
    Oudemolensche Diep|25|36,50
    Taarlosche Diep|25|36,50
    Gasterensche Diep|25|36,50
    Loonerdiep|25|36,50
    Rolderdiep|25|36,50
    Deurzerdiep|25|36,50
    Deurzerbroek|30|36,50
    Scheebroekerloop|30|36,50
    Anloërdiepje=Anloerdiepje|25|36,50
    Burgvallen|30|36,50
    Strubben-Kniphorstbosch=De Strubben-Kniphorstbosch|20|36,50
    Kniphorstbos|20|36,50
    Strubben=De Strubben|25|36,50
    Boswachterij Anloo|20|36,50
    Evertsbos|25|36,50
    Pinetum Ter Borgh|25|50
    Molensteeg Gasteren|30|36,50
    Zeegser Duinen|20|36,50
    Schipborgse Diep|25|36,50
    Kymmelsberg|25|36,50
    Vijftig Bunder|20|36,50
    Noordlaarderbos|20|36,50
    De Besloten Venen|30|36,50
    Tynaarlose Rug|30|36,50
    Ubbinkbos|30|36,50
    De Holten|30|36,50
    Asserbos|10|36,50
    Baggelhuizerplas|20|36,50
    Kloosterveen natuurgebied|25|36,50
    Zeijerveld|25|36,50
    Zeijer Wiek|30|36,50
    Zeijer Strubben|30|36,50
    Houtwallen Zeijen|30|36,50
    Witterveld|20|36,50
    Witterzomer|25|36,50
    Pelinckbos|25|36,50
    Amelterbos|25|36,50
    Anne Frankpark Assen|25|50
    Lariksbos|25|36,50
    Landgoed Valkenstijn|25|36,50
    Landgoed Overcingel|25|36,50
    Fochteloërveen|15|36,50
    Bankenbos|25|36,50
    Norgerholt|15|36,50
    Langeloërduinen=Langeloerduinen|20|36,50
    Noordse Veld|20|36,50
    Peestermaden|25|36,50
    Norgse Duinen|20|36,50
    Molenduinen Norg|25|36,50
    Tempelstukken|30|36,50
    Slokkert=De Slokkert|25|36,50
    Groote Diep natuurgebied|25|36,50
    Oostervoortsche Diep|25|36,50
    Mensingebos=Mensinge|20|36,50
    Sterrebos Roden|25|36,50
    Moltmakersstuk|30|36,50
    Lieversche Diep|25|36,50
    Ronostrand|20|36,50
    Steenbergerbos|25|36,50
    Nietapsterbos|25|36,50
    Leekstermeergebied|20|36,50
    Onlanden=De Onlanden|15|36,50
    Peizermaden|20|36,50
    Eeldermaden|20|36,50
    Matslootgebied|25|36,50
    Weeringsbroeken|30|36,50
    Kleibosch=Het Kleibosch|25|36,50
    Natuurschoonbos|25|36,50
    Terheijl natuurgebied|25|36,50
    De Braak Eelde|20|36,50
    Vennebroek|25|36,50
    Lemferdinge|25|36,50
    Vosbergen=Landgoed Vosbergen|25|36,50
    De Duinen Eelde|25|36,50
    Oosterbroek=Landgoed Oosterbroek|25|36,50
    Hooge Esch|30|36,50
    Landgoed De Horst|30|36,50
    Kluivingsbos|25|36,50
    De Mars Eelde|30|36,50
    Elsburger Onland|25|36,50
    Friesche Veen|25|36,50
    Uffelter Binnenveld|25|36,50
    Uffelter Buitenveld|25|36,50
    Holtingerveld=Het Holtingerveld|15|36,50
    Havelterberg|20|36,50
    Bisschopsberg|25|36,50
    Havelter Heide|20|36,50
    Oosterzand Havelte|25|36,50
    Westerzand Havelte|25|36,50
    Brandeveen|25|36,50
    Kolonieveen|30|36,50
    Meeuwenkolonie Havelte|35|36,50
    Blauwe Haan|25|36,50
    Boswachterij Diever|20|36,50
    Dieverzand|20|36,50
    Berkenheuvel|20|36,50
    Witte Bergen Diever|25|36,50
    Hoekenbrink|25|36,50
    Doldersummerveld|20|36,50
    Wapserveld|20|36,50
    Vledder Aa natuurgebied|20|36,50
    Oude Willem|20|36,50
    Aekingerzand|15|36,50
    Aekingerbroek|25|36,50
    Grenspoel|25|36,50
    Boschoord|25|36,50
    Frederiksoord koloniebossen|20|36,50
    Sterrebos Frederiksoord|25|36,50
    Wilhelminaoord koloniebossen|25|36,50
    Veenhuizen koloniebossen|20|36,50
    Esmeer=Het Esmeer|25|36,50
    Bankenbosch|25|36,50
    Norger Esdorpenlandschap|25|36,50
    Reestdal|15|36,50
    Wildenberg natuurgebied|25|36,50
    Rabbinge|25|36,50
    Takkenhoogte|25|36,50
    Meeuwenveen|25|36,50
    Schrapveen|25|36,50
    De Wijkerbos|30|36,50
    Dickninge=Landgoed Dickninge|25|36,50
    Havixhorst=Landgoed Havixhorst|25|36,50
    Reestpark|25|36,50
    Hesselingen|30|36,50
    Wilhelminapark Meppel|20|50
    Wandelbos Meppel|25|36,50
    Berggierslanden|30|36,50
    De Kiersche Wijde|30|36,50
  `, [], 50, {
    land: "Nederland",
    provincie: "Drenthe",
    continent: "EU"
  });

  /* ==========================================================
     112. NEDERLANDSE NATUURGEBIEDEN ZEELAND
  ========================================================== */

  registreerObjecten("natuurgebied", `
    Oosterschelde|10|36,50
    Westerschelde|10|36,50
    Verdronken Land van Saeftinghe=Saeftinghe|15|36,50
    Verdronken Zwarte Polder|20|36,50
    Het Zwin=Zwin|15|36,50
    Zwinweide|25|36,50
    Kievittepolder|25|36,50
    Oudelandse Polder|30|36,50
    Sophiapolder Zeeuws-Vlaanderen|30|36,50
    Sint Kruiskreek|30|36,50
    Groote Gat Oostburg=Grote Gat Oostburg|25|36,50
    Groote Gat Koewacht|30|36,50
    Passageule|25|36,50
    Linie van Oostburg|30|36,50
    Wallen van Sluis|25|36,50
    Wallen van Retranchement|25|36,50
    Wallen van Aardenburg|25|36,50
    De Plate|30|36,50
    Biezenkreek|30|36,50
    De Blikken|25|36,50
    Baarzandse Kreek|30|36,50
    De Reep|30|36,50
    Nummer Een natuurgebied|25|36,50
    Hooge Platen|25|36,50
    Paulinaschor|25|36,50
    Braakman=De Braakman|20|36,50
    Braakman-Noord|25|36,50
    Braakman-Zuid|25|36,50
    Braakmankreek|25|36,50
    Isabellahaven|30|36,50
    Canisvliet|25|36,50
    Zwartenhoekse Kreek|30|36,50
    Axelse Kreek|25|36,50
    Axelse Bos|25|36,50
    Smitsschorre|25|36,50
    Groot Eiland=Het Groot Eiland|25|36,50
    Vlaamse Kreek|30|36,50
    Zestigvoetkreek|30|36,50
    Boschkreek|30|36,50
    Moerschans|30|36,50
    Liniedijk Hulst|25|36,50
    Wallen van Hulst|20|36,50
    Clingse Bossen|20|36,50
    Waterwingebied Sint Jansteen|25|36,50
    Steense Bossen|25|36,50
    Wildelanden|30|36,50
    Schor van Baalhoek|30|36,50
    Schor van Ossenisse|30|36,50
    Hellegatpolder|30|36,50
    Perkpolder natuurgebied|25|36,50
    Hedwigepolder|25|36,50
    Hedwige-Prospergebied|25|36,50
    Manteling van Walcheren=De Manteling|15|36,50
    Oranjezon|15|36,50
    Duinbeek|25|36,50
    Westhove=Landgoed Westhove|20|36,50
    Berkenbosch|25|36,50
    Hoogduin|25|36,50
    Overduin|25|36,50
    Zeeduin|25|36,50
    Duinvliet|25|36,50
    Duno|25|36,50
    Schoonoord Oostkapelle|30|36,50
    De Goudplaat|25|36,50
    Veerse Bos|20|36,50
    Kreek van Veere=Veerse Kreek|25|36,50
    Veerse Meer|15|36,50
    Haringvreter|25|36,50
    Aardbeieneiland|30|36,50
    Middelplaten|25|36,50
    Schotsman=De Schotsman|20|36,50
    Ruiterplaat|25|36,50
    Banjaard natuurgebied|20|36,50
    Schorren van de Onrustpolder|30|36,50
    Inlaag Anna-Frisopolder|30|36,50
    Inlaag Keihoogte|30|36,50
    Inlaag Vlietepolder|30|36,50
    Inlaag 's-Gravenhoek|30|36,50
    Inlaag Oesterput|30|36,50
    Inlaag Wanteskuup|30|36,50
    Inlaag Waterhoefje|35|36,50
    Inlaag Torenpolder|35|36,50
    Inlaag Weel|35|36,50
    De Paardekreek|25|36,50
    Kwistenburg|30|36,50
    Goudplaat Noord-Beveland|25|36,50
    Neeltje Jans|15|36,50
    Roggenplaat|20|36,50
    Roompot|20|36,50
    Westkapelse Kreek|20|36,50
    Westkapelse Vroon|25|36,50
    Noordervroon|25|36,50
    Zuidervroon|30|36,50
    Westkapelse Zeedijk|20|50
    Dishoekse Duinen|20|36,50
    Nollebos|20|36,50
    Westduin Vlissingen|20|36,50
    Ritthemse Bos|20|36,50
    Fort Rammekens=Rammekenshoek|20|36,50
    Rammekensschor|30|36,50
    Schorerpolder|30|36,50
    Welzingepolder|30|36,50
    Park Toorenvliedt|25|50
    Park Molenwater|25|50
    Meiveld Middelburg|25|50
    Ter Hooge=Landgoed Ter Hooge|25|36,50
    Toorenvliedt landgoed|25|36,50
    Abeelseweg natuurgebied|35|36,50
    Arnemuidse Kreek|25|36,50
    Sloebos|25|36,50
    Zuidgors=Het Zuidgors|25|36,50
    Kaloot=De Kaloot|25|36,50
    Sloehaven natuurgebied|30|36,50
    Zak van Zuid-Beveland|20|36,50
    Poelbos|25|36,50
    Poelgebieden Zuid-Beveland|30|36,50
    Yerseke Moer|20|36,50
    Kapelse Moer|25|36,50
    Kattendijkse Plaat|30|36,50
    Goese Sas natuurgebied|25|36,50
    Goese Meer|20|36,50
    Hollandse Hoeve|25|50
    Stadspark Goes|25|50
    Pluimpot=De Pluimpot|25|36,50
    Scherpenissepolder|25|36,50
    Stinkgat=Het Stinkgat|30|36,50
    Rammegors|25|36,50
    Slikken van de Heen|20|36,50
    Krabbenkreek|25|36,50
    Krabbenkreekschorren|30|36,50
    Anna Jacobapolder natuurgebied|30|36,50
    Het Stelhoekje|35|36,50
    Markiezaat=Markiezaatsmeer|20|36,50
    Kreekrak natuurgebied|25|36,50
    Rattekaai|25|36,50
    Verdronken Land van Zuid-Beveland|25|36,50
    Schorren van Waarde|25|36,50
    Schorren van Bath|25|36,50
    Zimmermanpolder|30|36,50
    Inlaag 1887|35|36,50
    Kop van Schouwen|15|36,50
    Boswachterij Westerschouwen|15|36,50
    Zeepeduinen=Zeepe Duinen|20|36,50
    Slotbos Haamstede|25|36,50
    Vroongronden|25|36,50
    Meeuwenduinen Schouwen|25|36,50
    Verklikkerduinen|20|36,50
    Verklikkerstrand|20|36,50
    Gadrabos|25|36,50
    Duinzoom|25|36,50
    Domaniale Bossen|25|36,50
    Duinen van Renesse|20|36,50
    Watergat Schouwen|25|36,50
    Prunje=Prunjepolder|20|36,50
    Plan Tureluur|20|36,50
    Zuidkust van Schouwen|20|36,50
    Koudekerkse Inlaag|25|36,50
    Flaauwers Inlaag=Flaauwersinlaag|25|36,50
    Wevers Inlaag|25|36,50
    Cauwers Inlaag|25|36,50
    Inlaag Scharendijke|30|36,50
    Schelphoek|20|36,50
    Krekengebied Ouwerkerk|20|36,50
    Ouwerkerkse Kreek|25|36,50
    Dijkwater|20|36,50
    Slikken van Bommenede|25|36,50
    Grevelingen=Grevelingenmeer|15|36,50
    Hompelvoet|25|36,50
    Veermansplaat|25|36,50
    Stampersplaat|25|36,50
    Dwars in den Weg|30|36,50
    Kabbelaarsbank|25|36,50
    Brouwersdam|15|50
  `, [], 50, {
    land: "Nederland",
    provincie: "Zeeland",
    continent: "EU"
  });

  /* ==========================================================
     113. NEDERLANDSE NATUURGEBIEDEN NOORD-BRABANT
  ========================================================== */

  registreerObjecten("natuurgebied", `
    Biesbosch=De Biesbosch|10|36,50
    Brabantse Biesbosch|15|36,50
    Noordwaard|20|36,50
    Jantjesplaat|25|36,50
    Polder Maltha|25|36,50
    Polder Hardenhoek|30|36,50
    Polder Jantjesplaat|30|36,50
    Polder De Dood|30|36,50
    Deeneplaat|25|36,50
    De Gijster|25|36,50
    Petrusplaat|25|36,50
    Spieringpolder|30|36,50
    Aakvlaai|25|36,50
    Kwestieus|35|36,50
    Gat van Kampen|30|36,50
    Oostwaard|25|36,50
    Kornsche Boezem|25|36,50
    Pompveld=Het Pompveld|25|36,50
    Uitwijkse Veld|30|36,50
    Struikwaard|25|36,50
    Groesplaat=De Groesplaat|25|36,50
    Sleeuwijkse Uiterwaarden|30|36,50
    Woudrichemse Uiterwaarden|30|36,50
    Landgoed Altena|30|36,50
    Loonse en Drunense Duinen|10|36,50
    Drunense Duinen|15|36,50
    Loonse Duinen|15|36,50
    Brand=De Brand|20|36,50
    Leemkuilen Udenhout|25|36,50
    Landgoed Plantloon|20|36,50
    Baardwijkse Overlaat|25|36,50
    Vlijmens Ven|25|36,50
    Moerputten=De Moerputten|20|36,50
    Bossche Broek=Het Bossche Broek|15|36,50
    Gement=De Gement|25|36,50
    Rijskampen|25|36,50
    Engelermeer|20|36,50
    Haverleij|25|50
    Heinis=De Heinis|25|36,50
    Oosterplas Den Bosch|20|36,50
    Zuiderplas Den Bosch|20|36,50
    Pettelaar=De Pettelaar|25|36,50
    Meerendonk|30|36,50
    Bossche Stadsdelta|25|50
    IJzeren Man Vught|20|36,50
    Vughtse Heide|20|36,50
    Vughtse Lunetten|20|50
    Fort Isabella|25|50
    Landgoed Maurick|25|36,50
    Landgoed Bleijendijk|25|36,50
    Landgoed Haanwijk|20|36,50
    Landgoed Zegenwerp|25|36,50
    Landgoed Beukenhorst|25|36,50
    Landgoed Sparrendaal|25|36,50
    Landgoed Eikenhorst|25|36,50
    Landgoed Jagershagen|30|36,50
    Landgoed De Oude Hondsberg|25|36,50
    Kampina=De Kampina|15|36,50
    Oisterwijkse Bossen en Vennen|15|36,50
    Groot Kolkven|20|36,50
    Voorste Goorven|25|36,50
    Achterste Goorven|25|36,50
    Van Esschenven|25|36,50
    Witven Oisterwijk|30|36,50
    Brandven|25|36,50
    Belversven|25|36,50
    Huisvennen|25|36,50
    Zandbergsven|30|36,50
    Smalwater natuurgebied|30|36,50
    Beerzedal|20|36,50
    Banisveld|25|36,50
    Nemerlaer=Landgoed Nemerlaer|20|36,50
    Landgoed Den Ouden Hondsberg|25|36,50
    Moergestels Broek|25|36,50
    Pierenberg|30|36,50
    Ter Braakloop|30|36,50
    Landgoed Rozephoeve|25|36,50
    Landgoed De Rosep|25|36,50
    Oude Warande=De Oude Warande|15|36,50
    Wandelbos Tilburg|15|36,50
    Reeshofbos|20|36,50
    Kaaistoep=De Kaaistoep|25|36,50
    Heidepark Tilburg|25|36,50
    Stadsbos013|20|36,50
    Dongevallei|20|36,50
    Moerenburg|20|36,50
    Koningshoeven|20|36,50
    Leijpark|15|50
    Spoorpark Tilburg|15|50
    Wilhelminapark Tilburg|20|50
    Landschapspark Pauwels|25|36,50
    Huis ter Heide=Landgoed Huis ter Heide|20|36,50
    Leikeven|25|36,50
    Plakkeven|30|36,50
    Bodemven|30|36,50
    Loonsche Heide=Loonse Heide|25|36,50
    Blauwe Meer Loon op Zand|25|36,50
    Lobelia natuurgebied|30|36,50
    Regte Heide|15|36,50
    Riels Laag|20|36,50
    Rielse Heide|25|36,50
    Landgoed Het Ooievaarsnest|25|36,50
    Nieuwkerk=Landgoed Nieuwkerk|20|36,50
    Halve Maan Nieuwkerk|25|36,50
    Gorp en Roovert=Gorp en Rovert|20|36,50
    Rovertsche Heide=Rovertse Heide|25|36,50
    Landgoed De Utrecht|15|36,50
    Flaestoren=Flaes|20|50
    Flaes=De Flaes|20|36,50
    Goorven De Utrecht|25|36,50
    Mispeleindsche Heide=Mispeleindse Heide|25|36,50
    Neterselsche Heide=Neterselse Heide|25|36,50
    Belevensche Heide=Belevense Heide|30|36,50
    Beleven=Het Beleven|25|36,50
    Zwartven Reusel|25|36,50
    Reuselse Moeren|25|36,50
    Peelse Heide|25|36,50
    Kroonvensche Heide|25|36,50
    Cartierheide=De Cartierheide|20|36,50
    Hapertse Heide|25|36,50
    Hapertse Bos|25|36,50
    Boswachterij De Kempen|20|36,50
    De Maaij=Maaij|25|36,50
    Malpie=De Malpie|15|36,50
    Malpiebeemden|25|36,50
    Malpievennen|20|36,50
    Groot Malpieven|25|36,50
    Molenven Malpie|30|36,50
    Leenderbos|15|36,50
    Groote Heide=Grote Heide|20|36,50
    Leenderheide|20|36,50
    Valkenhorst=Landgoed Valkenhorst|20|36,50
    Valkenswaardse Visvijvers|20|36,50
    Tongelreepdal|20|36,50
    Dommeldal|15|36,50
    Dommelbeemden|25|36,50
    Dommelbimd|25|36,50
    Elshouters=De Elshouters|30|36,50
    Genneper Parken|15|36,50
    Genneper Watermolen|25|50
    Stadswandelpark Eindhoven|15|50
    Philips de Jongh Wandelpark|15|50
    Philips van Lenneppark|20|50
    Henri Dunantpark|20|50
    Karpendonkse Plas|20|36,50
    Eckartse Bos|20|36,50
    Wandelpark Eckart|25|36,50
    Wandelpark Eikenburg|25|36,50
    Eikenburg=Landgoed Eikenburg|25|36,50
    Gijzenrooi=Gijzenrooise Zegge|20|36,50
    Rietveld Gijzenrooi|25|36,50
    Urkhovense Zeggen|25|36,50
    Kleine Dommeldal|20|36,50
    Collse Zegge|25|36,50
    Hulsterbroek|30|36,50
    Stratumse Heide|20|36,50
    Groote Heide Eindhoven|20|36,50
    Aanschotse Beemden|25|36,50
    Esp natuurgebied|30|36,50
    Oude Gracht Eindhoven|25|50
    Boktse Beemden|25|36,50
    Oude Landen|25|36,50
    Nieuwe Heide Best|20|36,50
    Sonse Heide|20|36,50
    Oud Meer Son|25|36,50
    Mosbulten|25|36,50
    Hooidonkse Beemden|25|36,50
    Breugelse Beemden|25|36,50
    Nuenens Broek|25|36,50
    Papenvoortse Heide|25|36,50
    Papenvoort natuurgebied|25|36,50
    Geeneindse Heide|25|36,50
    Stiphoutse Bossen|20|36,50
    Kamerven|25|36,50
    Kromven|30|36,50
    Kikkerven|30|36,50
    Wasven Stiphout|30|36,50
    Molenheide Mierlo|25|36,50
    Mierlose Heide|25|36,50
    Gulbergen=Landgoed Gulbergen|20|36,50
    Eeneind natuurgebied|25|36,50
    Strabrechtse Heide|10|36,50
    Lieropse Heide|20|36,50
    Beuven|20|36,50
    Hoenderboom|25|36,50
    Grafven|25|36,50
    Waschven|25|36,50
    Herbertusbossen|20|36,50
    Kasteel Heeze landgoed|20|36,50
    Kapellerput natuurgebied|25|36,50
    Somerense Heide|20|36,50
    Somerense Vennen|25|36,50
    Keelven|20|36,50
    Vrolijke Jager|25|36,50
    Boksenberg|25|36,50
    Weerterbos|20|36,50
    Hugterheide|25|36,50
    Hugterbroek|25|36,50
    Cranendonck natuurgebied|25|36,50
    Buulderbroek|25|36,50
    Buulder Aa dal|25|36,50
    Baronie van Cranendonck|25|50
    De Pan|25|36,50
    Weerter- en Budelerbergen|20|36,50
    Budel-Dorplein natuurgebied|25|36,50
    Ringselven|25|36,50
    Groote Peel=De Groote Peel|10|36,50
    Deurnsche Peel=Deurnese Peel|20|36,50
    Mariapeel|20|36,50
    Bult=De Bult|25|36,50
    Leegveld|25|36,50
    Liesselse Bossen|20|36,50
    Zinkske=Het Zinkske|25|36,50
    Heitrakse Peel|25|36,50
    Molentje=Het Molentje|30|36,50
    Astense Peel|25|36,50
    Oostappense Heide|25|36,50
    Dennendijkse Bossen|20|36,50
    Diesdonk|25|36,50
    Ommelse Bossen|25|36,50
    Brouwhuissche Heide=Brouwhuise Heide|25|36,50
    Bakelse Bossen|20|36,50
    Bakelse Beemden|25|36,50
    Warande Helmond|15|36,50
    Bundertjes=De Bundertjes|20|36,50
    Goorloopdal|25|36,50
    Coovels Bos|25|36,50
    Helmondse Beemden|25|36,50
    Croy=Landgoed Croy|20|36,50
    Biezen en Milschot|25|36,50
    Grotelsche Heide=Grotelse Heide|25|36,50
    Grotels Bos|25|36,50
    Stippelberg=De Stippelberg|15|36,50
    Nederheide|20|36,50
    Zandbos Deurne|20|36,50
    Buntven|25|36,50
    Walsbergse Bossen|25|36,50
    Vlierdense Bossen|20|36,50
    Brouwhuis natuurgebied|25|36,50
    Maashorst=De Maashorst|10|36,50
    Herperduin|15|36,50
    Herpse Bossen|20|36,50
    Kanonsberg|25|36,50
    Klompven|25|36,50
    Munse Heide|25|36,50
    Slabroek|20|36,50
    Slabroekse Bergen|25|36,50
    Schaijkse Heide|20|36,50
    Schaijkse Bossen|25|36,50
    Bedafse Bergen|15|36,50
    Wijstgronden Uden|20|36,50
    Sint Annabos|25|36,50
    Annabos Wijstgronden|25|36,50
    Loose Beemden|25|36,50
    Hooge Vorssel|20|36,50
    Vorsselse Bossen|25|36,50
    Geffense Bosjes|20|36,50
    Geffense Plas|20|36,50
    Landgoed De Wamberg|25|36,50
    Wambergse Beekdal|25|36,50
    Nulandse Heide|20|36,50
    Waterwingebied Nuland|25|36,50
    Hooge Heide|25|36,50
    Rosmalense Zandverstuiving|25|36,50
    Wielen van Rosmalen|25|36,50
    Meanderende Maas natuurgebied|20|36,50
    Hemelrijkse Waard|20|36,50
    Ossekampen|25|36,50
    Diedensche Uiterdijk|25|36,50
    Demense Waarden|25|36,50
    Keent|20|36,50
    Keentse Uiterwaarden|25|36,50
    Balgoyse Waarden|30|36,50
    Kraaijenbergse Plassen|15|36,50
    Vilt=De Vilt|20|36,50
    Oeffelter Meent|25|36,50
    Maasheggen=De Maasheggen|15|36,50
    Groeningse en Vortumse Bergjes|25|36,50
    Brestbosch|30|36,50
    Landgoed Tongelaar|20|36,50
    Molenheide Mill|20|36,50
    Langenboomse Bossen|20|36,50
    Verborgen Raamvallei|25|36,50
    Raamvallei|20|36,50
    Graafse Raam natuurgebied|25|36,50
    Langven|25|36,50
    Maurik Mill|30|36,50
    Staatsbossen Sint Anthonis|20|36,50
    Ullingse Bergen|20|36,50
    Sint Anthonisbos|20|36,50
    Radiobossen|25|36,50
    Overloonse Duinen|20|36,50
    Overloonse Bossen|20|36,50
    Hondsberg Overloon|25|36,50
    Schaartven|25|36,50
    Landgoed De Barendonk|25|36,50
    Landgoed Ossenbroek|25|36,50
    Landgoed Nieuwenhof|30|36,50
    Geelders=De Geelders|15|36,50
    Elderbroek|25|36,50
    Kasterense Beemden|25|36,50
    Mortelen=De Mortelen|20|36,50
    Scheeken=De Scheeken|20|36,50
    Heerenbeek=Landgoed Heerenbeek|20|36,50
    Velder=Landgoed Velder|20|36,50
    Beerze natuurgebied|20|36,50
    Landgoed Baest|20|36,50
    Landgoed 's Heerenvijvers|25|36,50
    Oirschotse Heide|20|36,50
    Landschotse Heide|20|36,50
    Keijenhurk|25|36,50
    Wit Hollandven|30|36,50
    Vessums Ven|25|36,50
    Grootmeer Vessem|25|36,50
    Kleinmeer Vessem|25|36,50
    Buikheide|25|36,50
    Grootmeer natuurgebied|25|36,50
    Molenvelden|25|36,50
    Zandoerle natuurgebied|25|36,50
    Toterfout|25|36,50
    Halfmijl|25|36,50
    Vlasrootvennen|25|36,50
    Groot Vlasroot|25|36,50
    Klein Vlasroot|30|36,50
    Dommeldal Waalre|20|36,50
    Heikantse Bossen|25|36,50
    Loondermolen natuurgebied|25|36,50
    Achtereinds Laag|25|36,50
    Meelbergsven|25|36,50
    Treeswijk=Landgoed Treeswijk|25|36,50
    Einderheide|25|36,50
    Enderheide|30|36,50
    Braambos|25|36,50
    Keersopdal|20|36,50
    Volmolen natuurgebied|25|36,50
    Witrijt=De Witrijt|20|36,50
    Luyksgestelse Bossen|25|36,50
    Stevensbergen|25|36,50
    Beekdal van de Run|25|36,50
    Grootgoor=Het Grootgoor|25|36,50
    Veldhovense Bossen|20|36,50
    Oeienbosch|25|36,50
    Kempenland-West|20|36,50
    Landgoed De Pannenhoef=Pannenhoef|15|36,50
    Rucphense Bossen|20|36,50
    Rucphense Heide|20|36,50
    Molenheide Rucphen|25|36,50
    Lange Maten|25|36,50
    Landgoed Wallsteijn|20|36,50
    Oude Buisse Heide|20|36,50
    Buisse Heide|20|36,50
    Landgoed De Moeren|20|36,50
    Landgoed De Reten|25|36,50
    Landgoed De Matjens|25|36,50
    Matjens=De Matjens|25|36,50
    Krochten=De Krochten|25|36,50
    Lange Gooren|25|36,50
    Gooren en Krochten|25|36,50
    Mortelbeekdal|30|36,50
    Hazeldonk natuurgebied|25|36,50
    Mastbos=Het Mastbos|10|36,50
    Galderse Heide|20|36,50
    Galderse Meren|20|36,50
    Markdal|15|36,50
    Trippelenberg|20|36,50
    Zaartpark|20|36,50
    Zaartbos|25|36,50
    Ulvenhoutse Bos|15|36,50
    Ulvenhoutse Voorbos|20|36,50
    Ulvenhoutse Achterbos|20|36,50
    Anneville=Landgoed Anneville|25|36,50
    Landgoed Valkenberg|25|36,50
    Landgoed Hondsdonk|25|36,50
    Landgoed Luchtenburg|25|36,50
    Landgoed Vrederust|25|36,50
    Chaamse Bossen|15|36,50
    Chaamse Beekdal|20|36,50
    Strijbeekse Heide|15|36,50
    Goudbergven|25|36,50
    Langven Strijbeek|25|36,50
    Zwarte Goor|25|36,50
    Merkske natuurgebied|20|36,50
    Castelreesche Heide=Castelrese Heide|25|36,50
    Wortel-Kolonie grensgebied|25|36,50
    Alphense Bergen|20|36,50
    Boswachterij Dorst|15|36,50
    Surae|20|36,50
    Vrachelse Heide|20|36,50
    Vrachelse Berg|25|36,50
    Oosterheide|20|36,50
    Landgoed Oosterheide|20|36,50
    Katjeskelder|25|36,50
    Bergvliet=Landgoed Bergvliet|25|36,50
    Cadettenkamp|25|36,50
    Teteringse Heide|20|36,50
    Lage Vuchtpolder|20|36,50
    Hoge Vucht natuurgebied|25|36,50
    Spinolaschans|25|36,50
    Kleine Schans Terheijden|25|50
    Haagse Beemdenbos|20|36,50
    Vierde Bergboezem|25|36,50
    Asterdplas|20|36,50
    Liesbos=Het Liesbos|10|36,50
    Landgoed Wolfslaar|20|36,50
    Valkenberg=Park Valkenberg|10|50
    Wilhelminapark Breda|15|50
    Markpark Breda|20|50
    Landgoed Burgst|25|36,50
    Landgoed IJpelaar|25|36,50
    Landgoed Bouvigne|20|36,50
    Landgoed Vloeiweide|20|36,50
    Vloeiweide=De Vloeiweide|20|36,50
    Lokker=De Lokker|25|36,50
    Lange Maten Pannenhoef|25|36,50
    Turfvaartse Landgoederen|25|36,50
    Kogelvanger Breda|25|36,50
    Oude Liesbos|25|36,50
    Kelsdonk-Zwermlaken|25|36,50
    Strijpen en De Berk|25|36,50
    Zwermlaken|25|36,50
    De Berk|25|36,50
    De Hillen|30|36,50
    Weimeren|25|36,50
    Rooskensdonk|25|36,50
    Zonzeel|25|36,50
    Labbegat|25|36,50
    Westelijke Langstraat|20|36,50
    Den Dulver|25|36,50
    Dullaert|30|36,50
    Labbegat natuurgebied|25|36,50
    Binnenpolder van Capelle|25|36,50
    Polder Binnenpolder|30|36,50
    Loons Hoekje|25|36,50
    Brabantse Wal|15|36,50
    Kalmthoutse Heide|15|36,50
    Grenspark Kalmthoutse Heide|15|36,50
    Groote Meer=Grote Meer|20|36,50
    Kleine Meer|25|36,50
    Staartse Heide|25|36,50
    Kortenhoeff|20|36,50
    Meersche Duinen|25|36,50
    Volksabdij natuurgebied|25|36,50
    Abdijbossen|25|36,50
    Moretusbos=Moretusbosch|20|36,50
    Landgoed Ravenhof|20|36,50
    Landgoed Mattemburgh|15|36,50
    Lindonk=Landgoed Lindonk|25|36,50
    Dassenberg=Landgoed Dassenberg|25|36,50
    Wouwse Plantage|15|36,50
    Landgoed Zoomland|20|36,50
    Zoomland|20|36,50
    Zeezuiper|25|36,50
    Lievensberg=Landgoed Lievensberg|20|36,50
    Bergen op Zoomse Heide|25|36,50
    Heidepol|30|36,50
    Groot Molenbeek|25|36,50
    Klein Molenbeek|25|36,50
    Boslust Bergen op Zoom|25|36,50
    Landgoed Groot Molenbeek|25|36,50
    Landgoed Klein Molenbeek|25|36,50
    Borgvlietse Duinen|25|36,50
    Markiezaatsmeer|15|36,50
    Molenplaat|20|36,50
    Prinsesseplaat|25|36,50
    Augustapolder|25|36,50
    Binnenschelde|20|36,50
    Bergse Heide|20|36,50
    Fort de Roovere|20|50
    West-Brabantse Waterlinie|20|50
    Ligne natuurgebied|25|36,50
    Buitenluiden|30|36,50
    Slikken van de Heen|20|36,50
    Dintelse Gorzen|20|36,50
    Hellegatsplaten|20|36,50
    Sabina Henrica natuurgebied|25|36,50
    Fort Sabina|25|50
    Fort Prins Frederik|25|50
    Oude Maasje natuurgebied|25|36,50
    Landgoed Visdonk|15|36,50
    Tongerlo=Landgoed Tongerlo|25|36,50
    Rozenven|25|36,50
    Visdonkse Bossen|20|36,50
    Rucphense Vaart natuurgebied|25|36,50
    Kalmthoutse Beekdal|25|36,50
  `, [], 50, {
    land: "Nederland",
    provincie: "Noord-Brabant",
    continent: "EU"
  });

  /* ==========================================================
     114. NEDERLANDSE NATUURGEBIEDEN LIMBURG
  ========================================================== */

  registreerObjecten("natuurgebied", `
    Maasduinen=De Maasduinen|10|36,50
    Nationaal Park De Maasduinen|10|36,50
    Bergerheide|20|36,50
    Reindersmeer|15|36,50
    Eendenmeer|20|36,50
    Driessenven|25|36,50
    Afferdense Duinen|20|36,50
    Quin=Het Quin|25|36,50
    Duivelskuil|25|36,50
    Heukelomse Heide|25|36,50
    Bleijenbeek=Landgoed Bleijenbeek|20|36,50
    Eckeltse Beekdal|25|36,50
    Putjesberg|30|36,50
    Ceresweg natuurgebied|35|36,50
    De Hamert=Landgoed De Hamert|15|36,50
    Pikmeeuwenwater|25|36,50
    Vorstengraf De Hamert|25|50
    Geldersch Vlies|30|36,50
    Ravenvennen=De Ravenvennen|20|36,50
    Lommerheide|25|36,50
    Zwart Water Venlo|20|36,50
    Venkoelen=De Venkoelen|20|36,50
    Vreewater|25|36,50
    Groote Heide Venlo=Grote Heide Venlo|20|36,50
    Jammerdaalse Heide|20|36,50
    Onderste en Bovenste Molen|25|36,50
    Steilrand Venlo|20|36,50
    Kraaijelheide|25|36,50
    Koelbroek|25|36,50
    Dubbroek|25|36,50
    Tangkoel|30|36,50
    Baarlo natuurgebied|25|36,50
    Berckterveld|30|36,50
    Romeinenweerd|25|36,50
    Maasveld Venlo|25|36,50
    Océ-Weerd=Oce-Weerd|25|36,50
    Lottumer Schuitwater=Schuitwater|20|36,50
    Houthuizerheide|25|36,50
    Kaldenbroek|25|36,50
    Siebersbeekdal|30|36,50
    Tienraysche en Swolgenderheide|25|36,50
    Tienrayse Heide|25|36,50
    Swolgenderheide|25|36,50
    Landgoed Geijsteren|20|36,50
    Rosmolen natuurgebied|25|36,50
    Oostrumse Beekdal|25|36,50
    Boshuizerbergen|20|36,50
    Vlakwater|20|36,50
    Ballonzuilbossen|20|36,50
    Odapark|20|50
    Loobeekdal|25|36,50
    Weverslose Heide|25|36,50
    Breehei|20|36,50
    Rouwkuilen=De Rouwkuilen|25|36,50
    Heidsche Peel=Heidse Peel|25|36,50
    Paardekop=De Paardekop|25|36,50
    Mariapeel|15|36,50
    Deurnsche Peel|20|36,50
    Grauwveen|25|36,50
    Griendtsveen natuurgebied|20|36,50
    De Peel|10|36,50
    Schadijkse Bossen|20|36,50
    Bergweg natuurgebied|25|36,50
    Castenrayse Vennen|20|36,50
    Castenrayse Broek|25|36,50
    Molenbeekdal Horst|25|36,50
    Kasteelse Bossen Horst|20|36,50
    Kabroekse Beekdal|25|36,50
    Heesbeemden|25|36,50
    Schatberg=De Schatberg|20|50
    Steegberg|25|36,50
    Elsbeemden|25|36,50
    Breebronne natuurgebied|25|36,50
    Asbroekerheide|25|36,50
    Waterbloem=De Waterbloem|20|36,50
    Weijenhout|25|36,50
    Kirkelsberg|30|36,50
    Kruisvennen|25|36,50
    Groote Peel|10|36,50
    Sarsven en De Banen|20|36,50
    Sarsven|25|36,50
    De Banen|25|36,50
    Kwegt=De Kwegt|25|36,50
    Schoorkuilen|25|36,50
    Roeventerpeel|25|36,50
    Moeselpeel|25|36,50
    Krang=De Krang|20|36,50
    Roukespeel|25|36,50
    Swartbroek natuurgebied|25|36,50
    Tungelerwallen|20|36,50
    Tungelroyse Beekdal|20|36,50
    Laurabossen|20|36,50
    Altweerterheide|20|36,50
    IJzeren Man Weert|15|36,50
    Weerterbos|15|36,50
    Hugterheide|20|36,50
    Grashut natuurgebied|25|36,50
    Weerterbergen|20|36,50
    Budelerbergen|20|36,50
    Loozerheide=Lozerheide|25|36,50
    Kruispeel|25|36,50
    Wijffelterbroek|25|36,50
    Kettingdijk|25|36,50
    Stramprooierbroek|25|36,50
    Stramprooierheide|25|36,50
    Areven|25|36,50
    Siëndonk=Siendonk|30|36,50
    Uffelse Beekdal|25|36,50
    Landgoed De Hees|25|36,50
    Leudal=Het Leudal|10|36,50
    Leubeekdal|20|36,50
    Zelsterbeekdal|20|36,50
    Elisabethsdal|20|36,50
    Busjop=De Busjop|20|36,50
    Grafheuvelveld Busjop|25|50
    Litsberg|25|36,50
    Speckerbosch=Speckerbos|25|36,50
    Brookberg|25|36,50
    Sint-Elisabethshof|25|36,50
    Leumolen natuurgebied|25|36,50
    Sint-Ursulabeekdal|30|36,50
    Neerbeekdal|25|36,50
    Musschenberg|25|36,50
    Waije natuurgebied|30|36,50
    Boukoul natuurgebied|25|36,50
    Swalmdal=Dal van de Swalm|15|36,50
    Swalmen natuurgebied|20|36,50
    Groenewoud Swalmen|25|36,50
    Blankwater|25|36,50
    Beesels Broek|20|36,50
    Meerlebroek|20|36,50
    Walsberg Beesel|25|36,50
    Rijkelse Bemden|25|36,50
    Asseltse Plassen|15|36,50
    Vuilbemden|25|36,50
    Donderberg natuurgebied|25|36,50
    Maasnielderbeekdal|25|36,50
    Meinweg=De Meinweg|10|36,50
    Nationaal Park De Meinweg|10|36,50
    Elfenmeer|20|36,50
    Rolvennen|20|36,50
    Boschbeekdal|20|36,50
    Rode Beekdal|20|36,50
    Melickerven|25|36,50
    Kombergen|25|36,50
    Herkenboscher Heide=Herkenbosse Heide|25|36,50
    Luzenkamp|25|36,50
    Steenheuvel|30|36,50
    Zandbergen Meinweg|25|36,50
    Schöndelsberg=Schondelsberg|25|36,50
    Kloosterbos Sint Ludwig|25|36,50
    Turfkoelen=De Turfkoelen|25|36,50
    Hammerhof natuurgebied|25|36,50
    Roerdal=Het Roerdal|15|36,50
    Roermeander|25|36,50
    Linnerveld|25|36,50
    Linnerweerd|20|36,50
    Leropperveld|25|36,50
    Paarlo natuurgebied|25|36,50
    Bolberg|25|36,50
    Voorsterveld|25|36,50
    Ooldergreend|20|36,50
    Oolderplas|15|36,50
    Isabellegreend|25|36,50
    Beegderheide|15|36,50
    Tuspeel|25|36,50
    Exatenbos|25|36,50
    Exaten=Landgoed Exaten|25|36,50
    Heelderpeel|20|36,50
    Lange Vlieter|20|36,50
    Boschmolenplas|20|36,50
    Leerkeven|25|36,50
    Meggelveld|25|36,50
    Koningssteen|20|36,50
    Kollegreend|25|36,50
    Stevolplas|20|36,50
    Dilkensplas|25|36,50
    Molenplas Stevensweert|20|36,50
    Maasbracht natuurgebied|25|36,50
    Echter Weerd|25|36,50
    Marissen=De Marissen|25|36,50
    Haeselaar|25|36,50
    Annendaalsbosch=Annendaalsbos|20|36,50
    Munningsbos|20|36,50
    Echterbos|20|36,50
    IJzerenbosch=IJzeren Bos|20|36,50
    Körbusch=Korbusch|25|36,50
    Kranenbroek|25|36,50
    Kranenbroekerven|25|36,50
    Putbeekdal|25|36,50
    Pepinusbeekdal|25|36,50
    Doort=De Doort|20|36,50
    Houtbroek|25|36,50
    Grensmaas|15|36,50
    Negenoord-Kerkeweerd|25|36,50
    Koeweide|25|36,50
    Visserweert|25|36,50
    Elba Grevenbicht|25|36,50
    Maaswinkel|25|36,50
    Schwienswei|20|36,50
    Kollenberg|15|36,50
    Watersley=Landgoed Watersley|20|36,50
    Stadspark Sittard|15|50
    Limbrichterbos|20|36,50
    Grasbroek|25|36,50
    Rollen=De Rollen|25|36,50
    Graetheide|15|36,50
    Lexhy=Het Lexhy|25|36,50
    Daniken natuurgebied|20|36,50
    Geleenbeekdal|15|36,50
    Stammenderbos|20|36,50
    Sweikhuizerbos|25|36,50
    Mulderplas|25|36,50
    Wolfhagen|25|36,50
    Kakkertdal|25|36,50
    Wanenberg|25|36,50
    Bronnenbos Bunde|20|36,50
    Bunderbos=Het Bunderbos|15|36,50
    Bunder- en Elslooërbos=Bunder- en Elslooerbos|20|36,50
    Elslooërbos=Elslooerbos|20|36,50
    Hoge Bos Elsloo|25|36,50
    Kasteelpark Elsloo|20|36,50
    Kasteelpark Stein|20|36,50
    Steinerbos|20|36,50
    Heidekamppark|20|36,50
    Meers natuurgebied|20|36,50
    Maasband natuurgebied|20|36,50
    Geulle aan de Maas natuurgebied|20|36,50
    Uiterwaarden Itteren|20|36,50
    Uiterwaarden Borgharen|20|36,50
    Rivierpark Maasvallei|15|36,50
    Sint Pietersberg|10|36,50
    ENCI-groeve=ENCI Groeve|15|36,50
    Kalkgraslanden Sint Pietersberg|20|36,50
    Observant=De Observant|20|36,50
    Jekerdal|15|36,50
    Jekerdalpark|20|36,50
    Cannerberg|15|36,50
    Cannerbos|20|36,50
    Louwberg|20|36,50
    Wolder natuurgebied|25|36,50
    Dousberg|20|36,50
    Hoge Fronten|15|36,50
    Lage Fronten|20|36,50
    Frontenpark Maastricht|15|36,50
    Stadspark Maastricht|10|50
    Tapijnpark|15|50
    Jekerpark|20|50
    Griendpark|15|50
    Geusseltpark|15|50
    Landgoederenzone Maastricht|20|36,50
    Buitengoed Geul en Maas|20|36,50
    Kasteel Vaeshartelt park|20|36,50
    Kasteel Bethlehem park|25|36,50
    Kasteel Jeruzalem park|25|36,50
    Landgoed Severen|25|36,50
    Savelsbos=Het Savelsbos|10|36,50
    Riesenberg|20|36,50
    Sjoene Grub|20|36,50
    Schone Grub|20|36,50
    Eijsder Beemden|15|36,50
    Oost-Maarlandse Beemden|20|36,50
    Pietersplas|20|36,50
    Grindgat Oost-Maarland|25|36,50
    Hoogbos Eijsden|20|36,50
    Mescher Plukbos|25|36,50
    Moerslagbos|25|36,50
    Hoogbos Mheer|25|36,50
    Mheerderbos|25|36,50
    Broekbos|25|36,50
    Noordal=Het Noordal|25|36,50
    Noorbeekdal|20|36,50
    Gulpdal|10|36,50
    Groote Bos Slenaken|20|36,50
    Grote Bos Slenaken|20|36,50
    Onderste Bos|20|36,50
    Bovenste Bos|20|36,50
    Schweibergerbos|20|36,50
    Dunnenbos|25|36,50
    Kruisbos|25|36,50
    Wagelerbos|25|36,50
    Roebelsbos|25|36,50
    Vijlenerbos=Vijlenerbossen|10|36,50
    Elzetterbos|20|36,50
    Kerperbos|20|36,50
    Malensbos|20|36,50
    Holsetterbos|20|36,50
    Preusbos|20|36,50
    Schimperbosch=Schimperbos|25|36,50
    Vaalserberg|10|36,50
    Drielandenpunt|10|50
    Holset natuurgebied|20|36,50
    Schneeberg|20|36,50
    Orsbacher Wald grensgebied|25|36,50
    Selzerbeekdal|20|36,50
    Eyserbos|15|36,50
    Eyserbeekdal|20|36,50
    Piepert=De Piepert|20|36,50
    Kunderberg|15|36,50
    Putberg|20|36,50
    Keverberg|20|36,50
    Imstenraderbos|15|36,50
    Benzenraderbos|20|36,50
    Geleenbeek brongebied|20|36,50
    Terworm=Landgoed Terworm|15|36,50
    Prickenis=Landgoed Prickenis|20|36,50
    Caumerbeekdal|20|36,50
    Aambos=Het Aambos|15|36,50
    Molenberg Heerlen|20|36,50
    Bekkerveldpark|20|50
    Weltervijver|20|36,50
    Heerlerbaan natuurgebied|20|36,50
    Brunssummerheide|10|36,50
    Brandenberg|20|36,50
    Schrieversheide|20|36,50
    Heksenberg|15|36,50
    Rode Beek Brunssum|20|36,50
    Schinveldse Bossen|15|36,50
    Leiffenderven|20|36,50
    Breukberg|20|36,50
    Schutterspark Brunssum|15|36,50
    Teverener Heide grensgebied|20|36,50
    Strijthagen=Landgoed Strijthagen|15|36,50
    Anselderbeekdal|20|36,50
    Groene Long Landgraaf|20|36,50
    Wilhelminaberg|15|36,50
    Kaffeberg|20|36,50
    Gravenrode|15|36,50
    Dentgenbach|20|36,50
    Wormdal=Het Wormdal|15|36,50
    Berenbos=Het Berenbos|20|36,50
    Hambos=Het Hambos|20|36,50
    Baalsbruggermolen natuurgebied|25|36,50
    Rimburg natuurgebied|20|36,50
    Eygelshovener Beekdal|25|36,50
    Boven-Geuldal|15|36,50
    Geuldal=Het Geuldal|10|36,50
    Gerendal=Het Gerendal|10|36,50
    Berghofweide|20|36,50
    Sousberg|15|36,50
    Keutenberg|15|36,50
    Dölkesberg=Dolkesberg|20|36,50
    Schaelsberg|15|36,50
    Sint-Jansbos|20|36,50
    Biebosch=Biebos|20|36,50
    Rozenheuvel|25|36,50
    Sibbergrubbe|20|36,50
    Sibberbos|20|36,50
    Kasteel Oost natuurgebied|15|36,50
    Polferbos|20|36,50
    Heunsberg|20|36,50
    Cauberg|10|36,50
    Ravensbosch=Ravensbos|15|36,50
    Kluisbos|20|36,50
    Holle Eik|25|36,50
    Kloosterbosch=Kloosterbos|20|36,50
    De Dellen Berg en Terblijt|15|36,50
    Meerssenerbroek|20|36,50
    Ingendael=Ingendaal|15|36,50
    Langen Akker|20|36,50
    Bemelerberg|15|36,50
    Schiepersberg|15|36,50
    Julianagroeve|20|36,50
    Koeberg Bemelen|25|36,50
    Wolfskop|20|36,50
    Groeve 't Rooth|15|36,50
    Mettenberg|25|36,50
    Mergelland|15|36,50
    Gulperberg|10|36,50
    Gulpenerberg|15|36,50
    Dunnenbos Gulpdal|20|36,50
    Pesakerbos|25|36,50
    Eperheide|15|36,50
    Bovenste Bosch|20|36,50
    Onderste Bosch|20|36,50
    Cottesserbos|20|36,50
    Cottessen natuurgebied|15|36,50
    Heimansgroeve|20|36,50
    Volmolen Epen|15|50
  `, [], 50, {
    land: "Nederland",
    provincie: "Limburg",
    continent: "EU"
  });

  /* ==========================================================
     115. BELGISCHE NATUURGEBIEDEN ANTWERPEN
  ========================================================== */

  registreerObjecten("natuurgebied", `
    Kalmthoutse Heide|10|36,50
    Grenspark Kalmthoutse Heide|15|36,50
    Stappersven|20|36,50
    Putse Moer|25|36,50
    Withoefse Heide|25|36,50
    Boterbergen|25|36,50
    Mont Noir Kalmthout|30|36,50
    De Nol|25|36,50
    Klein Schietveld|20|36,50
    Groot Schietveld|20|36,50
    Mastenbos|20|36,50
    Wolvenbos|25|36,50
    Uitlegger=De Uitlegger|25|36,50
    Oude Gracht Kapellen|25|36,50
    Ravenhof|20|36,50
    Moretusbos|20|36,50
    Ertbrandbos|25|36,50
    Kasteelpark Brasschaat|20|36,50
    Peerdsbos|15|36,50
    Park van Brasschaat|15|50
    Inslag=De Inslag|20|36,50
    Mik=De Mik|20|36,50
    Mikse Heide|25|36,50
    Brechtse Heide|15|36,50
    Kooldries-Hoofsweer|25|36,50
    Kooldriespark|25|36,50
    Zoerselbos=Het Zoerselbos|15|36,50
    Hooidonkse Beemden|25|36,50
    Zalfen|25|36,50
    Lovenhoek|20|36,50
    Schupleer|20|36,50
    Kindernouw|25|36,50
    Visbeekvallei|20|36,50
    Visbeek-Kindernouw|25|36,50
    Snepkensvijver|20|36,50
    Heiberg Lichtaart|25|36,50
    Kempense Heuvelrug|15|36,50
    Hoge Mouw=De Hoge Mouw|15|36,50
    Kabouterberg Kasterlee|15|50
    Koningsbos Kasterlee|20|36,50
    Tielenheide|25|36,50
    Tielenkamp|25|36,50
    Zwart Water Turnhout|20|36,50
    Turnhouts Vennengebied|15|36,50
    Grote Klotteraard|25|36,50
    Kleine Klotteraard|25|36,50
    Ravels Gewestbossen|20|36,50
    Kijkverdriet|25|36,50
    Kesseven|25|36,50
    Klotgoor|25|36,50
    Overbroek Hoogstraten|25|36,50
    De Mosten|20|36,50
    Elsakker|25|36,50
    Wortel-Kolonie|15|36,50
    Merksplas-Kolonie|15|36,50
    Merkske natuurgebied|20|36,50
    Vallei van het Merkske|20|36,50
    Markvallei|20|36,50
    Den Rooy=De Rooy|25|36,50
    Smisselbergen|25|36,50
    Strijbeekse grensbossen|25|36,50
    Liereman=De Liereman|15|36,50
    Landschap De Liereman|15|36,50
    Brakeleer|25|36,50
    Korhaan|25|36,50
    Brouwersheide|25|36,50
    Reenheide|25|36,50
    Tikkebroeken|20|36,50
    Ronde Put=De Ronde Put|20|36,50
    Prinsenpark|15|36,50
    Groesgoor|25|36,50
    De Maat|20|36,50
    De Most|20|36,50
    Keiheuvel=De Keiheuvel|20|36,50
    Griesbroek|25|36,50
    Scheps=Het Scheps|20|36,50
    Straalmolen natuurgebied|25|36,50
    Buitengoor-Meergoor|20|36,50
    Buitengoor|20|36,50
    Meergoor|25|36,50
    Den Diel=De Diel|25|36,50
    Rauw natuurgebied|25|36,50
    Zilvermeer|15|50
    Sluismeer|25|36,50
    Molse Meren|15|36,50
    Bel Balen natuurgebied|25|36,50
    Belse Bossen|20|36,50
    Belhove|25|36,50
    Malesbroek|20|36,50
    Zammelsbroek|25|36,50
    Trichelbroek|25|36,50
    Varendonk natuurgebied|25|36,50
    Trichelhoek|30|36,50
    Averbode Bos en Heide|15|36,50
    Langdonken=De Langdonken|20|36,50
    Hertberg|15|36,50
    Bergom natuurgebied|25|36,50
    Kwarekken|25|36,50
    Beeltjens=De Beeltjens|20|36,50
    Asberg Westerlo|25|36,50
    Kasteelpark Merode Westerlo|20|50
    Grote Netevallei|15|36,50
    Kleine Netevallei|15|36,50
    Olens Broek|20|36,50
    Langendonk|25|36,50
    Zegge=De Zegge|15|36,50
    Mosselgoren|20|36,50
    Neerhelst|25|36,50
    De Troon|25|36,50
    Schrieken|25|36,50
    Kruiskensberg|20|36,50
    Kesselse Heide|15|36,50
    Fort van Kessel|20|36,50
    Nazareth-Zuid|25|36,50
    Fort van Broechem|25|36,50
    Ransts Gebroekt|25|36,50
    Zevenbergenbos|25|36,50
    Muizenbos|20|36,50
    Vrieselhof|15|36,50
    Antitankgracht|15|36,50
    Schildehof|20|36,50
    Picardiëbos=Picardiebos|25|36,50
    Putse Moer Antwerpen|25|36,50
    Ertbrugge|20|36,50
    Rivierenhof|10|36,50
    Te Boelaarpark|15|50
    Boekenbergpark|15|50
    Sterckshof|20|50
    Bremweide|20|36,50
    Park Groot Schijn|15|36,50
    Boterlaarbos|25|36,50
    Bouckenborgh|20|50
    Fort van Merksem|20|36,50
    Oude Landen Antwerpen|15|36,50
    Bospolder-Ekers Moeras|20|36,50
    Bospolder|20|36,50
    Ekers Moeras|25|36,50
    Muisbroek|20|36,50
    Ekerse Putten|20|36,50
    Galgenschoor|20|36,50
    Groot Buitenschoor|20|36,50
    Opstalvallei|25|36,50
    Reigersbos Berendrecht|25|36,50
    Ruige Heide|25|36,50
    Burchtse Weel|20|36,50
    Blokkersdijk|15|36,50
    Sint-Annabos|15|36,50
    Middenvijver|20|36,50
    Rot=Het Rot|25|36,50
    Hobokense Polder|15|36,50
    Polder van Hoboken|20|36,50
    Schoonselhof|20|50
    Park Den Brandt|15|50
    Nachtegalenpark|15|50
    Middelheimpark|10|50
    Vogelenzang Antwerpen|20|50
    Domein Sorghvliedt|20|50
    Fort 7 Wilrijk|20|36,50
    Fort 6 Wilrijk|20|36,50
    Fort 5 Edegem|20|36,50
    Hof Ter Linden|20|36,50
    Fort 4 Mortsel|20|36,50
    Klein-Zwitserland Mortsel|20|36,50
    Fort 3 Borsbeek|20|36,50
    Fort 2 Wommelgem|20|36,50
    Cappenberg|25|36,50
    Uilenbos Hove|20|36,50
    Bos van Marpingen|25|36,50
    Bos van Moretus|25|36,50
    Cleydael=Kasteel Cleydael|20|50
    Groenenhoek|25|36,50
    Walenhoek=De Walenhoek|15|36,50
    Kleiputten van Terhagen|20|36,50
    Schorre=De Schorre|10|50
    Kleiputten Boom|20|36,50
    Bos N|30|36,50
    Broek De Naeyer|20|36,50
    Hazewinkel|20|36,50
    Blaasveldbroek|20|36,50
    Het Broek Blaasveld|20|36,50
    Zennegat|15|36,50
    Battenbroek|20|36,50
    Tivolipark Mechelen|15|50
    Vrijbroekpark|15|36,50
    Mechels Broek=Het Mechels Broek|15|36,50
    Mispeldonk|20|36,50
    Cassenbroek|25|36,50
    Pikhakendonk|25|36,50
    Barebeekvallei|25|36,50
    Den Battelaer|20|36,50
    Den Tip|25|36,50
    Robbroek|20|36,50
    Kauwendaal|20|36,50
    Caputsteenpark|25|50
    Kruidtuin Mechelen|15|50
    Kesselse Heide natuurgebied|15|36,50
    Anderstad|20|36,50
    Polder van Lier|20|36,50
    Nazareth Lier|25|36,50
    Lisp natuurgebied|25|36,50
    Steenbeemden|25|36,50
    Jutse Plassen|20|36,50
    Goorbosbeekvallei|25|36,50
    Mosterdpot=De Mosterdpot|25|36,50
    Fort van Duffel|20|36,50
    Muggenberg|25|36,50
    Averegten=De Averegten|15|36,50
    Hof van Riemen|25|50
    Kruiskensberg natuurgebied|20|36,50
    Breeven|20|50
    Oude Schelde Bornem|20|36,50
    Weert natuurgebied|20|36,50
    Buitenland Bornem|25|36,50
    Hingene poldergebied|25|36,50
    Groot Schoor Bornem|25|36,50
    Klein Schoor Bornem|25|36,50
    Schellandpolder|25|36,50
    Nattenhaasdonk|25|36,50
    Kasteel d'Ursel park|20|50
    Polder van Hingene|25|36,50
    Hingenebroek|25|36,50
    Ruisbroekse Polder|25|36,50
    Fort van Liezele|20|50
    Hof van Coolhem|20|36,50
    Tekbroek|20|36,50
    Moer=Het Moer|25|36,50
    Vlietvallei|20|36,50
    Lippelobos|20|36,50
    Breendonk natuurgebied|25|36,50
    Asbroek Antwerpen|25|36,50
  `, [], 50, {
    land: "België",
    provincie: "Antwerpen",
    continent: "EU"
  });

  /* ==========================================================
     116. BELGISCHE NATUURGEBIEDEN OOST-VLAANDEREN
  ========================================================== */

  registreerObjecten("natuurgebied", `
    Bourgoyen-Ossemeersen|10|36,50
    Bourgoyen|15|36,50
    Ossemeersen|20|36,50
    Blaarmeersen|10|36,50
    Gentbrugse Meersen|15|36,50
    Damvallei=De Damvallei|20|36,50
    Damslootmeer|25|36,50
    Assels=De Assels|25|36,50
    Keuzemeersen|25|36,50
    Latemse Meersen|20|36,50
    Leievallei|15|36,50
    Parkbos Gent|15|36,50
    Grand Noble=Kasteel Grand Noble|25|36,50
    Maaltebruggepark|20|50
    Sint-Baafskouter|20|50
    Citadelpark Gent|10|50
    Muinkpark|20|50
    Zuidpark Gent|15|50
    Koning Albertpark Gent|15|50
    Baudelopark|15|50
    Coyendanspark|20|50
    Rabotpark|20|50
    Groenevalleipark|20|50
    Bloemekenspark|20|50
    Voorhavenpark|20|50
    Kapitein Zeppospark|20|50
    Arbedpark|25|50
    Rattendaelepark|20|50
    Claeys-Bouüaertpark=Claeys-Bouuaertpark|20|50
    Vinderhoutse Bossen|15|36,50
    Leeuwenhof natuurgebied|25|36,50
    Kalevallei|20|36,50
    Oude Kalevallei|20|36,50
    Meetjeslandse Kreken|15|36,50
    Krekengebied Meetjesland|15|36,50
    Boerekreek|20|36,50
    Roeselarekreek|25|36,50
    Hollandersgatkreek|25|36,50
    Oostpolderkreek|25|36,50
    Vlietbeek natuurgebied|25|36,50
    Grote Geul|25|36,50
    Kleine Geul|25|36,50
    Oesterputbos|25|36,50
    Heidebos=Het Heidebos|15|36,50
    Heidebos Wachtebeke|15|36,50
    Stropersbos=Het Stropersbos|15|36,50
    Grote Kreek Sint-Gillis-Waas|25|36,50
    Saleghem Krekengebied|20|36,50
    Kieldrechtse Kreek|25|36,50
    Rode Moer|25|36,50
    Panneweel=Het Panneweel|25|36,50
    Watergangen Waasland|25|36,50
    Stropersheide|25|36,50
    Fondatie van Boudelo|20|36,50
    Vettemeers|25|36,50
    Boudelomeersen|25|36,50
    Moervaartvallei|15|36,50
    Zuidlede natuurgebied|20|36,50
    Puyenbroeck=Provinciaal Domein Puyenbroeck|10|36,50
    Kloosterbos Wachtebeke|20|36,50
    Pereboomsgat|25|36,50
    Langelede natuurgebied|25|36,50
    Wullebos|20|36,50
    Waaslandhaven natuurgebieden|20|36,50
    Doelpolder-Noord|20|36,50
    Doelpolder-Midden|25|36,50
    Paardenschor|20|36,50
    Prosperpolder|20|36,50
    Putten Weiden|20|36,50
    Putten West|25|36,50
    Drijdijck|25|36,50
    Verrebroekse Plassen|20|36,50
    Haasop|25|36,50
    Rietveld Kallo|25|36,50
    Groot Rietveld|20|36,50
    Vlakte van Zwijndrecht|25|36,50
    Fort Sint-Marie|25|50
    Polders van Kruibeke|10|36,50
    Kruibeekse Polder|15|36,50
    Bazelse Polder|20|36,50
    Rupelmondse Polder|20|36,50
    Kortbroek|25|36,50
    Rupelmondse Kreek|20|36,50
    Barbierbeekvallei|20|36,50
    Schauselbroek|20|36,50
    Tielrodebroek|20|36,50
    Roomkouter|25|36,50
    Kijkverdriet Rupelmonde|25|36,50
    Durmevallei|15|36,50
    Durmemeersen|20|36,50
    Molsbroek=Het Molsbroek|10|36,50
    Buylaers=De Buylaers|20|36,50
    Groot Molsbroek|15|36,50
    Hagemeersen|25|36,50
    Lokerse Moervaartmeersen|25|36,50
    Daknamse Meersen|20|36,50
    Heirnisse=De Heirnisse|20|36,50
    Linie=De Linie|25|36,50
    Sombeke natuurgebied|25|36,50
    Waasmunsterse Heide|20|36,50
    Heidekapel natuurgebied|25|36,50
    Bulbierbroek|25|36,50
    Groot Broek|25|36,50
    Klein Broek|25|36,50
    Schorren van de Durme|20|36,50
    Potpolder Hamme|25|36,50
    Lippenbroek|20|36,50
    Groot Schoor Hamme|25|36,50
    Scheldebroeken|20|36,50
    Scheldemeersen|15|36,50
    Vlassenbroekse Polder|20|36,50
    Vlassenbroek|20|36,50
    Grembergse Broek|25|36,50
    Groot Schoor Grembergen|25|36,50
    Sint-Onolfspolder|25|36,50
    Sint-Onolfsbroek|25|36,50
    Kalendijk|25|36,50
    Ouburg natuurgebied|25|36,50
    Wiestermeersch|25|36,50
    Denderbellebroek|20|36,50
    Hannaerden|25|36,50
    Wellemeersen=De Wellemeersen|15|36,50
    Kapellemeersen|20|36,50
    Dendervallei|15|36,50
    Osbroek=Het Osbroek|15|36,50
    Gerstjens=De Gerstjens|20|36,50
    Honegem|20|36,50
    Honegem-Solegem-Sint-Appolonia|25|36,50
    Solegem|25|36,50
    Kravaalbos|15|36,50
    Kluisbos Aalst|25|36,50
    Kluizenbos|25|36,50
    Somergembos|20|36,50
    Stadspark Aalst|15|50
    Kasteelpark Terlinden|20|50
    Den Dotter|15|36,50
    Keelman natuurgebied|25|36,50
    Molenbeekvallei Erpe-Mere|25|36,50
    Hollebeek natuurgebied|25|36,50
    Kluizenmeersen|25|36,50
    Neigembos=Het Neigembos|15|36,50
    Berchembos|20|36,50
    Dendervallei Ninove|20|36,50
    Boelaremeersen|20|36,50
    Nuchten=De Nuchten|20|36,50
    Rietbeemd|20|36,50
    Moenebroek|20|36,50
    Molenbeekvallei Geraardsbergen|20|36,50
    Gavers=De Gavers Geraardsbergen|10|36,50
    Bosberg|15|36,50
    Raspaillebos|15|36,50
    Moerbekebos|25|36,50
    Karkoolbos|20|36,50
    Kluysbos=Kluisbos Geraardsbergen|20|36,50
    Boelarebos|25|36,50
    Arduinbos|25|36,50
    Ophasseltbos|20|36,50
    Parkbos-Uilenbroek|25|36,50
    Middenloop Zwalm|20|36,50
    Zwalmvallei|15|36,50
    Kaaimeersen|25|36,50
    Zwalmbeekvallei|20|36,50
    Zwalmmolen natuurgebied|20|50
    Steenbergse Bossen|20|36,50
    Kloosterbos Zottegem|20|36,50
    Beislovenpark|20|50
    Breivelde=Kasteelpark Breivelde|20|36,50
    Bos t'Ename=Bos Ter Ename|10|36,50
    Enamebos|20|36,50
    Wolvenberg|15|36,50
    Volkegembos|20|36,50
    Koppenbergbos|10|36,50
    Koppenberg|10|50
    Hotondbos|15|36,50
    Hotond-Scherpenberg|15|36,50
    Muziekbos=Het Muziekbos|10|36,50
    Sint-Pietersbos|15|36,50
    Bois Joly|20|36,50
    Spichtenberg|25|36,50
    Brakelbos|10|36,50
    Livierenbos=Bois de la Louvière|15|36,50
    Everbeekse Bossen|15|36,50
    Steenbergbos|20|36,50
    Hayesbos|20|36,50
    Trimpontbos|20|36,50
    Burreken=Het Burreken|15|36,50
    Vossenhol|25|36,50
    Taaienberg natuurgebied|15|50
    Paterberg natuurgebied|15|50
    Oude Kwaremont|10|50
    Kluisbos=Het Kluisbos|10|36,50
    Kalkenmeersen=Kalkense Meersen|10|36,50
    Wijmeers|15|36,50
    Bergenmeersen|15|36,50
    Paardeweide|15|36,50
    Paardebroek|20|36,50
    Oude Schelde Uitbergen|20|36,50
    Donkmeer|10|36,50
    Berlare Broek|15|36,50
    Nieuwdonk|15|36,50
    Hemelse Rij|20|36,50
    Maaidonk|25|36,50
    Eendenkooi Berlare|20|36,50
    Eetgoedweide|25|36,50
    Serskampse Bossen|15|36,50
    Smetledse Bossen|20|36,50
    Hospiesbos|25|36,50
    D'Heide|25|36,50
    Serskampse Beekvallei|20|36,50
    Molenbeekvallei Wetteren|20|36,50
    Warandeduinen|15|36,50
    Den Blakken|15|36,50
    Speelbos Wetteren|20|36,50
    Kasteel van Laarne park|15|50
    Aalmoezenijebos|15|36,50
    Gondebeekvallei|20|36,50
    Makegemse Bossen|15|36,50
    Gentbos|15|36,50
    Makkegembos|20|36,50
    Heilig Geestgoed|25|36,50
    Bruinbos|25|36,50
    Nerenbos|25|36,50
    Aelmoeseneiebos|20|36,50
    Vurste natuurgebied|20|36,50
    Borgwal|20|36,50
    Scheldemeersen Merelbeke|15|36,50
    Kwenenbos|20|36,50
    Moerbeekvallei|25|36,50
    Hospitaalbos|25|36,50
    Spitaelsbossen|20|36,50
    Parkbos De Pinte|15|36,50
    Hospicebossen|20|36,50
    Nazarethse Bossen|20|36,50
    Astene Sas|15|50
    Brielmeersen=De Brielmeersen|10|36,50
    Zeverenbeekvallei|20|36,50
    Mandelvallei|20|36,50
    Kordaalbos|25|36,50
    Lozerbos|15|36,50
    Domein De Ghellinck|20|36,50
    Langemeersen|20|36,50
    Rooigemsebeekvallei|25|36,50
    Moerassen van Zingem|20|36,50
    Kaaimeersen Zingem|20|36,50
    Molenmeers|25|36,50
    Duivekeetbos|25|36,50
    Kasteelpark Ooidonk|15|50
    Drongengoedbos|10|36,50
    Maldegemveld|15|36,50
    Burkel|20|36,50
    Pilkem natuurgebied|25|36,50
    Torrebos|20|36,50
    Hooggoed=Het Hooggoed|15|36,50
    Kraenepoel|15|36,50
    Kasteelpark Poeke|15|36,50
    Markettebossen|20|36,50
    Bellemse Bossen|20|36,50
    Keigatbos|20|36,50
    Lembeekse Bossen|15|36,50
    Bellebargiebos|15|36,50
    Kwadebossen|20|36,50
    Het Leen=Provinciaal Domein Het Leen|10|36,50
    Galgenhof Eeklo|25|36,50
    Heldenpark Eeklo|20|50
    Pokmoere|25|36,50
    Sleidingse Bossen|20|36,50
    Kalevallei Lovendegem|20|36,50
    Meetjeslandse Bossengordel|20|36,50
  `, [], 50, {
    land: "België",
    provincie: "Oost-Vlaanderen",
    continent: "EU"
  });

  /* ==========================================================
     117. BELGISCHE NATUURGEBIEDEN WEST-VLAANDEREN
  ========================================================== */

  registreerObjecten("natuurgebied", `
    Zwin=Het Zwin|10|36,50
    Zwin Natuur Park|10|36,50
    Zwinduinen en Zwinpolders|15|36,50
    Zwinbosjes|15|36,50
    Koningsbos Knokke|20|36,50
    Blinckaertduin|25|36,50
    Tobruk natuurgebied|25|36,50
    Hazegrasduinen|25|36,50
    Oud Hazegras|25|36,50
    Oude Hazegraspolder|25|36,50
    Willem-Leopoldpolder|25|36,50
    Dievegat|25|36,50
    Zwinweide|20|36,50
    Sashul|20|36,50
    Baai van Heist|15|36,50
    Vuurtorenweiden|20|36,50
    Kleiputten van Heist|20|36,50
    Fonteintjes=De Fonteintjes|15|36,50
    Duinse Polders|20|36,50
    Uitkerkse Polder|10|36,50
    Herdersbrug natuurgebied|25|36,50
    Monnikenwerve|25|36,50
    Ter Doest|15|50
    Ter Doest natuurgebied|20|36,50
    Lisseweegse Vaart natuurgebied|25|36,50
    Dudzeelse Polder|25|36,50
    Polders van Damme|15|36,50
    Stadswallen van Damme|15|36,50
    Romboutswerve|20|36,50
    Romboutswervepolder|20|36,50
    Damse Vaart|10|50
    Schellemolen natuurgebied|25|50
    Sifon Damme|25|50
    Ryckevelde=Rijkevelde|15|36,50
    Schobbejakshoogte|20|36,50
    Gemene Weidebeek|20|36,50
    Assebroekse Meersen|15|36,50
    Beverhoutsveld|20|36,50
    Bergjesbos|25|36,50
    Steenbrugse Bosjes|25|36,50
    Minnewaterpark|10|50
    Koningin Astridpark Brugge|15|50
    Graaf Visartpark|20|50
    Baron Ruzettepark|20|50
    Sebrechtspark|20|50
    Pastoor Van Haeckeplantsoen|25|50
    Vesten van Brugge|10|50
    Kruisvest|15|50
    Gentpoortvest|15|50
    Katelijnevest|15|50
    Smedenpoortvest|20|50
    Koude Keuken|20|36,50
    Beisbroek=Beisbroekbos|15|36,50
    Tudor=Kasteeldomein Tudor|15|36,50
    Tillegembos|15|36,50
    Chartreuzinnenbos|20|36,50
    Lappersfortbos|20|36,50
    Sint-Trudobos|20|36,50
    Zevenkerken|20|36,50
    Abdijbos Zevenkerken|20|36,50
    Vloethemveld|10|36,50
    Vloethemveldzate|20|36,50
    Merkemveld|20|36,50
    Doeveren|20|36,50
    Plaisiersbos|25|36,50
    Maskobossen|20|36,50
    Kasteelpark Loppem|15|50
    Merkenveld=Merkemveld|20|36,50
    Bulskampveld=Lippensgoed-Bulskampveld|10|36,50
    Aanwijs|20|36,50
    Heideveld-Bornebeek|20|36,50
    Vagevuurbossen|15|36,50
    Wildenburg natuurgebied|20|36,50
    Vorte Bossen|15|36,50
    Galatosbossen|20|36,50
    Gulke Putten=De Gulke Putten|15|36,50
    Biscopveld|20|36,50
    Munkebossen|15|36,50
    Lakebossen|15|36,50
    Hertsbergebeekvallei|20|36,50
    Kampveld|20|36,50
    Rooiveld|20|36,50
    Nieuwenhovebos|20|36,50
    Zorgvliet Ruddervoorde|20|36,50
    Groenhovebos|10|36,50
    Wijnendalebos|10|36,50
    Wijnendale Domein|15|36,50
    Makeveld|25|36,50
    Koekelarebos|15|36,50
    Arboretum Koekelare|20|50
    Oosthofpark|20|50
    Praatbos|20|36,50
    Arboretum Wijnendale|20|50
    Kasteel d'Aertrycke park|15|50
    Kasteel van Wijnendale park|15|50
    Ter Heide Ichtegem|20|36,50
    Edewallebos|20|36,50
    Handzamevallei|15|36,50
    Handzamebroeken|15|36,50
    IJzerbroeken|15|36,50
    Blankaart=De Blankaart|10|36,50
    Blankaartvijver|15|36,50
    Woumenbroeken|20|36,50
    Viconia Kleiputten|20|36,50
    Viconia natuurgebied|20|36,50
    IJzermonding|15|36,50
    Slikken en Schorren van de IJzermonding|20|36,50
    Lombardsijde duinen|20|36,50
    Sint-Laureinsduinen|20|36,50
    Schuddebeurze|20|36,50
    Warandeduinen Middelkerke|20|36,50
    Graningate natuurgebied|25|36,50
    Raversijde=Atlantikwall Raversyde|15|50
    Provinciedomein Raversyde|15|36,50
    Domein Raversijde|15|36,50
    Schorre Oostende|15|36,50
    Maria-Hendrikapark=Het Bosje Oostende|10|50
    Leopoldpark Oostende|15|50
    Koningspark Oostende|20|50
    Japanse Tuin Oostende|15|50
    Spuikom Oostende|15|36,50
    Halve Maan Oostende|20|36,50
    Oosteroeverduinen|15|36,50
    Duin en Zee|20|36,50
    Bredense Duinen|15|36,50
    Paelsteenpanne|20|36,50
    D'Heye=De Heye|15|36,50
    Grasduinen Bredene|15|36,50
    Duinbossen De Haan|10|36,50
    Duinbossen Wenduine|15|36,50
    Zandpanne|20|36,50
    Kijkuit De Haan|20|36,50
    Hubertmolenpark|20|50
    Vossenhol De Haan|20|36,50
    Duinende Haan|20|36,50
    Ter Yde=Ter Yde natuurreservaat|10|36,50
    Hannecartbos|15|36,50
    Plaatsduinen|15|36,50
    Doornpanne=De Doornpanne|10|36,50
    Hoge Blekker|10|36,50
    Schipgatduinen|15|36,50
    Witte Burg|20|36,50
    Oostvoorduinen|15|36,50
    Simliduinen|15|36,50
    Zeebermduinen|20|36,50
    Noordduinen Koksijde|15|36,50
    Zuid-Abdijmolen natuurgebied|20|36,50
    Abdijduinen|20|36,50
    Houtsaegerduinen|15|36,50
    Kerkepannebos|20|36,50
    Oosthoekduinen|15|36,50
    Calmeynbos=Calmeynbos De Panne|10|36,50
    Westhoekreservaat=De Westhoek|10|36,50
    Krakeelduinen|20|36,50
    Romeins Kamp De Panne|20|36,50
    Cabourduinen=Cabour|15|36,50
    Garzebekeveld|20|36,50
    Markeyputten|20|36,50
    Ringslot natuurgebied|25|36,50
    Moeren=De Moeren|15|36,50
    Zwaanhoek=De Zwaanhoek|15|36,50
    Pompje=Het Pompje|20|36,50
    Kwetshage|20|36,50
    Paddegat|20|36,50
    Roksemput=Hoge Dijken|15|36,50
    Hoge Dijken=De Hoge Dijken|15|36,50
    Oudenburgse Polders|20|36,50
    Schobbejakshoogte Brugge|20|36,50
    Bourgondisch Landschap Het Zwin|20|36,50
    Natuurgebied De Zwaanhoek|15|36,50
    Esenkasteelpark|20|36,50
    Praetbos=Praatbos|20|36,50
    Palingbeek=De Palingbeek|10|36,50
    Gasthuisbossen|15|36,50
    Groenenburg|20|36,50
    Godtschalck|20|36,50
    Zandvoordebos|20|36,50
    Molenbos Zonnebeke|20|36,50
    Polygoonbos=Polygon Wood|15|36,50
    Doelbos|20|36,50
    Reutelbos|20|36,50
    Nonnebossen|20|36,50
    Hoge Bos Zonnebeke|20|36,50
    Zillebekevijver|15|36,50
    Dikkebusvijver|15|36,50
    Verdronken Weide|15|36,50
    Verdronken Weiden Ieper|15|36,50
    Ieperse Vestingen|10|50
    Vaubanpark|20|50
    Hoornwerkpark|20|50
    Bellewaerde natuurgebied|20|36,50
    Kasteelpark Zonnebeke|15|50
    Hill 60|10|50
    Hill 62|15|50
    Kemmelberg|10|36,50
    Monteberg|15|36,50
    Rodeberg|10|36,50
    Zwarteberg=Mont Noir|10|36,50
    Baneberg|15|36,50
    Scherpenberg|15|36,50
    Vidaigneberg|15|36,50
    Sulferberg|15|36,50
    Douvevallei|20|36,50
    Breemeersen|25|36,50
    Wijtschatebos|20|36,50
    Kampagnebos|20|36,50
    Croonaertbos|20|36,50
    Helleketelbos|10|36,50
    Galgebossen=De Galgebossen|10|36,50
    Sixtusbossen|15|36,50
    Eversambos|15|36,50
    Dozinghembos|20|36,50
    Zandberg Vleteren|20|36,50
    Kemmelbeekvallei|20|36,50
    Poperingevaartvallei|20|36,50
    IJzervallei|10|36,50
    Fintele natuurgebied|20|36,50
    Zonnegloed natuurgebied|20|50
    De Blankaart natuurreservaat|10|36,50
    Houthulstbos=Vrijbos|10|36,50
    Vrijbos Houthulst|10|36,50
    Bos van Houthulst|15|36,50
    Vredesbos|20|36,50
    Pottebos|20|36,50
    Westrozebekebos|20|36,50
    Bergmolenbos|15|36,50
    Sterrebos Roeselare|15|36,50
    Kasteelpark Rumbeke|15|50
    Kleiputten Rumbeke|20|36,50
    Grote Bassin Roeselare|15|50
    Kleine Bassin Roeselare|20|50
    Mandelhoek|15|36,50
    Rhodesgoed|15|36,50
    Wallemote-Wolvenhof|15|36,50
    Wallemote|20|36,50
    Wolvenhof|20|36,50
    Rhodesgoed Izegem|15|36,50
    Mandelvallei|15|36,50
    Baliekouter|10|36,50
    Schoendalebocht|20|36,50
    Leiemeersen|15|36,50
    Leievallei West-Vlaanderen|15|36,50
    Gavers=De Gavers Harelbeke|10|36,50
    Gaverbeekvallei|15|36,50
    Kanaalbos Zwevegem|20|36,50
    Orveytbos|15|36,50
    Vaarttaluds Moen|20|36,50
    Grandvalbos|15|36,50
    Mortagnebos|15|36,50
    Bellegembos|15|36,50
    Argendaalbos|15|36,50
    Preshoekbos|10|36,50
    Marionetten=De Marionetten|15|36,50
    Kennedybos|20|36,50
    Stadsgroen Marionetten|15|36,50
    Stadsgroen Ghellinck|20|36,50
    Bissegemse Meersen|20|36,50
    Heulebeekvallei|15|36,50
    Bergelen=Provinciedomein Bergelen|15|36,50
    Leiebos Wevelgem|20|36,50
    Diefhondbos|25|36,50
    Oude Leie Wevelgem|20|36,50
    Poelberg|10|50
    Meikensbossen|15|36,50
    Vondelmeersen|20|36,50
    Huwynsbossen|15|36,50
    Tiegemberg|10|36,50
    Sint-Arnolduspark|15|36,50
    Bassegembos|15|36,50
    Hemsrode=Kasteeldomein Hemsrode|20|36,50
    Oude Spoorwegberm Waregem|20|36,50
    Regenboogpark Waregem|15|50
    Baron Casierpark|15|50
    Goed te Nieuwenhove|20|36,50
    Zavelput Beveren-Leie|20|36,50
    Oude Leie Desselgem|20|36,50
    Rotersmeers|20|36,50
    Avelgemse Scheldemeersen|15|36,50
    Coupure Deweer|20|36,50
    Bossuitse Meersen|20|36,50
    Scheldemeersen Avelgem|15|36,50
    Kluisbos West-Vlaanderen|15|36,50
  `, [], 50, {
    land: "België",
    provincie: "West-Vlaanderen",
    continent: "EU"
  });

  /* ==========================================================
     118. BELGISCHE NATUURGEBIEDEN LIMBURG
  ========================================================== */

  registreerObjecten("natuurgebied", `
    Hoge Kempen=Nationaal Park Hoge Kempen|10|36,50
    Mechelse Heide|10|36,50
    Connecterra=Terhills|10|36,50
    Terrils van Eisden|15|36,50
    Lieteberg|10|36,50
    Kattevennen|10|36,50
    Pietersheim|10|36,50
    Station As|15|50
    Thorpark|15|36,50
    Thor Park Genk|15|36,50
    Waterscheise Terril|15|36,50
    Winterslagse Terril|15|36,50
    Zwartbergse Terril|20|36,50
    Duinengordel|15|36,50
    Oudsberg=De Oudsberg|10|36,50
    Oudsbergduinen|15|36,50
    Donderslagse Heide|15|36,50
    Gruitroderbos|15|36,50
    Gruitroderheide|20|36,50
    Ophovenerbos|20|36,50
    Solterheide|20|36,50
    Turfven|20|36,50
    Ruiterskuilen|20|36,50
    Zwartven Limburg|25|36,50
    Zandberg Opglabbeek|20|36,50
    Heiderbos=Het Heiderbos|15|36,50
    Klaverberg|20|36,50
    Bosbeekvallei|15|36,50
    Bosbeek natuurgebied|15|36,50
    Schansbroek|15|36,50
    Daalbroek|20|36,50
    Dornerheide|20|36,50
    Teutelberg|20|36,50
    Bichterweert|15|36,50
    Negenoord=Negenoord-Kerkeweerd|15|36,50
    Kerkeweerd|20|36,50
    Maaswinkel|20|36,50
    Maasweerden|20|36,50
    Hochter Bampd|20|36,50
    Oude Maas Stokkem|20|36,50
    Oude Maas Dilsen|20|36,50
    Heppeneert natuurgebied|20|36,50
    Heerenlaak|15|36,50
    Spaanjerd|15|36,50
    Kollegreend|20|36,50
    Koningssteen|20|36,50
    Vijverbroek|15|36,50
    Itterdal|20|36,50
    Vallei van de Itterbeek|20|36,50
    Tösch-Langeren=Tosch-Langeren|20|36,50
    Tösch natuurgebied=Tosch natuurgebied|20|36,50
    Langeren natuurgebied|25|36,50
    Bergerven|15|36,50
    Waterloos|20|36,50
    Jagersborg|20|36,50
    Jagersborg natuurreservaat|20|36,50
    Broek Maaseik|25|36,50
    Stramprooierbroek|15|36,50
    Grootbroek=Het Grootbroek|20|36,50
    Zig=De Zig|15|36,50
    Luysen=De Luysen|15|36,50
    Mariahof|20|36,50
    Smeetshof|15|36,50
    Kempenbroek=GrensPark KempenBroek|10|36,50
    Sint-Maartensheide|15|36,50
    Sint-Maartensheide-De Luysen|15|36,50
    Abeekvallei|15|36,50
    Vallei van de Abeek|15|36,50
    Urlobroek|20|36,50
    Hoogbroek|20|36,50
    Reppeler Bemden|20|36,50
    Vliegeneinde|20|36,50
    Reppel natuurgebied|20|36,50
    Bomenpark Bocholt|20|50
    Lozerheide|15|36,50
    Beverbeekse Heide|15|36,50
    Beverbeekvallei|20|36,50
    Warmbeekvallei|15|36,50
    Vallei van de Warmbeek|15|36,50
    Tomp=De Tomp|20|50
    Achelse Kluis|10|50
    Haarterheide|20|36,50
    Lange Els|25|36,50
    Kolisbos|15|36,50
    Kolisheide|20|36,50
    Hageven=Het Hageven|10|36,50
    Hageven-De Plateaux|10|36,50
    Dommelvallei|15|36,50
    Holven|20|36,50
    Dommelhof|15|50
    Gorten natuurgebied|20|36,50
    Pijnven=Het Pijnven|15|36,50
    Bosland=Nationaal Park Bosland|10|36,50
    Lommelse Sahara=De Sahara|10|36,50
    Heuvelse Heide|15|36,50
    Blekerheide|15|36,50
    Riebos|15|36,50
    Lommelse Heide|15|36,50
    Kattenbos|15|36,50
    Kattenbosserheide|15|36,50
    Hoeverbergen|20|36,50
    Blauwe Kei natuurgebied|15|36,50
    Maatheide|15|36,50
    Balimheide|20|36,50
    Stevensvennen|15|36,50
    De Watering|15|36,50
    Vloeiweiden Lommel|15|36,50
    Grote Fossé=Grote Fosse|20|36,50
    Lommel-Kolonie natuurgebied|20|36,50
    Hechtelse Heide|15|36,50
    In den Brand|15|36,50
    Resterheide|15|36,50
    Hobos=Het Hobos|15|36,50
    Lindelheide|20|36,50
    Holheide|20|36,50
    Winner=Het Winner|20|36,50
    Begijnenvijvers|20|36,50
    Zwarte Beek=Vallei van de Zwarte Beek|10|36,50
    Zwarte Beekvallei|10|36,50
    Koerselse Heide|15|36,50
    Koersels Kapelleke|15|50
    Fonteintje Koersel|15|36,50
    Katersdelle|20|36,50
    Schurfert|20|36,50
    Drenkeling|20|36,50
    Venusberg|15|36,50
    Spiekelspade|20|36,50
    Gerheserheide|15|36,50
    Gerhagen=Provinciedomein Gerhagen|10|36,50
    Averbode Bos en Heide|15|36,50
    Gerhees|20|36,50
    Kepkensberg|20|36,50
    Genebroek|20|36,50
    Asdonk=De Asdonk|20|36,50
    Dassenaarde|15|36,50
    Webbekoms Broek grensgebied|20|36,50
    Schulensbroek|10|36,50
    Schulensmeer|10|36,50
    Demerbroeken Limburg|15|36,50
    Demervallei|15|36,50
    Zelemse Broeken|20|36,50
    Rotbroek|20|36,50
    Gorenbroek|20|36,50
    Velpevallei Limburg|20|36,50
    Willekensberg|20|36,50
    Dassenaarde natuurgebied|15|36,50
    Grote Beekvallei|20|36,50
    Mangelbeekvallei|15|36,50
    Mangelbeek natuurgebied|15|36,50
    Bolderberg|10|36,50
    Terlaemen=Terlaemen natuurgebied|15|36,50
    Kasteel Terlaemen park|15|50
    Vogelsanck=Vogelsanckbos|20|36,50
    Meylandt|15|50
    Kasteel Meylandt park|15|50
    Laambroeken|20|36,50
    Bovy=De Bovy|10|36,50
    Wijers=De Wijers|10|36,50
    Platwijers|15|36,50
    Wijvenheide|15|36,50
    Zonhoven vijvergebied|15|36,50
    Roosterbeekvallei|15|36,50
    Laambeekvallei|15|36,50
    Laambroekvijvers|20|36,50
    Kelchterhoef|10|36,50
    Hengelhoef|10|36,50
    Molenheide Houthalen|15|36,50
    Ten Haagdoornheide=Tenhaagdoornheide|10|36,50
    Teut=De Teut|10|36,50
    Holsteen=De Holsteen|15|50
    Kolveren|15|36,50
    Bokrijk=Provinciaal Domein Bokrijk|10|36,50
    Kiewit=Natuurdomein Kiewit|10|36,50
    Herkenrodebos|15|36,50
    Herkenrode Abdijsite|10|50
    Tommelen|15|36,50
    Prinsenhof Kuringen|15|50
    Kapermolenpark|10|50
    Japanse Tuin Hasselt|10|50
    Plopsa Indoor parkgebied|15|50
    Stadspark Hasselt|15|50
    Demerbeemden|15|36,50
    Nietelbroeken|15|36,50
    Mombeekvallei|15|36,50
    Mombeekdreef|20|36,50
    Verborgen Moois Haspengouw|15|36,50
    Jongenbos|15|36,50
    Maten=De Maten|10|36,50
    Dauteweyers|15|36,50
    Dorpsbemden Diepenbeek|20|36,50
    Pomperik|15|36,50
    Dorpsbeemden|20|36,50
    Diepenbekerbos|15|36,50
    Munsterbos=Het Munsterbos|15|36,50
    Munstervallei|20|36,50
    Bonijterbos|20|36,50
    Groenendaal Bilzen|20|36,50
    Hoefaert=De Hoefaert|15|36,50
    Hooilingen natuurgebied|20|36,50
    Kasteelpark Alden Biesen|10|50
    Demerbronnen|15|36,50
    Wijngaardbossen|20|36,50
    Demervallei Bilzen|15|36,50
    Gellikerheide|20|36,50
    Ziepbeekvallei|15|36,50
    Vallei van de Ziepbeek|15|36,50
    Neerharerheide|15|36,50
    Asbroek Limburg|20|36,50
    Oud-Rekem natuurgebied|15|50
    Sint-Pietersberg België|10|36,50
    Tiendeberg|10|36,50
    Caestert|10|36,50
    Plateau van Caestert|15|36,50
    Roosburg|20|36,50
    Zussen natuurgebied|20|36,50
    Kanne natuurgebied|15|36,50
    Keverberg Riemst|20|36,50
    Jekervallei|15|36,50
    Kevie=De Kevie|10|36,50
    Oostelijke Jeker natuurgebied|20|36,50
    Grootmeers|20|36,50
    Hardelingen|20|36,50
    Beukenberg Tongeren|15|36,50
    Wijngaardbos Tongeren|20|36,50
    Galgenberg Tongeren|20|36,50
    Belle-Vuebos|15|36,50
    Zammelen natuurgebied|15|36,50
    Kolmontbos|15|36,50
    Sassenbroek|20|36,50
    Herkvallei|15|36,50
    Herkebeekvallei|20|36,50
    Broekbeemd|20|36,50
    Grote Beemd Wellen|20|36,50
    Hertenbos Wellen|20|36,50
    Eggertingen|20|36,50
    Nietelbroeken Diepenbeek|15|36,50
    Martenslinde natuurgebied|20|36,50
    Greenspot Gors-Opleeuw|20|36,50
    Manshovenbos|20|36,50
    Magneebos|20|36,50
    Heks natuurgebied|15|36,50
    Mergels van Klein-Gelmen|25|36,50
    Haspengouwse Beemden|15|36,50
    Overbroek-Egoven|20|36,50
    Overbroek natuurgebied|20|36,50
    Egoven natuurgebied|20|36,50
    Mettekoven natuurgebied|15|36,50
    Groene Delle|15|36,50
    Melsterbeekvallei|20|36,50
    Cicindriavallei|20|36,50
    Trudobron|20|50
    Zwartaardebos|20|36,50
    Nieuwenhoven=Provinciaal Domein Nieuwenhoven|10|36,50
    Galgenbos Sint-Truiden|15|36,50
    Kasteelpark Duras|15|50
    Speelhof Sint-Truiden|10|50
    Stayen natuurgebied|20|36,50
    Begijnhofweide Sint-Truiden|20|36,50
    Vinne=Het Vinne|10|36,50
    Voerstreek|10|36,50
    Altenbroek=Altembrouck|15|36,50
    Hoogbos Voeren|15|36,50
    Schoppemerheide|20|36,50
    Vrouwenbos|15|36,50
    Veursbos|15|36,50
    Roodbos|15|36,50
    Broekbos Voeren|15|36,50
    Konenbos|15|36,50
    Obsinnichbos|15|36,50
    Teuvenerberg|15|36,50
    Gulpvallei Voeren|15|36,50
    Voervallei|15|36,50
    Veursvallei|15|36,50
    Noorbeekvallei|20|36,50
  `, [], 50, {
    land: "België",
    provincie: "Limburg",
    continent: "EU"
  });

  /* ==========================================================
     119. BELGISCHE NATUURGEBIEDEN VLAAMS-BRABANT
  ========================================================== */

  registreerObjecten("natuurgebied", `
    Brabantse Wouden=Nationaal Park Brabantse Wouden|10|36,50
    Zoniënwoud=Zonienwoud=Forêt de Soignes|10|36,50
    Hallerbos=Het Hallerbos|10|36,50
    Heverleebos|10|36,50
    Meerdaalwoud|10|36,50
    Mollendaalbos|15|36,50
    Mollendaalwoud|20|36,50
    Everzwijnbad|20|36,50
    Paddenpoel|20|36,50
    Warandevijver|20|36,50
    Speelbos Everzwijnbad|20|36,50
    Speelbos Torenvalk|20|36,50
    Arboretum Heverleebos|15|50
    Arboretum Tervuren|10|50
    Kapucijnenbos|15|36,50
    Tervurenpark=Park van Tervuren|10|50
    Warandepark Tervuren|10|50
    Vossemvijver|20|36,50
    Gordaalvijver|20|36,50
    Ravensteinvijver|25|36,50
    Groenendaal|15|36,50
    Jan van Ruusbroecbos|20|36,50
    Rood Klooster=Rouge-Cloître|15|36,50
    Verdronken Kinderenvallei|20|36,50
    Droge Vijvers|20|36,50
    Ganzepootvijver|20|36,50
    Neerijse natuurgebied|20|36,50
    Doode Bemde=De Doode Bemde|10|36,50
    Langerodevijver|15|36,50
    Korbeek-Dijle natuurgebied|20|36,50
    Dijlevallei|10|36,50
    Grote Bron|20|36,50
    Florival natuurgebied|20|36,50
    Zoet Water=Zoetwater Oud-Heverlee|10|36,50
    Oud-Heverleebos|15|36,50
    Wijngaardberg Rotselaar|15|36,50
    Beninksberg|15|36,50
    Eikelberg|15|36,50
    's Hertogenheide|15|36,50
    Meetshovenbos|15|36,50
    Vorsdonkbos-Turfputten|15|36,50
    Vorsdonkbos|15|36,50
    Turfputten Aarschot|20|36,50
    Walenbos=Het Walenbos|10|36,50
    Troostembergbos|15|36,50
    Houwaartseberg|15|36,50
    Tienbunderbos|20|36,50
    Chartreuzenberg|15|36,50
    Chartreuzenbos|20|36,50
    Hagelandse Heuvels|10|36,50
    Hagelandse Bossen|15|36,50
    Dunbergbroek|15|36,50
    Kloesebos|20|36,50
    Koebos|15|36,50
    Kesselberg|10|36,50
    Lindenbos|15|36,50
    Pellenberg natuurgebied|15|36,50
    Gasthuisbos Lubbeek|15|36,50
    Goorbroek Lubbeek|20|36,50
    Kwadebeekvallei|20|36,50
    Molenbeekvallei Bierbeek|15|36,50
    Bruulbos|15|36,50
    Salve Mater park|20|50
    Abdij van Park natuurgebied|10|36,50
    Abdijvijvers Leuven|15|36,50
    Arenbergpark|10|50
    Dijlepark Leuven|15|50
    Kruidtuin Leuven|10|50
    Sint-Donatuspark|10|50
    Keizersbergpark|15|50
    Vlierbeek natuurgebied|15|36,50
    Provinciedomein Kessel-Lo|10|36,50
    Bellefroidvijvers|15|36,50
    Wijgmaalbroek|15|36,50
    Wijgmaal natuurgebied|20|36,50
    Vuntvallei|20|36,50
    Herentse Broek|20|36,50
    Kastanjebos|15|36,50
    Molenbeekvallei Herent|20|36,50
    Rotte Gaten|20|36,50
    Torfbroek=Het Torfbroek|15|36,50
    Silsombos|10|36,50
    Molenbeekvallei Kortenberg|15|36,50
    Eikenbos|15|36,50
    Hogenbos|20|36,50
    St. Hubertusbos=Sint-Hubertusbos|20|36,50
    Stokbos|20|36,50
    Vierhuizen|20|36,50
    Steenberg Everberg|20|36,50
    Warandebos Kortenberg|20|36,50
    Floordambos|15|36,50
    Hellebos|15|36,50
    Silsombos natuurgebied|10|36,50
    Snijsselsbos|15|36,50
    Molenbeekvallei Kampenhout|20|36,50
    Weisetterbos|20|36,50
    Haachts Broek|15|36,50
    Schorisgat|20|36,50
    Antitankgracht Haacht|15|36,50
    Spitbos|20|36,50
    Zegbroek|20|36,50
    Keerbergs Broek|20|36,50
    Raambeekvallei|20|36,50
    Pommelsven|20|36,50
    Bolloheide|15|36,50
    Balenberg natuurgebied|15|36,50
    Werchterse Broeken|20|36,50
    De Putten Werchter|20|36,50
    Demerbroeken|10|36,50
    Demermeanders|15|36,50
    Achter Schoonhoven|20|36,50
    Schoonhovens Broek|20|36,50
    Krekelbroek|20|36,50
    Meren Averbode|15|36,50
    Averbode Bos en Heide|10|36,50
    Gerhagen grensgebied|15|36,50
    Dassenaarde|15|36,50
    Webbekoms Broek|10|36,50
    Diesters Broek|15|36,50
    Halve Maan Diest|10|50
    Citadel Diest natuurgebied|15|36,50
    Warande Diest|15|36,50
    Grasbos|15|36,50
    Hermansheuvel|20|36,50
    Kloosterberg Diest|15|36,50
    Galgenberg Diest|20|36,50
    Zelemse Bossen|20|36,50
    Molenstedebroek|20|36,50
    Dassenaarde Diest|15|36,50
    Vallei van de Drie Beken|15|36,50
    Grote Getevallei|15|36,50
    Kleine Getevallei|15|36,50
    Getebeemden|15|36,50
    Aronst Hoek|15|36,50
    Doysbroek|20|36,50
    Tiens Broek|15|36,50
    Aardgat|15|36,50
    Mene- en Jordaanvallei|15|36,50
    Rosdel=Het Rosdel|10|36,50
    Meldertbos|15|36,50
    Blotenberg|20|36,50
    Hoegaardse valleien|15|36,50
    Hoegaarden natuurgebied|15|36,50
    Schoorbroekbeekvallei|20|36,50
    Heibos Bekkevoort|15|36,50
    Begijnenbeekvallei|15|36,50
    Molenbeek-Wersbeekvallei|20|36,50
    Grootbos Zoutleeuw|15|36,50
    Vinne=Provinciedomein Het Vinne|10|36,50
    Dungelbroek|20|36,50
    Zoutleeuwse Getevallei|20|36,50
    Zevenbronnen|15|36,50
    Hallerbos boshyacintengebied|15|36,50
    Lembeekse Bos|15|36,50
    Kasteelpark Lembeek|15|50
    Maasdalbos|15|36,50
    Berendries|15|36,50
    Warandepark Halle|15|50
    Elisabethpark Halle|15|50
    Beersel Kasteelpark|15|50
    Gasthuisbos Beersel|15|36,50
    Begijnenbos|15|36,50
    Wauweringen|20|36,50
    Zevenbronnenbos|15|36,50
    Zoniënbos Sint-Genesius-Rode|15|36,50
    Kwadebeekvallei Sint-Genesius-Rode|20|36,50
    Perckbos|20|36,50
    Linkebeekse vallei|20|36,50
    Wolvendaelpark grensgebied|20|50
    Wolfsputten=De Wolfsputten|10|36,50
    Dilbeekse Zibbeekvallei|20|36,50
    Pedebeekvallei|15|36,50
    Sint-Anna-Pede natuurgebied|15|36,50
    Vogelzangbeekvallei|15|36,50
    Zuunvallei|15|36,50
    Oude Zuun|20|36,50
    Volsembroek|20|36,50
    Natuurgebied Zuunvallei|15|36,50
    Gaasbeek Kasteelpark|10|50
    Groenenberg=Park Groenenberg|15|36,50
    Pajottenland natuurgebieden|10|36,50
    Kesterheide|15|36,50
    Lombergbos|20|36,50
    Berchembos Pajottenland|20|36,50
    Neigembos grensgebied|15|36,50
    Markvallei Pajottenland|15|36,50
    Markmeersen|20|36,50
    Kluysbos Galmaarden|20|36,50
    Raspaillebos grensgebied|15|36,50
    Liedekerkebos|10|36,50
    Hertigembos|15|36,50
    Liedekerkebroek|15|36,50
    Teralfene natuurgebied|20|36,50
    Bellebeekvallei|15|36,50
    Dommelingen|20|36,50
    Valier natuurgebied|20|36,50
    Koudenbergbeekvallei|20|36,50
    Vrijthout|20|36,50
    Kruisborre|15|50
    Kravaalbos|10|36,50
    Moretteberg|15|36,50
    Asbeek natuurgebied|20|36,50
    Walfergem natuurgebied|20|36,50
    Steenvoordebeekvallei|15|36,50
    Hoogpoort|20|36,50
    Molenbeekvallei Asse|20|36,50
    Potaarde natuurgebied|20|36,50
    Laarbeekbos grensgebied|15|36,50
    Plantentuin Meise=Botanische Tuin Meise|10|50
    Domein Bouchout|10|50
    Imde natuurgebied|20|36,50
    Birrebeekvallei|15|36,50
    Neromhof|15|36,50
    Wolvertemse Beemden|15|36,50
    Wolvertemse Broeken|20|36,50
    Prinsenbos Grimbergen|10|36,50
    Lintbos|10|36,50
    Poddegem|20|36,50
    Maalbeekvallei Grimbergen|15|36,50
    Tangebeekbos|15|36,50
    Domein Drie Fonteinen=Drie Fonteinen|10|36,50
    Peutiebos|15|36,50
    Houtembos|15|36,50
    Houtemveld|20|36,50
    Dorent=De Dorent|15|36,50
    Floordambos Melsbroek|15|36,50
    Rotbos|20|36,50
    Snijsselsbos Zemst|15|36,50
    Kollinten|20|36,50
    Dalemansbos|20|36,50
    Bos van Aa|15|36,50
    Bos van Aa-Zemst|15|36,50
    Wormelaar|20|36,50
    Zennevallei|10|36,50
    Zennebeemden|15|36,50
    Dorpsbos Zemst|20|36,50
    Barebeekvallei|15|36,50
    Hofstade=Sport Vlaanderen Hofstade|10|50
    Steentjesbos|15|36,50
    Pikhakendonk grensgebied|15|36,50
    Boortmeerbeeks Broek|20|36,50
    Kruisheide|20|36,50
    Breekheide|20|36,50
    Buggenhoutbos grensgebied|15|36,50
    Neeravert natuurgebied|20|36,50
    Londerzeels Broek|15|36,50
    Molenbeekvallei Londerzeel|20|36,50
    Vlietvallei Londerzeel|20|36,50
    Herenbossen|20|36,50
    Marselaer=Het Marselaer|15|36,50
    Leefdaalbos|15|36,50
    Bertembos|10|36,50
    Koeheide|10|36,50
    Bertemse Heide|15|36,50
    Bertemse Bos|15|36,50
    Egenhovenbos|15|36,50
    Egenhoven natuurgebied|15|36,50
    Voervallei|10|36,50
    Tersaert|15|36,50
    Rodebos=Het Rodebos|10|36,50
    Rodebos en Laanvallei|15|36,50
    Laanvallei|15|36,50
    Margijsbos|15|36,50
    Smeysberg|15|36,50
    Mommensbos|20|36,50
    Ottenburgse Heuvels|20|36,50
    Tombeekse Broek|20|36,50
    IJsevallei|15|36,50
    IJsebroeken|20|36,50
    Druivenstreek natuurgebieden|15|36,50
  `, [], 50, {
    land: "België",
    provincie: "Vlaams-Brabant",
    continent: "EU"
  });

  /* ==========================================================
     120. BELGISCHE NATUURGEBIEDEN WAALS-BRABANT
  ========================================================== */

  registreerObjecten("natuurgebied", `
    Bois de Lauzelle=Bois de Lauzelle Louvain-la-Neuve|15|36,50
    Bois des Rêves=Bois des Reves|15|36,50
    Bois de Meerdael|15|36,50
    Bois de Nivelles|20|36,50
    Bois de la Houssière=Bois de la Houssiere|15|36,50
    Bois du Chapitre|20|36,50
    Bois de Clabecq|20|36,50
    Bois de Hal|15|36,50
    Bois de Samme|20|36,50
    Bois de l'Hôpital|20|36,50
    Bois de Sart des Dames|20|36,50
    Bois de Villers|15|36,50
    Bois de l'Abbaye de Villers|15|36,50
    Bois de Bousval|15|36,50
    Bois de Thy|20|36,50
    Bois du Bercuit|20|36,50
    Bois de Beumont|20|36,50
    Bois de Beausart|20|36,50
    Bois des Vallées|20|36,50
    Bois de Florival|15|36,50
    Bois de Laurensart|20|36,50
    Bois de Limal|20|36,50
    Bois de Limelette|20|36,50
    Bois de Rixensart|15|36,50
    Bois de Mérode=Bois de Merode|20|36,50
    Bois de Rosières=Bois de Rosieres|20|36,50
    Bois de Ohain|20|36,50
    Bois de Lasne|15|36,50
    Bois de Couture-Saint-Germain|20|36,50
    Bois de la Kelle|20|36,50
    Bois du Try-au-Chêne|20|36,50
    Bois de Chapelle-Saint-Lambert|20|36,50
    Bois de Sauvagemont|20|36,50
    Bois de l'Escaille|20|36,50
    Bois de Sart-Messire-Guillaume|20|36,50
    Bois de Nethen|20|36,50
    Bois de Savenel|20|36,50
    Bois de Meerdaal|15|36,50
    Bois de L'Ecluse|25|36,50
    Vallée de la Dyle=Dijlevallei|10|36,50
    Vallée de la Lasne=Laanvallei|15|36,50
    Vallée de la Thyle|15|36,50
    Vallée de l'Orne|15|36,50
    Vallée de la Nethen|15|36,50
    Vallée du Train|15|36,50
    Vallée de la Grande Gette|15|36,50
    Vallée de la Petite Gette|15|36,50
    Marais de Genval|20|36,50
    Lac de Genval=Meer van Genval|10|36,50
    Lac de Louvain-la-Neuve|10|36,50
    Marais de Laurensart|20|36,50
    Marais de Rosières|20|36,50
    Réserve naturelle de Gentissart=Gentissart|20|36,50
    Réserve naturelle de Nysdam=Nysdam|15|36,50
    Domaine Solvay=Kasteelpark Terhulpen|10|36,50
    Château de La Hulpe=Kasteel van Terhulpen|10|50
    Fondation Folon|15|50
    Parc de la Dodaine|15|50
    Parc de la Tourette|20|50
    Parc de la Noire Terre|20|50
    Parc de l'Escaille|20|36,50
    Parc de la Houssière|15|36,50
    Parc de la Burdinale|20|36,50
    Domaine provincial du Bois des Rêves|15|36,50
    Domaine régional Solvay|10|36,50
    Réserve naturelle de la Marache|20|36,50
    Bois de la Marache|20|36,50
    Champ de bataille de Waterloo=Slagveld van Waterloo|10|50
    Butte du Lion=Leeuw van Waterloo|10|50
    Abbaye de Villers=Abdij van Villers|10|50
    Bois de l'Abbaye|20|36,50
    Abbaye d'Aywiers|15|50
    Jardins d'Aywiers|15|50
    Château de Hélécine=Kasteel van Helecine|15|50
    Domaine provincial d'Hélécine|15|36,50
    Parc de la Source Wavre|20|50
    Parc Nelson Mandela Ottignies|20|50
    Réserve naturelle du Carpu=Le Carpu|20|36,50
    Réserve naturelle de la Grande Bruyère|20|36,50
    Réserve naturelle du Marais de Rosières|20|36,50
    Bois du Duc|20|36,50
  `, [], 50, {
    land: "België",
    provincie: "Waals-Brabant",
    continent: "EU"
  });

  /* ==========================================================
     121. BELGISCHE NATUURGEBIEDEN HENEGOUWEN
  ========================================================== */

  registreerObjecten("natuurgebied", `
    Parc naturel des Plaines de l'Escaut|15|36,50
    Parc naturel du Pays des Collines|10|36,50
    Parc naturel des Hauts-Pays|15|36,50
    Parc naturel des Hauts-Pays hennuyers|20|36,50
    Parc naturel de l'Entre-Sambre-et-Meuse|15|36,50
    Pays des Collines=Heuvelland Henegouwen|10|36,50
    Mont de l'Enclus=Kluisberg|10|36,50
    Bois de l'Enclus=Kluisbos|15|36,50
    Bois de la Houppe|15|36,50
    Bois du Pottelberg|15|36,50
    Pottelberg|15|36,50
    Bois de Flobecq|20|36,50
    Bois d'Hubermont|20|36,50
    Bois de Lahamaide|20|36,50
    Bois d'Ellezelles|20|36,50
    Bois d'Anvaing|20|36,50
    Bois de la Louvière=Livierenbos|15|36,50
    Bois de la Berlière|20|36,50
    Bois de la Houssière|15|36,50
    Bois de Baudour|15|36,50
    Bois de Stambruges|15|36,50
    Forêt de Bon-Secours=Bos van Bon-Secours|10|36,50
    Mer de Sable=Zee van Zand|15|36,50
    Bois de Beloeil|15|36,50
    Bois de Ville-Pommeroeul|20|36,50
    Bois de Harchies|20|36,50
    Marais d'Harchies=Moerassen van Harchies|10|36,50
    Marais de Hensies|15|36,50
    Marais de Pommeroeul|15|36,50
    Grand Large Mons|15|36,50
    Grand Large Péronnes|15|36,50
    Canal du Centre natuurgebied|15|50
    Bois d'Havré|15|36,50
    Bois du Rapois|20|36,50
    Bois du Gard|20|36,50
    Bois du Prince|15|36,50
    Bois d'Angre|15|36,50
    Caillou-qui-Bique|10|36,50
    Vallée de la Grande Honnelle|15|36,50
    Vallée de la Petite Honnelle|15|36,50
    Bois de Colfontaine|15|36,50
    Bois de Sars-la-Bruyère|20|36,50
    Bois de Frameries|20|36,50
    Bois de la Haute-Sambre|15|36,50
    Vallée de la Sambre|10|36,50
    Vallée de la Haine|15|36,50
    Vallée de la Trouille|15|36,50
    Bois de la Strée|20|36,50
    Bois de Bourlers|20|36,50
    Forêt de Chimay=Bos van Chimay|10|36,50
    Bois de Saint-Remy|20|36,50
    Bois de Virelles|15|36,50
    Étang de Virelles=Meer van Virelles|10|36,50
    Aquascope Virelles|10|36,50
    Bois de Rance|15|36,50
    Bois de Sivry|20|36,50
    Bois de Momignies|20|36,50
    Bois de Macquenoise|20|36,50
    Bois de Seloignes|20|36,50
    Bois de Froidchapelle|20|36,50
    Lacs de l'Eau d'Heure=Meren van de Eau d'Heure|10|36,50
    Natura Parc Eau d'Heure|15|50
    Bois du Pays de Chimay|15|36,50
    Bois de Lobbes|15|36,50
    Bois de Thuin|15|36,50
    Bois du Grand Bon Dieu|15|36,50
    Bois de Leernes|15|36,50
    Bois de Soleilmont|15|36,50
    Bois de Monceau|15|36,50
    Bois de Goutroux|20|36,50
    Bois de la Serna|15|36,50
    Parc de la Serna|15|36,50
    Terril du Martinet|15|36,50
    Terril des Piges|15|36,50
    Terril Saint-Charles|15|36,50
    Terril des Hiercheuses|15|36,50
    Terril du Bois du Cazier|15|36,50
    Terril Sainte-Marie|20|36,50
    Terril de l'Epine|20|36,50
    Terril du Crachet|15|36,50
    Terril de l'Héribus=Terril de l'Heribus|15|36,50
    Terril du Levant|20|36,50
    Terril de la Flache|20|36,50
    Terril Saint-Antoine|20|36,50
    Terrils de Saint-Vaast|20|36,50
    Terrils de Strépy|20|36,50
    Parc de Mariemont=Koninklijk Domein Mariemont|10|50
    Bois de Mariemont|15|36,50
    Parc de Seneffe|15|50
    Château de Seneffe parc|15|50
    Parc de La Louvière|15|50
    Parc de Haine-Saint-Pierre|20|50
    Parc Reine Astrid Charleroi|15|50
    Parc Nelson Mandela Charleroi|15|50
    Parc Bivort|15|50
    Parc Lambert|20|50
    Parc de Monceau-sur-Sambre|15|50
    Parc de la Boverie Charleroi|20|50
    Parc Astrid Mons|15|50
    Jardin du Mayeur|10|50
    Parc du Beffroi Mons|10|50
    Parc du Waux-Hall Mons|10|50
    Parc du Château d'Havré|15|50
    Bois du Grand Hornu|20|36,50
    Site du Grand-Hornu|10|50
    Bois de Ghlin|20|36,50
    Bois de Maisières|20|36,50
    Bois de Nimy|20|36,50
    Domaine de la Louve|20|36,50
    Bois d'Enghien|15|36,50
    Parc d'Enghien=Park van Edingen|10|50
    Bois de Silly|15|36,50
    Bois de Ligne|20|36,50
    Bois de la Folie|20|36,50
    Parc de Beloeil=Kasteelpark Beloeil|10|50
    Bois de la Provision|20|36,50
    Bois de la Garenne|20|36,50
    Mont Saint-Aubert=Sint-Aubertusberg|10|36,50
    Bois de la Garenne Tournai|20|36,50
    Bois de Froyennes|20|36,50
    Vallée de l'Escaut=Scheldevallei|10|36,50
    Rosières naturelles de Péronnes|20|36,50
    Réserve naturelle des Prés de Saint-Jean|20|36,50
    Parc communal de Mouscron|15|50
    Parc de la Marlière|20|50
    Parc de la Dendre Ath|20|50
    Parc du Château d'Attre|15|50
    Pairi Daiza|10|50
    Domaine de Cambron|15|50
  `, [], 50, {
    land: "België",
    provincie: "Henegouwen",
    continent: "EU"
  });

  /* ==========================================================
     122. BELGISCHE NATUURGEBIEDEN NAMEN
  ========================================================== */

  registreerObjecten("natuurgebied", `
    Parc national de l'Entre-Sambre-et-Meuse|10|36,50
    Parc naturel Viroin-Hermeton|10|36,50
    Parc naturel de la Haute-Meuse|15|36,50
    Parc naturel des Sources|15|36,50
    Parc naturel des deux Ourthes|15|36,50
    Parc naturel de la Vallée de l'Attert|15|36,50
    Parc naturel de la Vallée de la Semois|10|36,50
    Vallée de la Meuse=Maasvallei|10|36,50
    Haute Meuse=Bovenmaas|15|36,50
    Vallée de la Lesse|10|36,50
    Vallée de la Molignée|10|36,50
    Vallée du Bocq|15|36,50
    Vallée du Burnot|15|36,50
    Vallée du Samson|15|36,50
    Vallée de la Sambre|10|36,50
    Vallée du Viroin|10|36,50
    Vallée de l'Hermeton|15|36,50
    Vallée de la Houille|15|36,50
    Vallée de la Semois|10|36,50
    Vallée de l'Eau Noire|15|36,50
    Vallée de l'Eau Blanche|15|36,50
    Réserve naturelle de Furfooz=Furfooz|10|36,50
    Parc de Furfooz|10|36,50
    Réserve naturelle de Devant-Bouvignes|15|36,50
    Réserve naturelle de Champalle|15|36,50
    Rochers de Champalle|15|36,50
    Rochers de Marche-les-Dames|10|36,50
    Rochers de Freyr|10|36,50
    Rochers de Waulsort|15|36,50
    Rochers de Chaleux=Aiguilles de Chaleux|10|36,50
    Rocher Bayard|10|50
    Rochers de Poilvache|15|36,50
    Poilvache réserve naturelle|15|36,50
    Rochers de Néviau=Rochers de Neviaux|15|36,50
    Rochers de Dave|15|36,50
    Rocher de la Marlière|20|36,50
    Rochers du Bieley|20|36,50
    Fonds de Leffe|15|36,50
    Fondry des Chiens|10|36,50
    Tienne Breumont|15|36,50
    Tienne aux Pauquis|15|36,50
    Tienne de la Roche|20|36,50
    Montagne de la Carrière|15|36,50
    Roche à Lomme|10|36,50
    Montagne aux Buis|15|36,50
    Abannets=Les Abannets|15|36,50
    Pelouses calcaires de Nismes|15|36,50
    Pelouses calcaires de Dourbes|15|36,50
    Réserve naturelle de Sosoye|15|36,50
    Montagne de Sosoye|15|36,50
    Bois de la Vecquée=Bois de la Vecquee|15|36,50
    Bois de la Marlagne|15|36,50
    Bois de Dave|15|36,50
    Bois de la Citadelle Namur|15|36,50
    Bois de la Basse-Marlagne|20|36,50
    Bois de Wépion=Bois de Wepion|20|36,50
    Bois de Profondeville|15|36,50
    Bois de Burnot|20|36,50
    Bois de la Hulle|15|36,50
    Bois de Villers-sur-Lesse|20|36,50
    Bois de Freyr|15|36,50
    Bois de Chaleux|20|36,50
    Bois de Falmignoul|20|36,50
    Bois de Waulsort|20|36,50
    Bois de Mesnil|20|36,50
    Bois de Falmagne|20|36,50
    Bois de Heer|20|36,50
    Bois de l'Agimont|20|36,50
    Bois de Hastière|20|36,50
    Bois de l'Arche|20|36,50
    Bois de Custinne|20|36,50
    Bois de Ciergnon|15|36,50
    Domaine royal de Ciergnon|15|50
    Bois de Focant|20|36,50
    Bois de Beauraing|20|36,50
    Bois de Javingue|20|36,50
    Bois de Vonêche|20|36,50
    Bois de Winenne|20|36,50
    Bois de Gedinne|15|36,50
    Croix-Scaille|10|36,50
    Fange de l'Abîme=Fange de l'Abime|15|36,50
    Plateau de la Croix-Scaille|15|36,50
    Tour du Millénaire=Tour du Millenaire|10|50
    Bois de Rienne|20|36,50
    Bois de Willerzie|20|36,50
    Bois de Vencimont|20|36,50
    Bois de Patignies|20|36,50
    Bois de Bourseigne|20|36,50
    Bois de la Virée|20|36,50
    Bois de Bièvre|20|36,50
    Bois de Graide|20|36,50
    Bois de Cornimont|20|36,50
    Bois de Gros-Fays|20|36,50
    Bois de Oizy|20|36,50
    Bois de Alle-sur-Semois|15|36,50
    Bois de Chairière|20|36,50
    Bois de Vresse|15|36,50
    Bois de Laforêt|20|36,50
    Bois de Membre|20|36,50
    Bois de Bohan|15|36,50
    Bois de Sugny|20|36,50
    Bois de Nafraiture|20|36,50
    Bois de Orchimont|20|36,50
    Réserve naturelle de Bohan-Membre|15|36,50
    Table des Fées Bohan|20|50
    Roche à Saloru|20|36,50
    Roche de la Dame|20|36,50
    Roche à l'Ermite|20|36,50
    Domaine des Grottes de Han=Wildpark Han|10|36,50
    Parc animalier de Han-sur-Lesse|10|50
    Réserve naturelle de Belvaux|15|36,50
    Gouffre de Belvaux|15|50
    Bois de Han|15|36,50
    Bois de Wavreille|20|36,50
    Bois de Lavaux-Sainte-Anne|20|36,50
    Bois de Lessive|20|36,50
    Bois de Ave-et-Auffe|20|36,50
    Bois de Rochefort|15|36,50
    Bois de Jemelle|20|36,50
    Bois de Havrenne|20|36,50
    Bois de Chevetogne|15|36,50
    Domaine provincial de Chevetogne|10|36,50
    Parc de Chevetogne|10|50
    Domaine de Bérinzenne|15|36,50
    Lacs de l'Eau d'Heure|10|36,50
    Étangs de Roly=Etangs de Roly|15|36,50
    Étang de Bambois=Meer van Bambois|10|36,50
    Lac de Bambois|10|36,50
    Réserve naturelle de la Basse-Marlagne|20|36,50
    Bois de Floreffe|15|36,50
    Bois de Floriffoux|20|36,50
    Bois de Soye|20|36,50
    Bois de Spy|15|36,50
    Bois de Mazy|20|36,50
    Bois de Corroy-le-Château|20|36,50
    Bois de Gembloux|15|36,50
    Bois de Grand-Leez|20|36,50
    Bois de Fernelmont|20|36,50
    Bois de Franc-Waret|20|36,50
    Bois de Hingeon|20|36,50
    Bois de Namêche|20|36,50
    Bois de Sclayn|20|36,50
    Bois de Andenne|15|36,50
    Bois de Seilles|20|36,50
    Réserve naturelle de Sclaigneaux|15|36,50
    Réserve naturelle de la Carrière de Bossimé|20|36,50
    Bois de Bossimé|20|36,50
    Bois de Loyers|20|36,50
    Bois de Samson|20|36,50
    Bois de Gesves|15|36,50
    Bois de Ohey|20|36,50
    Bois de Haltinne|20|36,50
    Bois de Assesse|20|36,50
    Bois de Courrière|20|36,50
    Bois de Crupet|20|36,50
    Bois de Spontin|20|36,50
    Bois de Durnal|20|36,50
    Bois de Yvoir|20|36,50
    Bois de Mont Yvoir|20|36,50
    Bois de Godinne|20|36,50
    Bois de Bioul|20|36,50
    Bois de Maredsous|15|36,50
    Abbaye de Maredsous=Abdij van Maredsous|10|50
    Bois de Denée|20|36,50
    Bois de Sosoye|20|36,50
    Bois de Anhée|20|36,50
    Bois de Falaën|20|36,50
    Bois de Onhaye|20|36,50
    Bois de Mettet|20|36,50
    Bois de Biesme|20|36,50
    Bois de Furnaux|20|36,50
    Bois de Saint-Gérard|20|36,50
    Bois de Florennes|15|36,50
    Bois de Morialmé|20|36,50
    Bois de Flavion|20|36,50
    Bois de Corenne|20|36,50
    Bois de Rosée|20|36,50
    Bois de Philippeville|15|36,50
    Bois de Roly|15|36,50
    Bois de Romedenne|20|36,50
    Bois de Sart-en-Fagne|20|36,50
    Bois de Matagne|20|36,50
    Bois de Doische|20|36,50
    Bois de Vierves|20|36,50
    Bois de Treignes|20|36,50
    Bois de Olloy|20|36,50
    Bois de Oignies|20|36,50
    Bois de Nismes|15|36,50
    Bois de Dourbes|20|36,50
    Bois de Petigny|20|36,50
    Bois de Couvin|15|36,50
    Bois de Pesche|20|36,50
    Bois de Brûly-de-Pesche|20|36,50
    Bois de Cul-des-Sarts|20|36,50
    Bois de Gué-d'Hossus|20|36,50
    Forêt de l'Ardenne namuroise|15|36,50
    Parc Louise-Marie Namur|10|50
    Parc Astrid Namur|15|50
    Parc de la Plante|10|50
    Parc de la Citadelle Namur|10|50
    Parc Attractif Reine Fabiola|10|50
    Jardin des Senteurs Namur|15|50
    Île de Dave=Ile de Dave|15|36,50
    Île d'Yvoir=Ile d'Yvoir|15|36,50
    Île de Houx=Ile de Houx|20|36,50
    Île de Godinne=Ile de Godinne|20|36,50
    Île de Waulsort=Ile de Waulsort|20|36,50
    Jardins d'Annevoie=Tuinen van Annevoie|10|50
    Château de Freyr parc=Kasteelpark Freyr|10|50
    Château de Vêves=Kasteel van Veves|10|50
    Château de Lavaux-Sainte-Anne|10|50
  `, [], 50, {
    land: "België",
    provincie: "Namen",
    continent: "EU"
  });

  /* ==========================================================
     123. BELGISCHE NATUURGEBIEDEN LUIK
  ========================================================== */

  registreerObjecten("natuurgebied", `
    Hoge Venen=Hautes Fagnes=Hohes Venn|10|36,50
    Natuurpark Hoge Venen-Eifel=Parc naturel Hautes Fagnes-Eifel|10|36,50
    Signal de Botrange=Botrange|10|36,50
    Baraque Michel|10|36,50
    Mont Rigi|10|36,50
    Fagne Wallonne=Waalse Veen|15|36,50
    Fagne de la Poleur=Poleurveen|15|36,50
    Fagne de la Polleur|15|36,50
    Fagne de Setay|20|36,50
    Fagne de Clefaye|20|36,50
    Fagne de Sourbrodt|15|36,50
    Fagne de la Brackvenn=Brackvenn|15|36,50
    Fagne du Steinley=Steinley|15|36,50
    Allgemeines Venn|15|36,50
    Kutenhart|15|36,50
    Fagne du Grand Bongard|20|36,50
    Grand Bongard|20|36,50
    Fagne du Petit Bongard|20|36,50
    Fagne du Petit Rour|20|36,50
    Fagne de Cléfaye=Fagne de Clefaye|20|36,50
    Fagne de Troupa|20|36,50
    Fagne du Fraineu|20|36,50
    Fagne de Malchamps|10|36,50
    Fagne de Spa|15|36,50
    Fagne de Stoumont|20|36,50
    Fagne de Berinzenne|15|36,50
    Domaine de Bérinzenne=Berinzenne|10|36,50
    Fagne de Bronromme|20|36,50
    Fagne de Pansire|20|36,50
    Fagne des Deux-Séries|20|36,50
    Deux-Séries=Deux-Series|20|36,50
    Fagne de la Helle|20|36,50
    Vallée de la Helle|15|36,50
    Vallée de la Soor|15|36,50
    Vallée de la Gileppe|15|36,50
    Vallée de la Hoëgne=Vallei van de Hoegne|10|36,50
    Vallée de la Statte|15|36,50
    Vallée du Wayai|15|36,50
    Vallée du Ninglinspo=Ninglinspo|10|36,50
    Vallée de la Chefna|10|36,50
    Vallée de l'Amblève|10|36,50
    Vallée de la Lienne|15|36,50
    Vallée de la Salm|15|36,50
    Vallée de l'Ourthe|10|36,50
    Vallée de la Vesdre|10|36,50
    Vallée de la Warche|10|36,50
    Vallée du Bayehon|10|36,50
    Vallée du Trôs Marets=Vallee du Tros Marets|10|36,50
    Vallée du Roannay|15|36,50
    Vallée de l'Eau Rouge|15|36,50
    Vallée du Geer|15|36,50
    Vallée de la Berwinne|15|36,50
    Vallée de la Gueule=Geuldal|15|36,50
    Vallée du Hoyoux|15|36,50
    Vallée du Néblon|15|36,50
    Vallée de la Lembrée|15|36,50
    Fonds de Quareux=Fonds de Quarreux|10|36,50
    Chefna natuurgebied|15|36,50
    Roche aux Faucons|10|36,50
    Roche à Frêne|15|36,50
    Roche aux Corbeaux|20|36,50
    Roche de la Falize|15|36,50
    Rocher de Falize|15|36,50
    Rocher de la Vierge|20|36,50
    Rochers de Sy|10|36,50
    Rochers de Comblain|10|36,50
    Rochers du Vignoble|15|36,50
    Rochers de Comblain-au-Pont|15|36,50
    Réserve naturelle de la Heid des Gattes=Heid des Gattes|10|36,50
    Heid des Gattes natuurgebied|10|36,50
    Thier des Forges|15|36,50
    Thier de Lanaye|15|36,50
    Thier des Vignes|20|36,50
    Montagne Saint-Pierre=Sint-Pietersberg|10|36,50
    Plateau de Caestert|15|36,50
    Réserve naturelle de la Montagne Saint-Pierre|10|36,50
    Réserve naturelle de la Julienne|15|36,50
    Étangs de la Julienne=Etangs de la Julienne|15|36,50
    Hauts de Froidmont|20|36,50
    Bois de la Vecquée|15|36,50
    Bois de Seraing|15|36,50
    Bois de la Marchandise|20|36,50
    Bois de l'Abbaye|20|36,50
    Bois de Saint-Laurent|20|36,50
    Bois de Colonster|15|36,50
    Sart-Tilman|10|36,50
    Domaine du Sart-Tilman|10|36,50
    Bois Saint-Jean|15|36,50
    Bois de Kinkempois|20|36,50
    Bois de Cointe|20|36,50
    Bois de la Chartreuse|10|36,50
    Parc de la Chartreuse|10|36,50
    Coteaux de la Citadelle|10|36,50
    Bois des Carmélites|15|36,50
    Parc de la Boverie|10|50
    Parc d'Avroy|10|50
    Jardin Botanique de Liège|10|50
    Parc de Cointe|15|50
    Parc de la Citadelle Liège|10|50
    Parc de la Burdinale|15|36,50
    Parc naturel Burdinale-Mehaigne|10|36,50
    Vallée de la Burdinale|15|36,50
    Vallée de la Mehaigne|15|36,50
    Réserve naturelle de la Méhaigne|15|36,50
    Bois de Moha|15|36,50
    Bois de Wanze|20|36,50
    Bois de Ben-Ahin|20|36,50
    Bois de Solières|15|36,50
    Bois de la Neuville-sous-Huy|20|36,50
    Bois de Tihange|20|36,50
    Bois de Chaumont|20|36,50
    Domaine de Modave|10|36,50
    Vallon de Solières|15|36,50
    Trou Manto|15|36,50
    Bois de Modave|15|36,50
    Réserve naturelle de Modave|15|36,50
    Bois de Marchin|15|36,50
    Bois de Clavier|20|36,50
    Bois de Terwagne|20|36,50
    Bois de Tinlot|20|36,50
    Bois de Nandrin|20|36,50
    Bois d'Ouffet|20|36,50
    Bois d'Anthisnes|20|36,50
    Bois de Hamoir|15|36,50
    Bois de Ferrières|15|36,50
    Bois de Xhoris|20|36,50
    Bois de Grimbiémont|20|36,50
    Bois de Filot|20|36,50
    Bois de Comblain|15|36,50
    Bois d'Esneux|15|36,50
    Bois de Beaumont Esneux|20|36,50
    Bois de Famelette|20|36,50
    Bois d'Anthisnes|20|36,50
    Bois de Plainevaux|20|36,50
    Bois de la Rochette|20|36,50
    Bois d'Angleur|15|36,50
    Bois de Chaudfontaine|15|36,50
    Bois de Beaufays|15|36,50
    Bois d'Embourg|20|36,50
    Bois de Ninane|20|36,50
    Bois de Mehagne|20|36,50
    Bois de Trooz|20|36,50
    Bois de Fraipont|20|36,50
    Bois de Nessonvaux|20|36,50
    Bois de Olne|20|36,50
    Bois de Soiron|20|36,50
    Bois de Cornesse|20|36,50
    Bois de Pepinster|15|36,50
    Bois de Theux|15|36,50
    Bois de Franchimont|15|36,50
    Château de Franchimont|10|50
    Bois de Staneux|15|36,50
    Bois de Spa|10|36,50
    Bois de la Géronstère=Bois de la Geronstere|15|36,50
    Bois de la Sauvenière|15|36,50
    Bois de Barisart|15|36,50
    Bois de Mambaye|15|36,50
    Bois du Tonnelet|15|36,50
    Bois de Rohaimont|20|36,50
    Bois de Hodbomont|20|36,50
    Bois de Vert Buisson|20|36,50
    Parc de Sept Heures|10|50
    Lac de Warfaaz|10|36,50
    Lac de la Gileppe|10|36,50
    Lac d'Eupen|10|36,50
    Lac de Robertville|10|36,50
    Lac de Bütgenbach=Meer van Butgenbach|10|36,50
    Lac de Coo|10|36,50
    Cascade de Coo=Watervallen van Coo|10|50
    Cascade du Bayehon|10|50
    Cascade de la Chaudière|15|50
    Cascade du Reinhardstein|15|50
    Bois de Reinhardstein|15|36,50
    Château de Reinhardstein|10|50
    Bois de Robertville|15|36,50
    Bois de Ovifat|15|36,50
    Bois de Sourbrodt|15|36,50
    Bois de Botrange|15|36,50
    Bois de Hockai|15|36,50
    Bois de Francorchamps|15|36,50
    Bois de Stavelot|15|36,50
    Bois de Malmedy|15|36,50
    Bois de Xhoffraix|15|36,50
    Bois de Longfaye|15|36,50
    Bois de Bévercé|15|36,50
    Bois de Ligneuville|20|36,50
    Bois de Baugnez|20|36,50
    Bois de Waimes|15|36,50
    Bois de Faymonville|20|36,50
    Bois de Bütgenbach|15|36,50
    Bois de Elsenborn|15|36,50
    Bois de Büllingen|15|36,50
    Bois de Rocherath|15|36,50
    Bois de Krinkelt|20|36,50
    Bois de Manderfeld|15|36,50
    Bois de Schönberg|15|36,50
    Bois de Saint-Vith|15|36,50
    Bois de Recht|15|36,50
    Bois de Amel|15|36,50
    Bois de Montenau|20|36,50
    Bois de Reuland|15|36,50
    Bois de Ouren|15|36,50
    Vallée de l'Our=Ourdal|10|36,50
    Europadenkmal Ouren|15|50
    Hertogenwald=Hertogenwoud|10|36,50
    Hertogenwald oriental|15|36,50
    Hertogenwald occidental|15|36,50
    Osthertogenwald|15|36,50
    Westhertogenwald|15|36,50
    Bois de Eupen|15|36,50
    Bois de Raeren|15|36,50
    Bois de Hauset|20|36,50
    Bois de Eynatten|20|36,50
    Bois de Lontzen|20|36,50
    Bois de Moresnet|15|36,50
    Bois de Gemmenich|15|36,50
    Preuswald|15|36,50
    Dreiländerwald=Drielandenbos|15|36,50
    Aachener Wald grensgebied|15|36,50
    Hohnbachtal|15|36,50
    Hohnbach natuurgebied|15|36,50
    Schimperbos|15|36,50
    Bois de Plombières|15|36,50
    Site minier de Plombières|10|36,50
    Gueulvallei|15|36,50
    Bois de Beusdael|15|36,50
    Bois de Sippenaeken|20|36,50
    Bois de Hombourg|20|36,50
    Bois de Aubel|20|36,50
    Bois de Val-Dieu|15|36,50
    Abbaye du Val-Dieu=Abdij van Val-Dieu|10|50
    Bois de Clermont|20|36,50
    Bois de Herve|15|36,50
    Pays de Herve=Land van Herve|10|36,50
    Bois de Blegny|20|36,50
    Blegny-Mine|10|50
    Bois de Barchon|20|36,50
    Bois de Dalhem|20|36,50
    Bois de Warsage|20|36,50
    Bois de Berneau|20|36,50
    Bois de Visé|15|36,50
    Bois de Lanaye|20|36,50
    Réserve naturelle de Lanaye|15|36,50
    Île de Franche Garenne|20|36,50
    Île Robinson Visé|15|50
    Bois de Bassenge|20|36,50
    Bois d'Eben-Emael|15|36,50
    Vallée du Geer Bassenge|15|36,50
    Fort Eben-Emael|10|50
  `, [], 50, {
    land: "België",
    provincie: "Luik",
    continent: "EU"
  });

  /* ==========================================================
     124. BELGISCHE NATUURGEBIEDEN LUXEMBURG
  ========================================================== */

  registreerObjecten("natuurgebied", `
    Ardennen=Ardennes|10|36,50
    Parc naturel des Deux Ourthes|10|36,50
    Parc naturel de la Haute-Sûre Forêt d'Anlier|10|36,50
    Parc naturel de la Vallée de l'Attert|10|36,50
    Parc national de la Vallée de la Semois|10|36,50
    Parc naturel de la Gaume|10|36,50
    Vallée de la Semois=Semoisvallei|10|36,50
    Vallée de l'Ourthe=Ourthevallei|10|36,50
    Vallée de l'Aisne|15|36,50
    Vallée de la Lhomme|15|36,50
    Vallée de la Lesse|10|36,50
    Vallée de la Salm|15|36,50
    Vallée de l'Attert|15|36,50
    Vallée de la Vierre|15|36,50
    Vallée du Ton|15|36,50
    Vallée de la Sûre|15|36,50
    Vallée de l'Ourthe occidentale|15|36,50
    Vallée de l'Ourthe orientale|15|36,50
    Forêt d'Anlier=Woud van Anlier|10|36,50
    Forêt de Saint-Hubert=Woud van Saint-Hubert|10|36,50
    Forêt de Freyr Saint-Hubert|15|36,50
    Forêt de Chiny|10|36,50
    Forêt de Bouillon|10|36,50
    Forêt de Herbeumont|15|36,50
    Forêt de Bertrix|15|36,50
    Forêt de Daverdisse|15|36,50
    Forêt de Rulles|15|36,50
    Forêt de la Gaume|10|36,50
    Forêt de Virton|15|36,50
    Forêt de Rouvroy|15|36,50
    Forêt de Neufchâteau|15|36,50
    Forêt de Libramont|15|36,50
    Forêt de Libin|15|36,50
    Forêt de Tenneville|15|36,50
    Forêt de Nassogne|15|36,50
    Forêt de la Grande Vecquée|15|36,50
    Forêt de Champlon|15|36,50
    Forêt de La Roche-en-Ardenne|10|36,50
    Forêt de Houffalize|15|36,50
    Forêt de Bastogne|15|36,50
    Forêt de Gouvy|15|36,50
    Forêt de Vielsalm|10|36,50
    Forêt de Manhay|15|36,50
    Forêt de Durbuy|15|36,50
    Forêt de Marche-en-Famenne|15|36,50
    Forêt de Wéris|15|36,50
    Forêt de Rendeux|15|36,50
    Forêt de Érezée|15|36,50
    Forêt de Hotton|15|36,50
    Forêt de Mirwart|10|36,50
    Domaine provincial de Mirwart|10|36,50
    Domaine de Mirwart|10|36,50
    Étangs de Mirwart|15|36,50
    Domaine du Fourneau Saint-Michel|10|50
    Fourneau Saint-Michel|10|50
    Bois de la Diglette|20|36,50
    Bois de la converserie|15|36,50
    Bois de Mochamps|15|36,50
    Mochamps natuurgebied|15|36,50
    Fagne de Mochamps|15|36,50
    Fagne de la Doneuse|20|36,50
    Fagne de la Goutte|20|36,50
    Fagne de Saint-Hubert|15|36,50
    Fagne de Freyr|20|36,50
    Fagne de Robièfa=Fagne de Robiefa|20|36,50
    Fagne de Bihain|15|36,50
    Fagne de la Gée|20|36,50
    Fagne de la Pisserotte|20|36,50
    Plateau des Tailles|10|36,50
    Baraque de Fraiture|10|36,50
    Fagne de Fraiture|15|36,50
    Les Tailles natuurgebied|15|36,50
    Petites-Tailles natuurgebied|15|36,50
    Grand Passage|20|36,50
    Fange aux Mochettes|20|36,50
    Fange de Pisserotte|20|36,50
    Fange de Sacrawé=Fange de Sacrawe|20|36,50
    Fange de Bihain|15|36,50
    Fange de la Doneuse|20|36,50
    Fange de Nazieufa|20|36,50
    Fange de la Crépale|20|36,50
    Fagne du Plateau des Tailles|15|36,50
    Réserve naturelle de la Fange de l'Abîme|20|36,50
    Réserve naturelle de la Fagne de Malempré|20|36,50
    Lac de Nisramont=Meer van Nisramont|10|36,50
    Barrage de Nisramont|10|50
    Lac des Doyards=Meer van Vielsalm|10|36,50
    Lac de Chérapont=Meer van Cherapont|15|36,50
    Lac de Neufchâteau=Meer van Neufchateau|10|36,50
    Lac de Rabais|10|36,50
    Lac de Conchibois|15|36,50
    Étangs de la vallée de Rabais|15|36,50
    Étangs de Bologne|20|36,50
    Étangs de l'Illé=Etangs de l'Ille|20|36,50
    Marais de Vance|15|36,50
    Marais de Sampont|15|36,50
    Marais de Heinsch|15|36,50
    Marais de la Haute-Semois|15|36,50
    Marais de Chantemelle|20|36,50
    Marais de Fouches|20|36,50
    Réserve naturelle de la vallée de la Haute-Semois|15|36,50
    Réserve naturelle de la vallée de la Vierre|15|36,50
    Réserve naturelle de Torgny|10|36,50
    Raymond Mayné=Reserve Raymond Mayne|15|36,50
    Réserve naturelle Raymond Mayné|15|36,50
    Côte de Torgny|15|36,50
    Cuesta de la Gaume|15|36,50
    Cuesta bajocienne|20|36,50
    Côte du Sinémurien|20|36,50
    Côte de Florenville|15|36,50
    Rochers de Torgny|15|36,50
    Trou des Fées=Trou des Fees|10|36,50
    Vallon du Rabais|15|36,50
    Bois de Robelmont|20|36,50
    Bois de Gérouville|20|36,50
    Bois de Meix-devant-Virton|20|36,50
    Bois de Villers-la-Loue|20|36,50
    Bois de Saint-Mard|20|36,50
    Bois d'Ethe|20|36,50
    Bois de Bleid|20|36,50
    Bois de Musson|20|36,50
    Bois de Halanzy|20|36,50
    Bois de Aubange|20|36,50
    Bois de Messancy|20|36,50
    Bois de Sélange|20|36,50
    Bois de Arlon|15|36,50
    Bois du Beynert|15|36,50
    Bois de Clairefontaine|15|36,50
    Bois de Guirsch|20|36,50
    Bois de Attert|15|36,50
    Bois de Nothomb|20|36,50
    Bois de Martelange|20|36,50
    Bois de Habay|15|36,50
    Bois de Rulles|20|36,50
    Bois de Anlier|15|36,50
    Bois de Étalle|15|36,50
    Bois de Buzenol|20|36,50
    Bois de Chantemelle|20|36,50
    Bois de Tintigny|20|36,50
    Bois de Rossignol|15|36,50
    Bois de Saint-Vincent|20|36,50
    Bois de Chiny|15|36,50
    Bois de Izel|20|36,50
    Bois de Jamoigne|20|36,50
    Bois de Suxy|20|36,50
    Bois de Orval|15|36,50
    Abbaye d'Orval=Abdij van Orval|10|50
    Bois de Villers-devant-Orval|20|36,50
    Bois de Sainte-Cécile|20|36,50
    Bois de Fontenoille|20|36,50
    Bois de Muno|20|36,50
    Bois de Chassepierre|15|36,50
    Rochers de Chassepierre|15|36,50
    Roche de Pinco|20|36,50
    Roche du Chat|20|36,50
    Roche du Corbeau|20|36,50
    Roche du Saut des Sorcières|20|36,50
    Tombeau du Géant=Tombeau du Geant|10|36,50
    Point de vue de Botassart|10|50
    Point de vue de Rochehaut|10|50
    Frahan meander|10|36,50
    Point de vue de Frahan|10|50
    Boucle de la Semois|10|36,50
    Crêtes de Frahan=Cretes de Frahan|10|36,50
    Rochers de Frahan|15|36,50
    Rochers de Rochehaut|15|36,50
    Rochers des Gattes|20|36,50
    Roche à l'Appel=Roche a l'Appel|10|36,50
    Réserve naturelle de la Roche à l'Appel|10|36,50
    Rocher de la Cloche|20|36,50
    Rocher de la Marette|20|36,50
    Roche des Fées|20|36,50
    Roche du Pendu|20|36,50
    Rochers du Hat|20|36,50
    Le Hat|20|36,50
    Roche du Chat Herbeumont|20|36,50
    Bois de Poupehan|15|36,50
    Bois de Corbion|15|36,50
    Bois de Bouillon|15|36,50
    Bois de Sensenruth|20|36,50
    Bois de Ucimont|20|36,50
    Bois de Mogimont|20|36,50
    Bois de Rochehaut|15|36,50
    Bois de Frahan|15|36,50
    Bois de Dohan|20|36,50
    Bois de Les Hayons|20|36,50
    Bois de Cugnon|20|36,50
    Bois de Mortehan|20|36,50
    Bois de Auby-sur-Semois|20|36,50
    Bois de Herbeumont|15|36,50
    Bois de Paliseul|15|36,50
    Bois de Carlsbourg|20|36,50
    Bois de Maissin|20|36,50
    Bois de Our|20|36,50
    Bois de Fays-les-Veneurs|20|36,50
    Bois de Opont|20|36,50
    Bois de Nollevaux|20|36,50
    Bois de Redu|15|36,50
    Bois de Transinne|20|36,50
    Bois de Libin|15|36,50
    Bois de Villance|20|36,50
    Bois de Smuid|20|36,50
    Bois de Anloy|20|36,50
    Bois de Lesse|20|36,50
    Bois de Daverdisse|15|36,50
    Bois de Gembes|20|36,50
    Bois de Haut-Fays|20|36,50
    Bois de Porcheresse|20|36,50
    Bois de Wellin|15|36,50
    Bois de Chanly|20|36,50
    Bois de Sohier|20|36,50
    Bois de Tellin|15|36,50
    Bois de Resteigne|15|36,50
    Bois de Bure|20|36,50
    Bois de Grupont|20|36,50
    Bois de Mirwart|10|36,50
    Bois de Awenne|20|36,50
    Bois de Arville|20|36,50
    Bois de Hatrival|20|36,50
    Bois de Saint-Hubert|10|36,50
    Bois de Vesqueville|20|36,50
    Bois de Bras|20|36,50
    Bois de Freux|20|36,50
    Bois de Libramont|15|36,50
    Bois de Sainte-Marie-Chevigny|20|36,50
    Bois de Recogne|20|36,50
    Bois de Remagne|20|36,50
    Bois de Rondu|20|36,50
    Bois de Neufchâteau|15|36,50
    Bois de Grapfontaine|20|36,50
    Bois de Grandvoir|20|36,50
    Bois de Petitvoir|20|36,50
    Bois de Mellier|20|36,50
    Bois de Léglise|15|36,50
    Bois de Witry|20|36,50
    Bois de Fauvillers|15|36,50
    Bois de Bodange|20|36,50
    Bois de Tintange|20|36,50
    Bois de Vaux-sur-Sûre|15|36,50
    Bois de Sibret|20|36,50
    Bois de Morhet|20|36,50
    Bois de Hompré|20|36,50
    Bois de Bastogne|15|36,50
    Bois de la Paix=Vredesbos Bastogne|10|50
    Bois Jacques|10|50
    Bois de Foy|15|36,50
    Bois de Noville|20|36,50
    Bois de Rachamps|20|36,50
    Bois de Michamps|20|36,50
    Bois de Longvilly|20|36,50
    Bois de Wardin|20|36,50
    Bois de Bertogne|15|36,50
    Bois de Flamierge|20|36,50
    Bois de Roumont|20|36,50
    Bois de Compogne|20|36,50
    Bois de Longchamps|20|36,50
    Bois de Sainte-Ode|15|36,50
    Bois de Amberloup|20|36,50
    Bois de Lavacherie|15|36,50
    Bois de Tillet|20|36,50
    Bois de Tenneville|15|36,50
    Bois de Champlon|15|36,50
    Bois de Laneuville-au-Bois|15|36,50
    Bois de Nassogne|15|36,50
    Bois de Bande|20|36,50
    Bois de Forrières|20|36,50
    Bois de Grune|20|36,50
    Bois de Ambly|20|36,50
    Bois de Masbourg|20|36,50
    Bois de Marche|15|36,50
    Bois de Waha|20|36,50
    Bois de Aye|20|36,50
    Bois de Humain|20|36,50
    Bois de Hargimont|20|36,50
    Bois de Roy|20|36,50
    Bois de Lignières|20|36,50
    Bois de Hotton|15|36,50
    Réserve naturelle du Calvaire|15|36,50
    Rochers de Renissart|15|36,50
    Bois de Hampteau|20|36,50
    Bois de Fronville|20|36,50
    Bois de Ny|20|36,50
    Bois de Rendeux|15|36,50
    Arboretum Robert Lenoir|10|50
    Bois de Marcourt|15|36,50
    Bois de Marcouray|20|36,50
    Bois de Érezée|15|36,50
    Bois de Amonines|20|36,50
    Bois de Soy|20|36,50
    Bois de Fisenne|20|36,50
    Bois de Mormont|20|36,50
    Bois de Durbuy|15|36,50
    Bois de Barvaux|15|36,50
    Bois de Bomal|15|36,50
    Bois de Wéris|15|36,50
    Bois de Heyd|20|36,50
    Bois de Izier|20|36,50
    Bois de Tohogne|20|36,50
    Bois de Borlon|20|36,50
    Bois de Grandhan|20|36,50
    Bois de Septon|20|36,50
    Bois de Manhay|15|36,50
    Bois de Grandmenil|20|36,50
    Bois de Dochamps|20|36,50
    Parc Chlorophylle|10|50
    Bois de Harre|20|36,50
    Bois de Oster|20|36,50
    Bois de Odeigne|20|36,50
    Bois de Malempré|20|36,50
    Bois de La Roche-en-Ardenne|10|36,50
    Parc à Gibier de La Roche|10|50
    Bois de Ortho|20|36,50
    Bois de Samrée|20|36,50
    Bois de Hives|20|36,50
    Bois de Beausaint|20|36,50
    Bois de Maboge|15|36,50
    Bois de Nisramont|15|36,50
    Le Hérou=Le Herou|10|36,50
    Rocher du Hérou|10|36,50
    Bois du Hérou|15|36,50
    Roche de Nadrin|15|36,50
    Bois de Nadrin|15|36,50
    Bois de Ollomont|20|36,50
    Bois de Wibrin|20|36,50
    Bois de Achouffe|15|36,50
    Bois de Houffalize|15|36,50
    Bois de Engreux|15|36,50
    Bois de Tavigny|20|36,50
    Bois de Buret|20|36,50
    Bois de Sommerain|20|36,50
    Bois de Gouvy|15|36,50
    Bois de Limerlé|20|36,50
    Bois de Steinbach|20|36,50
    Bois de Cherain|20|36,50
    Bois de Montleban|20|36,50
    Bois de Bovigny|20|36,50
    Bois de Courtil|20|36,50
    Bois de Beho|20|36,50
    Bois de Vielsalm|10|36,50
    Bois de Bihain|15|36,50
    Bois de Hébronval|20|36,50
    Bois de Regné|20|36,50
    Bois de Grand-Halleux|20|36,50
    Bois de Petit-Thier|20|36,50
    Bois de Commanster|20|36,50
    Bois de Salmchâteau|15|36,50
    Bois de la Comté|15|36,50
    Bois de Saint-Jacques|15|36,50
    Réserve naturelle du Thier des Carrières|15|36,50
    Thier des Carrières|15|36,50
    Domaine du Château de Deulin|15|50
    Château de Bouillon|10|50
    Château de La Roche-en-Ardenne|10|50
    Château de Herbeumont|10|50
    Château de Durbuy|10|50
    Parc des Topiaires Durbuy|10|50
    Le Labyrinthe de Barvaux|10|50
  `, [], 50, {
    land: "België",
    provincie: "Luxemburg",
    continent: "EU"
  });

  /* ==========================================================
     125. BRUSSELSE NATUURGEBIEDEN EN PARKEN
  ========================================================== */

  registreerObjecten("natuurgebied", `
    Zoniënwoud=Zonienwoud=Forêt de Soignes|10|36,50
    Ter Kamerenbos=Bois de la Cambre|10|36,50
    Terkamerenbos|15|36,50
    Rood Klooster=Rouge-Cloître|10|36,50
    Laarbeekbos=Bois du Laerbeek|15|36,50
    Poelbos=Bois du Poelbos|15|36,50
    Dielegembos=Bois de Dieleghem|15|36,50
    Scheutbos=Scheutbosch|15|36,50
    Verrewinkelbos|15|36,50
    Kauwberg=De Kauwberg|15|36,50
    Kinsendael=Kinsendael-Kriekenput|15|36,50
    Kriekenput|20|36,50
    Engelandplateau|20|36,50
    Sauvagèrepark=Parc de la Sauvagère|15|50
    Woluwepark=Parc de Woluwe|10|50
    Mellaertsvijvers=Etangs Mellaerts|15|36,50
    Val Duchesse=Hertoginnedal|10|50
    Senypark=Parc Seny|15|50
    Ten Reukenpark=Parc Ten Reuken|15|50
    Bergojepark=Parc du Bergoje|20|50
    Maloupark=Parc Malou|15|50
    Roodebeekpark=Parc de Roodebeek|15|50
    Bronnenpark=Parc des Sources|15|50
    Georges Henripark=Parc Georges Henri|15|50
    Josaphatpark=Parc Josaphat|10|50
    Terdeltpark|20|50
    Albertpark Ganshoren|20|50
    Koning Boudewijnpark=Parc Roi Baudouin|10|36,50
    Moeras van Ganshoren=Marais de Ganshoren|15|36,50
    Moeras van Jette=Marais de Jette|15|36,50
    Neerpede|15|36,50
    Vogelzangbeek|15|36,50
    Vogelzangbeekvallei|15|36,50
    Pedepark=Parc de la Pede|15|50
    Astridpark=Parc Astrid|10|50
    Vijverspark Anderlecht|15|50
    Bospark Anderlecht|15|50
    Dudenpark=Parc Duden|10|50
    Park van Vorst=Parc de Forest|10|50
    Jupiterpark=Parc Jupiter|15|50
    Pierre Pauluspark=Parc Pierre Paulus|15|50
    Wolvendaelpark=Parc de Wolvendael|10|50
    Brugmannpark=Parc Brugmann|15|50
    Montjoiepark=Parc Montjoie|15|50
    Fond'Roypark=Parc Fond'Roy|15|50
    Tournay-Solvaypark=Parc Tournay-Solvay|10|50
    Vijvers van Bosvoorde=Etangs de Boitsfort|10|36,50
    Jagersveld=Champ des Cailles|20|36,50
    Vijvers van Elsene=Etangs d'Ixelles|10|50
    Abdij Ter Kameren=Abbaye de la Cambre|10|50
    Tenboschpark=Parc Tenbosch|15|50
    Leopoldpark Brussel=Parc Léopold|10|50
    Jubelpark=Parc du Cinquantenaire|10|50
    Warandepark=Parc de Bruxelles|10|50
    Park van Brussel|10|50
    Egmontpark=Parc d'Egmont|10|50
    Kleine Zavel=Petit Sablon|10|50
    Kunstberg=Mont des Arts|10|50
    Botanique=Kruidtuin Brussel|10|50
    Kruidtuin Sint-Joost|10|50
    Ambiorixsquare|15|50
    Maria-Louizasquare|15|50
    Meeûssquare=Meeussquare|15|50
    Maximiliaanpark=Parc Maximilien|15|50
    Gaucheretpark|15|50
    Tour en Taxis Park=Park van Thurn en Taxis|10|50
    L28-park=Parc L28|15|50
    Elisabethpark=Parc Elisabeth|10|50
    Marie-Josépark=Parc Marie-Jose|15|50
    Albertpark Koekelberg|15|50
    Karreveld=Kasteelpark Karreveld|15|50
    Sobieskipark=Parc Sobieski|10|50
    Tuinen van de Bloemist=Jardins du Fleuriste|15|50
    Koloniaal Park=Parc Colonial|15|50
    Park van Laken=Parc de Laeken|10|50
    Koninklijk Domein van Laken|10|50
    Koninklijke Serres van Laken|10|50
    Ossegempark=Parc d'Osseghem|10|50
    Heizelpark|15|50
    Verregatpark|15|50
    Jeugdpark Jette|15|50
    Garcetpark=Parc Garcet|15|50
    Huybrechtspark|20|50
    Bonneviepark=Parc Bonnevie|15|50
    Pierronpark=Parc Pierron|15|50
    Westpark Molenbeek|20|50
    Georges Henri natuurgebied|20|50
    Woluwevallei|10|36,50
    Moeraske=Het Moeraske|10|36,50
    Walckierspark=Parc Walckiers|15|36,50
    Natuurgebied Hof ter Musschen|15|36,50
    Hof ter Musschen|15|36,50
    Gulledelle natuurgebied|20|36,50
  `, [], 50, {
    land: "België",
    provincie: "Brussels Hoofdstedelijk Gewest",
    continent: "EU"
  });

  /* ==========================================================
     126. NEDERLANDSE BERGEN EN HEUVELS

     Natuurlijke hoogten worden afzonderlijk
     geregistreerd van kunstmatige uitkijkheuvels.
  ========================================================== */

  registreerObjecten("heuvel", `
    Vaalserberg|10|50
    Sint Pietersberg=Sint-Pietersberg|10|50
    Cauberg|10|50
    Keutenberg|15|50
    Gulperberg=Gulpenerberg|15|50
    Eyserbosweg|20|50
    Eyserberg|25|50
    Kruisberg Wahlwiller|25|50
    Doodeman|25|50
    Fromberg|20|50
    Sousberg|25|50
    Sibbergrubbe|25|50
    Bemelerberg|20|50
    Loorberg|20|50
    Camerig|20|50
    Schweiberg|25|50
    Hulsberg Limburg|25|50
    Schneeberg|25|50
    Kunderberg|25|50
    Putberg|30|50
    Kollenberg|25|50
    Cannerberg|20|50
    Louwberg|25|50
    Dousberg|25|50
    Heunsberg|25|50
    Schaesberg Valkenburg|25|50
    Goudsberg Valkenburg|25|50
    Schaelsberg|30|50
    Riesenberg|30|50
    Schiepersberg|30|50
    Wolfskop|35|50
    Observant=De Observant|25|50
    Tankenberg|15|50
    Paasberg Oldenzaal|25|50
    Hakenberg|30|50
    Lonnekerberg|20|50
    Kuiperberg Ootmarsum|25|50
    Braamberg|30|50
    Herikerberg|25|50
    Markelose Berg|20|50
    Friezenberg|25|50
    Dingspelerberg|30|50
    Kattenberg Markelo|30|50
    Holterberg|15|50
    Hellendoornse Berg|20|50
    Haarlerberg|25|50
    Grote Koningsbelt|20|50
    Kleine Koningsbelt|25|50
    Noetselerberg|25|50
    Sprengenberg|25|50
    Beuseberg|25|50
    Lemelerberg|15|50
    Archemerberg|20|50
    Besthmenerberg|25|50
    Eelerberg|25|50
    Rheezerbelten|25|50
    Klimberg Hardenberg|30|50
    Havelterberg|20|50
    Bisschopsberg Drenthe|25|50
    Woldberg Steenwijk|20|50
    Bosberg Appelscha|25|50
    Galgenberg Sleen|30|50
    Kymmelsberg|30|50
    Vuurboetsduin|20|50
    Hoge Berg Texel|20|50
    Schoorlse Klimduin=Klimduin Schoorl|15|50
    Catrijper Nok|25|50
    Blinkert Haarlem|25|50
    Brederodeberg|25|50
    Tafelberg Blaricum|25|50
    Sijsjesberg Huizen|30|50
    Aalberg Huizen|35|50
    Trapjesberg Hilversum|35|50
    Zonnestraalheuvel|35|50
    Amerongse Berg|15|50
    Elsterberg|25|50
    Galgenberg Amerongen|25|50
    Vlakke Berg|30|50
    Ruiterberg|25|50
    Doornse Kaap|25|50
    Darthuizerberg|25|50
    Maarnse Berg|25|50
    Hoog Kanje|25|50
    Sterrenberg Soesterberg|25|50
    Stompert=De Stompert|20|50
    Soester Eng|25|50
    Birkhovenheuvel|30|50
    Amersfoortse Berg|20|50
    Grebbeberg|10|50
    Laarsenberg|25|50
    Wageningse Berg|15|50
    Noordberg Heelsum|25|50
    Westerbouwing|25|50
    Zijpenberg|20|50
    Posbank|10|50
    Elsberg|25|50
    Tafelberg Veluwe|25|50
    Galgenberg Veluwe|30|50
    Signaal Imbosch|30|50
    Torenberg|20|50
    Aardmansberg|25|50
    Asselse Berg|25|50
    Bakenberg|25|50
    Koningsberg Veluwe|25|50
    Uchelerberg|25|50
    Woldberg Veluwe|25|50
    Renderklippen|15|50
    Vuursteenberg|25|50
    Dellenheuvel|30|50
    Lemelerberg Overijssel|20|50
    Lochemse Berg|15|50
    Kale Berg Barchem|25|50
    Paaschberg Lochem|25|50
    Needse Berg|15|50
    Hettenheuvel|20|50
    Hulzenberg|25|50
    Galgenberg Montferland|25|50
    Rijsberg Montferland|30|50
    Montferlandheuvel|25|50
    Duivelsberg=Wylerberg|15|50
    Mookerheideheuvel|20|50
    Sint-Jansberg=St Jansberg|15|50
    Wolfsberg Groesbeek|25|50
    Kiekberg|25|50
    Jansberg Mook|25|50
    Mookerschans heuvel|25|50
    Heumense Schans heuvel|25|50
    Bedafse Bergen|20|50
    Herperduin|20|50
    Kanonsberg|25|50
    Vlagheide|25|50
    Gulbergen|20|50
    Witte Bergen Someren|25|50
    Witte Bergen Drenthe|25|50
    Peelse Heide hoogte|30|50
    Brabantse Wal|15|50
    Kraaijenberg|25|50
  `, [], 50, {
    land: "Nederland",
    continent: "EU"
  });

  registreerObjecten("kunstmatige hoogte", `
    Wilhelminaberg|15|50
    Vlagheideberg|25|50
    Gulbergen afvalberg|25|50
    Nedereindse Berg|25|50
    Spottersheuvel Polderbaan|35|50
    De Observant|20|50
    Pyramide van Austerlitz=Piramide van Austerlitz|15|50
    Terp van Hogebeintum|20|50
    Hegebeintum terp|20|50
    Vuurboetsduin uitkijkpunt|25|50
  `, [], 50, {
    land: "Nederland",
    continent: "EU"
  });

  /* ==========================================================
     127. BELGISCHE BERGEN EN HEUVELS
  ========================================================== */

  registreerObjecten("heuvel", `
    Signal de Botrange=Botrange|10|50
    Baraque Michel|10|50
    Baraque de Fraiture|10|50
    Mont Rigi|15|50
    Weißer Stein=Weisser Stein|20|50
    Croix-Scaille|20|50
    Plateau des Tailles|20|50
    Plateau de Saint-Hubert|20|50
    Plateau des Hautes Fagnes|20|50
    Plateau de Herve|20|50
    Kemmelberg|10|50
    Rodeberg|10|50
    Zwarteberg=Mont Noir|15|50
    Monteberg|15|50
    Baneberg|20|50
    Vidaigneberg|20|50
    Scherpenberg|20|50
    Sulferberg|20|50
    Katsberg=Mont des Cats|15|50
    Kluisberg=Mont de l'Enclus|10|50
    Hotondberg=Hotond|10|50
    Muziekberg|15|50
    Pottelberg|15|50
    Kanarieberg|15|50
    Koppenberg|10|50
    Paterberg|10|50
    Oude Kwaremont|10|50
    Taaienberg|10|50
    Eikenberg|15|50
    Wolvenberg|15|50
    Bosberg|10|50
    Muur van Geraardsbergen|10|50
    Berendries|15|50
    Valkenberg Vlaamse Ardennen|15|50
    Leberg|15|50
    Tenbosse|15|50
    Molenberg|15|50
    Kruisberg Oudenaarde|15|50
    Hotond-Scherpenberg|15|50
    Ladeuze|20|50
    Foreest|20|50
    Steenberg Zottegem|20|50
    Tiegemberg|15|50
    Poelberg|15|50
    Mont Saint-Aubert=Sint-Aubertusberg|10|50
    Mont de Mainvault|20|50
    Mont Panisel|20|50
    Mont de la Houppe|20|50
    Montagne de Bueren|10|50
    Saint-Pierreberg=Sint-Pietersberg|10|50
    Thier de Lanaye|20|50
    Côte de la Redoute=La Redoute|10|50
    Côte de la Roche-aux-Faucons=Roche-aux-Faucons|10|50
    Côte de Saint-Nicolas|15|50
    Côte de Wanne|15|50
    Côte de Stockeu|10|50
    Côte de Haute-Levée|15|50
    Côte du Rosier|10|50
    Côte de la Vecquée|15|50
    Côte de Desnié|15|50
    Côte de Maquisard|20|50
    Côte de Mont-le-Soie|20|50
    Côte de Chambralles|20|50
    Côte de Niaster|20|50
    Côte de la Ferme Libert|20|50
    Côte de Xhierfomont|20|50
    Côte de Werbomont|20|50
    Côte de Rochefort|20|50
    Côte de Wibrin|20|50
    Côte de Houffalize|20|50
    Mur de Huy=Muur van Hoei|10|50
    Citadelheuvel Namen|10|50
    Montagne de Sosoye|15|50
    Montagne aux Buis|15|50
    Tienne Breumont|20|50
    Montagne de la Carrière|20|50
    Oudsberg|10|50
    Bolderberg|10|50
    Venusberg|15|50
    Klaverberg|15|50
    Teutelberg|15|50
    Kesterheide|15|50
    Kesterberg|15|50
    Smeysberg|15|50
    Kesselberg|15|50
    Wijngaardberg|15|50
    Beninksberg|20|50
    Eikelberg|20|50
    Houwaartseberg|20|50
    Chartreuzenberg|20|50
    Gasthuisberg Leuven|15|50
    Keizersberg Leuven|15|50
    Hermansheuvel|20|50
    Balenberg|15|50
    Tiendeberg|15|50
    Teuvenerberg|15|50
    Knapberg|20|50
    Schoppemerheide|20|50
    Alto de Voerstreek|25|50
    Hoge Blekker|10|50
    Witte Burg|20|50
  `, [], 50, {
    land: "België",
    continent: "EU"
  });

  /* ==========================================================
     128. NEDERLANDSE GROTTEN EN ONDERGRONDSE GROEVEN

     De Zuid-Limburgse mergelgroeven zijn
     grotendeels door mensen gegraven.
     Ze worden niet als natuurlijke grotten
     aan een specifieke grottenvraag gekoppeld.
  ========================================================== */

  registreerObjecten("ondergrondse groeve", `
    Gemeentegrot Valkenburg=Gemeentegrot|10|50
    Fluweelengrot|10|50
    Wilhelminagroeve|20|50
    Wilhelminagrot|20|50
    Sibbergroeve|20|50
    Sibber Groeve|20|50
    MergelRijk=Mergelrijk|15|50
    Romeinse Katakomben Valkenburg|15|50
    Kasteelgroeve Valkenburg|20|50
    Berkelgroeve|25|50
    Geulhemmergroeve|15|50
    Geulhemmergrotten|15|50
    Heidegroeve|25|50
    Koepelgroeve|25|50
    Studentengroeve|30|50
    Barakkengroeve|30|50
    Kluisgroeve|25|50
    Ravengroeve|30|50
    Gangenstelsel Sint Pietersberg|10|50
    Grotten Noord Maastricht|15|50
    Grotten Zonneberg|15|50
    Zonnebergstelsel|20|50
    Noordelijk Gangenstelsel|20|50
    Slavantegroeve|20|50
    Fort Sint Pieter grotten|15|50
    Jezuïetenberg=Jezuietenberg|20|50
    Jezuïetengroeve|25|50
    Boschberggroeve|25|50
    Apostelgroeve|25|50
    Fallenberggroeve|30|50
    Cannerberggroeve|20|50
    NAVO-groeve Cannerberg|20|50
    Groeve De Schark|25|50
    Scharkgroeve|25|50
    Groeve De Tombe|30|50
    Groeve Sint Pieter|20|50
    Groeve Slavante|25|50
    Caestertgroeve grensgebied|25|50
    Groeve Ternaaien-Boven|25|50
    Groeve Ternaaien-Beneden|25|50
    Groeve Aardappelkelder|30|50
    Groeve Sint-Geertruid|25|50
    Groeve Trichterberg|25|50
    Groeve Hellegat|25|50
    Groeve Riesenberg|25|50
    Groeve Savelsbos|20|50
    Vuursteenmijnen Rijckholt|15|50
    Prehistorische Vuursteenmijn Rijckholt|15|50
    Groeve Rijckholt|20|50
    Groeve Henkeput|25|50
    Henkeput=De Henkeput|25|50
    Bemelerberggroeve|25|50
    Winkelberggroeve|25|50
    Koelebosgroeve|30|50
    Mettenberggroeve|30|50
    Gasthuisdelgroeve|30|50
    Schiepersberggroeve|30|50
    Groeve Rooth|20|50
    Keerderberggroeve|25|50
    Groeve Scheulder|25|50
    Daelhemergroeve|25|50
    Groeve De Dolekamer|30|50
    Groeve Kasteel Oost|25|50
    Groeve Schaelsberg|25|50
    Groeve Gronsveld|25|50
    Groeve Eckelrade|25|50
    Groeve Sibbe|20|50
  `, [], 55, {
    land: "Nederland",
    provincie: "Limburg",
    continent: "EU"
  });

  /* ==========================================================
     129. BELGISCHE NATUURLIJKE GROTTEN
  ========================================================== */

  registreerObjecten("grot", `
    Grotten van Han=Grotten van Han-sur-Lesse=Grottes de Han|10|44,50
    Grotten van Remouchamps=Grottes de Remouchamps|10|44,50
    Grotten van Hotton=Grottes de Hotton|10|44,50
    Grotten van Dinant=Grotte La Merveilleuse|15|44,50
    Grotte La Merveilleuse=La Merveilleuse|15|44,50
    Grotten van Rochefort=Grotte de Lorette|15|44,50
    Grotte de Lorette-Rochefort|15|44,50
    Grotten van Neptune=Grottes de Neptune|15|44,50
    Grotten van Couvin|20|44,50
    Grottes de Petigny|20|44,50
    Grotte de l'Adugeoir|25|44,50
    Grotten van Comblain-au-Pont=Grotte de Comblain|15|44,50
    Grotte de l'Abîme=Grotte de l'Abime|20|44,50
    Grotten van Spy=Grotte de Spy|15|44,50
    Grotten van Goyet=Grottes de Goyet|15|44,50
    Grotte de Scladina=Scladina|15|44,50
    Grotte de Sclayn|20|44,50
    Grottes de Floreffe|20|44,50
    Grotte de Floreffe|20|44,50
    Grottes de Chokier|25|44,50
    Grotte de Ramioul=Grotte de Ramioul Flémalle|15|44,50
    Préhistomuseum Ramioul|15|50
    Grottes de Engihoul|25|44,50
    Grotte Lyell|25|44,50
    Grotte de Rosée=Grotte de Rosee|25|44,50
    Grotte de la Chantoire|25|44,50
    Grottes de Frênes=Grottes de Frenes|25|44,50
    Grotte du Père Noël=Grotte du Pere Noel|20|44,50
    Gouffre de Belvaux|20|44,50
    Grotte de la Fosse aux Ours|25|44,50
    Grotte du Trou de Han|25|44,50
    Trou des Nutons|25|44,50
    Trou des Fées=Trou des Fees|20|44,50
    Trou Manto|20|44,50
    Trou de la Lune|25|44,50
    Trou du Renard|25|44,50
    Trou du Chien|30|44,50
    Trou du Sureau|30|44,50
    Trou de la Naulette|25|44,50
    Trou de Chaleux|25|44,50
    Trou Magrite|25|44,50
    Trou de la Leuve|30|44,50
    Trou du Frontal|25|44,50
    Grotte de Furfooz|25|44,50
    Trou des Blaireaux Furfooz|25|44,50
    Trou du Grand Duc|25|44,50
    Trou Reuviau|30|44,50
    Trou de l'Abîme Couvin|25|44,50
    Chantoir de Grandchamps|30|44,50
    Chantoir de Sécheval=Chantoir de Secheval|25|44,50
    Chantoir de Rouge-Thier|30|44,50
    Chantoir de Béron-Ry|30|44,50
    Chantoir de l'Adzeux|25|44,50
    Chantoir de l'Hermiterie|30|44,50
    Chantoir de Kin|30|44,50
    Chantoir du Fagnoules|30|44,50
    Vallon des Chantoirs|20|50
    Grotte de la Belle Roche=Belle-Roche|25|44,50
    Grotte de la Préalle=Grotte de la Prealle|25|44,50
    Grotte de Verlaine|25|44,50
    Grotte de Bomal|25|44,50
    Grotte de Bohon|25|44,50
    Grotte du Coléoptère=Grotte du Coleoptere|25|44,50
    Grotte de Hohière=Grotte de Hohiere|30|44,50
    Grotte de Béron-Ry|30|44,50
    Grotte de Sainte-Anne|20|44,50
    Grotte de Noû Bleû=Grotte de Nou Bleu|25|44,50
    Grotte de Monceau|25|44,50
    Grotte de Montfat|25|44,50
    Grotte de Pont-à-Lesse|25|44,50
    Grotte de Walzin|25|44,50
  `, [], 55, {
    land: "België",
    continent: "EU"
  });

  /* ==========================================================
     130. BELGISCHE ONDERGRONDSE GROEVEN
  ========================================================== */

  registreerObjecten("ondergrondse groeve", `
    Grotten van Kanne=Groeven van Kanne|10|50
    Mergelgrotten Kanne|15|50
    Grotten van Zichen|15|50
    Groeve Roosburg|20|50
    Groeve Lacroix|25|50
    Groeve Mathus|25|50
    Groeve Grote Berg|20|50
    Groeve Kleinberg|25|50
    Groeve Avergat|25|50
    Groeve Muizenberg|25|50
    Groeve Caestert|20|50
    Groeve Ternaaien-Boven|20|50
    Groeve Ternaaien-Beneden|20|50
    Groeve Lanaye|20|50
    Groeve Sint-Pietersberg België|20|50
    Groeve Eben-Emael|20|50
    Fort Eben-Emael gangenstelsel|15|50
    Mergelgroeven Zussen|25|50
    Mergelgroeven Val-Meer|25|50
    Groeve De Keel|25|50
    Groeve De Coolen|30|50
  `, [], 55, {
    land: "België",
    provincie: "Limburg",
    continent: "EU"
  });

  /* ==========================================================
     131. NEDERLANDSE WATERVALLEN

     Kunstmatige watervallen krijgen een eigen type.
  ========================================================== */

  registreerObjecten("kunstmatige waterval", `
    Loenense Waterval=Waterval van Loenen|10|50
    Grote Waterval Loenen|15|50
    Kleine Waterval Loenen|20|50
    Waterval Sonsbeek|20|50
    Grote Waterval Sonsbeek|20|50
    Kleine Waterval Sonsbeek|25|50
    Waterval Park Zypendaal|25|50
    Waterval Beekhuizen|25|50
    Waterval Landgoed Elswout|25|50
    Waterval Landgoed Groenendaal|30|50
  `, [], 50, {
    land: "Nederland",
    continent: "EU"
  });

  /* ==========================================================
     132. BELGISCHE WATERVALLEN
  ========================================================== */

  registreerObjecten("waterval", `
    Watervallen van Coo=Cascades de Coo=Cascade de Coo|10|44,50
    Waterval van Bayehon=Cascade du Bayehon|10|44,50
    Waterval van Reinhardstein=Cascade de Reinhardstein|15|44,50
    Waterval van de Ninglinspo|15|44,50
    Cascade de la Chaudière=Cascade de la Chaudiere|20|44,50
    Cascade du Bain de Diane=Bain de Diane|20|44,50
    Cascade du Bain d'Hermès=Bain d'Hermes|25|44,50
    Cascade du Bain de Vénus=Bain de Venus|25|44,50
    Cascade du Bain du Cerf=Bain du Cerf|25|44,50
    Cascade du Bain du Faune=Bain du Faune|25|44,50
    Cascade du Bain des Naïades=Bain des Naiades|25|44,50
    Cascade de la Statte|20|44,50
    Cascade des Nutons|20|44,50
    Cascade de la Hoëgne=Cascade de la Hoegne|15|44,50
    Cascade Léopold II=Cascade Leopold II|20|44,50
    Cascade Marie-Henriette|20|44,50
    Cascade du Trôs Marets=Cascade du Tros Marets|20|44,50
    Cascade de la Chefna|20|44,50
    Cascade de la Picherotte|20|44,50
    Cascade de Haldeboeuf|25|44,50
    Cascade du Cazier|25|44,50
    Cascade du Ruisseau de la Pisserotte|25|44,50
    Cascade de la Pisserotte|25|44,50
  `, [], 55, {
    land: "België",
    continent: "EU"
  });

  /* ==========================================================
     133. NEDERLANDSE UNESCO-WERELDERFGOEDLOCATIES
  ========================================================== */

  registreerObjecten("werelderfgoed", `
    Kinderdijk=Molens van Kinderdijk|10|50
    Waddenzee|10|50
    Schokland en omgeving=Schokland|15|50
    Amsterdamse Grachtengordel=Grachtengordel Amsterdam|10|50
    Droogmakerij de Beemster=De Beemster|15|50
    Rietveld Schröderhuis=Rietveld Schroderhuis|20|50
    Van Nellefabriek=Van Nelle Fabriek|20|50
    Ir. D.F. Woudagemaal=Woudagemaal|20|50
    Hollandse Waterlinies|15|50
    Nieuwe Hollandse Waterlinie|15|50
    Stelling van Amsterdam|15|50
    Koloniën van Weldadigheid=Kolonien van Weldadigheid|20|50
    Frederiksoord kolonie|20|50
    Wilhelminaoord kolonie|25|50
    Veenhuizen kolonie|20|50
    Neder-Germaanse Limes=Nedergermaanse Limes|20|50
    Romeinse Limes Nederland|20|50
    Eise Eisinga Planetarium=Koninklijk Eise Eisinga Planetarium|15|50
  `, [], 40, {
    land: "Nederland",
    continent: "EU"
  });

  registreerObjecten("werelderfgoed", `
    Historisch Willemstad=Historische binnenstad van Willemstad|15|50
    Willemstad Curaçao|10|50
  `, [], 40, {
    land: "Curaçao",
    continent: "NA",
    regio: "Koninkrijk der Nederlanden"
  });

  /* ==========================================================
     134. BELGISCHE UNESCO-WERELDERFGOEDLOCATIES
  ========================================================== */

  registreerObjecten("werelderfgoed", `
    Grote Markt Brussel=Grand-Place=Grand Place|10|50
    Historisch centrum van Brugge=Brugse binnenstad|10|50
    Vlaamse Begijnhoven=Vlaamse Begijnhofcomplexen|15|50
    Begijnhof Brugge|15|50
    Groot Begijnhof Leuven|15|50
    Klein Begijnhof Gent|20|50
    Groot Begijnhof Sint-Amandsberg|20|50
    Begijnhof Diest|20|50
    Begijnhof Lier|20|50
    Begijnhof Mechelen|20|50
    Begijnhof Dendermonde|20|50
    Begijnhof Hoogstraten|20|50
    Begijnhof Kortrijk|20|50
    Begijnhof Turnhout|20|50
    Begijnhof Tongeren|20|50
    Begijnhof Sint-Truiden|20|50
    Belforten van België en Frankrijk|15|50
    Belfort van Brugge|10|50
    Belfort van Gent|10|50
    Belfort van Ieper|10|50
    Belfort van Doornik|15|50
    Belfort van Bergen|15|50
    Belfort van Aalst|15|50
    Belfort van Dendermonde|20|50
    Belfort van Namen|15|50
    Belfort van Thuin|20|50
    Belfort van Binche|20|50
    Belfort van Tielt|20|50
    Belfort van Veurne|20|50
    Belfort van Diksmuide|20|50
    Belfort van Menen|20|50
    Belfort van Kortrijk|15|50
    Belfort van Roeselare|20|50
    Belfort van Eeklo|20|50
    Belfort van Herentals|20|50
    Belfort van Lier|20|50
    Belfort van Mechelen|15|50
    Belfort van Leuven|20|50
    Belfort van Tienen|20|50
    Belfort van Zoutleeuw|20|50
    Belfort van Sint-Truiden|20|50
    Belfort van Tongeren|20|50
    Scheepsliften van het Centrumkanaal|15|50
    Hydraulische scheepsliften Canal du Centre|20|50
    Notre-Damekathedraal Doornik=Onze-Lieve-Vrouwekathedraal Doornik|10|50
    Vuursteenmijnen van Spiennes=Neolithische vuursteenmijnen Spiennes|15|50
    Herenhuizen van Victor Horta|15|50
    Hotel Tassel=Hôtel Tassel|20|50
    Hotel Solvay=Hôtel Solvay|20|50
    Hotel van Eetvelde=Hôtel van Eetvelde|20|50
    Hortamuseum=Horta Museum|15|50
    Plantin-Moretusmuseum=Museum Plantin-Moretus|10|50
    Stocletpaleis=Palais Stoclet|15|50
    Grote mijnsites van Wallonië|15|50
    Grand-Hornu|15|50
    Bois-du-Luc|20|50
    Bois du Cazier|15|50
    Blegny-Mine|15|50
    Maison Guiette|20|50
    Architecturaal werk van Le Corbusier België|20|50
    Zoniënwoud beukenbossen|15|50
    Oude beukenbossen van Europa België|20|50
    Koloniën van Weldadigheid België|20|50
    Wortel-Kolonie|20|50
    Spa kuuroord|15|50
    Great Spa Towns of Europe België|20|50
    Neder-Germaanse Limes België|20|50
    Begraafplaatsen en herdenkingssites van de Eerste Wereldoorlog België|20|50
    Tyne Cot Cemetery|15|50
    Menenpoort=Menin Gate|10|50
    Duitse militaire begraafplaats Langemark|20|50
    Lijssenthoek Military Cemetery|20|50
  `, [], 40, {
    land: "België",
    continent: "EU"
  });

  /* ==========================================================
     135. BEKENDE NEDERLANDSE KASTELEN
  ========================================================== */

  registreerObjecten("kasteel", `
    Muiderslot=Het Muiderslot|10|15,50
    Kasteel De Haar=De Haar|10|15,50
    Paleis Het Loo=Het Loo|10|15,50
    Slot Loevestein=Loevestein|10|15,50
    Kasteel Doorwerth|15|15,50
    Kasteel Hoensbroek|15|15,50
    Kasteel Huis Bergh=Huis Bergh|15|15,50
    Kasteel Amerongen|15|15,50
    Kasteel Duivenvoorde|20|15,50
    Kasteel Ruurlo|20|15,50
    Kasteel Rosendael|20|15,50
    Kasteel Middachten|20|15,50
    Kasteel Cannenburch=De Cannenburch|20|15,50
    Kasteel Hernen|20|15,50
    Kasteel Ammersoyen=Ammersoyen|20|15,50
    Kasteel Heeswijk|20|15,50
    Kasteel Helmond|20|15,50
    Kasteel Heeze|20|15,50
    Kasteel Geldrop|25|15,50
    Kasteel Maurick|25|15,50
    Kasteel Bouvigne|20|15,50
    Kasteel Breda|15|15,50
    Kasteel Dussen|25|15,50
    Kasteel Nemerlaer|25|15,50
    Kasteel Stapelen|25|15,50
    Kasteel Henkenshage|30|15,50
    Kasteel Croy|25|15,50
    Kasteel Gemert|25|15,50
    Kasteel Asten|25|15,50
    Kasteel Deurne|25|15,50
    Groot Kasteel Deurne|30|15,50
    Klein Kasteel Deurne|30|15,50
    Kasteel Tongelaar|25|15,50
    Kasteel Boxmeer|25|15,50
    Kasteel Aldendriel|30|15,50
    Kasteel Oijen|25|15,50
    Kasteel Heumen|25|15,50
    Kasteel Wijchen|20|15,50
    Kasteel Batenburg|25|15,50
    Kasteel Hernen|20|15,50
    Kasteel Doddendael=Slot Doddendael|25|15,50
    Kasteel Doornenburg|20|15,50
    Kasteel Biljoen|25|15,50
    Kasteel Keppel|25|15,50
    Kasteel Wisch|25|15,50
    Kasteel Slangenburg|20|15,50
    Kasteel Hackfort|25|15,50
    Kasteel Vorden|20|15,50
    Kasteel Den Bramel|30|15,50
    Kasteel De Kiefskamp|30|15,50
    Kasteel Onstein|30|15,50
    Kasteel De Wiersse|25|15,50
    Kasteel Wildenborch|25|15,50
    Kasteel Medler|30|15,50
    Kasteel Verwolde|20|15,50
    Kasteel Ampsen|25|15,50
    Kasteel Nettelhorst|30|15,50
    Kasteel Borculo|25|50
    Kasteel Dorth|30|15,50
    Kasteel Het Velde|25|15,50
    Kasteel De Voorst|25|15,50
    Kasteel Huis te Eerbeek|25|15,50
    Kasteel Enghuizen|30|50
    Kasteel Ulenpas|30|15,50
    Kasteel Bingerden|25|15,50
    Kasteel Gelderse Toren|30|15,50
    Kasteel Rhederoord|25|15,50
    Kasteel De Valkenberg|25|15,50
    Kasteel Hof te Dieren|25|50
    Kasteel Schaffelaar=De Schaffelaar|20|15,50
    Kasteel De Vanenburg|20|15,50
    Kasteel Staverden|20|15,50
    Kasteel Salentein|20|15,50
    Kasteel Oldenaller|25|15,50
    Kasteel Essenburgh|20|15,50
    Kasteel Zwaluwenburg|25|15,50
    Kasteel Vosbergen|25|15,50
    Kasteel Culemborg|25|50
    Kasteel Buren|25|50
    Kasteel Soelen|25|15,50
    Kasteel Waardenburg|20|15,50
    Kasteel Neerijnen|20|15,50
    Kasteel Ophemert|25|15,50
    Kasteel Rossum|25|15,50
    Kasteel Nederhemert|25|15,50
    Kasteel Well Gelderland|25|15,50
    Kasteel Zuilichem|30|50
    Kasteel Brakel|30|50
    Kasteel Poederoijen|30|50
    Kasteel Rechteren|20|15,50
    Kasteel Twickel=Twickel|15|15,50
    Kasteel Weldam|20|15,50
    Kasteel Warmelo|20|15,50
    Kasteel Nijenhuis Diepenheim|25|15,50
    Kasteel Westerflier|25|15,50
    Kasteel Eerde|20|15,50
    Kasteel Het Laer|25|15,50
    Kasteel Vilsteren|25|15,50
    Kasteel Den Aalshorst|25|15,50
    Kasteel Den Berg|25|15,50
    Kasteel De Horte|25|15,50
    Kasteel Mataram|25|15,50
    Kasteel Rozendael Heino|25|15,50
    Kasteel Den Alerdinck|25|15,50
    Kasteel Colckhof|25|15,50
    Kasteel Nijenhuis Heino|20|15,50
    Kasteel Windesheim|25|50
    Kasteel De Haere|25|15,50
    Kasteel Boxbergen|25|15,50
    Kasteel Frieswijk|30|50
    Kasteel Schoonheten|25|15,50
    Kasteel Egede|30|50
    Kasteel Schuilenburg|25|50
    Kasteel Eelen|30|50
    Kasteel Toutenburg|25|50
    Kasteel Oldruitenborgh|25|15,50
    Kasteel De Oldenhof|25|15,50
    Kasteel Marxveld|30|50
    Kasteel Brederode=Ruïne van Brederode|15|15,50
    Slot Assumburg=Kasteel Assumburg|15|15,50
    Slot Heemstede|20|15,50
    Kasteel Radboud|15|15,50
    Kasteel Nijenburg Heiloo|20|15,50
    Kasteel Marquette|20|15,50
    Huis te Manpad|25|15,50
    Kasteel Beeckestijn=Beeckestijn|20|15,50
    Kasteel Elswout|20|15,50
    Huis Barnaart|25|15,50
    Kasteel Duin en Kruidberg|20|15,50
    Kasteel Sypesteyn=Kasteel-Museum Sypesteyn|20|15,50
    Kasteel Gooilust|25|15,50
    Kasteel Trompenburgh|20|15,50
    Kasteel Schaep en Burgh|25|15,50
    Kasteel Oud Naarden|25|15,50
    Kasteel Groeneveld=Groeneveld|15|15,50
    Kasteel Drakensteyn=Drakestein|15|50
    Paleis Soestdijk=Soestdijk|10|15,50
    Kasteel Zeist=Slot Zeist|15|15,50
    Kasteel Rhijnauwen|20|15,50
    Kasteel Oud-Amelisweerd|20|15,50
    Kasteel Nieuw-Amelisweerd|25|15,50
    Kasteel Beverweerd|20|15,50
    Kasteel Wickenburgh|25|15,50
    Kasteel Schonauwen|25|15,50
    Kasteel Sterkenburg|20|15,50
    Kasteel Hardenbroek|25|15,50
    Kasteel Sandenburg|20|15,50
    Kasteel Lunenburg|20|15,50
    Kasteel Hindersteyn|25|15,50
    Kasteel Weerdesteyn|25|15,50
    Kasteel Walenburg|25|15,50
    Kasteel Leeuwenburg|25|15,50
    Kasteel Moersbergen|25|15,50
    Huis Doorn=Kasteel Huis Doorn|10|15,50
    Kasteel Broekhuizen|20|15,50
    Kasteel Zuylestein|20|15,50
    Kasteel Prattenburg|25|15,50
    Kasteel Remmerstein|25|15,50
    Kasteel Renswoude|20|15,50
    Kasteel Geerestein|25|15,50
    Kasteel Stoutenburg|20|15,50
    Kasteel Heiligenberg|25|15,50
    Kasteel Nijenrode=Nyenrode|15|15,50
    Kasteel Gunterstein|20|15,50
    Kasteel Oudaen|20|15,50
    Kasteel Zuylen=Slot Zuylen|15|15,50
    Kasteel De Haar|10|15,50
    Kasteel Den Ham|25|15,50
    Kasteel Montfoort|20|15,50
    Kasteel Woerden|20|15,50
    Kasteel Linschoten|25|15,50
    Kasteel Duurstede=Kasteel Wijk bij Duurstede|15|15,50
    Kasteel Batestein|25|50
    Kasteel Hagestein|25|50
    Kasteel Vianen|25|50
    Kasteel Heukelum=Merckenburg|25|15,50
    Kasteel Leerdam|25|50
    Kasteel IJsselstein|20|15,50
    Kasteel Ter Horst Voorschoten|25|15,50
    Kasteel Duivenvoorde|15|15,50
    Kasteel Oud-Wassenaar|20|15,50
    Kasteel Wittenburg|20|15,50
    Kasteel Voorlinden|20|15,50
    Kasteel Duinrell|20|15,50
    Kasteel De Paauw|20|15,50
    Kasteel Oud-Poelgeest=Oud Poelgeest|20|15,50
    Kasteel Endegeest|20|15,50
    Kasteel Warmond|20|15,50
    Huys te Warmont|20|15,50
    Kasteel Keukenhof|15|15,50
    Kasteel Teylingen=Ruïne van Teylingen|15|15,50
    Kasteel Dever=Huys Dever|20|15,50
    Kasteel Leeuwenhorst|25|50
    Kasteel Offem|25|15,50
    Kasteel Oud-Alkemade|25|50
    Kasteel Oud-Teylingen|25|50
    Kasteel Oud-Wassenaar|20|15,50
    Kasteel Clingendael|15|15,50
    Paleis Huis ten Bosch=Huis ten Bosch|10|50
    Paleis Noordeinde=Noordeinde|10|50
    Paleis Lange Voorhout|15|15,50
    Paleis Kneuterdijk|15|50
    Kasteel Ockenburgh|20|15,50
    Kasteel Westhove|15|15,50
    Kasteel Ter Hooge|20|15,50
    Kasteel Duinbeek|25|15,50
    Kasteel Moermond=Slot Moermond|15|15,50
    Slot Haamstede=Kasteel Haamstede|15|15,50
    Kasteel Windenburg|25|50
    Kasteel Hellenburg|20|50
    Kasteel Aldegonde|25|50
    Kasteel Baarland=Slot Baarland|25|15,50
    Kasteel Oostende Goes|20|15,50
    Kasteel van Veere=Sand en Burg|25|50
    Kasteel Ravesteyn Heenvliet|20|15,50
    Kasteel Spangen|25|50
    Kasteel Hillegersberg|25|50
    Kasteel Honingen|25|50
    Kasteel Van Rhoon=Kasteel Rhoon|20|15,50
    Kasteel Oud-Beijerland|25|50
    Kasteel Souburgh|25|50
    Kasteel Giessenburg|25|50
    Kasteel Liesveld|25|50
    Kasteel Ammers|30|50
    Kasteel Groot Poelgeest|25|50
    Kasteel Ter Does|25|50
    Kasteel Cronesteyn|25|50
    Kasteel van Leiden=Burcht van Leiden|10|15,50
    Kasteel Oud-Wassenaar|20|15,50
    Kasteel Borgharen|20|15,50
    Kasteel Geusselt|20|15,50
    Kasteel Vaeshartelt|20|15,50
    Kasteel Bethlehem Maastricht|20|15,50
    Kasteel Jeruzalem Maastricht|25|15,50
    Kasteel Severen|25|15,50
    Kasteel Amby|25|15,50
    Kasteel Schaloen|15|15,50
    Kasteel Oost Valkenburg|15|15,50
    Kasteel Den Halder|20|15,50
    Kasteel Valkenburg=Kasteelruïne Valkenburg|10|15,50
    Kasteel Genhoes|20|15,50
    Kasteel Wijnandsrade|20|15,50
    Kasteel Rivieren|25|15,50
    Kasteel Puth|25|15,50
    Kasteel Amstenrade|20|15,50
    Kasteel Terworm=Ter Worm|20|15,50
    Kasteel Hoensbroek|15|15,50
    Kasteel Strijthagen|20|15,50
    Kasteel Erenstein|15|15,50
    Kasteel Rimburg|20|15,50
    Kasteel Vaalsbroek|20|15,50
    Kasteel Bloemendal|15|15,50
    Kasteel Lemiers|20|15,50
    Kasteel Wittem|15|15,50
    Kasteel Neubourg=Kasteel Neuborg|20|15,50
    Kasteel Cartils|25|15,50
    Kasteel Goedenraad|20|15,50
    Kasteel Wijlre|20|15,50
    Kasteel Mheer|20|15,50
    Kasteel Eijsden|15|15,50
    Kasteel Oost Eijsden|20|15,50
    Kasteel Gronsveld|20|15,50
    Kasteel Rijckholt|20|15,50
    Kasteel Beusdael|20|50
    Kasteel Elsloo|15|15,50
    Kasteel Stein|15|15,50
    Kasteel Obbicht|20|15,50
    Kasteel Limbricht|15|15,50
    Kasteel Born|15|15,50
    Kasteel Grasbroek|20|15,50
    Kasteel Millen|20|15,50
    Kasteel Nieuwstadt|25|50
    Kasteel Montfort|15|15,50
    Kasteel Aerwinkel|20|15,50
    Kasteel Daelenbroeck=Kasteel Daelenbroeck Herkenbosch|15|15,50
    Kasteel Freymerson|25|15,50
    Kasteel Hillenraad|15|15,50
    Kasteel Swalmen=Ouborg|20|50
    Kasteel Aldenghoor|20|15,50
    Kasteel Horn|15|15,50
    Kasteel Heel|20|15,50
    Kasteel Nederhoven|20|15,50
    Kasteel Exaten|25|15,50
    Kasteel Baexem|20|15,50
    Kasteel Groot Buggenum|20|15,50
    Kasteel Horne|20|15,50
    Kasteel Keverberg|15|15,50
    Kasteel De Berckt|20|15,50
    Kasteel d'Erp|20|15,50
    Kasteel Holtmühle=Holt Muhle|15|15,50
    Kasteel Steyl|25|15,50
    Kasteel Arcen|10|15,50
    Kasteel Kaldenbroek|20|15,50
    Kasteel Grubbenvorst=Gebroken Slot|20|50
    Kasteel Borggraaf|20|15,50
    Kasteel Ooijen|20|15,50
    Kasteel Blitterswijck|25|50
    Kasteel Geijsteren|20|50
    Kasteel Bleijenbeek|20|50
    Kasteel Afferden|25|50
    Kasteel Well Limburg|15|15,50
    Kasteel Heijen|20|15,50
    Genneperhuis|15|50
    Kasteel Mook|25|50
    Kasteel Mheer|20|15,50
  `, [], 50, {
    land: "Nederland",
    continent: "EU"
  });

  /* ==========================================================
     136. BEKENDE BELGISCHE KASTELEN
  ========================================================== */

  registreerObjecten("kasteel", `
    Gravensteen=Kasteel Gravensteen|10|15,50
    Kasteel van Bouillon=Château de Bouillon|10|15,50
    Kasteel van Gaasbeek=Gaasbeek|10|15,50
    Kasteel van Laarne=Laarne|15|15,50
    Kasteel van Ooidonk=Ooidonk|15|15,50
    Kasteel van Beloeil=Château de Beloeil|15|15,50
    Kasteel van Vêves=Chateau de Veves|15|15,50
    Kasteel van Freÿr=Chateau de Freyr|15|15,50
    Kasteel van Modave=Chateau de Modave|15|15,50
    Kasteel van Reinhardstein=Reinhardstein|15|15,50
    Kasteel van La Roche-en-Ardenne|10|15,50
    Kasteel van Herbeumont|15|15,50
    Kasteel van Lavaux-Sainte-Anne|15|15,50
    Kasteel van Walzin=Château de Walzin|15|15,50
    Kasteel van Poilvache|20|15,50
    Kasteel van Montaigle=Ruines van Montaigle|20|15,50
    Kasteel van Spontin|20|15,50
    Kasteel van Crupet|20|15,50
    Kasteel van Celles|25|15,50
    Kasteel van Ciergnon|20|50
    Kasteel van Annevoie|15|15,50
    Kasteel van Bioul|20|15,50
    Kasteel van Falaën|25|15,50
    Kasteel van Maredsous|25|50
    Kasteel van Dinant|15|50
    Citadel van Dinant=Citadelle de Dinant|10|15,50
    Citadel van Namen=Citadelle de Namur|10|15,50
    Fort van Hoei=Citadel van Hoei|10|15,50
    Kasteel van Moha|20|15,50
    Kasteel van Jehay=Château de Jehay|15|15,50
    Kasteel van Warfusée=Chateau de Warfusee|20|15,50
    Kasteel van Aigremont|20|15,50
    Kasteel van Wégimont|20|15,50
    Kasteel van Colonster|20|15,50
    Kasteel van Franchimont|15|15,50
    Kasteel van Harzé=Chateau de Harze|15|15,50
    Kasteel van Logne=Château de Logne|15|15,50
    Kasteel van Lassus|25|15,50
    Kasteel van Durbuy|15|15,50
    Kasteel van Deulin|20|15,50
    Kasteel van Radhadesh=Château de Petite Somme|15|15,50
    Kasteel van Rendeux|20|15,50
    Kasteel van Mirwart|20|15,50
    Kasteel van Saint-Hubert|25|50
    Kasteel van Houffalize|25|50
    Kasteel van Clervaux België|30|50
    Kasteel van Tavigny|20|15,50
    Kasteel van Vianden|20|50
    Kasteel van Burg-Reuland|15|15,50
    Kasteel van Amel|25|50
    Kasteel van Thommen|25|50
    Kasteel van Eyneburg=Emmaburg|15|15,50
    Kasteel van Raeren|15|15,50
    Kasteel van Lontzen|20|15,50
    Kasteel van Libermé=Chateau de Liberme|20|15,50
    Kasteel van Thor|20|15,50
    Kasteel van Hauset|25|15,50
    Kasteel van Beusdael|15|15,50
    Kasteel van Altembrouck|20|15,50
    Kasteel van Obsinnich|20|15,50
    Kasteel van Sinnich|25|15,50
    Kasteel van Dalhem|20|50
    Kasteel van Argenteau|20|15,50
    Kasteel van Chokier|20|15,50
    Kasteel van Hamal|20|15,50
    Kasteel van Genoelselderen|15|15,50
    Wijnkasteel Genoelselderen|15|15,50
    Kasteel van Rosmeulen|20|15,50
    Kasteel van Pietersheim=Pietersheim|15|15,50
    Waterburcht Pietersheim|15|15,50
    Kasteel van Alden Biesen=Alden Biesen|10|15,50
    Kasteel van Nieuwenhoven|15|15,50
    Kasteel van Duras|20|15,50
    Kasteel van Ordingen|15|15,50
    Kasteel van Rijkel|20|15,50
    Kasteel van Heks=Kasteel Hex|15|15,50
    Kasteel van Heers|20|15,50
    Kasteel van Horne|25|50
    Kasteel van Gors|20|15,50
    Kasteel van Kolmont|20|50
    Burcht van Kolmont|20|50
    Burcht van Borgloon|20|50
    Kasteel van Rullingen|20|15,50
    Kasteel van Betho|20|15,50
    Kasteel van Opleeuw|20|15,50
    Kasteel van Gors-Opleeuw|20|15,50
    Kasteel van Haspengouw|25|50
    Kasteel van Widooie|20|15,50
    Kasteel van Voort|20|15,50
    Kasteel van Hoepertingen|20|15,50
    Kasteel van Schalkhoven|20|15,50
    Kasteel van Groenendaal Bilzen|20|15,50
    Kasteel van Edelhof|20|15,50
    Kasteel van Schoonbeek|20|15,50
    Kasteel van Zangerhei|20|15,50
    Kasteel van Hamont|25|50
    Kasteel van Grevenbroek|20|50
    De Tomp|20|50
    Kasteel van Beverbeek|20|15,50
    Kasteel van Terlaemen|20|15,50
    Kasteel van Vogelsanck|20|15,50
    Kasteel van Meylandt|20|15,50
    Kasteel van Bovy|20|15,50
    Kasteel van Kiewit|20|15,50
    Kasteel van Bokrijk|15|15,50
    Kasteel van Bokrijk domein|15|50
    Kasteel van Kelchterhoef|25|50
    Kasteel van Hoensbroek grensgebied|20|50
    Kasteel van Herkenrode|20|50
    Kasteel van Prinsenhof Kuringen|20|15,50
    Kasteel van Obbeek|20|15,50
    Kasteel van Het Hamel|20|15,50
    Kasteel van Lobos|25|50
    Kasteel van Wanne|20|15,50
    Kasteel van Rumbeke=Kasteel Sterrebos|15|15,50
    Kasteel van Wijnendale|15|15,50
    Kasteel d'Aertrycke|20|15,50
    Kasteel van Loppem|15|15,50
    Kasteel van Tillegem|15|15,50
    Kasteel Tudor|20|15,50
    Kasteel Beisbroek|20|15,50
    Kasteel van Ryckevelde|20|15,50
    Kasteel van Male=Slot van Male|20|15,50
    Kasteel van Moerkerke|20|15,50
    Kasteel van Oostkerke|20|15,50
    Kasteel van Sijsele|25|15,50
    Kasteel van Rooiveld|25|15,50
    Kasteel van Hertsberge|20|15,50
    Kasteel van Gruuthuse|15|15,50
    Kasteel van Bulskampveld|15|15,50
    Kasteel van Reigerlo|20|15,50
    Kasteel van Driekoningen|20|15,50
    Kasteel van Wildenburg|20|15,50
    Kasteel van Poeke|15|15,50
    Kasteel van Wallemote|20|15,50
    Kasteel van Wolvenhof|20|15,50
    Kasteel van Ingelmunster|20|15,50
    Kasteel van Roeselare|25|50
    Kasteel van Moorsele|20|15,50
    Kasteel van Heule|20|15,50
    Kasteel van Walle|20|15,50
    Kasteel van Argendaal|20|15,50
    Kasteel van Ooigem|20|15,50
    Kasteel van Hemsrode|20|15,50
    Kasteel van Casier=Kasteel Casier|15|15,50
    Kasteel van Potegem|20|15,50
    Kasteel van Nokere|20|15,50
    Kasteel van Olsene|20|15,50
    Kasteel van Wannegem-Lede|20|15,50
    Kasteel van de Ghellinck|20|15,50
    Kasteel van Petegem|20|15,50
    Kasteel van Elsegem|20|15,50
    Kasteel van Oudenaarde|20|50
    Kasteel van Liedts|15|15,50
    Kasteel van Welden|20|15,50
    Kasteel van Leeuwergem|15|15,50
    Kasteel van Egmont|15|15,50
    Egmontkasteel Zottegem|15|15,50
    Kasteel van Breivelde|20|15,50
    Kasteel van Breivelde domein|20|50
    Kasteel van Velzeke|25|50
    Kasteel van Lierde|25|50
    Kasteel van Boelare|20|15,50
    Kasteel van Zandbergen|20|15,50
    Kasteel van Nieuwerkerken|20|15,50
    Kasteel Terlinden Aalst|20|15,50
    Kasteel van Mesen|20|50
    Kasteel van Gijzegem|20|15,50
    Kasteel van Herdersem|20|15,50
    Kasteel van Moorsel=Waterkasteel Moorsel|15|15,50
    Kasteel van Wieze|20|15,50
    Kasteel van Berlare|20|15,50
    Kasteel van Overmere|25|50
    Kasteel van Uitbergen|20|15,50
    Kasteel van Laarne|10|15,50
    Kasteel van Destelbergen|20|15,50
    Kasteel van Beervelde|15|15,50
    Kasteel van Rozelaar|20|15,50
    Kasteel van Lochristi|20|50
    Kasteel van Wachtebeke|25|50
    Kasteel van Puyenbroeck|20|50
    Kasteel van Wippelgem|20|15,50
    Kasteel van Evergem|20|15,50
    Kasteel van Vinderhoute|20|15,50
    Kasteel van Lovendegem|20|15,50
    Kasteel van Claeys-Bouüaert|20|15,50
    Kasteel van Bourgoyen|25|50
    Kasteel van Borluut|15|15,50
    Kasteel van Maaltebrugge|20|15,50
    Kasteel van Zwijnaarde|20|15,50
    Kasteel van Grand Noble|20|15,50
    Kasteel van Scheldevelde|20|15,50
    Kasteel van Ooidonk|10|15,50
    Kasteel van Deurle|20|15,50
    Kasteel van Vosselare|20|15,50
    Kasteel van Poeke|15|15,50
    Kasteel van Bellem|20|15,50
    Kasteel van Aalter|20|50
    Kasteel van Wallekens|25|50
    Kasteel van Knesselare|25|50
    Kasteel van Maldegem|25|50
    Kasteel van Adegem|25|50
    Kasteel van Eeklo|25|50
    Kasteel van Ter Leyen|20|15,50
    Kasteel van Boekhoute|20|50
    Kasteel van Wissekerke=Kasteel Wissekerke|15|15,50
    Kasteel van Bazel|15|15,50
    Kasteel van Rupelmonde=Graventoren Rupelmonde|15|50
    Kasteel van Temse|20|50
    Kasteel Walburg|15|15,50
    Kasteel van Cortewalle=Cortewalle|15|15,50
    Kasteel van Hof ter Saksen|20|15,50
    Kasteel van Beveren|20|15,50
    Kasteel van Haasdonk|25|50
    Kasteel van Waasmunster|25|50
    Kasteel Blauwendael|20|15,50
    Kasteel van Blauwendael|20|15,50
    Kasteel van Lokerse Waasland|25|50
    Kasteel van Hamme|25|50
    Kasteel van Moerzeke|20|15,50
    Kasteel van Zele|25|50
    Steen Antwerpen=Het Steen|10|15,50
    Kasteel van Brasschaat|15|15,50
    Kasteel van Vordenstein|15|15,50
    Kasteel van Schoten|15|15,50
    Kasteel van Schilde=Schildehof|20|15,50
    Kasteel van 's-Gravenwezel|20|15,50
    Kasteel van Pulhof|20|15,50
    Kasteel van Ranst|20|15,50
    Kasteel van Zevenbergen|20|15,50
    Kasteel van Bossenstein|20|15,50
    Kasteel van Vrieselhof|20|15,50
    Kasteel van Zandhoven|20|15,50
    Kasteel van Zoersel|25|50
    Kasteel van Malle=Kasteel de Renesse|15|15,50
    Kasteel de Renesse|15|15,50
    Kasteel van Westmalle|20|15,50
    Kasteel van Oostmalle|20|15,50
    Kasteel van Hoogstraten|15|15,50
    Kasteel van de Hertogen van Brabant|15|15,50
    Kasteel van Turnhout|15|15,50
    Kasteel van de Hertogen van Brabant Turnhout|15|15,50
    Kasteel van Tielen=Tielenhof|20|15,50
    Kasteel van Vorselaar|15|15,50
    Kasteel van Grobbendonk|20|15,50
    Kasteel van Herenthout|20|15,50
    Kasteel van Merode Westerlo|15|15,50
    Kasteel de Merode|15|15,50
    Kasteel van Westerlo|15|15,50
    Kasteel van Le Paige|20|15,50
    Kasteel van Herentals|20|50
    Kasteel van Geel|25|50
    Kasteel van Kasterlee|25|50
    Kasteel van Retie|25|50
    Kasteel van Dessel|25|50
    Kasteel van Mol|25|50
    Kasteel van Heist-op-den-Berg|25|50
    Kasteel Hof van Riemen|20|15,50
    Kasteel Gestelhof|20|15,50
    Kasteel van Berlaar|20|15,50
    Kasteel van Rameyen=Rameyenhof|20|15,50
    Kasteel van Melkouwen|20|15,50
    Kasteel van Lier|25|50
    Kasteel van Kessel|25|50
    Kasteel van Kessel Fort|20|50
    Kasteel van Boechout|20|15,50
    Kasteel van Hove|20|15,50
    Kasteel van Edegem|20|15,50
    Kasteel Hof Ter Linden|15|15,50
    Kasteel Cleydael|15|15,50
    Kasteel van Aartselaar|20|15,50
    Kasteel van Kontich|25|50
    Kasteel van Waarloos|25|50
    Kasteel van Duffel|25|50
    Kasteel van Ter Elst=Ter Elst|20|50
    Kasteel van Walem|25|50
    Kasteel van Battenbroek|20|15,50
    Kasteel van Tivoli|20|15,50
    Kasteel van Zellaer=Zellaer|15|15,50
    Kasteel van Bonheiden|20|15,50
    Kasteel van Rijmenam|20|15,50
    Kasteel van Mechelen|20|50
    Hof van Busleyden|15|15,50
    Kasteel van Bornem=Kasteel Marnix de Sainte-Aldegonde|10|15,50
    Kasteel d'Ursel=Kasteel van Hingene|10|15,50
    Kasteel van Weert|25|50
    Kasteel van Wintam|25|50
    Kasteel van Puurs|25|50
    Kasteel Hof van Coolhem|20|15,50
    Kasteel van Lippelo|20|15,50
    Kasteel van Breendonk|25|50
    Kasteel van Liezele|25|50
    Kasteel van Leest|25|50
    Kasteel van Hombeek|25|50
    Kasteel van Blaasveld|20|15,50
    Kasteel van Hof ter Beke|20|15,50
    Kasteel Den Brandt|15|15,50
    Kasteel Middelheim|15|15,50
    Kasteel Sorghvliedt|15|15,50
    Kasteel van Schoonselhof|15|15,50
    Kasteel van Hoboken|25|50
    Kasteel van Bouchout=Kasteel Bouchout|15|15,50
    Kasteel van Beersel|10|15,50
    Kasteel van Huizingen|15|15,50
    Kasteel van Gaasbeek|10|15,50
    Kasteel van Groenenberg|15|15,50
    Kasteel van Sint-Pieters-Leeuw=Coloma|15|15,50
    Kasteel Coloma|15|15,50
    Kasteel van Dilbeek=Kasteel de Viron|15|15,50
    Kasteel de Viron|15|15,50
    Kasteel van Groot-Bijgaarden|10|15,50
    Kasteel van Heks|15|15,50
    Kasteel van Lembeek|20|15,50
    Kasteel van Halle|25|50
    Kasteel van Pepingen|25|50
    Kasteel van Kester|25|50
    Kasteel van Heetvelde|20|15,50
    Kasteel van Vollezele|20|15,50
    Kasteel van Herne|25|50
    Kasteel van Bever|25|50
    Kasteel van Ternat=Kasteel Kruikenburg|15|15,50
    Kasteel Kruikenburg|15|15,50
    Kasteel van Wambeek|20|15,50
    Kasteel van Liedekerke|20|50
    Kasteel van Asse|25|50
    Kasteel van Merchtem|20|50
    Kasteel van Wemmel|15|15,50
    Kasteel van Meise|20|50
    Kasteel van Imde|20|15,50
    Kasteel van Wolvertem|20|50
    Kasteel van Oppem|20|50
    Kasteel van Grimbergen=Prinsenkasteel|15|50
    Prinsenkasteel Grimbergen|15|50
    Kasteel van Bever Grimbergen|20|15,50
    Kasteel van Humbeek|20|15,50
    Kasteel van Londerzeel|20|50
    Kasteel van Diepensteyn=Diepensteyn|15|15,50
    Kasteel van Drietoren|20|15,50
    Kasteel van Steenhuffel|20|15,50
    Kasteel van Kapelle-op-den-Bos|25|50
    Kasteel van Zemst|25|50
    Kasteel van Weerde|25|50
    Kasteel van Elewijt=Kasteel Het Steen|15|15,50
    Rubenskasteel Elewijt|15|15,50
    Kasteel van Hofstade|25|50
    Kasteel van Vilvoorde|25|50
    Kasteel van Drie Fonteinen|20|50
    Kasteel van Machelen|25|50
    Kasteel van Diegem|20|50
    Kasteel van Zaventem|20|50
    Kasteel van Sterrebeek|20|15,50
    Kasteel van Wezembeek|20|15,50
    Kasteel van Oppem Wezembeek|20|50
    Kasteel van Kraainem|25|50
    Kasteel van Kortenberg|25|50
    Kasteel van Everberg=Kasteel de Merode|20|15,50
    Kasteel van Meerbeek|25|50
    Kasteel van Erps-Kwerps|25|50
    Kasteel van Tervuren|20|50
    Warandekasteel Tervuren|20|50
    Kasteel Ravenstein|20|15,50
    Kasteel van Vossem|25|50
    Kasteel van Bertem|25|50
    Kasteel van Leefdaal|20|15,50
    Kasteel van Neerijse|20|15,50
    Kasteel van Ottenburg|25|50
    Kasteel van Huldenberg|20|15,50
    Kasteel van Overijse|20|15,50
    Kasteel van Terhulpen=Château de La Hulpe|10|15,50
    Kasteel Solvay|10|15,50
    Kasteel van Hoeilaart|20|15,50
    Kasteel van Arenberg=Kasteel Arenberg|10|15,50
    Kasteel van Heverlee|15|15,50
    Kasteel van Arenberg Leuven|10|15,50
    Kasteel van Ter Elst Leuven|25|50
    Kasteel van Abtskwartier Park|20|50
    Kasteel van Horst=Horst|10|15,50
    Kasteel van Sint-Pieters-Rode|10|15,50
    Kasteel van Linden|20|15,50
    Kasteel van Lubbeek|20|15,50
    Kasteel van Pellenberg|20|15,50
    Kasteel van Bierbeek|25|50
    Kasteel van Korbeek-Lo|20|15,50
    Kasteel van Oud-Heverlee|25|50
    Kasteel van Blanden|25|50
    Kasteel van Haasrode|25|50
    Kasteel van Rotselaar|20|50
    Kasteel van Wezemaal|20|50
    Kasteel van Terheiden=Donjon Ter Heyden|20|15,50
    Kasteel van Aarschot|20|50
    Kasteel van Schoonhoven|20|15,50
    Kasteel van Averbode|20|50
    Kasteel van Zichem=Maagdentoren|15|50
    Maagdentoren Zichem|15|50
    Kasteel van Diest|20|50
    Citadel van Diest|15|50
    Kasteel van Bekkevoort|25|50
    Kasteel van Kortenaken|25|50
    Kasteel van Waanrode|20|15,50
    Kasteel van Glabbeek|25|50
    Kasteel van Kapellen Glabbeek|20|15,50
    Kasteel van Tienen|25|50
    Kasteel van Oorbeek|20|15,50
    Kasteel van Oplinter|20|15,50
    Kasteel van Melkwezer|25|50
    Kasteel van Neerlinter|20|15,50
    Kasteel van Zoutleeuw|25|50
    Kasteel van Dormaal|20|15,50
    Kasteel van Landen|25|50
    Kasteel van Waasmont|20|15,50
    Kasteel van Wange|20|15,50
    Kasteel van Neerwinden|25|50
    Kasteel van Hoegaarden|25|50
    Kasteel van Meldert|20|15,50
    Kasteel van Hélécine=Chateau de Helecine|15|15,50
    Kasteel van Opheylissem|15|15,50
    Kasteel van Jodoigne|20|15,50
    Kasteel van Mélin|20|15,50
    Kasteel van Dongelberg|20|15,50
    Kasteel van Huppaye|20|15,50
    Kasteel van Ramillies|20|15,50
    Kasteel van Perwez|20|50
    Kasteel van Walhain|20|50
    Kasteel van Nil-Saint-Vincent|20|50
    Kasteel van Corroy-le-Grand|20|15,50
    Kasteel van Chaumont-Gistoux|20|15,50
    Kasteel van Bonlez|20|15,50
    Kasteel van Grez-Doiceau|20|50
    Kasteel van Bercuit|20|15,50
    Kasteel van Archennes|20|15,50
    Kasteel van Nethen|20|15,50
    Kasteel van Savenel|20|15,50
    Kasteel van Beauvechain|25|50
    Kasteel van Hamme-Mille|25|50
    Kasteel van Waver=Chateau de Wavre|20|50
    Kasteel van La Bawette|20|15,50
    Kasteel van Limelette|20|50
    Kasteel van Ottignies|20|50
    Kasteel van Rixensart|15|15,50
    Kasteel van Mérode Rixensart|15|15,50
    Kasteel van Genval|20|50
    Kasteel van Rosières|20|15,50
    Kasteel van Ohain|20|15,50
    Kasteel van Lasne|25|50
    Kasteel van Waterloo|20|50
    Kasteel van Argenteuil|15|15,50
    Kasteel van Braine-l'Alleud|25|50
    Kasteel van Braine-le-Château=Kasteelbrakel|15|15,50
    Kasteel van Ittre|20|15,50
    Kasteel van Haut-Ittre|20|15,50
    Kasteel van Tubize|25|50
    Kasteel van Rebecq|25|50
    Kasteel van Quenast|25|50
    Kasteel van Nijvel|25|50
    Kasteel van Baulers|20|15,50
    Kasteel van Bornival|20|15,50
    Kasteel van Seneffe|10|15,50
    Kasteel van Feluy|20|15,50
    Kasteel van Arquennes|20|15,50
    Kasteel van Écaussinnes-Lalaing|15|15,50
    Kasteel van La Follie|20|15,50
    Kasteel van Le Roeulx|15|15,50
    Kasteel van Havré=Château d'Havré|15|15,50
    Kasteel van Hyon|20|15,50
    Kasteel van Aulnois|20|15,50
    Kasteel van Givry|20|15,50
    Kasteel van Harveng|20|15,50
    Kasteel van Boussu|15|15,50
    Kasteel van Hornu|25|50
    Kasteel van Dour|25|50
    Kasteel van Roisin|20|15,50
    Kasteel van Honnelles|25|50
    Kasteel van Montignies-sur-Roc|20|15,50
    Kasteel van Quiévrain|25|50
    Kasteel van Beloeil|10|15,50
    Kasteel van Attre|15|15,50
    Kasteel van Brugelette|20|15,50
    Kasteel van Cambron|20|50
    Kasteel van Lens|25|50
    Kasteel van Jurbise|25|50
    Kasteel van Erbisoeul|20|15,50
    Kasteel van Herchies|20|50
    Kasteel van Bauffe|20|50
    Kasteel van Lombise|20|15,50
    Kasteel van Silly=Chateau de Thoricourt|20|15,50
    Kasteel van Thoricourt|20|15,50
    Kasteel van Edingen|10|15,50
    Kasteelpark Enghien|15|50
    Kasteel van Ath|20|50
    Tour Burbant|15|50
    Kasteel van Moulbaix|20|15,50
    Kasteel van Anvaing|15|15,50
    Kasteel van Frasnes|25|50
    Kasteel van Ellezelles|25|50
    Kasteel van Flobecq|25|50
    Kasteel van Celles Henegouwen|20|50
    Kasteel van Pecq|25|50
    Kasteel van Antoing|15|15,50
    Kasteel van Tournai|20|50
    Kasteel van Froidmont|20|15,50
    Kasteel van Ere|20|15,50
    Kasteel van Rumes|25|50
    Kasteel van Brunehaut|25|50
    Kasteel van Howardries|20|15,50
    Kasteel van Lesdain|20|15,50
    Kasteel van Leuze|25|50
    Kasteel van Péruwelz|25|50
    Kasteel van Bon-Secours|25|50
    Kasteel van Bernissart|25|50
    Kasteel van Harchies|20|50
    Kasteel van Stambruges|25|50
    Kasteel van Ville-Pommeroeul|25|50
    Kasteel van Chimay=Château de Chimay|10|15,50
    Kasteel van Virelles|20|15,50
    Kasteel van Lompret|20|50
    Kasteel van Rance|20|50
    Kasteel van Sivry|25|50
    Kasteel van Beaumont|20|50
    Tour Salamandre=Salamandertoren|15|50
    Kasteel van Barbençon|20|50
    Kasteel van Solre-sur-Sambre|15|15,50
    Kasteel van Thuin|20|50
    Kasteel van Fosteau=Chateau du Fosteau|15|15,50
    Kasteel van Ragnies|20|50
    Kasteel van Lobbes|25|50
    Kasteel van Aulne|20|50
    Kasteel van Ham-sur-Heure|15|15,50
    Kasteel van Nalinnes|25|50
    Kasteel van Jamioulx|25|50
    Kasteel van Monceau-sur-Sambre|15|15,50
    Kasteel van Charleroi|25|50
    Kasteel van Trazegnies|15|15,50
    Kasteel van Gouy-lez-Piéton|20|15,50
    Kasteel van Courcelles|25|50
    Kasteel van Farciennes|20|50
    Kasteel van Aiseau|20|15,50
    Kasteel van Presles|20|15,50
    Kasteel van Fleurus|20|50
    Kasteel van Wanfercée-Baulet|20|15,50
    Kasteel van Bois-Seigneur-Isaac|15|15,50
    Kasteel van Corroy-le-Château|10|15,50
    Kasteel van Gembloux|20|50
    Kasteel van Grand-Leez|20|15,50
    Kasteel van Fernelmont|15|15,50
    Kasteel van Franc-Waret|15|15,50
    Kasteel van Hingeon|20|15,50
    Kasteel van Bierwart|20|15,50
    Kasteel van Andenne|20|50
    Kasteel van Seilles|20|15,50
    Kasteel van Sclayn|20|50
    Kasteel van Bonneville|20|15,50
    Kasteel van Thon|20|15,50
    Kasteel van Samson=Forteresse de Samson|20|50
    Kasteel van Haltinne|15|15,50
    Kasteel van Gesves|20|15,50
    Kasteel van Ohey|20|15,50
    Kasteel van Goesnes|20|15,50
    Kasteel van Sorée|20|15,50
    Kasteel van Courrière|20|15,50
    Kasteel van Assesse|20|15,50
    Kasteel van Crupet|15|15,50
    Kasteel van Spontin|15|15,50
    Kasteel van Durnal|25|50
    Kasteel van Yvoir|20|50
    Kasteel van Montaigle|15|50
    Kasteel van Falaën|20|15,50
    Kasteel van Denée|20|15,50
    Kasteel van Maredret|25|50
    Kasteel van Warnant|20|15,50
    Kasteel van Anhée|20|50
    Kasteel van Godinne|20|15,50
    Kasteel van Rouillon|20|15,50
    Kasteel van Profondeville|25|50
    Kasteel van Wépion|25|50
    Kasteel van Dave|15|15,50
    Kasteel van Namur=Chateau de Namur|15|15,50
    Kasteel van Flawinne|20|15,50
    Kasteel van Floreffe|20|50
    Kasteel van Soye|20|15,50
    Kasteel van Spy|25|50
    Kasteel van Balâtre|20|15,50
    Kasteel van Mazy|20|15,50
    Kasteel van Sombreffe|15|15,50
    Kasteel van Ligny|20|15,50
    Kasteel van Tongrinne|20|15,50
    Kasteel van Mettet|25|50
    Kasteel van Biesme|20|15,50
    Kasteel van Bambois|25|50
    Kasteel van Saint-Gérard|25|50
    Kasteel van Furnaux|25|50
    Kasteel van Florennes|15|15,50
    Kasteel van Morialmé|20|15,50
    Kasteel van Thy-le-Château|15|15,50
    Kasteel van Walcourt|20|50
    Kasteel van Silenrieux|25|50
    Kasteel van Cerfontaine|25|50
    Kasteel van Senzeille|20|15,50
    Kasteel van Philippeville|20|50
    Kasteel van Roly|20|15,50
    Kasteel van Fagnolle|15|50
    Kasteel van Dourbes=Chateau de Haute-Roche|20|50
    Haute-Roche Dourbes|20|50
    Kasteel van Nismes|25|50
    Kasteel van Vierves-sur-Viroin|15|15,50
    Kasteel van Treignes|20|15,50
    Kasteel van Couvin|25|50
    Kasteel van Mariembourg|20|50
    Kasteel van Petigny|25|50
    Kasteel van Oignies|25|50
    Kasteel van Viroinval|25|50
    Kasteel van Rochefort|15|50
    Kasteel van Lavaux-Sainte-Anne|10|15,50
    Kasteel van Han-sur-Lesse|25|50
    Kasteel van Villers-sur-Lesse|20|15,50
    Kasteel van Vêves|10|15,50
    Kasteel van Noisy=Chateau Miranda|20|50
    Château Miranda|20|50
    Kasteel van Ciergnon|15|50
    Kasteel van Fenffe|20|50
    Kasteel van Celles|20|15,50
    Kasteel van Houyet|25|50
    Kasteel van Custinne|20|15,50
    Kasteel van Beauraing|20|50
    Kasteel van Javingue|20|50
    Kasteel van Vonêche|20|15,50
    Kasteel van Gedinne|25|50
    Kasteel van Vencimont|25|50
    Kasteel van Orchimont|20|50
    Kasteel van Vresse-sur-Semois|25|50
    Kasteel van Bohan|25|50
    Kasteel van Bouillon|10|15,50
    Kasteel van Herbeumont|15|50
    Kasteel van Chiny|20|50
    Kasteel van Florenville|20|50
    Kasteel van Orval|20|50
    Kasteel van Jamoigne=Chateau du Faing|15|15,50
    Château du Faing|15|15,50
    Kasteel van Montquintin|15|50
    Kasteel van Latour|20|15,50
    Kasteel van Ethe|20|50
    Kasteel van Virton|25|50
    Kasteel van Habay|20|50
    Kasteel van Le Pont d'Oye=Chateau du Pont d'Oye|15|15,50
    Kasteel van Les Forges|20|15,50
    Kasteel van Arlon|20|50
    Kasteel van Guirsch|20|15,50
    Kasteel van Clairefontaine|20|50
    Kasteel van Autelbas|20|15,50
    Kasteel van Attert|25|50
    Kasteel van Neufchâteau|20|50
    Kasteel van Bertrix|25|50
    Kasteel van Paliseul|25|50
    Kasteel van Redu|25|50
    Kasteel van Mirwart|15|15,50
    Kasteel van Saint-Hubert|20|50
    Kasteel van Awenne|25|50
    Kasteel van Bastogne|20|50
    Kasteel van Isle-la-Hesse|20|15,50
    Kasteel van Sibret|25|50
    Kasteel van Vaux-sur-Sûre|25|50
    Kasteel van Tavigny|20|15,50
    Kasteel van Houffalize|20|50
    Kasteel van La Roche-en-Ardenne|10|15,50
    Kasteel van Beausaint|20|15,50
    Kasteel van Rendeux|20|15,50
    Kasteel van Hotton|20|50
    Kasteel van Ny|20|15,50
    Kasteel van Deulin|15|15,50
    Kasteel van Durbuy|10|15,50
    Kasteel van Bomal|20|15,50
    Kasteel van Wéris|20|15,50
    Kasteel van Izier|20|50
    Kasteel van Vieuxville=Chateau de Logne|15|50
    Kasteel van Vielsalm|20|50
    Kasteel van Salmchâteau|20|50
    Kasteel van Farnières|20|15,50
    Kasteel van Gouvy|25|50
    Kasteel van Cherain|25|50
    Koninklijk Paleis Brussel=Palais Royal Bruxelles|10|15,50
    Kasteel van Laken=Koninklijk Paleis Laken|10|50
    Paleis van de Natie=Palais de la Nation|10|50
    Egmontpaleis=Palais d'Egmont|15|50
    Paleis van Karel van Lotharingen|15|50
    Coudenbergpaleis=Coudenberg|15|50
    Kasteel Karreveld|15|15,50
    Kasteel van Rivieren|20|15,50
    Kasteel van Hertoginnedal=Val Duchesse|15|50
    Kasteel van Stuyvenberg=Stuyvenberg|15|50
    Stocletpaleis=Palais Stoclet|15|50
    Kasteel van Malou|15|15,50
    Kasteel van Woluwe|20|50
    Kasteel van Jette|25|50
    Kasteel van de Drietoren|20|50
  `, [], 50, {
    land: "België",
    continent: "EU"
  });

  /* ==========================================================
     137. CONTROLE VAN PROVINCIE- EN LANDGRENZEN

     Grensoverschrijdende gebieden mogen in
     meerdere landen of provincies voorkomen.
     Uitsluitend duidelijke verkeerde
     landkoppelingen worden hier verwijderd.
  ========================================================== */

  const duidelijkeLandCorrectiesV10 = [
    ["Zwillbrocker Venn","Nederland"],
    ["Hunsrück","Nederland"],
    ["Katsberg","België"],
    ["Kasteel van Vianden","België"],
    ["Kasteel van Clervaux België","België"],
    ["Kasteel van Hoensbroek grensgebied","België"],
    ["Kasteel Beusdael","Nederland"],
    ["Kasteel van Horne","België"]
  ];

  for (const [naam,verkeerdLand] of duidelijkeLandCorrectiesV10) {

    const kandidaten = [...zoekAlle(naam)];

    for (const record of kandidaten) {

      if (
        record.metadata &&
        record.metadata.land === verkeerdLand
      ) {

        records.delete(record.id);

      }

    }

  }

  /* ==========================================================
     138. CORRECTIE VAN PROVINCIES

     Alleen records corrigeren waarvan de
     exacte naam en het land overeenkomen.
  ========================================================== */

  const natuurProvincieCorrectiesV10 = [
    ["Kadoelerbos","Nederland","Flevoland"],
    ["Voorsterbos Overijssel","Nederland","Flevoland"],
    ["Kwegt=De Kwegt","Nederland","Limburg"],
    ["De Braak Eelde","Nederland","Drenthe"],
    ["Quintusbos","Nederland","Drenthe"],
    ["Appèlbergen","Nederland","Groningen"],
    ["Noordlaarderbos","Nederland","Groningen"],
    ["Bennekomse Meent","Nederland","Gelderland"],
    ["De Hel","Nederland","Utrecht"],
    ["Blauwe Hel","Nederland","Utrecht"],
    ["Mookerplas","Nederland","Limburg"],
    ["Havelterberg","Nederland","Drenthe"],
    ["Weerterbos","Nederland","Limburg"],
    ["Heidsche Peel","Nederland","Limburg"],
    ["Mariapeel","Nederland","Limburg"],
    ["Deurnsche Peel","Nederland","Noord-Brabant"],
    ["Hugterheide","Nederland","Noord-Brabant"],
    ["Markiezaatsmeer","Nederland","Noord-Brabant"],
    ["Balgoyse Waarden","Nederland","Gelderland"],
    ["Het Vinne","België","Vlaams-Brabant"],
    ["Dassenaarde","België","Vlaams-Brabant"],
    ["Domaine de Bérinzenne","België","Luik"],
    ["Rochers du Bieley","België","Luik"],
    ["Parc naturel des Deux Ourthes","België","Luxemburg"],
    ["Parc naturel de la Vallée de l'Attert","België","Luxemburg"],
    ["Parc naturel des Sources","België","Luik"],
    ["Roche à Frêne","België","Luxemburg"],
    ["Bois de Grimbiémont","België","Luxemburg"],
    ["Raspaillebos","België","Oost-Vlaanderen"],
    ["Tiegemberg","België","West-Vlaanderen"],
    ["Kasteel van Heks","België","Limburg"],
    ["Kasteel van Hamal","België","Limburg"],
    ["Kasteel van Wanne","België","Luik"],
    ["Kasteel van Poeke","België","Oost-Vlaanderen"]
  ];

  for (
    const [naam,land,provincie]
    of natuurProvincieCorrectiesV10
  ) {

    for (const record of zoekAlle(naam)) {

      if (
        record.metadata &&
        record.metadata.land === land
      ) {

        record.metadata.provincie = provincie;

      }

    }

  }

  /* ==========================================================
     139. OPSCHONEN VERWIJDERDE INDEXVERWIJZINGEN
  ========================================================== */

  for (const [naam,ids] of naamIndex.entries()) {

    for (const id of [...ids]) {

      if (!records.has(id)) {

        ids.delete(id);

      }

    }

    if (ids.size === 0) {

      naamIndex.delete(naam);

    }

  }

  /* ==========================================================
     140. CONTROLE VAN NATUURGEBIEDEN
  ========================================================== */

  verwachtGeldig(36, `
    Veluwe;
    Biesbosch;
    Weerribben-Wieden;
    Hoge Veluwe;
    Veluwezoom;
    Oostvaardersplassen;
    Naardermeer;
    Schoorlse Duinen;
    Amsterdamse Waterleidingduinen;
    Utrechtse Heuvelrug;
    Kootwijkerzand;
    Sallandse Heuvelrug;
    Lemelerberg;
    Buurserzand;
    Springendal;
    Bargerveen;
    Dwingelderveld;
    Drents-Friese Wold;
    Fochteloërveen;
    Lauwersmeer;
    Boschplaat;
    Groote Peel;
    Maasduinen;
    Meinweg;
    Brunssummerheide;
    Sint Pietersberg;
    Savelsbos;
    Maashorst;
    Kampina;
    Strabrechtse Heide;
    Mastbos;
    Brabantse Wal;
    Het Zwin;
    Hoge Venen;
    Hoge Kempen;
    Bosland;
    Kalmthoutse Heide;
    Zoniënwoud;
    Hallerbos;
    Meerdaalwoud;
    Muziekbos;
    Kluisbos;
    Bourgoyen-Ossemeersen;
    Lommelse Sahara;
    De Wijers;
    Duinengordel;
    Ninglinspo;
    Fondry des Chiens;
    Forêt d'Anlier
  `);

  verwachtOngeldig(36, `
    Auto;
    Computer;
    Olifant;
    Fiets;
    Voetbal;
    Tafel
  `);

  /* ==========================================================
     141. CONTROLE BEKENDE GROTANTWOORDEN
  ========================================================== */

  verwachtGeldig(44, `
    Grotten van Han;
    Grottes de Han;
    Grotten van Remouchamps;
    Grotten van Hotton;
    Grotten van Dinant;
    La Merveilleuse;
    Grotten van Neptune;
    Grotten van Comblain-au-Pont;
    Grotten van Spy;
    Grotten van Goyet
  `);

  /* ==========================================================
     142. BEKENDE BEZIENSWAARDIGHEDEN CONTROLEREN
  ========================================================== */

  verwachtGeldig(50, `
    Muiderslot;
    Paleis Het Loo;
    Slot Loevestein;
    Kasteel De Haar;
    Kasteel Hoensbroek;
    Kasteel Doorwerth;
    Kasteel Twickel;
    Paleis Soestdijk;
    Kinderdijk;
    Waddenzee;
    Schokland;
    Amsterdamse Grachtengordel;
    Van Nellefabriek;
    Woudagemaal;
    Rietveld Schröderhuis;
    Gravensteen;
    Atomium;
    Grote Markt Brussel;
    Belfort van Brugge;
    Belfort van Gent;
    Kasteel van Bouillon;
    Kasteel van Gaasbeek;
    Alden Biesen;
    Kasteel van Freyr;
    Kasteel van Modave;
    Kasteel van Reinhardstein;
    Grotten van Han;
    Watervallen van Coo;
    Signal de Botrange;
    Baraque de Fraiture;
    Kemmelberg
  `);

  /* ==========================================================
     143. SELECTIE VAN EXTRA RAKETANTWOORDEN

     Alleen bestaande records met een geldige
     koppeling worden als raket aangemerkt.
  ========================================================== */

  const natuurRakettenV10 = [

    ["Schobbejakshoogte","natuurgebied",36],
    ["Kiekenberg","natuurgebied",36],
    ["Van Oordt's Mersken","natuurgebied",36],
    ["Lentsche Veen","natuurgebied",36],
    ["Holmers-Halkenbroek","natuurgebied",36],
    ["Lettelberterpetten","natuurgebied",36],
    ["Peazemerlannen","natuurgebied",36],
    ["Kooispleklid","natuurgebied",36],
    ["Koornmolengat","natuurgebied",36],
    ["Berkenwoudse Boezem","natuurgebied",36],
    ["Mijzenpolder","natuurgebied",36],
    ["Nollenland van Abbestede","natuurgebied",36],
    ["Hertenkamp Delft","natuurgebied",36],
    ["Schoorkuilen","natuurgebied",36],
    ["Oeffelter Meent","natuurgebied",36],
    ["Tungelerwallen","natuurgebied",36],
    ["Meelbergsven","natuurgebied",36],
    ["Delleboersterheide","natuurgebied",36],
    ["Schaopedobbe","natuurgebied",36],
    ["Hegewiersterfjild","natuurgebied",36],
    ["Mokkebank","natuurgebied",36],
    ["Skrins","natuurgebied",36],
    ["Skrok","natuurgebied",36],
    ["Fange aux Mochettes","natuurgebied",36],
    ["Fange de Sacrawé","natuurgebied",36],
    ["Tösch-Langeren","natuurgebied",36],
    ["Schorisgat","natuurgebied",36],
    ["Vorsdonkbos-Turfputten","natuurgebied",36],
    ["Eikelberg","natuurgebied",36],
    ["Wijvenheide","natuurgebied",36],
    ["Saleghem Krekengebied","natuurgebied",36],
    ["Drijdijck","natuurgebied",36],
    ["Romboutswerve","natuurgebied",36],
    ["Viconia Kleiputten","natuurgebied",36],
    ["Paelsteenpanne","natuurgebied",36],
    ["Garzebekeveld","natuurgebied",36],
    ["Tienne Breumont","natuurgebied",36],
    ["Fagne de la Poleur","natuurgebied",36],
    ["Brackvenn","natuurgebied",36],
    ["Hohnbachtal","natuurgebied",36],
    ["Kutenhart","natuurgebied",36],
    ["Grotte de la Belle Roche","grot",44],
    ["Grotte de Noû Bleû","grot",44],
    ["Trou de la Naulette","grot",44],
    ["Grotte du Coléoptère","grot",44],
    ["Chantoir de Sécheval","grot",44]

  ];

  for (
    const [naam,type,vraagnummer]
    of natuurRakettenV10
  ) {

    const kandidaten = zoekAlle(naam).filter(record =>

      record.type === type

    );

    if (kandidaten.length > 0) {

      maakRaket(
        naam,
        type,
        vraagnummer
      );

    }

  }

  /* ==========================================================
     144. VOORBEREIDING OP DE VOLGENDE GEOGRAFISCHE REGIO

     Nederland en België zijn uitgebreid
     met provincies, steden, dorpen, wateren,
     natuurgebieden en bezienswaardigheden.

     Hierna volgt de internationale uitbreiding.

     De hoofdstructuur wordt nog niet afgesloten.
  ========================================================== */

  console.log(
    "[QuizBallon V10] Nederland en België geregistreerd."
  );

  /* ==========================================================
     EINDE DEEL 2C
     VOLGEND ONDERDEEL: 145

     QUIZBALLON V10.0 - AARDRIJKSKUNDE
     DEEL 3 - INTERNATIONALE AARDRIJKSKUNDE
  ========================================================== */
   /* ==========================================================
     145. SPANJE - STEDEN EN TOERISTISCHE BESTEMMINGEN
  ========================================================== */

  registreerSteden("Spanje","EU", `
    Madrid|10|15,18,50
    Barcelona|10|15,17,18,24,50
    Valencia|15|15,17,24,50
    Sevilla=Seville|15|15,16,50
    Málaga=Malaga|15|15,17,24,50
    Bilbao|20|15,16,50
    Granada|20|15,50
    Córdoba=Cordoba|20|15,16,50
    Alicante=Alacant|20|15,17,24,50
    Zaragoza=Zaragoza|25|16,50
    Murcia|25|16,50
    Valladolid|30|16,50
    Salamanca|25|15,16,50
    Toledo|25|15,16,50
    Burgos|35|16,50
    León=Leon|35|50
    Segovia|30|15,50
    Ávila=Avila|35|50
    Pamplona=Iruña|25|16,50
    San Sebastián=Donostia|20|15,17,24,50
    Santander|25|17,24,50
    Oviedo|30|50
    Gijón=Gijon|30|17,24,50
    A Coruña=La Coruña=La Coruna|30|17,50
    Vigo|25|17,24,50
    Santiago de Compostela|20|15,50
    Lugo|40|16,50
    Ourense=Orense|40|16,50
    Pontevedra|40|16,50
    Ferrol|45|17,50
    Cáceres=Caceres|35|50
    Badajoz|35|16,50
    Mérida=Merida|35|16,50
    Huelva|30|17,50
    Cádiz=Cadiz|20|15,17,24,50
    Jerez de la Frontera=Jerez|25|50
    Almería=Almeria|25|17,24,50
    Jaén=Jaen|35|50
    Marbella|15|15,17,24,50
    Estepona|25|17,24,50
    Fuengirola|20|17,24,50
    Torremolinos|20|15,17,24,50
    Benalmádena=Benalmadena|25|17,24,50
    Nerja|25|17,24,50
    Torrox|40|17,24,50
    Motril|40|17,24,50
    Almuñécar=Almunecar|35|17,24,50
    Salobreña=Salobrena|45|17,24,50
    Ronda|25|15,50
    Antequera|35|50
    Mijas|30|50
    Coín=Coin|50|50
    Alhaurín el Grande|55|50
    Alhaurín de la Torre|55|
    Vélez-Málaga|45|50
    Frigiliana|40|50
    Cómpeta=Competa|55|50
    Casares|45|50
    Manilva|45|17,24,50
    San Pedro de Alcántara|40|17,24,50
    La Línea de la Concepción|40|17,50
    Algeciras|30|17,50
    Tarifa|25|17,24,50
    Barbate|35|17,24,50
    Zahara de los Atunes|40|17,24,50
    Conil de la Frontera|35|17,24,50
    Chiclana de la Frontera|35|17,50
    San Fernando|40|17,50
    Puerto Real|45|17,50
    El Puerto de Santa María|35|17,24,50
    Rota|35|17,24,50
    Chipiona|35|17,24,50
    Sanlúcar de Barrameda|35|17,24,50
    Arcos de la Frontera|40|50
    Medina Sidonia|45|50
    Vejer de la Frontera|35|50
    Grazalema|45|50
    Zahara de la Sierra|45|50
    Ubrique|45|50
    Olvera|50|50
    Setenil de las Bodegas|40|50
    El Bosque|55|50
    Algodonales|55|50
    Bornos|55|50
    Espera|65|
    Villamartín|55|
    Puerto Serrano|65|
    Ayamonte|35|16,17,50
    Isla Cristina|40|17,24,50
    Punta Umbría|35|17,24,50
    Lepe|40|50
    Cartaya|45|50
    El Rompido|45|17,24,50
    Mazagón= Mazagon|45|17,24,50
    Matalascañas=Matalascanas|40|17,24,50
    Almonte|45|50
    El Rocío=El Rocio|35|50
    Moguer|45|50
    Palos de la Frontera|40|50
    Niebla|50|50
    Valverde del Camino|55|
    Aracena|40|50
    Jabugo|45|50
    Cortegana|55|50
    Aroche|60|50
    Alájar=Alajar|55|50
    Almonaster la Real|50|50
    Galaroza|60|50
    Fuenteheridos|60|50
    Castaño del Robledo|65|50
    Linares|35|50
    Úbeda=Ubeda|35|50
    Baeza|35|50
    Andújar=Andujar|40|16,50
    Martos|45|
    Alcalá la Real|40|50
    Cazorla|35|50
    La Iruela|50|50
    Quesada|50|50
    Huelma|55|
    Jódar=Jodar|55|
    Mancha Real|55|
    Mengíbar=Mengibar|55|
    Bailén=Bailen|45|50
    Guarromán=Guarroman|60|
    La Carolina|50|
    Santa Elena|55|50
    Vilches|60|
    Sabiote|50|50
    Torreperogil|55|
    Villacarrillo|55|
    Villanueva del Arzobispo|55|
    Beas de Segura|55|50
    Segura de la Sierra|45|50
    Orcera|60|50
    Hornos|55|50
    Santiago de la Espada|60|50
    Pozo Alcón=Pozo Alcon|55|50
    Hinojares|65|50
    Guadix|35|50
    Baza|40|50
    Huéscar=Huescar|50|50
    Puebla de Don Fadrique|55|50
    Orce|50|50
    Galera|50|50
    Castilléjar=Castillejar|60|
    Benamaurel|55|
    Cúllar=Cullar|55|
    Caniles|55|
    Zújar=Zujar|55|50
    Freila|60|50
    Gorafe|50|50
    Purullena|50|50
    La Calahorra|45|50
    Alquife|55|
    Jérez del Marquesado|55|50
    Cogollos de Guadix|60|
    Dólar=Dolar|65|
    Huéneja=Hueneja|60|
    Ferreira|60|
    Lanteira|60|
    Órgiva=Orgiva|40|50
    Lanjarón=Lanjaron|35|50
    Pampaneira|40|50
    Bubión=Bubion|45|50
    Capileira|40|50
    Trevélez=Trevelez|40|50
    Pitres|50|50
    Pórtugos=Portugos|55|50
    Busquístar=Busquistar|60|50
    Cádiar=Cadiar|55|50
    Yátor=Yator|65|
    Yegen|55|50
    Válor=Valor|55|50
    Ugíjar=Ugijar|50|50
    Murtas|60|
    Turón=Turon|65|
    Albondón=Albondon|60|
    Albuñol=Albunol|50|50
    Sorvilán=Sorvilan|60|50
    Polopos|55|50
    Rubite|65|
    Castell de Ferro|45|17,24,50
    Calahonda|40|17,24,50
    Carchuna|50|17,24,50
    Torrenueva Costa|45|17,24,50
    La Mamola|50|17,24,50
    El Pozuelo|55|17,24,50
    La Rábita=La Rabita|50|17,24,50
    Adra|40|17,24,50
    El Ejido|35|50
    Roquetas de Mar|25|17,24,50
    Aguadulce|30|17,24,50
    Almerimar|35|17,24,50
    Balerma|45|17,24,50
    Balanegra|50|17,24,50
    Vícar=Vicar|45|
    La Mojonera|55|
    Berja|45|50
    Dalías=Dalias|50|50
    Fondón=Fondon|55|50
    Laujar de Andarax|50|50
    Paterna del Río|60|50
    Bayárcal=Bayarcal|65|50
    Alcolea|60|50
    Canjáyar=Canjayar|55|50
    Ohanes|55|50
    Padules|60|50
    Almócita=Almocita|65|50
    Beires|65|50
    Ragol|65|
    Instinción=Instincion|65|
    Íllar=Illar|65|
    Bentarique|65|
    Terque|65|50
    Alhabia|60|
    Santa Cruz de Marchena|65|
    Alboloduy|60|50
    Nacimiento|65|
    Gérgal=Gergal|50|50
    Tabernas|35|50
    Sorbas|40|50
    Níjar=Nijar|35|50
    San José Almería=San José (Almería)|30|17,24,50
    Las Negras|35|17,24,50
    Agua Amarga|35|17,24,50
    Rodalquilar|40|50
    Isleta del Moro|45|17,24,50
    Carboneras|30|17,24,50
    Mojácar=Mojacar|25|17,24,50
    Garrucha|35|17,24,50
    Vera|30|50
    Villaricos|40|17,24,50
    Cuevas del Almanzora|40|50
    Pulpí=Pulpi|40|50
    San Juan de los Terreros|35|17,24,50
    Huércal-Overa|40|
    Albox|40|
    Olula del Río|45|
    Macael|45|50
    Purchena|50|50
    Serón=Seron|50|50
    Tíjola=Tijola|55|
    Armuña de Almanzora|65|
    Bayarque|65|
    Bacares|60|50
    Sierro|65|
    Suflí=Sufli|65|
    Lúcar=Lucar|60|
    Somontín=Somontin|65|
    Urrácal=Urracal|65|
    Partaloa|60|
    Oria|55|50
    Chirivel|60|
    Vélez-Rubio|45|50
    Vélez-Blanco|45|50
    María Almería|55|50
  `, [], 55);

  /* ==========================================================
     146. SPANJE - COSTA BLANCA EN MURCIA
  ========================================================== */

  registreerSteden("Spanje","EU", `
    Benidorm|10|15,17,24,50
    Torrevieja|20|17,24,50
    Calpe=Calp|20|17,24,50
    Denia=Dénia|20|17,24,50
    Jávea=Xàbia=Javea|20|17,24,50
    Altea|20|17,24,50
    Villajoyosa=La Vila Joiosa|25|17,24,50
    Elche=Elx|20|50
    Santa Pola|25|17,24,50
    Guardamar del Segura|25|17,24,50
    Pilar de la Horadada|35|50
    Torre de la Horadada|35|17,24,50
    Orihuela|25|16,50
    Orihuela Costa|30|17,24,50
    La Zenia|35|17,24,50
    Cabo Roig|35|17,24,50
    Campoamor|35|17,24,50
    Mil Palmeras|40|17,24,50
    Punta Prima|35|17,24,50
    La Mata|30|17,24,50
    Ciudad Quesada|35|50
    Rojales|35|16,50
    Benijófar=Benijofar|40|50
    Formentera del Segura|45|16,50
    San Fulgencio|40|50
    Daya Nueva|50|
    Daya Vieja|55|
    Dolores Alicante|45|
    Catral|40|
    Almoradí=Almoradi|35|
    Algorfa|40|50
    Benejúzar=Benejuzar|50|16
    Jacarilla|50|
    Bigastro|45|
    Redován=Redovan|45|
    Cox|45|
    Granja de Rocamora|55|
    Callosa de Segura|40|
    Rafal|50|
    Benferri|55|
    Albatera|40|
    Crevillent=Crevillente|30|50
    Aspe|35|50
    Hondón de las Nieves|40|50
    Hondón de los Frailes|45|50
    Monforte del Cid|40|
    Novelda|35|50
    Elda|30|
    Petrer|35|50
    Sax|40|50
    Villena|30|50
    Biar|40|50
    Beneixama|50|
    Cañada Alicante|55|
    Campo de Mirra|55|
    Banyeres de Mariola|40|50
    Bocairent|35|50
    Alcoy=Alcoi|25|50
    Cocentaina|35|50
    Muro de Alcoy|40|
    Agres|45|50
    Alfafara|50|50
    Planes|50|50
    Benilloba|50|50
    Gorga|60|
    Balones|60|
    Benasau|60|
    Ares del Bosque|65|
    Penàguila=Penaguila|55|50
    Alcoleja|55|50
    Sella|45|50
    Relleu|45|50
    Orxeta=Orcheta|50|50
    Finestrat|30|50
    Polop|35|50
    La Nucía=La Nucia|30|50
    Alfaz del Pi=L'Alfàs del Pi|30|50
    Albir=El Albir|25|17,24,50
    Callosa d'en Sarrià|35|50
    Tàrbena=Tarbena|45|50
    Bolulla|50|50
    Guadalest=El Castell de Guadalest|25|15,50
    Benimantell|45|50
    Beniardà=Beniarda|50|50
    Benifato|55|50
    Confrides|50|50
    Benissa|30|50
    Teulada|30|50
    Moraira|20|17,24,50
    Benitachell=El Poble Nou de Benitatxell|35|50
    Gata de Gorgos|35|50
    Pedreguer|35|50
    Ondara|35|
    El Verger=Vergel|40|50
    Els Poblets|40|17,50
    Beniarbeig|45|
    Sanet y Negrals|50|
    Benimeli|55|
    Ràfol d'Almúnia|55|
    Sagra|55|
    Tormos|55|
    Orba|35|50
    Murla|50|50
    Benigembla=Benichembla|50|50
    Parcent|40|50
    Alcalalí=Alcalali|40|50
    Jalón=Xaló=Jalon|30|50
    Llíber=Lliber|45|50
    Senija|50|50
    Benidoleig|40|50
    Pego|30|50
    Adsubia=L'Atzúbia|50|50
    Forna|55|50
    Castell de Castells|50|50
    Benimassot|60|
    Tollos|65|
    Facheca=Fageca|60|
    Famorca|60|
    Cartagena|20|15,17,50
    Lorca|25|50
    Águilas=Aguilas|25|17,24,50
    Mazarrón=Mazarron|25|50
    Puerto de Mazarrón|25|17,24,50
    Bolnuevo|35|17,24,50
    Isla Plana|40|17,24,50
    La Azohía=La Azohia|40|17,24,50
    Cabo de Palos|25|17,24,50
    La Manga=La Manga del Mar Menor|20|17,24,50
    Los Alcázares=Los Alcazares|25|17,24,50
    San Javier|30|50
    Santiago de la Ribera|30|17,24,50
    San Pedro del Pinatar|30|17,50
    Lo Pagán=Lo Pagan|35|17,24,50
    Torre-Pacheco|35|
    Fuente Álamo=Fuente Alamo|40|
    Balsicas|40|
    Sucina|45|50
    Roldán=Roldan|40|
    Pozo Estrecho|45|
    La Palma Cartagena|45|
    El Algar|40|
    Los Belones|40|50
    Portmán=Portman|40|17,50
    La Unión=La Union|35|50
    Llano del Beal|50|
    El Estrecho de San Ginés|55|
    Alhama de Murcia|30|50
    Totana|30|50
    Aledo|40|50
    Librilla|40|
    Alcantarilla|30|
    Las Torres de Cotillas|35|
    Molina de Segura|25|16
    Alguazas|40|
    Ceutí=Ceuti|40|
    Lorquí=Lorqui|40|
    Archena|30|16,50
    Villanueva del Río Segura|45|16,50
    Ulea|50|16,50
    Ojós=Ojos|50|16,50
    Ricote|40|50
    Blanca|35|16,50
    Abarán=Abaran|35|16,50
    Cieza|30|16,50
    Calasparra|35|50
    Moratalla|35|50
    Caravaca de la Cruz|25|50
    Cehegín=Cehegin|35|50
    Bullas|35|50
    Mula|35|50
    Pliego|40|50
    Campos del Río|45|
    Albudeite|50|
    Fortuna|35|50
    Abanilla|40|50
    Yecla|30|50
    Jumilla|30|50
    Puerto Lumbreras|35|
  `, [], 55);

  /* ==========================================================
     147. SPANJE - VALENCIA EN CASTELLÓN
  ========================================================== */

  registreerSteden("Spanje","EU", `
    Gandia=Gandía|20|17,24,50
    Cullera|25|17,24,50
    Oliva|25|17,24,50
    Sueca|35|50
    Tavernes de la Valldigna|35|17,24,50
    Xeraco=Jaraco|40|17,24,50
    Xeresa=Jeresa|45|
    Daimús=Daimus|40|17,24,50
    Guardamar de la Safor|45|17,24,50
    Miramar Valencia|40|17,24,50
    Piles Valencia|40|17,24,50
    Bellreguard|40|17,24,50
    Palmera|50|
    Almoines|50|
    Beniarjó=Beniarjo|50|
    Beniflá=Benifla|55|
    Potries|50|50
    Rafelcofer|50|
    L'Alqueria de la Comtessa|50|
    La Font d'en Carròs|45|50
    Ador|45|50
    Palma de Gandía|50|50
    Real de Gandía|50|
    Benirredrà=Benirredra|50|
    Beniopa|50|
    Marxuquera|50|50
    Barx|45|50
    Simat de la Valldigna|45|50
    Benifairó de la Valldigna|50|50
    Alzira=Alcira|30|16,50
    Carcaixent=Carcagente|35|50
    Algemesí=Algemesi|35|50
    Alberic|40|
    Benifaió=Benifayo|40|
    Almussafes=Almusafes|40|
    Sollana|45|50
    Alginet|40|
    Carlet|35|
    Catadau|45|
    Llombai|45|50
    Alfarp|50|
    Montroy=Montroi|45|
    Real Valencia|50|
    Montserrat Valencia|40|
    Turís=Turis|40|50
    Godelleta|45|
    Chiva|35|50
    Cheste|35|50
    Buñol=Bunol|25|15,50
    Yátova=Yatova|45|50
    Macastre|45|50
    Alborache|45|50
    Siete Aguas|45|50
    Requena|30|50
    Utiel|35|50
    Caudete de las Fuentes|50|50
    Venta del Moro|45|50
    Villargordo del Cabriel|50|50
    Camporrobles|50|50
    Fuenterrobles|55|
    Sinarcas|50|50
    Chera|45|50
    Sot de Chera|50|50
    Chulilla|35|50
    Losa del Obispo|50|
    Bugarra|45|16,50
    Gestalgar|45|16,50
    Pedralba|40|16,50
    Villar del Arzobispo|45|50
    Casinos|40|
    Llíria=Liria|30|50
    Benaguasil|35|
    Benisanó=Benisano|45|50
    La Pobla de Vallbona|35|
    L'Eliana=La Eliana|30|
    Riba-roja de Túria|35|16
    Vilamarxant=Villamarchante|40|16
    Bétera=Betera|35|
    Náquera=Naquera|40|50
    Serra Valencia|40|50
    Olocau|45|50
    Marines|45|
    Gátova=Gatova|50|50
    Sagunto=Sagunt|25|50
    Puerto de Sagunto|25|17,24,50
    Canet d'en Berenguer|35|17,24,50
    Puçol=Puzol|30|50
    El Puig|30|50
    Pobla de Farnals|35|17,24,50
    Massamagrell|35|
    Museros|40|
    Albuixech=Albuixec|40|
    Meliana|35|
    Foios|40|
    Albalat dels Sorells|45|
    Alboraya=Alboraia|25|17,24,50
    Port Saplaya|30|17,24,50
    Tavernes Blanques|35|
    Almàssera=Almassera|40|
    Bonrepòs i Mirambell|45|
    Vinalesa|45|
    Moncada=Montcada|30|
    Alfara del Patriarca|45|
    Rocafort|35|
    Godella|30|
    Burjassot=Burjasot|30|
    Paterna|25|
    Manises|25|
    Quart de Poblet|30|
    Mislata|30|
    Xirivella=Chirivella|30|
    Aldaia=Aldaya|30|
    Alaquàs=Alaquas|30|
    Torrent=Torrente|25|
    Picanya=Picaña|35|
    Paiporta|30|
    Benetússer=Benetusser|35|
    Alfafar|30|
    Sedaví=Sedavi|35|
    Massanassa|35|
    Catarroja|30|50
    Albal|35|
    Beniparrell|40|
    Silla|30|50
    Alcàsser=Alcacer|35|
    Picassent=Picasent|30|
    Xàtiva=Játiva=Xativa|25|15,50
    Canals|35|
    L'Alcúdia de Crespins|40|
    Montesa|40|50
    Vallada|40|50
    Moixent=Mogente|40|50
    La Font de la Figuera|45|50
    Ontinyent=Onteniente|30|50
    Aielo de Malferit|40|50
    L'Olleria|40|50
    Albaida|35|50
    Agullent|40|50
    Benissoda|50|
    Atzeneta d'Albaida|45|50
    Carrícola=Carricola|50|50
    Bèlgida=Belgida|50|
    Otos|50|50
    Beniatjar|50|50
    Ràfol de Salem|55|
    Salem Valencia|50|50
    Castelló de Rugat|45|50
    Rugat|55|
    Aielo de Rugat|55|
    Montitxelvo=Montichelvo|50|
    Terrateig|55|
    Llutxent=Luchente|45|50
    Pinet|55|50
    Quatretonda|45|50
    Benigànim=Beniganim|40|50
    La Pobla del Duc|45|
    Sempere Valencia|60|
    Benissuera|60|
    Alfarrasí=Alfarrasi|50|
    Guadasséquies=Guadassequies|55|
    Bellús=Bellus|50|50
    El Palomar|50|50
    Castellón de la Plana=Castelló de la Plana=Castellon|20|50
    Benicàssim=Benicassim|20|17,24,50
    Oropesa del Mar=Orpesa|25|17,24,50
    Torreblanca Castellón|35|50
    Torrenostra|40|17,24,50
    Alcossebre=Alcoceber|25|17,24,50
    Alcalà de Xivert=Alcala de Chivert|40|50
    Peñíscola=Peniscola|20|15,17,24,50
    Benicarló=Benicarlo|25|17,24,50
    Vinaròs=Vinaroz=Vinaros|25|17,24,50
    Sant Jordi Castellón|45|50
    Traiguera|45|50
    Cervera del Maestre|45|50
    Cálig=Calig|45|
    Sant Mateu=San Mateo|35|50
    La Jana|50|
    Canet lo Roig|50|50
    Rossell Castellón|50|50
    La Sénia=La Senia|40|50
    Morella|25|15,50
    Forcall|40|50
    Cinctorres|45|50
    Portell de Morella|50|50
    Castellfort|50|50
    Ares del Maestrat|45|50
    Vilafranca=Villafranca del Cid|40|50
    Benassal=Benasal|40|50
    Culla|40|50
    Vistabella del Maestrat|45|50
    Benafigos|55|50
    Xodos=Chodos|55|50
    Atzeneta del Maestrat|45|50
    Les Useres=Useras|45|50
    Lucena del Cid|40|50
    Figueroles|50|
    Costur|50|
    L'Alcora=Alcora|35|50
    Sant Joan de Moró|45|
    Borriol|35|50
    Vilafamés=Villafamés|35|50
    Cabanes|35|50
    Vall d'Alba|40|
    Benlloc=Benlloch|45|
    Vilanova d'Alcolea|45|50
    La Torre d'en Doménec|55|
    Sarratella|55|50
    Albocàsser=Albocacer|40|50
    Tírig=Tirig|45|50
    Catí=Cati|45|50
    Xert=Chert|45|50
    Les Coves de Vinromà|40|50
    Salzadella=La Salzadella|45|50
    Almassora=Almazora|30|17,24,50
    Vila-real=Villarreal|20|50
    Borriana=Burriana|25|17,24,50
    Nules|30|17,24,50
    Moncofa=Moncofar|30|17,24,50
    Xilxes=Chilches|35|17,24,50
    Almenara|35|50
    La Llosa|45|
    Alfondeguilla|45|50
    La Vall d'Uixó=Vall de Uxo|30|50
    Artana|40|50
    Eslida|40|50
    Aín=Ain|45|50
    Alcudia de Veo|50|50
    Suera=Sueras|45|50
    Tales Castellón|45|50
    Onda|30|50
    Ribesalbes|45|50
    Fanzara|40|50
    Espadilla|50|50
    Toga|55|50
    Torrechiva|55|50
    Cirat|45|50
    Montanejos|35|50
    Montán=Montan|45|50
    Arañuel=Aranuel|55|50
    Puebla de Arenoso|50|50
    Villahermosa del Río|45|50
    Castillo de Villamalefa|55|50
    Zucaina|50|50
    Cortes de Arenoso|50|50
    Segorbe|30|50
    Altura Castellón|40|50
    Jérica=Jerica|40|50
    Viver|40|50
    Caudiel|45|50
    Benafer|55|
    Gaibiel|50|50
    Matet|55|50
    Navajas|40|50
    Geldo|50|
    Soneja|40|50
    Sot de Ferrer|45|50
    Azuébar=Azuebar|50|50
    Chóvar=Chovar|50|50
    Almedíjar=Almedijar|45|50
    Castellnovo|45|50
    Vall de Almonacid|50|50
    Algimia de Almonacid|50|50
    Pavías=Pavias|55|50
    Higueras|55|50
    Torás=Toras|55|50
    Teresa Castellón|50|50
    Bejís=Bejis|45|50
    Sacañet=Sacanet|60|50
    Barracas|50|50
    El Toro|50|50
    Pina de Montalgrao|55|50
  `, [], 55);

  /* ==========================================================
     148. SPANJE - CATALONIË
  ========================================================== */

  registreerSteden("Spanje","EU", `
    Girona=Gerona|20|15,16,50
    Tarragona|20|15,17,24,50
    Lleida=Lérida=Lerida|25|16,50
    Reus|25|50
    Badalona|25|17,24,50
    L'Hospitalet de Llobregat|25|
    Terrassa=Tarrasa|25|50
    Sabadell|25|
    Mataró=Mataro|25|17,24,50
    Granollers|30|
    Manresa|30|16,50
    Vic|25|50
    Igualada|35|50
    Vilafranca del Penedès|30|50
    Sant Sadurní d'Anoia|30|50
    Vilanova i la Geltrú|25|17,24,50
    Sitges|15|15,17,24,50
    Castelldefels|25|17,24,50
    Gavà=Gava|30|17,24,50
    Viladecans|30|
    Sant Boi de Llobregat|30|
    Cornellà de Llobregat|30|
    El Prat de Llobregat|30|17,50
    Sant Feliu de Llobregat|35|
    Molins de Rei|35|16
    Sant Vicenç dels Horts|35|
    Sant Andreu de la Barca|35|
    Martorell|30|16,50
    Abrera|40|
    Esparreguera|40|50
    Olesa de Montserrat|35|50
    Collbató=Collbato|35|50
    Monistrol de Montserrat|35|16,50
    Castellbell i el Vilar|45|16,50
    Sant Vicenç de Castellet|40|16
    Sant Fruitós de Bages|40|50
    Santpedor|40|50
    Navarcles|45|50
    Sallent|40|16,50
    Balsareny|45|16,50
    Navàs=Navas|45|50
    Puig-reig|45|16,50
    Gironella|40|16,50
    Berga|30|50
    Cercs|40|50
    Guardiola de Berguedà|45|50
    Bagà=Baga|35|50
    La Pobla de Lillet|40|16,50
    Castellar de n'Hug|35|50
    Saldes|40|50
    Gósol=Gosol|40|50
    Vallcebre|45|50
    Sant Julià de Cerdanyola|50|50
    Fígols=Figols|55|50
    Borredà=Borreda|45|50
    Vilada|45|50
    La Quar|60|50
    Olvan|50|
    Casserres|45|50
    L'Espunyola|50|50
    Montmajor|50|50
    Montclar|55|50
    Cardona|30|50
    Súria=Suria|35|16,50
    Callús=Callus|45|16
    Fonollosa|50|50
    Rajadell|50|50
    Castellfollit del Boix|50|50
    Sant Salvador de Guardiola|45|50
    El Pont de Vilomara|45|16
    Mura|40|50
    Talamanca|45|50
    Navarcles|45|50
    Moià=Moia|35|50
    Collsuspina|45|50
    Castellterçol=Castelltercol|40|50
    Castellcir|50|50
    Sant Quirze Safaja|50|50
    Granera|55|50
    Monistrol de Calders|45|50
    Calders|45|50
    L'Estany|45|50
    Santa Maria d'Oló|45|50
    Sant Feliu de Codines|40|50
    Bigues i Riells|40|50
    Caldes de Montbui|30|50
    Sentmenat|35|
    Castellar del Vallès|35|50
    Sant Llorenç Savall|40|50
    Gallifa|55|50
    Matadepera|40|50
    Vacarisses|40|50
    Rellinars|50|50
    Ullastrell|45|50
    Viladecavalls|40|
    Rubí=Rubi|25|
    Sant Cugat del Vallès|25|50
    Cerdanyola del Vallès|30|
    Ripollet|30|
    Montcada i Reixac|30|
    Santa Coloma de Gramenet|25|
    Sant Adrià de Besòs|30|17,24,50
    Montgat|35|17,24,50
    Tiana|40|50
    El Masnou|30|17,24,50
    Alella|35|50
    Teià=Teia|40|50
    Premià de Mar|30|17,24,50
    Premià de Dalt|35|50
    Vilassar de Mar|30|17,24,50
    Vilassar de Dalt|35|50
    Cabrils|35|50
    Cabrera de Mar|35|17,24,50
    Argentona|35|50
    Dosrius|40|50
    Òrrius=Orrius|50|50
    Sant Andreu de Llavaneres|35|17,24,50
    Sant Vicenç de Montalt|35|17,24,50
    Caldes d'Estrac|35|17,24,50
    Arenys de Mar|25|17,24,50
    Arenys de Munt|35|50
    Canet de Mar|30|17,24,50
    Sant Pol de Mar|25|17,24,50
    Calella|20|15,17,24,50
    Pineda de Mar|20|17,24,50
    Santa Susanna|20|17,24,50
    Malgrat de Mar|20|17,24,50
    Palafolls|35|50
    Tordera|35|16,50
    Blanes|15|15,17,24,50
    Lloret de Mar|10|15,17,24,50
    Tossa de Mar|15|15,17,24,50
    Sant Feliu de Guíxols|25|17,24,50
    Platja d'Aro=Playa de Aro|20|17,24,50
    Castell d'Aro|30|50
    S'Agaró=S'Agaro|30|17,24,50
    Santa Cristina d'Aro|35|50
    Sant Antoni de Calonge|30|17,24,50
    Calonge|30|50
    Palamós=Palamos|20|17,24,50
    Vall-llobrega|45|50
    Mont-ras|40|50
    Palafrugell|25|50
    Calella de Palafrugell|25|17,24,50
    Llafranc|25|17,24,50
    Tamariu|30|17,24,50
    Begur|20|17,24,50
    Pals|25|50
    Peratallada|30|50
    Forallac|40|50
    Vulpellac|40|50
    La Bisbal d'Empordà|30|50
    Corçà=Corca|40|50
    Monells|35|50
    Cruïlles=Cruilles|40|50
    Sant Sadurní de l'Heura|45|50
    Madremanya|40|50
    Ullastret|35|50
    Palau-sator|40|50
    Fontclara|45|50
    Sant Feliu de Boada|45|50
    Torrent Empordà|45|50
    Regencós=Regencos|45|50
    Torroella de Montgrí|25|16,50
    L'Estartit=Estartit|20|17,24,50
    Ullà=Ulla|40|50
    Bellcaire d'Empordà|40|50
    Albons|40|50
    L'Escala=La Escala|20|17,24,50
    Sant Martí d'Empúries|30|17,24,50
    Viladamat|45|50
    Ventalló=Ventallo|45|50
    Torroella de Fluvià|45|50
    Sant Pere Pescador|25|17,24,50
    L'Armentera|40|50
    Castelló d'Empúries|25|50
    Empuriabrava|20|17,24,50
    Roses=Rosas|15|15,17,24,50
    Cadaqués=Cadaques|20|15,17,24,50
    Portlligat|30|17,50
    El Port de la Selva|25|17,24,50
    La Selva de Mar|40|50
    Llançà=Llansa|25|17,24,50
    Colera|35|17,24,50
    Portbou|30|17,24,50
    Figueres=Figueras|20|15,50
    Vilafant|35|
    Avinyonet de Puigventós|40|50
    Llers|40|50
    Pont de Molins|40|16,50
    Biure|45|50
    Capmany|40|50
    La Jonquera|25|50
    Agullana|40|50
    Darnius|40|50
    Maçanet de Cabrenys|35|50
    Sant Llorenç de la Muga|40|16,50
    Albanyà=Albanya|45|16,50
    Terrades|45|50
    Cistella|45|50
    Vilanant|45|50
    Lladó=Llado|40|50
    Navata|40|50
    Ordis|45|50
    Borrassà=Borrassa|45|50
    Garrigàs=Garrigas|45|50
    Siurana Empordà|50|50
    Vilaür=Vilaur|45|50
    Saus|45|50
    Camallera|40|50
    Sant Mori|45|50
    Sant Miquel de Fluvià|45|50
    Vilamalla|40|
    El Far d'Empordà|45|50
    Fortià=Fortia|45|50
    Riumors|45|
    Vilamacolum|45|50
    Palau-saverdera|35|50
    Pau Girona|40|50
    Vilajuïga=Vilajuiga|40|50
    Garriguella|40|50
    Peralada|30|50
    Mollet de Peralada|45|50
    Rabós=Rabos|45|50
    Espolla|40|50
    Sant Climent Sescebes|40|50
    Masarac|45|
    Cabanes Girona|40|50
    Vilabertran|35|50
  `, [], 55);

  /* ==========================================================
     149. SPANJE - PYRENEEËN EN NOORD-CATALONIË
  ========================================================== */

  registreerSteden("Spanje","EU", `
    Puigcerdà=Puigcerda|25|48,50
    Bellver de Cerdanya|35|50
    Alp|35|48,50
    La Molina|25|48,50
    Masella|30|48,50
    Das Cerdanya|45|50
    Urús=Urus|50|50
    Prats i Sansor|50|50
    Riu de Cerdanya|50|50
    Isòvol=Isovol|50|50
    Bolvir|40|50
    Ger Cerdanya|40|50
    Guils de Cerdanya|45|50
    Meranges|45|50
    Llívia=Llivia|35|50
    Fontanals de Cerdanya|45|50
    Lles de Cerdanya|40|48,50
    Aransa|45|48,50
    Prullans|40|50
    Martinet|40|16,50
    Montellà=Montella|45|50
    La Seu d'Urgell=Seo de Urgel|25|16,50
    Montferrer|40|50
    Castellbò=Castellbo|45|50
    Aravell|45|50
    Adrall|45|50
    Pla de Sant Tirs|45|50
    Ribera d'Urgellet|45|50
    Organyà=Organya|35|50
    Coll de Nargó|40|50
    Oliana|35|16,50
    Peramola|40|50
    Bassella|45|50
    Ponts|35|16,50
    Artesa de Segre|35|16,50
    Alòs de Balaguer|45|16,50
    Camarasa|40|16,50
    Sant Llorenç de Montgai|40|50
    Balaguer|30|16,50
    Àger=Ager|35|50
    Les Avellanes|45|50
    Os de Balaguer|40|50
    Tremp|30|50
    Talarn|40|50
    Salàs de Pallars|40|50
    La Pobla de Segur|30|16,50
    Senterada|45|50
    La Torre de Cabdella|40|50
    Espui|45|50
    Cabdella|45|50
    Sort|25|16,50
    Rialp|35|16,50
    Llavorsí=Llavorsi|35|16,50
    Esterri d'Àneu|30|50
    Espot|25|48,50
    Escaló=Escalo|40|50
    La Guingueta d'Àneu|40|50
    Isil|45|50
    Alós d'Isil|50|50
    Valencia d'Àneu=València d'Àneu|45|50
    Son Pallars|45|50
    Estaron|50|50
    Lladorre|45|50
    Tavascan|30|48,50
    Ribera de Cardós|35|50
    Ainet de Cardós|45|50
    Estaon|45|50
    Alins|40|50
    Àreu=Areu|40|50
    Tor Pallars|50|50
    Farrera|45|50
    Burg Pallars|50|50
    Araós=Araos|50|50
    Ainet de Besan|50|50
    El Pont de Suert|30|16,50
    Vilaller|35|50
    Senet|45|50
    Aneto Aragón|40|50
    Barruera|30|50
    Boí=Boi|25|48,50
    Taüll=Taull|25|48,50
    Erill la Vall|35|50
    Durro|35|50
    Cardet|45|50
    Cóll=Coll|45|50
    Caldes de Boí|30|50
    Vielha=Viella|20|16,50
    Baqueira=Baqueira Beret|15|48,50
    Arties|25|50
    Salardú=Salardu|30|50
    Unha|35|50
    Bagergue|35|50
    Gessa|40|50
    Garòs=Garos|40|50
    Casarilh|45|50
    Escunhau|40|50
    Betren|35|50
    Vilac|40|50
    Montcorbau|45|50
    Aubèrt=Aubert|45|50
    Arròs=Arros|45|50
    Vila Aran|45|50
    Es Bòrdes=Es Bordes|40|50
    Bossòst=Bossost|30|16,50
    Les Aran|30|16,50
    Bausen|40|50
    Canejan|40|50
    Arres|45|50
    Vilamòs=Vilamos|40|50
    Ripoll|25|16,50
    Campdevànol=Campdevanol|35|16,50
    Ribes de Freser|30|16,50
    Queralbs|30|50
    Núria=Vall de Núria|25|48,50
    Pardines|40|50
    Planoles|40|50
    Toses|45|50
    Dòrria=Dorria|50|50
    Fornells de la Muntanya|50|50
    Nevà=Neva|50|50
    Gombrèn=Gombren|40|50
    Les Llosses|45|50
    Sant Joan de les Abadesses|30|16,50
    Sant Pau de Segúries|35|16,50
    Camprodon|25|16,50
    Llanars|35|16,50
    Vilallonga de Ter|35|16,50
    Setcases|30|50
    Vallter 2000=Vallter|25|48,50
    Molló=Mollo|35|50
    Espinavell|40|50
    Beget|35|50
    Rocabruna|45|50
    Olot|25|16,50
    Besalú=Besalu|25|15,16,50
    Castellfollit de la Roca|25|50
    Sant Joan les Fonts|35|16,50
    La Vall de Bianya|35|50
    Sant Salvador de Bianya|45|50
    Hostalnou de Bianya|45|50
    Riudaura|40|50
    Les Preses|35|50
    Santa Pau|25|50
    Mieres Girona|40|50
    Sant Feliu de Pallerols|35|16,50
    Les Planes d'Hostoles|35|16,50
    Sant Aniol de Finestres|40|50
    Sant Esteve d'en Bas|35|50
    Els Hostalets d'en Bas|35|50
    Joanetes|40|50
    El Mallol|40|50
    Puigpardines|45|50
    Sant Privat d'en Bas|40|50
    Vidrà=Vidra|40|50
    Ciuret|50|50
    Sant Quirze de Besora|35|16,50
    Montesquiu|35|16,50
    Santa Maria de Besora|45|50
    Sora Barcelona|45|50
    Orís=Oris|45|50
    Torelló=Torello|30|16,50
    Sant Pere de Torelló|35|50
    Sant Vicenç de Torelló|35|50
    Manlleu|30|16,50
    Roda de Ter|30|16,50
    Les Masies de Roda|45|50
    Tavèrnoles=Tavernoles|45|50
    Folgueroles|35|50
    Sant Julià de Vilatorta|35|50
    Calldetenes|35|
    Santa Eugènia de Berga|35|50
    Taradell|35|50
    Tona|30|50
    Seva Barcelona|35|50
    El Brull|40|50
    Balenyà=Balenya|35|50
    Centelles|30|50
    Aiguafreda|35|50
    Sant Martí de Centelles|40|50
    Tagamanent|40|50
    Figaró-Montmany|40|50
    La Garriga|30|50
    L'Ametlla del Vallès|35|50
    Les Franqueses del Vallès|35|
    Canovelles|30|
    Cardedeu|30|50
    Llinars del Vallès|35|50
    Sant Antoni de Vilamajor|40|50
    Sant Pere de Vilamajor|40|50
    Cànoves i Samalús|40|50
    Montseny|30|50
    Fogars de Montclús|40|50
    Campins|45|50
    Gualba|40|50
    Breda Girona|35|50
    Riells i Viabrea|40|50
    Arbúcies=Arbucies|30|50
    Sant Hilari Sacalm|30|50
    Espinelves|35|50
    Viladrau|30|50
    Osor|40|50
    Amer Girona|35|50
    Anglès=Angles|35|50
    La Cellera de Ter|40|16,50
    Bonmatí=Bonmati|40|16,50
    Sant Julià del Llor|45|50
    Bescanó=Bescano|35|16,50
    Salt Girona|30|
    Sarrià de Ter|35|16
    Sant Julià de Ramis|35|50
    Celrà=Celra|35|50
    Bordils|40|50
    Sant Joan de Mollet|45|
    Flaçà=Flaca|40|50
    Sant Martí Vell|45|50
    Juià=Juia|45|50
    Sant Jordi Desvalls|40|50
    Cervià de Ter|40|50
    Viladasens|45|50
    Medinyà=Medinya|40|50
    Banyoles=Bañolas|25|50
    Porqueres|35|50
    Camós=Camos|40|50
    Cornellà del Terri|35|50
    Palol de Revardit|45|50
    Fontcoberta|40|50
    Esponellà=Esponella|40|16,50
    Crespià=Crespia|40|16,50
    Serinyà=Serinya|35|50
    Sant Miquel de Campmajor|45|50
  `, [], 55);

  /* ==========================================================
     150. CONTROLE SPAANSE PLAATSEN
  ========================================================== */

  // Verkeerde of dubbelzinnige geografische koppelingen herstellen.

  {
    const correctiesSpanje145 = [
      ["Aneto Aragón", "Huesca", "Spanje"],
      ["La Sénia", "Tarragona", "Spanje"],
      ["Llívia", "Girona", "Spanje"],
      ["Madrid", "Madrid", "Spanje"],
      ["Barcelona", "Barcelona", "Spanje"],
      ["Valencia", "Valencia", "Spanje"]
    ];

    for (const [naam, provincie, land] of correctiesSpanje145) {

      const gevonden = zoekAlle(naam, "stad")
        .filter(record =>
          record.metadata.land === land
        );

      for (const record of gevonden) {
        record.metadata.provincie = provincie;
      }

    }

  }

  // Alleen de plaats met het genoemde land selecteren.

  function selecteerGeografischePlaats(
    naam,
    land,
    type = "stad"
  ) {

    const kandidaten = zoekAlle(naam, type)
      .filter(record =>
        normaal(record.metadata.land || "") ===
        normaal(land)
      );

    if (kandidaten.length === 1) {
      return kandidaten[0];
    }

    const exacteKandidaten = kandidaten.filter(record =>
      normaal(record.naam) === normaal(naam)
    );

    if (exacteKandidaten.length === 1) {
      return exacteKandidaten[0];
    }

    return null;

  }

  // Bekende plaatsen aan de wereldkaart koppelen.

  for (const naam of lijst(`
    Madrid;Barcelona;Valencia;Sevilla;
    Málaga;Bilbao;Granada;Córdoba;
    Alicante;Zaragoza;Murcia;
    Valladolid;Salamanca;Toledo;
    Burgos;León;Segovia;Ávila;
    Pamplona;San Sebastián;Santander;
    Oviedo;Gijón;A Coruña;Vigo;
    Santiago de Compostela;
    Cáceres;Badajoz;Mérida;
    Huelva;Cádiz;Almería;
    Marbella;Benidorm;Cartagena;
    Tarragona;Girona;Lleida;
    Figueres;Palamós;Blanes;
    Lloret de Mar;Tossa de Mar;
    Roses;Cadaqués;Sitges;
    Torrevieja;Calpe;Denia
  `)) {

    const record = selecteerGeografischePlaats(
      naam,
      "Spanje"
    );

    if (record) {
      koppel(record, 43, 45);
    }

  }

  // Bekendheid van veelgenoemde toeristische steden.

  for (const [naam, punten] of [
    ["Barcelona",10],
    ["Madrid",10],
    ["Sevilla",15],
    ["Valencia",15],
    ["Málaga",15],
    ["Granada",20],
    ["Alicante",20],
    ["Benidorm",15],
    ["Marbella",20],
    ["Lloret de Mar",20],
    ["Toledo",30],
    ["Salamanca",35],
    ["San Sebastián",30],
    ["Santiago de Compostela",30],
    ["Cádiz",30],
    ["Ronda",40],
    ["Figueres",45],
    ["Cadaqués",55],
    ["Guadalest",70],
    ["Setenil de las Bodegas",80]
  ]) {

    const record = selecteerGeografischePlaats(
      naam,
      "Spanje"
    );

    if (record && record.vragen.has(15)) {
      koppel(record,15,punten,true);
    }

  }

  // Spaanse strandbestemmingen: bekende antwoorden.

  for (const [naam, punten] of [
    ["Barcelona",15],
    ["Valencia",20],
    ["Málaga",15],
    ["Marbella",15],
    ["Benidorm",10],
    ["Alicante",15],
    ["Torremolinos",20],
    ["Fuengirola",25],
    ["Estepona",30],
    ["Nerja",30],
    ["Calpe",25],
    ["Denia",25],
    ["Jávea",30],
    ["Altea",30],
    ["Torrevieja",20],
    ["Lloret de Mar",15],
    ["Tossa de Mar",25],
    ["Blanes",25],
    ["Sitges",25],
    ["Roses",30],
    ["Cadaqués",40],
    ["Salobreña",65],
    ["Las Negras",70],
    ["Agua Amarga",75],
    ["Isleta del Moro",85]
  ]) {

    const record = selecteerGeografischePlaats(
      naam,
      "Spanje"
    );

    if (record && record.vragen.has(24)) {
      koppel(record,24,punten,true);
    }

  }

  // Spaanse wintersportplaatsen.

  verwachtGeldig(48, `
    La Molina;Masella;Baqueira;
    Baqueira Beret;Espot;
    Vallter 2000;Tavascan;
    Boí;Taüll;Vall de Núria;
    Lles de Cerdanya;Aransa
  `);

  verwachtOngeldig(48, `
    Benidorm;Torrevieja;
    Alicante;Lloret de Mar;
    Marbella;Fuengirola;
    Cádiz;Cartagena
  `);

  // Controle van kustplaatsen en strandbestemmingen.

  verwachtGeldig(17, `
    Barcelona;Valencia;Alicante;
    Málaga;Marbella;Benidorm;
    Torremolinos;Fuengirola;
    Cádiz;Tarifa;Almería;
    Roses;Cadaqués;Palamós;
    Blanes;Lloret de Mar;
    Tossa de Mar;Sitges;
    Benicàssim;Peñíscola;
    Torrevieja;Calpe;Denia;
    Jávea;Xàbia;Altea;
    Cartagena;Águilas
  `);

  verwachtOngeldig(17, `
    Madrid;Toledo;Granada;
    Zaragoza;Salamanca;
    Valladolid;Burgos;
    Segovia;Ávila;Pamplona
  `);

  verwachtGeldig(24, `
    Benidorm;Marbella;Barcelona;
    Málaga;Alicante;Valencia;
    Torremolinos;Fuengirola;
    Lloret de Mar;Tossa de Mar;
    Blanes;Sitges;Roses;
    Calpe;Denia;Jávea;
    Torrevieja;Altea;
    Tarifa;Cádiz;Nerja
  `);

  verwachtGeldig(16, `
    Sevilla;Córdoba;Zaragoza;
    Salamanca;Toledo;Burgos;
    Pamplona;Mérida;Badajoz;
    Girona;Lleida;Manresa;
    Ripoll;Balaguer;Sort;
    Martorell;Besalú;Olot
  `);

  verwachtGeldig(50, `
    Madrid;Barcelona;Sevilla;
    Valencia;Granada;Málaga;
    Bilbao;Toledo;Salamanca;
    Ronda;Nerja;Marbella;
    Cadaqués;Girona;Figueres;
    Sitges;Tossa de Mar;
    Santiago de Compostela;
    San Sebastián;Segovia;
    Ávila;Cáceres;Mérida
  `);

  verwachtPunten(15,"Barcelona",10);
  verwachtPunten(15,"Madrid",10);
  verwachtPunten(24,"Benidorm",10);
  verwachtPunten(24,"Marbella",15);

  maakRaket("Setenil de las Bodegas","stad",15);
  maakRaket("Isleta del Moro","stad",24);
  maakRaket("Tavascan","stad",48);
  maakRaket("Peratallada","stad",50);
  maakRaket("Montferrer","stad",50);

  /* ==========================================================
     EINDE DEEL 3A - ONDERDELEN 145 T/M 150

     HET HOOFDBESTAND BLIJFT OPEN.
     HIERONDER VOLGT LATER ONDERDEEL 151.
  ========================================================== */
   /* ==========================================================
     151. SPANJE - ARAGÓN
  ========================================================== */

  registreerSteden("Spanje","EU", `
    Huesca|25|50
    Teruel|25|50
    Calatayud|35|16,50
    Ejea de los Caballeros|40|
    Tarazona|35|16,50
    Borja|40|50
    Magallón=Magallon|50|50
    Mallén=Mallen|50|
    Gallur|45|16,50
    Tauste|40|
    Alagón=Alagon|40|50
    Utebo|35|
    Casetas|45|
    Zuera|40|
    Villanueva de Gállego|40|
    San Mateo de Gállego|45|
    Perdiguera|55|
    Leciñena=Lecinena|50|
    Alcubierre|50|50
    Lanaja|50|
    Sariñena=Sarinena|45|50
    Grañén=Granen|45|
    Tardienta|45|
    Almudévar=Almudevar|45|
    Gurrea de Gállego|45|
    Ayerbe|40|50
    Loarre|35|50
    Bolea|45|50
    Riglos|40|50
    Murillo de Gállego|45|50
    Agüero=Aguero|45|50
    Santa Eulalia de Gállego|50|50
    Biel|50|50
    Luesia|50|50
    Uncastillo|40|50
    Sos del Rey Católico|35|50
    Sádaba=Sadaba|45|50
    Castiliscar|55|50
    Layana|60|
    Biota|50|50
    Luna Aragón|50|50
    Erla|55|
    Castejón de Valdejasa|55|
    Jaca|20|15,50
    Canfranc|30|50
    Canfranc Estación|35|50
    Villanúa=Villanua|35|50
    Castiello de Jaca|40|50
    Aísa=Aisa|45|50
    Borau|50|50
    Aratorés=Aratores|55|50
    Candanchú=Candanchu|25|48,50
    Astún=Astun|25|48,50
    Sabiñánigo=Sabinanigo|30|50
    Biescas|30|50
    Gavin=Gavín|40|50
    Yésero=Yesero|50|50
    Yebra de Basa|45|50
    Fiscal|40|50
    Broto|30|50
    Torla=Torla-Ordesa|25|50
    Fragen|50|50
    Oto|45|50
    Sarvisé=Sarvise|45|50
    Buesa|50|50
    Asín de Broto|55|50
    Bergua|55|50
    Panticosa|25|48,50
    Formigal|20|48,50
    Sallent de Gállego|30|50
    Lanuza|35|50
    Escarrilla|35|50
    El Pueyo de Jaca|40|50
    Hoz de Jaca|40|50
    Piedrafita de Jaca|40|50
    Tramacastilla de Tena|35|50
    Sandiniés=Sandinies|45|50
    Escuer|50|
    Senegüé=Senegue|45|
    Sorripas|50|
    Lárrede=Larrede|45|50
    Oliván=Olivan|50|50
    Susín=Susin|55|50
    Aínsa=Ainsa|25|50
    Boltaña=Boltana|30|50
    Labuerda|40|50
    Escalona|35|50
    Laspuña=Laspuna|40|50
    Bielsa|30|50
    Parzán=Parzan|40|50
    Chisagüés=Chisagues|50|50
    Tella|40|50
    Sin Aragón|50|50
    Salinas de Sin|45|50
    Plan Aragón|40|50
    San Juan de Plan|40|50
    Gistaín=Gistain|45|50
    Saravillo|45|50
    Lafortunada|45|50
    Badaín=Badain|55|50
    Puyarruego|50|50
    Belsierre|55|50
    Puértolas=Puertolas|50|50
    Bestué=Bestue|55|50
    Nerín=Nerin|40|50
    Sercué=Sercue|50|50
    Fanlo|40|50
    Buerba|50|50
    Vió=Vio|55|50
    Benasque|25|50
    Cerler|25|48,50
    Anciles|40|50
    Eriste|35|50
    Sahún=Sahun|40|50
    Villanova Aragón|45|50
    Sesué=Sesue|45|50
    Castejón de Sos|35|50
    El Run|45|50
    Chía=Chia|45|50
    Bisaurri|45|50
    Laspaúles=Laspaules|45|50
    Bonansa|45|50
    Montanuy|45|50
    Castanesa|45|50
    Noales|55|50
    Arén=Aren|40|50
    Benabarre|35|50
    Graus|30|50
    Capella|45|50
    La Puebla de Castro|45|50
    Secastilla|45|50
    Panillo|40|50
    Pano|50|50
    Troncedo|50|50
    Tierrantona|45|50
    Roda de Isábena|35|50
    La Puebla de Roda|45|50
    Beranuy|50|50
    Obarra|45|50
    Ballabriga|55|50
    Serraduy|50|50
    Barbastro|25|16,50
    Alquézar=Alquezar|25|50
    Adahuesca|40|50
    Radiquero|45|50
    Colungo|40|50
    Asque|50|50
    Bierge|35|50
    Rodellar|30|50
    Las Almunias de Rodellar|45|50
    Pedruel|50|50
    Morrano|50|50
    Yaso|55|50
    Panzano|50|50
    Aguas Aragón|50|50
    Loporzano|45|50
    Sasa del Abadiado|55|
    Bandaliés=Band alies|55|
    Siétamo=Sietamo|45|50
    Angüés=Angues|50|50
    Casbas de Huesca|45|50
    Lascellas|55|
    Ponzano|55|
    Abiego|45|50
    Azara|55|
    Azlor|55|
    Peraltilla|55|
    Laluenga|55|
    Laperdiguera|60|
    Berbegal|45|50
    Monzón=Monzon|25|16,50
    Binéfar=Binefar|35|
    Tamarite de Litera|40|50
    Alcampell|45|
    Albelda|45|
    Altorricón=Altorricon|45|
    Esplús=Esplus|50|
    San Esteban de Litera|45|50
    Peralta de Calasanz|45|50
    Calasanz|50|50
    Fonz|40|50
    Estadilla|40|50
    Estada|50|50
    Olvena|50|50
    Fraga|25|16,50
    Mequinenza|30|16,50
    Caspe|30|50
    Chiprana|45|50
    Escatrón=Escatron|40|16,50
    Sástago=Sastago|40|16,50
    Alborge|50|50
    Alforque|55|50
    Cinco Olivas|55|50
    La Zaida|45|16
    Gelsa|45|16
    Velilla de Ebro|45|16,50
    Quinto|40|16,50
    Fuentes de Ebro|35|
    Pina de Ebro|40|16,50
    Osera de Ebro|45|16
    Alfajarín=Alfajarin|40|
    Nuez de Ebro|45|
    Villafranca de Ebro|45|
    La Puebla de Alfindén|40|
    Pastriz|45|
    El Burgo de Ebro|40|
    Belchite|30|50
    Codo|50|50
    Mediana de Aragón|45|
    Azuara|45|50
    Letux|50|
    Lécera=Lecera|45|
    Moyuela|50|50
    Moneva|55|50
    Almonacid de la Cuba|45|50
    Fuendetodos|35|50
    Cariñena=Carinena|30|50
    Longares|45|50
    Muel|35|50
    Mezalocha|45|50
    Paniza|45|50
    Aguarón=Aguaron|45|50
    Alpartir|45|50
    La Almunia de Doña Godina|35|50
    Calatorao|40|50
    Ricla|40|16,50
    Épila=Epila|40|16,50
    Lumpiaque|45|
    Rueda de Jalón|45|50
    Urrea de Jalón|50|
    Plasencia de Jalón|50|
    Bardallur|50|
    Bárboles=Barboles|50|
    Pedrola|40|50
    Figueruelas|40|
    Grisén=Grisen|45|
    Pinseque|40|
    Cabañas de Ebro|45|16
    Alcalá de Ebro|45|16,50
    Luceni|45|
    Boquiñeni=Boquineni|50|
    Pradilla de Ebro|50|16
    Daroca|30|50
    Used Aragón|50|50
    Santed|55|50
    Gallocanta|40|50
    Berrueco|50|50
    Tornos|50|50
    Bello Aragón|45|50
    Calamocha|30|50
    Monreal del Campo|35|50
    Caminreal|40|50
    Torrijo del Campo|45|
    Fuentes Claras|45|
    El Poyo del Cid|45|50
    Burbáguena=Burbaguena|50|50
    Báguena=Baguena|50|50
    Luco de Jiloca|55|50
    Villafranca del Campo|50|
    Alba Teruel|50|
    Santa Eulalia del Campo|40|
    Cella|35|50
    Villarquemado|45|50
    Torremocha de Jiloca|55|
    Albarracín=Albarracin|20|15,50
    Gea de Albarracín|40|50
    Bezas|45|50
    Valdecuenca|55|50
    Saldón=Saldon|55|50
    Jabaloyas|50|50
    Terriente|45|50
    Moscardón=Moscardon|50|50
    Royuela|50|50
    Calomarde|45|50
    Frías de Albarracín|45|50
    Villar del Cobo|45|50
    Griegos|45|50
    Guadalaviar|45|50
    Bronchales|35|50
    Orihuela del Tremedal|35|50
    Noguera de Albarracín|45|50
    Tramacastilla|45|50
    Torres de Albarracín|45|50
    Pozondón=Pozondon|55|50
    Ródenas=Rodenas|50|50
    Peracense|45|50
    Almohaja|55|
    Ojos Negros|45|50
    Alcañiz=Alcaniz|25|16,50
    Calanda|35|50
    Alcorisa|35|50
    Andorra Teruel|30|50
    Ariño=Arino|40|50
    Alloza|45|50
    Oliete|40|50
    Alacón=Alacon|45|50
    Muniesa|45|50
    Blesa|50|50
    Huesa del Común|50|50
    Montalbán=Montalban|35|50
    Utrillas|35|50
    Escucha|40|50
    Palomar de Arroyos|50|
    Castel de Cabra|50|
    Aliaga|40|50
    Ejulve|45|50
    Montoro de Mezquita|50|50
    Villarluengo|40|50
    Pitarque|40|50
    Cañada de Benatanduz|50|50
    Fortanete|40|50
    Cantavieja|30|50
    Mirambel|35|50
    La Iglesuela del Cid|35|50
    Tronchón=Tronchon|45|50
    Bordón=Bordon|45|50
    Castellote|35|50
    Las Cuevas de Cañart|45|50
    Molinos Aragón|40|50
    Berge|50|
    Seno|55|50
    Mas de las Matas|40|50
    Aguaviva|40|50
    La Ginebrosa|50|
    La Cañada de Verich|55|
    Belmonte de San José|45|50
    La Cerollera|50|
    Torrevelilla|45|
    Castelserás=Castelseras|40|50
    Torrecilla de Alcañiz|45|
    Valdealgorfa|40|50
    Valjunquera|45|50
    Valdeltormo|45|50
    La Fresneda|35|50
    Torre del Compte|45|50
    Valderrobres|25|15,50
    Beceite|30|50
    Cretas|35|50
    Lledó=Lledo|45|50
    Arens de Lledó|45|50
    Calaceite|30|50
    Mazaleón=Mazaleon|40|50
    Fuentespalda|40|50
    Peñarroya de Tastavins|35|50
    Monroyo|40|50
    Ráfales=Rafales|40|50
    Fórnoles=Fornoles|45|50
    La Portellada|45|50
    Mora de Rubielos|30|50
    Rubielos de Mora|30|50
    Nogueruelas|40|50
    Fuentes de Rubielos|45|50
    Olba|40|50
    San Agustín Teruel|45|50
    Albentosa|45|50
    Sarrión=Sarrion|40|50
    La Puebla de Valverde|40|50
    Camarena de la Sierra|35|48,50
    Valdelinares|25|48,50
    Alcalá de la Selva|30|48,50
    Gúdar=Gudar|35|50
    Cedrillas|40|50
    Monteagudo del Castillo|50|50
    El Castellar|45|50
    Cabra de Mora|50|50
    Formiche Alto|50|50
    Linares de Mora|40|50
    Mosqueruela|35|50
    Puertomingalvo|35|50
  `, [], 55);

  /* ==========================================================
     152. SPANJE - NAVARRA
  ========================================================== */

  registreerSteden("Spanje","EU", `
    Tudela|25|16,50
    Estella=Lizarra|25|16,50
    Tafalla|30|50
    Olite=Erriberri|25|50
    Sangüesa=Sanguesa|30|16,50
    Viana Navarra|35|50
    Los Arcos|35|50
    Torres del Río|45|50
    Sansol|50|50
    Armañanzas=Armananzas|55|
    Lazagurría=Lazagurria|55|
    Bargota|45|50
    Espronceda|55|50
    Desojo|55|
    Aguilar de Codés|50|50
    Azuelo|55|50
    Torralba del Río|50|50
    Mirafuentes|60|
    Ubago|60|
    Nazar Navarra|60|50
    Ancín=Ancin|50|50
    Mendilibarri|60|
    Murieta|45|50
    Legaria|55|
    Oco Navarra|60|
    Etayo|60|
    Olejua|60|
    Igúzquiza=Iguzquiza|55|50
    Ayegui=Aiegi|40|50
    Villatuerta|40|50
    Oteiza|45|50
    Cirauqui=Zirauki|40|50
    Mañeru=Maneru|45|50
    Puente la Reina=Gares|30|16,50
    Obanos|40|50
    Muruzábal=Muruzabal|45|50
    Uterga|45|50
    Legarda|45|50
    Enériz=Eneriz|45|50
    Añorbe=Anorbe|50|50
    Tirapu|55|
    Biurrun|50|
    Olcoz|55|50
    Tiebas|45|50
    Muruarte de Reta|55|
    Unzué=Unzue|50|50
    Barásoain=Barasoain|45|50
    Garínoain=Garinoain|45|50
    Pueyo Navarra|45|50
    Olóriz=Oloriz|55|50
    Orísoain=Orisoain|55|50
    Leoz|55|50
    San Martín de Unx|40|50
    Ujué=Uxue|30|50
    Beire|45|50
    Pitillas|40|50
    Murillo el Cuende|50|
    Rada Navarra|45|50
    Caparroso|35|16,50
    Marcilla|35|16,50
    Peralta=Azkoien|30|16,50
    Funes|35|16,50
    Falces|35|16,50
    Miranda de Arga|40|16,50
    Berbinzana|45|16,50
    Larraga|40|50
    Mendigorría=Mendigorria|40|50
    Artajona|30|50
    Lumbier=Irunberri|30|16,50
    Liédena=Liedena|40|50
    Yesa|35|50
    Javier Navarra=Xabier|30|50
    Aibar=Oibar|40|50
    Cáseda=Caseda|40|50
    Gallipienzo=Galipentzu|45|50
    Eslava Navarra|50|50
    Lerga|50|50
    Sada Navarra|50|50
    Ezprogui|55|
    Ayesa|55|
    Leache|55|
    Rocaforte|50|50
    Adoáin=Adoain|55|50
    Navascués=Navascues|40|50
    Ustés=Ustes|50|50
    Uscarrés=Uscarres|55|
    Burgui=Burgi|35|50
    Roncal=Erronkari|30|50
    Urzainqui=Urzainki|40|50
    Isaba=Izaba|30|50
    Uztárroz=Uztarroze|40|50
    Garde Navarra|40|50
    Vidángoz=Bidankoze|45|50
    Ochagavía=Otsagabia|30|50
    Ezcároz=Ezkaroze|35|50
    Jaurrieta|40|50
    Esparza de Salazar|45|50
    Ibilcieta|50|
    Igal Navarra|50|50
    Güesa=Guesa|50|50
    Sarriés=Sartze|50|50
    Izal|55|50
    Oronz=Orontze|50|50
    Aribe|40|50
    Garralda|40|50
    Garayoa=Garaioa|45|50
    Abaurrea Alta|45|50
    Abaurrea Baja|45|50
    Villanueva de Aezkoa|45|50
    Orbara|50|50
    Orbaizeta|35|50
    Hiriberri Navarra|45|50
    Roncesvalles=Orreaga|20|15,50
    Burguete=Auritz|35|50
    Espinal=Aurizberri|35|50
    Viscarret=Bizkarreta|45|50
    Linzoáin=Lintzoain|45|50
    Zubiri|30|50
    Larrasoaña=Larrasoana|35|50
    Akerreta|45|50
    Zuriain|45|50
    Irotz|45|50
    Zabaldika|45|50
    Arre Navarra|35|50
    Villava=Atarrabia|30|50
    Burlada=Burlata|30|
    Huarte=Uharte|35|
    Sarriguren|35|
    Mutilva=Mutiloa|35|
    Noáin=Noain|35|
    Beriáin=Beriain|35|
    Cizur Mayor=Zizur Mayor|30|
    Cizur Menor|35|50
    Barañáin=Baranain|30|
    Berriozar|30|
    Berriozar Navarra|35|
    Berrioplano=Berriobeiti|35|
    Orkoien|35|
    Arazuri|40|50
    Ororbia|40|
    Ibero|45|50
    Etxauri=Echauri|35|50
    Ciriza=Ziritza|45|50
    Etxarri Navarra|45|
    Bidaurreta|45|50
    Belascoáin=Belaskoain|45|50
    Salinas de Oro=Jaitz|40|50
    Muez|45|50
    Irujo|55|
    Muzqui|55|
    Arzoz|55|
    Esténoz=Estenoz|55|
    Lerate|45|50
    Alloz|40|50
    Lácar=Lakar|45|50
    Lorca Navarra|40|50
    Abárzuza=Abarzuza|35|50
    Arizala|45|50
    Azcona|45|50
    Ibiricu de Yerri|50|
    Riezu=Errezu|40|50
    Lezaun|40|50
    Iturgoyen|45|50
    Zudaire|35|50
    Baquedano|30|50
    Gollano|45|50
    Artaza Navarra|45|50
    San Martín de Améscoa|45|50
    Eulate|40|50
    Aranarache=Aranaratxe|45|50
    Larraona|45|50
    Urbasa|25|50
    Alsasua=Altsasu|25|50
    Olazti=Olazagutía|35|50
    Ziordia|40|50
    Urdiain|40|50
    Iturmendi|40|50
    Bakaiku|40|50
    Etxarri-Aranatz|30|50
    Arbizu|35|50
    Lakuntza|35|50
    Arruazu|45|50
    Uharte-Arakil|35|50
    Irañeta=Iraneta|40|50
    Ihabar|45|50
    Egiarreta|45|
    Satrustegi|50|
    Izurdiaga|45|
    Irurtzun|30|50
    Lekunberri|30|50
    Baraibar|40|50
    Astitz|45|50
    Alli Navarra|50|50
    Iribas|40|50
    Mugiro|45|50
    Uitzi=Huici|40|50
    Gorriti|45|50
    Azpirotz|45|50
    Betelu|35|50
    Arribe|40|50
    Atallu|45|50
    Intza|45|50
    Gaintza Navarra|45|50
    Leitza=Leiza|30|50
    Goizueta|35|50
    Arano|40|50
    Areso|40|50
    Ezkurra|45|50
    Eratsun|45|50
    Saldias|45|50
    Beintza-Labaien|40|50
    Urrotz Navarra|45|50
    Donamaria|40|50
    Oiz Navarra|45|50
    Santesteban=Doneztebe|30|50
    Elgorriaga|35|50
    Ituren|35|50
    Zubieta Navarra|40|50
    Sunbilla|35|50
    Igantzi=Yanci|40|50
    Arantza|35|50
    Etxalar=Echalar|30|50
    Lesaka|30|50
    Bera=Vera de Bidasoa|30|16,50
    Oronoz-Mugairi|35|50
    Narbarte|40|50
    Legasa|40|50
    Bertizarana|35|50
    Elizondo|25|16,50
    Elbete|40|50
    Irurita|35|50
    Arizkun|35|50
    Erratzu|35|50
    Azpilkueta|40|50
    Amaiur=Maya|30|50
    Urdax=Urdazubi|30|50
    Zugarramurdi|25|50
    Almandoz|40|50
    Berroeta|40|50
    Aniz|45|50
    Ziga|40|50
    Lekaroz|35|50
    Arraioz|40|50
    Aritzakun|45|50
    Urritzate|50|50
    Eugi|35|50
    Zilbeti|45|50
    Urtasun|45|50
    Usetxi|50|50
    Saigots|50|
    Erro Navarra|40|50
    Aintzioa|50|50
    Loizu|55|50
    Lintzoain|45|50
    Mezkiritz|45|50
    Auzperri|45|50
    Sorogain|40|50
    Corella|30|50
    Cintruénigo=Cintruenigo|30|50
    Fitero|35|50
    Cascante|35|50
    Murchante|35|
    Ablitas|35|50
    Barillas|45|50
    Tulebras|40|50
    Monteagudo Navarra|40|50
    Buñuel=Bunuel|35|16,50
    Ribaforada|35|50
    Cortes Navarra|35|50
    Cabanillas Navarra|35|16
    Fustiñana=Fustinana|40|16
    Fontellas|40|16
    Arguedas|30|50
    Valtierra|35|50
    Cadreita|35|50
    Milagro|35|16,50
    Villafranca Navarra|35|50
    Azagra|35|16,50
    San Adrián=San Adrian|30|16,50
    Andosilla|35|50
    Cárcar=Carcar|40|50
    Lerín=Lerin|35|50
    Lodosa|30|16,50
    Sartaguda|40|16,50
    Sesma|40|50
    Mendavia|35|16,50
    Arróniz=Arroniz|40|50
    Allo Navarra|40|50
    Dicastillo|45|50
    Arellano|45|50
    Morentin|50|50
    Aberin|50|50
    Muniáin de la Solana|45|50
    Luquin|50|50
    Villamayor de Monjardín|40|50
  `, [], 55);

  /* ==========================================================
     153. SPANJE - LA RIOJA
  ========================================================== */

  registreerSteden("Spanje","EU", `
    Logroño=Logrono|20|16,50
    Haro|25|50
    Calahorra|30|50
    Arnedo|35|50
    Alfaro|30|50
    Nájera=Najera|30|16,50
    Santo Domingo de la Calzada|30|50
    Ezcaray|25|48,50
    San Vicente de la Sonsierra|35|50
    Briones|35|50
    Cenicero|35|16,50
    Fuenmayor|35|50
    Navarrete|30|50
    Entrena|40|50
    Nalda|40|50
    Albelda de Iregua|35|50
    Alberite|40|50
    Lardero|35|
    Villamediana de Iregua|35|
    Murillo de Río Leza|40|50
    Agoncillo|40|50
    Arrúbal=Arrubal|45|50
    Alcanadre|40|16,50
    Ausejo|45|50
    Corera|50|
    Galilea La Rioja|50|
    El Redal|50|
    Ocón=Ocon|45|50
    Pipaona|55|50
    Los Molinos de Ocón|55|50
    Santa Lucía La Rioja|55|
    Bergasa|50|50
    Bergasillas Bajera|55|
    Herce|45|50
    Santa Eulalia Bajera|50|50
    Arnedillo|30|50
    Préjano=Prejano|45|50
    Enciso|30|50
    Poyales|50|50
    Navalsaz|50|50
    El Villar de Enciso|55|50
    Munilla|40|50
    Zarzosa|50|50
    Hornillos de Cameros|50|50
    Robres del Castillo|50|50
    Jubera|45|50
    Santa Engracia del Jubera|50|50
    Lagunilla del Jubera|45|50
    Ribafrecha|40|50
    Leza de Río Leza|45|50
    Soto en Cameros|35|50
    Trevijano|45|50
    Luezas|55|50
    Terroba|50|50
    San Román de Cameros|40|50
    Jalón de Cameros|50|50
    Muro en Cameros|50|50
    Cabezón de Cameros|50|50
    Laguna de Cameros|40|50
    Ajamil de Cameros|45|50
    Rabanera|50|50
    Torre en Cameros|50|50
    Almarza de Cameros|45|50
    Pinillos|50|50
    Pradillo|45|50
    Villanueva de Cameros|40|50
    Gallinero de Cameros|45|50
    Villoslada de Cameros|35|50
    Lumbreras|40|50
    San Andrés de Cameros|45|50
    El Horcajo|50|50
    Ortigosa de Cameros|35|50
    El Rasillo de Cameros|35|50
    Nieva de Cameros|40|50
    Montemediano|50|50
    Anguiano|30|50
    Brieva de Cameros|40|50
    Ventrosa|45|50
    Viniegra de Abajo|35|50
    Viniegra de Arriba|40|50
    Canales de la Sierra|40|50
    Mansilla de la Sierra|35|50
    Villavelayo|40|50
    Tobía=Tobia|40|50
    Matute|40|50
    Bobadilla La Rioja|45|50
    Baños de Río Tobía|35|50
    Cárdenas=Cardenas|45|50
    Badarán=Badaran|35|50
    Berceo|35|50
    San Millán de la Cogolla|20|50
    Estollo|45|50
    Lugar del Río|50|50
    Villar de Torre|45|50
    Cañas=Canas|35|50
    Canillas de Río Tuerto|45|50
    Cordovín=Cordovin|45|50
    Alesanco|40|50
    Azofra|40|50
    Hormilla|40|50
    Hormilleja|45|50
    Huércanos=Huercanos|40|50
    Uruñuela=Urunuela|40|50
    Torremontalbo|50|50
    San Asensio|35|50
    Ollauri|40|50
    Gimileo|45|50
    Rodezno|45|50
    Casalarreina|30|50
    Cihuri|40|50
    Anguciana|40|50
    Sajazarra|35|50
    Villaseca La Rioja|50|50
    Fonzaleche|50|50
    Galbárruli=Galbarruli|50|50
    Castilseco|55|50
    Cellorigo|45|50
    Foncea|45|50
    Treviana|45|50
    Cuzcurrita de Río Tirón|35|50
    Tirgo|40|50
    Ochánduri=Ochanduri|45|50
    Leiva|40|50
    Tormantos|45|50
    Herramélluri=Herramelluri|45|50
    Villalobar de Rioja|45|50
    Castañares de Rioja|40|50
    Baños de Rioja|45|50
    Bañares=Banares|40|50
    Grañón=Granon|35|50
    Corporales|45|50
    Villarta-Quintana|45|50
    Quintanar de Rioja|45|50
    Villarejo|50|50
    Manzanares de Rioja|45|50
    Cirueña=Ciruena|40|50
    Ciriñuela=Cirinuela|50|50
    Santurde de Rioja|40|50
    Santurdejo|45|50
    Pazuengos|45|50
    Ojacastro|35|50
    Zorraquín=Zorraquin|40|50
    Valgañón=Valganon|40|50
    Posadas La Rioja|45|50
    Urdanta|45|50
    Turza|50|50
    Zaldierna|45|50
    Azárrulla=Azarrulla|45|50
    Valdezcaray|30|48,50
    Rincón de Soto|35|50
    Aldeanueva de Ebro|35|50
    Autol|35|50
    Quel|35|50
    Pradejón=Pradejon|35|50
  `, [], 55);

  /* ==========================================================
     154. SPANJE - BASKENLAND
  ========================================================== */

  registreerSteden("Spanje","EU", `
    Vitoria-Gasteiz=Vitoria=Gasteiz|20|50
    Irún=Irun|25|50
    Hondarribia=Fuenterrabía|25|17,24,50
    Errenteria=Renteria|30|50
    Pasaia=Pasajes|30|17,50
    Lezo|40|50
    Oiartzun=Oyarzun|35|50
    Astigarraga|35|50
    Hernani|30|50
    Urnieta|35|50
    Andoain|30|50
    Lasarte-Oria|30|
    Usurbil|35|50
    Orio|25|17,24,50
    Zarautz=Zarauz|20|17,24,50
    Getaria|25|17,24,50
    Zumaia|25|17,24,50
    Deba=Deva|25|17,24,50
    Mutriku=Motrico|30|17,24,50
    Itziar|40|50
    Mendaro|40|50
    Elgoibar|30|16,50
    Eibar|25|50
    Soraluze=Placencia de las Armas|40|16,50
    Bergara=Vergara|30|16,50
    Antzuola|40|50
    Elgeta|40|50
    Arrasate=Mondragón=Mondragon|25|50
    Aretxabaleta|35|50
    Eskoriatza|35|50
    Leintz-Gatzaga|45|50
    Oñati=Onati|25|50
    Arantzazu|35|50
    Legazpi Gipuzkoa|35|50
    Zumarraga|30|50
    Urretxu|35|50
    Azkoitia=Azcoitia|30|16,50
    Azpeitia|25|16,50
    Zestoa=Cestona|35|50
    Aizarnazabal|45|50
    Aia|35|50
    Asteasu|40|50
    Larraul|45|50
    Alkiza|45|50
    Zizurkil|40|50
    Aduna|45|50
    Villabona Gipuzkoa|35|50
    Anoeta|35|50
    Irura|40|50
    Tolosa|25|16,50
    Ibarra|35|50
    Belauntza|45|
    Berrobi|45|50
    Elduain|45|50
    Berastegi|40|50
    Gaztelu|45|50
    Leaburu|45|50
    Orexa|50|50
    Lizartza|40|50
    Altzo|40|50
    Alegia|35|16,50
    Ikaztegieta|40|
    Itsasondo|40|50
    Legorreta|40|16,50
    Ordizia=Villafranca de Ordizia|30|16,50
    Beasain|25|16,50
    Lazkao|30|50
    Olaberria|40|50
    Idiazabal|30|50
    Segura Gipuzkoa|30|50
    Zegama|35|50
    Zerain|40|50
    Mutiloa|40|50
    Ormaiztegi|35|50
    Gabiria|40|50
    Ezkio|40|50
    Itsaso|45|50
    Zaldibia|35|50
    Abaltzisketa|45|50
    Amezketa|35|50
    Bedaio|45|50
    Baliarrain|45|50
    Orendain|45|50
    Altzaga|45|50
    Arama|45|
    Barakaldo=Baracaldo|20|16,50
    Getxo=Guecho|20|17,24,50
    Portugalete|25|16,50
    Santurtzi=Santurce|25|17,50
    Sestao|25|
    Leioa=Lejona|30|
    Erandio|30|16
    Berango|35|
    Sopela=Sopelana|25|17,24,50
    Barrika|30|17,24,50
    Plentzia=Plencia|25|17,24,50
    Gorliz=Gorlitz|25|17,24,50
    Lemoiz=Lemoniz|35|17,50
    Armintza|35|17,24,50
    Bakio|25|17,24,50
    Bermeo|25|17,50
    Mundaka=Mundaca|25|17,24,50
    Sukarrieta=Pedernales|35|17,24,50
    Busturia|35|17,50
    Murueta|40|50
    Forua|40|50
    Gernika=Guernica|20|50
    Kortezubi|40|50
    Gautegiz Arteaga|35|50
    Ibarrangelu|35|17,50
    Elantxobe=Elanchove|30|17,50
    Ea Baskenland|35|17,24,50
    Ispaster|35|17,50
    Lekeitio=Lequeitio|25|17,24,50
    Mendexa|40|17,50
    Ondarroa|25|17,24,50
    Berriatua|40|50
    Markina-Xemein|30|50
    Etxebarria|40|50
    Aulesti|40|50
    Munitibar|40|50
    Ziortza-Bolibar|35|50
    Mallabia|40|50
    Ermua|30|
    Zaldibar|35|50
    Berriz|35|50
    Abadiño=Abadino|35|50
    Durango Spanje|25|16,50
    Iurreta|35|
    Izurtza|45|50
    Mañaria=Manaria|40|50
    Atxondo|35|50
    Elorrio|30|50
    Amorebieta-Etxano|30|50
    Lemoa=Lemona|35|
    Bedia|40|
    Galdakao=Galdacano|25|
    Basauri|25|
    Etxebarri|30|
    Arrigorriaga|30|
    Ugao-Miraballes|35|50
    Arrankudiaga|40|50
    Arakaldo|45|
    Orozko=Orozco|35|50
    Zeberio|40|50
    Igorre|35|50
    Arantzazu Bizkaia|45|50
    Artea|40|50
    Areatza=Villaro|35|50
    Zeanuri=Ceanuri|35|50
    Dima|35|50
    Ubide|45|50
    Otxandio=Ochandiano|35|50
    Sondika|35|
    Loiu|35|
    Derio|35|
    Zamudio|35|
    Lezama|35|50
    Larrabetzu|35|50
    Mungia=Munguía|30|50
    Gatika|40|50
    Laukiz|40|50
    Maruri-Jatabe|40|50
    Meñaka=Menaka|40|50
    Fruiz|45|50
    Gamiz-Fika|40|50
    Arrieta Bizkaia|45|50
    Errigoiti|45|50
    Morga|40|50
    Muxika|35|50
    Ajangiz|45|50
    Arratzu|45|50
    Mendata|45|50
    Galdames|35|50
    Sopuerta|35|50
    Zalla|30|50
    Balmaseda=Valmaseda|30|16,50
    Güeñes=Guenes|35|50
    Gordexola=Gordejuela|35|50
    Alonsotegi|35|50
    Karrantza=Carranza|30|50
    Lanestosa|35|50
    Trucios=Turtzioz|35|50
    Artzentales=Arcentales|40|50
    Muskiz=Musques|30|17,50
    Zierbena=Ciervana|30|17,24,50
    Abanto-Zierbena|35|50
    Ortuella|30|
    Trapagaran=Valle de Trápaga|30|
    Amurrio|25|50
    Llodio=Laudio|25|16,50
    Artziniega=Arceniega|35|50
    Okondo=Oquendo|40|50
    Respaldiza|40|50
    Quejana=Kexaa|40|50
    Izoria|45|50
    Orduña=Orduna|30|50
    Murga Álava|45|50
    Luiaondo|40|50
    Murgia=Murguía|35|50
    Izarra|35|50
    Abornikano|45|
    Goiuri=Gujuli|40|50
    Ondategi|40|50
    Gopegi|40|50
    Murua|40|50
    Etxaguen Álava|45|50
    Legutio=Villarreal de Álava|35|50
    Otxandio Álava grensgebied|45|50
    Aramaio=Aramayona|35|50
    Ibarra Aramaio|45|50
    Elosu|40|50
    Ollerias|45|50
    Landa Álava|40|50
    Ullíbarri-Gamboa=Uribarri Ganboa|35|50
    Nanclares de Gamboa|40|50
    Mendixur|45|50
    Alegría-Dulantzi|30|50
    Agurain=Salvatierra|30|50
    Araia|35|50
    Zalduondo|40|50
    Galarreta|45|50
    Narbaiza|45|50
    Egino|40|50
    Ilarduia|40|50
    Andoin|45|50
    San Román de San Millán|45|50
    Munain|45|50
    Okariz|45|50
    Opakua|40|50
    Bikuña=Vicuña|45|50
    Kontrasta=Contrasta|40|50
    Larraona Álava grensgebied|50|
    Maeztu=Maestu|35|50
    Antoñana=Antonana|35|50
    Santa Cruz de Campezo=Santikurutze Kanpezu|30|50
    Bujanda|40|50
    Orbiso|40|50
    Oteo Álava|45|50
    Korres=Corres|40|50
    Apellániz=Apellaniz|40|50
    Arluzea|40|50
    Markinez=Marquinez|40|50
    Bernedo|35|50
    Navarrete Álava|40|50
    San Román de Campezo|40|50
    Lagran=Lagrán|35|50
    Pipaón=Pipaon|40|50
    Peñacerrada=Urizaharra|35|50
    Payueta|45|50
    Montoria|45|50
    Labastida=Bastida|30|50
    Laguardia=Guardia|20|50
    Elciego|25|50
    Lapuebla de Labarca|30|16,50
    Oyón=Oion|30|50
    Moreda de Álava|40|50
    Yécora=Yecora|40|50
    Lanciego=Lantziego|35|50
    Kripan=Cripan|40|50
    Elvillar=Bilar|35|50
    Leza Álava|40|50
    Navaridas|35|50
    Samaniego|30|50
    Villabuena de Álava|30|50
    Baños de Ebro=Mañueta|35|16,50
    Salinillas de Buradón|40|50
    Nanclares de la Oca|30|50
    Iruña de Oca|35|50
    Villodas|40|50
    Trespuentes|40|50
    Mendoza Álava|35|50
    Mártioda=Martioda|45|50
    Hueto Arriba|45|50
    Hueto Abajo|45|50
    Estarrona|45|
    Foronda|40|
    Armentia|35|50
    Berrosteguieta|45|50
    Zuazo de Vitoria|40|
    Arkaute|40|
    Elorriaga|40|
    Gamarra Mayor|40|
    Gamarra Menor|45|
    Salinas de Añana|30|50
    Espejo Álava|35|50
    Villanañe=Villanane|40|50
    Tuesta|40|50
    Villanueva de Valdegovía|35|50
    Bóveda=Boveda|40|50
    Lalastra|40|50
    Lahoz|45|50
    Ribera Valderejo|45|50
    Pinedo Álava|45|50
    Tobillas|45|50
    Corro Álava|45|50
    Bachicabo|40|50
    Bergüenda=Berguenda|40|50
    Sobrón=Sobron|35|50
    Fontecha|35|50
    Lantarón=Lantaron|35|50
    Comunión=Comunion|40|50
    Armiñón=Arminon|40|50
    Estavillo|40|50
    Zambrana|35|50
  `, [], 55);

  /* ==========================================================
     155. SPANJE - CANTABRIË
  ========================================================== */

  registreerSteden("Spanje","EU", `
    Torrelavega|25|50
    Castro Urdiales|25|17,24,50
    Laredo|25|17,24,50
    Santoña=Santona|25|17,24,50
    Noja|25|17,24,50
    Isla Cantabrië|30|17,24,50
    Ajo Cantabrië|35|17,24,50
    Bareyo|40|50
    Güemes=Guemes|40|50
    Galizano|35|17,24,50
    Langre|30|17,24,50
    Loredo|30|17,24,50
    Somo|25|17,24,50
    Pedreña=Pedrena|30|17,50
    Elechas|40|17,50
    Pontejos|35|17,50
    Astillero=El Astillero|30|17,50
    Guarnizo|35|50
    Camargo Cantabrië|35|50
    Maliaño=Maliano|30|17,50
    Muriedas|35|
    Revilla de Camargo|35|50
    Igollo|40|
    Cacicedo|40|
    Escobedo|40|50
    Herrera de Camargo|40|
    Bezana=Santa Cruz de Bezana|30|50
    Soto de la Marina|30|17,24,50
    San Juan de la Canal|35|17,24,50
    Liencres|25|17,24,50
    Mortera|35|50
    Boo de Piélagos|35|50
    Puente Arce|35|16,50
    Oruña=Oruna|40|16,50
    Renedo de Piélagos|35|50
    Vioño de Piélagos|40|50
    Carandía=Carandia|40|
    Zurita Cantabrië|40|50
    Parbayón=Parbayon|40|50
    Barcenilla|40|50
    Quijano|40|50
    Rumoroso|40|50
    Polanco|35|50
    Requejada|40|
    Mar Cantabrië|45|
    Miengo|30|17,24,50
    Cuchía=Cuchia|35|17,24,50
    Mogro|30|17,24,50
    Usgo|35|17,24,50
    Cudón=Cudon|40|50
    Gornazo|45|
    Suances|20|15,17,24,50
    Tagle|35|17,24,50
    Hinojedo|35|50
    Cortiguera|40|
    Ongayo|40|50
    Puente Avíos|45|50
    Santillana del Mar|20|15,50
    Vispieres|40|50
    Herrán=Herran|40|50
    Yuso|40|50
    Ubiarco|35|17,24,50
    Oreña=Orena|35|17,50
    Cóbreces=Cobreces|30|17,24,50
    Toñanes=Tonanes|40|17,50
    Novales|30|50
    La Busta|45|50
    Cigüenza=Ciguenza|40|50
    Rudagüera=Rudaguera|40|50
    Comillas|20|15,17,24,50
    Ruiloba|35|17,50
    Trasierra|40|17,50
    Liandres|40|17,50
    Casasola|40|17,50
    Rioturbio|40|50
    Ruiseñada=Ruisenada|40|50
    Trasvía=Trasvia|35|50
    Oyambre|25|17,24,50
    San Vicente de la Barquera|20|17,24,50
    La Revilla|35|50
    La Acebosa|40|50
    Gandarilla|40|50
    Serdio|40|50
    Prellezo|30|17,24,50
    Pechón=Pechon|30|17,24,50
    Unquera|30|16,50
    Pesués=Pesues|35|50
    Muñorrodero=Munorrodero|40|50
    Luey|40|50
    Prío=Prio|45|50
    Molleda Cantabrië|40|50
    Abanillas|45|50
    Bielva|40|50
    Camijanes|40|50
    Cabanzón=Cabanzon|40|50
    Cades|35|50
    Puente el Arrudo|40|50
    Sobrelapeña=Sobrelapena|45|50
    Lamasón=Lamason|35|50
    Quintanilla de Lamasón|40|50
    Cicera|35|50
    Piñeres=Pineres|40|50
    Lebeña=Lebena|30|50
    Allende|40|50
    Potes|20|15,50
    Ojedo|30|50
    Tama Cantabrië|35|50
    Aliezo|40|50
    Cillorigo de Liébana|35|50
    Castro-Cillorigo|40|50
    Colio|40|50
    Pendes|40|50
    Cabañes=Cabanes|40|50
    Viñón=Vinon|40|50
    Armaño=Armano|40|50
    Turieno|35|50
    Argüébanes=Arguebanes|40|50
    Camaleño=Camaleno|30|50
    Baró=Baro|40|50
    Bodia|45|50
    Beares|45|50
    Mogrovejo|30|50
    Tanarrio|40|50
    Redo Cantabrië|45|50
    Brez|40|50
    Lon Cantabrië|40|50
    Enterría=Enterria|40|50
    Los Llanos Cantabrië|40|50
    Cosgaya|35|50
    Espinama|25|50
    Pido|35|50
    Las Ilces|40|50
    Fuente Dé=Fuente De|20|50
    Pembes|40|50
    Llaves|45|50
    Valdeprado Liébana|45|50
    Piasca|35|50
    Cabezón de Liébana|30|50
    Frama|35|50
    Luriezo|40|50
    Cahecho|35|50
    Perrozo|40|50
    Yebas|45|50
    Aniezo|40|50
    Somaniezo|45|50
    Torices|45|50
    Buyezo|45|50
    Aceñaba=Acenaba|45|50
    Ubriezo|50|50
    Los Cos Cantabrië|45|50
    Basieda|45|50
    Lomeña=Lomena|40|50
    Yayo Cantabrië|50|50
    Pesaguero|35|50
    Avellanedo|45|50
    Caloca|40|50
    Cueva Cantabrië|45|50
    Vendejo|45|50
    Bárago=Barago|40|50
    Soberado|45|50
    Dobres|40|50
    Cucayo|40|50
    Barrio Liébana|45|50
    Vega de Liébana|30|50
    La Vega Liébana|35|50
    Tudes|35|50
    Tollo|40|50
    Valmeo|40|50
    Villaverde Liébana|40|50
    Vejo|45|50
    Bores|45|50
    Ledantes|40|50
    Reinosa|25|16,50
    Nestares|35|50
    Matamorosa|35|
    Requejo Cantabrië|40|
    Bolmir|40|50
    Retortillo Cantabrië|40|50
    Villacantid|35|50
    Espinilla|35|50
    Riaño Campoo|40|50
    Soto Campoo|40|50
    Ormas|35|50
    Proaño=Proano|35|50
    La Lomba|35|50
    Abiada|35|50
    Entrambasaguas Campoo|40|50
    Mazandrero|40|50
    Celada de los Calderones|40|50
    Hoz de Abiada|40|50
    Argüeso=Argueso|30|50
    Fontibre|25|50
    Salces|35|50
    Izara|40|50
    Suano|40|50
    Alto Campoo|20|48,50
    Brañavieja=Branavieja|30|48,50
    Campoo de Yuso|35|50
    La Población de Yuso|40|50
    Corconte|35|50
    Lanchares|40|50
    La Costana|40|50
    Servillas|45|50
    Servillejas|50|50
    Orzales|40|50
    Monegro|40|50
    Quintana de Campoo|40|50
    Villasuso de Campoo|45|50
    Quintanamanil|45|50
    Bustamante|45|50
    Villanueva de la Nía|40|16,50
    Polientes|35|16,50
    Ruerrero|40|50
    San Martín de Elines|30|50
    Cadalso Cantabrië|40|50
    Arroyuelos|40|50
    Villaverde de Hito|40|50
    Sobrepenilla|45|50
    Sobrepeña=Sobrepena|45|50
    Rocamundo|40|50
    Rebollar de Ebro|40|16,50
    Renedo de Bricia|45|50
    Bustillo del Monte|45|50
    Aroco|45|50
    Loma Somera|45|50
    Bárcena de Ebro|40|16,50
    Cubillo de Ebro|40|16,50
    Arenillas de Ebro|40|16,50
    Campo de Ebro|40|16,50
    San Andrés de Valdelomar|40|50
    Santa María de Valverde|35|50
    Castrillo de Valdelomar|40|50
    Berzosilla|40|50
    Cabezón de la Sal|25|50
    Carrejo|35|50
    Santibáñez Cantabrië|40|50
    Casar de Periedo|40|50
    Virgen de la Peña|35|50
    Villanueva de la Peña|40|50
    Mazcuerras|35|50
    Ibio|35|50
    Riaño de Ibio|40|50
    Herrera de Ibio|40|50
    Cos Cantabrië|40|50
    Luzmela|40|50
    Sierra de Ibio|45|50
    Cartes|30|50
    Riocorvo|30|50
    Yermo Cantabrië|40|50
    Mercadal|40|50
    Santiago de Cartes|35|50
    Los Corrales de Buelna|25|50
    San Felices de Buelna|30|50
    Barros Cantabrië|35|50
    Coo Cantabrië|40|50
    Somahoz|35|50
    San Mateo de Buelna|40|50
    Las Caldas de Besaya|35|50
    Bárcena de Pie de Concha|30|50
    Pie de Concha|40|50
    Pujayo|40|50
    Molledo|30|50
    Santa Olalla Cantabrië|40|50
    Silió=Sil io|35|50
    Helguera|40|50
    Cobejo|45|50
    Santa Cruz de Iguña|35|50
    Arenas de Iguña|30|50
    Las Fraguas|35|50
    Bostronizo|35|50
    Cieza Cantabrië|35|50
    Villayuso de Cieza|40|50
    Villasuso de Cieza|40|50
    Collado de Cieza|45|50
    Cabuérniga=Cab uerniga|30|50
    Valle de Cabuérniga|30|50
    Renedo de Cabuérniga|35|50
    Terán=Teran|35|50
    Selores|40|50
    Sopeña=Sopena|40|50
    Viaña=Viana|40|50
    Fresneda Cantabrië|40|50
    Carmona Cantabrië|30|50
    San Pedro de Carmona|40|50
    Ruente|30|50
    Ucieda|30|50
    Barcenillas|35|50
    Lamiña=Lamina|35|50
    Correpoco|40|50
    Los Tojos|35|50
    Bárcena Mayor=Barcena Mayor|25|50
    Saja Cantabrië|35|50
    Colsa|40|50
    Tudanca|30|50
    La Lastra|35|50
    Santotís=Santotis|40|50
    Sarceda|40|50
    San Sebastián de Garabandal|30|50
    Cosío=Cosio|35|50
    Rozadío=Rozadio|40|50
    Puentenansa|30|50
    Celis|35|50
    Riclones|40|50
    Celucos|40|50
    Obeso|40|50
    Pedreo|40|50
    Rábago=Rabago|35|50
    El Soplao|25|50
  `, [], 55);

  /* ==========================================================
     156. SPANJE - ASTURIË
  ========================================================== */

  registreerSteden("Spanje","EU", `
    Avilés=Aviles|25|17,50
    Ribadesella=Ribeseya|20|17,24,50
    Llanes|20|17,24,50
    Lastres=Llastres|25|17,24,50
    Cudillero=Cuideiru|20|17,50
    Luarca=Lluarca|25|17,24,50
    Navia|30|16,17,50
    Tapia de Casariego|25|17,24,50
    Puerto de Vega|30|17,50
    Viavélez=Viavelez|35|17,50
    Ortiguera|35|17,50
    El Franco|35|17,50
    Castropol|30|17,50
    Figueras Asturias|30|17,50
    Vegadeo|30|16,50
    Taramundi|30|50
    Os Teixois|35|50
    Mazonovo|35|50
    Bres Asturias|40|50
    Pardiñas=Pardinas|40|50
    Santa Eulalia de Oscos|30|50
    San Martín de Oscos|35|50
    Villanueva de Oscos|35|50
    Grandas de Salime|30|50
    Pesoz|40|50
    Illano|40|50
    Boal=Bual|35|50
    Coaña=Coana|35|50
    Jarrio|40|
    Cartavio|40|50
    La Caridad|35|50
    A Roda|45|50
    Serantes Asturias|35|17,50
    Tol Asturias|40|50
    Barres|40|50
    Seares|45|50
    Piantón=Pianton|40|50
    Abres|40|16,50
    San Tirso de Abres|35|16,50
    A Pontenova|35|16,50
    Los Oscos|25|50
    Allande|35|50
    Pola de Allande|30|50
    Berducedo|35|50
    Montefurado|40|50
    La Mesa Asturias|40|50
    Lago Allande|45|50
    Cangas del Narcea|25|16,50
    Corias|30|50
    Limés=Limes|40|50
    Cibuyo|40|50
    Regla de Corias|40|50
    Besullo|35|50
    Moal|35|50
    Muniellos|25|50
    Gedrez=Xedrez|35|50
    Rengos|35|50
    Posada de Rengos|40|50
    Ventanueva|40|50
    Vega de Rengos|40|50
    Monasterio de Hermo|35|50
    Degaña=Degana|35|50
    Cerredo|35|50
    Tormaleo|40|50
    Ibias|35|50
    San Antolín de Ibias|30|50
    Cecos|40|50
    Luiña Ibias|45|50
    Seroiro|45|50
    Marentes|45|50
    Pelliceira|45|50
    Tineo=Tinéu|25|50
    Navelgas|30|50
    Bárcena del Monasterio|35|50
    Tuña=Tuna|30|50
    Gera Asturias|40|50
    Naraval|35|50
    Rellanos|40|50
    Fastias|40|50
    Troncedo Asturias|45|50
    Santa Eulalia de Tineo|40|50
    Campiello|40|50
    El Pedregal|40|50
    La Espina|35|50
    Salas Asturias|30|50
    Cornellana|30|16,50
    Villazón=Villazon|40|50
    Casazorrina|40|50
    Malleza|35|50
    Mallecina|40|50
    Pravia|25|16,50
    Santianes de Pravia|35|50
    Agones|35|50
    Los Cabos|35|50
    Peñaullán=Penaullan|40|50
    Riberas|40|16,50
    Soto del Barco|30|16,50
    San Juan de la Arena|25|17,24,50
    Muros de Nalón=Muros de Nalon|25|17,50
    San Esteban de Pravia|25|17,50
    Somao|30|50
    El Pito|30|50
    Villademar|35|50
    Piñera=Pinera|35|50
    San Martín de Luiña|30|50
    Soto de Luiña|30|50
    Oviñana=Ovinana|30|17,50
    Lamuño=Lamuno|35|50
    Salamir|35|17,24,50
    Novellana|35|50
    Castañeras=Castaneras|35|17,24,50
    Ballota|35|17,50
    Santa Marina Asturias|35|17,50
    Cadavedo=Cadavedu|30|17,24,50
    Querúas=Queruas|35|50
    Canero|35|50
    Barcia Asturias|35|50
    Otur|30|17,24,50
    Sabugo|35|17,24,50
    Villapedre|35|50
    Piñera Navia|40|50
    Andés=Andes|35|17,50
    Anleo|40|50
    Villayón=Villayon|35|50
    Arbón=Arbon|40|50
    Oneta|35|50
    Busmente|40|50
    Parlero|45|50
    Ponticiella|40|50
    Valdés=Valdes|30|50
    Trevías=Trevias|30|16,50
    Brieves|35|50
    Merás=Meras|40|50
    Paredes Valdés|35|50
    Agüera de Paredes|40|50
    Loroñe=Lorone|35|50
    Colunga|25|50
    La Isla Asturias|25|17,24,50
    La Espasa|30|17,24,50
    Caravia|30|17,24,50
    Prado Caravia|35|50
    Duesos|35|17,50
    Berbes|35|17,24,50
    Vega Ribadesella|30|17,24,50
    San Esteban de Leces|35|50
    Tereñes=Terenes|30|17,50
    Sebreño=Sebreno|35|50
    Sardalla|35|50
    El Carmen Asturias|35|50
    Cuevas del Agua|30|50
    Llovio|35|50
    Santianes del Agua|40|50
    Cuerres|35|17,50
    Pría=Pria|30|17,50
    Llames de Pría|30|17,24,50
    Nueva de Llanes|25|50
    Hontoria|30|17,50
    Villahormes|30|17,50
    Naves Asturias|30|17,50
    Rales|35|50
    Vibaño=Vibano|35|50
    Posada de Llanes|25|50
    Bricia Llanes|35|50
    Barro Asturias|25|17,24,50
    Celorio=Celoriu|25|17,24,50
    Poo de Llanes|25|17,24,50
    Cué=Cue|30|17,24,50
    Andrín=Andrin|30|17,24,50
    San Roque del Acebal|35|50
    Pendueles|30|17,50
    Vidiago|30|17,24,50
    Buelna|30|17,24,50
    La Franca|25|17,24,50
    Colombres|25|50
    Bustio|30|17,50
    Noriega|35|50
    Pimiango|30|17,50
    Boquerizo|35|50
    Villanueva de Colombres|35|50
    Panes Asturias|25|16,50
    Abándames=Abandames|35|50
    Siejo|35|50
    Merodio|40|50
    Alevia|40|50
    Narganes|40|50
    Alles|30|50
    Mier Asturias|35|50
    Niserias|35|50
    Trescares|35|50
    Llonín=Llonin|40|50
    Rozagás=Rozagas|40|50
    Arangas|35|50
    Arenas de Cabrales|25|50
    Poo de Cabrales|35|50
    Carreña de Cabrales|30|50
    Asiego|35|50
    Berodia|35|50
    Inguanzo|35|50
    Puertas de Cabrales|35|50
    Ortiguero|35|50
    Canales de Cabrales|40|50
    La Salce|40|50
    Sotres|25|50
    Tielve|30|50
    Bulnes|25|50
    Poncebos|25|50
    Camarmeña=Camar mena|35|50
    Cangas de Onís=Cangas de Onis|15|15,16,50
    Covadonga|15|50
    Soto de Cangas|25|50
    Corao|30|50
    Labra|35|50
    Perlleces|40|50
    Isongo|40|50
    Nieda|40|50
    Següenco=Seguenco|35|50
    Tornín=Tornin|35|50
    Avalle|40|50
    Dego|35|50
    San Juan de Parres|35|50
    Arriondas=Les Arriondes|25|16,50
    Bode Asturias|40|50
    Llames de Parres|35|50
    Nevares|35|50
    Cofiño=Cofino|35|50
    Fíos=Fios|40|50
    Collía=Collia|35|50
    Sinariega|40|50
    Llerandi|40|50
    Villamayor Asturias|30|50
    Infiesto|25|16,50
    Sevares|30|50
    Pintueles|35|50
    Espinaredo|30|50
    Riofabar|35|50
    La Pesanca|30|50
    Cereceda Asturias|35|50
    Miyares|35|50
    Borines|35|50
    Vallobal|40|50
    Coya|35|50
    Nava Asturias|25|50
    Ceceda|30|50
    Fuensanta Asturias|30|50
    Bimenes|30|50
    Martimporra|35|50
    San Julián de Bimenes|35|50
    Suares|40|50
    Lieres|35|50
    Pola de Siero|25|50
    Lugones|25|
    El Berrón=El Berron|30|
    Noreña=Norena|25|50
    La Fresneda Asturias|30|
    Viella Asturias|35|
    Colloto|30|
    Granda Asturias|35|
    Tiñana=Tinana|35|50
    Meres|35|50
    Valdesoto|35|50
    Carbayín=Carbayin|35|50
    Pruvia|35|
    Posada de Llanera|30|50
    Lugo de Llanera|30|
    Cayés=Cayes|35|
    San Cucao|35|50
    Villabona Asturias|35|50
    Cancienes|35|50
    Nubledo|35|50
    Solís Asturias|35|50
    Trasona|30|50
    Corvera de Asturias|30|50
    Las Vegas Asturias|30|
    Los Campos|30|
    Salinas Asturias|20|17,24,50
    Piedras Blancas|25|50
    Arnao|25|17,24,50
    Santa María del Mar Asturias|30|17,24,50
    San Cristóbal de Entreviñas Asturias|40|
    Raíces Nuevo=Raices Nuevo|30|
    Naveces|35|17,50
    Santiago del Monte|35|50
    Bayas Asturias|30|17,24,50
    Coto Carcedo|35|50
    Pillarno|35|50
    Luanco=Lluanco|20|17,24,50
    Candás=Candas|20|17,24,50
    Antromero|30|17,24,50
    Bañugues=Banugues|25|17,24,50
    Verdicio|25|17,24,50
    Viodo|35|17,50
    Cabo Peñas|20|17,50
    San Jorge de Heres|35|50
    Manzaneda Gozón|35|50
    Ambiedes|35|50
    Cardo Asturias|35|50
    Perlora|25|17,24,50
    Xivares|30|17,24,50
    Aboño=Abono|35|17,50
    Serín=Serin|35|50
    Poago|40|50
    Veriña=Verina|35|
    Jove Gijón|30|17
    Somió=Somio|30|50
    Cabueñes=Cabuenes|30|50
    Deva Asturias|35|50
    Santurio|35|50
    Caldones|35|50
    Fano Asturias|35|50
    Huerces|35|50
    Lavandera|35|50
    Cenero|35|50
    Porceyo|35|
    Tremañes=Tr emanes|35|
    Granda Gijón|35|
    Villaviciosa|25|50
    Tazones|20|17,24,50
    El Puntal Villaviciosa|25|17,24,50
    Rodiles|20|17,24,50
    Selorio|30|50
    Tornón=Tornon|35|50
    San Martín del Mar|35|17,50
    Bedriñana=Bedrinana|35|50
    Amandi Asturias|30|50
    Grases|35|50
    Camoca|35|50
    Valdebárcena=Valdebarcena|40|50
    Poreñu=Porenu|40|50
    Fuentes Villaviciosa|35|50
    Breceña=Brecena|35|50
    Arnín=Arnin|40|50
    Argüero=Arguero|30|17,50
    Quintes|30|17,50
    Quintueles|30|17,24,50
    Careñes=Carenes|35|17,50
    Oles Asturias|35|50
    Peón=Peon|35|50
    Candanal|35|50
    Arroes|35|50
    San Justo Villaviciosa|35|50
    Mieres Asturias|25|16,50
    Ujo|30|16,50
    Figaredo|30|50
    Turón=Turon|30|50
    Santa Cruz de Mieres|35|50
    Bustiello|30|50
    Cenera|35|50
    Gallegos Asturias|35|50
    Lloreo|35|50
    La Rebollada|35|50
    Ablaña=Ablana|35|50
    La Pereda|35|50
    Olloniego|30|16,50
    Tudela Veguín|30|16,50
    Soto de Ribera|30|16,50
    Palomar Ribera|35|50
    Ferreros|35|50
    Bueño=Bueno|30|50
    Argame|35|50
    Las Segadas|35|50
    Morcín=Morcin|30|50
    Santa Eulalia de Morcín|30|50
    La Foz de Morcín|30|50
    Riosa|30|50
    La Vega de Riosa|30|50
    L'Angliru=Angliru|20|50
    Grandiella|35|50
    Felguera Riosa|35|50
    Lena Asturias|25|50
    Pola de Lena|25|16,50
    Campomanes|30|16,50
    Puente de los Fierros|35|50
    La Frecha|35|50
    Pajares|25|48,50
    Valgrande-Pajares|25|48,50
    Tuiza de Arriba|30|50
    Tuiza de Abajo|35|50
    Jomezana|35|50
    Espinedo|35|50
    Zureda|35|50
    Sotiello|35|50
    Tiós=Tios|40|50
    Carabanzo|35|50
    Aller Asturias|25|50
    Cabañaquinta=Caban aquinta|30|16,50
    Moreda de Aller|25|16,50
    Oyanco|35|50
    Caborana|30|50
    Boo Aller|35|50
    Nembra|35|50
    Murias|35|50
    Santibáñez de Murias|35|50
    Piñeres=Pineres|35|50
    Levinco|35|50
    Collanzo|30|50
    Santibáñez de la Fuente|35|50
    Cuérigo=Cuerigo|35|50
    Llamas Aller|35|50
    Casomera|35|50
    Rioaller|35|50
    Felechosa|25|50
    El Pino Aller|30|50
    Cuevas Aller|35|50
    Fuentes de Invierno|25|48,50
  `, [], 55);

  /* ==========================================================
     157. CORRECTIE VAN PLAATSREGISTRATIES
  ========================================================== */

  {
    const verwijderPlaatsen157 = [
      "A Pontenova",
      "Otxandio Álava grensgebied",
      "Larraona Álava grensgebied",
      "San Cristóbal de Entreviñas Asturias",
      "Berriozar Navarra"
    ];

    for (const naam of verwijderPlaatsen157) {
      for (const record of zoekAlle(naam,"stad")) {
        if (record.metadata.land === "Spanje") {
          records.delete(record.id);
        }
      }
    }

    const aliasCorrecties157 = [
      ["Bandaliés","Band alies","Band alies".replace(/ /g,"")],
      ["Silió","Sil io","Silio"],
      ["Cabuérniga","Cab uerniga","Cabuerniga"],
      ["Camarmeña","Camar mena","Camarmena"],
      ["Tremañes","Tr emanes","Tremanes"],
      ["Cabañaquinta","Caban aquinta","Cabanaquinta"]
    ];

    for (const [naam,oudeAlias,nieuweAlias] of aliasCorrecties157) {
      const record = selecteerGeografischePlaats(naam,"Spanje");

      if (record) {
        record.aliases.delete(oudeAlias);
        voegAliasToe(record,nieuweAlias);
      }
    }

    // Gebieden die geen zelfstandige steden zijn.

    const gebiedCorrecties157 = [
      ["Los Oscos","streek"],
      ["Muniellos","natuurgebied"],
      ["Urbasa","gebergte"],
      ["Sorogain","vallei"],
      ["Oyambre","natuurgebied"],
      ["La Pesanca","natuurgebied"],
      ["Cabo Peñas","kaap"],
      ["El Soplao","grot"],
      ["Angliru","bergpas"],
      ["Alto Campoo","skigebied"],
      ["Valgrande-Pajares","skigebied"],
      ["Fuentes de Invierno","skigebied"],
      ["Valdezcaray","skigebied"]
    ];

    for (const [naam,type] of gebiedCorrecties157) {

      const oud = selecteerGeografischePlaats(
        naam,
        "Spanje"
      );

      if (!oud) continue;

      const nieuw = voegRecordToe(
        oud.naam,
        type,
        [...oud.aliases],
        {...oud.metadata}
      );

      for (const [vraag,punten] of oud.vragen) {

        if (![11,12,13,14,15,16,18,19,20].includes(vraag)) {
          koppel(nieuw,vraag,punten);
        }

      }

      records.delete(oud.id);

    }

  }

  /* ==========================================================
     158. SPAANSE NATUURGEBIEDEN
  ========================================================== */

  registreerObjecten("natuurgebied", `
    Nationaal Park Ordesa y Monte Perdido=Ordesa|35|50
    Nationaal Park Aigüestortes i Estany de Sant Maurici=Aiguestortes|45|50
    Nationaal Park Picos de Europa=Picos de Europa|20|50
    Nationaal Park Sierra de Guadarrama|35|50
    Nationaal Park Sierra Nevada|20|50
    Nationaal Park Doñana=Donana|20|50
    Nationaal Park Cabañeros=Cabaneros|40|50
    Nationaal Park Monfragüe=Monfrague|35|50
    Nationaal Park Tablas de Daimiel|40|50
    Nationaal Park Cabrera|35|50
    Nationaal Park Teide|15|50
    Nationaal Park Timanfaya|20|50
    Nationaal Park Garajonay|30|50
    Nationaal Park Caldera de Taburiente|35|50
    Nationaal Park Atlantische Eilanden van Galicië|35|50
    Nationaal Park Sierra de las Nieves|35|50
    Bardenas Reales|30|33,50
    Woestijn van Tabernas=Tabernaswoestijn|30|33,34,50
    Cabo de Gata-Níjar=Cabo de Gata|25|50
    Sierra de Grazalema|35|50
    Sierra de Cazorla|35|50
    Sierra de Segura|40|50
    Sierra de las Villas|45|50
    Sierra de Aracena|40|50
    Los Alcornocales|40|50
    Montes de Málaga|40|50
    Sierra de Baza|45|50
    Sierra de Huétor|45|50
    Sierra de Castril|45|50
    Sierra de Andújar|45|50
    Despeñaperros=Despenaperros|45|50
    Sierra Mágina|45|50
    Sierra María-Los Vélez|45|50
    Sierra de Hornachuelos|45|50
    Sierra de Cardeña y Montoro|50|50
    Sierra Subbética|45|50
    Marismas del Odiel|45|42,50
    Marismas de Isla Cristina|45|42,50
    Marismas del Río Piedras|50|42,50
    Bahía de Cádiz=Baai van Cádiz|35|42,50
    Estrecho natuurpark|40|50
    Breña y Marismas del Barbate|45|50
    Los Toruños|50|50
    Laguna de Fuente de Piedra|40|50
    Laguna de la Ratosa|55|50
    Lagunas de Campillos|50|50
    Torcal de Antequera=El Torcal|25|44,50
    Desfiladero de los Gaitanes|35|50
    Caminito del Rey|20|50
    Sierra de las Quijadas|55|
    Albufera de Valencia=Albufera|25|42,50
    Sierra Calderona|35|50
    Sierra de Espadán=Sierra de Espadan|35|50
    Sierra de Irta|35|50
    Desert de les Palmes|40|50
    Penyagolosa|35|50
    Tinença de Benifassà|45|50
    Prat de Cabanes-Torreblanca|45|42,50
    Marjal de Pego-Oliva|40|42,50
    Montgó=Montgo|30|50
    Peñón de Ifach=Penyal d'Ifac|20|44,50
    Serra Gelada=Sierra Helada|30|50
    Font Roja=Carrascal de la Font Roja|35|50
    Sierra de Mariola|35|50
    Sierra de Aitana|35|50
    Salinas de Santa Pola|30|42,50
    El Hondo=El Fondo|35|42,50
    Lagunas de La Mata y Torrevieja|25|42,50
    Sierra de Escalona|40|50
    Sierra de Orihuela|40|50
    Sierra de Crevillente|40|50
    Hoces del Cabriel|35|50
    Chera-Sot de Chera|40|50
    Puebla de San Miguel natuurpark|45|50
    Sierra de la Muela|40|50
    Calblanque|30|50
    Cabo Cope|35|50
    Puntas de Calnegre|35|50
    Sierra Espuña=Sierra Espuna|30|50
    Carrascoy y El Valle|40|50
    Salinas de San Pedro del Pinatar|30|42,50
    Humedales del Mar Menor|35|42,50
    Sierra de la Pila|40|50
    Sierra del Carche|45|50
    Sierra de Salinas|40|50
    Sierra de Ricote|40|50
    Montseny natuurpark|25|50
    Montserrat natuurpark|20|50
    Sant Llorenç del Munt i l'Obac|35|50
    Serra de Collserola|30|50
    Garraf natuurpark|30|50
    Parc del Foix|40|50
    Olèrdola natuurpark|40|50
    Serralada Litoral|35|50
    Serralada de Marina|35|50
    Montnegre i el Corredor|35|50
    Cap de Creus|20|50
    Aiguamolls de l'Empordà|30|42,50
    Montgrí, Illes Medes i Baix Ter|30|50
    Zona Volcànica de la Garrotxa|30|50
    Fageda d'en Jordà|30|50
    Alta Garrotxa|35|50
    Cadí-Moixeró=Cadi-Moixero|30|50
    Alt Pirineu|30|50
    Capçaleres del Ter i del Freser|40|50
    Delta de l'Ebre=Ebrodelta|20|42,50
    Els Ports|30|50
    Serra de Montsant|35|50
    Poblet natuurgebied|35|50
    Muntanyes de Prades|35|50
    Congost de Mont-rebei|25|44,50
    Sierra y Cañones de Guara|30|50
    Posets-Maladeta|35|50
    Valles Occidentales|35|50
    Moncayo natuurpark|30|50
    Laguna de Gallocanta|35|42,50
    Galachos de La Alfranca|45|42,50
    Pinares de Rodeno|35|50
    Maestrazgo geopark|35|50
    Sierra de Albarracín|30|50
    Sierra de Javalambre|35|50
    Sierra de Gúdar|35|50
    Sierra de Guara|30|50
    Foz de Lumbier|35|50
    Foz de Arbayún|40|50
    Selva de Irati=Iratiwoud|25|50
    Urbasa-Andía=Urbasa-Andia|30|50
    Señorío de Bertiz=Bertiz|35|50
    Sierra de Aralar|30|50
    Laguna de Pitillas|40|42,50
    Embalse de las Cañas|45|42,50
    Sierra de Cebollera|35|50
    Sierra de la Demanda|30|50
    Sierra de Cameros|35|50
    Peñas de Iregua|45|50
    Sotos del Ebro|40|42,50
    Urdaibai|25|42,50
    Gorbeia=Gorbea|25|50
    Urkiola|25|50
    Aizkorri-Aratz|30|50
    Izki|35|50
    Valderejo|35|50
    Armañón=Armanon|35|50
    Pagoeta|35|50
    Aiako Harria=Peñas de Aya|35|50
    Jaizkibel|30|50
    Biotoop Gaztelugatxe=San Juan de Gaztelugatxe|25|50
    Flysch van Zumaia|25|44,50
    Salburua|35|42,50
    Marismas de Txingudi|40|42,50
    Oyambre natuurpark|30|50
    Saja-Besaya|30|50
    Collados del Asón|35|50
    Dunas de Liencres|30|33,50
    Marismas de Santoña|30|42,50
    Peña Cabarga|35|50
    Costa Quebrada|30|50
    Monte Buciero|35|50
    Desfiladero de la Hermida|30|50
    Fuentes Carrionas|35|50
    Montaña Palentina|35|50
    Somiedo|25|50
    Redes natuurpark|30|50
    Las Ubiñas-La Mesa|30|50
    Fuentes del Narcea, Degaña e Ibias|35|50
    Ponga natuurpark|30|50
    Sierra del Sueve|30|50
    Sierra del Aramo|35|50
    Reserva de Muniellos|30|50
    Playa de Gulpiyuri|30|24,44,50
    Bufones de Pría|30|44,50
    Bufones de Arenillas|35|44,50
    Cabo Vidio|30|50
    Cabo Busto|30|50
    Costa Occidental de Asturias|30|50
    Ría del Eo|30|42,50
    Ría de Villaviciosa|30|42,50
    Sierra de la Bobia|40|50
    Sierra de Carondio|40|50
    Valle del Trubia|35|50
    Desfiladero de las Xanas|30|50
    Ruta del Cares|20|50
    Lagos de Covadonga|20|42,50
    Vega de Ario|40|50
    Vega de Urriellu|35|50
  `, [36], 55, {
    land: "Spanje",
    continent: "EU"
  });

  /* ==========================================================
     159. SPAANSE GEBIEDEN - KWALITEITSCONTROLE
  ========================================================== */

  {
    // Sierra de las Quijadas bevindt zich in Argentinië.

    for (const record of zoekAlle(
      "Sierra de las Quijadas",
      "natuurgebied"
    )) {

      if (record.metadata.land === "Spanje") {
        records.delete(record.id);
      }

    }

    // Provinciehoofdsteden en bekende regionale steden.

    const wereldkaartSteden159 = [
      "Huesca",
      "Teruel",
      "Logroño",
      "Vitoria-Gasteiz",
      "Jaca",
      "Tudela",
      "Haro",
      "Calahorra",
      "Irún",
      "Eibar",
      "Gernika",
      "Durango Spanje",
      "Barakaldo",
      "Torrelavega",
      "Reinosa",
      "Avilés",
      "Mieres Asturias",
      "Cangas de Onís",
      "Villaviciosa",
      "Llanes",
      "Ribadesella"
    ];

    for (const naam of wereldkaartSteden159) {

      const record = selecteerGeografischePlaats(
        naam,
        "Spanje"
      );

      if (record) {
        koppel(record,43,55);
      }

    }

    // Veelgenoemde skigebieden.

    verwachtGeldig(48, `
      Formigal;
      Panticosa;
      Astún;
      Candanchú;
      Cerler;
      Valdelinares;
      Camarena de la Sierra;
      Alcalá de la Selva;
      Ezcaray;
      Valdezcaray;
      Alto Campoo;
      Brañavieja;
      Pajares;
      Valgrande-Pajares;
      Fuentes de Invierno
    `);

    verwachtOngeldig(48, `
      Logroño;
      Avilés;
      Santander;
      Gijón;
      Laredo;
      Santoña;
      Vitoria-Gasteiz
    `);

    verwachtGeldig(17, `
      Hondarribia;
      Zarautz;
      Getaria;
      Zumaia;
      Deba;
      Mutriku;
      Bermeo;
      Mundaka;
      Lekeitio;
      Ondarroa;
      Getxo;
      Sopela;
      Plentzia;
      Bakio;
      Castro Urdiales;
      Laredo;
      Santoña;
      Noja;
      Somo;
      Liencres;
      Suances;
      Comillas;
      San Vicente de la Barquera;
      Avilés;
      Ribadesella;
      Llanes;
      Cudillero;
      Luarca;
      Navia;
      Luanco;
      Candás;
      Tazones
    `);

    verwachtGeldig(36, `
      Doñana;
      Picos de Europa;
      Bardenas Reales;
      Cabo de Gata;
      Sierra Nevada;
      Garajonay;
      Timanfaya;
      Teide;
      Ordesa;
      Sierra de Guara;
      Selva de Irati;
      Gorbeia;
      Urkiola;
      Urdaibai;
      Somiedo;
      Delta de l'Ebre;
      Ebrodelta;
      Albufera;
      Sierra Espuña;
      Calblanque;
      Saja-Besaya;
      Muniellos;
      Torcal de Antequera;
      Lagos de Covadonga
    `);

    verwachtGeldig(50, `
      Albarracín;
      Valderrobres;
      Alquézar;
      Aínsa;
      Torla;
      Jaca;
      Benasque;
      Roncesvalles;
      Olite;
      Zugarramurdi;
      Elizondo;
      Haro;
      Ezcaray;
      San Millán de la Cogolla;
      Laguardia;
      Elciego;
      Santillana del Mar;
      Comillas;
      Potes;
      Fuente Dé;
      Bárcena Mayor;
      Covadonga;
      Cangas de Onís;
      Cudillero;
      Taramundi;
      Bulnes;
      Sotres;
      Ruta del Cares
    `);

  }

  /* ==========================================================
     160. EXTRA RAKETTEN EN INDEXCONTROLE
  ========================================================== */

  {
    const extraRaketten160 = [
      ["Isleta del Moro","stad",24],
      ["Aransa","stad",48],
      ["Valdelinares","stad",48],
      ["Candanchú","stad",48],
      ["Lles de Cerdanya","stad",48],
      ["Brañavieja","stad",48],
      ["Puebla de San Miguel natuurpark","natuurgebied",36],
      ["Sierra de Cardeña y Montoro","natuurgebied",36],
      ["Prat de Cabanes-Torreblanca","natuurgebied",36],
      ["Capçaleres del Ter i del Freser","natuurgebied",36],
      ["Galachos de La Alfranca","natuurgebied",36],
      ["Foz de Arbayún","natuurgebied",36],
      ["Peñas de Iregua","natuurgebied",36],
      ["Marismas de Txingudi","natuurgebied",42],
      ["Vega de Ario","natuurgebied",36],
      ["Marismas del Río Piedras","natuurgebied",42]
    ];

    for (const [naam,type,vraag] of extraRaketten160) {

      const kandidaten = zoekAlle(naam,type)
        .filter(record =>
          record.metadata.land === "Spanje" &&
          record.vragen.has(vraag)
        );

      if (kandidaten.length === 1) {

        kandidaten[0].raketten.add(vraag);

        raketTests.push({
          nummer: vraag,
          naam: kandidaten[0].naam,
          punten: 100
        });

      }

    }

    // De naamindex opnieuw opbouwen na de correcties.

    naamIndex.clear();

    for (const record of records.values()) {

      indexeer(record.naam,record);

      for (const alias of record.aliases) {
        indexeer(alias,record);
      }

    }

  }

  console.log(
    "[QuizBallon V10] Internationale uitbreiding deel 3B verwerkt."
  );

  /* ==========================================================
     EINDE DEEL 3B
     ONDERDELEN 151 T/M 160

     VOLGEND ONDERDEEL: 161
     SPANJE - GALICIË EN CASTILIË

     HOOFDSTRUCTUUR BLIJFT OPEN.
  ========================================================== */
   /* ==========================================================
     161. SPANJE - GALICIË
  ========================================================== */

  registreerSteden("Spanje","EU", `
    Vilagarcía de Arousa=Vilagarcia de Arousa|30|17,50
    Cambados|30|17,50
    O Grove=El Grove|30|17,24,50
    Sanxenxo=Sangenjo|25|17,24,50
    Portonovo|30|17,24,50
    Combarro|30|17,50
    Poio|35|17,50
    Marín=Marin|30|17,24,50
    Bueu|30|17,24,50
    Cangas de Morrazo|30|17,24,50
    Moaña=Moana|35|17,24,50
    Redondela|30|17,50
    Arcade Galicia|40|17,50
    Soutomaior|35|50
    Ponte Caldelas|40|50
    A Lama|45|50
    Fornelos de Montes|45|50
    Pazos de Borbén|45|
    Mos Galicia|40|
    O Porriño=Porriño|30|
    Salceda de Caselas|40|
    Salvaterra de Miño|35|50
    As Neves|40|50
    Arbo|40|50
    Crecente|45|50
    A Cañiza|40|50
    Covelo|45|50
    Mondariz|30|50
    Mondariz-Balneario|35|50
    Ponteareas|30|50
    Tui=Tuy|25|16,50
    Tomiño=Tomino|35|50
    O Rosal|35|50
    A Guarda=La Guardia|30|17,24,50
    Oia Galicia|35|17,50
    Baiona=Bayona|25|17,24,50
    Nigrán=Nigran|30|17,24,50
    Panxón=Panxon|35|17,24,50
    Gondomar|35|50
    Vincios|45|
    Sabarís=Sabaris|40|50
    Ramallosa|40|50
    Silleda|35|50
    Lalín=Lalin|30|50
    Vila de Cruces|40|50
    Agolada|40|50
    Rodeiro|45|50
    Dozón=Dozon|50|
    A Estrada|30|50
    Cuntis|35|50
    Caldas de Reis|30|50
    Moraña=Morana|40|50
    Campo Lameiro|35|50
    Cerdedo|40|50
    Cotobade|40|50
    Barro Pontevedra|45|
    Portas|45|
    Meis|40|50
    Ribadumia|40|50
    Meaño=Meano|40|50
    Vilanova de Arousa|35|17,24,50
    A Illa de Arousa|30|17,24,50
    Catoira|35|50
    Valga|40|
    Pontecesures|40|50
    Padrón=Padron|25|16,50
    Iria Flavia|35|50
    Dodro|40|50
    Rianxo=Rianjo|30|17,24,50
    Boiro|30|17,24,50
    A Pobra do Caramiñal|30|17,24,50
    Ribeira=Riveira|30|17,24,50
    Corrubedo|30|17,24,50
    Porto do Son|30|17,24,50
    Portosín=Portosin|35|17,24,50
    Noia=Noya|30|17,50
    Outes|40|17,50
    Muros Galicia|25|17,24,50
    Carnota|25|17,24,50
    Lira Galicia|35|17,24,50
    Louro Galicia|35|17,24,50
    Ézaro=Ezaro|30|17,24,50
    Dumbría=Dumbria|40|50
    Cee Galicia|30|17,50
    Corcubión=Corcubion|30|17,50
    Fisterra=Finisterre|20|15,17,24,50
    Lires|35|17,24,50
    Muxía=Mugia|25|17,24,50
    Camariñas=Camarinas|30|17,24,50
    Camelle|35|17,50
    Arou Galicia|40|17,24,50
    Ponte do Porto|40|50
    Vimianzo|35|50
    Zas Galicia|40|50
    Baio Galicia|40|50
    Laxe|25|17,24,50
    Cabana de Bergantiños|35|17,50
    Ponteceso|30|17,50
    Corme|30|17,24,50
    Malpica de Bergantiños=Malpica|25|17,24,50
    Buño=Buno|35|50
    Carballo|25|50
    Razo|30|17,24,50
    Baldaio|35|17,24,50
    Caión=Caion|30|17,24,50
    Arteixo|25|50
    Pastoriza Arteixo|40|
    Culleredo|30|
    Cambre|30|
    Oleiros|25|17,50
    Santa Cruz Oleiros|30|17,50
    Santa Cristina Oleiros|30|17,24,50
    Mera Oleiros|30|17,24,50
    Sada Galicia|25|17,24,50
    Miño=Mino|30|17,24,50
    Betanzos|25|16,50
    Bergondo|35|17,50
    Abegondo|40|50
    Oza-Cesuras|40|
    Coirós=Coiros|45|50
    Paderne|40|50
    Irixoa|45|50
    Aranga|45|50
    Curtis Galicia|40|
    Teixeiro|40|
    Sobrado dos Monxes|35|50
    Vilasantar|45|
    Mesía=Mesia|45|
    Frades|45|
    Ordes|35|
    Tordoia|45|
    Trazo|45|
    Oroso|40|
    Sigüeiro=Sigueiro|35|50
    Boqueixón=Boqueixon|40|50
    Vedra|40|50
    Teo Galicia|35|50
    Ames Galicia|30|
    Bertamiráns=Bertamirans|30|
    Milladoiro|30|
    Brión=Brion|40|50
    Negreira|30|50
    A Baña|45|
    Val do Dubra|45|50
    Santa Comba|35|50
    Mazaricos|40|50
    O Pino|35|50
    Arzúa=Arzua|25|50
    Melide|25|50
    Santiso|40|50
    Toques|40|50
    Boimorto|40|50
    Pontedeume|25|17,50
    Cabanas Galicia|30|17,24,50
    Ares Galicia|30|17,24,50
    Mugardos|30|17,50
    Fene|30|17,50
    Neda|35|17,50
    Narón=Naron|25|50
    Valdoviño=Valdovino|30|17,24,50
    Pantín=Pantin|30|17,24,50
    Cedeira|25|17,24,50
    San Andrés de Teixido|30|50
    Cariño=Carino|30|17,24,50
    Ortigueira|25|17,50
    Espasante|30|17,24,50
    Mañón=Manon|40|17,50
    O Barqueiro|30|17,24,50
    As Pontes de García Rodríguez|30|50
    Monfero|35|50
    A Capela|40|50
    San Sadurniño|40|50
    Moeche|40|50
    Cerdido|45|50
    As Somozas|45|
    Viveiro=Vivero|25|17,24,50
    Covas Viveiro|30|17,24,50
    Celeiro|35|17,50
    Xove|35|17,50
    Cervo Galicia|35|17,50
    San Cibrao|30|17,24,50
    Burela|25|17,24,50
    Foz Galicia|25|17,24,50
    Barreiros|30|17,24,50
    Ribadeo|20|17,50
    Rinlo|30|17,50
    Trabada|40|50
    Lourenzá=Lourenza|35|50
    Mondoñedo=Mondonedo|25|50
    Alfoz|35|50
    O Valadouro|35|50
    Ourol|40|50
    Muras|40|50
    Abadín=Abadin|40|50
    A Pastoriza|40|50
    Meira Galicia|35|50
    Pol Galicia|45|
    Riotorto|40|50
    A Pontenova|35|50
    A Fonsagrada|30|50
    Negueira de Muñiz|40|50
    Baleira|40|50
    Baralla|35|50
    Becerreá=Becerrea|35|50
    As Nogais|40|50
    Pedrafita do Cebreiro|30|50
    O Cebreiro|25|50
    Cervantes Galicia|40|50
    Navia de Suarna|35|50
    Triacastela|30|50
    Samos|25|50
    Sarria|20|50
    Láncara=Lancara|40|50
    O Páramo|40|50
    Paradela|40|50
    Portomarín=Portomarin|25|50
    Guntín=Guntin|40|50
    Monterroso|35|50
    Palas de Rei|25|50
    Antas de Ulla|35|50
    Taboada|40|50
    Chantada|30|50
    Carballedo|40|50
    O Saviñao|35|50
    Pantón=Panton|35|50
    Monforte de Lemos|25|16,50
    Sober|35|50
    Bóveda=Boveda|40|50
    O Incio|40|50
    A Pobra do Brollón|40|50
    Quiroga Galicia|30|50
    Ribas de Sil|35|50
    Folgoso do Courel|30|50
    Seoane do Courel|35|50
    Vilalba|30|50
    Guitiriz|30|50
    Begonte|40|
    Rábade=Rabade|35|50
    Outeiro de Rei|35|50
    Castro de Rei|40|50
    Cospeito|40|50
    Xermade|40|50
    Friol|35|50
    O Corgo|40|50
    Castroverde|35|50
    Ribadavia|25|50
    O Carballiño|25|50
    Boborás=Boboras|40|50
    Beariz|40|50
    Avión=Avion Galicia|40|50
    Leiro|35|50
    Cenlle|40|50
    Beade|40|50
    Carballeda de Avia|40|50
    Melón=Melon Galicia|40|50
    Castrelo de Miño|35|50
    Arnoia|35|50
    Cortegada|35|50
    Pontedeva|45|50
    Padrenda|40|50
    Gomesende|45|50
    Quintela de Leirado|45|50
    Ramirás=Ramiras|40|50
    Celanova|25|50
    Vilanova dos Infantes|30|50
    A Merca|40|50
    Cartelle|40|50
    Toén=Toen|40|50
    Barbadás=Barbadas|30|
    San Cibrao das Viñas|35|
    Taboadela|40|
    Allariz|20|15,50
    Xunqueira de Ambía|35|50
    Baños de Molgas|30|50
    Maceda|30|50
    Esgos|35|50
    Nogueira de Ramuín|35|50
    Luíntra=Luintra|35|50
    Parada de Sil|25|50
    A Teixeira|35|50
    Castro Caldelas|25|50
    Montederramo|35|50
    Chandrexa de Queixa|40|50
    Manzaneda|30|48,50
    A Pobra de Trives|30|50
    San Xoán de Río|40|50
    Larouco|40|50
    Petín=Petin|35|50
    A Rúa=A Rua|30|50
    Vilamartín de Valdeorras|35|50
    O Barco de Valdeorras|25|16,50
    Rubiá=Rubia|40|50
    Carballeda de Valdeorras|40|50
    A Veiga|35|50
    O Bolo|35|50
    Viana do Bolo|30|50
    Vilariño de Conso|40|50
    A Gudiña|35|50
    A Mezquita|40|50
    Riós=Rios|40|50
    Vilardevós=Vilardevos|40|50
    Verín=Verin|25|16,50
    Monterrei|30|50
    Oímbra=Oimbra|35|50
    Cualedro|40|50
    Laza|30|50
    Castrelo do Val|40|50
    Sarreaus|40|50
    Trasmiras|40|50
    Xinzo de Limia|25|50
    Sandiás=Sandias|40|50
    Vilar de Santos|40|50
    Rairiz de Veiga|40|50
    Porqueira|40|50
    Os Blancos|40|50
    Baltar Galicia|40|50
    Calvos de Randín|40|50
    Muíños=Muinos|35|50
    Bande Galicia|30|50
    Lobeira|40|50
    Entrimo|30|50
    Lobios|25|50
    Puxedo|40|50
  `, [], 55);

  /* ==========================================================
     162. SPANJE - CASTILIË EN LEÓN
  ========================================================== */

  registreerSteden("Spanje","EU", `
    Palencia|25|16,50
    Zamora|25|16,50
    Soria|25|16,50
    Ponferrada|25|16,50
    Astorga|25|50
    La Bañeza=La Baneza|30|50
    Benavente|30|50
    Toro Castilla|25|16,50
    Puebla de Sanabria|25|50
    Galende|35|50
    San Martín de Castañeda|35|50
    Ribadelago|35|50
    El Puente de Sanabria|35|50
    Trefacio|40|50
    Vigo de Sanabria|40|50
    Cobreros|40|50
    Requejo de Sanabria|40|50
    Padornelo|45|50
    Lubián=Lubian|40|50
    Hermisende|45|50
    Pías=Pias|45|50
    Porto de Sanabria|45|50
    Mombuey|40|50
    Rionegro del Puente|40|50
    Villardeciervos|35|50
    Ferreras de Arriba|40|50
    Ferreras de Abajo|40|50
    Tábara=Tabara|35|50
    Alcañices=Alcanices|35|50
    Trabazos|40|50
    Fonfría Zamora|45|50
    Rabanales|40|50
    Mahide|45|50
    Figueruela de Arriba|45|50
    San Vitero|40|50
    Villar del Buey|40|50
    Fermoselle|25|50
    Fariza|35|50
    Muga de Sayago|40|50
    Bermillo de Sayago|35|50
    Pereruela|35|50
    Moral de Sayago|40|50
    Villalcampo|35|50
    Carbajales de Alba|35|50
    Muelas del Pan|35|50
    Ricobayo|35|50
    Coreses|40|
    Monfarracinos|40|
    Morales del Vino|35|
    Villaralbo|35|
    Arcenillas|40|50
    El Perdigón|40|50
    Corrales del Vino|35|50
    Fuentesaúco=Fuentesauco|35|50
    Guarrate|40|50
    Fuentelapeña|40|50
    Villabuena del Puente|40|50
    Villamor de los Escuderos|40|50
    Cañizal=Canizal|40|50
    Castrillo de la Guareña|45|
    Peleagonzalo|45|50
    Morales de Toro|35|50
    Tagarabuena|40|50
    Villavendimio|40|50
    Valdefinjas|45|50
    Venialbo|40|50
    Sanzoles|40|50
    Medina de Rioseco|25|50
    Medina del Campo|25|50
    Tordesillas|20|16,50
    Simancas|25|16,50
    Laguna de Duero|25|
    Boecillo|30|50
    Viana de Cega|35|50
    Mojados|35|50
    Íscar=Iscar|30|50
    Pedrajas de San Esteban|35|50
    Portillo Valladolid|30|50
    Aldeamayor de San Martín|35|50
    La Pedraja de Portillo|40|50
    Olmedo|25|50
    Bocigas|40|50
    Almenara de Adaja|40|50
    Aguasal|45|
    Fuente-Olmedo|45|50
    Llano de Olmedo|45|50
    Hornillos de Eresma|45|50
    Alcazarén=Alcazaren|35|50
    Matapozuelos|35|50
    Pozaldez|40|50
    Serrada|35|50
    La Seca|35|50
    Rueda Valladolid|25|50
    Nava del Rey|30|50
    Alaejos|30|50
    Siete Iglesias de Trabancos|40|50
    Castronuño=Castronuno|35|50
    Pollos Valladolid|35|50
    Torrecilla de la Abadesa|40|50
    San Román de Hornija|40|50
    Villafranca de Duero|40|50
    Pedrosa del Rey|40|50
    Villalar de los Comuneros|30|50
    Marzales|45|
    Vega de Valdetronco|45|50
    Mota del Marqués|30|50
    San Cebrián de Mazote|35|50
    Urueña=Uruena|25|50
    Villardefrades|35|50
    Tiedra|30|50
    Pobladura de Sotiedra|45|
    Casasola de Arión|40|50
    Benafarces|40|50
    Villavellid|45|50
    Villalonso|35|50
    Villagarcía de Campos|35|50
    Villabrágima=Villabragima|35|50
    Morales de Campos|40|
    Tordehumos|35|50
    Villanueva de los Caballeros|40|50
    San Pedro de Latarce|40|50
    Villafrechós=Villafrechos|35|50
    Barcial de la Loma|40|50
    Villamuriel de Campos|40|50
    Villalón de Campos|30|50
    Cuenca de Campos|35|50
    Mayorga|30|50
    Castrobol|45|50
    Castroponce|45|50
    Villalba de la Loma|45|50
    Monasterio de Vega|45|50
    Saelices de Mayorga|45|50
    Melgar de Abajo|40|50
    Melgar de Arriba|40|50
    Santervás de Campos|40|50
    Zorita de la Loma|45|50
    Fontihoyuelo|45|
    Villacarralón|45|50
    Villacreces|50|50
    Becilla de Valderaduey|35|50
    Urones de Castroponce|45|50
    Bustillo de Chaves|45|
    Villanueva de la Condesa|45|50
    Aguilar de Campos|35|50
    Valdunquillo|40|50
    La Unión de Campos|35|50
    Villavicencio de los Caballeros|40|50
    Villacid de Campos|40|50
    Ceinos de Campos|40|50
    Villalba de los Alcores|35|50
    Montealegre de Campos|30|50
    Valdenebro de los Valles|40|50
    Palacios de Campos|45|50
    Castromonte|35|50
    La Mudarra|40|
    Valverde de Campos|40|50
    Tamariz de Campos|40|50
    Gatón de Campos|45|50
    Villabaruz de Campos|45|50
    Herrín de Campos|45|50
    Villafrades de Campos|45|50
    Berrueces|45|50
    Moral de la Reina|40|50
    Villalán de Campos|45|
    Bolaños de Campos|40|50
    Peñafiel=Penafiel|20|50
    Pesquera de Duero|25|50
    Valbuena de Duero|25|50
    San Bernardo Valladolid|35|50
    Quintanilla de Onésimo|30|16,50
    Sardón de Duero|35|50
    Tudela de Duero|25|16,50
    Herrera de Duero|35|50
    Cistérniga=Cisterniga|30|
    Santovenia de Pisuerga|30|
    Cabezón de Pisuerga|30|16,50
    Cigales|25|50
    Mucientes|30|50
    Fuensaldaña=Fuensaldana|25|50
    Trigueros del Valle|35|50
    Corcos|40|50
    Cubillas de Santa Marta|35|50
    Valoria la Buena|35|50
    San Martín de Valvení|40|50
    Renedo de Esgueva|30|50
    Castronuevo de Esgueva|35|50
    Villarmentero de Esgueva|40|50
    Olmos de Esgueva|40|50
    Villanueva de los Infantes Valladolid|40|50
    Piña de Esgueva|40|50
    Esguevillas de Esgueva|35|50
    Amusquillo|40|50
    Villafuerte de Esgueva|35|50
    Encinas de Esgueva|35|50
    Canillas de Esgueva|40|50
    Fombellida|40|50
    Torre de Esgueva|40|50
    Castroverde de Cerrato|40|50
    Roturas|45|50
    Curiel de Duero|30|50
    Bocos de Duero|35|50
    Valdearcos de la Vega|40|50
    Corrales de Duero|40|50
    San Llorente|40|50
    Castrillo de Duero|35|50
    Olmos de Peñafiel|40|50
    Mélida Valladolid|40|50
    Padilla de Duero|35|50
    Manzanillo|40|50
    Torre de Peñafiel|40|50
    Fompedraza|40|50
    Canalejas de Peñafiel|35|50
    Campaspero|30|50
    Bahabón=Bahabon|40|50
    Cogeces del Monte|35|50
    Torrescárcela=Torrescarcela|40|50
    Viloria Valladolid|40|50
    Santibáñez de Valcorba|40|50
    Traspinedo|30|50
    Montemayor de Pililla|30|50
    La Parrilla|35|50
    Cuéllar=Cuellar|25|50
    Coca Castilla|25|50
    Nava de la Asunción|30|50
    Navas de Oro|35|50
    Carbonero el Mayor|30|50
    Bernardos|35|50
    Migueláñez=Miguelanez|40|50
    Domingo García|40|50
    Yanguas de Eresma|40|50
    Santa María la Real de Nieva|30|50
    Nieva Segovia|35|50
    Ortigosa de Pestaño|40|50
    Anaya Segovia|40|50
    Garcillán=Garcillan|35|50
    Valverde del Majano|35|50
    Abades|35|50
    Martín Miguel|40|50
    Marugán=Marugan|35|50
    Bercial|40|50
    Sangarcía=Sangarcia|40|50
    Etreros|40|50
    Cobos de Segovia|40|50
    Monterrubio Segovia|40|50
    Villacastín=Villacastin|30|50
    Navas de San Antonio|35|50
    El Espinar|25|50
    San Rafael Segovia|25|50
    Los Ángeles de San Rafael|30|50
    Otero de Herreros|35|50
    Ortigosa del Monte|35|50
    La Losa|35|50
    Navas de Riofrío|35|50
    Revenga|35|50
    Hontoria Segovia|35|50
    Palazuelos de Eresma|30|50
    Tabanera del Monte|35|50
    San Ildefonso=La Granja de San Ildefonso|20|50
    Valsaín=Valsain|25|50
    Torrecaballeros|30|50
    Espirdo|35|50
    La Lastrilla|30|
    San Cristóbal de Segovia|30|
    Trescasas|35|50
    Sonsoto|40|50
    Cabanillas del Monte|35|50
    Sotosalbos|30|50
    Pelayos del Arroyo|40|50
    Collado Hermoso|35|50
    La Salceda|40|50
    Torre Val de San Pedro|40|50
    Val de San Pedro|40|50
    Navafría=Navafria|25|48,50
    Aldealengua de Pedraza|40|50
    Gallegos Segovia|40|50
    Matabuena|40|50
    Pedraza Segovia|20|50
    Rades de Abajo|40|50
    Orejana|40|50
    Requijada|40|50
    Valleruela de Pedraza|40|50
    Valleruela de Sepúlveda|40|50
    Sepúlveda=Sepulveda|25|50
    Duratón=Duraton|35|50
    Perorrubio|40|50
    Castrillo de Sepúlveda|40|50
    Villaseca Segovia|40|50
    Sebúlcor=Sebulcor|35|50
    Cantalejo|30|50
    Cabezuela|35|50
    Fuenterrebollo|35|50
    San Miguel de Bernuy|35|50
    Fuentidueña=Fuentiduena|30|50
    Sacramenia|30|50
    Cozuelos de Fuentidueña|40|50
    Membibre de la Hoz|40|50
    Valtiendas|35|50
    Torreadrada|40|50
    Castroserna de Arriba|40|50
    Castroserna de Abajo|40|50
    Prádena=Pradena|30|50
    Casla|35|50
    Sigueruelo|40|50
    Santo Tomé del Puerto|30|50
    Villarejo Segovia|40|50
    Siguero|40|50
    Cerezo de Arriba|30|50
    Cerezo de Abajo|35|50
    La Pinilla|20|48,50
    Riaza|25|50
    Riofrío de Riaza|35|50
    Hontanares de Riaza|35|50
    Madriguera|35|50
    El Muyo|35|50
    Becerril Segovia|35|50
    Serracín=Serracin|40|50
    Villacorta|35|50
    Alquité=Alquite|40|50
    Estebanvela|40|50
    Ayllón=Ayllon|25|50
    Francos Segovia|40|50
    Saldaña de Ayllón|40|50
    Santa María de Riaza|40|50
    Languilla|40|50
    Mazagatos|45|50
    Maderuelo|25|50
    Valdevacas de Montejo|40|50
    Montejo de la Vega de la Serrezuela|35|50
    Villaverde de Montejo|40|50
    Milagros Burgos|35|50
    Aranda de Duero|25|16,50
    Roa de Duero|30|50
    Gumiel de Izán|30|50
    Gumiel de Mercado|30|50
    Sotillo de la Ribera|35|50
    La Horra|30|50
    Anguix|35|50
    Olmedillo de Roa|35|50
    Pedrosa de Duero|30|50
    Quintanamanvirgo|40|50
    Guzmán Burgos|35|50
    Boada de Roa|40|50
    Mambrilla de Castrejón|35|50
    San Martín de Rubiales|35|50
    Berlangas de Roa|35|50
    Hontangas|35|50
    Adrada de Haza|35|50
    Haza Burgos|35|50
    Fuentecén=Fuentecen|35|50
    Fuentemolinos|40|50
    Fuentelisendo|40|50
    Pardilla|40|50
    Torregalindo|35|50
    Moradillo de Roa|35|50
    Aldehorno|40|50
    Fuentespina|30|50
    Fresnillo de las Dueñas|35|50
    Vadocondes|35|50
    Quemada|40|50
    Zazuar|35|50
    San Juan del Monte|40|50
    Peñaranda de Duero|25|50
    La Vid Burgos|30|50
    Guma|40|50
    Langa de Duero|30|50
    Alcubilla de Avellaneda|40|50
    San Esteban de Gormaz|25|16,50
    El Burgo de Osma=Burgo de Osma|25|50
    Osma Soria|30|50
    Ucero|30|50
    San Leonardo de Yagüe|30|50
    Navaleno|30|50
    Casarejos|35|50
    Santa María de las Hoyas|35|50
    Hontoria del Pinar|30|50
    Rabanera del Pinar|35|50
    Navas del Pinar|40|50
    La Gallega|35|50
    Huerta de Rey|30|50
    Arauzo de Miel|35|50
    Arauzo de Salce|40|50
    Arauzo de Torre|40|50
    Caleruega|30|50
    Santo Domingo de Silos|20|50
    Covarrubias|25|50
    Lerma Burgos|25|50
    Puentedura|35|50
    Retuerta Burgos|40|50
    Hortigüela=Hortiguela|35|50
    Mambrillas de Lara|40|50
    Lara de los Infantes|35|50
    Quintanilla de las Viñas|30|50
    Campolara|40|50
    Villaespasa|40|50
    Jaramillo de la Fuente|35|50
    Jaramillo Quemado|40|50
    Vizcaínos=Vizcainos|40|50
    Barbadillo del Mercado|35|50
    Salas de los Infantes|25|50
    Hacinas|35|50
    Moncalvillo|35|50
    Castrillo de la Reina|35|50
    Palacios de la Sierra|30|50
    Vilviestre del Pinar|35|50
    Regumiel de la Sierra|35|50
    Canicosa de la Sierra|35|50
    Quintanar de la Sierra|30|50
    Neila|25|50
    Duruelo de la Sierra|30|50
    Covaleda|30|50
    Vinuesa|25|50
    Molinos de Duero|30|50
    Salduero|35|50
    Abejar|30|50
    Cabrejas del Pinar|35|50
    Muriel Viejo|35|50
    Muriel de la Fuente|35|50
    Calatañazor=Calatanazor|25|50
    La Cuenca Soria|35|50
    Herreros Soria|35|50
    Cidones|35|50
    Ocenilla|40|50
    Pedrajas Soria|35|50
    Golmayo|30|
    Camaretas|35|
    Garray|30|50
    Numancia|25|50
    Almarza|30|50
    Tera Soria|35|50
    Espejo de Tera|35|50
    Chavaler|40|50
    San Andrés de Soria|40|50
    Gallinero Soria|40|50
    Póveda de Soria|35|50
    Barriomartín=Barriomartin|40|50
    Santa Cruz de Yanguas|35|50
    Villar del Río|30|50
    Bretún=Bretun|35|50
    Yanguas|25|50
    San Pedro Manrique|25|50
    Oncala|35|50
    Huérteles=Huerteles|40|50
    Matasejún=Matasejun|40|50
    Valdelavilla|35|50
    Sarnago|40|50
    Magaña=Magana|35|50
    Castilruiz|35|50
    Ágreda=Agreda|25|50
    Ólvega=Olvega|25|50
    Vozmediano|30|50
    Cueva de Ágreda|35|50
    Beratón=Beraton|35|50
    Borobia|30|50
    Noviercas|35|50
    Hinojosa del Campo|40|50
    Pozalmuro|40|50
    Matalebreras|40|50
    Fuentestrún=Fuentestrun|40|50
    Trévago=Trevago|40|50
    Valdegeña=Valdegena|40|50
    Aldealpozo|40|50
    Arancón=Arancon|40|50
    Aldealseñor=Aldealsenor|35|50
    Almazán=Almazan|25|16,50
    Medinaceli|20|50
    Arcos de Jalón|30|50
    Santa María de Huerta|25|50
    Monteagudo de las Vicarías|30|50
    Serón de Nágima|35|50
    Morón de Almazán|30|50
    Coscurita|35|50
    Matamala de Almazán|35|50
    Tardelcuende|30|50
    Quintana Redonda|30|50
    Fuentepinilla|35|50
    Andaluz Soria|40|50
    Berlanga de Duero|25|50
    Casillas de Berlanga|35|50
    Caltojar|35|50
    Rello|30|50
    Barahona|35|50
    Villasayas|35|50
    Baraona|35|50
    Romanillos de Medinaceli|35|50
    Yelo|40|50
    Miño de Medinaceli|40|50
    Torralba del Moral|35|50
    Ambrona|30|50
    Somaén=Somaen|30|50
    Jubera Soria|35|50
    Utrilla|35|50
    Almaluez|35|50
    Fuentelmonge|35|50
    Cihuela|35|50
    Deza Soria|30|50
    Almenar de Soria|35|50
    Cabrejas del Campo|40|50
    Alconaba|40|50
    Los Rábanos|30|50
    Navalcaballo|35|50
    Lubia|35|50
  `, [], 55);

  /* ==========================================================
     163. SPANJE - SALAMANCA EN ÁVILA
  ========================================================== */

  registreerSteden("Spanje","EU", `
    Ciudad Rodrigo|25|16,50
    Béjar=Bejar|25|50
    Peñaranda de Bracamonte|30|50
    Alba de Tormes|25|16,50
    Ledesma|25|16,50
    Vitigudino|30|50
    Lumbrales|30|50
    Aldeadávila de la Ribera|30|50
    Pereña de la Ribera|35|50
    Villarino de los Aires|35|50
    Trabanca|35|50
    Ahigal de los Aceiteros|40|50
    San Felices de los Gallegos|30|50
    Hinojosa de Duero|30|50
    La Fregeneda|30|50
    Saucelle|30|50
    Vilvestre|30|50
    Mieza|30|50
    Cerezal de Peñahorcada|40|50
    La Zarza de Pumareda|40|50
    Masueco|35|50
    Corporario|40|50
    Cabeza del Caballo|35|50
    Fuentes de Masueco|40|50
    La Peña Salamanca|35|50
    La Vídola=La Vidola|40|50
    Valsalabroso|40|50
    Las Uces|40|50
    Barruecopardo|35|50
    Saldeana|35|50
    Bermellar|35|50
    Encinasola de los Comendadores|40|50
    Cerralbo|40|50
    Olmedo de Camaces|40|50
    Bañobárez=Banobarez|35|50
    Bogajo|40|50
    Villavieja de Yeltes|35|50
    Yecla de Yeltes|35|50
    Retortillo Salamanca|35|50
    Boada Salamanca|40|50
    La Fuente de San Esteban|30|50
    Sancti-Spíritus=Sancti Spiritus|35|50
    Martín de Yeltes|40|50
    El Cubo de Don Sancho|35|50
    Buenamadre|40|50
    Pelarrodríguez=Pelarodriguez|40|50
    Carrascal del Obispo|40|50
    Vecinos Salamanca|35|50
    Matilla de los Caños del Río|35|50
    Robliza de Cojos|40|50
    Aldehuela de la Bóveda|40|50
    Garcirrey|40|50
    Barbadillo Salamanca|40|50
    Doñinos de Salamanca|35|
    Villamayor Salamanca|30|
    Villares de la Reina|30|
    Cabrerizos|30|
    Santa Marta de Tormes|25|16
    Carbajosa de la Sagrada|30|
    Aldeatejada|30|
    Carrascal de Barregas|35|
    Calzada de Valdunciel|35|50
    Valdunciel|40|50
    Topas|35|50
    Villanueva de Cañedo|40|50
    La Vellés=La Velles|35|50
    Castellanos de Moriscos|35|
    Moriscos|40|
    San Cristóbal de la Cuesta|35|
    Gomecello|35|
    Pedrosillo el Ralo|40|
    Pitiegua|40|
    Cantalpino|35|50
    Villoria Salamanca|35|50
    Villoruela|35|50
    Babilafuente|30|50
    Huerta Salamanca|35|50
    Encinas de Abajo|35|50
    Calvarrasa de Abajo|35|
    Calvarrasa de Arriba|35|50
    Pelabravo|35|
    Machacón=Machacon|40|50
    Nuevo Amatos|40|
    Villagonzalo de Tormes|35|50
    Garcihernández=Garcihernandez|35|50
    Coca de Alba|35|50
    Tordillos|40|50
    Macotera|35|50
    Santiago de la Puebla|35|50
    Salmoral|35|50
    Malpartida Salamanca|40|50
    Alaraz|35|50
    Mancera de Abajo|35|50
    Bóveda del Río Almar|35|50
    Nava de Sotrobal|40|50
    Aldeaseca de la Frontera|40|50
    Cantaracillo|35|50
    Paradinas de San Juan|35|50
    Rágama=Ragama|35|50
    Zorita de la Frontera|40|50
    Tarazona de Guareña|35|50
    Palaciosrubios|35|50
    Poveda de las Cintas|40|50
    Villar de Gallimazo|35|50
    Cordovilla|40|50
    Encinas de Arriba|40|50
    Sieteiglesias de Tormes|35|50
    Éjeme=Ejeme|40|50
    Galisancho|35|50
    Fresno Alhándiga|35|50
    Encinas de Arriba Salamanca|40|50
    Pedrosillo de los Aires|35|50
    Montejo Salamanca|35|50
    Pelayos Salamanca|35|50
    Salvatierra de Tormes|35|50
    Guijuelo|25|50
    Campillo de Salvatierra|35|50
    Palacios de Salvatierra|35|50
    Fuenterroble de Salvatierra|35|50
    Los Santos Salamanca|35|50
    Valdelacasa|35|50
    Valdefuentes de Sangusín|40|50
    Peromingo|40|50
    Ledrada|35|50
    Sanchotello|40|50
    Navalmoral de Béjar|40|50
    Fuentebuena|40|50
    La Calzada de Béjar|35|50
    Valverde de Valdelacasa|40|50
    Puerto de Béjar|30|50
    Cantagallo|35|50
    Peñacaballera=Penacaballera|35|50
    Montemayor del Río|30|50
    Lagunilla Salamanca|35|50
    El Cerro|35|50
    Valdelageve|40|50
    Horcajo de Montemayor|35|50
    Cristóbal Salamanca|35|50
    Santibáñez de Béjar|35|50
    Sorihuela|35|50
    Fresnedoso|40|50
    Vallejera de Riofrío|35|50
    La Hoya Salamanca|35|48,50
    Navacarros|35|50
    Palomares de Béjar|35|50
    Candelario|20|50
    Sierra de Béjar-La Covatilla=La Covatilla|25|48,50
    La Alberca|20|50
    Mogarraz|25|50
    Miranda del Castañar|25|50
    Sequeros|30|50
    San Martín del Castañar|25|50
    Villanueva del Conde|30|50
    Casas del Conde|30|50
    Monforte de la Sierra|35|50
    Cepeda Salamanca|35|50
    Madroñal=Madronal|35|50
    Herguijuela de la Sierra|35|50
    Sotoserrano|30|50
    Pinedas|35|50
    Molinillo|40|50
    Garcibuey|35|50
    Valero Salamanca|35|50
    San Miguel de Valero|35|50
    San Esteban de la Sierra|30|50
    Santibáñez de la Sierra|35|50
    Linares de Riofrío|30|50
    Escurial de la Sierra|35|50
    Navarredonda de la Rinconada|35|50
    Rinconada de la Sierra|35|50
    Tejeda y Segoyuela|35|50
    Tamames|30|50
    La Bastida|35|50
    Cilleros de la Bastida|40|50
    Cereceda de la Sierra|35|50
    El Cabaco|30|50
    Nava de Francia|30|50
    El Maíllo=El Maillo|30|50
    Monsagro|30|50
    Serradilla del Arroyo|35|50
    Serradilla del Llano|35|50
    Guadapero|40|50
    Tenebrón=Tenebron|35|50
    Morasverdes|35|50
    Dios le Guarde|35|50
    Alba de Yeltes|35|50
    Aldehuela de Yeltes|35|50
    La Encina|35|50
    El Bodón=El Bodon|35|50
    Fuenteguinaldo|30|50
    Robleda Salamanca|35|50
    Villasrubias|35|50
    Peñaparda=Penaparda|35|50
    El Payo|35|50
    Navasfrías=Navasfrias|35|50
    Casillas de Flores|35|50
    La Alamedilla|40|50
    La Alberguería de Argañán|40|50
    Puebla de Azaba|35|50
    Ituero de Azaba|40|50
    Campillo de Azaba|35|50
    Espeja|35|50
    Fuentes de Oñoro|30|50
    Aldea del Obispo|35|50
    Villar de Ciervo|35|50
    Villar de la Yegua|35|50
    Castillejo de Martín Viejo|35|50
    Saelices el Chico|35|50
    Carpio de Azaba|35|50
    Gallegos de Argañán|35|50
    Martiago|35|50
    Agallas Salamanca|35|50
    Herguijuela de Ciudad Rodrigo|35|50
    Arenas de San Pedro|25|50
    Candeleda|25|50
    El Barco de Ávila|25|16,50
    Piedrahíta=Piedrahita|25|50
    Arévalo=Arevalo|25|50
    Madrigal de las Altas Torres|25|50
    Las Navas del Marqués|25|50
    El Tiemblo|25|50
    Cebreros|25|50
    El Hoyo de Pinares|30|50
    Navalperal de Pinares|30|50
    Peguerinos|30|50
    Santa María de la Alameda|30|50
    Aldeavieja|35|50
    Blascoeles|40|50
    Ojos-Albos|35|50
    Berrocalejo de Aragona|40|
    Mediana de Voltoya|40|50
    Tolbaños=Tolbanos|40|50
    Mingorría=Mingorria|35|50
    Zorita de los Molinos|40|50
    Santo Domingo de las Posadas|40|50
    Velayos|35|50
    Vega de Santa María|35|50
    Peñalba de Ávila|35|50
    Gotarrendura|35|50
    El Oso Ávila|35|50
    Riocabado|40|50
    Hernansancho|35|50
    Villanueva de Gómez|35|50
    El Bohodón|35|50
    Tiñosillos=Tinosillos|35|50
    Nava de Arévalo|35|50
    San Vicente de Arévalo|40|50
    Cabizuela|40|50
    Papatrigo|35|50
    San Juan de la Encinilla|40|50
    Aveinte|40|50
    Santo Tomé de Zabarcos|40|50
    Brabos|40|
    Muñogrande=Munogrande|40|
    Muñomer del Peco|40|
    Narros de Saldueña|35|50
    Albornos|35|50
    Crespos|35|50
    Chaherrero|40|50
    Constanzana|40|50
    Donjimeno|40|
    Langa Ávila|35|50
    Palacios de Goda|35|50
    Adanero|35|50
    Sanchidrián=Sanchidrian|30|50
    Pajares de Adaja|35|50
    Blascosancho|35|50
    Maello|30|50
    Labajos|35|50
    San García de Ingelmos|40|50
    Mirueña de los Infanzones|35|50
    Cabezas del Villar|35|50
    Gallegos de Sobrinos|40|50
    Hurtumpascual|40|50
    Vita Ávila|40|50
    Muñico=Munico|35|50
    San Pedro del Arroyo|35|50
    El Parral|40|50
    Bularros|35|50
    Monsalupe|40|50
    Cardeñosa=Cardenosa|30|50
    Martiherrero|35|50
    Narrillos de San Leonardo|35|50
    La Colilla|35|50
    El Fresno|35|50
    Niharra|35|50
    Salobral Ávila|35|50
    Gemuño=Gemuno|35|50
    Mironcillo|35|50
    Sotalbo|35|50
    Solosancho|30|50
    Baterna|35|50
    Villaviciosa Ávila|35|50
    Robledillo|35|50
    La Hija de Dios|35|50
    Mengamuñoz=Mengamunoz|35|50
    Muñana=Munana|30|50
    La Torre Ávila|35|50
    Villatoro|30|50
    Vadillo de la Sierra|35|50
    Villanueva del Campillo|35|50
    Bonilla de la Sierra|30|50
    Tórtoles=Tortoles|35|50
    Becedillas|35|50
    Malpartida de Corneja|35|50
    San Bartolomé de Corneja|35|50
    Santa María del Berrocal|30|50
    El Mirón=El Miron|30|50
    La Horcajada|30|50
    Santiago del Collado|35|50
    Navacepedilla de Corneja|35|50
    Villafranca de la Sierra|30|50
    Casas del Puerto|35|50
    San Martín de la Vega del Alberche|35|50
    Navadijos|35|50
    Garganta del Villar|35|50
    Hoyorredondo|35|50
    Aldealabad del Mirón|40|50
    Collado del Mirón|40|50
    San Miguel de Corneja|35|50
    Mesegar de Corneja|35|50
    Navarredonda de Gredos|25|50
    Hoyos del Espino|20|50
    Hoyos del Collado|30|50
    Hoyos de Miguel Muñoz|35|50
    San Martín del Pimpollar|30|50
    Navalsauz|35|50
    Cepeda la Mora|35|50
    Navacepeda de Tormes|30|50
    San Juan de Gredos|30|50
    Zapardiel de la Ribera|35|50
    Navatejares|35|50
    Tormellas|35|50
    Navalperal de Tormes|30|50
    Aliseda de Tormes|35|50
    Santiago de Tormes|35|50
    Bohoyo|25|50
    Navamediana|35|50
    La Aliseda de Tormes|35|50
    Los Llanos de Tormes|35|50
    Hermosillo Ávila|40|50
    La Carrera|35|50
    El Losar del Barco|35|50
    San Lorenzo de Tormes|35|50
    Santa María de los Caballeros|35|50
    Becedas|30|50
    Gilbuena|35|50
    Junciana|35|50
    Medinilla|35|50
    Neila de San Miguel|35|50
    San Bartolomé de Béjar|35|50
    Solana de Ávila|30|50
    Puerto Castilla|35|50
    Tremedal|35|50
    Umbrías=Umbrias|35|50
    Gil García|40|50
    Cabezas Altas|35|50
    Cabezas Bajas|35|50
    Nava del Barco|30|50
    Navalonguilla|30|50
    Navalguijo|30|50
    Tornavacas|25|50
    Mombeltrán=Mombeltran|25|50
    Cuevas del Valle|25|50
    Villarejo del Valle|30|50
    San Esteban del Valle|30|50
    Santa Cruz del Valle|30|50
    El Arenal Ávila|25|50
    El Hornillo|30|50
    Guisando|25|50
    Poyales del Hoyo|30|50
    Ramacastañas=Ramacastanas|35|50
    Hontanares Ávila|35|50
    La Parra Ávila|35|50
    Lanzahíta=Lanzahita|30|50
    Pedro Bernardo|25|50
    Gavilanes|30|50
    Mijares Ávila|30|50
    Casavieja|25|50
    Piedralaves|25|50
    La Adrada|25|50
    Sotillo de la Adrada|25|50
    Higuera de las Dueñas|30|50
    Fresnedilla|35|50
    Casillas Ávila|30|50
    Navahondilla|30|50
    Santa María del Tiétar|30|50
    Navaluenga|25|50
    Burgohondo|25|50
    Navalmoral de la Sierra|30|50
    San Juan del Molinillo|35|50
    Navalacruz|35|50
    Navarredondilla|35|50
    Navatalgordo|35|50
    Navaquesera|35|50
    Hoyocasero|25|50
    Navalosa|30|50
    Cepeda la Mora Ávila|35|50
    Navarrevisca|30|50
    Serranillos|30|50
    San Bartolomé de Pinares|30|50
    Herradón de Pinares|30|50
    La Cañada Ávila|30|50
    Santa Cruz de Pinares|35|50
    San Juan de la Nava|30|50
    El Barraco|25|50
    Candelera Ávila|35|50
  `, [], 55);

  /* ==========================================================
     164. SPANJE - CASTILIË-LA MANCHA
  ========================================================== */

  registreerSteden("Spanje","EU", `
    Albacete|20|50
    Ciudad Real|25|50
    Cuenca Spanje|20|15,16,50
    Guadalajara Spanje|25|50
    Talavera de la Reina|25|16,50
    Puertollano|30|50
    Tomelloso|30|50
    Alcázar de San Juan|25|50
    Valdepeñas=Valdepenas|25|50
    Manzanares|30|50
    Daimiel|30|50
    Almagro|25|50
    Campo de Criptana|25|50
    Consuegra|25|50
    Madridejos|30|50
    Mora Toledo|30|50
    Sonseca|30|50
    Orgaz|30|50
    Los Yébenes|30|50
    Guadamur|30|50
    Polán=Polan|35|50
    Argés=Arges|30|
    Cobisa|35|
    Burguillos de Toledo|35|
    Nambroca|35|
    Layos|35|50
    Casasbuenas|40|50
    Noez|35|50
    Totanés=Totanes|40|50
    Pulgar Toledo|35|50
    Cuerva|35|50
    Gálvez=Galvez|30|50
    Menasalbas|35|50
    San Pablo de los Montes|30|50
    Las Ventas con Peña Aguilera|30|50
    Hontanar|30|50
    Navahermosa|30|50
    Los Navalmorales|30|50
    Los Navalucillos|30|50
    Espinoso del Rey|35|50
    Torrecilla de la Jara|35|50
    Retamoso de la Jara|40|50
    Robledo del Mazo|35|50
    Anchuras|35|50
    Sevilleja de la Jara|35|50
    La Nava de Ricomalillo|35|50
    Belvís de la Jara|30|50
    Alcaudete de la Jara|30|50
    Aldeanueva de Barbarroya|35|50
    Azután=Azutan|35|50
    El Puente del Arzobispo|25|50
    Alcolea de Tajo|35|50
    Oropesa Toledo|25|50
    Lagartera|30|50
    Herreruela de Oropesa|35|50
    Caleruela|35|50
    Calzada de Oropesa|35|50
    Torralba de Oropesa|35|50
    Navalcán=Navalcan|30|50
    Parrillas|35|50
    Velada|30|50
    Gamonal Toledo|35|50
    Mejorada Toledo|30|50
    Segurilla|30|50
    Cervera de los Montes|35|50
    Pepino Toledo|35|50
    San Román de los Montes|30|50
    Castillo de Bayuela|30|50
    Hinojosa de San Vicente|35|50
    El Real de San Vicente|30|50
    Almendral de la Cañada|35|50
    Navamorcuende|30|50
    Sartajada|35|50
    La Iglesuela del Tiétar|30|50
    Buenaventura Toledo|35|50
    Montesclaros|35|50
    Sotillo de las Palomas|35|50
    Marrupe|35|50
    Cardiel de los Montes|35|50
    Garciotum|35|50
    Nuño Gómez=Nuno Gomez|35|50
    Pelahustán=Pelahustan|30|50
    Nombela|30|50
    El Casar de Escalona|30|50
    Escalona Toledo|25|16,50
    Paredes de Escalona|35|50
    Hormigos|35|50
    Quismondo|30|50
    Maqueda|25|50
    Santa Olalla Toledo|30|50
    Otero Toledo|35|50
    Domingo Pérez|35|50
    Erustes|35|50
    Cebolla Toledo|30|50
    Montearagón=Montearagon|35|50
    Lucillos|35|50
    Los Cerralbos|35|50
    Illán de Vacas|45|50
    Cazalegas|30|50
    La Pueblanueva|30|50
    San Bartolomé de las Abiertas|35|50
    Las Herencias|30|50
    Calera y Chozas|30|50
    Torrijos|25|50
    Gerindote|30|
    Novés=Noves|30|50
    Fuensalida|25|
    Portillo de Toledo|30|
    Huecas|35|50
    Rielves|35|50
    Barcience|35|50
    Burujón=Burujon|25|50
    Escalonilla|30|50
    La Puebla de Montalbán|25|50
    El Carpio de Tajo|30|50
    Malpica de Tajo|30|50
    Mesegar de Tajo|35|50
    La Mata Toledo|35|50
    Carmena|35|50
    Alcabón=Alcabon|35|50
    Santo Domingo-Caudilla|35|50
    Camarena|30|
    Arcicóllar=Arcicollar|35|
    Camarenilla|35|
    Bargas|25|
    Olías del Rey|25|
    Magán=Magan|30|
    Mocejón=Mocejon|30|
    Villaseca de la Sagra|30|50
    Añover de Tajo|25|50
    Alameda de la Sagra|30|50
    Cobeja|30|
    Pantoja|30|
    Numancia de la Sagra|30|
    Yuncos|25|
    Illescas|20|50
    Yeles|30|
    Esquivias|25|50
    Borox|30|50
    Seseña=Sesena|25|
    Ontígola=Ontigola|30|
    Ocaña=Ocana|20|50
    Yepes|25|50
    Ciruelos|35|50
    Huerta de Valdecarábanos|30|50
    Dosbarrios|30|50
    Cabañas de Yepes|35|50
    Villamuelas|35|50
    Villasequilla|30|50
    Tembleque|20|50
    El Romeral|30|50
    La Guardia Toledo|30|50
    Lillo Toledo|30|50
    Corral de Almaguer|25|50
    Cabezamesada|35|50
    Villanueva de Alcardete|30|50
    Quintanar de la Orden|25|50
    Miguel Esteban|30|50
    El Toboso|20|50
    La Puebla de Almoradiel|30|50
    La Villa de Don Fadrique|30|50
    Villacañas=Vill acanas|25|50
    Quero|30|50
    Villafranca de los Caballeros|25|50
    Camuñas=C amunas|30|50
    Turleque|35|50
    Urda|25|50
    Puerto Lápice=Puerto Lapice|25|50
    Herencia Ciudad Real|25|50
    Villarta de San Juan|30|50
    Arenas de San Juan|35|50
    Las Labores|35|50
    Villarrubia de los Ojos|25|50
    Fuente el Fresno|30|50
    Malagón=Malagon|25|50
    Fernán Caballero|30|50
    Carrión de Calatrava|30|50
    Torralba de Calatrava|30|50
    Miguelturra|25|50
    Poblete|30|50
    Alcolea de Calatrava|30|50
    Picón=Picon|30|50
    Piedrabuena|25|50
    Porzuna|30|50
    El Robledo|30|50
    Alcoba Ciudad Real|30|50
    Horcajo de los Montes|30|50
    Navalpino|35|50
    Arroba de los Montes|35|50
    Fontanarejo|35|50
    Retuerta del Bullaque|30|50
    Navas de Estena|30|50
    Luciana|35|50
    Abenójar=Abenojar|30|50
    Saceruela|30|50
    Agudo Ciudad Real|30|50
    Puebla de Don Rodrigo|30|50
    Valdemanco del Esteras|35|50
    Almadén=Almaden|25|50
    Almadenejos|30|50
    Chillón=Chillon|30|50
    Guadalmez|30|50
    Alamillo|35|50
    Brazatortas|30|50
    Veredas|35|50
    Cabezarrubias del Puerto|30|50
    Hinojosas de Calatrava|30|50
    Mestanza|30|50
    Solana del Pino|30|50
    San Lorenzo de Calatrava|35|50
    Fuencaliente Ciudad Real|30|50
    Argamasilla de Calatrava|25|50
    Villamayor de Calatrava|30|50
    Caracuel de Calatrava|35|50
    Corral de Calatrava|30|50
    Cañada de Calatrava|35|50
    Villar del Pozo|35|50
    Ballesteros de Calatrava|35|50
    Valenzuela de Calatrava|35|50
    Granátula de Calatrava|30|50
    Moral de Calatrava|25|50
    Bolaños de Calatrava|25|50
    Pozuelo de Calatrava|30|50
    Aldea del Rey|25|50
    Calzada de Calatrava|25|50
    Santa Cruz de Mudela|25|50
    Viso del Marqués|25|50
    Almuradiel|30|50
    Castellar de Santiago|30|50
    Torrenueva Ciudad Real|30|50
    Torre de Juan Abad|30|50
    Villamanrique|30|50
    Puebla del Príncipe|30|50
    Terrinches|30|50
    Albaladejo|30|50
    Santa Cruz de los Cáñamos|35|50
    Montiel|25|50
    Villanueva de los Infantes|20|50
    Cózar=Cozar|30|50
    Almedina|30|50
    Fuenllana|30|50
    Villahermosa Ciudad Real|25|50
    Carrizosa|30|50
    Alhambra Ciudad Real|25|50
    La Solana|25|50
    San Carlos del Valle|25|50
    Membrilla|25|50
    Llanos del Caudillo|35|50
    Argamasilla de Alba|25|50
    Ruidera|25|50
    Ossa de Montiel|25|50
    Villarrobledo|25|50
    Socuéllamos=Socuellamos|25|50
    Pedro Muñoz=Pedro Munoz|25|50
    Mota del Cuervo|25|50
    Las Mesas|30|50
    El Pedernoso|30|50
    Santa María de los Llanos|35|50
    Los Hinojosos|35|50
    Monreal del Llano|35|50
    Belmonte Cuenca|20|50
    Villaescusa de Haro|30|50
    Rada de Haro|40|50
    Tresjuncos|35|50
    Osa de la Vega|35|50
    Fuentelespino de Haro|35|50
    Villalgordo del Marquesado|35|50
    Alconchel de la Estrella|35|50
    Montalbanejo|40|50
    Haro Cuenca|40|
    La Almarcha|35|50
    Castillo de Garcimuñoz|25|50
    Honrubia|30|50
    Cañada Juncosa|35|50
    Atalaya del Cañavate|35|50
    El Cañavate|35|50
    Tébar=Tebar|35|50
    San Clemente|20|50
    El Provencio|25|50
    Las Pedroñeras=Las Pedroneras|25|50
    Casas de Haro|30|50
    Casas de Fernando Alonso|30|50
    Casas de los Pinos|30|50
    Pozoamargo|35|50
    Sisante|30|50
    Vara de Rey|30|50
    Casas de Benítez|30|50
    El Picazo|30|50
    Villanueva de la Jara|25|50
    Iniesta Cuenca|25|50
    Ledaña=Ledana|30|50
    Graja de Iniesta|35|50
    Castillejo de Iniesta|35|50
    Minglanilla|30|50
    Villalpardo|35|50
    Villarta Cuenca|35|50
    El Herrumblar|35|50
    Puebla del Salvador|35|50
    La Pesquera|35|50
    Enguídanos=Enguidanos|30|50
    Cardenete|30|50
    Víllora=Villora|35|50
    Yémeda=Yemeda|40|50
    Arguisuelas|35|50
    Carboneras de Guadazaón|30|50
    Reíllo=Reillo|35|50
    Monteagudo de las Salinas|35|50
    Almodóvar del Pinar|30|50
    Gabaldón=Gabaldon|35|50
    Motilla del Palancar|25|50
    Alarcón=Alarcon|20|50
    Olmedilla de Alarcón|35|50
    Valverde de Júcar|25|50
    Buenache de Alarcón|30|50
    Hontecillas|35|50
    Piqueras del Castillo|35|50
    Chumillas|35|50
    Solera de Gabaldón|35|50
    Olmeda del Rey|35|50
    Albaladejo del Cuende|35|50
    Villaverde y Pasaconsol|35|50
    Belmontejo|35|50
    San Lorenzo de la Parrilla|30|50
    La Hinojosa|35|50
    Cervera del Llano|35|50
    Olivares de Júcar|35|50
    Torrubia del Castillo|40|50
    Montalbo|30|50
    Zafra de Záncara|30|50
    Villares del Saz|30|50
    Villar de Cañas|30|50
    Villarejo de Fuentes|30|50
    Puebla de Almenara|30|50
    Almonacid del Marquesado|30|50
    Saelices Cuenca|25|50
    Segóbriga=Segobriga|25|50
    Uclés=Ucles|20|50
    Tribaldos|35|50
    Villarrubio|35|50
    Rozalén del Monte|35|50
    Tarancón=Tarancon|25|50
    Fuente de Pedro Naharro|30|50
    Horcajo de Santiago|25|50
    Pozorrubio de Santiago|35|50
    Torrubia del Campo|35|50
    El Acebrón=El Acebron|35|50
    Almendros|35|50
    Villamayor de Santiago|25|50
    Hontanaya|35|50
    Villanueva de Alcardete Cuenca|35|
  `, [], 55);

  /* ==========================================================
     165. SPAANSE EILANDEN - BALEAREN
  ========================================================== */

  registreerObjecten("eiland", `
    Mallorca=Majorca|10|21,22,23,24,43,50
    Menorca=Minorca|15|21,22,23,24,43,50
    Ibiza=Eivissa|10|21,22,23,24,43,50
    Formentera|25|21,22,23,24,43,50
    Cabrera Baleares=Cabrera|50|21,23,43,50
    Sa Dragonera=Dragonera|55|21,43,50
    Es Vedrà=Es Vedra|45|21,43,50
    Es Vedranell|65|21
    S'Espalmador=Espalmador|55|21,24,50
    S'Espardell=Espardell|65|21
    Tagomago|60|21,50
    Illa de l'Aire|70|21
    Illa d'en Colom|65|21,24,50
    Illa del Rei|65|21,50
    Illa Plana Menorca|75|21
    Illa de ses Rates|80|21
    Illa de sa Porrassa|75|21
    Illa des Conills|75|21
    Na Redona|80|21
    Na Foradada|75|21
  `, [], 55, {
    land: "Spanje",
    continent: "EU"
  });

  registreerObjecten("eilandengroep", `
    Balearen=Balearische Eilanden=Islas Baleares|15|25,43,50
    Pityusen=Pitiusen=Islas Pitiusas|65|25,50
    Cabrera-archipel|65|25,50
  `, [], 55, {
    land: "Spanje",
    continent: "EU"
  });

  registreerSteden("Spanje","EU", `
    Palma de Mallorca=Palma|10|15,17,24,43,50
    Alcúdia=Alcudia|15|15,17,24,50
    Port d'Alcúdia=Puerto de Alcudia|20|17,24,50
    Pollença=Pollensa|25|50
    Port de Pollença=Puerto Pollensa|25|17,24,50
    Cala Sant Vicenç|30|17,24,50
    Formentor|25|17,24,50
    Can Picafort|20|17,24,50
    Playa de Muro|20|17,24,50
    Son Serra de Marina|35|17,24,50
    Colònia de Sant Pere|35|17,24,50
    Betlem|40|17,50
    Artà=Arta|25|50
    Capdepera|25|50
    Cala Ratjada|20|17,24,50
    Font de sa Cala|30|17,24,50
    Canyamel|25|17,24,50
    Cala Mesquida|25|17,24,50
    Cala Millor|15|17,24,50
    Cala Bona|20|17,24,50
    Costa dels Pins|30|17,24,50
    Son Servera|30|50
    Sa Coma|20|17,24,50
    S'Illot=S Illot|25|17,24,50
    Porto Cristo|20|17,24,50
    Cala Mendia|30|17,24,50
    Cala Anguila|30|17,24,50
    Cala Romàntica=Cala Romantica|25|17,24,50
    Cales de Mallorca|25|17,24,50
    Cala Murada|30|17,24,50
    Portocolom=Porto Colom|20|17,24,50
    Cala Marçal=Cala Marcal|30|17,24,50
    Cala d'Or|15|17,24,50
    Cala Ferrera|25|17,24,50
    Cala Serena|30|17,24,50
    Porto Petro|25|17,24,50
    Cala Egos|25|17,24,50
    Cala Mondragó=Cala Mondrago|25|17,24,50
    Cala Figuera|25|17,50
    Cala Santanyí=Cala Santanyi|25|17,24,50
    Santanyí=Santanyi|25|50
    Cala Llombards|25|17,24,50
    Es Llombards|35|50
    Ses Salines Mallorca|30|50
    Colònia de Sant Jordi|25|17,24,50
    Es Trenc|15|17,24,50
    Sa Ràpita=Sa Rapita|25|17,24,50
    S'Estanyol de Migjorn|35|17,50
    Llucmajor|25|50
    S'Arenal=El Arenal|15|17,24,50
    Can Pastilla|20|17,24,50
    Cala Estància|30|17,24,50
    Ciudad Jardín Mallorca|25|17,24,50
    Portixol|25|17,50
    Cala Major|20|17,24,50
    Illetes|25|17,24,50
    Portals Nous|25|17,24,50
    Puerto Portals|25|17,50
    Palmanova=Palma Nova|15|17,24,50
    Magaluf|15|17,24,50
    Son Ferrer|35|
    El Toro Mallorca|30|17,24,50
    Santa Ponsa=Santa Ponça|15|17,24,50
    Costa de la Calma|30|17,24,50
    Peguera=Paguera|20|17,24,50
    Cala Fornells|25|17,24,50
    Camp de Mar|25|17,24,50
    Andratx|25|50
    Port d'Andratx=Puerto de Andratx|25|17,50
    Sant Elm=San Telmo|25|17,24,50
    S'Arracó=S Arraco|35|50
    Estellencs|30|50
    Banyalbufar|25|50
    Port des Canonge|35|17,50
    Esporles|30|50
    Valldemossa|20|50
    Deià=Deia|20|50
    Cala Deià=Cala Deia|30|17,24,50
    Sóller=Soller|20|50
    Port de Sóller=Puerto de Soller|15|17,24,50
    Fornalutx|25|50
    Biniaraix|35|50
    Escorca|35|50
    Lluc Mallorca|25|50
    Sa Calobra|20|17,24,50
    Cala Tuent|30|17,24,50
    Bunyola|30|50
    Orient Mallorca|30|50
    Alaró=Alaro|25|50
    Santa Maria del Camí|25|50
    Consell Mallorca|30|50
    Binissalem|25|50
    Lloseta|30|50
    Inca Mallorca|25|50
    Selva Mallorca|30|50
    Caimari|30|50
    Mancor de la Vall|35|50
    Biniamar|35|50
    Moscari|35|50
    Campanet|30|50
    Búger=Buger|35|50
    Sa Pobla|25|50
    Muro Mallorca|30|50
    Santa Margalida|30|50
    Maria de la Salut|30|50
    Ariany|35|50
    Petra Mallorca|25|50
    Sineu|25|50
    Lloret de Vistalegre|35|50
    Costitx|35|50
    Sencelles|30|50
    Biniali|35|50
    Santa Eugènia Mallorca|35|50
    Algaida|30|50
    Pina Mallorca|35|50
    Randa Mallorca|30|50
    Montuïri=Montuiri|30|50
    Sant Joan Mallorca|30|50
    Vilafranca de Bonany|30|50
    Porreres|25|50
    Felanitx|25|50
    Cas Concos|35|50
    S'Horta|35|50
    Calonge Mallorca|35|50
    Campos Mallorca|25|50
    Manacor|20|50
    Sant Llorenç des Cardassar|30|50
    Son Carrió=Son Carrio|35|50
    Mahón=Mahon=Maó|20|17,43,50
    Es Castell|25|17,50
    Sant Lluís=Sant Lluis|25|50
    Binibeca=Binibequer|20|17,24,50
    Binisafúller=Binisafuller|30|17,24,50
    Punta Prima Menorca|25|17,24,50
    S'Algar|30|17,50
    Alcalfar|30|17,24,50
    Binidalí=Binidali|30|17,24,50
    Es Canutells|30|17,24,50
    Cala en Porter|20|17,24,50
    Alaior|25|50
    Son Bou|20|17,24,50
    Torre Solí Nou|30|17,24,50
    Santo Tomás Menorca|25|17,24,50
    Es Migjorn Gran|30|50
    Ferreries|25|50
    Cala Galdana|20|17,24,50
    Cala Mitjana|25|17,24,50
    Cala Macarella|20|17,24,50
    Cala Macarelleta|25|17,24,50
    Cala Turqueta|25|17,24,50
    Son Saura|25|17,24,50
    Cala en Bosc=Cala'n Bosch|20|17,24,50
    Son Xoriguer|25|17,24,50
    Cap d'Artrutx|30|17,50
    Cala Blanca|25|17,24,50
    Santandria|25|17,24,50
    Ciutadella=Ciudadela|15|15,17,50
    Cala en Blanes|25|17,24,50
    Cala en Brut|25|17,24,50
    Cala en Forcat|25|17,24,50
    Cales Piques|30|17,24,50
    Cala Morell|25|17,24,50
    Algaiarens|30|17,24,50
    Es Mercadal|25|50
    Fornells Menorca|20|17,24,50
    Platges de Fornells|25|17,24,50
    Cala Tirant|30|17,24,50
    Son Parc|25|17,24,50
    Arenal d'en Castell|20|17,24,50
    Na Macaret|30|17,24,50
    Addaia|30|17,50
    Coves Noves|35|50
    S'Arenal d'en Moro|35|17,24,50
    Es Grau|25|17,24,50
    Sa Mesquida|25|17,24,50
    Cala Llonga Menorca|30|17,50
    Ibiza-stad=Eivissa-stad=Ibiza Town|15|15,17,43,50
    Dalt Vila|20|50
    Figueretes|20|17,24,50
    Playa d'en Bossa|15|17,24,50
    Talamanca Ibiza|20|17,24,50
    Jesús Ibiza=Jesus Ibiza|30|50
    Puig d'en Valls|30|
    Santa Eulària des Riu=Santa Eulalia|20|17,24,50
    Cala Llonga Ibiza|25|17,24,50
    Siesta Ibiza|30|17,24,50
    Es Canar=Es Cana|20|17,24,50
    Cala Nova|25|17,24,50
    Cala Llenya|25|17,24,50
    Cala Mastella|30|17,24,50
    Sant Carles de Peralta=San Carlos Ibiza|30|50
    Es Figueral|25|17,24,50
    Aigües Blanques=Aguas Blancas|25|17,24,50
    Cala Sant Vicent|25|17,24,50
    Sant Joan de Labritja=San Juan Ibiza|25|50
    Portinatx|20|17,24,50
    Cala Xarraca|25|17,24,50
    Cala Xuclar|30|17,24,50
    Sant Miquel de Balansat|25|50
    Port de Sant Miquel|25|17,24,50
    Benirràs=Benirras|25|17,24,50
    Sant Mateu d'Albarca|35|50
    Santa Agnès de Corona|30|50
    Sant Rafel de sa Creu=San Rafael Ibiza|25|50
    Sant Antoni de Portmany=San Antonio Ibiza|15|15,17,24,50
    Cala Gració=Cala Gracio|25|17,24,50
    Cala Gracioneta|30|17,24,50
    Cala Salada|20|17,24,50
    Cala Saladeta|25|17,24,50
    Cala Bassa|20|17,24,50
    Cala Comte=Cala Conta|20|17,24,50
    Cala Tarida|20|17,24,50
    Cala Molí=Cala Moli|25|17,24,50
    Cala Vadella|20|17,24,50
    Cala Carbó=Cala Carbo|25|17,24,50
    Cala d'Hort|20|17,24,50
    Es Cubells|25|17,50
    Sant Josep de sa Talaia=San Jose Ibiza|25|50
    Sant Jordi de ses Salines|25|50
    Sa Caleta|25|17,24,50
    Es Bol Nou|30|17,24,50
    Cala Jondal|20|17,24,50
    Es Xarco|30|17,24,50
    Es Codolar|25|17,24,50
    Ses Salines Ibiza|20|17,24,50
    Es Cavallet|25|17,24,50
    Sant Francesc Xavier=San Francisco Formentera|25|50
    Sant Ferran de ses Roques|25|50
    Es Pujols|20|17,24,50
    La Savina|20|17,50
    Ses Illetes|15|17,24,50
    Platja de Llevant|20|17,24,50
    Cala Saona|20|17,24,50
    Migjorn Formentera|20|17,24,50
    Es Caló de Sant Agustí|25|17,24,50
    El Pilar de la Mola|25|50
    Cap de Barbaria|25|50
    Far de la Mola|25|50
  `, [], 55);

  /* ==========================================================
     166. SPAANSE EILANDEN - CANARISCHE EILANDEN
  ========================================================== */

  registreerObjecten("eiland", `
    Tenerife|10|21,22,23,24,43,50
    Gran Canaria|10|21,22,23,24,43,50
    Lanzarote|15|21,22,23,24,43,50
    Fuerteventura|15|21,22,23,24,43,50
    La Palma|20|21,22,23,24,43,50
    La Gomera|30|21,22,23,24,43,50
    El Hierro|35|21,22,23,24,43,50
    La Graciosa|45|21,22,23,24,43,50
    Alegranza|65|21
    Montaña Clara=Montana Clara|70|21
    Lobos Canarische Eilanden=Isla de Lobos|50|21,23,24,50
    Roque del Este|80|21
    Roque del Oeste|80|21
  `, [], 55, {
    land: "Spanje",
    continent: "AF"
  });

  registreerObjecten("eilandengroep", `
    Canarische Eilanden=Canarische eilanden=Islas Canarias=Canary Islands|10|25,43,50
    Chinijo-archipel=Archipiélago Chinijo|65|25,50
  `, [], 55, {
    land: "Spanje",
    continent: "AF"
  });

  registreerSteden("Spanje","AF", `
    Santa Cruz de Tenerife|15|15,17,43,50
    San Cristóbal de La Laguna=La Laguna|20|50
    Puerto de la Cruz|15|15,17,24,50
    La Orotava|20|50
    Los Realejos|25|50
    Icod de los Vinos|25|50
    Garachico|25|17,24,50
    Buenavista del Norte|25|17,50
    Los Silos|30|17,50
    El Tanque|35|50
    Santiago del Teide|25|50
    Masca|20|50
    Los Gigantes|15|17,24,50
    Puerto de Santiago|20|17,24,50
    Playa de la Arena|25|17,24,50
    Alcalá Tenerife|25|17,24,50
    Playa San Juan Tenerife|25|17,24,50
    Guía de Isora|25|50
    Chío=Chio|35|50
    Arguayo|35|50
    Adeje|20|50
    Costa Adeje|10|15,17,24,50
    Playa de las Américas|10|15,17,24,50
    Los Cristianos|15|15,17,24,50
    Playa Paraíso=Playa Paraiso|20|17,24,50
    Callao Salvaje|25|17,24,50
    La Caleta Tenerife|25|17,24,50
    Fañabé=Fanabe|20|17,24,50
    El Duque Tenerife|20|17,24,50
    Torviscas|20|17,24,50
    San Eugenio|25|17,24,50
    Arona|25|50
    Chayofa|30|50
    La Camella|35|50
    Valle de San Lorenzo|30|50
    Cabo Blanco Tenerife|35|
    Las Galletas|25|17,24,50
    Costa del Silencio|25|17,24,50
    Palm-Mar|25|17,24,50
    Guargacho|35|
    San Miguel de Abona|25|50
    Golf del Sur|20|17,50
    Amarilla Golf|25|17,50
    Los Abrigos|25|17,24,50
    El Médano=El Medano|20|17,24,50
    La Tejita|25|17,24,50
    Granadilla de Abona|25|50
    San Isidro Tenerife|30|
    Chimiche|35|50
    El Río Tenerife|35|50
    Arico|30|50
    Porís de Abona=Poris de Abona|30|17,24,50
    Abades Tenerife|25|17,24,50
    La Jaca|30|17,50
    Tajao|25|17,24,50
    Fasnia|30|50
    Los Roques Tenerife|35|17,50
    Güímar=Guimar|25|50
    Puertito de Güímar|25|17,24,50
    Arafo|30|50
    Candelaria Tenerife|20|17,24,50
    Las Caletillas|25|17,24,50
    Igueste de Candelaria|30|50
    Barranco Hondo|30|50
    Radazul|25|17,24,50
    Tabaiba|25|17,24,50
    El Rosario Tenerife|30|50
    La Esperanza Tenerife|30|50
    Tacoronte|25|50
    El Sauzal|25|17,50
    La Matanza de Acentejo|25|50
    La Victoria de Acentejo|25|50
    Santa Úrsula=Santa Ursula|25|50
    El Rincón Tenerife|30|17,50
    El Socorro Tenerife|30|17,24,50
    San Juan de la Rambla|25|17,50
    La Guancha|30|50
    Santo Domingo Tenerife|30|17,50
    Las Aguas|30|17,50
    Bajamar|25|17,24,50
    Punta del Hidalgo|25|17,24,50
    Tejina|25|50
    Valle de Guerra|25|50
    Guamasa|30|50
    Tegueste|25|50
    Pedro Álvarez|35|50
    Las Mercedes|30|50
    Taganana|25|17,50
    Almáciga=Almaciga|25|17,24,50
    Benijo|25|17,24,50
    Roque de las Bodegas|30|17,24,50
    Chamorga|30|50
    Afur|35|50
    Igueste de San Andrés|30|17,50
    San Andrés Tenerife|20|17,24,50
    Las Teresitas|15|17,24,50
    Las Gaviotas Tenerife|25|17,24,50
    Las Palmas de Gran Canaria=Las Palmas|10|15,17,24,43,50
    Maspalomas|10|15,17,24,50
    Playa del Inglés=Playa del Ingles|10|15,17,24,50
    Meloneras|15|17,24,50
    San Agustín Gran Canaria|20|17,24,50
    Bahía Feliz=Bahia Feliz|20|17,24,50
    Sonnenland|20|50
    El Tablero|25|
    Montaña la Data|30|50
    Salobre Gran Canaria|25|50
    Pasito Blanco|25|17,24,50
    Arguineguín=Arguineguin|20|17,24,50
    Patalavaca|20|17,24,50
    Anfi del Mar|15|17,24,50
    Puerto Rico Gran Canaria|15|17,24,50
    Amadores|15|17,24,50
    Tauro Gran Canaria|25|17,24,50
    Playa del Cura|20|17,24,50
    Taurito|20|17,24,50
    Puerto de Mogán=Puerto de Mogan|15|17,24,50
    Mogán=Mogan|25|50
    Veneguera|30|50
    Tasarte|30|50
    Tasartico|30|50
    La Aldea de San Nicolás|25|50
    Playa de la Aldea|25|17,24,50
    Agaete|20|17,50
    Puerto de las Nieves|20|17,24,50
    El Risco|25|17,50
    Gáldar=Galdar|25|50
    Sardina del Norte|25|17,24,50
    Guía de Gran Canaria|25|50
    Cenobio de Valerón|30|50
    Moya Gran Canaria|25|50
    Fontanales|30|50
    Firgas|25|50
    Arucas|20|50
    Bañaderos=Banaderos|25|17,50
    El Puertillo|25|17,24,50
    Teror|20|50
    Valleseco|25|50
    Artenara|25|50
    Tejeda|20|50
    Cruz de Tejeda|25|50
    Ayacata|30|50
    San Bartolomé de Tirajana|25|50
    Tunte|30|50
    Fataga|25|50
    Santa Lucía de Tirajana|25|50
    Vecindario|25|50
    El Doctoral|30|
    Sardina del Sur|30|50
    Pozo Izquierdo|20|17,24,50
    Castillo del Romeral|25|17,24,50
    Juan Grande|30|50
    Aldea Blanca|30|50
    Agüimes=Aguimes|25|50
    Temisas|30|50
    Ingenio|25|50
    Carrizal|25|50
    El Burrero|25|17,24,50
    Arinaga|20|17,24,50
    Playa de Vargas|25|17,24,50
    Telde|20|50
    Melenara|25|17,24,50
    Salinetas|25|17,24,50
    La Garita|25|17,24,50
    Playa del Hombre|25|17,24,50
    Jinámar=Jinamar|25|
    Marzagán=Marzagan|30|
    Santa Brígida=Santa Brigida|25|50
    Tafira Alta|25|50
    Tafira Baja|25|50
    Monte Lentiscal|30|50
    San Mateo Gran Canaria|25|50
    La Atalaya Gran Canaria|30|50
    Valsequillo de Gran Canaria|25|50
    Tenteniguada|30|50
    Arrecife|15|17,24,43,50
    Costa Teguise|15|17,24,50
    Puerto del Carmen|10|15,17,24,50
    Playa Blanca Lanzarote|10|15,17,24,50
    Yaiza|20|50
    Uga|25|50
    Femés=Femes|25|50
    Las Breñas=Las Brenas|30|50
    El Golfo|20|17,50
    Playa Quemada|25|17,24,50
    Puerto Calero|20|17,50
    Mácher=Macher|25|50
    Tías=Tias|20|50
    Conil Lanzarote|25|50
    La Asomada Lanzarote|25|50
    Tegoyo|30|50
    Masdache|25|50
    La Geria|20|50
    San Bartolomé Lanzarote|20|50
    Playa Honda|20|17,24,50
    Güime=Guime|25|50
    Montaña Blanca|30|50
    El Islote|30|50
    Mozaga|25|50
    Tao Lanzarote|25|50
    Tiagua|25|50
    Muñique=Mun ique|30|50
    Soo Lanzarote|30|50
    Tinajo|20|50
    Mancha Blanca|25|50
    La Vegueta|25|50
    La Santa|20|17,24,50
    Caleta de Caballo|25|17,24,50
    Famara=Caleta de Famara|15|17,24,50
    Teguise|15|50
    Nazaret Lanzarote|25|50
    Teseguite|30|50
    Los Valles|30|50
    Guatiza|25|50
    Los Cocoteros|30|17,50
    Charco del Palo|25|17,24,50
    Mala Lanzarote|25|50
    Arrieta Lanzarote|20|17,24,50
    Punta Mujeres|20|17,24,50
    Tabayesco|30|50
    Haría=Haria|20|50
    Máguez=Maguez|25|50
    Guinate|30|50
    Yé Lanzarote=Ye Lanzarote|30|50
    Órzola=Orzola|20|17,24,50
    Caleta de Sebo|25|17,24,50
    Pedro Barba|35|17,24,50
    Puerto del Rosario|20|17,24,43,50
    Corralejo|10|15,17,24,50
    El Cotillo|15|17,24,50
    Lajares|20|50
    Villaverde Fuerteventura|25|50
    La Oliva|20|50
    Tindaya|20|50
    Vallebrón=Vallebron|30|50
    Caldereta|30|50
    Parque Holandés=Parque Holandes|25|17,50
    Los Estancos|30|
    Tetir|25|50
    La Matilla|30|50
    Casillas del Ángel|25|50
    Tefía=Tefia|25|50
    Ampuyenta|30|50
    Betancuria|20|50
    Vega de Río Palmas|25|50
    Valle de Santa Inés|25|50
    Antigua Fuerteventura|20|50
    Triquivijate|25|50
    Agua de Bueyes|30|50
    Valles de Ortega|25|50
    Casillas de Morales|30|50
    Caleta de Fuste|15|17,24,50
    Costa de Antigua|25|17,50
    Las Salinas del Carmen|25|17,50
    Pozo Negro|25|17,24,50
    Las Playitas|20|17,24,50
    Gran Tarajal|20|17,24,50
    Tarajalejo|20|17,24,50
    La Lajita|20|17,24,50
    Tuineje|25|50
    Tiscamanita|25|50
    Giniginámar=Giniginamar|25|17,24,50
    Cardón=Cardon|30|50
    Pájara=Pajara|25|50
    Ajuy|20|17,24,50
    Costa Calma|10|15,17,24,50
    La Pared|20|17,24,50
    Risco del Paso|20|17,24,50
    Esquinzo|20|17,24,50
    Jandía=Jandia|15|17,24,50
    Morro Jable=Morro del Jable|15|17,24,50
    Cofete|15|17,24,50
    Puertito de la Cruz|30|17,50
    Santa Cruz de La Palma|20|17,50
    Breña Alta=Brena Alta|25|50
    Breña Baja=Brena Baja|25|50
    Los Cancajos|20|17,24,50
    Villa de Mazo|25|50
    Fuencaliente de La Palma|25|50
    Los Canarios|25|50
    Las Indias|25|50
    Las Caletas La Palma|30|50
    El Paso La Palma|20|50
    Los Llanos de Aridane|20|50
    Tazacorte|20|17,24,50
    Puerto de Tazacorte|20|17,24,50
    Todoque|30|50
    La Laguna La Palma|30|50
    Las Manchas|25|50
    Tijarafe|25|50
    Puntagorda|25|50
    Garafía=Garafia|25|50
    Santo Domingo La Palma|25|50
    Las Tricias|25|50
    El Tablado|30|50
    Franceses La Palma|30|50
    Barlovento|25|50
    Gallegos La Palma|30|50
    Los Sauces|25|50
    San Andrés La Palma|25|17,50
    Charco Azul La Palma|25|17,50
    Puntallana|25|50
    Tenagua|30|50
    San Sebastián de La Gomera|20|17,24,50
    Valle Gran Rey|15|17,24,50
    La Calera|25|50
    La Playa La Gomera|25|17,24,50
    Vueltas La Gomera|25|17,24,50
    Borbalán=Borbalan|30|50
    La Puntilla|25|17,24,50
    El Guro|30|50
    Arure|25|50
    Las Hayas|25|50
    El Cercado|25|50
    Chipude|25|50
    Alajeró=Alajero|25|50
    Playa de Santiago|20|17,24,50
    Tecina|25|50
    Imada|30|50
    Benchijigua|30|50
    Hermigua|20|50
    Agulo|20|17,50
    Lepe La Gomera|30|50
    Las Rosas La Gomera|30|50
    Vallehermoso|25|50
    Alojera|25|17,24,50
    Tazo|30|50
    Arguamul|30|17,50
    Tamargada|30|50
    El Cedro La Gomera|25|50
    Valverde El Hierro|25|50
    La Caleta El Hierro|25|17,24,50
    Tamaduste|25|17,24,50
    Echedo|30|50
    Mocanal|25|50
    Erese|30|50
    Guarazoca|25|50
    Tiñor=Tinor|30|50
    San Andrés El Hierro|25|50
    Isora El Hierro|25|50
    El Pinar de El Hierro|25|50
    Taibique|30|50
    Las Casas El Hierro|30|50
    La Restinga|20|17,24,50
    Tacorón=Tacoron|25|17,24,50
    Frontera El Hierro|25|50
    Tigaday|25|50
    Las Puntas|25|17,50
    Los Llanillos|30|50
    Sabinosa|25|50
    Pozo de la Salud|25|17,50
    Punta Grande|25|17,50
  `, [], 55);

  /* ==========================================================
     167. CORRECTIES VAN EILANDEN EN PLAATSTYPEN
  ========================================================== */

  {
    const verwijderOnjuistePlaatsen167 = [
      "Villanueva de Alcardete Cuenca",
      "Haro Cuenca",
      "Candelera Ávila"
    ];

    for (const naam of verwijderOnjuistePlaatsen167) {
      for (const record of zoekAlle(naam,"stad")) {
        if (record.metadata.land === "Spanje") {
          records.delete(record.id);
        }
      }
    }

    const provincieCorrecties167 = [
      ["Santa María de la Alameda","Madrid"],
      ["Tornavacas","Cáceres"],
      ["A Pontenova","Lugo"],
      ["Villalonso","Zamora"],
      ["Aldehorno","Segovia"],
      ["Hontoria del Pinar","Burgos"],
      ["Rabanera del Pinar","Burgos"],
      ["Huerta de Rey","Burgos"],
      ["La Pinilla","Segovia"],
      ["Berzosilla","Palencia"]
    ];

    for (const [naam,provincie] of provincieCorrecties167) {
      for (const record of zoekAlle(naam,"stad")) {
        if (record.metadata.land === "Spanje") {
          record.metadata.provincie = provincie;
        }
      }
    }

    const aliasCorrecties167 = [
      ["Villacañas","Vill acanas","Vill acanas".replace(/ /g,"")],
      ["Camuñas","C amunas","Cam unas".replace(/ /g,"")],
      ["Muñique","Mun ique","Munique"]
    ];

    for (const [naam,oudeAlias,nieuweAlias] of aliasCorrecties167) {
      const record = selecteerGeografischePlaats(naam,"Spanje");

      if (!record) continue;

      record.aliases.delete(oudeAlias);
      voegAliasToe(record,nieuweAlias);
    }

    const nieuwePlaatsTypen167 = [
      ["Es Trenc","strand"],
      ["Playa de Muro","strand"],
      ["Cala Mondragó","strand"],
      ["Cala Llombards","strand"],
      ["Cala Macarella","strand"],
      ["Cala Macarelleta","strand"],
      ["Cala Turqueta","strand"],
      ["Cala Mitjana","strand"],
      ["Son Saura","strand"],
      ["Cala Bassa","strand"],
      ["Cala Comte","strand"],
      ["Cala Saladeta","strand"],
      ["Cala d'Hort","strand"],
      ["Cala Xarraca","strand"],
      ["Aigües Blanques","strand"],
      ["Ses Illetes","strand"],
      ["Platja de Llevant","strand"],
      ["Las Teresitas","strand"],
      ["Las Gaviotas Tenerife","strand"],
      ["La Tejita","strand"],
      ["Cofete","strand"],
      ["Risco del Paso","strand"],
      ["Cap de Barbaria","kaap"],
      ["Far de la Mola","vuurtoren"],
      ["Segóbriga","archeologische vindplaats"],
      ["Numancia","archeologische vindplaats"],
      ["La Covatilla","skigebied"],
      ["La Pinilla","skigebied"],
      ["Cenobio de Valerón","archeologische vindplaats"],
      ["Charco Azul La Palma","natuurlijk zwembad"]
    ];

    for (const [naam,type] of nieuwePlaatsTypen167) {
      const oud = selecteerGeografischePlaats(naam,"Spanje");

      if (!oud) continue;

      const nieuw = voegRecordToe(
        oud.naam,
        type,
        [...oud.aliases],
        {...oud.metadata}
      );

      for (const [vraag,punten] of oud.vragen) {
        if (![11,12,13,14,15,16,18,19,20].includes(vraag)) {
          koppel(nieuw,vraag,punten);
        }
      }

      records.delete(oud.id);
    }

    // Bewoonde Spaanse eilanden.

    verwachtGeldig(22, `
      Mallorca;Menorca;Ibiza;Formentera;
      Tenerife;Gran Canaria;Lanzarote;
      Fuerteventura;La Palma;La Gomera;
      El Hierro;La Graciosa
    `);

    verwachtOngeldig(22, `
      Alegranza;Montaña Clara;
      Roque del Este;Roque del Oeste
    `);

    verwachtGeldig(25, `
      Balearen;Balearische Eilanden;
      Canarische Eilanden;Islas Canarias;
      Pityusen;Chinijo-archipel
    `);

    verwachtOngeldig(25, `
      Mallorca;Tenerife;Ibiza;
      Gran Canaria;Lanzarote
    `);
  }

  /* ==========================================================
     168. SPAANSE NATUURGEBIEDEN - WESTEN EN CENTRAAL
  ========================================================== */

  registreerObjecten("natuurgebied", `
    Fragas do Eume|30|50
    Corrubedo duinen=Dunas de Corrubedo|35|33,50
    Lagoa de Carregal|45|42,50
    Lagoa de Vixán|45|42,50
    Monte Aloia|35|50
    Baixa Limia-Serra do Xurés|40|50
    O Invernadeiro|40|50
    Serra da Enciña da Lastra|45|50
    Serra do Courel|30|50
    Os Ancares=Los Ancares|30|50
    Ribeira Sacra|25|50
    Cañones del Sil=Silkloof|25|44,50
    Canón do Sil|30|44,50
    Costa da Morte|25|50
    Cabo Fisterra|20|50
    Cabo Vilán=Cabo Vilan|30|50
    Cabo Touriñán|35|50
    Cabo Ortegal|30|50
    Serra da Capelada|35|50
    Estaca de Bares|30|50
    Playa de las Catedrales=Praia das Catedrais|20|24,44,50
    Ría de Arousa|25|42,50
    Ría de Vigo|25|42,50
    Ría de Pontevedra|30|42,50
    Ría de Muros e Noia|35|42,50
    Ría de Ferrol|35|42,50
    Ría de Ares|40|42,50
    Ría de Betanzos|40|42,50
    Ría de Cedeira|40|42,50
    Ría de Ortigueira|40|42,50
    Ría de Viveiro|40|42,50
    Ría de Ribadeo|35|42,50
    Monte Pindo|35|50
    Serra do Barbanza|35|50
    Serra do Suído|45|50
    Serra do Faro|45|50
    Serra do Xistral|45|50
    Lagoa de Cospeito|45|42,50
    Brañas de Xestoso|50|50
    Gándaras de Budiño|45|50
    Arribes del Duero|25|44,50
    Lago de Sanabria natuurpark|25|42,50
    Sierra de la Culebra|30|50
    Montes de León|30|50
    Las Médulas=Las Medulas|20|50
    Valle del Silencio|35|50
    Valle de Valdeón|35|50
    Valle de Sajambre|35|50
    Montaña de Riaño|30|50
    Embalse de Riaño|30|42,50
    Hoces de Vegacervera|35|50
    Hoces del Curueño|40|50
    Cueva de Valporquero|25|50
    Babia|30|50
    Laciana|35|50
    Omaña|40|50
    Luna natuurgebied|35|50
    Sierra de Gredos|20|50
    Circo de Gredos|25|44,50
    Laguna Grande de Gredos|30|42,50
    Valle del Tiétar|25|50
    Valle del Alberche|30|50
    Valle del Tormes|30|50
    Sierra de Béjar|25|50
    Sierra de Francia|25|50
    Las Batuecas|25|50
    Peña de Francia|25|50
    Sierra de las Quilamas|40|50
    El Rebollar|40|50
    Campo Charro|35|50
    Dehesas de Salamanca|35|50
    Hoces del Río Duratón|25|44,50
    Hoces del Río Riaza|30|50
    Sabinar de Hornuez|40|50
    Sierra de Ayllón|30|50
    Sierra de Guadarrama|20|50
    Montes de Valsaín|30|50
    Pinar de Navafría|35|50
    Hayedo de Riofrío de Riaza|40|50
    Hayedo de la Pedrosa|35|50
    Cañón del Río Lobos|25|44,50
    Laguna Negra de Urbión|25|42,50
    Circos Glaciares de Urbión|35|50
    Sierra de Urbión|30|50
    Sierra Cebollera Castilla|35|50
    Sierra de Cabrejas|40|50
    Sabinar de Calatañazor|35|50
    Fuentona de Muriel=La Fuentona|30|50
    Monte Valonsadero|35|50
    Sierra del Moncayo|25|50
    Valle del Razón|40|50
    Sierra de Alba|40|50
    Tierras Altas de Soria|35|50
    Sierra de la Demanda|25|50
    Lagunas de Neila|30|42,50
    Sierra de Neila|35|50
    Sierra de Mencilla|40|50
    Sabinares del Arlanza|35|50
    La Yecla Burgos|30|50
    Montes Obarenes|30|50
    San Zadornil|35|50
    Hoces del Alto Ebro y Rudrón|35|50
    Páramo de Masa|40|50
    Orbaneja del Castillo natuurgebied|30|50
    Ojo Guareña=Ojo Guarena|30|50
    Monte Santiago|35|50
    Salto del Nervión|25|44,50
    Las Tuerces|30|50
    Covalagua|35|50
    Fuentes Carrionas|30|50
    Montaña Palentina|25|50
    Sierra de la Peña|35|50
    Laguna de la Nava|35|42,50
    Canal de Castilla|25|42,50
    Montes Torozos|35|50
    Riberas de Castronuño|35|50
    Tierra de Campos|30|50
    Pinares de Tierra de Pinares|35|50
    Lagunas de Villafáfila|30|42,50
    Valle del Esla|35|50
    Valle del Órbigo|35|50
    Serranía de Cuenca|20|50
    Ciudad Encantada|20|44,50
    Callejones de Las Majadas|30|50
    Nacimiento del Río Cuervo|25|44,50
    Hoz de Beteta|30|50
    Hoz del Huécar|25|50
    Hoz del Júcar|25|50
    Alto Tajo|25|50
    Barranco de la Hoz|30|50
    Laguna de Taravilla|35|42,50
    Sierra Norte de Guadalajara|30|50
    Hayedo de Tejera Negra|25|50
    Pico del Lobo natuurgebied|30|50
    Barranco del Río Dulce|30|50
    Salinas de Imón|35|50
    Lagunas de Puebla de Beleña|40|42,50
    Sierra de Altomira|35|50
    Montes de Toledo|25|50
    Cabañeros=Parque Nacional de Cabañeros|20|50
    Sierra de San Vicente|30|50
    Sierra de Sevilleja|35|50
    Sierra de Altamira|35|50
    Valle de Alcudia|30|50
    Sierra Madrona|30|50
    Tablas de Daimiel|20|42,50
    Laguna de Navaseca|35|42,50
    Lagunas de Ruidera|20|42,50
    Lagunas de Alcázar de San Juan|30|42,50
    Campo de Calatrava|25|50
    Volcanes de Calatrava|30|50
    Laguna de La Inesperada|35|42,50
    Laguna de Fuentillejo|40|42,50
    Laguna de Almodóvar|35|42,50
    Sierra de Alcaraz|25|50
    Sierra del Segura|25|50
    Calares del Mundo y de la Sima|25|50
    Nacimiento del Río Mundo|20|44,50
    Los Chorros del Río Mundo|25|44,50
    Sierra de las Cabras|35|50
    Sierra de la Sagra|30|50
    Hoces del Cabriel|25|50
    Valle del Cabriel|30|50
    Laguna de El Hito|35|42,50
    Laguna de Manjavacas|35|42,50
    Humedales de La Mancha|30|42,50
    Pinares del Rodenal|35|50
  `, [36], 55, {
    land: "Spanje",
    continent: "EU"
  });

  /* ==========================================================
     169. NATUURGEBIEDEN BALEAREN EN CANARISCHE EILANDEN
  ========================================================== */

  registreerObjecten("natuurgebied", `
    Serra de Tramuntana=Sierra de Tramuntana|20|50
    Serra de Llevant|30|50
    Parc Natural de Llevant|30|50
    S'Albufera de Mallorca=Albufera de Mallorca|25|42,50
    S'Albufereta|35|42,50
    Parc Natural de Mondragó=Mondrago|25|50
    Es Salobrar de Campos|35|42,50
    Sa Dragonera natuurpark|25|50
    La Trapa|30|50
    Puig de Galatzó|30|50
    Massanella natuurgebied|35|50
    Torrent de Pareis|20|44,50
    Gorg Blau|30|42,50
    Embassament de Cúber|30|42,50
    Península de Formentor|25|50
    Cap de Formentor|20|50
    Punta de n'Amer|30|50
    Coves del Drach=Drakengrotten|15|44,50
    Coves dels Hams=Grotten van Hams|25|50
    Coves d'Artà=Grotten van Arta|25|50
    Coves de Campanet|30|50
    Coves de Gènova|30|50
    S'Albufera des Grau|25|42,50
    Parc Natural de s'Albufera des Grau|25|50
    Cap de Favàritx|25|50
    Cap de Cavalleria|25|50
    Barranc d'Algendar|30|50
    Barranc de Trebalúger|35|50
    Barranc de Binigaus|35|50
    Cova d'en Xoroi|25|50
    Cova des Coloms|30|50
    El Toro Menorca|25|50
    Ses Salines d'Eivissa i Formentera|25|42,50
    Cala d'Hort natuurgebied|25|50
    Es Amunts|30|50
    Sa Talaia Ibiza|25|50
    Serra de ses Fontanelles|35|50
    Estany Pudent|30|42,50
    Estany des Peix|30|42,50
    Estany de ses Salines|35|42,50
    La Mola Formentera|25|50
    Punta de sa Pedrera|35|50
    Nationaal Park Cabrera|25|50
  `, [36], 55, {
    land: "Spanje",
    continent: "EU"
  });

  registreerObjecten("natuurgebied", `
    Teide Nationaal Park=Parque Nacional del Teide|10|50
    Las Cañadas del Teide|20|50
    Roques de García=Roques de Garcia|25|44,50
    Llano de Ucanca|30|50
    Montaña Blanca Tenerife|25|50
    Pico Viejo|25|50
    Chinyero|30|50
    Volcán de Garachico|30|50
    Malpaís de Güímar|30|50
    Malpaís de Rasca|35|50
    Corona Forestal|25|50
    Anaga natuurpark=Parque Rural de Anaga|20|50
    Bosque de laurisilva de Anaga|25|50
    Monte de las Mercedes|25|50
    El Pijaral|35|50
    Teno natuurpark=Parque Rural de Teno|25|50
    Punta de Teno|20|50
    Barranco de Masca=Maskakloof|20|44,50
    Acantilados de Los Gigantes|15|44,50
    Barranco del Infierno|20|50
    Barranco de Badajoz|30|50
    Montaña Roja Tenerife|25|50
    Montaña Pelada|30|50
    Cueva del Viento|20|44,50
    Cueva de los Verdes|20|44,50
    Paisaje Lunar Tenerife|25|44,50
    Paisaje Protegido de Ifonche|35|50
    Siete Lomas|35|50
    La Resbala|35|50
    Rambla de Castro|25|50
    Ladera de Tigaiga|35|50
    Los Campeches|35|50
    El Chorrillo Tenerife|35|50
    Roque Nublo|15|44,50
    Roque Bentayga|25|44,50
    Pico de las Nieves|20|50
    Caldera de Bandama|20|44,50
    Caldera de Tejeda|25|50
    Tamadaba natuurpark|25|50
    Pinar de Tamadaba|30|50
    Inagua|30|50
    Ojeda Gran Canaria|35|50
    Pajonales|35|50
    Pilancones natuurpark|30|50
    Parque Rural del Nublo|25|50
    Parque Rural de Doramas|30|50
    Los Tilos de Moya|25|50
    Barranco de Azuaje|25|50
    Barranco de Guayadeque|20|50
    Barranco de Fataga|25|50
    Barranco de Tirajana|30|50
    Barranco de los Cernícalos|25|50
    Barranco de las Vacas|25|44,50
    Dunas de Maspalomas=Duinen van Maspalomas|10|33,44,50
    Charca de Maspalomas|25|42,50
    Amagro|30|50
    Montaña de Gáldar|30|50
    Montaña de Arinaga|30|50
    Güigüí=Guigui|25|50
    El Confital|20|50
    La Isleta Gran Canaria|25|50
    Tufia|25|50
    Jinámar natuurgebied|35|50
    Timanfaya Nationaal Park=Parque Nacional de Timanfaya|10|44,50
    Montañas del Fuego=Vuurbergen Lanzarote|15|44,50
    Los Volcanes natuurpark|20|50
    Caldera Blanca|20|44,50
    Montaña Colorada|25|50
    Volcán del Cuervo=Volcan del Cuervo|25|50
    La Geria wijnlandschap|20|50
    El Golfo natuurgebied|20|50
    Charco de los Clicos=Groene Meer Lanzarote|15|44,50
    Los Hervideros|15|44,50
    Salinas de Janubio|20|42,50
    Los Ajaches|25|50
    Famara kliffen=Risco de Famara|20|50
    Valle de las Mil Palmeras|20|50
    Malpaís de la Corona|25|50
    Volcán de la Corona|25|50
    Jameos del Agua|15|50
    Mirador del Río|15|50
    Montaña Roja Lanzarote|25|50
    Montaña Amarilla La Graciosa|25|50
    Montaña Bermeja La Graciosa|30|50
    Montaña del Mojón|30|50
    Chinijo natuurpark|25|50
    Dunas de Corralejo=Duinen van Corralejo|15|33,44,50
    Isla de Lobos natuurpark|25|50
    Montaña de Tindaya|20|50
    Betancuria natuurpark|25|50
    Valle de los Mosquitos|30|50
    Barranco de las Peñitas|25|50
    Malpaís de la Arena|25|50
    Malpaís Grande|30|50
    Malpaís Chico|30|50
    Cuchillos de Vigán|30|50
    Monumento Natural de Ajuy|25|50
    Cuevas de Ajuy|20|44,50
    Istmo de la Pared|25|33,50
    Jandía natuurpark|20|50
    Pico de la Zarza|25|50
    Cofete natuurgebied|20|50
    Saladar de Jandía|30|50
    Salinas del Carmen|25|42,50
    Barranco de los Molinos|30|50
    Presa de los Molinos|30|42,50
    Caldera de Taburiente|15|44,50
    Roque de los Muchachos|15|50
    Barranco de las Angustias|25|50
    Cascada de Colores|20|44,50
    Cumbre Vieja|15|50
    Cumbre Nueva|25|50
    Ruta de los Volcanes|20|50
    Volcán Tajogaite=Tajogaite|20|50
    Volcán San Antonio|20|50
    Volcán Teneguía=Teneguia|20|50
    Montaña de Todoque|25|50
    Tubo volcánico de Todoque|30|50
    Los Tilos de La Palma|20|50
    Bosque de Los Tilos|20|50
    Cubo de la Galga|25|50
    La Zarza La Palma|25|50
    Barranco del Agua|25|50
    Marcos y Cordero|20|50
    Las Nieves natuurpark|25|50
    Guelguén=Guelguen|30|50
    Pinar de Garafía|30|50
    Tamanca|30|50
    El Remo natuurgebied|30|50
    Salinas de Fuencaliente|20|42,50
    Garajonay Nationaal Park|15|50
    Alto de Garajonay|20|50
    Bosque del Cedro|20|50
    Los Roques La Gomera|20|50
    Roque de Agando|20|44,50
    Roque de Ojila|25|50
    Roque de La Zarcita|30|50
    Fortaleza de Chipude|25|50
    Barranco de Valle Gran Rey|20|50
    Barranco de Argaga|25|50
    Barranco de Benchijigua|25|50
    Majona natuurpark|25|50
    Puntallana La Gomera|30|50
    Los Órganos La Gomera=Los Organos|20|44,50
    La Caldera La Gomera|25|50
    Mirador de Abrante|20|50
    El Sabinar El Hierro|20|50
    Frontera natuurpark|25|50
    Reserva Natural de Mencáfete|30|50
    Reserva Natural de Roques de Salmor|30|50
    Reserva Natural de Tibataje|30|50
    Valle del Golfo|20|50
    Garoé=Garoe|25|50
    La Dehesa El Hierro|25|50
    Malpaso El Hierro|25|50
    Mar de las Calmas|20|42,50
    Charco Azul El Hierro|20|42,50
    Charco de los Sargos|25|42,50
    La Maceta|25|42,50
    Pozo de las Calcosas|25|42,50
    Mirador de la Peña|20|50
    Punta de Orchilla|25|50
  `, [36], 55, {
    land: "Spanje",
    continent: "AF"
  });

  /* ==========================================================
     170. SPAANSE GEOGRAFISCHE EINDCONTROLES
  ========================================================== */

  {
    // Attracties en wandelroutes die niet automatisch
    // als zelfstandig natuurgebied gelden.

    const geenZelfstandigNatuurgebied170 = [
      "Jameos del Agua",
      "Mirador del Río",
      "Mirador de Abrante",
      "Mirador de la Peña",
      "Cova d'en Xoroi",
      "Ruta de los Volcanes",
      "Cenobio de Valerón",
      "Caminito del Rey",
      "Ruta del Cares",
      "Cueva de los Verdes"
    ];

    for (const naam of geenZelfstandigNatuurgebied170) {
      for (const record of zoekAlle(naam,"natuurgebied")) {
        if (record.metadata.land === "Spanje") {
          record.vragen.delete(36);
          record.raketten.delete(36);
        }
      }
    }

    // Kunstmatig aangelegde of historische locaties
    // niet als natuurlijk wonder accepteren.

    const geenNatuurwonder170 = [
      "Las Médulas",
      "Caminito del Rey",
      "Canal de Castilla",
      "Jameos del Agua",
      "Mirador del Río",
      "Dalt Vila",
      "Segóbriga",
      "Numancia"
    ];

    for (const naam of geenNatuurwonder170) {
      for (const record of zoekAlle(naam)) {
        if (record.metadata.land === "Spanje") {
          record.vragen.delete(44);
          record.raketten.delete(44);
        }
      }
    }

    // Bekende wereldkaartlocaties toevoegen.

    const kaartLocaties170 = [
      "Albacete",
      "Ciudad Real",
      "Cuenca Spanje",
      "Guadalajara Spanje",
      "Talavera de la Reina",
      "Palencia",
      "Zamora",
      "Soria",
      "Ponferrada",
      "Astorga",
      "Aranda de Duero",
      "Ciudad Rodrigo",
      "Alcázar de San Juan",
      "Puertollano",
      "Villarrobledo",
      "Palma de Mallorca",
      "Santa Cruz de Tenerife",
      "Las Palmas de Gran Canaria",
      "Puerto del Rosario",
      "Arrecife",
      "Santa Cruz de La Palma",
      "San Sebastián de La Gomera",
      "Mahón",
      "Ciutadella",
      "Ibiza-stad"
    ];

    for (const naam of kaartLocaties170) {
      const record = selecteerGeografischePlaats(
        naam,
        "Spanje"
      );

      if (record) {
        koppel(record,43,45);
      }
    }

    // Bekende Spaanse eilanden: spontane antwoorden.

    for (const [naam,punten] of [
      ["Mallorca",10],
      ["Ibiza",10],
      ["Tenerife",10],
      ["Gran Canaria",15],
      ["Menorca",20],
      ["Lanzarote",20],
      ["Fuerteventura",20],
      ["Formentera",35],
      ["La Palma",35],
      ["La Gomera",45],
      ["El Hierro",60],
      ["La Graciosa",75],
      ["Alegranza",85],
      ["Montaña Clara",90],
      ["Roque del Este",95],
      ["Roque del Oeste",95]
    ]) {

      const record = zoekEen(naam,"eiland");

      if (!record) continue;

      if (record.metadata.land !== "Spanje") continue;

      koppel(record,21,punten,true);
    }

    // Controle van gangbare alternatieve schrijfwijzen.

    verwachtGeldig(21, `
      Mallorca;
      Majorca;
      Menorca;
      Minorca;
      Ibiza;
      Eivissa;
      Formentera;
      Tenerife;
      Gran Canaria;
      Lanzarote;
      Fuerteventura;
      La Palma;
      La Gomera;
      El Hierro;
      La Graciosa;
      Alegranza;
      Dragonera;
      Es Vedra
    `);

    verwachtGeldig(23, `
      Mallorca;
      Menorca;
      Ibiza;
      Formentera;
      Tenerife;
      Gran Canaria;
      Lanzarote;
      Fuerteventura;
      La Palma;
      La Gomera;
      El Hierro;
      La Graciosa
    `);

    verwachtGeldig(17, `
      Fisterra;
      Ribadeo;
      Viveiro;
      Foz Galicia;
      Baiona;
      Sanxenxo;
      O Grove;
      Palma de Mallorca;
      Cala Ratjada;
      Cala Millor;
      Cala d'Or;
      Magaluf;
      Santa Ponsa;
      Port de Soller;
      Mahon;
      Ciutadella;
      Portinatx;
      Santa Eulalia;
      Es Pujols;
      Puerto de la Cruz;
      Los Cristianos;
      Costa Adeje;
      Playa de las Americas;
      El Medano;
      Los Gigantes;
      Maspalomas;
      Playa del Ingles;
      Puerto de Mogan;
      Puerto del Carmen;
      Costa Teguise;
      Corralejo;
      Costa Calma;
      Morro Jable;
      Valle Gran Rey
    `);

    verwachtGeldig(24, `
      Es Trenc;
      Playa de Muro;
      Cala Millor;
      Cala d'Or;
      Cala Galdana;
      Cala Macarella;
      Cala Turqueta;
      Cala Comte;
      Cala Bassa;
      Cala d'Hort;
      Ses Illetes;
      Cala Saona;
      Playa de las Americas;
      Costa Adeje;
      Los Cristianos;
      Las Teresitas;
      El Medano;
      Maspalomas;
      Playa del Ingles;
      Amadores;
      Puerto Rico Gran Canaria;
      Playa Blanca Lanzarote;
      Famara;
      Puerto del Carmen;
      Corralejo;
      El Cotillo;
      Costa Calma;
      Cofete;
      Morro Jable;
      Valle Gran Rey
    `);

    verwachtGeldig(48, `
      La Pinilla;
      La Covatilla;
      Sierra de Béjar-La Covatilla;
      Navafría;
      Manzaneda
    `);

    verwachtOngeldig(48, `
      Ibiza-stad;
      Palma de Mallorca;
      Maspalomas;
      Los Cristianos;
      Puerto del Carmen;
      Corralejo;
      Costa Calma;
      El Cotillo;
      Es Pujols
    `);

    verwachtGeldig(36, `
      Fragas do Eume;
      Serra do Courel;
      Os Ancares;
      Ribeira Sacra;
      Arribes del Duero;
      Sierra de la Culebra;
      Sierra de Gredos;
      Sierra de Francia;
      Las Batuecas;
      Hoces del Río Duratón;
      Cañón del Río Lobos;
      Sierra de la Demanda;
      Lagunas de Neila;
      Montes Obarenes;
      Fuentes Carrionas;
      Montaña Palentina;
      Serranía de Cuenca;
      Alto Tajo;
      Hayedo de Tejera Negra;
      Montes de Toledo;
      Tablas de Daimiel;
      Lagunas de Ruidera;
      Sierra de Alcaraz;
      Serra de Tramuntana;
      Albufera de Mallorca;
      Mondrago;
      Garajonay;
      Timanfaya;
      Caldera de Taburiente;
      Dunas de Maspalomas;
      Dunas de Corralejo;
      Anaga natuurpark
    `);

    verwachtGeldig(44, `
      Playa de las Catedrales;
      Cañones del Sil;
      Arribes del Duero;
      Circo de Gredos;
      Hoces del Río Duratón;
      Cañón del Río Lobos;
      Salto del Nervión;
      Ciudad Encantada;
      Nacimiento del Río Cuervo;
      Nacimiento del Río Mundo;
      Torrent de Pareis;
      Drakengrotten;
      Roques de García;
      Barranco de Masca;
      Acantilados de Los Gigantes;
      Roque Nublo;
      Caldera de Bandama;
      Dunas de Maspalomas;
      Timanfaya Nationaal Park;
      Charco de los Clicos;
      Los Hervideros;
      Dunas de Corralejo;
      Caldera de Taburiente;
      Cascada de Colores;
      Roque de Agando;
      Los Órganos La Gomera
    `);

    verwachtPunten(21,"Mallorca",10);
    verwachtPunten(21,"Majorca",10);
    verwachtPunten(21,"Ibiza",10);
    verwachtPunten(21,"Tenerife",10);
    verwachtPunten(21,"Gran Canaria",15);
    verwachtPunten(21,"Lanzarote",20);

    const SpaanseRaketten170 = [
      ["Alegranza","eiland",21],
      ["Roque del Este","eiland",21],
      ["Roque del Oeste","eiland",21],
      ["Montaña Clara","eiland",21],
      ["Chinijo-archipel","eilandengroep",25],
      ["Pityusen","eilandengroep",25],
      ["Peazemerlannen","natuurgebied",36],
      ["Serra da Enciña da Lastra","natuurgebied",36],
      ["Brañas de Xestoso","natuurgebied",36],
      ["Gándaras de Budiño","natuurgebied",36],
      ["Laguna de Fuentillejo","natuurgebied",42],
      ["Cuchillos de Vigán","natuurgebied",36],
      ["Guelguén","natuurgebied",36],
      ["Reserva Natural de Mencáfete","natuurgebied",36],
      ["Reserva Natural de Tibataje","natuurgebied",36],
      ["Malpaís de Rasca","natuurgebied",36],
      ["Montaña del Mojón","natuurgebied",36]
    ];

    for (const [naam,type,vraag] of SpaanseRaketten170) {
      const kandidaten = zoekAlle(naam,type)
        .filter(record =>
          record.metadata.land === "Spanje" &&
          record.vragen.has(vraag)
        );

      if (kandidaten.length !== 1) continue;

      kandidaten[0].raketten.add(vraag);

      raketTests.push({
        nummer: vraag,
        naam: kandidaten[0].naam,
        punten: 100
      });
    }

    // Index volledig herstellen.

    naamIndex.clear();

    for (const record of records.values()) {
      indexeer(record.naam,record);

      for (const alias of record.aliases) {
        indexeer(alias,record);
      }
    }

  }

  console.log(
    "[QuizBallon V10] Internationale uitbreiding deel 3C verwerkt."
  );

  /* ==========================================================
     EINDE DEEL 3C
     ONDERDELEN 161 T/M 170

     VOLGEND ONDERDEEL: 171

     PORTUGAL EN VERDERE EUROPESE AARDRIJKSKUNDE

     HOOFDSTRUCTUUR BLIJFT OPEN.
  ========================================================== */
   /* ==========================================================
     171. PORTUGAL - NOORDEN
  ========================================================== */

  registreerSteden("Portugal","EU", `
    Porto=Oporto|10|15,16,18,43,50
    Braga|20|15,43,50
    Guimarães=Guimaraes|25|15,50
    Viana do Castelo|25|16,17,50
    Vila Nova de Gaia|20|16,17,50
    Vila Real|30|50
    Bragança=Braganca|30|50
    Chaves|30|16,50
    Barcelos|30|16,50
    Ponte de Lima|30|50
    Ponte da Barca|35|50
    Arcos de Valdevez|35|50
    Valença=Valenca|30|16,50
    Monção=Moncao|35|50
    Melgaço=Melgaco|35|50
    Caminha|30|17,24,50
    Vila Praia de Âncora|35|17,24,50
    Moledo|35|17,24,50
    Âncora=Ancora|40|50
    Afife|40|17,24,50
    Carreço=Carreco|40|17,24,50
    Areosa|40|50
    Darque|35|50
    Cabedelo Viana|35|17,24,50
    Anha|45|
    Vila Nova de Anha|40|50
    Castelo do Neiva|40|17,50
    Esposende|25|17,24,50
    Fão=Fao|30|17,50
    Ofir|30|17,24,50
    Apúlia=Apulia|35|17,24,50
    Marinhas|40|17,50
    Antas Esposende|45|50
    Belinho|40|50
    Póvoa de Varzim=Povoa de Varzim|25|17,24,50
    Vila do Conde|25|16,17,24,50
    Árvore=Arvore|40|17,24,50
    Azurara|35|17,24,50
    Mindelo Portugal|35|17,24,50
    Vila Chã=Vila Cha|40|17,24,50
    Labruge|40|17,24,50
    Lavra|35|17,24,50
    Angeiras|35|17,24,50
    Perafita|40|50
    Leça da Palmeira|30|17,24,50
    Matosinhos|20|17,24,50
    Senhora da Hora|35|
    São Mamede de Infesta|35|
    Custóias=Custoias|40|
    Guifões=Guifoes|45|
    Leça do Balio|40|50
    Maia Portugal|25|50
    Moreira Maia|40|
    Pedrouços=Pedroucos|40|
    Águas Santas|40|
    Ermesinde|30|
    Valongo|30|50
    Alfena|35|
    Campo Valongo|40|
    Sobrado Valongo|40|
    Gondomar Portugal|30|50
    Rio Tinto|30|
    Fânzeres=Fanzeres|35|
    São Cosme|35|
    Jovim|40|50
    Foz do Sousa|35|50
    Melres|35|50
    Medas|40|50
    Crestuma|35|50
    Lever|40|50
    Avintes|35|50
    Oliveira do Douro|35|50
    Canidelo Gaia|35|17,24,50
    Madalena Gaia|35|17,24,50
    Valadares Gaia|35|17,24,50
    Francelos|35|17,24,50
    Miramar Portugal|30|17,24,50
    Aguda Portugal|35|17,24,50
    Granja Portugal|35|17,24,50
    Arcozelo Gaia|40|50
    São Félix da Marinha|35|17,50
    Espinho|25|17,24,50
    Anta Espinho|40|
    Silvalde|40|17,50
    Paramos Portugal|40|17,24,50
    Santa Maria da Feira|25|50
    Lourosa|35|
    Fiães=Fiaes|35|
    Paços de Brandão|40|
    São João de Ver|40|
    Arrifana Portugal|40|
    São João da Madeira|30|50
    Oliveira de Azeméis|30|50
    Vale de Cambra|35|50
    Arouca|30|50
    Alvarenga|35|50
    Espiunca|45|50
    Canelas Arouca|45|50
    Castelo de Paiva|35|50
    Raiva Portugal|45|50
    Pedorido|45|50
    Entre-os-Rios|35|50
    Penafiel|25|50
    Paredes Portugal|30|50
    Rebordosa|35|
    Lordelo Paredes|35|
    Gandra Paredes|35|
    Baltar Paredes|40|
    Vandoma|45|
    Paço de Sousa|35|50
    Cete Portugal|40|50
    Lousada|30|50
    Felgueiras|30|50
    Fafe|30|50
    Vizela|30|50
    Taipas Guimarães|35|50
    Caldas das Taipas|35|50
    Moreira de Cónegos|40|
    Pevidém=Pevidem|40|
    Ronfe|40|
    Lordelo Guimarães|40|
    São Torcato|35|50
    Brito Guimarães|40|
    Serzedelo|40|
    Selho|45|
    Ponte Guimarães|40|
    Vila das Aves|35|50
    Santo Tirso|30|50
    Trofa|30|50
    Ribeirão=Ribeirao|40|
    Vila Nova de Famalicão=Famalicao|25|50
    Joane|35|
    Riba de Ave|35|50
    Ronfe Portugal|40|
    Calendário=Calendario|40|
    Gavião Famalicão|45|
    Nine Portugal|45|
    Lousado|40|
    Fradelos|40|
    Vilarinho das Cambas|45|
    Amares|35|50
    Vila Verde|30|50
    Prado Braga|35|50
    Terras de Bouro|35|50
    Rio Caldo|35|50
    Gerês=Geres|25|50
    Vilar da Veiga|35|50
    Campo do Gerês|35|50
    Covide|40|50
    São Bento da Porta Aberta|35|50
    Vieira do Minho|30|50
    Rossas Vieira do Minho|40|50
    Ruivães=Ruivaes|40|50
    Salamonde|40|50
    Caniçada=Canicada|35|50
    Cabeceiras de Basto|35|50
    Arco de Baúlhe|35|50
    Celorico de Basto|35|50
    Mondim de Basto|30|50
    Ribeira de Pena|35|50
    Cerva|35|50
    Boticas|35|50
    Montalegre|30|50
    Pitões das Júnias|35|50
    Tourém=T ourem|40|50
    Vilar de Perdizes|35|50
    Salto Portugal|35|50
    Cabril Montalegre|40|50
    Fafião=Fafiao|40|50
    Paredes do Rio|45|50
    Padornelos|45|50
    Meixedo|45|50
    Gralhas|45|50
    Solveira|45|50
    Vilar de Nantes|40|50
    Vidago|30|50
    Oura Portugal|40|50
    Loivos|45|50
    Santa Leocádia Chaves|45|50
    Faiões=Faioes|45|
    Vilela do Tâmega|40|50
    Valpaços=Valpacos|30|50
    Carrazedo de Montenegro|35|50
    Lebução=Lebucao|40|50
    Rio Torto Valpaços|40|50
    Mirandela|25|16,50
    Torre de Dona Chama|35|50
    Romeu Portugal|40|50
    Frechas|40|50
    Suçães=Sucaes|45|50
    Carvalhais Mirandela|45|
    Macedo de Cavaleiros|30|50
    Podence|35|50
    Morais Portugal|40|50
    Chacim|40|50
    Lagoa Macedo|45|50
    Vinhais|30|50
    Moimenta Vinhais|40|50
    Celas Portugal|40|50
    Rebordelo|40|50
    Ervedosa Vinhais|45|50
    Vila Boa de Ousilhão|45|50
    Ousilhão=Ousilhao|45|50
    Gondesende|45|50
    França Bragança|40|50
    Rio de Onor|35|50
    Guadramil|40|50
    Aveleda Bragança|40|50
    Rabal|45|50
    Baçal=Bacal|40|50
    Gimonde|40|50
    Deilão=Deilao|45|50
    Quintanilha|40|50
    Outeiro Bragança|40|50
    Izeda|40|50
    Vimioso|35|50
    Algoso|40|50
    Argozelo|40|50
    Carção=Carcao|40|50
    Santulhão=Santulhao|45|50
    Miranda do Douro|25|16,50
    Sendim|35|50
    Palaçoulo=Palacoulo|40|50
    Duas Igrejas|40|50
    Picote|35|50
    Vila Chã de Braciosa|45|50
    Mogadouro|30|50
    Bemposta Mogadouro|35|50
    Urrós=Urros|40|50
    Tó Portugal|45|50
    Castelo Branco Mogadouro|40|50
    Penas Roias|40|50
    Alfândega da Fé|35|50
    Sambade|40|50
    Vilarelhos|40|50
    Cerejais|45|50
    Vilar Chão|45|50
    Torre de Moncorvo|30|50
    Carviçais=Carvicais|40|50
    Felgar|40|50
    Larinho|40|50
    Açoreira=Acoreira|40|50
    Cabeça Boa|45|50
    Peredo dos Castelhanos|45|50
    Freixo de Espada à Cinta|30|50
    Ligares|40|50
    Poiares Freixo|40|50
    Mazouco|40|50
    Barca d'Alva|35|50
    Figueira de Castelo Rodrigo|30|50
    Castelo Rodrigo|30|50
    Escalhão=Escalhao|40|50
    Almofala Figueira|45|50
    Vermiosa|45|50
    Vila Nova de Foz Côa|25|50
    Almendra|35|50
    Castelo Melhor|35|50
    Numão=Numao|35|50
    Muxagata Foz Côa|40|50
    Freixo de Numão|35|50
    Cedovim|40|50
    Horta do Douro|40|50
    Seixas Vila Nova de Foz Côa|45|50
    São João da Pesqueira|30|50
    Ervedosa do Douro|35|50
    Nagoselo do Douro|40|50
    Soutelo do Douro|40|50
    Trevões=Trevoes|35|50
    Paredes da Beira|40|50
    Riodades|40|50
    Espinhosa|45|50
    Pinhão=Pinhao|20|50
    Alijó=Alijo|30|50
    Favaios|30|50
    Sanfins do Douro|35|50
    Provesende|30|50
    Sabrosa|30|50
    Celeirós=Celeiros|35|50
    Gouvinhas|40|50
    Covas do Douro|40|50
    São Martinho de Anta|35|50
    Mateus Vila Real|30|50
    Peso da Régua=Regua|20|16,50
    Godim|35|50
    Loureiro Peso da Régua|40|50
    Fontelas|35|50
    Sedielos|40|50
    Moura Morta Régua|40|50
    Mesão Frio=Mesao Frio|30|50
    Barqueiros Douro|35|50
    Vila Marim|40|50
    Cidadelhe Mesão Frio|40|50
    Santa Marta de Penaguião|30|50
    Cumieira|35|50
    Fontes Santa Marta|40|50
    Sever Santa Marta|40|50
    Medrões=Medroes|40|50
    Lamego|25|50
    Cambres|30|50
    Samodães=Samodaes|40|50
    Penajóia=Penajoia|40|50
    Britiande|35|50
    Lazarim|35|50
    Avões=Avoes|40|50
    Tarouca|30|50
    Ucanha|35|50
    Salzedas|35|50
    São João de Tarouca|35|50
    Armamar|30|50
    Folgosa Douro|35|50
    Vacalar|40|50
    Fontelo|40|50
    Queimada Armamar|40|50
    Tabuaço=Tabuaco|30|50
    Barcos Tabuaço|35|50
    Adorigo|40|50
    Valença do Douro|40|50
    Granja do Tedo|40|50
    Moimenta da Beira|30|50
    Leomil|35|50
    Alvite|35|50
    Arcozelos|40|50
    Sernancelhe|30|50
    Lapa Sernancelhe|35|50
    Fonte Arcada Sernancelhe|40|50
    Penedono|30|50
    Antas Penedono|40|50
    Beselga Penedono|40|50
    Trancoso Portugal|25|50
    Moreira de Rei|35|50
    Mêda=Meda|30|50
    Marialva|30|50
    Longroiva|35|50
    Ranhados Meda|40|50
  `, [], 55);

  /* ==========================================================
     172. PORTUGAL - CENTRAAL PORTUGAL
  ========================================================== */

  registreerSteden("Portugal","EU", `
    Coimbra|15|15,16,43,50
    Aveiro|15|15,43,50
    Viseu|20|43,50
    Guarda|25|43,50
    Castelo Branco|25|43,50
    Leiria|25|16,50
    Figueira da Foz|20|17,24,50
    Ílhavo=Ilhavo|25|50
    Costa Nova|20|17,24,50
    Praia da Barra|20|17,24,50
    Gafanha da Nazaré|35|50
    Gafanha da Encarnação|40|50
    Gafanha do Carmo|40|50
    Vagos|30|50
    Praia da Vagueira|25|17,24,50
    Mira Portugal|30|50
    Praia de Mira|25|17,24,50
    Tocha Portugal|35|50
    Praia da Tocha|30|17,24,50
    Quiaios|35|50
    Praia de Quiaios|30|17,24,50
    Buarcos|30|17,24,50
    São Pedro Figueira da Foz|35|17,50
    Cova Gala|35|17,24,50
    Lavos|35|50
    Costa de Lavos|30|17,24,50
    Leirosa|35|17,24,50
    Marinha das Ondas|35|50
    Paião=Paiao|40|50
    Alqueidão=Alqueidao|40|50
    Maiorca Portugal|35|50
    Ferreira-a-Nova|40|50
    Montemor-o-Velho|25|50
    Tentúgal=Tentugal|30|50
    Pereira Montemor|35|50
    Arazede|35|50
    Carapinheira|35|50
    Santo Varão=Santo Varao|35|50
    Formoselha|40|50
    Condeixa-a-Nova|25|50
    Conímbriga=Conimbriga|25|50
    Ega Portugal|35|50
    Sebal|40|50
    Anobra|40|50
    Zambujal Coimbra|40|50
    Penela|25|50
    Espinhal|30|50
    Podentes|35|50
    Rabaçal=Rabacal|30|50
    Cumeeira Penela|40|50
    Miranda do Corvo|30|50
    Semide|35|50
    Lamas Miranda do Corvo|40|50
    Vila Nova Miranda do Corvo|40|50
    Lousã=Lousa|25|50
    Serpins|30|50
    Gândaras=Gandaras|40|50
    Foz de Arouce|35|50
    Candal Lousã|35|50
    Talasnal|30|50
    Casal Novo Lousã|40|50
    Chiqueiro|40|50
    Cerdeira Lousã|35|50
    Gondramaz|35|50
    Góis=Gois|25|50
    Vila Nova do Ceira|35|50
    Alvares|35|50
    Cadafaz|40|50
    Colmeal Góis|40|50
    Aigra Nova|40|50
    Aigra Velha|40|50
    Comareira|40|50
    Pena Góis|40|50
    Arganil|25|50
    Côja=Coja|30|50
    Piódão=Piodao|20|50
    Foz d'Égua=Foz de Egua|30|50
    Chãs d'Égua|35|50
    Benfeita|30|50
    Pomares|35|50
    Anceriz|35|50
    Avô=Avo|30|50
    Cerdeira Arganil|35|50
    Mouronho|35|50
    Tábua=Tabua|30|50
    Midões=Midoes|35|50
    Covas Tábua|40|50
    Vila Nova de Oliveirinha|40|50
    Póvoa de Midões|40|50
    Candosa|40|50
    Sinde|40|50
    Carapinha|40|50
    Ázere=Azere|40|50
    São João da Boa Vista|40|50
    Oliveira do Hospital|25|50
    Bobadela Oliveira do Hospital|30|50
    Lagares da Beira|35|50
    Ervedal da Beira|35|50
    Nogueira do Cravo|35|50
    Meruge|35|50
    Seixo da Beira|35|50
    Travanca de Lagos|35|50
    Santa Ovaia|35|50
    Vila Pouca da Beira|35|50
    Aldeia das Dez|30|50
    Penalva de Alva|35|50
    São Sebastião da Feira|40|50
    São Gião=Sao Giao|35|50
    Ponte das Três Entradas|35|50
    Alvoco das Várzeas|35|50
    Loriga|25|50
    Alvoco da Serra|30|50
    Vide Seia|35|50
    Teixeira Seia|40|50
    Cabeça Seia|30|50
    Sazes da Beira|35|50
    Valezim|35|50
    Lapa dos Dinheiros|35|50
    São Romão=Sao Romao|30|50
    Seia|25|50
    Sabugueiro|25|50
    Póvoa Velha|35|50
    Santa Marinha Seia|35|50
    Travancinha|35|50
    Tourais|35|50
    Pinhanços=Pinhancos|35|50
    Paranhos da Beira|35|50
    Sameice|35|50
    Santa Eulália Seia|35|50
    Santiago Seia|35|50
    Gouveia|25|50
    São Paio Gouveia|35|50
    Vila Nova de Tazem|30|50
    Nespereira Gouveia|35|50
    Moimenta da Serra|35|50
    Vinhó=Vinho|35|50
    Melo Portugal|30|50
    Nabais|35|50
    Folgosinho|30|50
    Figueiró da Serra|35|50
    Freixo da Serra|40|50
    Linhares da Beira|25|50
    Celorico da Beira|25|50
    Baraçal=Baracal|35|50
    Fornotelheiro|35|50
    Ratoeira|40|50
    Açores Celorico da Beira|35|50
    Casas do Soeiro|35|50
    Prados Celorico|35|50
    Carrapichana|35|50
    Maçal do Chão|40|50
    Mesquitela|40|50
    Manteigas|20|48,50
    Sameiro Manteigas|35|50
    Vale de Amoreira|35|50
    Penhas Douradas|25|50
    Penhas da Saúde|20|48,50
    Covilhã=Covilha|20|43,50
    Tortosendo|30|50
    Teixoso|30|50
    Canhoso|35|
    Boidobra|35|
    Cantar-Galo|35|50
    Vila do Carvalho|35|50
    Verdelhos|35|50
    Sarzedo Covilhã|40|50
    Orjais|35|50
    Ferro Covilhã|35|50
    Peraboa|35|50
    Dominguiso|35|50
    Vales do Rio|35|50
    Peso Covilhã|35|50
    Barco Covilhã|35|50
    Coutada Covilhã|40|50
    Paul Covilhã|30|50
    Erada|35|50
    São Jorge da Beira|35|50
    Casegas|35|50
    Ourondo|40|50
    Sobral de São Miguel|35|50
    Fundão=Fundao|25|50
    Alpedrinha|30|50
    Castelo Novo|25|50
    Alcongosta|30|50
    Souto da Casa|35|50
    Donas Fundão|35|50
    Alcaide|35|50
    Pêro Viseu=Pero Viseu|35|50
    Fatela|35|50
    Enxames|40|50
    Capinha|35|50
    Vale de Prazeres|35|50
    Póvoa de Atalaia|35|50
    Atalaia do Campo|35|50
    Orca Portugal|35|50
    Silvares|35|50
    Barroca Fundão|35|50
    Janeiro de Cima|25|50
    Janeiro de Baixo|30|50
    Bogas de Cima|35|50
    Bogas de Baixo|35|50
    Lavacolhos|35|50
    Telhado|35|50
    Castelejo|35|50
    Catrão=Catrao|40|50
    Belmonte Portugal|20|50
    Caria Portugal|30|50
    Colmeal da Torre|35|50
    Inguias|35|50
    Maçainhas Belmonte|35|50
    Sabugal|25|50
    Sortelha|20|50
    Alfaiates|30|50
    Vilar Maior|30|50
    Castelo Mendo|25|50
    Almeida Portugal|20|50
    Castelo Bom|30|50
    Vilar Formoso|25|50
    Freineda|35|50
    Malhada Sorda|35|50
    Nave de Haver|35|50
    Poço Velho|40|50
    Miuzela|35|50
    Parada Almeida|35|50
    Leomil Almeida|35|50
    Junça=Junca|35|50
    Malpartida Almeida|40|50
    Pinhel|25|50
    Cidadelhe Pinhel|35|50
    Freixedas|35|50
    Pala Pinhel|35|50
    Alverca da Beira|35|50
    Souro Pires|35|50
    Ervas Tenras|35|50
    Pereiro Pinhel|40|50
    Manigoto|40|50
    Valbom Pinhel|40|50
    Pêra do Moço|35|50
    Gonçalo=Goncalo|30|50
    Valhelhas|30|50
    Famalicão da Serra|35|50
    Videmonte|30|50
    Trinta Portugal|35|50
    Meios Portugal|35|50
    Fernão Joanes|35|50
    Seixo Amarelo|40|50
    Maçainhas Guarda|35|50
    Arrifana Guarda|35|50
    Vila Fernando Guarda|35|50
    Jarmelo|35|50
    Pousade|40|50
    Rochoso|35|50
    Adão=Adao|35|50
    Aldeia Viçosa|35|50
    Porto da Carne|35|50
    Sobral da Serra|35|50
    Vila Cortês do Mondego|35|50
    Mizarela Guarda|35|50
    Faia Guarda|35|50
    Corujeira|35|50
    Ramela|40|50
    Vela Guarda|35|50
    Idanha-a-Nova|25|50
    Idanha-a-Velha|25|50
    Monsanto Portugal|20|50
    Penha Garcia|25|50
    Monfortinho|30|50
    Termas de Monfortinho|30|50
    Toulões=Touloes|35|50
    Zebreira|30|50
    Segura Portugal|35|50
    Rosmaninhal|35|50
    Salvaterra do Extremo|35|50
    Ladoeiro|35|50
    Oledo|35|50
    Proença-a-Velha|30|50
    Medelim|30|50
    São Miguel de Acha|35|50
    Alcafozes|35|50
    Aldeia de Santa Margarida|35|50
    Penamacor|25|50
    Meimoa|35|50
    Meimão=Meimao|35|50
    Benquerença=Benquerenca|35|50
    Aranhas|35|50
    Aldeia do Bispo|35|50
    Aldeia de João Pires|35|50
    Águas Penamacor|35|50
    Bemposta Penamacor|35|50
    Pedrógão Grande|25|50
    Figueiró dos Vinhos|25|50
    Castanheira de Pera|25|50
    Alvaiázere=Alvaiazere|30|50
    Maçãs de Dona Maria|35|50
    Pussos São Pedro|35|50
    Almoster Portugal|35|50
    Ansião=Ansiao|25|50
    Avelar|30|50
    Chão de Couce|35|50
    Santiago da Guarda|30|50
    Pombal Portugal|25|50
    Louriçal=Lourical|30|50
    Guia Pombal|35|50
    Carriço=Carrico|35|50
    Osso da Baleia|30|17,24,50
    Almagreira Pombal|35|50
    Redinha|30|50
    Pelariga|35|50
    Abiul|30|50
    Vila Cã=Vila Ca|35|50
    Meirinhas|35|
    Vermoil|35|
    Mata Mourisca|35|50
    Marinha Grande|25|50
    Vieira de Leiria|30|50
    Praia da Vieira|25|17,24,50
    São Pedro de Moel|20|17,24,50
    Praia da Água de Madeiros|30|17,24,50
    Pedra do Ouro|30|17,24,50
    Pataias|30|50
    Paredes da Vitória|30|17,24,50
    Burinhosa|35|50
    Martingança=Martinganca|35|50
    Maceira Leiria|30|50
    Monte Real|25|50
    Monte Redondo|30|50
    Coimbrão=Coimbrao|35|50
    Pedrógão Leiria|25|17,24,50
    Amor Leiria|35|
    Regueira de Pontes|35|
    Marrazes|30|
    Parceiros|35|
    Azoia Leiria|35|
    Cortes Leiria|35|50
    Barreira Leiria|35|
    Santa Catarina da Serra|30|50
    Caranguejeira|35|50
    Arrabal|35|50
    Batalha|20|15,50
    Porto de Mós=Porto de Mos|25|50
    Alvados|30|50
    Mira de Aire|25|50
    São Bento Porto de Mós|35|50
    Serro Ventoso|35|50
    Alqueidão da Serra|35|50
    Juncal Portugal|30|50
    Calvaria de Cima|35|50
    Pedreiras|35|50
    Alcaria Porto de Mós|35|50
    Fátima=Fatima|15|15,43,50
    Ourém=Ourem|25|50
    Caxarias|30|50
    Freixianda|35|50
    Olival Ourém|35|50
    Matas Ourém|35|50
    Gondemaria|35|50
    Seiça=Seica|35|50
  `, [], 55);

  /* ==========================================================
     173. PORTUGAL - LISSABON EN WESTKUST
  ========================================================== */

  registreerSteden("Portugal","EU", `
    Lissabon=Lisboa=Lisbon|10|15,16,17,18,43,50
    Sintra|15|15,43,50
    Cascais|15|15,17,24,50
    Estoril|20|17,24,50
    Carcavelos|20|17,24,50
    Parede|25|17,24,50
    São Pedro do Estoril|25|17,24,50
    São João do Estoril|25|17,24,50
    Monte Estoril|25|17,50
    Birre|35|50
    Areia Cascais|35|50
    Malveira da Serra|30|50
    Alcabideche|30|50
    Alcoitão=Alcoitao|35|
    Manique|35|
    Bicesse|35|
    Murches|35|50
    Abuxarda|40|
    Tires Portugal|35|
    São Domingos de Rana|30|
    Abóboda=Aboboda|35|
    Oeiras|25|17,24,50
    Paço de Arcos|25|17,24,50
    Caxias Portugal|30|17,24,50
    Cruz Quebrada|30|17,24,50
    Dafundo|30|17,50
    Algés=Alges|30|17,50
    Linda-a-Velha|30|
    Carnaxide|30|
    Queijas|30|
    Barcarena|35|50
    Tercena|35|
    Porto Salvo|30|
    Leião=Leiao|35|
    Talaíde=Talaide|35|
    Amadora|20|43,50
    Queluz|20|50
    Massamá=Massama|30|
    Monte Abraão|30|
    Belas Portugal|30|50
    Casal de Cambra|30|
    Caneças=Canecas|30|50
    Ramada Portugal|30|
    Odivelas|25|50
    Pontinha|30|
    Famões=Famoes|30|
    Póvoa de Santo Adrião|30|
    Olival Basto|35|
    Loures|25|50
    Santo António dos Cavaleiros|30|
    Frielas|35|
    Unhos|35|
    Camarate|30|
    Sacavém=Sacavem|30|50
    Prior Velho|30|
    Portela Loures|35|
    Moscavide|30|
    Bobadela Loures|30|
    São João da Talha|30|
    Santa Iria de Azóia|30|
    Póvoa de Santa Iria|30|50
    Forte da Casa|30|
    Alverca do Ribatejo|25|50
    Alhandra Portugal|30|50
    Sobralinho|35|50
    Vila Franca de Xira|25|16,50
    Castanheira do Ribatejo|30|50
    Carregado|30|50
    Alenquer|25|50
    Arruda dos Vinhos|30|50
    Sobral de Monte Agraço|30|50
    Bucelas|30|50
    Lousa Loures|35|50
    Fanhões=Fanhoes|35|50
    Santo Antão do Tojal|35|50
    São Julião do Tojal|35|50
    São João das Lampas|30|50
    Terrugem Sintra|35|50
    São Marcos Sintra|30|
    Agualva-Cacém=Agualva Cacem|25|
    Rio de Mouro|30|
    Algueirão-Mem Martins|30|
    Mem Martins|30|
    Tapada das Mercês|35|
    Mercês Sintra|35|
    Albarraque|35|
    Linhó=Linho|35|50
    Ranholas|35|50
    São Pedro de Penaferrim|30|50
    Colares|25|50
    Almoçageme=Almocageme|30|50
    Azenhas do Mar|20|17,24,50
    Praia das Maçãs|20|17,24,50
    Praia Grande Sintra|20|17,24,50
    Praia da Adraga|25|17,24,50
    Ulgueira|35|50
    Penedo Sintra|35|50
    Azóia Sintra|30|50
    Magoito|25|17,24,50
    Bolembre|40|50
    Fontanelas|35|50
    Gouveia Sintra|35|50
    Assafora|35|50
    São João das Lampas Sintra|35|50
    Ericeira|15|17,24,50
    Ribamar Mafra|25|17,24,50
    Santo Isidoro Mafra|30|50
    Coxos|30|17,24,50
    São Lourenço Mafra|30|17,24,50
    Encarnação Mafra|35|50
    Barril Mafra|35|50
    Mafra|20|15,50
    Sobreiro|30|50
    Achada Mafra|35|50
    Igreja Nova Mafra|35|50
    Cheleiros|35|50
    Carvoeira Mafra|35|50
    Foz do Lizandro|25|17,24,50
    Gradil|35|50
    Enxara do Bispo|35|50
    Azueira|35|50
    Livramento Mafra|35|50
    Malveira|30|50
    Venda do Pinheiro|30|50
    Milharado|35|50
    Torres Vedras|25|50
    Santa Cruz Torres Vedras|20|17,24,50
    Praia Azul|25|17,24,50
    Silveira Torres Vedras|30|50
    A dos Cunhados|30|50
    Maceira Torres Vedras|30|50
    Porto Novo Torres Vedras|30|17,24,50
    Santa Rita Torres Vedras|30|17,24,50
    Vimeiro|25|50
    Lourinhã=Lourinha|25|50
    Praia da Areia Branca|20|17,24,50
    Atalaia Lourinhã|30|50
    Porto Dinheiro|30|17,24,50
    Ribamar Lourinhã|30|17,50
    Marquiteira|35|50
    Montoito Lourinhã|35|
    Moita dos Ferreiros|30|50
    Miragaia Lourinhã|35|50
    Reguengo Grande|30|50
    São Bartolomeu dos Galegos|30|50
    Peniche|15|17,24,50
    Baleal|15|17,24,50
    Ferrel|25|50
    Atouguia da Baleia|25|50
    Consolação Peniche|25|17,24,50
    São Bernardino Peniche|30|17,24,50
    Geraldes|35|50
    Bufarda|35|50
    Serra d'El-Rei|30|50
    Óbidos=Obidos|15|15,50
    Amoreira Óbidos|30|50
    Vau Óbidos|30|50
    Bom Sucesso Óbidos|25|17,24,50
    Praia d'El Rey|25|17,24,50
    Usseira|35|50
    A dos Negros|30|50
    Gaeiras|30|50
    Olho Marinho|30|50
    Caldas da Rainha|20|50
    Foz do Arelho|20|17,24,50
    Nadadouro|30|50
    Salir do Porto|25|17,24,50
    São Martinho do Porto|20|17,24,50
    Alfeizerão=Alfeizerao|30|50
    Tornada|30|50
    Salir de Matos|30|50
    Alvorninha|35|50
    Santa Catarina Caldas|35|50
    Carvalhal Benfeito|35|50
    A dos Francos|35|50
    Vidais|35|50
    Landal|35|50
    Bombarral|25|50
    Carvalhal Bombarral|30|50
    Roliça=Rolica|30|50
    Pó=Po Portugal|35|50
    Vale Covo|35|50
    Cadaval|30|50
    Lamas Cadaval|35|50
    Vilar Cadaval|35|50
    Peral Cadaval|35|50
    Painho|35|50
    Vermelha Portugal|35|50
    Cercal Cadaval|35|50
    Nazaré=Nazare|10|15,17,24,50
    Sítio da Nazaré|20|50
    Pederneira|25|50
    Famalicão Nazaré|30|50
    Valado dos Frades|30|50
    Alcobaça=Alcobaca|20|15,50
    Aljubarrota|25|50
    Cela Alcobaça|30|50
    Maiorga|35|50
    Vestiaria|35|50
    Évora de Alcobaça|35|50
    Turquel|30|50
    Benedita|30|50
    Vimeiro Alcobaça|35|50
    Alpedriz|35|50
    Montes Alcobaça|35|50
    Coz Alcobaça|35|50
    São Vicente de Aljubarrota|35|50
  `, [], 55);

  /* ==========================================================
     174. PORTUGAL - RIBATEJO EN ALENTEJO
  ========================================================== */

  registreerSteden("Portugal","EU", `
    Santarém Portugal=Santarem|25|16,43,50
    Tomar|20|15,16,50
    Abrantes|25|16,50
    Entroncamento|30|50
    Torres Novas|25|50
    Golegã=Golega|25|50
    Chamusca|30|50
    Alpiarça=Alpiarca|30|50
    Almeirim|25|50
    Cartaxo|25|50
    Azambuja|25|50
    Benavente Portugal|30|50
    Samora Correia|30|50
    Salvaterra de Magos|30|50
    Marinhais|30|50
    Muge|35|50
    Glória do Ribatejo|35|50
    Coruche|30|50
    Biscainho|35|50
    Fajarda|35|50
    Erra Portugal|40|50
    Couço=Couco|35|50
    Santana do Mato|35|50
    São José da Lamarosa|35|50
    Arneiro das Milhariças|35|50
    Alcanede|30|50
    Alcanhões=Alcanhoes|35|50
    Vale de Figueira|35|50
    Pernes|30|50
    Vaqueiros Santarém|35|50
    Casével=Casevel|35|50
    São Vicente do Paul|35|50
    Póvoa da Isenta|35|50
    Almoster Santarém|35|50
    Romeira|35|50
    Abitureiras|35|50
    Moçarria=Mocarria|35|50
    Achete|35|50
    Azoia de Baixo|35|50
    Tremês=Tremes|30|50
    Amiais de Baixo|30|50
    Amiais de Cima|35|50
    Minde|25|50
    Alcanena|25|50
    Monsanto Alcanena|30|50
    Moitas Venda|35|50
    Bugalhos|35|50
    Vila Moreira|35|50
    Malhou|35|50
    Espinheiro|35|50
    Louriceira|35|50
    Zibreira|35|50
    Riachos|30|50
    Lapas|30|50
    Ribeira Branca|35|50
    Meia Via|35|50
    Brogueira|35|50
    Parceiros de Igreja|35|50
    Pedrógão Torres Novas|35|50
    Chancelaria|35|50
    Assentiz|35|50
    Olaia|35|50
    Paialvo|35|50
    Carrazede|40|50
    Asseiceira Tomar|35|50
    Santa Cita|35|50
    Linhaceira|35|50
    São Pedro de Tomar|35|50
    Madalena Tomar|35|50
    Beselga Tomar|35|50
    Carregueiros|35|50
    Alviobeira|35|50
    Além da Ribeira|35|50
    Pedreira Tomar|35|50
    Olalhas|35|50
    Serra Tomar|35|50
    Junceira|35|50
    Ferreira do Zêzere=Ferreira do Zezere|25|50
    Dornes|25|50
    Águas Belas=Aguas Belas|35|50
    Areias Ferreira|35|50
    Chãos Ferreira|35|50
    Beco Ferreira|35|50
    Igreja Nova do Sobral|35|50
    Pias Ferreira do Zêzere|35|50
    Vila de Rei|25|50
    Fundada|35|50
    São João do Peso|35|50
    Sertã=Serta|25|50
    Cernache do Bonjardim|25|50
    Pedrógão Pequeno|30|50
    Cabeçudo=Cabecudo|35|50
    Nesperal|35|50
    Palhais Sertã|35|50
    Troviscal Sertã|35|50
    Várzea dos Cavaleiros|35|50
    Carvalhal Sertã|35|50
    Marmeleiro Sertã|35|50
    Ermida Sertã|35|50
    Foz do Zêzere|35|50
    Proença-a-Nova|25|50
    Sobreira Formosa|30|50
    Alvito da Beira|35|50
    Montes da Senhora|35|50
    São Pedro do Esteval|35|50
    Peral Proença|35|50
    Oleiros|25|50
    Álvaro Portugal|30|50
    Estreito Oleiros|35|50
    Orvalho|30|50
    Cambas|35|50
    Sarnadas de São Simão|35|50
    Amieira Oleiros|35|50
    Isna|35|50
    Madeirã=Madeira Oleiros|35|50
    Mosteiro Oleiros|35|50
    Vilar Barroco|35|50
    Mação=Macao|25|50
    Cardigos|30|50
    Amêndoa=Amendoa|35|50
    Carvoeiro Mação|35|50
    Envendos|35|50
    Ortiga|35|50
    Penhascoso|35|50
    Aboboreira|35|50
    Sardoal|25|50
    Alcaravela|35|50
    Santiago de Montalegre|35|50
    Valhascos|35|50
    Constância=Constancia|25|50
    Praia do Ribatejo|30|50
    Montalvo|30|50
    Santa Margarida da Coutada|35|50
    Vila Nova da Barquinha|25|50
    Tancos|30|50
    Atalaia Vila Nova da Barquinha|35|50
    Alferrarede|30|50
    Rossio ao Sul do Tejo|30|50
    Pego Abrantes|30|50
    Tramagal|30|50
    Bemposta Abrantes|35|50
    São Miguel do Rio Torto|35|50
    Rio de Moinhos Abrantes|35|50
    Martinchel|35|50
    Souto Abrantes|35|50
    Aldeia do Mato|35|50
    Carvalhal Abrantes|35|50
    Mouriscas|30|50
    Alvega|30|50
    Concavada|35|50
    São Facundo|35|50
    Vale das Mós|35|50
    Fontes Abrantes|35|50
    Évora=Evora|15|15,43,50
    Beja|20|43,50
    Portalegre|25|43,50
    Elvas|20|15,50
    Estremoz|20|50
    Borba Portugal|25|50
    Vila Viçosa=Vila Vicosa|20|50
    Redondo Portugal|25|50
    Reguengos de Monsaraz|20|50
    Monsaraz|15|50
    Mourão=Mourao|25|50
    Moura Portugal|25|50
    Serpa|25|50
    Mértola=Mertola|20|50
    Aljustrel|30|50
    Castro Verde|25|50
    Ourique|25|50
    Almodôvar=Almodovar|25|50
    Alvito|25|50
    Vidigueira|25|50
    Cuba Portugal|25|50
    Ferreira do Alentejo|25|50
    Alqueva|20|50
    Portel|25|50
    Viana do Alentejo|25|50
    Alcáçovas=Alcacovas|25|50
    Aguiar Viana|35|50
    Montemor-o-Novo|20|50
    Vendas Novas|25|50
    Arraiolos|20|50
    Mora Portugal|25|50
    Pavia Portugal|30|50
    Cabeção=Cabecao|30|50
    Brotas Portugal|30|50
    Avis Portugal|25|50
    Benavila|30|50
    Ervedal Avis|30|50
    Figueira e Barros|35|50
    Alcórrego=Alcorrego|35|50
    Valongo Avis|35|50
    Seda Portugal|35|50
    Fronteira Portugal|25|50
    Cabeço de Vide|30|50
    Alter do Chão|25|50
    Chança=Chanca|30|50
    Cunheira|35|50
    Seda Alter do Chão|35|50
    Crato Portugal|25|50
    Flor da Rosa|25|50
    Aldeia da Mata|30|50
    Gáfete=Gafete|30|50
    Monte da Pedra|35|50
    Nisa Portugal|25|50
    Alpalhão=Alpalhao|30|50
    Amieira do Tejo|30|50
    Arez Portugal|35|50
    Tolosa Portugal|30|50
    Montalvão=Montalvao|30|50
    Salavessa|35|50
    Castelo de Vide|20|50
    Marvão=Marvao|15|50
    Portagem|25|50
    São Salvador da Aramenha|30|50
    Santo António das Areias|30|50
    Beirã=Beira Marvao|30|50
    Alagoa|35|50
    Alegrete Portugal|25|50
    Fortios|30|50
    Reguengo Portalegre|30|50
    Ribeira de Nisa|35|50
    Carreiras Portalegre|35|50
    Urra|30|50
    Assumar|30|50
    Arronches|25|50
    Esperança Arronches|30|50
    Mosteiros Arronches|30|50
    Monforte Portugal|25|50
    Vaiamonte|30|50
    Santo Aleixo|30|50
    Cabeça de Carneiro|35|50
    Campo Maior Portugal|25|50
    Ouguela|30|50
    Degolados|35|50
    Vila Boim|30|50
    Terrugem Elvas|35|50
    São Vicente e Ventosa|35|50
    Santa Eulália Elvas|30|50
    Barbacena Portugal|30|50
    Vila Fernando Elvas|35|50
    São Brás e São Lourenço|35|50
    Ciladas|35|50
    Bencatel|30|50
    Pardais|35|50
    São Romão Vila Viçosa|35|50
    Rio de Moinhos Borba|30|50
    Orada Portugal|35|50
    São Bartolomeu Borba|35|50
    Arcos Estremoz|35|50
    Glória Estremoz|35|50
    Evoramonte=Evora Monte|25|50
    São Bento do Cortiço|35|50
    Veiros Portugal|30|50
    São Lourenço de Mamporcão|35|50
    São Domingos de Ana Loura|35|50
    Canal Caveira|35|50
    Grândola=Grandola|20|50
    Melides|20|17,24,50
    Comporta|15|17,24,50
    Carvalhal Grândola|20|17,24,50
    Pego Grândola|25|17,24,50
    Tróia=Troia Portugal|20|17,24,50
    Soltróia=Soltroia|25|17,24,50
    Azinheira dos Barros|35|50
    Lousal|30|50
    Santa Margarida da Serra|35|50
    Santiago do Cacém|25|50
    Vila Nova de Santo André|25|50
    Santo André Portugal|25|50
    Lagoa de Santo André|25|24,50
    Sines|20|17,24,50
    Porto Covo|15|17,24,50
    Cercal do Alentejo|25|50
    São Luís Alentejo|25|50
    Odemira|25|50
    Vila Nova de Milfontes|15|17,24,50
    Almograve|20|17,24,50
    Longueira|30|50
    Cavaleiro Odemira|30|17,50
    Zambujeira do Mar|15|17,24,50
    Brejão=Brejao|25|50
    São Teotónio|25|50
    Azenha do Mar|25|17,50
    Odeceixe|15|17,24,50
    Santa Clara-a-Velha|25|50
    Sabóia=Saboia|25|50
    Luzianes-Gare|30|50
    Pereiras-Gare|35|50
    São Martinho das Amoreiras|30|50
    Colos Portugal|25|50
    Vale de Santiago|30|50
    Relíquias=Reliquias|30|50
    Bicos Odemira|35|50
    Fornalhas Velhas|35|50
  `, [], 55);

  /* ==========================================================
     175. PORTUGAL - SETÚBAL EN ALGARVE
  ========================================================== */

  registreerSteden("Portugal","EU", `
    Setúbal=Setubal|15|15,17,43,50
    Sesimbra|15|17,24,50
    Palmela|20|50
    Azeitão=Azeitao|25|50
    Vila Nogueira de Azeitão|25|50
    Vila Fresca de Azeitão|30|50
    Brejos de Azeitão|30|
    Quinta do Anjo|30|50
    Pinhal Novo|25|50
    Poceirão=Poceirao|30|50
    Marateca|30|50
    Águas de Moura|30|50
    Moita Portugal|25|50
    Alhos Vedros|30|50
    Baixa da Banheira|30|
    Vale da Amoreira Moita|30|
    Gaio-Rosário|30|50
    Sarilhos Pequenos|30|50
    Montijo|25|50
    Afonsoeiro|30|
    Sarilhos Grandes|30|50
    Atalaia Montijo|30|50
    Alto Estanqueiro|35|50
    Pegões=Pegoes|30|50
    Canha|30|50
    Santo Isidro de Pegões|35|50
    Alcochete|25|50
    Samouco|30|50
    São Francisco Alcochete|35|50
    Barreiro|25|50
    Lavradio|30|
    Verderena|30|
    Santo André Barreiro|30|
    Palhais Barreiro|30|50
    Coina|30|50
    Santo António da Charneca|30|
    Seixal|25|50
    Amora Portugal|25|50
    Corroios|25|
    Arrentela|30|50
    Fernão Ferro|30|50
    Paio Pires|30|
    Fogueteiro|30|
    Torre da Marinha|30|
    Almada|20|43,50
    Cacilhas|25|50
    Pragal|25|50
    Cova da Piedade|30|
    Feijó=Feijo|30|
    Laranjeiro|30|
    Sobreda|30|
    Charneca de Caparica|25|50
    Costa da Caparica|15|17,24,50
    Trafaria|25|17,50
    São João da Caparica|25|17,24,50
    Fonte da Telha|20|17,24,50
    Aroeira Portugal|25|50
    Verdizela|30|50
    Quinta do Conde|30|50
    Santana Sesimbra|30|50
    Cotovia|30|50
    Zambujal Sesimbra|35|50
    Alfarim|30|50
    Meco=Praia do Meco|20|17,24,50
    Lagoa de Albufeira|20|17,24,50
    Azoia Sesimbra|30|50
    Cabo Espichel|20|50
    Portinho da Arrábida|20|17,24,50
    Faro Portugal|10|15,17,43,50
    Albufeira|10|15,17,24,50
    Portimão=Portimao|15|15,16,17,50
    Lagos Portugal|10|15,17,24,50
    Tavira|15|15,16,17,50
    Olhão=Olhao|20|17,50
    Loulé=Loule|20|50
    Quarteira|15|17,24,50
    Vilamoura|15|17,24,50
    Quinta do Lago|20|17,24,50
    Vale do Lobo|20|17,24,50
    Almancil|20|50
    Vale do Garrão|25|17,24,50
    São Lourenço Almancil|25|50
    Santa Bárbara de Nexe|25|50
    Estoi|20|50
    Conceição de Faro|30|50
    Bordeira Faro|30|50
    Montenegro Faro|25|50
    Praia de Faro|15|17,24,50
    Gambelas|30|
    Patacão=Patacao|30|
    Pechão=Pechao|25|50
    Quelfes|25|50
    Moncarapacho|25|50
    Fuseta=Fuzeta|20|17,24,50
    Bias do Sul|30|17,50
    Luz de Tavira|25|50
    Santa Luzia Tavira|20|17,50
    Pedras d'El Rei|20|17,24,50
    Barril Tavira|20|17,24,50
    Cabanas de Tavira|15|17,24,50
    Conceição de Tavira|25|50
    Cacela Velha|20|17,24,50
    Vila Nova de Cacela|25|50
    Manta Rota|15|17,24,50
    Altura Algarve|20|17,24,50
    Praia Verde|15|17,24,50
    Monte Gordo|10|15,17,24,50
    Vila Real de Santo António|20|16,17,50
    Castro Marim|20|50
    Azinhal|30|50
    Odeleite|25|50
    Foz de Odeleite|30|50
    Alcoutim|20|50
    Guerreiros do Rio|25|50
    Martim Longo|25|50
    Vaqueiros Alcoutim|30|50
    Giões=Gioes|35|50
    Pereiro Alcoutim|35|50
    Cachopo|25|50
    Santa Catarina da Fonte do Bispo|25|50
    São Brás de Alportel|20|50
    Alportel|30|50
    São Romão Algarve|30|50
    Corotelo|35|50
    Machados Algarve|30|50
    Campina de Cima|30|50
    Tôr=Tor Algarve|30|50
    Querença=Querenca|25|50
    Benafim|25|50
    Alte Portugal|20|50
    Salir Algarve|25|50
    Ameixial|30|50
    Cortelha|30|50
    Barranco do Velho|25|50
    Freixo Seco|35|50
    Espargal|35|50
    Boliqueime|25|50
    Paderne|25|50
    Ferreiras|25|50
    Tunes Portugal|25|50
    Algoz|25|50
    Alcantarilha|25|50
    Pêra=Pera Algarve|25|50
    Armação de Pêra|15|17,24,50
    Porches Portugal|20|50
    Senhora da Rocha|20|17,24,50
    Alporchinhos|25|17,24,50
    Benagil|15|17,24,50
    Carvoeiro Algarve|15|17,24,50
    Ferragudo|20|17,24,50
    Parchal|25|50
    Mexilhoeira da Carregação|30|50
    Estômbar=Estombar|25|50
    Lagoa Algarve|20|50
    Sesmarias Algarve|25|50
    Praia do Pintadinho|25|17,24,50
    Praia dos Caneiros|25|17,24,50
    Praia Grande Ferragudo|20|17,24,50
    Praia da Rocha|10|17,24,50
    Praia do Vau|15|17,24,50
    Praia dos Três Castelos|20|17,24,50
    Praia do Alemão|20|17,24,50
    Alvor|15|17,24,50
    Torralta Alvor|20|17,24,50
    Montes de Alvor|25|50
    Mexilhoeira Grande|25|50
    Figueira Portimão|30|50
    Senhora do Verde|30|50
    Alcalar|25|50
    Odiáxere=Odiaxere|25|50
    Meia Praia|15|17,24,50
    Praia da Batata|20|17,24,50
    Praia Dona Ana|15|17,24,50
    Praia do Camilo|15|17,24,50
    Porto de Mós Lagos|15|17,24,50
    Praia da Luz|15|17,24,50
    Espiche|25|50
    Almádena=Almadena|25|50
    Burgau|15|17,24,50
    Salema|15|17,24,50
    Budens|25|50
    Figueira Vila do Bispo|25|50
    Raposeira|25|50
    Vila do Bispo|20|50
    Sagres|10|17,24,50
    Martinhal|15|17,24,50
    Praia do Beliche|20|17,24,50
    Praia do Tonel|20|17,24,50
    Praia da Mareta|20|17,24,50
    Praia do Zavial|25|17,24,50
    Praia da Ingrina|25|17,24,50
    Praia da Cordoama|20|17,24,50
    Praia do Castelejo|20|17,24,50
    Praia da Barriga|25|17,24,50
    Carrapateira|15|17,24,50
    Praia do Amado|15|17,24,50
    Praia da Bordeira|15|17,24,50
    Bordeira Aljezur|25|50
    Vilarinha|30|50
    Pedralva|25|50
    Aljezur|15|50
    Arrifana Aljezur|15|17,24,50
    Monte Clérigo=Monte Clerigo|20|17,24,50
    Amoreira Aljezur|20|17,24,50
    Vale da Telha|20|50
    Espartal|25|50
    Rogil|25|50
    Vale dos Homens|25|17,24,50
    Praia da Carriagem|25|17,24,50
    Praia do Canal|25|17,24,50
    Marmelete|25|50
    Monchique|15|50
    Caldas de Monchique|20|50
    Alferce|25|50
    Fóia=Foia|20|50
    Silves Portugal|15|15,16,50
    São Bartolomeu de Messines|25|50
    São Marcos da Serra|25|50
    Amorosa Silves|30|50
    Vale Fuzeiros|25|50
    Enxerim|30|50
    Monte Boi|30|50
    Fontes da Matosa|30|50
    Poço Barreto|30|50
    Alcaria Silves|30|50
    Guia Algarve|20|50
    Galé=Gale Algarve|15|17,24,50
    Salgados Algarve|15|17,24,50
    São Rafael Algarve|15|17,24,50
    Arrifes|20|17,24,50
    Castelo Albufeira|20|17,24,50
    Coelha Algarve|20|17,24,50
    Evaristo|20|17,24,50
    Praia dos Pescadores|15|17,24,50
    Praia do Peneco|20|17,24,50
    Praia da Oura|15|17,24,50
    Santa Eulália Algarve|15|17,24,50
    Olhos de Água|15|17,24,50
    Praia da Falésia|10|17,24,50
    Açoteias=Acoteias|20|50
    Balaia|20|17,50
    Praia Maria Luísa|20|17,24,50
    Fonte de Boliqueime|30|50
  `, [], 55);

  /* ==========================================================
     176. PORTUGAL - MADEIRA
  ========================================================== */

  registreerObjecten("eiland", `
    Madeira|10|21,22,23,24,43,50
    Porto Santo|30|21,22,23,24,43,50
    Deserta Grande|70|21,50
    Bugio Madeira|75|21
    Ilhéu Chão=Ilheu Chao|75|21
    Selvagem Grande|80|21
    Selvagem Pequena|85|21
    Ilhéu de Fora Madeira|90|21
    Ilhéu de Cima Porto Santo|80|21
    Ilhéu de Baixo Porto Santo|80|21
    Ilhéu de Ferro|85|21
    Ilhéu da Fonte da Areia|85|21
    Ilhéu das Cenouras|85|21
  `, [], 55, {
    land: "Portugal",
    continent: "AF"
  });

  registreerObjecten("eilandengroep", `
    Madeira-archipel=Madeira eilanden|30|25,43,50
    Ilhas Desertas=Desertas-eilanden|65|25,50
    Ilhas Selvagens=Selvagens-eilanden|75|25,50
  `, [], 55, {
    land: "Portugal",
    continent: "AF"
  });

  registreerSteden("Portugal","AF", `
    Funchal|10|15,17,43,50
    Monte Madeira|20|50
    São Gonçalo Madeira|25|50
    Santa Maria Maior Funchal|25|50
    São Martinho Madeira|25|17,50
    Santo António Funchal|25|50
    São Roque Funchal|30|50
    Imaculado Coração de Maria|30|50
    Santa Luzia Funchal|30|50
    Sé Funchal|25|50
    São Pedro Funchal|30|50
    Câmara de Lobos=Camara de Lobos|15|17,50
    Estreito de Câmara de Lobos|25|50
    Quinta Grande|25|50
    Jardim da Serra|25|50
    Curral das Freiras|15|50
    Ribeira Brava|15|17,24,50
    Campanário=Campanario|25|50
    Serra de Água|25|50
    Tabua Madeira|25|50
    Ponta do Sol|15|17,24,50
    Madalena do Mar|20|17,24,50
    Canhas|25|50
    Lugar de Baixo|25|17,24,50
    Calheta Madeira|15|17,24,50
    Arco da Calheta|20|50
    Estreito da Calheta|25|50
    Prazeres Madeira|20|50
    Jardim do Mar|15|17,50
    Paul do Mar|15|17,24,50
    Fajã da Ovelha|25|50
    Ponta do Pargo|20|50
    Lombada dos Marinheiros|30|50
    Maloeira|30|50
    Porto Moniz|10|17,50
    Seixal Madeira|15|17,24,50
    Ribeira da Janela|20|17,50
    Achadas da Cruz|20|50
    Santa Porto Moniz|25|50
    São Vicente Madeira|15|17,50
    Ponta Delgada Madeira|20|17,50
    Boaventura|25|50
    Rosário Madeira|25|50
    Lameiros|30|50
    Santana Madeira|10|15,50
    São Jorge Madeira|20|17,50
    Ilha Madeira plaats|30|50
    Arco de São Jorge|20|17,50
    Faial Madeira|20|17,50
    São Roque do Faial|25|50
    Porto da Cruz|15|17,24,50
    Machico|15|17,24,50
    Caniçal=Canical|20|17,24,50
    Água de Pena|25|50
    Santo António da Serra|20|50
    Santa Cruz Madeira|15|17,24,50
    Gaula|25|50
    Caniço=Canico|15|17,24,50
    Caniço de Baixo|15|17,24,50
    Garajau|15|17,24,50
    Camacha|20|50
    Rochão Madeira|25|50
    Assomada Madeira|25|50
    Reis Magos|20|17,24,50
    Vila Baleira|20|17,24,50
    Campo de Baixo|25|17,24,50
    Campo de Cima|25|50
    Ponta da Calheta|20|17,24,50
    Cabeço da Ponta|20|17,24,50
    Camacha Porto Santo|25|50
    Serra de Fora|30|50
    Serra de Dentro|30|50
    Lombas Porto Santo|30|50
  `, [], 55);

  /* ==========================================================
     177. PORTUGAL - AZOREN
  ========================================================== */

  registreerObjecten("eiland", `
    São Miguel=Sao Miguel|20|21,22,23,24,43,50
    Santa Maria Azoren=Santa Maria|35|21,22,23,24,43,50
    Terceira|30|21,22,23,24,43,50
    Graciosa Azoren=Graciosa|45|21,22,23,43,50
    São Jorge=Sao Jorge|40|21,22,23,43,50
    Pico Azoren=Ilha do Pico=Pico|30|21,22,23,43,50
    Faial Azoren=Faial|35|21,22,23,24,43,50
    Flores Azoren=Flores|40|21,22,23,43,50
    Corvo|60|21,22,23,43,50
    Ilhéu de Vila Franca|65|21,24,50
    Ilhéus das Formigas=Formigas-eilanden|85|21
    Ilhéu de Monchique|85|21
    Ilhéus das Cabras|80|21
    Ilhéu da Praia Graciosa|80|21
  `, [], 55, {
    land: "Portugal",
    continent: "EU"
  });

  registreerObjecten("eilandengroep", `
    Azoren=Açores=Acores=Azores|10|25,43,50
    Oostelijke Azoren|65|25,50
    Centrale Azoren|65|25,50
    Westelijke Azoren|65|25,50
  `, [], 55, {
    land: "Portugal",
    continent: "EU"
  });

  registreerSteden("Portugal","EU", `
    Ponta Delgada|15|15,17,43,50
    São Roque São Miguel|25|17,24,50
    Livramento São Miguel|25|17,24,50
    Lagoa São Miguel|20|17,50
    Água de Pau|25|50
    Caloura|20|17,50
    Ribeira Chã|30|17,50
    Água de Alto|25|17,24,50
    Vila Franca do Campo|20|17,24,50
    Ponta Garça|25|17,50
    Ribeira das Tainhas|30|17,50
    Furnas|15|50
    Ribeira Quente|20|17,24,50
    Povoação=Povoacao|20|17,24,50
    Faial da Terra|25|17,50
    Água Retorta|30|50
    Nordeste São Miguel|20|17,50
    Lomba da Fazenda|25|50
    São Pedro de Nordestinho|30|50
    Santo António de Nordestinho|30|50
    Algarvia|30|50
    Santana São Miguel|30|50
    Achada São Miguel|30|50
    Achadinha|25|50
    Salga São Miguel|30|50
    Maia São Miguel|25|17,50
    Lomba da Maia|30|50
    Porto Formoso|20|17,24,50
    Ribeirinha São Miguel|25|50
    Ribeira Grande|15|17,24,50
    Rabo de Peixe|20|17,50
    Calhetas|25|17,50
    Pico da Pedra|25|50
    Fenais da Luz|25|17,50
    São Vicente Ferreira|25|17,50
    Capelas|20|17,50
    Santo António São Miguel|25|17,50
    Bretanha|25|50
    Ajuda da Bretanha|30|50
    Pilar da Bretanha|30|50
    Remédios São Miguel|30|50
    Mosteiros São Miguel|20|17,24,50
    Sete Cidades|15|50
    Ginetes|20|50
    Candelária São Miguel|25|50
    Feteiras|25|17,50
    Relva São Miguel|25|17,50
    Arrifes|25|50
    Covoada|25|50
    Fajã de Baixo|25|50
    Fajã de Cima|25|50
    São Sebastião Ponta Delgada|25|50
    Vila do Porto|25|17,50
    Almagreira Santa Maria|30|50
    Santo Espírito= Santo Espirito|30|50
    São Pedro Santa Maria|30|50
    Santa Bárbara Santa Maria|30|50
    São Lourenço Santa Maria|25|17,24,50
    Praia Formosa Santa Maria|20|17,24,50
    Maia Santa Maria|30|17,50
    Anjos Santa Maria|25|17,50
    Angra do Heroísmo=Angra do Heroismo|15|15,17,43,50
    Praia da Vitória=Praia da Vitoria|20|17,24,50
    São Mateus da Calheta|25|17,50
    São Bartolomeu de Regatos|25|50
    Cinco Ribeiras|25|17,50
    Santa Bárbara Terceira|25|50
    Doze Ribeiras|25|50
    Serreta|25|50
    Raminho|25|17,50
    Altares|25|50
    Biscoitos|20|17,50
    Quatro Ribeiras|25|17,50
    Agualva Terceira|25|50
    Vila Nova Terceira|25|17,50
    Lajes Terceira|25|50
    São Brás Terceira|25|50
    Fontinhas|25|50
    Santa Cruz Terceira|25|17,50
    Cabo da Praia|25|17,50
    Porto Martins|20|17,50
    São Sebastião Terceira|25|50
    Porto Judeu|25|17,50
    Feteira Terceira|25|17,50
    Ribeirinha Terceira|25|50
    São Bento Terceira|25|50
    Terra Chã|25|50
    Posto Santo|30|50
    São Pedro Angra|25|50
    Santa Luzia Angra|25|50
    Conceição Angra|25|50
    Santa Cruz da Graciosa|25|17,50
    Guadalupe Graciosa|30|50
    Luz Graciosa|30|17,50
    Praia Graciosa|25|17,24,50
    Carapacho|25|17,50
    Beira São Jorge|30|50
    Velas|20|17,50
    Rosais|25|17,50
    Santo Amaro São Jorge|25|50
    Urzelina|25|17,50
    Manadas|25|17,50
    Norte Grande|25|50
    Norte Pequeno|25|50
    Calheta São Jorge|25|17,50
    Ribeira Seca São Jorge|25|50
    Santo Antão São Jorge|30|50
    Topo São Jorge|25|17,50
    Fajã dos Cubres|20|50
    Fajã da Caldeira de Santo Cristo|20|50
    Fajã do Ouvidor|25|17,50
    Fajã das Almas|25|17,50
    Fajã de São João|25|17,50
    Fajã dos Vimes|25|17,50
    Fajã dos Bodes|30|17,50
    Fajã da Ribeira da Areia|30|17,50
    Madalena Pico|20|17,50
    Candelária Pico|25|50
    São Mateus Pico|25|17,50
    São Caetano Pico|25|17,50
    Bandeiras Pico|25|50
    Criação Velha|25|50
    Santa Luzia Pico|25|17,50
    São Roque do Pico|20|17,50
    Santo António Pico|25|17,50
    Prainha Pico|25|17,24,50
    Santo Amaro Pico|25|17,50
    Ribeirinha Pico|25|50
    Piedade Pico|25|50
    Calheta de Nesquim|25|17,50
    Ribeiras Pico|25|17,50
    Lajes do Pico|20|17,50
    São João Pico|25|17,50
    Silveira Pico|25|17,50
    Horta Azoren=Horta|15|17,43,50
    Feteira Faial|25|17,50
    Castelo Branco Faial|25|17,50
    Capelo|25|50
    Varadouro|20|17,50
    Praia do Norte|25|17,24,50
    Cedros Faial|25|17,50
    Salão Faial|25|17,50
    Ribeirinha Faial|25|50
    Pedro Miguel|25|50
    Praia do Almoxarife|20|17,24,50
    Flamengos|25|50
    Conceição Horta|25|50
    Angústias=Angustias|25|17,50
    Porto Pim|20|17,24,50
    Santa Cruz das Flores|20|17,50
    Ponta Delgada Flores|25|17,50
    Cedros Flores|30|50
    Caveira|30|50
    Lajes das Flores|20|17,50
    Lomba Flores|25|50
    Fazenda das Lajes|25|50
    Lajedo|25|50
    Mosteiro Flores|25|50
    Fajã Grande|20|17,50
    Fajãzinha=Fajazinha|25|50
    Ponta da Fajã|30|17,50
    Vila do Corvo|35|17,50
  `, [], 55);

  /* ==========================================================
     178. PORTUGAL - NATUURGEBIEDEN EN NATUURWONDEREN
  ========================================================== */

  registreerObjecten("natuurgebied", `
    Nationaal Park Peneda-Gerês=Peneda Geres|15|43,50
    Serra da Peneda|30|50
    Serra do Gerês|25|50
    Serra Amarela|35|50
    Serra do Soajo|35|50
    Mata da Albergaria|35|50
    Mata do Ramiscal|45|50
    Cascata do Arado|30|44,50
    Cascata de Tahiti=Cascata Fecha de Barjas|30|44,50
    Cascata de Leonte|35|50
    Cascata da Portela do Homem|30|50
    Poço Azul Gerês|35|50
    Lagoas de Travanca|40|42,50
    Lagoas do Soajo|35|42,50
    Mata do Cabril|45|50
    Serra do Larouco|35|50
    Serra do Barroso|35|50
    Serra da Cabreira|35|50
    Serra do Alvão|30|50
    Parque Natural do Alvão|30|50
    Fisgas de Ermelo|25|44,50
    Serra do Marão|30|50
    Serra da Aboboreira|35|50
    Serra do Montemuro|30|50
    Serra da Freita|25|50
    Serra da Arada|35|50
    Serra de São Macário|35|50
    Frecha da Mizarela|30|44,50
    Pedras Parideiras|30|44,50
    Arouca Geopark|25|50
    Vale do Paiva|30|50
    Passadiços do Paiva|25|50
    Parque Natural de Montesinho|25|50
    Serra de Montesinho|30|50
    Serra da Coroa|35|50
    Parque Natural do Douro Internacional|25|42,50
    Arribas do Douro|25|44,50
    Vale do Sabor|30|50
    Lagos do Sabor|35|42,50
    Paisagem Protegida da Albufeira do Azibo|35|42,50
    Serra de Bornes|35|50
    Vale do Tua|25|50
    Parque Natural Regional do Vale do Tua|30|50
    Serra de Santa Comba|40|50
    Vale do Côa=Coavallei|25|50
    Alto Douro=Dourovallei|15|43,50
    Reserva Natural da Faia Brava|35|50
    Serra da Malcata|30|50
    Reserva Natural da Serra da Malcata|35|50
    Serra da Estrela|15|43,50
    Parque Natural da Serra da Estrela|20|50
    Vale Glaciar do Zêzere|25|44,50
    Covão d'Ametade|25|50
    Covão dos Conchos|25|50
    Lagoa Comprida|30|42,50
    Lagoa Escura|35|42,50
    Lagoa Redonda Estrela|35|42,50
    Lagoa do Covão das Quelhas|40|42,50
    Poço do Inferno|25|50
    Covão da Ponte|35|50
    Vale do Rossim|30|50
    Serra do Açor|25|50
    Mata da Margaraça|30|50
    Fraga da Pena|25|44,50
    Serra da Lousã|25|50
    Serra do Caramulo|25|50
    Serra da Boa Viagem|30|50
    Cabo Mondego|25|50
    Dunas de Mira|30|33,50
    Dunas de São Jacinto|25|33,50
    Reserva Natural das Dunas de São Jacinto|30|50
    Ria de Aveiro|20|42,50
    Pateira de Fermentelos|30|42,50
    Mata Nacional do Buçaco=Bosque do Bussaco|25|50
    Paul de Arzila|35|42,50
    Paul do Taipal|40|42,50
    Paul da Madriz|40|42,50
    Serra de Sicó|30|50
    Buracas do Casmilo|30|44,50
    Serra de Aire|25|50
    Serra dos Candeeiros|25|50
    Parque Natural das Serras de Aire e Candeeiros|25|50
    Grutas de Mira de Aire|20|44,50
    Grutas de Santo António|25|50
    Grutas de Alvados|25|50
    Algar do Pena|30|50
    Fórnea=Fornea|30|44,50
    Polje de Minde|35|50
    Nascente do Almonda|35|50
    Olhos de Água do Alviela|30|50
    Mata Nacional de Leiria|25|50
    Pinhal de Leiria|25|50
    Serra de Montejunto|25|50
    Paul de Tornada|35|42,50
    Lagoa de Óbidos=Lagune van Obidos|20|42,50
    Península de Peniche|25|50
    Reserva Natural das Berlengas|25|50
    Cabo Carvoeiro|20|50
    Papôa=Papoa Peniche|25|50
    Serra de Sintra|20|50
    Parque Natural de Sintra-Cascais|20|50
    Cabo da Roca|10|43,50
    Boca do Inferno|15|44,50
    Guincho duinen=Dunas do Guincho|25|33,50
    Peninha Sintra|25|50
    Lagoa Azul Sintra|30|42,50
    Monserrate park|25|50
    Tapada de Mafra|25|50
    Estuário do Tejo=Taagestuarium|20|42,50
    Reserva Natural do Estuário do Tejo|25|42,50
    Paul do Boquilobo|30|42,50
    Serra de São Mamede|25|50
    Parque Natural da Serra de São Mamede|25|50
    Cascata de São Julião|35|50
    Pego do Inferno Arronches|35|50
    Serra de Ossa|30|50
    Albufeira do Alqueva|20|42,50
    Alquevameer|20|42,50
    Parque Natural do Vale do Guadiana|25|50
    Pulo do Lobo|20|44,50
    Mina de São Domingos landschap|25|50
    Castro Verde biosfeerreservaat|30|50
    Serra de Portel|35|50
    Serra de Grândola|30|50
    Serra do Cercal|35|50
    Serra de Monchique|20|50
    Serra do Caldeirão|25|50
    Serra de Espinhaço de Cão|30|50
    Parque Natural da Arrábida|15|50
    Serra da Arrábida|15|50
    Portinho da Arrábida natuurgebied|25|50
    Cabo Espichel|20|50
    Pedreira do Avelino|35|50
    Monumento Natural da Pedra da Mua|35|50
    Estuário do Sado|25|42,50
    Reserva Natural do Estuário do Sado|25|42,50
    Península de Tróia|20|50
    Reserva Natural das Lagoas de Santo André e da Sancha|30|42,50
    Lagoa de Santo André|25|42,50
    Lagoa da Sancha|35|42,50
    Parque Natural do Sudoeste Alentejano e Costa Vicentina|15|50
    Costa Vicentina|15|50
    Cabo Sardão|20|50
    Cabo de São Vicente=Kaap Sint-Vincent|15|43,50
    Ponta da Piedade|15|44,50
    Algar de Benagil=Benagil-grot=Grot van Benagil|10|44,50
    Algar Seco|20|44,50
    Praia da Marinha|10|24,44,50
    Percurso dos Sete Vales Suspensos|20|50
    Ria de Alvor|25|42,50
    Sapal de Castro Marim|30|42,50
    Reserva Natural do Sapal de Castro Marim e Vila Real de Santo António|35|42,50
    Parque Natural da Ria Formosa=Ria Formosa|15|42,50
    Ilha da Barreta natuurgebied|25|50
    Mata Nacional das Dunas Litorais de Vila Real de Santo António|40|50
    Fonte Benémola=Fonte Benemola|25|50
    Rocha da Pena|25|50
    Queda do Vigário|30|50
    Pego do Inferno Tavira|25|50
    Caldeirão Verde Madeira|20|44,50
    Caldeirão do Inferno Madeira|25|44,50
    Laurissilva da Madeira=Laurisilva Madeira|15|44,50
    Parque Natural da Madeira|20|50
    Floresta do Fanal=Fanalbos|15|44,50
    Paul da Serra|20|50
    Rabaçal Madeira|20|50
    25 Fontes=Levada das 25 Fontes|20|44,50
    Cascata do Risco|20|44,50
    Ponta de São Lourenço|15|44,50
    Pico do Areeiro=Pico do Arieiro|15|50
    Pico Ruivo|15|50
    Pico das Torres|25|50
    Encumeada|20|50
    Curral das Freiras vallei|20|50
    Cabo Girão=Cabo Girao|10|44,50
    Véu da Noiva Madeira|20|44,50
    Ribeira da Janela rotsen|25|44,50
    Piscinas Naturais de Porto Moniz|15|44,50
    Poças do Seixal|20|44,50
    Rocha do Navio|25|50
    Reserva Natural do Garajau|25|50
    Parque Natural Marinho do Cabo Girão|30|50
    Reserva Natural das Ilhas Desertas|30|50
    Reserva Natural das Ilhas Selvagens|35|50
    Pico do Castelo|25|50
    Pico do Facho Porto Santo|25|50
    Pico de Ana Ferreira|25|44,50
    Fonte da Areia Porto Santo|25|50
    Caldeira das Sete Cidades|15|44,50
    Lagoa das Sete Cidades|15|42,44,50
    Lagoa Verde Azoren|20|42,50
    Lagoa Azul Azoren|20|42,50
    Lagoa do Fogo|15|42,44,50
    Lagoa das Furnas|15|42,50
    Caldeiras das Furnas|15|44,50
    Poça da Dona Beija|20|50
    Caldeira Velha|20|44,50
    Parque Terra Nostra|20|50
    Pico da Vara|20|50
    Serra da Tronqueira|30|50
    Ribeira dos Caldeirões|20|50
    Salto do Cabrito|20|44,50
    Salto do Prego|20|44,50
    Salto do Cagarrão|25|50
    Ponta da Ferraria|20|44,50
    Gruta do Carvão|25|44,50
    Lagoa do Congro|25|42,50
    Lagoa de Santiago|25|42,50
    Lagoa do Canário|25|42,50
    Mata do Canário|25|50
    Boca do Inferno São Miguel|20|50
    Serra Devassa|25|50
    Pico do Carvão|25|50
    Lagoa das Empadadas|25|42,50
    Ilhéu de Vila Franca do Campo|20|44,50
    Pico Alto Santa Maria|25|50
    Barreiro da Faneca|25|33,50
    Cascata do Aveiro|25|44,50
    Poço da Pedreira Santa Maria|25|50
    Baía de São Lourenço|25|42,50
    Rocha dos Bordões|20|44,50
    Caldeira do Faial|15|44,50
    Vulcão dos Capelinhos|15|44,50
    Monte da Guia|20|50
    Morro de Castelo Branco|25|44,50
    Caldeira de Santo Cristo|20|42,44,50
    Lagoa dos Cubres|25|42,50
    Pico da Esperança|25|50
    Ponta dos Rosais|25|50
    Pico da Urze|25|50
    Montanha do Pico=Pico-berg|15|44,50
    Gruta das Torres|20|44,50
    Lajido da Criação Velha|25|50
    Lagoa do Capitão|25|42,50
    Lagoa do Caiado|25|42,50
    Lagoa do Paul|30|42,50
    Lagoa da Rosada|30|42,50
    Lagoa do Peixinho|30|42,50
    Algar do Carvão=Algar do Carvao|15|44,50
    Furnas do Enxofre|20|44,50
    Gruta do Natal|20|44,50
    Serra de Santa Bárbara|20|50
    Monte Brasil|20|50
    Caldeira de Guilherme Moniz|25|50
    Caldeira dos Cinco Picos|25|50
    Lagoa das Patas|25|42,50
    Mata da Serreta|25|50
    Furna do Enxofre Graciosa|20|44,50
    Caldeira da Graciosa|20|44,50
    Serra Branca Graciosa|25|50
    Serra das Fontes|25|50
    Caldeira do Corvo|20|44,50
    Monte Gordo Corvo|25|50
    Lagoa do Caldeirão Corvo|25|42,50
    Poço da Ribeira do Ferreiro|15|44,50
    Poço do Bacalhau|20|44,50
    Lagoa Funda Flores|25|42,50
    Lagoa Rasa Flores|25|42,50
    Lagoa Comprida Flores|25|42,50
    Lagoa Negra Flores|25|42,50
    Lagoa Branca Flores|25|42,50
    Lagoa Seca Flores|30|50
    Lagoa da Lomba Flores|25|42,50
    Morro Alto Flores|25|50
  `, [36], 55, {
    land: "Portugal"
  });

  /* ==========================================================
     179. PORTUGAL - EILANDEN, RIVIEREN EN MEREN
  ========================================================== */

  registreerObjecten("eiland", `
    Berlenga Grande=Berlenga|45|21,23,24,50
    Estelas Portugal|75|21
    Farilhões=Farilhoes|75|21
    Ilha da Culatra=Culatra|40|21,22,23,24,50
    Ilha da Armona=Armona|45|21,22,23,24,50
    Ilha de Tavira=Tavira-eiland|35|21,23,24,50
    Ilha da Barreta=Ilha Deserta|45|21,23,24,50
    Ilha de Cabanas|55|21,23,24,50
    Ilha de Faro=Faro-eiland|40|21,23,24,50
    Ilha do Pessegueiro|55|21,50
    Ilha dos Amores|70|21,50
    Ilha do Castelo Póvoa de Lanhoso|85|21
  `, [], 55, {
    land: "Portugal",
    continent: "EU"
  });

  registreerObjecten("eilandengroep", `
    Berlengas=Berlengas-eilanden|45|25,50
  `, [], 55, {
    land: "Portugal",
    continent: "EU"
  });

  registreerObjecten("rivier", `
    Taag=Tejo=Tagus|15|42,43,50
    Douro=Duero|20|42,43,50
    Guadiana|30|42,43,50
    Minho=Rio Minho=Mino|35|42,50
    Mondego|35|42,50
    Sado|40|42,50
    Lima=Limia|45|42,50
    Cávado=Cavado|45|50
    Ave rivier=Rio Ave|50|50
    Vouga|45|50
    Tâmega=Tamega|45|50
    Zêzere=Zezere|50|50
    Tua|50|50
    Sabor|55|50
    Côa=Coa|50|50
    Paiva|50|50
    Corgo|60|50
    Pinhão rivier|65|
    Torto Douro|65|
    Távora=Tavora|60|
    Varosa|60|
    Bestança=Bestanca|65|
    Cabrum|65|
    Arda Portugal|65|
    Sousa rivier=Rio Sousa|60|
    Ferreira rivier|65|
    Tinto Portugal|65|
    Febros|70|
    Uíma=Uima|70|
    Arões=Aroes rivier|70|
    Caima|60|
    Antuã=Antua|65|
    Águeda=Agueda rivier|55|
    Cértima=Certima|60|
    Boco Portugal|70|
    Alva|55|50
    Ceira|55|50
    Dueça=Dueca|65|
    Corvo Portugal rivier|65|
    Pranto|65|
    Arunca|60|
    Anços=Ancos|65|
    Ega rivier|65|
    Lis rivier=Rio Lis|55|
    Lena Portugal|60|
    Alcoa rivier|65|
    Baça=Baca rivier|70|
    Tornada rivier|70|
    Real Portugal rivier|65|
    Arnóia=Arnoia|65|
    Alcabrichel|65|
    Sizandro|60|
    Lizandro|60|50
    Trancão=Trancao|60|
    Ota rivier|70|
    Alenquer rivier|65|
    Sorraia|50|50
    Erra rivier|70|
    Raia Portugal|65|
    Sor rivier|65|
    Seda rivier|65|
    Divor|65|
    Almansor|65|
    Alviela|60|50
    Almonda|60|50
    Nabão=Nabao|55|50
    Beselga rivier|70|
    Codes rivier|65|
    Isna rivier|65|
    Ocreza|60|
    Ponsul|60|
    Aravil|65|
    Erges|65|
    Bazágueda=Bazagueda|70|
    Meimoa rivier|65|
    Alpreade|70|
    Tripeiro|70|
    Canas rivier|70|
    Nisa rivier|65|
    Sever rivier|60|
    Caia rivier|60|
    Xévora=Xevora|65|
    Degebe|60|
    Álamo=Alamo rivier|65|
    Ardila|55|
    Múrtega=Mur tega|65|
    Enxoé=Enxoe|65|
    Chança=Chanca rivier|60|
    Vascão=Vascao|65|
    Foupana|65|
    Odeleite rivier|60|
    Beliche rivier|65|
    Gilão=Gilao|55|50
    Séqua=Sequa|60|
    Almargem rivier|65|
    Asseca|65|
    Alportel rivier|60|
    Rio Seco Algarve|70|
    Quarteira rivier|60|
    Algibre|65|
    Alte rivier|65|
    Arade|45|50
    Odelouca|55|
    Boina rivier|65|
    Alvor rivier|55|50
    Farelo rivier|65|
    Torre Algarve rivier|70|
    Bensafrim|60|
    Aljezur rivier|60|50
    Seixe rivier|60|50
    Mira rivier=Rio Mira|45|42,50
    Torgal|65|
    Luzianes rivier|70|
    Campilhas|65|
    Roxo rivier|65|
    Xarrama|60|
    Alcáçovas rivier|65|
    Marateca rivier|60|
    São Martinho rivier|70|
    Odivelas rivier Alentejo|60|
  `, [26,27], 55, {
    land: "Portugal",
    continent: "EU"
  });

  registreerObjecten("meer", `
    Alquevameer=Albufeira de Alqueva|25|42,50
    Lagoa de Óbidos=Lagoa de Obidos|30|42,50
    Lagoa de Santo André|35|42,50
    Lagoa da Sancha|55|42,50
    Pateira de Fermentelos|50|42,50
    Lagoa Comprida Serra da Estrela|40|42,50
    Lagoa Escura Serra da Estrela|55|42,50
    Lagoa do Vale do Rossim|50|42,50
    Lagoa do Fogo|30|42,50
    Lagoa das Sete Cidades|25|42,50
    Lagoa das Furnas|35|42,50
    Lagoa do Congro|50|42,50
    Lagoa do Canário|55|42,50
    Lagoa de Santiago|50|42,50
    Lagoa das Empadadas|60|42,50
    Lagoa Rasa São Miguel|60|42,50
    Lagoa do Capitão|55|42,50
    Lagoa do Caiado|60|42,50
    Lagoa do Paul|65|42,50
    Lagoa da Rosada|65|42,50
    Lagoa do Peixinho|65|42,50
    Lagoa dos Cubres|50|42,50
    Lagoa de Santo Cristo|50|42,50
    Lagoa das Patas|55|42,50
    Lagoa Funda Flores|50|42,50
    Lagoa Rasa Flores|55|42,50
    Lagoa Negra Flores|55|42,50
    Lagoa Comprida Flores|55|42,50
    Lagoa Branca Flores|55|42,50
    Lagoa da Lomba|60|42,50
    Lagoa do Caldeirão Corvo|60|42,50
    Albufeira do Azibo|45|42,50
    Albufeira do Castelo de Bode|30|42,50
    Albufeira de Cabril|40|42,50
    Albufeira de Bouçã|50|42,50
    Albufeira de Santa Luzia|50|42,50
    Albufeira de Santa Clara|40|42,50
    Albufeira de Odivelas|50|42,50
    Albufeira do Roxo|55|42,50
    Albufeira de Campilhas|55|42,50
    Albufeira de Monte da Rocha|55|42,50
    Albufeira de Vale do Gaio|55|42,50
    Albufeira do Pego do Altar|50|42,50
    Albufeira de Montargil|40|42,50
    Albufeira de Maranhão|45|42,50
    Albufeira do Caia|50|42,50
    Albufeira de Odeleite|50|42,50
    Albufeira de Beliche|55|42,50
    Albufeira de Odelouca|50|42,50
    Albufeira do Arade|50|42,50
    Albufeira da Bravura|50|42,50
    Albufeira do Funcho|55|42,50
    Albufeira da Vigia|60|42,50
    Albufeira de Divor|60|42,50
    Albufeira de Póvoa e Meadas|55|42,50
    Albufeira da Apartadura|55|42,50
    Albufeira da Idanha|50|42,50
    Albufeira da Meimoa|55|42,50
    Albufeira da Marateca|60|42,50
    Albufeira do Sabugal|50|42,50
    Albufeira de Vilar|50|42,50
    Albufeira de Fagilde|55|42,50
    Albufeira da Aguieira|40|42,50
    Albufeira de Fronhas|55|42,50
    Albufeira de Vilarinho das Furnas|40|42,50
    Albufeira da Caniçada|35|42,50
    Albufeira de Salamonde|50|42,50
    Albufeira de Venda Nova|50|42,50
    Albufeira do Alto Rabagão|45|42,50
    Albufeira de Paradela|50|42,50
    Albufeira de Alto Lindoso|45|42,50
    Albufeira de Touvedo|55|42,50
    Albufeira de Miranda|50|42,50
    Albufeira de Picote|55|42,50
    Albufeira de Bemposta|55|42,50
    Albufeira do Pocinho|50|42,50
    Albufeira da Valeira|55|42,50
    Albufeira da Régua|50|42,50
    Albufeira do Carrapatelo|50|42,50
    Albufeira de Crestuma-Lever|50|42,50
    Albufeira do Baixo Sabor|50|42,50
  `, [29], 55, {
    land: "Portugal",
    continent: "EU"
  });

  /* ==========================================================
     180. PORTUGAL - CONTROLES, CORRECTIES EN RAKETTEN
  ========================================================== */

  {
    const verwijderOnzekereRecords180 = [
      "Ilha do Castelo Póvoa de Lanhoso",
      "Ronfe Portugal",
      "Encinas de Arriba Salamanca",
      "São João das Lampas Sintra",
      "Seda Alter do Chão",
      "Madeira Oleiros"
    ];

    for (const naam of verwijderOnzekereRecords180) {
      for (const record of zoekAlle(naam)) {
        if (normaal(record.naam) === normaal(naam)) {
          records.delete(record.id);
        }
      }
    }

    const portugeseAliasCorrecties180 = [
      ["Tourém","T ourem","Tourem"],
      ["Múrtega","Mur tega","Murtega"],
      ["Santo Espírito"," Santo Espirito","Santo Espirito"]
    ];

    for (const [naam,oudeAlias,nieuweAlias] of portugeseAliasCorrecties180) {
      for (const record of zoekAlle(naam)) {
        if (record.metadata.land !== "Portugal") continue;

        record.aliases.delete(oudeAlias);
        voegAliasToe(record,nieuweAlias);
      }
    }

    // De hoofdstad kan ook in het Nederlands worden ingevoerd.

    for (const record of zoekAlle("Lissabon","stad")) {
      if (record.metadata.land !== "Portugal") continue;

      voegAliasToe(record,"Lisboa");
      voegAliasToe(record,"Lisbon");
      koppel(record,13,10,true);
      koppel(record,15,10,true);
      koppel(record,16,15,true);
      koppel(record,17,20,true);
      koppel(record,18,15,true);
      koppel(record,43,10,true);
      koppel(record,50,10,true);
    }

    // Niet iedere toeristische bestemming is een stad.

    const portugesePlaatsTypen180 = [
      ["Conímbriga","archeologische vindplaats"],
      ["Penhas da Saúde","wintersportgebied"],
      ["Talasnal","dorp"],
      ["Cabo Espichel","kaap"],
      ["Fóia","berg"],
      ["Lagoa de Santo André","lagune"],
      ["Lagoa de Albufeira","lagune"],
      ["Praia do Meco","strand"],
      ["Praia da Falésia","strand"],
      ["Praia do Camilo","strand"],
      ["Praia Dona Ana","strand"],
      ["Praia da Batata","strand"],
      ["Praia da Rocha","strand"],
      ["Praia do Vau","strand"],
      ["Praia dos Três Castelos","strand"],
      ["Praia do Alemão","strand"],
      ["Praia do Pintadinho","strand"],
      ["Praia dos Caneiros","strand"],
      ["Praia Grande Ferragudo","strand"],
      ["Praia do Beliche","strand"],
      ["Praia do Tonel","strand"],
      ["Praia da Mareta","strand"],
      ["Praia do Zavial","strand"],
      ["Praia da Ingrina","strand"],
      ["Praia da Cordoama","strand"],
      ["Praia do Castelejo","strand"],
      ["Praia da Barriga","strand"],
      ["Praia do Amado","strand"],
      ["Praia da Bordeira","strand"],
      ["Praia da Carriagem","strand"],
      ["Praia do Canal","strand"],
      ["Praia dos Pescadores","strand"],
      ["Praia do Peneco","strand"],
      ["Praia da Oura","strand"],
      ["Praia Maria Luísa","strand"],
      ["Praia Formosa Santa Maria","strand"],
      ["Praia de Faro","strand"],
      ["Osso da Baleia","strand"],
      ["Praia da Adraga","strand"],
      ["Praia Grande Sintra","strand"],
      ["Praia das Maçãs","strand"],
      ["Praia do Almoxarife","strand"],
      ["Praia de Quiaios","strand"],
      ["Praia da Tocha","strand"],
      ["Praia da Água de Madeiros","strand"],
      ["Coxos","strand"],
      ["Sete Cidades","dorp"],
      ["Fajã dos Cubres","kustgebied"],
      ["Fajã da Caldeira de Santo Cristo","kustgebied"],
      ["Fajã do Ouvidor","kustgebied"],
      ["Fajã das Almas","kustgebied"],
      ["Fajã dos Vimes","dorp"]
    ];

    for (const [naam,type] of portugesePlaatsTypen180) {
      const oud = selecteerGeografischePlaats(
        naam,
        "Portugal"
      );

      if (!oud) continue;

      const nieuw = voegRecordToe(
        oud.naam,
        type,
        [...oud.aliases],
        {...oud.metadata}
      );

      for (const [vraag,punten] of oud.vragen) {
        if (![11,12,13,14,15,16,18,19,20].includes(vraag)) {
          koppel(nieuw,vraag,punten);
        }
      }

      records.delete(oud.id);
    }

    // Bezienswaardigheden die geen natuurgebied zijn.

    const geenNatuurgebied180 = [
      "Passadiços do Paiva",
      "Monserrate park",
      "Parque Terra Nostra",
      "Covão dos Conchos",
      "Percurso dos Sete Vales Suspensos"
    ];

    for (const naam of geenNatuurgebied180) {
      for (const record of zoekAlle(naam,"natuurgebied")) {
        if (record.metadata.land === "Portugal") {
          record.vragen.delete(36);
          record.raketten.delete(36);
          koppel(record,50,35);
        }
      }
    }

    // Portugese bergen.

    registreerObjecten("berg", `
      Pico Azoren=Montanha do Pico|30|43,50
      Torre Serra da Estrela=Torre Portugal|35|50
      Pico Ruivo|30|50
      Pico do Areeiro=Pico do Arieiro|35|50
      Pico das Torres|45|50
      Pico Grande Madeira|45|50
      Pico Alto Madeira|55|50
      Pico do Facho Madeira|60|50
      Pico do Castelo Porto Santo|60|50
      Pico de Ana Ferreira|65|50
      Pico do Facho Porto Santo|60|50
      Pico da Vara|50|50
      Pico da Esperança|60|50
      Pico Alto Santa Maria|65|50
      Morro Alto Flores|65|50
      Fóia=Foia|50|50
      Picota Monchique|60|50
      Pico de São Tomé|65|50
      Alto da Pedrada|65|50
      Nevosa Gerês|65|50
      Borrageiro|70|50
      Larouco berg|65|50
      Marão berg|65|50
      Alvão berg|70|50
      Montemuro berg|65|50
      São Macário berg|65|50
      Trevim|65|50
      Cântaro Magro=Cantaro Magro|60|50
      Cântaro Gordo=Cantaro Gordo|65|50
      Cântaro Raso=Cantaro Raso|70|50
    `, [31], 55, {
      land: "Portugal"
    });

    registreerObjecten("gebergte", `
      Serra da Estrela|25|43,50
      Serra do Gerês|35|50
      Serra da Peneda|45|50
      Serra Amarela|55|50
      Serra do Soajo|55|50
      Serra do Larouco|55|50
      Serra da Cabreira|55|50
      Serra do Marão|50|50
      Serra do Alvão|50|50
      Serra de Montesinho|50|50
      Serra da Coroa|60|50
      Serra de Bornes|65|50
      Serra da Malcata|55|50
      Serra do Açor|50|50
      Serra da Lousã|45|50
      Serra do Caramulo|50|50
      Serra de Sicó|60|50
      Serra de Aire|50|50
      Serra dos Candeeiros|55|50
      Serra de Montejunto|55|50
      Serra de Sintra|40|50
      Serra da Arrábida|40|50
      Serra de São Mamede|50|50
      Serra de Ossa|60|50
      Serra de Grândola|55|50
      Serra de Monchique|40|50
      Serra do Caldeirão|50|50
      Serra do Montemuro|55|50
      Serra da Freita|50|50
      Serra da Arada|60|50
      Serra do Barroso|60|50
      Serra de Santa Bárbara|60|50
      Serra Devassa|65|50
      Serra da Tronqueira|65|50
      Serra do Cercal|65|50
    `, [32], 55, {
      land: "Portugal"
    });

    registreerObjecten("vulkaan", `
      Pico Azoren=Vulkaan Pico|35|43,50
      Capelinhos=Vulcao dos Capelinhos|50|44,50
      Sete Cidades vulkaan|45|50
      Fogo vulkaan=Vulcao do Fogo|50|50
      Furnas vulkaan|45|50
      Santa Bárbara vulkaan|60|50
      Guilherme Moniz vulkaan|65|50
      Cinco Picos vulkaan|65|50
      Caldeira do Faial vulkaan|60|50
      Caldeira do Corvo vulkaan|65|50
      Graciosa vulkaan|65|50
      Dom João de Castro Bank|80|
      Serreta onderzeese vulkaan|80|
      Pico Alto Terceira|65|50
      Manadas vulkaan|75|
      Topo vulkaan São Jorge|75|
    `, [35], 55, {
      land: "Portugal",
      continent: "EU"
    });

    // Skigebieden van Portugal.

    registreerObjecten("skigebied", `
      Serra da Estrela skigebied=Estancia de Ski da Serra da Estrela|40|50
      Vodafone Ski Resort|55|50
      Torre Serra da Estrela|50|50
    `, [48], 55, {
      land: "Portugal",
      continent: "EU"
    });

    // Bekende plaatsen op een wereldkaart.

    for (const naam of lijst(`
      Porto;
      Braga;
      Coimbra;
      Aveiro;
      Viseu;
      Guarda;
      Castelo Branco;
      Leiria;
      Santarém Portugal;
      Tomar;
      Évora;
      Beja;
      Portalegre;
      Faro Portugal;
      Setúbal;
      Almada;
      Funchal;
      Ponta Delgada;
      Angra do Heroísmo;
      Horta Azoren;
      Lagos Portugal;
      Albufeira;
      Portimão;
      Tavira;
      Nazaré;
      Cascais;
      Sintra;
      Óbidos;
      Fátima;
      Guimarães;
      Bragança
    `)) {
      const record = selecteerGeografischePlaats(
        naam,
        "Portugal"
      );

      if (record) {
        koppel(record,43,45);
      }
    }

    // Landafhankelijke aliassen voor gangbare plaatsnamen.

    const portugesePlaatsAliases180 = [
      ["Lagos Portugal","Lagos"],
      ["Faro Portugal","Faro"],
      ["Santarém Portugal","Santarém"],
      ["Silves Portugal","Silves"],
      ["Maia Portugal","Maia"],
      ["Gondomar Portugal","Gondomar"],
      ["Almada","Almada"],
      ["Lagoa Algarve","Lagoa"],
      ["Vila Nova de Famalicão","Famalicão"],
      ["Peso da Régua","Régua"],
      ["Viana do Castelo","Viana"],
      ["Vila Real de Santo António","VRSA"],
      ["São Brás de Alportel","Sao Bras de Alportel"],
      ["Armação de Pêra","Armacao de Pera"],
      ["Carvoeiro Algarve","Carvoeiro"],
      ["Santa Cruz Madeira","Santa Cruz"],
      ["Santana Madeira","Santana"],
      ["Calheta Madeira","Calheta"],
      ["Seixal Madeira","Seixal"],
      ["Horta Azoren","Horta"],
      ["Nordeste São Miguel","Nordeste"],
      ["Santa Cruz da Graciosa","Santa Cruz Graciosa"]
    ];

    for (const [naam,alias] of portugesePlaatsAliases180) {
      const record = selecteerGeografischePlaats(
        naam,
        "Portugal"
      );

      if (record) {
        voegAliasToe(record,alias);
      }
    }

    // Algemene eilandscores op spontane bekendheid.

    for (const [naam,punten] of [
      ["Madeira",10],
      ["Porto Santo",35],
      ["São Miguel",35],
      ["Terceira",45],
      ["Pico Azoren",45],
      ["Faial Azoren",55],
      ["Flores Azoren",55],
      ["São Jorge",60],
      ["Santa Maria Azoren",60],
      ["Graciosa Azoren",70],
      ["Corvo",80],
      ["Deserta Grande",85],
      ["Selvagem Grande",90],
      ["Selvagem Pequena",95],
      ["Berlenga Grande",80]
    ]) {
      const kandidaten = zoekAlle(naam,"eiland")
        .filter(record =>
          record.metadata.land === "Portugal" &&
          record.vragen.has(21)
        );

      if (kandidaten.length === 1) {
        koppel(kandidaten[0],21,punten,true);
      }
    }

    // De Azoren zijn een eilandengroep, geen individueel eiland.

    verwachtGeldig(25, `
      Azoren;
      Azores;
      Açores;
      Madeira-archipel;
      Ilhas Desertas;
      Ilhas Selvagens;
      Berlengas
    `);

    verwachtOngeldig(21, `
      Azoren;
      Azores;
      Berlengas;
      Madeira-archipel
    `);

    verwachtGeldig(21, `
      Madeira;
      Porto Santo;
      São Miguel;
      Terceira;
      Pico Azoren;
      Faial Azoren;
      Flores Azoren;
      Corvo;
      São Jorge;
      Santa Maria Azoren;
      Graciosa Azoren;
      Berlenga Grande;
      Deserta Grande;
      Selvagem Grande
    `);

    verwachtGeldig(22, `
      Madeira;
      Porto Santo;
      São Miguel;
      Terceira;
      Pico Azoren;
      Faial Azoren;
      Flores Azoren;
      Corvo;
      São Jorge;
      Santa Maria Azoren;
      Graciosa Azoren;
      Ilha da Culatra;
      Ilha da Armona
    `);

    verwachtOngeldig(22, `
      Selvagem Grande;
      Selvagem Pequena;
      Deserta Grande;
      Ilhéu Chão;
      Ilhéu de Monchique
    `);

    verwachtGeldig(17, `
      Lissabon;
      Lisboa;
      Porto;
      Cascais;
      Estoril;
      Carcavelos;
      Ericeira;
      Peniche;
      Nazaré;
      Figueira da Foz;
      Esposende;
      Matosinhos;
      Vila do Conde;
      Espinho;
      Setúbal;
      Sesimbra;
      Costa da Caparica;
      Sines;
      Porto Covo;
      Vila Nova de Milfontes;
      Zambujeira do Mar;
      Faro;
      Albufeira;
      Portimão;
      Lagos;
      Tavira;
      Olhão;
      Quarteira;
      Vilamoura;
      Armação de Pêra;
      Carvoeiro;
      Alvor;
      Sagres;
      Monte Gordo;
      Funchal;
      Porto Moniz;
      Câmara de Lobos;
      Machico;
      Ponta Delgada;
      Angra do Heroísmo;
      Praia da Vitória;
      Horta
    `);

    // Porto ligt aan de monding van de Douro en aan zee.

    {
      const porto = selecteerGeografischePlaats(
        "Porto",
        "Portugal"
      );

      if (porto) {
        koppel(porto,17,20);
        koppel(porto,24,25);
      }
    }

    verwachtOngeldig(17, `
      Coimbra;
      Braga;
      Guimarães;
      Viseu;
      Guarda;
      Castelo Branco;
      Évora;
      Beja;
      Portalegre;
      Elvas;
      Tomar;
      Fátima;
      Bragança
    `);

    verwachtGeldig(16, `
      Porto;
      Lissabon;
      Coimbra;
      Chaves;
      Vila Nova de Gaia;
      Barcelos;
      Vila do Conde;
      Mirandela;
      Miranda do Douro;
      Peso da Régua;
      Santarém Portugal;
      Tomar;
      Abrantes;
      Vila Franca de Xira;
      Portimão;
      Tavira;
      Silves Portugal
    `);

    verwachtGeldig(26, `
      Taag;
      Tejo;
      Tagus;
      Douro;
      Duero;
      Guadiana;
      Minho;
      Mondego;
      Sado;
      Lima;
      Cávado;
      Ave rivier;
      Vouga;
      Tâmega;
      Zêzere;
      Tua;
      Sabor;
      Côa;
      Paiva;
      Arade;
      Mira rivier
    `);

    verwachtGeldig(27, `
      Taag;
      Douro;
      Guadiana;
      Minho;
      Mondego;
      Sado;
      Lima;
      Zêzere;
      Tâmega
    `);

    verwachtGeldig(29, `
      Alquevameer;
      Lagoa do Fogo;
      Lagoa das Sete Cidades;
      Lagoa das Furnas;
      Lagoa do Congro;
      Lagoa dos Cubres;
      Lagoa Negra Flores;
      Albufeira do Castelo de Bode;
      Albufeira da Caniçada
    `);

    verwachtGeldig(31, `
      Pico Ruivo;
      Pico do Areeiro;
      Pico das Torres;
      Pico da Vara;
      Pico da Esperança;
      Fóia;
      Torre Serra da Estrela;
      Cântaro Magro
    `);

    verwachtGeldig(32, `
      Serra da Estrela;
      Serra do Gerês;
      Serra da Peneda;
      Serra do Marão;
      Serra do Alvão;
      Serra da Lousã;
      Serra de Sintra;
      Serra da Arrábida;
      Serra de Monchique;
      Serra do Caldeirão
    `);

    verwachtGeldig(35, `
      Pico Azoren;
      Capelinhos;
      Sete Cidades vulkaan;
      Fogo vulkaan;
      Furnas vulkaan;
      Santa Bárbara vulkaan;
      Caldeira do Faial vulkaan
    `);

    verwachtGeldig(36, `
      Peneda-Gerês;
      Peneda Geres;
      Serra da Estrela;
      Parque Natural de Montesinho;
      Parque Natural do Douro Internacional;
      Vale do Côa;
      Serra do Açor;
      Mata da Margaraça;
      Ria de Aveiro;
      Paul de Arzila;
      Serra de Sintra;
      Parque Natural de Sintra-Cascais;
      Parque Natural da Arrábida;
      Costa Vicentina;
      Ria Formosa;
      Ponta da Piedade;
      Laurissilva da Madeira;
      Floresta do Fanal;
      Ponta de São Lourenço;
      Paul da Serra;
      Lagoa das Sete Cidades;
      Lagoa do Fogo;
      Caldeira do Faial;
      Caldeira do Corvo
    `);

    verwachtGeldig(44, `
      Fisgas de Ermelo;
      Frecha da Mizarela;
      Pedras Parideiras;
      Arribas do Douro;
      Vale Glaciar do Zêzere;
      Fraga da Pena;
      Buracas do Casmilo;
      Grutas de Mira de Aire;
      Boca do Inferno;
      Pulo do Lobo;
      Ponta da Piedade;
      Algar de Benagil;
      Benagil-grot;
      Grot van Benagil;
      Algar Seco;
      Laurissilva da Madeira;
      Fanalbos;
      Cabo Girão;
      Ponta de São Lourenço;
      Caldeira das Sete Cidades;
      Lagoa do Fogo;
      Algar do Carvão;
      Gruta das Torres;
      Rocha dos Bordões;
      Caldeira do Corvo
    `);

    verwachtGeldig(48, `
      Serra da Estrela skigebied;
      Torre Serra da Estrela;
      Penhas da Saúde;
      Manteigas
    `);

    verwachtOngeldig(48, `
      Albufeira;
      Vilamoura;
      Monte Gordo;
      Lagos Portugal;
      Cascais;
      Nazaré;
      Funchal;
      Porto Santo
    `);

    verwachtPunten(13,"Lissabon",10);
    verwachtPunten(13,"Lisboa",10);
    verwachtPunten(15,"Lissabon",10);
    verwachtPunten(21,"Madeira",10);
    verwachtPunten(21,"Porto Santo",35);
    verwachtPunten(25,"Azoren",10);

    const portugeseRaketten180 = [
      ["Selvagem Pequena","eiland",21],
      ["Ilhéu de Monchique","eiland",21],
      ["Ilhéu das Cabras","eiland",21],
      ["Ilhéu de Ferro","eiland",21],
      ["Ilhas Selvagens","eilandengroep",25],
      ["Ilhas Desertas","eilandengroep",25],
      ["Távora","rivier",27],
      ["Bestança","rivier",27],
      ["Foupana","rivier",27],
      ["Múrtega","rivier",27],
      ["Ponsul","rivier",26],
      ["Ocreza","rivier",26],
      ["Albufeira de Touvedo","meer",29],
      ["Lagoa do Peixinho","meer",29],
      ["Lagoa da Rosada","meer",29],
      ["Cântaro Raso","berg",31],
      ["Pico de Ana Ferreira","berg",31],
      ["Serra da Tronqueira","gebergte",32],
      ["Serra de Bornes","gebergte",32],
      ["Dom João de Castro Bank","vulkaan",35],
      ["Serreta onderzeese vulkaan","vulkaan",35],
      ["Mata do Ramiscal","natuurgebied",36],
      ["Paul da Madriz","natuurgebied",36],
      ["Paul do Taipal","natuurgebied",36],
      ["Reserva Natural da Faia Brava","natuurgebied",36],
      ["Furna do Enxofre Graciosa","natuurgebied",44],
      ["Pedras Parideiras","natuurgebied",44],
      ["Buracas do Casmilo","natuurgebied",44],
      ["Poço da Ribeira do Ferreiro","natuurgebied",44]
    ];

    for (const [naam,type,vraag] of portugeseRaketten180) {
      const kandidaten = zoekAlle(naam,type)
        .filter(record =>
          record.metadata.land === "Portugal" &&
          record.vragen.has(vraag)
        );

      if (kandidaten.length !== 1) continue;

      kandidaten[0].raketten.add(vraag);

      raketTests.push({
        nummer: vraag,
        naam: kandidaten[0].naam,
        punten: 100
      });
    }

    // Natuurlijke en kunstmatige objecten onderscheiden.

    for (const naam of lijst(`
      Covão dos Conchos;
      Passadiços do Paiva;
      Albufeira do Castelo de Bode;
      Albufeira do Alqueva;
      Alquevameer
    `)) {
      for (const record of zoekAlle(naam)) {
        if (record.metadata.land !== "Portugal") continue;

        record.vragen.delete(44);
        record.raketten.delete(44);
      }
    }

    // Naamindex herstellen na verwijderingen en wijzigingen.

    naamIndex.clear();

    for (const record of records.values()) {
      indexeer(record.naam,record);

      for (const alias of record.aliases) {
        indexeer(alias,record);
      }
    }

  }

  console.log(
    "[QuizBallon V10] Internationale uitbreiding deel 3D verwerkt."
  );

  /* ==========================================================
     EINDE DEEL 3D
     ONDERDELEN 171 T/M 180

     VOLGEND ONDERDEEL: 181
     ITALIË

     HOOFDSTRUCTUUR BLIJFT OPEN.
  ========================================================== */
   /* ==========================================================
     181. ITALIË - GROTE STEDEN
  ========================================================== */

  registreerSteden("Italië","EU", `
    Rome=Roma|10|13,15,16,18,43,50
    Milaan=Milano=Milan|10|15,18,43,50
    Napels=Napoli=Naples|10|15,17,18,43,50
    Turijn=Torino=Turin|15|15,16,43,50
    Florence=Firenze|10|15,16,18,43,50
    Venetië=Venezia=Venice|10|15,17,18,42,43,50
    Bologna|15|15,43,50
    Palermo|15|15,17,43,50
    Genua=Genova=Genoa|15|15,17,43,50
    Bari|20|15,17,43,50
    Catania|20|15,17,43,50
    Verona|15|15,16,43,50
    Messina|25|17,43,50
    Padua=Padova|20|15,16,43,50
    Triëst=Trieste|20|15,17,43,50
    Brescia|25|43,50
    Parma|20|15,16,43,50
    Modena|25|15,43,50
    Reggio Emilia|30|43,50
    Reggio Calabria|25|17,43,50
    Perugia|25|15,43,50
    Ravenna|20|15,43,50
    Livorno|25|17,43,50
    Rimini|15|15,17,24,43,50
    Salerno|20|17,24,43,50
    Ferrara|25|15,43,50
    Sassari|30|43,50
    Cagliari|20|15,17,24,43,50
    Latina|35|43,50
    Monza|25|16,43,50
    Bergamo|20|15,43,50
    Pescara|25|16,17,24,43,50
    Trento|25|16,43,50
    Vicenza|25|16,43,50
    Terni|35|16,43,50
    Bolzano=Bozen|20|16,43,50
    Novara|35|43,50
    Piacenza|30|16,43,50
    Ancona|25|17,43,50
    Andria|35|43,50
    Arezzo|25|15,43,50
    Udine|30|43,50
    Cesena|35|16,50
    Lecce|20|15,43,50
    Pesaro|25|17,24,43,50
    Barletta|30|17,24,50
    Pisa|10|15,16,43,50
    Alessandria|35|16,43,50
    Lucca|20|15,43,50
    Pistoia|30|50
    Brindisi|25|17,43,50
    Treviso|25|16,43,50
    Como|15|15,43,50
    Varese|30|43,50
    Caserta|25|15,43,50
    Asti|30|16,43,50
    Cremona|25|16,43,50
    Pavia|25|16,43,50
    Massa|30|50
    Carrara|25|50
    Matera|20|15,43,50
    Siena|15|15,43,50
    Mantua=Mantova|25|16,43,50
    Savona|25|17,24,50
    La Spezia|20|17,43,50
    Imperia|30|17,24,50
    Cuneo|35|16,50
    Foggia|35|43,50
    Taranto|25|17,43,50
    Syracuse=Siracusa=Syracuse Sicilië|20|15,17,43,50
    Trapani|25|17,24,43,50
    Agrigento|25|15,43,50
    Ragusa|25|15,43,50
    Enna|35|50
    Caltanissetta|40|50
    Potenza|35|43,50
    Catanzaro|30|43,50
    Cosenza|35|16,50
    Crotone|35|17,24,50
    Vibo Valentia|40|50
    Campobasso|35|43,50
    Isernia|40|50
    L'Aquila|30|43,50
    Teramo|35|50
    Chieti|35|50
    Rieti|35|16,50
    Viterbo|30|15,50
    Frosinone|35|50
    Grosseto|30|50
    Prato|30|16,50
    Sondrio|40|50
    Lecco|25|50
    Lodi|35|16,50
    Biella|35|50
    Vercelli|35|16,50
    Verbania|30|50
    Aosta=Aoste|25|16,43,50
    Belluno|30|16,50
    Rovigo|35|50
    Gorizia|35|50
    Pordenone|35|16,50
    Oristano|35|50
    Nuoro|35|50
    Olbia|20|17,43,50
    Fermo|40|50
    Ascoli Piceno|30|16,50
    Macerata|35|50
    Urbino|25|15,50
    San Benedetto del Tronto|30|17,24,50
    Fano|25|17,24,50
    Senigallia|25|17,24,50
    Chioggia|25|17,24,50
    Busto Arsizio|40|50
    Gallarate|40|50
    Legnano|40|50
    Sesto San Giovanni|35|
    Cinisello Balsamo|40|
    Rho Italia|40|50
    Cologno Monzese|40|
    Rozzano|40|
    Corsico|45|
    Saronno|35|50
    Cantù=Cantu|35|50
    Desio|40|
    Lissone|40|
    Seregno|40|
    Seveso|40|
    Meda Italia|45|
    Cesano Maderno|40|
    Limbiate|45|
  `, [], 55);

  /* ==========================================================
     182. ITALIË - PIËMONT EN VALLE D'AOSTA
  ========================================================== */

  registreerSteden("Italië","EU", `
    Alba Piemonte|25|50
    Bra Piemonte|35|50
    Barolo|25|50
    Barbaresco|30|50
    La Morra|30|50
    Monforte d'Alba|35|50
    Serralunga d'Alba|35|50
    Castiglione Falletto|40|50
    Grinzane Cavour|35|50
    Neive|35|50
    Treiso|40|50
    Diano d'Alba|40|50
    Roddi|40|50
    Verduno|40|50
    Novello Piemonte|40|50
    Dogliani|35|50
    Murazzano|40|50
    Bossolasco|40|50
    Serralunga di Crea|40|50
    Casale Monferrato|30|16,50
    Acqui Terme|30|16,50
    Nizza Monferrato|30|50
    Canelli|30|50
    Santo Stefano Belbo|35|50
    Costigliole d'Asti|35|50
    Moncalvo|35|50
    Cocconato|35|50
    Montiglio Monferrato|40|50
    Murisengo|40|50
    Cella Monte|40|50
    Vignale Monferrato|35|50
    Rosignano Monferrato|40|50
    Camagna Monferrato|40|50
    Ovada|35|50
    Novi Ligure|35|50
    Tortona|35|50
    Serravalle Scrivia|30|50
    Gavi Piemonte|30|50
    Voltaggio|40|50
    Arquata Scrivia|40|50
    Stazzano|45|50
    Bosco Marengo|40|50
    Castellazzo Bormida|40|50
    Sezzadio|45|50
    Cassine|40|50
    Bistagno|40|50
    Roccaverano|40|50
    Cortemilia|35|50
    Ceva|35|50
    Mondovì=Mondovi|30|50
    Vicoforte|30|50
    Villanova Mondovì|40|50
    Frabosa Soprana|35|48,50
    Frabosa Sottana|35|50
    Prato Nevoso|25|48,50
    Artesina|35|48,50
    Limone Piemonte|25|48,50
    Vernante|35|50
    Robilante|40|50
    Roccavione|40|50
    Borgo San Dalmazzo|35|50
    Valdieri|35|50
    Entracque|35|50
    Sant'Anna di Valdieri|40|50
    Terme di Valdieri|35|50
    Demonte|35|50
    Vinadio|35|50
    Pietraporzio|40|50
    Sambuco Piemonte|40|50
    Argentera Piemonte|40|48,50
    Aisone|45|50
    Moiola|45|50
    Gaiola|45|50
    Roccasparvera|45|50
    Caraglio|35|50
    Dronero|35|50
    Roccabruna|40|50
    San Damiano Macra|40|50
    Macra|40|50
    Stroppo|40|50
    Prazzo|40|50
    Acceglio|35|50
    Elva|35|50
    Marmora|40|50
    Canosio|40|50
    Busca|35|50
    Saluzzo|25|15,50
    Manta Piemonte|35|50
    Verzuolo|35|50
    Costigliole Saluzzo|40|50
    Piasco|40|50
    Venasca|40|50
    Brossasco|40|50
    Melle Piemonte|40|50
    Frassino|40|50
    Sampeyre|35|48,50
    Casteldelfino|40|50
    Pontechianale|35|48,50
    Bellino|40|50
    Chianale|35|50
    Crissolo|35|48,50
    Oncino|40|50
    Ostana|35|50
    Paesana|35|50
    Barge|35|50
    Bagnolo Piemonte|35|50
    Pinerolo|30|50
    Cavour|35|50
    Bricherasio|40|50
    Torre Pellice|35|50
    Luserna San Giovanni|35|50
    Villar Pellice|40|50
    Bobbio Pellice|40|50
    Angrogna|40|50
    Prali|30|48,50
    Perrero|40|50
    Pomaretto|40|50
    Perosa Argentina|35|50
    Roure Italia|40|50
    Fenestrelle|30|50
    Usseaux|35|50
    Pragelato|25|48,50
    Sestriere|20|48,50
    Cesana Torinese|30|48,50
    Claviere|30|48,50
    Sauze d'Oulx|25|48,50
    Oulx|30|50
    Bardonecchia|20|48,50
    Salbertrand|40|50
    Exilles|35|50
    Chiomonte|35|48,50
    Susa Italia|25|50
    Novalesa|35|50
    Venaus|40|50
    Bussoleno|35|50
    Chianocco|40|50
    Bruzolo|40|50
    San Giorio di Susa|40|50
    Borgone Susa|40|50
    Sant'Antonino di Susa|40|50
    Vaie|40|50
    Chiusa di San Michele|35|50
    Sant'Ambrogio di Torino|30|50
    Avigliana|25|50
    Giaveno|30|50
    Coazze|35|50
    Valgioie|40|50
    Trana|40|50
    Reano|45|50
    Rivoli|30|50
    Collegno|35|
    Grugliasco|35|
    Alpignano|40|
    Pianezza|35|
    Druento|40|50
    Venaria Reale|25|15,50
    Borgaro Torinese|40|
    Caselle Torinese|35|50
    San Maurizio Canavese|40|
    Ciriè=Cirie|35|50
    Lanzo Torinese|30|50
    Germagnano|40|50
    Viù=Viu|35|50
    Lemie|40|50
    Usseglio|35|48,50
    Ala di Stura|35|48,50
    Balme|35|50
    Ceres|35|50
    Chialamberto|40|50
    Groscavallo|40|50
    Ivrea|25|16,50
    Castellamonte|35|50
    Cuorgnè=Cuorgne|35|50
    Pont Canavese|35|50
    Locana|35|50
    Noasca|40|50
    Ceresole Reale|30|50
    Ribordone|40|50
    Ronco Canavese|40|50
    Valprato Soana|40|50
    Rivarolo Canavese|35|50
    Agliè=Aglie|30|50
    Caluso|35|50
    Candia Canavese|35|50
    Viverone|30|50
    Roppolo|35|50
    Cavaglià=Cavaglia|35|50
    Oropa|25|50
    Pollone|35|50
    Sordevolo|35|50
    Graglia|35|50
    Muzzano Piemonte|40|50
    Andorno Micca|40|50
    Sagliano Micca|40|50
    Rosazza|35|50
    Piedicavallo|35|50
    Trivero|35|50
    Bielmonte|30|48,50
    Borgosesia|35|50
    Varallo Sesia|30|50
    Quarona|40|50
    Scopa Piemonte|40|50
    Scopello Piemonte|35|48,50
    Alagna Valsesia|25|48,50
    Riva Valdobbia|35|50
    Mollia|40|50
    Campertogno|40|50
    Rimasco|40|50
    Carcoforo|35|50
    Rimella|40|50
    Fobello|40|50
    Cervatto|40|50
    Balmuccia|40|50
    Vocca|45|50
    Gattinara|30|50
    Ghemme|30|50
    Romagnano Sesia|35|50
    Borgomanero|35|50
    Gozzano|35|50
    Orta San Giulio|20|50
    Pella Piemonte|35|50
    San Maurizio d'Opaglio|35|50
    Omegna|30|50
    Pettenasco|35|50
    Miasino|35|50
    Ameno Piemonte|35|50
    Armeno|35|50
    Arona|25|50
    Dormelletto|30|50
    Meina|30|50
    Lesa Italia|30|50
    Belgirate|30|50
    Stresa|20|15,50
    Baveno|25|50
    Feriolo|30|50
    Mergozzo|25|50
    Gravellona Toce|35|50
    Casale Corte Cerro|40|50
    Ornavasso|35|50
    Premosello-Chiovenda|40|50
    Vogogna|35|50
    Piedimulera|40|50
    Pieve Vergonte|40|50
    Domodossola|25|50
    Villadossola|35|50
    Bognanco|35|50
    Montecrestese|40|50
    Crevoladossola|35|50
    Varzo|35|50
    San Domenico di Varzo|30|48,50
    Trasquera|40|50
    Baceno|30|50
    Crodo|30|50
    Premia|30|50
    Formazza|25|48,50
    Riale|35|48,50
    Macugnaga|25|48,50
    Ceppo Morelli|40|50
    Vanzone con San Carlo|40|50
    Bannio Anzino|40|50
    Calasca-Castiglione|40|50
    Santa Maria Maggiore|25|50
    Druogno|35|50
    Malesco|35|50
    Re Piemonte|30|50
    Craveggia|35|50
    Toceno|40|50
    Villette Piemonte|40|50
    Cannobio|25|50
    Cannero Riviera|25|50
    Oggebbio|35|50
    Ghiffa|30|50
    Cossogno|40|50
    San Bernardino Verbano|40|50
    Miazzina|40|50
    Courmayeur|15|48,50
    La Thuile|20|48,50
    Pré-Saint-Didier=Pre Saint Didier|30|50
    Morgex|30|50
    La Salle Italia|35|50
    Derby Valle d'Aosta|40|50
    Avise|40|50
    Arvier|35|50
    Saint-Nicolas Valle d'Aosta|35|50
    Introd|35|50
    Villeneuve Valle d'Aosta|35|50
    Saint-Pierre Valle d'Aosta|30|50
    Sarre Valle d'Aosta|30|50
    Aymavilles|30|50
    Cogne|20|48,50
    Lillaz|30|50
    Valnontey|30|50
    Gimillan|35|50
    Valsavarenche|30|50
    Rhêmes-Notre-Dame|30|48,50
    Rhêmes-Saint-Georges|35|50
    Pont Valsavarenche|40|50
    Gressan|30|50
    Pila Valle d'Aosta=Pila|25|48,50
    Jovençan=Jovencan|40|50
    Charvensod|35|50
    Pollein|40|50
    Brissogne|40|50
    Saint-Christophe Valle d'Aosta|35|50
    Quart Valle d'Aosta|35|50
    Nus Italia|35|50
    Fénis=Fenis|25|50
    Chambave|35|50
    Verrayes|35|50
    Saint-Denis Valle d'Aosta|40|50
    Torgnon|25|48,50
    Antey-Saint-André|30|50
    La Magdeleine|35|48,50
    Chamois Italia|30|48,50
    Valtournenche|20|48,50
    Breuil-Cervinia=Cervinia|10|48,50
    Châtillon Valle d'Aosta|30|50
    Saint-Vincent Valle d'Aosta|25|50
    Montjovet|35|50
    Verrès=Verres|30|50
    Issogne|25|50
    Arnad|30|50
    Bard Italia|25|50
    Hône=Hone|35|50
    Donnas|30|50
    Pont-Saint-Martin|30|50
    Perloz|40|50
    Fontainemore|35|50
    Lillianes|40|50
    Issime|35|50
    Gaby Valle d'Aosta|35|50
    Gressoney-Saint-Jean|20|48,50
    Gressoney-La-Trinité|20|48,50
    Champoluc|20|48,50
    Antagnod|25|48,50
    Brusson|25|48,50
    Challand-Saint-Anselme|35|50
    Challand-Saint-Victor|35|50
    Ayas|25|48,50
    Ollomont|35|48,50
    Valpelline|35|50
    Bionaz|35|50
    Doues|35|50
    Oyace|40|50
    Roisan|40|50
    Gignod|35|50
    Etroubles|30|50
    Saint-Oyen|35|50
    Saint-Rhémy-en-Bosses|30|48,50
  `, [], 55);

  /* ==========================================================
     183. ITALIË - LOMBARDIJE
  ========================================================== */

  registreerSteden("Italië","EU", `
    Bellagio|20|15,50
    Varenna|25|50
    Menaggio|25|50
    Tremezzo|25|50
    Tremezzina|30|50
    Lenno|25|50
    Ossuccio|30|50
    Sala Comacina|30|50
    Colonno|35|50
    Argegno|30|50
    Brienno|35|50
    Laglio|25|50
    Carate Urio|35|50
    Moltrasio|30|50
    Cernobbio|25|50
    Blevio|35|50
    Torno Como|30|50
    Faggeto Lario|35|50
    Pognana Lario|35|50
    Nesso|30|50
    Lezzeno|30|50
    Pescallo|35|50
    Oliveto Lario|35|50
    Limonta|35|50
    Onno|35|50
    Valbrona|35|50
    Abbadia Lariana|30|50
    Mandello del Lario|25|50
    Lierna|30|50
    Fiumelatte|35|50
    Perledo|30|50
    Esino Lario|35|50
    Bellano|25|50
    Dervio|30|50
    Corenno Plinio|35|50
    Dorio|35|50
    Colico|25|50
    Piona|30|50
    Piantedo|40|50
    Dubino|40|50
    Delebio|40|50
    Domaso|25|50
    Gravedona|25|50
    Dongo|30|50
    Musso Italia|35|50
    Pianello del Lario|35|50
    Cremia|35|50
    San Siro Como|30|50
    Rezzonico|35|50
    Acquaseria|35|50
    Grandola ed Uniti|35|50
    Plesio|35|50
    Porlezza|25|50
    Carlazzo|35|50
    Valsolda|30|50
    Cima Como|35|50
    Claino con Osteno|35|50
    Lanzo d'Intelvi|30|50
    San Fedele Intelvi|30|50
    Centro Valle Intelvi|35|50
    Pigra|30|50
    Schignano|35|50
    Cerano d'Intelvi|40|50
    Dizzasco|40|50
    Castiglione d'Intelvi|35|50
    Civenna|35|50
    Magreglio|30|50
    Barni|40|50
    Lasnigo|40|50
    Asso Italia|35|50
    Canzo|35|50
    Erba Italia|30|50
    Eupilio|35|50
    Pusiano|35|50
    Bosisio Parini|35|50
    Rogeno|40|50
    Merone|35|50
    Monguzzo|40|50
    Alserio|40|50
    Albavilla|35|50
    Tavernerio|35|50
    Lipomo|35|
    Brunate|25|50
    Morbegno|30|16,50
    Talamona|35|50
    Ardenno|35|50
    Civo Italia|40|50
    Mello Italia|40|50
    Traona|35|50
    Cercino|40|50
    Mantello|40|50
    Cino Italia|40|50
    Rogolo|40|50
    Andalo Valtellino|40|50
    Bema Italia|40|50
    Albaredo per San Marco|35|50
    Gerola Alta|30|48,50
    Pedesina|40|50
    Rasura|40|50
    Cosio Valtellino|35|50
    Dazio|40|50
    Val Masino|30|50
    San Martino Val Masino|35|50
    Cataeggio|40|50
    Filorera|40|50
    Bagni di Masino|35|50
    Buglio in Monte|35|50
    Berbenno di Valtellina|35|50
    Colorina|40|50
    Fusine Lombardia|40|50
    Cedrasco|40|50
    Caiolo|35|50
    Albosaggia|35|50
    Castione Andevenno|35|50
    Chiesa in Valmalenco|25|48,50
    Caspoggio|30|48,50
    Lanzada|30|50
    Torre di Santa Maria|35|50
    Spriana|40|50
    Montagna in Valtellina|35|50
    Poggiridenti|35|50
    Tresivio|35|50
    Ponte in Valtellina|30|50
    Chiuro|35|50
    Castello dell'Acqua|40|50
    Teglio|25|50
    Bianzone|35|50
    Villa di Tirano|30|50
    Tirano|20|16,50
    Sernio|40|50
    Lovero|40|50
    Tovo di Sant'Agata|40|50
    Mazzo di Valtellina|35|50
    Grosotto|35|50
    Grosio|30|50
    Sondalo|30|50
    Le Prese Sondalo|40|50
    Bormio|15|15,48,50
    Valdisotto|30|48,50
    Cepina|35|50
    Santa Caterina Valfurva|20|48,50
    San Nicolò Valfurva|35|50
    Sant'Antonio Valfurva|35|50
    Uzza|40|50
    Valdidentro|30|48,50
    Isolaccia|30|48,50
    Semogo|35|50
    Premadio|35|50
    Livigno|10|15,48,50
    Trepalle|30|48,50
    Madesimo|20|48,50
    Campodolcino|25|48,50
    Fraciscio|35|50
    Isola Madesimo|35|50
    Chiavenna|25|50
    Mese Italia|35|50
    Gordona|35|50
    Samolaco|35|50
    Novate Mezzola|30|50
    Verceia|35|50
    Piuro|30|50
    Prosto|35|50
    Borgonuovo Piuro|35|50
    Villa di Chiavenna|35|50
    Clusone|25|50
    Castione della Presolana|25|48,50
    Bratto|30|48,50
    Dorga|30|48,50
    Fino del Monte|35|50
    Rovetta|35|50
    Onore|35|50
    Songavazzo|35|50
    Cerete|35|50
    Sovere|35|50
    Lovere|25|50
    Castro Lago d'Iseo|30|50
    Riva di Solto|30|50
    Solto Collina|35|50
    Fonteno|35|50
    Parzanica|35|50
    Tavernola Bergamasca|30|50
    Predore|30|50
    Sarnico|25|50
    Paratico|30|50
    Iseo|20|50
    Sulzano|25|50
    Sale Marasino|30|50
    Marone|30|50
    Pisogne|25|50
    Costa Volpino|30|50
    Rogno|35|50
    Darfo Boario Terme|25|50
    Angolo Terme|30|50
    Piancogno|35|50
    Cividate Camuno|35|50
    Malegno|35|50
    Breno|30|50
    Bienno|25|50
    Berzo Inferiore|35|50
    Esine|35|50
    Prestine|40|50
    Niardo|40|50
    Braone|40|50
    Ceto Italia|35|50
    Capo di Ponte|25|50
    Paspardo|35|50
    Cimbergo|35|50
    Sellero|35|50
    Cedegolo|35|50
    Cevo|35|50
    Saviore dell'Adamello|35|50
    Berzo Demo|35|50
    Sonico|35|50
    Edolo|25|50
    Corteno Golgi|35|50
    Aprica|20|48,50
    Monno|35|50
    Incudine|40|50
    Vezza d'Oglio|30|50
    Vione|35|50
    Temù=Temu|25|48,50
    Ponte di Legno|15|48,50
    Passo del Tonale=Tonale|15|48,50
    Desenzano del Garda|15|15,50
    Sirmione|10|15,50
    Colombare di Sirmione|25|50
    Lugana|25|50
    Rivoltella|30|50
    Lonato del Garda|25|50
    Padenghe sul Garda|25|50
    Moniga del Garda|25|50
    Manerba del Garda|25|50
    San Felice del Benaco|25|50
    Salò=Salo|20|15,50
    Gardone Riviera|20|50
    Toscolano-Maderno|20|50
    Gargnano|25|50
    Tignale|25|50
    Tremosine sul Garda|25|50
    Pieve di Tremosine|30|50
    Campione del Garda|30|50
    Limone sul Garda|15|15,50
    Valvestino|35|50
    Magasa|35|50
    Capovalle|35|50
    Idro Italia|30|50
    Anfo|30|50
    Bagolino|30|50
    Ponte Caffaro|35|50
    Vestone|35|50
    Nozza|40|50
    Sabbio Chiese|35|50
    Barghe|40|50
    Preseglie|40|50
    Odolo|35|50
    Agnosine|35|50
    Bione|40|50
    Caino|40|50
    Nave Brescia|35|50
    Concesio|35|50
    Gardone Val Trompia|35|50
    Sarezzo|35|50
    Marcheno|35|50
    Tavernole sul Mella|35|50
    Pezzaze|35|50
    Bovegno|35|50
    Collio Lombardia|35|50
    San Colombano Val Trompia|35|48,50
    Montecampione|25|48,50
    Schilpario|30|48,50
    Vilminore di Scalve|35|50
    Azzone|40|50
    Colere|30|48,50
    Valbondione|30|50
    Lizzola|30|48,50
    Gromo|30|50
    Gandellino|35|50
    Ardesio|35|50
    Villa d'Ogna|40|50
    Oltressenda Alta|40|50
    Piario|40|50
    Ponte Nossa|35|50
    Premolo|35|50
    Parre|35|50
    Vertova|35|50
    Gazzaniga|35|50
    Fiorano al Serio|40|50
    Cene Italia|40|50
    Albino Italia|35|50
    Nembro|35|50
    Alzano Lombardo|30|50
    Ranica|40|50
    Ponteranica|35|50
    Sorisole|35|50
    San Pellegrino Terme|20|50
    San Giovanni Bianco|30|50
    Camerata Cornello|35|50
    Lenna|35|50
    Piazza Brembana|30|50
    Olmo al Brembo|35|50
    Averara|35|50
    Santa Brigida Lombardia|35|50
    Cusio|35|50
    Ornica|35|50
    Valtorta|30|48,50
    Cassiglio|35|50
    Piazzatorre|25|48,50
    Mezzoldo|35|50
    Valleve|35|50
    Foppolo|20|48,50
    Carona Lombardia|25|48,50
    Branzi|30|50
    Isola di Fondra|35|50
    Roncobello|35|50
    Oltre il Colle|30|48,50
    Zambla Alta|30|48,50
    Serina|30|50
    Cornalba|35|50
    Dossena|35|50
    Zogno|30|50
    Sedrina|35|50
    Ubiale Clanezzo|40|50
    Brembilla|35|50
    Berbenno Bergamo|35|50
    Sant'Omobono Terme|30|50
    Rota d'Imagna|30|50
    Fuipiano Valle Imagna|35|50
    Brumano|40|50
    Corna Imagna|40|50
  `, [], 55);

  /* ==========================================================
     184. ITALIË - TRENTINO EN ZUID-TIROL
  ========================================================== */

  registreerSteden("Italië","EU", `
    Merano=Meran|20|15,16,50
    Bressanone=Brixen|25|16,50
    Brunico=Bruneck|25|16,48,50
    Vipiteno=Sterzing|25|48,50
    Chiusa=Klausen|30|50
    Glorenza=Glurns|30|50
    Laives=Leifers|35|50
    Appiano=Eppan|30|50
    Caldaro=Kaltern|25|50
    Termeno=Tramin|30|50
    Ora=Auer|35|50
    Egna=Neumarkt|30|50
    Salorno=Salurn|35|50
    Montagna=Montan|35|50
    Cortaccia=Kurtatsch|35|50
    Magrè=Margreid|35|50
    Cortina sulla Strada del Vino=Kurtinig|40|50
    Nalles=Nals|35|50
    Terlano=Terlan|30|50
    Andriano=Andrian|35|50
    Vilpiano=Vilpian|35|50
    Gargazzone=Gargazon|35|50
    Lana Zuid-Tirol|25|50
    Postal=Burgstall|35|50
    Cermes=Tscherms|35|50
    Marlengo=Marling|30|50
    Lagundo=Algund|25|50
    Parcines=Partschins|25|50
    Rablà=R abland=Rabland|30|50
    Naturno=Naturns|25|50
    Plaus|35|50
    Castelbello=Kastelbell|30|50
    Laces=Latsch|30|50
    Silandro=Schlanders|25|50
    Lasa=Laas|30|50
    Oris=Eyrs|35|50
    Prato allo Stelvio=Prad am Stilfserjoch|25|50
    Stelvio=Stilfs|25|50
    Solda=Sulden|20|48,50
    Trafoi|25|48,50
    Gomagoi|35|50
    Malles Venosta=Mals|25|50
    Burgusio=Burgeis|30|50
    Tarces=Tartsch|35|50
    Sluderno=Schluderns|30|50
    Tubre=Taufers im Münstertal|35|50
    San Valentino alla Muta=St Valentin auf der Haide|25|48,50
    Resia=Reschen|25|48,50
    Curon Venosta=Graun|25|50
    Melago=Melag|35|50
    Vallelunga=Langtaufers|30|50
    Senales=Schnals|25|50
    Certosa=Karthaus|35|50
    Madonna di Senales=Unser Frau|30|50
    Vernago=Vernagt|30|50
    Maso Corto=Kurzras|25|48,50
    Tirolo=Dorf Tirol|25|50
    Scena=Schenna|25|50
    Avelengo=Hafling|25|48,50
    Verano=Vöran|30|50
    Meltina=Mölten|35|50
    San Genesio=Jenesien|30|50
    Sarentino=Sarnthein|25|50
    Riobianco=Weissenbach|35|50
    Pennes=P ens=Pens|35|50
    San Martino in Sarentino=Reinswald|30|48,50
    San Martino in Passiria=St Martin in Passeier|30|50
    San Leonardo in Passiria=St Leonhard in Passeier|25|50
    Moso in Passiria=Moos in Passeier|30|50
    Plan Passiria=Pfelders|25|48,50
    Stulles=Stuls|35|50
    Corvara in Passiria=Rabenstein|35|50
    Valtina=Walten|35|50
    Racines=Ratschings|25|48,50
    Ridanna=Ridnaun|30|50
    Mareta=Mareit|30|50
    Casateia=Gasteig|35|50
    Colle Isarco=Gossensass|25|50
    Fleres=Pflersch|30|48,50
    Brennero=Brenner|25|50
    Prati di Vizze=Wiesen|35|50
    San Giacomo di Vizze=St Jakob in Pfitsch|35|50
    Val di Vizze=Pfitsch|30|50
    Campo di Trens=Freienfeld|35|50
    Fortezza=Franzensfeste|30|50
    Rio di Pusteria=Mühlbach|25|50
    Maranza=Meransen|25|48,50
    Valles=Vals|25|48,50
    Rodengo=Rodeneck|30|50
    Naz-Sciaves=Natz-Schabs|30|50
    Varna=Vahrn|30|50
    Novacella=Neustift|25|50
    Luson=Lüsen|30|50
    Sant'Andrea Bressanone=St Andrä|30|48,50
    Eores=Afers|35|50
    Funes=Villnöss|20|50
    Santa Maddalena Funes=St Magdalena|20|50
    San Pietro Funes=St Peter Villnöss|30|50
    Tiso=Teis|35|50
    Villandro=Villanders|30|50
    Velturno=Feldthurns|30|50
    Barbiano=Barbian|30|50
    Ponte Gardena=Waidbruck|35|50
    Castelrotto=Kastelruth|20|50
    Siusi allo Sciliar=Seis am Schlern|20|48,50
    Compaccio=Compatsch|25|48,50
    Ortisei=St Ulrich=Urtijëi|15|48,50
    Santa Cristina Valgardena=St Christina|20|48,50
    Selva di Val Gardena=Wolkenstein|15|48,50
    Plan de Gralba|25|48,50
    Fiè allo Sciliar=Völs am Schlern|25|50
    Tires=Tiers|30|50
    San Cipriano Tires|35|50
    Nova Levante=Welschnofen|25|48,50
    Carezza=Karersee|20|48,50
    Nova Ponente=Deutschnofen|30|50
    Obereggen|20|48,50
    Ega=Eggen|30|50
    Monte San Pietro=Petersberg|30|50
    Aldino=Aldein|35|50
    Redagno=Radein|35|50
    Anterivo=Altrei|35|50
    Trodena=Truden|35|50
    San Lugano|35|50
    Collalbo=Klobenstein|25|50
    Soprabolzano=Oberbozen|25|50
    Longomoso=Lengmoos|35|50
    Auna di Sopra=Oberinn|35|50
    Auna di Sotto=Unterinn|35|50
    Campodazzo=Atzwang|35|50
    San Lorenzo di Sebato=St Lorenzen|30|50
    Riscone=Reischach|25|48,50
    Perca=Percha|30|48,50
    Valdaora=Olang|20|48,50
    Rasun=Rasen|30|50
    Anterselva=Antholz|25|48,50
    Monguelfo=Welsberg|25|50
    Tesido=Taisten|30|50
    Villabassa=Niederdorf|25|50
    Dobbiaco=Toblach|20|48,50
    San Candido=Innichen|20|48,50
    Versciaco=Vierschach|25|48,50
    Prato alla Drava=Winnebach|35|50
    Sesto=Sexten|20|48,50
    Moso Sesto=Moos Sexten|25|48,50
    Braies=Prags|20|50
    Ferrara di Braies=Schmieden|30|50
    San Vito Braies=St Veit Prags|35|50
    Campo Tures=Sand in Taufers|25|50
    Molini di Tures=Mühlen in Taufers|30|50
    Acereto=Ahornach|30|50
    Riva di Tures=Rein in Taufers|25|48,50
    Lutago=Luttach|25|50
    San Giovanni Valle Aurina=St Johann|25|50
    Cadipietra=Steinhaus|20|48,50
    San Giacomo Valle Aurina=St Jakob|30|50
    San Pietro Valle Aurina=St Peter|30|50
    Predoi=Prettau|30|50
    Casere=Kasern|30|50
    Selva dei Molini=Mühlwald|30|50
    Lappago=Lappach|35|50
    Terento=Terenten|25|50
    Chienes=Kiens|30|50
    Falzes=Pfalzen|25|50
    Issengo=Issing|35|50
    Vandoies=Vintl|30|50
    Fundres=Pf unders=Pf unders|35|50
    San Vigilio di Marebbe=St Vigil|20|48,50
    Pieve di Marebbe=Enneberg|30|50
    San Martino in Badia=St Martin in Thurn|25|50
    Antermoia=Untermoi|30|50
    Longiarù=Campill|30|50
    La Valle=Wengen|30|50
    Pedraces=Pedratsches|25|48,50
    San Leonardo Badia=St Leonhard Badia|25|48,50
    La Villa=Stern|20|48,50
    San Cassiano=St Kassian|20|48,50
    Corvara in Badia=Corvara|15|48,50
    Colfosco=Kolfuschg|20|48,50
    Rovereto|25|16,50
    Riva del Garda|15|15,50
    Torbole|15|50
    Nago|25|50
    Arco Trentino|20|50
    Dro|25|50
    Drena|30|50
    Pietramurata|30|50
    Sarche|30|50
    Vezzano Trentino|30|50
    Padergnone|35|50
    Calavino|35|50
    Lasino|35|50
    Cavedine|30|50
    Vigo Cavedine|35|50
    Stravino|35|50
    Tenno|25|50
    Canale di Tenno|25|50
    Pranzo|35|50
    Ville del Monte|35|50
    Molina di Ledro|25|50
    Pieve di Ledro|25|50
    Bezzecca|25|50
    Tiarno di Sopra|30|50
    Tiarno di Sotto|30|50
    Mezzolago|25|50
    Pur Ledro|30|50
    Lenzumo|35|50
    Enguiso|35|50
    Locca|35|50
    Storo|30|50
    Condino|35|50
    Cimego|35|50
    Brione Trentino|35|50
    Pieve di Bono|30|50
    Prezzo|35|50
    Daone|35|50
    Praso|35|50
    Bersone|35|50
    Bondo|35|50
    Breguzzo|30|50
    Bolbeno|35|48,50
    Tione di Trento|30|50
    Zuclo|35|50
    Saone|35|50
    Ragoli|35|50
    Preore|35|50
    Montagne Trentino|40|50
    Stenico|30|50
    Comano Terme|25|50
    Ponte Arche|25|50
    Fiavè=Fiave|30|50
    Lomaso|35|50
    Bleggio Superiore|35|50
    San Lorenzo in Banale|25|50
    Dorsino|35|50
    Molveno|15|50
    Andalo|15|48,50
    Fai della Paganella|20|48,50
    Cavedago|30|50
    Spormaggiore|25|50
    Sporminore|35|50
    Mezzolombardo|30|50
    Mezzocorona|30|50
    San Michele all'Adige|30|50
    Lavis|30|50
    Zambana|35|50
    Nave San Rocco|35|50
    Cembra|25|50
    Lisignago|35|50
    Faver|35|50
    Valda|40|50
    Grauno|40|50
    Grumes|35|50
    Segonzano|30|50
    Sover|35|50
    Lona-Lases|35|50
    Albiano|35|50
    Fornace Trentino|35|50
    Baselga di Pinè|25|50
    Bedollo|30|50
    Brusago|35|50
    Pergine Valsugana|25|50
    Levico Terme|20|50
    Caldonazzo|20|50
    Calceranica al Lago|25|50
    Tenna|30|50
    Bosentino|35|50
    Vigolo Vattaro|30|50
    Vattaro|30|50
    Centa San Nicolò|35|50
    Lavarone|20|48,50
    Luserna|30|50
    Folgaria|20|48,50
    Serrada|25|48,50
    Costa Folgaria|25|48,50
    Fondo Grande|25|48,50
    Passo Coe|30|48,50
    Nosellari|35|50
    Carbonare|35|50
    Calliano|30|50
    Besenello|30|50
    Volano|35|50
    Isera|30|50
    Nogaredo|35|50
    Villa Lagarina|30|50
    Pomarolo|35|50
    Nomi Trentino|35|50
    Mori Trentino|30|50
    Brentonico|25|48,50
    Polsa|25|48,50
    San Valentino Brentonico|25|48,50
    Avio|30|50
    Ala Trentino|25|50
    Serravalle all'Adige|35|50
    Chizzola|35|50
    Vallarsa|30|50
    Raossi|35|50
    Trambileno|35|50
    Terragnolo|35|50
  `, [], 55);

  /* ==========================================================
     185. ITALIË - VENETO EN DE DOLOMIETEN
  ========================================================== */

  registreerSteden("Italië","EU", `
    Cortina d'Ampezzo=Cortina|10|15,48,50
    Arabba|20|48,50
    Livinallongo del Col di Lana|30|50
    Pieve di Livinallongo|35|50
    Colle Santa Lucia|25|50
    Selva di Cadore|20|48,50
    Santa Fosca|25|48,50
    Pescul|25|48,50
    Alleghe|20|48,50
    Caprile|25|50
    Rocca Pietore|25|50
    Malga Ciapela|20|48,50
    Sottoguda|25|50
    Saviner di Laste|35|50
    Laste|35|50
    Digonera|40|50
    Cencenighe Agordino|30|50
    San Tomaso Agordino|30|50
    Falcade|20|48,50
    Canale d'Agordo|25|50
    Vallada Agordina|30|50
    Caviola|25|48,50
    Agordo|25|50
    Taibon Agordino|30|50
    La Valle Agordina|35|50
    Voltago Agordino|35|50
    Frassenè=Frassene|35|50
    Rivamonte Agordino|35|50
    Gosaldo|35|50
    Forno di Zoldo|25|50
    Fusine Val di Zoldo|30|50
    Mareson|25|48,50
    Pecol|25|48,50
    Dont|30|50
    Zoppè di Cadore|35|50
    Cibiana di Cadore|30|50
    Vodo di Cadore|30|50
    Borca di Cadore|25|50
    San Vito di Cadore|20|48,50
    Venas di Cadore|35|50
    Valle di Cadore|30|50
    Pieve di Cadore|25|50
    Tai di Cadore|30|50
    Calalzo di Cadore|25|50
    Domegge di Cadore|30|50
    Lozzo di Cadore|30|50
    Lorenzago di Cadore|30|50
    Vigo di Cadore|30|50
    Laggio di Cadore|35|50
    Auronzo di Cadore|15|48,50
    Misurina|15|48,50
    Santo Stefano di Cadore|25|50
    Campolongo Cadore|35|50
    San Pietro di Cadore|30|50
    Costalta|30|50
    Presenaio|35|50
    San Nicolò di Comelico|35|50
    Candide|30|50
    Casamazzagno|35|50
    Dosoledo|30|50
    Padola|20|48,50
    Sappada|20|48,50
    Longarone|25|50
    Castellavazzo|30|50
    Ospitale di Cadore|35|50
    Perarolo di Cadore|35|50
    Soverzene|35|50
    Ponte nelle Alpi|30|50
    Alpago|25|50
    Puos d'Alpago|30|50
    Farra d'Alpago|25|50
    Pieve d'Alpago|30|50
    Chies d'Alpago|35|50
    Tambre|30|50
    Spert|35|50
    Nevegal|25|48,50
    Limana|30|50
    Trichiana|30|50
    Mel Belluno|25|50
    Lentiai|30|50
    Santa Giustina|30|50
    Sedico|30|50
    Sospirolo|30|50
    San Gregorio nelle Alpi|35|50
    Cesiomaggiore|30|50
    Feltre|25|50
    Pedavena|25|50
    Fonzaso|30|50
    Arten|35|50
    Arsiè=Arsie|30|50
    Rocca d'Arsiè|30|50
    Lamon|30|50
    Sovramonte|35|50
    Sorriva|35|50
    Zorzoi|35|50
    Seren del Grappa|30|50
    Quero|30|50
    Vas Italia|35|50
    Alano di Piave|30|50
    Pederobba|30|50
    Valdobbiadene|20|50
    Santo Stefano Valdobbiadene|25|50
    San Pietro di Barbozza|30|50
    Guia Veneto|30|50
    Combai|25|50
    Miane|30|50
    Follina|25|50
    Cison di Valmarino|25|50
    Tovena|30|50
    Tarzo|30|50
    Revine Lago|25|50
    Vittorio Veneto|20|50
    Serravalle Vittorio Veneto|25|50
    Ceneda|30|50
    Conegliano|20|50
    San Pietro di Feletto|25|50
    Refrontolo|25|50
    Pieve di Soligo|25|50
    Farra di Soligo|25|50
    Col San Martino|30|50
    Sernaglia della Battaglia|30|50
    Moriago della Battaglia|35|50
    Vidor Veneto|30|50
    Crocetta del Montello|30|50
    Cornuda|30|50
    Maser|25|50
    Asolo|20|15,50
    Castelcucco|35|50
    Monfumo|35|50
    Possagno|25|50
    Cavaso del Tomba|35|50
    Pieve del Grappa|30|50
    Crespano del Grappa|30|50
    Paderno del Grappa|30|50
    Borso del Grappa|30|50
    Bassano del Grappa|20|16,50
    Marostica|20|50
    Nove Veneto|30|50
    Cartigliano|35|50
    Rosà=Rosa Veneto|30|50
    Cassola|35|50
    Romano d'Ezzelino|30|50
    Pove del Grappa|30|50
    Solagna|35|50
    San Nazario|35|50
    Valstagna|30|50
    Cismon del Grappa|35|50
    Campolongo sul Brenta|35|50
    Campese|35|50
    Asiago|20|48,50
    Gallio|25|48,50
    Foza|30|50
    Enego|25|48,50
    Rotzo|30|50
    Roana|25|48,50
    Mezzaselva|30|50
    Canove|30|50
    Cesuna|25|48,50
    Treschè Conca|30|48,50
    Lusiana|30|50
    Conco|30|50
    Rubbio|35|50
    Thiene|25|50
    Schio|25|50
    Santorso|30|50
    Piovene Rocchette|30|50
    Cogollo del Cengio|35|50
    Arsiero|30|50
    Velo d'Astico|35|50
    Posina|35|50
    Laghi Veneto|35|50
    Tonezza del Cimone|30|50
    Lastebasse|35|50
    Pedemonte|35|50
    Valdastico|35|50
    Valli del Pasubio|30|50
    Sant'Antonio del Pasubio|35|50
    Recoaro Terme|25|48,50
    Recoaro Mille|30|48,50
    Valdagno|25|50
    Cornedo Vicentino|30|50
    Brogliano|35|50
    Trissino|30|50
    Arzignano|25|50
    Chiampo|30|50
    San Pietro Mussolino|35|50
    Crespadoro|35|50
    Altissimo|35|50
    Nogarole Vicentino|35|50
    Montecchio Maggiore|25|50
    Brendola|30|50
    Lonigo|25|50
    Sarego|35|50
    Alonte|35|50
    Orgiano|35|50
    Sossano|35|50
    Barbarano Vicentino|30|50
    Mossano|35|50
    Nanto|35|50
    Castegnero|35|50
    Longare|30|50
    Montegalda|30|50
    Montegaldella|35|50
    Grisignano di Zocco|35|50
    Torri di Quartesolo|30|50
    Arcugnano|30|50
    Creazzo|30|50
    Altavilla Vicentina|30|50
    Sovizzo|30|50
    Monteviale|35|50
    Costabissara|30|50
    Caldogno|30|50
    Dueville|30|50
    Monticello Conte Otto|35|50
    Bolzano Vicentino|35|50
    Quinto Vicentino|35|50
    Sandrigo|30|50
    Bressanvido|35|50
    Pozzoleone|35|50
    Cittadella|25|50
    Castelfranco Veneto|20|50
    Resana|35|50
    Vedelago|35|50
    Riese Pio X|30|50
    Altivole|30|50
    Loria|35|50
    Fonte Veneto|35|50
    San Zenone degli Ezzelini|35|50
    Mussolente|35|50
    Peschiera del Garda|15|15,50
    Castelnuovo del Garda|20|50
    Lazise|10|15,50
    Bardolino|10|15,50
    Garda Italia|10|15,50
    Torri del Benaco|15|50
    Pai Veneto|25|50
    Brenzone sul Garda|20|50
    Castelletto di Brenzone|25|50
    Assenza|30|50
    Malcesine|10|15,50
    Cassone|25|50
    Navene|25|50
    San Zeno di Montagna|25|50
    Caprino Veronese|25|50
    Costermano sul Garda|25|50
    Affi|25|50
    Cavaion Veronese|25|50
    Rivoli Veronese|30|50
    Pastrengo|25|50
    Bussolengo|25|50
    Sona Italia|30|50
    Sommacampagna|30|50
    Valeggio sul Mincio|20|50
    Borghetto sul Mincio|20|50
    Villafranca di Verona|25|50
    Povegliano Veronese|30|50
    Negrar di Valpolicella|25|50
    San Pietro in Cariano|25|50
    Fumane|25|50
    Marano di Valpolicella|30|50
    Sant'Ambrogio di Valpolicella|25|50
    Dolcè=Dolce|30|50
    Peri Veneto|35|50
    Brentino Belluno|35|50
    Ferrara di Monte Baldo|30|50
    Spiazzi|25|50
    Erbezzo|30|50
    Bosco Chiesanuova|25|48,50
    Roverè Veronese|30|50
    Velo Veronese|30|50
    San Mauro di Saline|35|50
    Badia Calavena|30|50
    Selva di Progno|35|50
    Giazza|30|50
    Soave|20|50
    Monteforte d'Alpone|30|50
    San Bonifacio|25|50
    Colognola ai Colli|30|50
    Illasi|30|50
    Tregnago|30|50
    Cazzano di Tramigna|35|50
    Mezzane di Sotto|35|50
    Lavagno|30|50
    San Martino Buon Albergo|30|50
    Zevio|30|50
    San Giovanni Lupatoto|30|50
    Buttapietra|35|50
    Isola della Scala|30|50
    Nogara|30|50
    Sanguinetto|35|50
    Cerea|30|50
    Legnago|25|16,50
    Villa Bartolomea|30|50
    Castagnaro|35|50
  `, [], 55);

  /* ==========================================================
     186. ITALIË - ADRIATISCHE KUST
  ========================================================== */

  registreerSteden("Italië","EU", `
    Jesolo=Lido di Jesolo|15|17,24,50
    Cavallino-Treporti|20|17,24,50
    Punta Sabbioni|25|17,24,50
    Ca' Savio|25|17,24,50
    Ca' Ballarin|30|17,24,50
    Caorle|15|17,24,50
    Porto Santa Margherita|20|17,24,50
    Duna Verde|25|17,24,50
    Eraclea Mare|20|17,24,50
    Bibione|15|17,24,50
    Bibione Pineda|25|17,24,50
    Lignano Sabbiadoro|15|17,24,50
    Lignano Pineta|20|17,24,50
    Lignano Riviera|20|17,24,50
    Marano Lagunare|25|17,50
    Grado|20|17,24,50
    Grado Pineta|25|17,24,50
    Aquileia|25|50
    Monfalcone|25|17,50
    Sistiana|25|17,24,50
    Duino|25|17,50
    Aurisina|30|50
    Santa Croce Trieste|30|17,50
    Barcola|25|17,24,50
    Muggia|25|17,50
    Sottomarina|20|17,24,50
    Isola Verde|25|17,24,50
    Rosolina Mare|20|17,24,50
    Albarella|25|17,24,50
    Porto Viro|30|50
    Porto Tolle|30|50
    Boccasette|35|17,24,50
    Barricata|30|17,24,50
    Goro Italia|30|17,50
    Gorino|35|17,50
    Comacchio|20|50
    Lido di Volano|25|17,24,50
    Lido delle Nazioni|20|17,24,50
    Lido di Pomposa|20|17,24,50
    Lido degli Scacchi|25|17,24,50
    Porto Garibaldi|20|17,24,50
    Lido degli Estensi|20|17,24,50
    Lido di Spina|20|17,24,50
    Casal Borsetti|25|17,24,50
    Marina Romea|20|17,24,50
    Porto Corsini|25|17,24,50
    Marina di Ravenna|20|17,24,50
    Punta Marina Terme|20|17,24,50
    Lido Adriano|20|17,24,50
    Lido di Dante|25|17,24,50
    Lido di Classe|25|17,24,50
    Lido di Savio|25|17,24,50
    Milano Marittima|15|17,24,50
    Cervia|15|17,24,50
    Pinarella|20|17,24,50
    Tagliata|25|17,24,50
    Cesenatico|15|15,17,24,50
    Valverde Cesenatico|25|17,24,50
    Villamarina|25|17,24,50
    Gatteo a Mare|20|17,24,50
    Savignano Mare|25|17,24,50
    San Mauro Mare|25|17,24,50
    Bellaria-Igea Marina|20|17,24,50
    Torre Pedrera|25|17,24,50
    Viserbella|25|17,24,50
    Viserba|25|17,24,50
    Rivabella|25|17,24,50
    San Giuliano Mare|25|17,24,50
    Marina Centro|20|17,24,50
    Bellariva|25|17,24,50
    Marebello|25|17,24,50
    Rivazzurra|25|17,24,50
    Miramare Rimini|20|17,24,50
    Riccione|10|15,17,24,50
    Misano Adriatico|20|17,24,50
    Portoverde|25|17,24,50
    Cattolica|15|17,24,50
    Gabicce Mare|20|17,24,50
    Gabicce Monte|25|50
    Fiorenzuola di Focara|25|17,50
    Casteldimezzo|30|50
    Baia Flaminia|25|17,24,50
    Fosso Sejore|30|17,24,50
    Torrette di Fano|25|17,24,50
    Marotta|20|17,24,50
    Ponte Sasso|25|17,24,50
    Cesano Senigallia|25|17,24,50
    Marzocca|25|17,24,50
    Montemarciano|30|50
    Marina di Montemarciano|25|17,24,50
    Falconara Marittima|25|17,24,50
    Palombina|25|17,24,50
    Portonovo|20|17,24,50
    Sirolo|15|17,24,50
    Numana|15|17,24,50
    Marcelli|20|17,24,50
    Porto Recanati|20|17,24,50
    Porto Potenza Picena|25|17,24,50
    Civitanova Marche|20|17,24,50
    Porto Sant'Elpidio|20|17,24,50
    Lido di Fermo|25|17,24,50
    Porto San Giorgio|20|17,24,50
    Marina Palmense|25|17,24,50
    Pedaso|25|17,24,50
    Cupra Marittima|25|17,24,50
    Grottammare|20|17,24,50
    Porto d'Ascoli|25|17,24,50
    Martinsicuro|25|17,24,50
    Villa Rosa|25|17,24,50
    Alba Adriatica|20|17,24,50
    Tortoreto Lido|20|17,24,50
    Giulianova|20|17,24,50
    Cologna Spiaggia|25|17,24,50
    Roseto degli Abruzzi|20|17,24,50
    Scerne di Pineto|25|17,24,50
    Pineto|20|17,24,50
    Silvi Marina|20|17,24,50
    Montesilvano|20|17,24,50
    Francavilla al Mare|20|17,24,50
    Ortona|20|17,24,50
    Lido Riccio|25|17,24,50
    San Vito Chietino|25|17,24,50
    Marina di San Vito|25|17,24,50
    Fossacesia Marina|25|17,24,50
    Torino di Sangro Marina|25|17,24,50
    Casalbordino Lido|25|17,24,50
    Punta Aderci|25|17,24,50
    Vasto|20|17,24,50
    Vasto Marina|20|17,24,50
    San Salvo Marina|25|17,24,50
    Marina di Montenero|25|17,24,50
    Petacciato Marina|25|17,24,50
    Termoli|20|17,24,50
    Campomarino Lido|25|17,24,50
    Marina di Chieuti|30|17,24,50
    Lesina Marina|30|17,24,50
    Rodi Garganico|20|17,24,50
    Lido del Sole Gargano|25|17,24,50
    San Menaio|25|17,24,50
    Peschici|20|17,24,50
    Vieste|15|15,17,24,50
    Mattinata|20|17,24,50
    Manfredonia|25|17,24,50
    Siponto|25|17,24,50
    Ippocampo|30|17,24,50
    Margherita di Savoia|25|17,24,50
    Trani|20|17,24,50
    Bisceglie|25|17,24,50
    Molfetta|25|17,50
    Giovinazzo|25|17,24,50
    Santo Spirito Bari|25|17,24,50
    Palese|30|17,24,50
    Torre a Mare|25|17,24,50
    Mola di Bari|25|17,50
    Cozze Puglia|30|17,24,50
    Polignano a Mare|10|15,17,24,50
    Monopoli|15|15,17,24,50
    Capitolo Puglia|25|17,24,50
    Savelletri|20|17,24,50
    Torre Canne|20|17,24,50
    Pilone|25|17,24,50
    Rosa Marina|25|17,24,50
    Villanova Ostuni|25|17,24,50
    Costa Merlata|25|17,24,50
    Torre Santa Sabina|25|17,24,50
    Specchiolla|25|17,24,50
    Torre Guaceto|20|17,24,50
    Apani|30|17,24,50
    Torre Testa|30|17,24,50
    Lido Azzurro Brindisi|30|17,24,50
    Torre San Gennaro|25|17,24,50
    Lendinuso|25|17,24,50
    Casalabate|25|17,24,50
    Torre Rinalda|25|17,24,50
    Torre Chianca|25|17,24,50
    Frigole|25|17,24,50
    San Cataldo|20|17,24,50
    Torre Specchia Ruggeri|25|17,24,50
    San Foca|20|17,24,50
    Roca Vecchia|20|17,24,50
    Torre dell'Orso|15|17,24,50
    Sant'Andrea Salento|20|17,24,50
    Conca Specchiulla|25|17,24,50
    Frassanito|25|17,24,50
    Alimini|20|17,24,50
    Otranto|15|15,17,24,50
    Porto Badisco|20|17,24,50
    Santa Cesarea Terme|20|17,24,50
    Castro Puglia|20|17,24,50
    Marina di Marittima|25|17,24,50
    Marina di Andrano|25|17,24,50
    Tricase Porto|25|17,24,50
    Marina Serra|25|17,24,50
    Marina di Novaglie|25|17,50
    Gagliano del Capo|25|50
    Santa Maria di Leuca|15|17,24,50
    Marina di Felloniche|25|17,24,50
    San Gregorio Salento|25|17,24,50
    Torre Vado|20|17,24,50
    Pescoluse|15|17,24,50
    Torre Pali|20|17,24,50
    Lido Marini|20|17,24,50
    Torre Mozza|20|17,24,50
    Torre San Giovanni|20|17,24,50
    Capilungo|25|17,50
    Posto Rosso|25|17,50
    Torre Suda|25|17,24,50
    Marina di Mancaversa|25|17,24,50
    Punta Pizzo|20|17,24,50
    Baia Verde|15|17,24,50
    Gallipoli|10|15,17,24,50
    Rivabella Gallipoli|20|17,24,50
    Lido Conchiglie|20|17,24,50
    Santa Maria al Bagno|20|17,24,50
    Santa Caterina Nardò|20|17,24,50
    Porto Selvaggio|15|17,24,50
    Torre Inserraglio|25|17,50
    Sant'Isidoro|20|17,24,50
    Porto Cesareo|15|17,24,50
    Torre Lapillo|15|17,24,50
    Punta Prosciutto|15|17,24,50
    Torre Colimena|20|17,24,50
    San Pietro in Bevagna|20|17,24,50
    Campomarino di Maruggio|20|17,24,50
    Torre Ovo|25|17,24,50
    Marina di Lizzano|25|17,24,50
    Marina di Pulsano|25|17,24,50
    Leporano Marina|25|17,24,50
    San Vito Taranto|25|17,24,50
    Lido Azzurro Taranto|25|17,24,50
    Chiatona|25|17,24,50
    Castellaneta Marina|20|17,24,50
    Ginosa Marina|20|17,24,50
  `, [], 55);

  /* ==========================================================
     187. ITALIË - LIGURIË EN CINQUE TERRE
  ========================================================== */

  registreerSteden("Italië","EU", `
    Ventimiglia|20|17,24,50
    Latte Liguria|30|17,24,50
    Grimaldi Liguria|30|17,50
    Bordighera|20|17,24,50
    Vallecrosia|25|17,24,50
    Camporosso Mare|30|17,24,50
    Dolceacqua|20|50
    Isolabona|30|50
    Apricale|25|50
    Perinaldo|30|50
    Pigna Liguria|30|50
    Castel Vittorio|35|50
    Rocchetta Nervina|35|50
    Sanremo=San Remo|15|15,17,24,50
    Ospedaletti|20|17,24,50
    Coldirodi|30|50
    Bussana Vecchia|25|50
    Bussana Mare|25|17,24,50
    Arma di Taggia|20|17,24,50
    Taggia|25|50
    Riva Ligure|25|17,24,50
    Santo Stefano al Mare|25|17,24,50
    San Lorenzo al Mare|25|17,24,50
    Cipressa|30|50
    Costarainera|30|50
    Civezza|30|50
    Pietrabruna|35|50
    Dolcedo|25|50
    Prelà=Prela|35|50
    Vasia|35|50
    Pantasina|35|50
    Caramagna Ligure|35|50
    Porto Maurizio|25|17,24,50
    Oneglia|25|17,24,50
    Diano Marina|20|17,24,50
    Diano Castello|25|50
    Diano San Pietro|30|50
    Diano Arentino|35|50
    San Bartolomeo al Mare|20|17,24,50
    Cervo Liguria|20|17,24,50
    Andora|20|17,24,50
    Laigueglia|20|17,24,50
    Alassio|15|15,17,24,50
    Albenga|20|17,24,50
    Ceriale|20|17,24,50
    Borghetto Santo Spirito|20|17,24,50
    Loano|20|17,24,50
    Pietra Ligure|20|17,24,50
    Borgio Verezzi|25|17,24,50
    Finale Ligure|15|15,17,24,50
    Finalborgo|20|50
    Varigotti|20|17,24,50
    Noli|20|17,24,50
    Spotorno|20|17,24,50
    Bergeggi|25|17,24,50
    Vado Ligure|25|17,24,50
    Quiliano|30|50
    Albissola Marina|20|17,24,50
    Albisola Superiore|25|17,24,50
    Celle Ligure|20|17,24,50
    Varazze|20|17,24,50
    Cogoleto|25|17,24,50
    Arenzano|20|17,24,50
    Voltri|25|17,24,50
    Pra' Genova|30|17,50
    Pegli|25|17,24,50
    Sestri Ponente|30|17,50
    Cornigliano|30|17,50
    Sampierdarena|30|17,50
    Boccadasse|20|17,24,50
    Sturla|25|17,24,50
    Quarto dei Mille|25|17,24,50
    Quinto al Mare|25|17,24,50
    Nervi|20|17,24,50
    Bogliasco|20|17,24,50
    Pieve Ligure|25|17,24,50
    Sori|20|17,24,50
    Recco|20|17,24,50
    Camogli|15|15,17,24,50
    San Rocco di Camogli|25|50
    San Fruttuoso|20|17,24,50
    Portofino|10|15,17,50
    Paraggi|20|17,24,50
    Santa Margherita Ligure|15|17,24,50
    Rapallo|15|17,24,50
    Zoagli|20|17,24,50
    Chiavari|20|17,24,50
    Lavagna|20|17,24,50
    Cavi di Lavagna|25|17,24,50
    Sestri Levante|15|15,17,24,50
    Riva Trigoso|20|17,24,50
    Moneglia|20|17,24,50
    Deiva Marina|20|17,24,50
    Framura|25|17,24,50
    Bonassola|20|17,24,50
    Levanto|15|17,24,50
    Monterosso al Mare=Monterosso|10|17,24,50
    Vernazza|10|17,24,50
    Corniglia|15|17,50
    Manarola|10|17,50
    Riomaggiore|10|17,50
    Volastra|25|50
    Groppo|30|50
    Biassa|25|50
    Campiglia Liguria|25|50
    Porto Venere=Portovenere|15|17,50
    Le Grazie|25|17,50
    Fezzano|25|17,50
    Cadimare|30|17,50
    Marola Liguria|30|17,50
    Lerici|15|17,24,50
    San Terenzo|20|17,24,50
    Fiascherino|20|17,24,50
    Tellaro|20|17,50
    Ameglia|25|50
    Bocca di Magra|25|17,24,50
    Fiumaretta|25|17,24,50
    Sarzana|25|50
    Castelnuovo Magra|30|50
    Ortonovo|30|50
    Luni Italia|30|50
    Fosdinovo|25|50
    Santo Stefano di Magra|30|50
    Vezzano Ligure|30|50
    Arcola|30|50
    Pugliola|30|50
    Trebiano|35|50
    Montemarcello|25|50
    Romito Magra|35|50
  `, [], 55);

  /* ==========================================================
     188. ITALIË - NOORDELIJKE MEREN
  ========================================================== */

  registreerObjecten("meer", `
    Gardameer=Lago di Garda=Lake Garda|10|42,43,50
    Comomeer=Lago di Como=Lake Como=Lario|10|42,43,50
    Lago Maggiore=Meer van Maggiore=Verbano|15|42,43,50
    Iseomeer=Lago d'Iseo=Sebino|30|42,50
    Ortameer=Lago d'Orta=Cusio|35|42,50
    Meer van Lugano=Lago di Lugano=Ceresio|25|42,43,50
    Idromeer=Lago d'Idro=Eridio|40|42,50
    Ledromeer=Lago di Ledro|35|42,50
    Meer van Molveno=Lago di Molveno|35|42,50
    Lago di Tenno=Meer van Tenno|40|42,50
    Lago di Caldonazzo|40|42,50
    Lago di Levico|45|42,50
    Lago di Toblino|45|42,50
    Lago di Santa Massenza|50|42,50
    Lago di Cavedine|50|42,50
    Lago di Terlago|55|42,50
    Lago di Lamar|55|42,50
    Lago di Santo Colomba|60|42,50
    Lago di Serraia|55|42,50
    Lago delle Piazze|55|42,50
    Lago di Lases|60|42,50
    Lago di Stramentizzo|65|42,50
    Lago di Paneveggio|55|42,50
    Lago di Forte Buso|60|42,50
    Lago di Carezza=Karersee|25|42,44,50
    Pragser Wildsee=Lago di Braies=Meer van Braies|20|42,44,50
    Lago di Dobbiaco=Toblacher See|40|42,50
    Lago di Landro=Dürrensee|45|42,50
    Lago di Misurina|30|42,50
    Lago d'Antorno|50|42,50
    Lago di Sorapis|25|42,44,50
    Lago di Limides|55|42,50
    Lago di Federa|45|42,50
    Lago di Alleghe|40|42,50
    Lago del Ghedina|60|42,50
    Lago di Auronzo=Lago di Santa Caterina|45|42,50
    Lago di Centro Cadore|45|42,50
    Lago di Pieve di Cadore|45|42,50
    Lago di Valle di Cadore|60|42,50
    Lago di Vodo|60|42,50
    Lago di Pontesei|65|42,50
    Lago di Santa Croce|40|42,50
    Lago del Corlo|50|42,50
    Lago di Corlo|50|42,50
    Lago di Arsiè|50|42,50
    Lago di Mis|50|42,50
    Lago del Vajont|55|42,50
    Lago di Fimon|55|42,50
    Lago di Revine|55|42,50
    Lago di Santa Maria Veneto|60|42,50
    Lago di San Giorgio|60|42,50
    Reschenmeer=Reschensee=Lago di Resia|25|42,50
    Haidersee=Lago di San Valentino alla Muta|45|42,50
    Vernagtstausee=Lago di Vernago|45|42,50
    Zufrittsee=Lago di Gioveretto|55|42,50
    Kalterer See=Lago di Caldaro|35|42,50
    Montiggler Seen=Laghi di Monticolo|45|42,50
    Völser Weiher=Laghetto di Fie|50|42,50
    Vahrner See=Lago di Varna|55|42,50
    Durnholzer See=Lago di Valdurna|50|42,50
    Antholzer See=Lago di Anterselva|35|42,50
    Neves-Stausee=Lago di Neves|55|42,50
    Zoggler Stausee=Lago di Zoccolo|55|42,50
    Weißbrunnsee=Lago di Fontana Bianca|60|42,50
    Fischersee=Lago dei Pescatori Ultimo|65|42,50
    Lago di Tovel|25|42,50
    Lago di Santa Giustina|40|42,50
    Lago di Cles|50|42,50
    Lago di Smeraldo|50|42,50
    Lago di Coredo|55|42,50
    Lago di Tavon|60|42,50
    Lago di Santa Colomba|60|42,50
    Lago di Nembia|55|42,50
    Lago di Ponte Pià|60|42,50
    Lago di Roncone|55|42,50
    Lago d'Ampola|55|42,50
    Lago di Bissina|60|42,50
    Lago di Boazzo|60|42,50
    Lago di Malga Bissina|60|42,50
    Lago Ritorto|55|42,50
    Lago Nambino|45|42,50
    Lago di Serodoli|60|42,50
    Lago Gelato Madonna di Campiglio|65|42,50
    Lago Nero Madonna di Campiglio|60|42,50
    Lago delle Malghette|50|42,50
    Lago di Fazzon=Lago dei Caprioli|45|42,50
    Lago di Pian Palù|50|42,50
    Lago di Careser|55|42,50
    Lago di Barcis|40|42,50
    Lago di Cavazzo|40|42,50
    Lago di Sauris|45|42,50
    Lago di Verzegnis|55|42,50
    Lago di Ragogna|55|42,50
    Lago di Cornino|55|42,50
    Lago del Predil=Raibler See|40|42,50
    Laghi di Fusine=Weissenfelser Seen|35|42,44,50
    Lago di Varese|35|42,50
    Lago di Monate|50|42,50
    Lago di Comabbio|50|42,50
    Lago di Ghirla|55|42,50
    Lago di Ganna|60|42,50
    Lago di Garlate|50|42,50
    Lago di Olginate|55|42,50
    Lago di Annone|50|42,50
    Lago di Pusiano|45|42,50
    Lago di Alserio|55|42,50
    Lago del Segrino|50|42,50
    Lago di Montorfano|55|42,50
    Lago di Piano|55|42,50
    Lago di Mezzola|45|42,50
    Lago di Livigno=Lago del Gallo|35|42,50
    Lago di Cancano|45|42,50
    Lago di San Giacomo di Fraele|55|42,50
    Lago di Val Viola|55|42,50
    Lago Palù|45|42,50
    Lago di Campomoro|55|42,50
    Lago di Alpe Gera|55|42,50
    Lago di Arcoglio|65|42,50
    Lago di Trona|65|42,50
    Lago Zancone|65|42,50
    Lago di Pescegallo|55|42,50
    Lago di Inferno Val Gerola|65|42,50
    Lago di Pusiano|45|42,50
    Lago di Endine|40|42,50
    Lago di Gaiano|55|42,50
    Lago di Lova|60|42,50
    Lago Moro|50|42,50
    Lago d'Arno|60|42,50
    Lago di Salarno|60|42,50
    Lago di Dosazzo|65|42,50
    Lago di Baitone|60|42,50
    Lago Aviolo|55|42,50
    Lago Benedetto|65|42,50
    Lago di Pantano d'Avio|65|42,50
    Lago d'Avio|60|42,50
    Lago di Valbione|55|42,50
    Lago di Viverone|40|42,50
    Lago di Candia|50|42,50
    Lago Grande di Avigliana|45|42,50
    Lago Piccolo di Avigliana|55|42,50
    Lago di Mergozzo|40|42,50
    Lago di Antrona|50|42,50
    Lago di Campliccioli|60|42,50
    Lago dei Cavalli|55|42,50
    Lago di Cingino|60|42,50
    Lago di Alpe dei Cavalli|60|42,50
    Lago di Cheggio|55|42,50
    Lago di Morasco|50|42,50
    Lago di Toggia|55|42,50
    Lago di Castel|60|42,50
    Lago del Sabbione|55|42,50
    Lago di Vannino|60|42,50
    Lago di Devero|45|42,50
    Lago delle Streghe|50|42,50
    Lago di Agaro|60|42,50
    Lago di Ceresole|45|42,50
    Lago di Teleccio|60|42,50
    Lago di Piantonetto|60|42,50
    Lago Serrù=Lago Serru|55|42,50
    Lago Agnel|60|42,50
    Lago di Malciaussia|50|42,50
    Lago di Moncenisio=Lac du Mont Cenis|40|42,50
    Lago di Rochemolles|55|42,50
    Lago Nero Cesana|55|42,50
    Lago di Sestriere|60|42,50
    Lago delle Rocce Bianche|65|42,50
    Lago di Pontechianale|50|42,50
    Lago di Castello|50|42,50
    Lago di Sampeyre|55|42,50
    Lago di Vinadio|55|42,50
    Lago della Rovina|55|42,50
    Lago del Chiotas|60|42,50
    Lago Brocan|60|42,50
    Lago delle Portette|65|42,50
    Lago di Sant'Anna Vinadio|55|42,50
    Lago del Lausfer|65|42,50
    Lago di Place Moulin|45|42,50
    Lago di Beauregard|50|42,50
    Lago di Cignana|55|42,50
    Lago Blu Cervinia|35|42,50
    Lago Goillet|50|42,50
    Lago di Lod|50|42,50
    Lago di Brusson|45|42,50
    Lago di Villa|55|42,50
    Lago Gover|50|42,50
    Lago Gabiet|50|42,50
    Lago di Verney|45|42,50
    Lago d'Arpy|40|42,50
    Lago di Pietra Rossa|55|42,50
    Lago Miage|45|42,50
    Lago di Combal|50|42,50
    Lago del Rutor|55|42,50
  `, [29], 55, {
    land: "Italië",
    continent: "EU"
  });

  /* ==========================================================
     189. ITALIË - ALPEN, BERGEN EN GEbergTEN
  ========================================================== */

  registreerObjecten("berg", `
    Mont Blanc=Monte Bianco|10|43,44,50
    Matterhorn=Cervino|10|43,44,50
    Monte Rosa|15|43,50
    Dufourspitze=Punta Dufour|25|50
    Nordend|55|50
    Zumsteinspitze=Punta Zumstein|60|50
    Signalkuppe=Punta Gnifetti|45|50
    Parrotspitze=Punta Parrot|60|50
    Ludwigshöhe|65|50
    Vincentpiramide=Piramide Vincent|55|50
    Punta Giordani|65|50
    Lyskamm|40|50
    Breithorn|30|50
    Castor Alpen=Castore|45|50
    Pollux Alpen=Polluce|50|50
    Gran Paradiso|20|43,50
    Grivola|45|50
    Grand Nomenon|65|50
    Ciarforon|60|50
    Becca di Monciair|65|50
    Tresenta|65|50
    Punta Basei|65|50
    Punta Galisia|65|50
    Grande Sassière=Grande Sassiere|55|50
    Testa del Rutor|45|50
    Monte Emilius|45|50
    Becca di Nona|55|50
    Mont Avic|55|50
    Mont Glacier|60|50
    Mont Mars|55|50
    Mont Fallère=Mont Fallere|55|50
    Grand Combin|30|50
    Mont Vélan=Mont Velan|45|50
    Grand Saint Bernard bergpas|40|50
    Aiguille Noire de Peuterey|55|50
    Aiguille Blanche de Peuterey|65|50
    Grand Pilier d'Angle|65|50
    Mont Blanc de Courmayeur|45|50
    Pic Eccles|75|50
    Punta Helbronner|35|50
    Dent du Géant=Dente del Gigante|40|50
    Grandes Jorasses|35|50
    Pointe Walker|55|50
    Pointe Whymper|60|50
    Aiguille de Triolet|60|50
    Mont Dolent|45|50
    Aiguille d'Argentière|50|50
    Monte Viso=Monviso|25|43,50
    Visolotto|60|50
    Punta Gastaldi|65|50
    Monte Granero|55|50
    Monte Meidassa|65|50
    Monte Manzol|65|50
    Punta Roma|65|50
    Monte Frioland|65|50
    Monte Bracco|55|50
    Rocca la Marchisa|65|50
    Pelvo d'Elva|60|50
    Monte Chersogno|60|50
    Monte Sautron|65|50
    Monte Oronaye|55|50
    Monte Scaletta|60|50
    Rocca la Meja|55|50
    Monte Oserot|60|50
    Monte Nebius|65|50
    Monte Matto|45|50
    Monte Argentera|40|50
    Cima di Nasta|65|50
    Cima della Maledia|65|50
    Monte Clapier|50|50
    Cima del Gelas|50|50
    Monte Bego|50|50
    Punta Marguareis|45|50
    Monte Mongioie|50|50
    Cima delle Saline|60|50
    Pizzo d'Ormea|60|50
    Monte Antoroto|65|50
    Monte Saccarello|45|50
    Monte Frontè=Monte Fronte|60|50
    Monte Monega|65|50
    Monte Toraggio|60|50
    Monte Pietravecchia|60|50
    Monte Ceppo|65|50
    Monte Bignone|55|50
    Ortler=Ortles|20|43,50
    Königspitze=Gran Zebru|35|50
    Monte Zebrù=Monte Zebru|45|50
    Cevedale|30|50
    Zufallspitze|55|50
    Palon de la Mare|55|50
    Monte Vioz|45|50
    Punta San Matteo|55|50
    Pizzo Tresero|55|50
    Punta Pedranzini|65|50
    Cima Dosegù|65|50
    Corno dei Tre Signori|55|50
    Monte Sobretta|55|50
    Monte Confinale|60|50
    Cima Piazzi|50|50
    Cima de' Piazzi|50|50
    Monte Foscagno|60|50
    Monte Forcola|65|50
    Monte Livigno|55|50
    Piz Bernina|20|43,50
    Piz Palü=Piz Palu|25|50
    Piz Zupò=Piz Zupo|50|50
    Piz Argient|55|50
    Crast'Agüzza|60|50
    Piz Roseg|40|50
    Piz Scerscen|50|50
    Piz Glüschaint|55|50
    Piz Tremoggia|60|50
    Monte Disgrazia|35|50
    Pizzo Scalino|45|50
    Pizzo Cassandra|65|50
    Sasso d'Entova|60|50
    Pizzo Badile|35|50
    Pizzo Cengalo|45|50
    Cima di Castello|60|50
    Monte Sissone|60|50
    Pizzo Torrone|60|50
    Cima della Bondasca|65|50
    Monte Legnone|35|50
    Monte Legnoncino|50|50
    Grigna Settentrionale=Grignone|35|50
    Grigna Meridionale=Grignetta|35|50
    Resegone|35|50
    Monte Barro|40|50
    Monte San Primo|40|50
    Monte Generoso|35|50
    Monte Bisbino|45|50
    Monte Bregagno|55|50
    Monte Grona|45|50
    Monte Galbiga|50|50
    Monte Crocione|50|50
    Pizzo dei Tre Signori|40|50
    Pizzo Coca|40|50
    Pizzo Redorta|45|50
    Punta Scais|50|50
    Pizzo del Diavolo di Tenda|45|50
    Pizzo del Diavolino|60|50
    Pizzo Poris|60|50
    Monte Gleno|50|50
    Monte Torena|55|50
    Pizzo Recastello|55|50
    Pizzo Strinato|60|50
    Monte Venerocolo|50|50
    Presolana|35|50
    Pizzo Camino|50|50
    Monte Ferrante|55|50
    Monte Pora|40|50
    Monte Guglielmo|40|50
    Corna Trentapassi|50|50
    Monte Isola berg|55|50
    Adamello|20|43,50
    Presanella|25|50
    Carè Alto=Care Alto|40|50
    Corno Miller|55|50
    Monte Fumo|55|50
    Dosson di Genova|60|50
    Crozzon di Lares|65|50
    Cima Busazza|55|50
    Monte Mandrone|60|50
    Monte Tonale Occidentale|55|50
    Cima Presena|40|50
    Cima Cady|60|50
    Cima Tosa|30|50
    Cima Brenta|35|50
    Crozzon di Brenta|40|50
    Campanile Basso|35|50
    Campanile Alto|45|50
    Cima Grostè=Cima Groste|45|50
    Pietra Grande|45|50
    Cima Falkner|60|50
    Cima Sella|60|50
    Cima d'Ambiez|55|50
    Cima Pratofiorito|65|50
    Cima Vallon|65|50
    Cima Ghez|60|50
    Cima Ceda|60|50
    Marmolada|15|43,44,50
    Punta Penia|30|50
    Punta Rocca|35|50
    Punta Serauta|45|50
    Gran Vernel|45|50
    Piccolo Vernel|55|50
    Sasso Vernale|55|50
    Piz Boè=Piz Boe|25|50
    Sass Pordoi|25|50
    Piz Ciavazes|45|50
    Cima Pisciadù|45|50
    Sassongher|30|50
    Sasso della Croce=Heiligkreuzkofel|35|50
    Cima Dieci=Zehner|50|50
    Cima Nove=Neuner|55|50
    Conturines|40|50
    Lavarella|40|50
    Lagazuoi|25|50
    Tofana di Rozes|30|50
    Tofana di Mezzo|30|50
    Tofana di Dentro|40|50
    Monte Cristallo|25|50
    Piz Popena|45|50
    Croda Rossa d'Ampezzo|35|50
    Croda da Lago|30|50
    Becco di Mezzodì|45|50
    Monte Pelmo|20|50
    Monte Civetta|20|50
    Moiazza|40|50
    Monte Agner|45|50
    Antelao|25|50
    Sorapiss=Sorapis|25|50
    Punta dei Tre Scarperi|45|50
    Croda dei Toni=Zwölferkofel|40|50
    Cima Grande di Lavaredo|20|44,50
    Cima Ovest di Lavaredo|30|50
    Cima Piccola di Lavaredo|30|50
    Monte Paterno|30|50
    Torre di Toblin|45|50
    Monte Piano|35|50
    Monte Piana|35|50
    Monte Elmo=Helm|30|50
    Croda Rossa di Sesto|35|50
    Dreischusterspitze|45|50
    Birkenkofel|55|50
    Haunold=Rocca dei Baranci|40|50
    Dürrenstein=Picco di Vallandro|35|50
    Seekofel=Croda del Becco|35|50
    Hohe Gaisl|40|50
    Sassolungo=Langkofel|20|50
    Sassopiatto=Plattkofel|25|50
    Grohmannspitze=Punta Grohmann|45|50
    Fünffingerspitze=Punta delle Cinque Dita|50|50
    Punta Innerkofler|55|50
    Sasso Levante|55|50
    Catinaccio=Rosengarten|25|50
    Catinaccio d'Antermoia=Kesselkogel|35|50
    Roda di Vael=Rotwand|35|50
    Torri del Vajolet=Vajolet Towers|25|44,50
    Punta Santner|45|50
    Punta Euringer|55|50
    Sciliar=Schlern|25|50
    Monte Pez|35|50
    Monte Castello Sciliar|50|50
    Punta Santner Sciliar|50|50
    Corno Bianco=Weisshorn|35|50
    Corno Nero=Schwarzhorn|35|50
    Latemar|25|50
    Cima Latemar|40|50
    Cimon del Latemar|45|50
    Cimon della Pala|25|50
    Cima Vezzana|35|50
    Cima della Madonna|40|50
    Sass Maor|40|50
    Pala di San Martino|35|50
    Cima Canali|45|50
    Cima Fradusta|40|50
    Cima della Rosetta|35|50
    Cima Wilma|55|50
    Monte Mulaz|35|50
    Cima dei Bureloni|50|50
    Monte Pavione|40|50
    Monte Serva|35|50
    Monte Schiara|35|50
    Monte Pizzocco|45|50
    Monte Talvena|45|50
    Monte Bivera|45|50
    Monte Cridola|40|50
    Monte Pramaggiore|45|50
    Monte Duranno|45|50
    Cima dei Preti|45|50
    Monte Coglians=Hohe Warte|35|50
    Monte Peralba=Hochweissstein|35|50
    Monte Avanza|50|50
    Monte Canin|30|50
    Jôf di Montasio=Jof di Montasio|35|50
    Jôf Fuart=Jof Fuart|40|50
    Mangart=Mangrt|35|50
    Monte Lussari|25|50
    Monte Zoncolan|25|48,50
    Monte Grappa|25|50
    Monte Cesen|40|50
    Monte Baldo|15|50
    Cima Valdritta|35|50
    Cima Telegrafo|35|50
    Monte Altissimo di Nago|25|50
    Monte Stivo|30|50
    Monte Bondone|25|48,50
    Monte Cornetto Trentino|40|50
    Monte Paganella|25|48,50
    Monte Gazza|45|50
    Monte Casale|40|50
    Monte Misone|40|50
    Monte Pichea|50|50
    Monte Cadria|40|50
    Monte Tremalzo|35|50
    Monte Carone|45|50
    Monte Caplone|40|50
    Monte Tombea|45|50
    Monte Denervo|50|50
    Monte Pizzocolo|30|50
    Monte Castello di Gaino|45|50
    Monte Maddalena Brescia|40|50
  `, [31], 55, {
    land: "Italië",
    continent: "EU"
  });

  registreerObjecten("gebergte", `
    Alpen=Alpi=Alps|10|43,50
    Dolomieten=Dolomiti=Dolomites|10|43,44,50
    Apennijnen=Appennini=Apennines|15|43,50
    Westelijke Alpen|30|43,50
    Oostelijke Alpen|30|43,50
    Centrale Alpen|35|43,50
    Zuidelijke Alpen Europa|35|50
    Grajische Alpen=Graische Alpen=Alpi Graie|40|50
    Penninische Alpen=Alpi Pennine|35|50
    Lepontische Alpen=Alpi Lepontine|45|50
    Rätische Alpen=Retische Alpen=Alpi Retiche|40|50
    Cottische Alpen=Alpi Cozie|40|50
    Maritieme Alpen=Zeealpen=Alpi Marittime|35|50
    Ligurische Alpen=Alpi Liguri|45|50
    Bergamasker Alpen=Alpi Orobie|45|50
    Karnische Alpen=Alpi Carniche|40|50
    Julische Alpen=Alpi Giulie|40|50
    Ötztaler Alpen=Oetztaler Alpen|30|50
    Stubaier Alpen|35|50
    Zillertaler Alpen|30|50
    Rieserfernergruppe=Vedrette di Ries|50|50
    Venedigergroep|45|50
    Ortlergroep=Gruppo Ortles|35|50
    Sesvennagroep=Gruppo Sesvenna|55|50
    Berninamassief=Berninagroep|30|50
    Livigno-Alpen|45|50
    Bregaglia-Alpen|50|50
    Adamello-Presanella|35|50
    Brenta Dolomieten=Dolomiti di Brenta|30|50
    Gardameerbergen=Prealpi Gardesane|35|50
    Lessinische Alpen=Monti Lessini|45|50
    Venetiaanse Vooralpen=Prealpi Venete|45|50
    Bellunese Dolomieten|40|50
    Friulische Dolomieten|45|50
    Sextner Dolomieten=Dolomiti di Sesto|40|50
    Pragser Dolomieten=Dolomiti di Braies|45|50
    Fanesgroep|50|50
    Sellagroep=Gruppo del Sella|35|50
    Puezonegebied=Puezgroep|55|50
    Geislergroep=Odlegroep=Gruppo delle Odle|40|50
    Langkofelgroep=Sassolungogroep|40|50
    Rosengartengroep=Catinacciogroep|35|50
    Latemargroep|45|50
    Sciliar-massief|40|50
    Marmoladagroep|35|50
    Tofane|35|50
    Cristallogroep|40|50
    Cadini di Misurina|40|50
    Pale di San Martino|35|50
    Lagorai|40|50
    Cima d'Asta massief|50|50
    Civettagroep|45|50
    Pelmogroep|45|50
    Bosconerogroep|55|50
    Monti del Sole|55|50
    Schiaragroep|55|50
    Vette Feltrine|55|50
    Monti della Laga|45|50
    Gran Sasso d'Italia=Gran Sasso|25|43,50
    Majella=Maiella|30|50
    Monti Sibillini|35|50
    Monti della Meta|45|50
    Monti Simbruini|45|50
    Monti Ernici|50|50
    Monti Lepini|45|50
    Monti Ausoni|50|50
    Monti Aurunci|45|50
    Monti Lucretili|50|50
    Monti Prenestini|55|50
    Monti Sabini|45|50
    Monti Reatini|45|50
    Monti Cimini|50|50
    Monti Volsini|50|50
    Monti Sabatini|50|50
    Monti della Tolfa|50|50
    Monti Lattari|35|50
    Monti Picentini|40|50
    Monti Alburni|40|50
    Monti del Matese|40|50
    Monti Trebulani|60|50
    Monti Tifatini|60|50
    Monti Dauni|50|50
    Garganogebergte=Gargano|35|50
    Pollino|30|50
    Sila|30|50
    Aspromonte|30|50
    Serre Calabresi|45|50
    Catena Costiera Calabria|55|50
    Monti Peloritani|45|50
    Monti Nebrodi|40|50
    Madonie|35|50
    Monti Iblei|40|50
    Monti Sicani|45|50
    Monti Erei|50|50
    Gennargentu|35|50
    Supramonte|35|50
    Limbara|45|50
    Monti del Sulcis|50|50
    Monte Albo massief|50|50
    Sette Fratelli|50|50
    Monti del Marghine|55|50
    Monti del Goceano|55|50
    Alpi Apuane=Apuaanse Alpen|35|50
    Toscaans-Emiliaanse Apennijnen|40|50
    Toscaans-Romagnolische Apennijnen|45|50
    Ligurische Apennijnen|45|50
    Umbrisch-Marchigiaanse Apennijnen|45|50
    Abruzzese Apennijnen|40|50
    Samnitische Apennijnen|50|50
    Lucanische Apennijnen|45|50
    Calabrische Apennijnen|45|50
  `, [32], 55, {
    land: "Italië",
    continent: "EU"
  });

  /* ==========================================================
     190. ITALIË - CORRECTIES EN TUSSENTIJDSE CONTROLE
  ========================================================== */

  {
    const verwijderOnjuisteItaliaanseRecords190 = [
      ["Puezonegebied","gebergte"],
      ["Lago di Santo Colomba","meer"],
      ["Grand Saint Bernard bergpas","berg"],
      ["Monte Isola berg","berg"]
    ];

    for (const [naam,type] of verwijderOnjuisteItaliaanseRecords190) {

      for (const record of zoekAlle(naam,type)) {

        if (record.metadata.land === "Italië") {

          records.delete(record.id);

        }

      }

    }

    registreerObjecten("gebergte", `
      Puezgroep=Gruppo del Puez|55|50
    `, [32], 55, {
      land: "Italië",
      continent: "EU"
    });

    registreerObjecten("bergpas", `
      Grote Sint-Bernhardpas=Grand Saint Bernard=Gran San Bernardo|30|43,50
    `, [], 55, {
      land: "Italië",
      continent: "EU"
    });

    // Sappada behoort tot Friuli-Venezia Giulia.

    for (const record of zoekAlle("Sappada","stad")) {

      if (record.metadata.land === "Italië") {

        record.metadata.regio = "Friuli-Venezia Giulia";

      }

    }

    // Het Lac du Mont Cenis ligt in Frankrijk.

    for (const record of zoekAlle("Lago di Moncenisio","meer")) {

      if (record.metadata.land === "Italië") {

        records.delete(record.id);

      }

    }

    // Alternatieve namen mogen geen extra antwoord opleveren.

    const samenvoegingen190 = [
      ["Lago del Corlo","Lago di Corlo","meer"],
      ["Lago del Corlo","Lago di Arsiè","meer"],
      ["Lago di Bissina","Lago di Malga Bissina","meer"],
      ["Lago dei Cavalli","Lago di Alpe dei Cavalli","meer"],
      ["Lago dei Cavalli","Lago di Cheggio","meer"],
      ["Lago di Teleccio","Lago di Piantonetto","meer"],
      ["Lago di Pontechianale","Lago di Castello","meer"],
      ["Lago di Centro Cadore","Lago di Pieve di Cadore","meer"],
      ["Lago di Forte Buso","Lago di Paneveggio","meer"],
      ["Cima Piazzi","Cima de' Piazzi","berg"],
      ["Croda Rossa d'Ampezzo","Hohe Gaisl","berg"]
    ];

    for (const [hoofdnaam,alternatieveNaam,type] of samenvoegingen190) {

      const hoofd = zoekAlle(hoofdnaam,type)
        .find(record =>
          record.metadata.land === "Italië" &&
          normaal(record.naam) === normaal(hoofdnaam)
        );

      const alternatief = zoekAlle(alternatieveNaam,type)
        .find(record =>
          record.metadata.land === "Italië" &&
          normaal(record.naam) === normaal(alternatieveNaam)
        );

      if (!hoofd || !alternatief) continue;
      if (hoofd.id === alternatief.id) continue;

      voegAliasToe(hoofd,alternatief.naam);

      for (const alias of alternatief.aliases) {

        voegAliasToe(hoofd,alias);

      }

      for (const [vraag,punten] of alternatief.vragen) {

        koppel(hoofd,vraag,punten);

      }

      for (const vraag of alternatief.raketten) {

        hoofd.raketten.add(vraag);

      }

      records.delete(alternatief.id);

    }

    // Veelgebruikte namen zonder regionale toevoeging.

    const italiaanseAliassen190 = [
      ["Alba Piemonte","Alba"],
      ["Bra Piemonte","Bra"],
      ["Garda Italia","Garda"],
      ["Arona","Arona Italië"],
      ["Noli","Noli Italië"],
      ["Chiusa=Klausen","Klausen"],
      ["Cervinia","Breuil Cervinia"],
      ["Gressoney-Saint-Jean","Gressoney"],
      ["Gressoney-La-Trinité","Gressoney La Trinite"],
      ["Selva di Val Gardena","Selva"],
      ["Santa Cristina Valgardena","Santa Cristina"],
      ["Cortina d'Ampezzo","Cortina"],
      ["Passo del Tonale","Tonale"],
      ["Lido di Jesolo","Jesolo"],
      ["Bellaria-Igea Marina","Bellaria"],
      ["Porto Venere","Portovenere"],
      ["Cervo Liguria","Cervo"],
      ["Recco","Recco Italië"],
      ["Sanremo","San Remo"],
      ["Riva del Garda","Riva Garda"],
      ["Limone sul Garda","Limone"],
      ["Castelnuovo del Garda","Castelnuovo"],
      ["Caldaro","Kaltern"],
      ["Malles Venosta","Malles"],
      ["San Candido","Innichen"],
      ["Dobbiaco","Toblach"]
    ];

    for (const [naam,alias] of italiaanseAliassen190) {

      const record = selecteerGeografischePlaats(
        naam,
        "Italië"
      );

      if (record) {

        voegAliasToe(record,alias);

      }

    }

    // Bekende plaatsen in Noord-Italië voor de wereldkaart.

    for (const naam of lijst(`
      Rome;
      Milaan;
      Napels;
      Turijn;
      Florence;
      Venetië;
      Bologna;
      Palermo;
      Genua;
      Verona;
      Pisa;
      Siena;
      Parma;
      Bergamo;
      Como;
      Aosta;
      Bolzano;
      Trento;
      Merano;
      Bressanone;
      Brunico;
      Vipiteno;
      Cortina d'Ampezzo;
      Livigno;
      Bormio;
      Courmayeur;
      Cervinia;
      Sestriere;
      Riva del Garda;
      Sirmione;
      Peschiera del Garda;
      Bardolino;
      Malcesine;
      Bellagio;
      Stresa;
      Sanremo;
      Portofino;
      Rapallo;
      Rimini;
      Riccione;
      Jesolo;
      Caorle;
      Bibione;
      Cesenatico;
      Gallipoli;
      Otranto;
      Vieste;
      Polignano a Mare
    `)) {

      const record = selecteerGeografischePlaats(
        naam,
        "Italië"
      );

      if (record) {

        koppel(record,43,45);

      }

    }

    // Spontane bekendheid van toeristische steden.

    const toeristischeScores190 = [
      ["Rome",10],
      ["Venetië",10],
      ["Florence",10],
      ["Milaan",10],
      ["Napels",15],
      ["Pisa",15],
      ["Verona",20],
      ["Bologna",20],
      ["Palermo",25],
      ["Genua",25],
      ["Siena",30],
      ["Rimini",30],
      ["Lucca",35],
      ["Ravenna",35],
      ["Bergamo",35],
      ["Padua",40],
      ["Matera",45],
      ["Agrigento",45],
      ["Lecce",45],
      ["Ferrara",50],
      ["Urbino",55],
      ["Caserta",55],
      ["Arezzo",55],
      ["Viterbo",60],
      ["Asolo",75]
    ];

    for (const [naam,punten] of toeristischeScores190) {

      const record = selecteerGeografischePlaats(
        naam,
        "Italië"
      );

      if (record && record.vragen.has(15)) {

        koppel(record,15,punten,true);

      }

    }

    // Bekende Italiaanse skibestemmingen.

    for (const [naam,punten] of [
      ["Cortina d'Ampezzo",10],
      ["Livigno",10],
      ["Sestriere",20],
      ["Bormio",20],
      ["Courmayeur",20],
      ["Breuil-Cervinia",20],
      ["Selva di Val Gardena",25],
      ["Ortisei",25],
      ["Arabba",30],
      ["Corvara in Badia",30],
      ["Passo del Tonale",30],
      ["Ponte di Legno",35],
      ["Bardonecchia",35],
      ["La Thuile",35],
      ["Champoluc",40],
      ["Gressoney-Saint-Jean",45],
      ["Gressoney-La-Trinité",45],
      ["Sauze d'Oulx",40],
      ["Folgaria",45],
      ["Andalo",45],
      ["Foppolo",55],
      ["Madesimo",50],
      ["Aprica",50],
      ["Solda",55],
      ["Macugnaga",60],
      ["Prali",75]
    ]) {

      const record = selecteerGeografischePlaats(
        naam,
        "Italië"
      );

      if (record) {

        koppel(record,48,punten,true);

      }

    }

    // Controle van Italiaanse steden en internationale namen.

    verwachtGeldig(15, `
      Rome;
      Roma;
      Milaan;
      Milano;
      Venetië;
      Venezia;
      Venice;
      Florence;
      Firenze;
      Pisa;
      Verona;
      Bologna;
      Napels;
      Napoli;
      Palermo;
      Siena;
      Genua;
      Genova;
      Rimini;
      Matera;
      Lecce
    `);

    verwachtGeldig(16, `
      Rome;
      Florence;
      Turijn;
      Pisa;
      Verona;
      Padua;
      Parma;
      Pavia;
      Cremona;
      Piacenza;
      Ferrara;
      Vicenza;
      Treviso;
      Bolzano;
      Trento;
      Aosta;
      Merano;
      Bressanone;
      Brunico;
      Ivrea;
      Casale Monferrato;
      Bassano del Grappa
    `);

    // Ferrara ligt aan de Po di Volano.

    {
      const record = selecteerGeografischePlaats(
        "Ferrara",
        "Italië"
      );

      if (record) {

        koppel(record,16,45);

      }

    }

    verwachtGeldig(17, `
      Venetië;
      Napels;
      Palermo;
      Genua;
      Trieste;
      Bari;
      Catania;
      Messina;
      Livorno;
      Rimini;
      Salerno;
      Cagliari;
      Pescara;
      Ancona;
      Pesaro;
      Brindisi;
      Taranto;
      Trapani;
      Savona;
      La Spezia;
      Sanremo;
      Portofino;
      Rapallo;
      Camogli;
      Levanto;
      Monterosso;
      Vernazza;
      Corniglia;
      Manarola;
      Riomaggiore;
      Porto Venere;
      Riccione;
      Cattolica;
      Jesolo;
      Caorle;
      Bibione;
      Lignano Sabbiadoro;
      Grado;
      Vieste;
      Otranto;
      Gallipoli
    `);

    verwachtOngeldig(17, `
      Milaan;
      Florence;
      Turijn;
      Verona;
      Bologna;
      Bergamo;
      Siena;
      Perugia;
      Bolzano;
      Trento;
      Livigno;
      Bormio;
      Courmayeur;
      Sestriere;
      Cortina d'Ampezzo
    `);

    verwachtGeldig(24, `
      Rimini;
      Riccione;
      Cattolica;
      Jesolo;
      Bibione;
      Caorle;
      Lignano Sabbiadoro;
      Cesenatico;
      Milano Marittima;
      Cervia;
      Grado;
      Sanremo;
      Alassio;
      Finale Ligure;
      Varigotti;
      Levanto;
      Monterosso al Mare;
      Sestri Levante;
      Santa Margherita Ligure;
      Pescara;
      Vieste;
      Peschici;
      Torre dell'Orso;
      Porto Cesareo;
      Gallipoli;
      Baia Verde;
      Punta Prosciutto
    `);

    verwachtGeldig(29, `
      Gardameer;
      Lago di Garda;
      Lake Garda;
      Comomeer;
      Lago di Como;
      Lake Como;
      Lago Maggiore;
      Iseomeer;
      Lago d'Iseo;
      Ortameer;
      Lago d'Orta;
      Meer van Lugano;
      Idromeer;
      Ledromeer;
      Lago di Molveno;
      Lago di Tenno;
      Lago di Carezza;
      Karersee;
      Pragser Wildsee;
      Lago di Braies;
      Lago di Misurina;
      Lago di Sorapis;
      Reschensee;
      Lago di Resia;
      Lago di Tovel;
      Lago di Varese;
      Lago di Livigno;
      Lago di Cancano;
      Lago di Mergozzo
    `);

    verwachtOngeldig(29, `
      Adriatische Zee;
      Middellandse Zee;
      Tyrrheense Zee;
      Ionische Zee;
      Ligurische Zee;
      Po;
      Tiber;
      Arno
    `);

    verwachtGeldig(31, `
      Mont Blanc;
      Monte Bianco;
      Matterhorn;
      Cervino;
      Monte Rosa;
      Gran Paradiso;
      Monviso;
      Monte Viso;
      Ortler;
      Ortles;
      Cevedale;
      Piz Bernina;
      Monte Disgrazia;
      Pizzo Badile;
      Adamello;
      Presanella;
      Marmolada;
      Piz Boe;
      Monte Pelmo;
      Monte Civetta;
      Antelao;
      Monte Cristallo;
      Sassolungo;
      Langkofel;
      Sassopiatto;
      Monte Canin;
      Monte Grappa;
      Monte Baldo;
      Monte Bondone
    `);

    verwachtGeldig(32, `
      Alpen;
      Alpi;
      Alps;
      Dolomieten;
      Dolomiti;
      Dolomites;
      Apennijnen;
      Appennini;
      Penninische Alpen;
      Lepontische Alpen;
      Cottische Alpen;
      Maritieme Alpen;
      Zeealpen;
      Karnische Alpen;
      Julische Alpen;
      Ötztaler Alpen;
      Zillertaler Alpen;
      Brenta Dolomieten;
      Sellagroep;
      Geislergroep;
      Rosengartengroep;
      Pale di San Martino;
      Lagorai;
      Gran Sasso;
      Monti Sibillini;
      Pollino;
      Sila;
      Aspromonte;
      Alpi Apuane
    `);

    verwachtGeldig(48, `
      Cortina d'Ampezzo;
      Cortina;
      Livigno;
      Bormio;
      Sestriere;
      Courmayeur;
      Cervinia;
      Breuil-Cervinia;
      La Thuile;
      Champoluc;
      Gressoney;
      Gressoney-Saint-Jean;
      Gressoney-La-Trinité;
      Bardonecchia;
      Sauze d'Oulx;
      Claviere;
      Cesana Torinese;
      Macugnaga;
      Madesimo;
      Aprica;
      Ponte di Legno;
      Passo del Tonale;
      Tonale;
      Santa Caterina Valfurva;
      Solda;
      Sulden;
      Ortisei;
      Selva di Val Gardena;
      Corvara;
      Colfosco;
      San Cassiano;
      Arabba;
      Alleghe;
      Falcade;
      San Candido;
      Dobbiaco;
      Andalo;
      Folgaria;
      Lavarone;
      Asiago;
      Foppolo;
      Piazzatorre;
      Prato Nevoso;
      Limone Piemonte
    `);

    verwachtOngeldig(48, `
      Rimini;
      Riccione;
      Cattolica;
      Bibione;
      Caorle;
      Portofino;
      Sanremo;
      Alassio;
      Sestri Levante;
      Gallipoli;
      Porto Cesareo;
      Otranto;
      Vieste
    `);

    verwachtPunten(15,"Rome",10);
    verwachtPunten(15,"Milaan",10);
    verwachtPunten(15,"Venetië",10);
    verwachtPunten(15,"Florence",10);
    verwachtPunten(29,"Gardameer",10);
    verwachtPunten(29,"Comomeer",10);
    verwachtPunten(29,"Lago Maggiore",15);
    verwachtPunten(31,"Mont Blanc",10);
    verwachtPunten(31,"Matterhorn",10);
    verwachtPunten(32,"Alpen",10);
    verwachtPunten(32,"Dolomieten",10);
    verwachtPunten(48,"Livigno",10);
    verwachtPunten(48,"Cortina d'Ampezzo",10);

    // Raketantwoorden voor specialistische kennis.

    const italiaanseRaketten190 = [
      ["Lago di Cingino","meer",29],
      ["Lago di Vannino","meer",29],
      ["Lago di Arcoglio","meer",29],
      ["Lago Zancone","meer",29],
      ["Lago di Dosazzo","meer",29],
      ["Lago Benedetto","meer",29],
      ["Lago di Pantano d'Avio","meer",29],
      ["Lago delle Portette","meer",29],
      ["Lago di Pietra Rossa","meer",29],
      ["Pic Eccles","berg",31],
      ["Punta Galisia","berg",31],
      ["Becca di Monciair","berg",31],
      ["Punta Giordani","berg",31],
      ["Punta Pedranzini","berg",31],
      ["Pizzo Cassandra","berg",31],
      ["Pizzo Strinato","berg",31],
      ["Crozzon di Lares","berg",31],
      ["Cima Pratofiorito","berg",31],
      ["Cima dei Bureloni","berg",31],
      ["Monti Trebulani","gebergte",32],
      ["Monti Tifatini","gebergte",32],
      ["Bosconerogroep","gebergte",32],
      ["Rieserfernergruppe","gebergte",32],
      ["Monti del Goceano","gebergte",32],
      ["Prali","stad",48],
      ["Pontechianale","stad",48],
      ["San Colombano Val Trompia","stad",48],
      ["Zambla Alta","stad",48],
      ["Bolbeno","stad",48],
      ["La Magdeleine","stad",48],
      ["Chamois Italia","stad",48],
      ["Frabosa Soprana","stad",48],
      ["Fondo Grande","stad",48],
      ["Lizzola","stad",48],
      ["Roccaverano","stad",50],
      ["Cervatto","stad",50],
      ["Pedesina","stad",50],
      ["Cataeggio","stad",50],
      ["Fuipiano Valle Imagna","stad",50]
    ];

    for (const [naam,type,vraag] of italiaanseRaketten190) {

      const kandidaten = zoekAlle(naam,type)
        .filter(record =>
          record.metadata.land === "Italië" &&
          record.vragen.has(vraag)
        );

      if (kandidaten.length !== 1) continue;

      kandidaten[0].raketten.add(vraag);

      raketTests.push({
        nummer: vraag,
        naam: kandidaten[0].naam,
        punten: 100
      });

    }

    // Naamindex herstellen.

    naamIndex.clear();

    for (const record of records.values()) {

      indexeer(record.naam,record);

      for (const alias of record.aliases) {

        indexeer(alias,record);

      }

    }

  }

  console.log(
    "[QuizBallon V10] Internationale uitbreiding deel 3E verwerkt."
  );

  /* ==========================================================
     EINDE DEEL 3E
     ONDERDELEN 181 T/M 190

     VOLGEND ONDERDEEL: 191

     ITALIË - TOSCANE, UMBRIË, LAZIO,
     ZUID-ITALIË, SICILIË EN SARDINIË

     HOOFDSTRUCTUUR BLIJFT OPEN.
  ========================================================== */
 
