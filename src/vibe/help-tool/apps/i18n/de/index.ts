import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  title: "Apps",
  description:
    "Füge hinzu, was du brauchst, und entferne, was du nicht brauchst.",
  search: "App oder deine Arbeit, zum Beispiel: Bäckerei",
  noMatch: "Dazu passt nichts. Hier ist alles:",
  setsTitle: "Fertige Pakete",
  setsHelp:
    "Ein Paket markiert die Apps, die zu deiner Arbeit passen. Du entscheidest bei jeder, bevor sich etwas ändert.",
  firstDayLabel: "Am ersten Tag:",
  onlyYou:
    "Entfernen blendet eine App nur bei dir aus. Die Daten bleiben, und du kannst sie jederzeit wieder hinzufügen.",
  forEveryone:
    "Soll niemand sie mehr nutzen, öffne die Karte der App und schalte sie ab.",
  open: "Öffnen",
  add: "Hinzufügen",
  remove: "Bei mir entfernen",
  more: "Mehr zu {{app}}",
  hidden: "Für dich ausgeblendet",
  off: "Für alle abgeschaltet",
  contains: "Was drin ist",
  installation: "Für die ganze Installation",
  switchOff: "Für alle abschalten",
  switchOffHelp:
    "Dann kann sie hier niemand mehr öffnen. Die Daten bleiben und sind wieder da, sobald du sie einschaltest.",
  switchOffAlso: "Das geht mit aus: {{names}}",
  switchOnHelp:
    "Mit dem Hinzufügen schaltest du sie hier für alle ein. Frühere Daten sind sofort wieder da.",
  switchOnAlso: "Wird für alle mit eingeschaltet: {{names}}",
  belongs:
    "Diese App gehört zu jeder Installation. Du kannst sie bei dir ausblenden.",
  locked: "Auf diesem Server kann niemand Apps für alle abschalten.",
  marked: "{{count}} markiert: {{names}}",
  markedNone: "Noch nichts markiert.",
  yours: "Schon dabei",
  haveAll: "Du hast schon alle Apps aus deiner Auswahl.",
  adds: "Fügt {{count}} Apps hinzu: {{names}}",
  addsOne: "Fügt 1 App hinzu: {{name}}",
  addCount: "{{count}} Apps hinzufügen",
  addOne: "1 App hinzufügen",
  clear: "Alle abwählen",
  cancel: "Abbrechen",
  save: "Meine Apps speichern",
  error: "Das ließ sich nicht speichern. Versuch es noch einmal.",
  unavailable: "Die Apps konnten nicht geladen werden.",
  retry: "Noch einmal versuchen",
  step: {
    title: "Was willst du betreiben?",
    body: "Nimm das Paket, das am besten passt, gern auch mehrere, und markiere jede App, wie du sie brauchst. Später änderst du alles unter Einstellungen, Apps.",
    next: "Weiter",
    skip: "Erst mal überspringen",
  },
  sets: {
    shop: {
      name: "Laden oder Café",
      sentence: "Du verkaufst über die Theke.",
      firstDay: "Einen Artikel anlegen, die Kasse öffnen, verkaufen.",
      words:
        "laden, geschäft, bäckerei, café, cafe, restaurant, gaststätte, bar, kiosk, kasse, theke, lager, friseur, filiale, filialen",
    },
    freelancer: {
      name: "Selbstständig",
      sentence: "Du arbeitest für Kunden und machst den Papierkram selbst.",
      firstDay: "Deine erste Rechnung schreiben.",
      words:
        "freiberufler, freelancer, selbstständig, selbständig, rechnung, rechnungen, kunden, designer, fotograf, texter, coach, übersetzer",
    },
    trades: {
      name: "Handwerk",
      sentence:
        "Du machst ein Angebot, arbeitest beim Kunden und schreibst die Rechnung.",
      firstDay: "Dein erstes Angebot schreiben.",
      words:
        "handwerker, handwerk, klempner, installateur, elektriker, tischler, schreiner, maler, dachdecker, bau, werkstatt, kfz, reparatur, gärtner",
    },
    agency: {
      name: "Agentur",
      sentence: "Ein Team arbeitet an Projekten und rechnet seine Stunden ab.",
      firstDay: "Ein Projekt anlegen und die ersten Stunden eintragen.",
      words:
        "agentur, marketing, design, studio, web, beratung, berater, projekte, stunden, team, architekten, ingenieure, werbung",
    },
    wholesale: {
      name: "Großhandel und Versand",
      sentence: "Du kaufst Ware ein, lagerst sie und verschickst Bestellungen.",
      firstDay: "Den ersten Auftrag eintragen.",
      words:
        "großhandel, händler, handel, lager, versand, onlineshop, webshop, import, export, lieferant, bestellungen, logistik",
    },
    practice: {
      name: "Praxis oder Kanzlei",
      sentence:
        "Du betreust Patienten oder Mandanten, legst ihre Unterlagen ab und rechnest ab.",
      firstDay: "Den ersten Patienten oder Mandanten anlegen.",
      words:
        "arzt, ärztin, zahnarzt, praxis, therapeut, physiotherapie, psychologe, tierarzt, anwalt, rechtsanwalt, kanzlei, notar, patienten, mandanten",
    },
    townHall: {
      name: "Rathaus",
      sentence: "Bürger fragen, das Amt antwortet und legt jeden Vorgang ab.",
      firstDay: "Die erste Anfrage beantworten.",
      words:
        "rathaus, stadt, gemeinde, kommune, amt, behörde, bürger, verwaltung, bürgermeister, landkreis, schule",
    },
    club: {
      name: "Verein",
      sentence:
        "Du betreust Mitglieder, ziehst Beiträge ein und hältst alle auf dem Laufenden.",
      firstDay: "Das erste Mitglied anlegen.",
      words:
        "verein, sportverein, mitglieder, beiträge, spenden, gemeinnützig, kirche, stiftung, ehrenamt, verband, feuerwehr",
    },
    creator: {
      name: "Creator",
      sentence:
        "Du veröffentlichst, baust dir ein Publikum auf und verdienst damit.",
      firstDay: "Deine Leser ansehen und ihnen schreiben.",
      words:
        "creator, blogger, youtube, podcast, influencer, autor, newsletter, video, streamer, künstler, musiker, inhalte",
    },
    privateAi: {
      name: "Eigene KI",
      sentence: "Ein KI-Chat für dich und dein Team, der eure Dateien kennt.",
      firstDay: "Fragen zu deinen eigenen Dateien stellen.",
      words:
        "chat, chatgpt, assistent, team, wissen, dateien, privat, firmen-ki, ki",
    },
    developer: {
      name: "Entwickler",
      sentence: "Du baust deine eigene App und brauchst nur die KI.",
      firstDay: "Ein Werkzeug bauen lassen: Es wird Seite, Befehl und API.",
      words:
        "entwickler, entwickeln, code, programmieren, app, api, software, bauen, framework",
    },
    wholeCompany: {
      name: "Ganze Firma",
      sentence:
        "Verkauf, Einkauf, Lager, Projekte, Personal und Buchhaltung an einem Ort.",
      firstDay: "Eine Rechnung schreiben und in der Buchhaltung wiederfinden.",
      words:
        "firma, betrieb, unternehmen, erp, alles, buchhaltung, personal, mitarbeiter, lager, gmbh",
    },
  },
};
