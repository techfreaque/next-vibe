import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  scope: {
    label: "Ansichtskontext",
    platform: "Plattformweit",
    company: "Unternehmen {{name}}",
    platformAndCompany: "Plattform und {{name}}",
  },
  navigation: "Werkzeugbereich",
  search: "Suche",
  searchShortcut: "Strg K",
  you: "Kontomenü",
  youDestination: "Du",
  searchPlaceholder: "Anwendungen, Aktionen oder Einträge",
  customerSearchPlaceholder: "Schlüssel, Medien und Rechnungen durchsuchen",
  profileSettings: "Profileinstellungen",
  preferences: "Einstellungen",
  theme: "Darstellung",
  themeLight: "Hell",
  themeDark: "Dunkel",
  language: "Sprache",
  session: "Sitzung",
  signOut: "Abmelden",
  account: "Dein Konto",
  company: "Unternehmen",
  sessionPreview: "Vorschau aus Sicht von",
  backToTools: "Zurück zu den Anwendungen",
  pinned: "Angeheftete Werkzeuge",
  recent: "Zuletzt verwendet",
  allPins: "Alle angehefteten anzeigen",
  fewerPins: "Weniger anzeigen",
  pin: "Werkzeug anheften",
  unpin: "Anheftung entfernen",
  skipToContent: "Zum Inhalt springen",
  apps: "Anwendungen",
  addApps: "Apps hinzufügen",
  appSelection: {
    add: "Zu meinen Apps hinzufügen",
    hidden: "In deinen Anwendungen ausgeblendet",
  },
  launcherGroups: {
    money: "Finanzen",
    customers: "Kunden und Vertrieb",
    marketing: "Marketing und Website",
    operations: "Betrieb",
    team: "Team",
    ai: "KI",
    system: "System",
  },
  appMenu: "Seiten in {{app}}",
  overview: "Übersicht",
  title: "KI-Werkzeuge",
  backToChat: "Zurück zum Chat",
  description:
    "Verwalte, welche Werkzeuge der KI zur Verfügung stehen. Pinne Werkzeuge an, um sie immer im Kontext zu haben.",
  openFullPage: "Vollständige Seite öffnen",
  modal: {
    title: "KI-Werkzeuge",
    description:
      "Verwalte, welche Werkzeuge der KI zur Verfügung stehen. Pinne Werkzeuge an, um sie immer im Kontext zu haben.",
  },
  widget: {
    toolBlocked:
      "Für die KI aus: für diesen Slot blockiert oder in deiner Werkzeugübersicht ausgeschaltet",
    toolMemoryOff: "Gedächtnis ist aus",
    toolAlwaysOn: "Steht der KI immer zur Verfügung",
    tools: "Werkzeuge",
    overrideForSlot: "Werkzeugregeln für diesen Slot überschreiben",
    inheritedDefaults:
      "Gerade gelten die geerbten Standards. Aktiviere das hier für eigene Regeln.",
    customToolsConfigured:
      "Für diesen Slot sind eigene Werkzeuge konfiguriert.",
    deselectAll: "Alle abwählen",
    selectAll: "Alle auswählen",
    reset: "Zurücksetzen",
    pinnedToContext: "im Kontext angepinnt",
    requiresConfirmation: "braucht Bestätigung",
    loadingTools: "Werkzeuge werden geladen...",
  },
  guest: {
    description:
      "Hier verwaltest du dein Konto, prüfst dein Guthaben und erstellst Inhalte mit KI.",
    signIn: "Melde dich an, um deine Werkzeuge zu sehen",
    publicTools: "Auch ohne Anmeldung",
  },
  loadError: {
    title: "Der Admin-Bereich konnte nicht laden",
    message:
      "Deine Sitzung konnte nicht geprüft werden. Lade die Seite neu; wenn es weiter fehlschlägt, melde dich erneut an.",
    reload: "Neu laden",
    signIn: "Anmelden",
  },
};
