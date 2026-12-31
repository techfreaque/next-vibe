import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  title: "Freigegebene Modelle",
  description:
    "Festlegen, welche KI-Modelle für alle oder je Rolle erlaubt sind und welche starten, wenn niemand eines gewählt hat.",
  revision: "Stand dieser Einstellungen",
  saved: "Gespeichert. Gilt ab der nächsten Anfrage.",
  unsaved: "Noch nicht gespeichert",
  scope: {
    title: "Welche Modelle dürfen verwendet werden?",
    all: "Alle Modelle, die hier laufen",
    allHint: "Neue Modelle stehen bereit, sobald ein Anbieter sie liefert.",
    selected: "Nur die, die ich auswähle",
    selectedHint:
      "Gilt für Chat, API, Agenten, Bilder und Ton. Auch für Administratoren. Jedes Modell lässt sich auf einzelne Rollen beschränken.",
  },
  kinds: {
    chat: "Chat",
    image: "Bilder",
    video: "Video",
    music: "Musik",
    voice: "Vorlesen",
    transcription: "Diktieren",
    sound: "Geräusche",
    enlarge: "Bilder und Videos vergrößern",
    search: "Suche in Notizen und Dateien",
  },
  defaults: {
    title: "Standardmodelle",
    hint: "Sie starten, wenn jemand kein Modell gewählt hat.",
    automatic: "Automatisch: {{model}}",
    none: "Kein freigegebenes Modell",
    search: "Modell suchen",
  },
  list: {
    title: "Modelle",
    search: "Nach Modell oder Anbieter suchen",
    allKinds: "Alle",
    provider: "Anbieter",
    allProviders: "Alle Anbieter",
    approvedOnly: "Nur freigegebene",
    count: "{{approved}} von {{total}} freigegeben",
    approveShown: "Alle angezeigten freigeben",
    removeShown: "Alle angezeigten sperren",
    approve: "{{model}} freigeben",
    everyone: "Alle",
    mixed: "Je Modell verschieden",
    whoShown: "Wer die angezeigten freigegebenen Modelle verwenden darf",
    who: "Wer {{model}} verwenden darf",
    noProvider: "Für dieses Modell ist kein Anbieterschlüssel hinterlegt",
    empty: "Kein Modell passt zu deiner Suche.",
    nothingRuns: "Hier läuft noch kein Modell",
    nothingRunsHint:
      "Verbinde zuerst einen Anbieter. Danach erscheinen seine Modelle hier.",
    connect: "Anbieter verbinden",
    showMore: "{{count}} weitere anzeigen",
  },
  save: {
    title: "Freigegebene Modelle speichern",
    description:
      "Festlegen, welche Modelle erlaubt sind und welche Standard sind. Was gleich bleiben soll, weglassen.",
    submit: "Speichern",
    discard: "Verwerfen",
    onlyApproved:
      "True: Nur freigegebene Modelle laufen. False: Jedes Modell, das hier läuft, ist erlaubt.",
    approved:
      "Die vollständige Liste der freigegebenen Modelle. Ohne Rolle dürfen es alle verwenden.",
    defaults:
      "Modell-ID je Aufgabe (chat, image, video, music, voice, transcription). Null stellt auf automatisch zurück.",
    expectedRevision:
      "Der zuletzt gelesene Stand. Wurden die Einstellungen seitdem geändert, wird nicht gespeichert.",
  },
  errors: {
    chatApprovalNeeded:
      "Neue Chats brauchen ein Modell, das alle verwenden dürfen. Gib unten in der Liste ein Chatmodell für alle frei.",
    invalid: "Prüfe die gewählten Modelle.",
    failed:
      "Die Einstellungen konnten nicht geladen oder gespeichert werden. Versuch es noch einmal.",
    adminsOnly: "Nur Administratoren können das ändern.",
    changed:
      "Jemand hat diese Einstellungen inzwischen geändert. Lade die Seite neu und versuch es noch einmal.",
    unknownModel: "Ein Modell namens {{model}} gibt es hier nicht.",
    nothingApproved: "Gib zuerst mindestens ein Modell frei.",
    defaultNotApproved:
      "{{model}} kann kein Standard sein. Gib es zuerst für alle frei.",
    chatDefaultNeeded:
      "Neue Chats brauchen ein Modell, das alle verwenden dürfen. Wähle eines als Standard für den Chat.",
  },
};
