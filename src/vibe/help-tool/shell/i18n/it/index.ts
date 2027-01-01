import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  scope: {
    label: "Contesto della vista",
    platform: "Intera piattaforma",
    company: "Azienda {{name}}",
    platformAndCompany: "Piattaforma e {{name}}",
  },
  navigation: "Area strumenti",
  search: "Cerca",
  searchShortcut: "Ctrl K",
  you: "Menu account",
  youDestination: "Tu",
  searchPlaceholder: "App, azioni o schede",
  customerSearchPlaceholder: "Cerca le tue chiavi, i media e le fatture",
  profileSettings: "Impostazioni del profilo",
  preferences: "Preferenze",
  theme: "Tema",
  themeLight: "Chiaro",
  themeDark: "Scuro",
  language: "Lingua",
  session: "Sessione",
  signOut: "Esci",
  account: "Il tuo account",
  company: "Azienda",
  sessionPreview: "Anteprima come",
  backToTools: "Torna alle app",
  pinned: "Strumenti preferiti",
  recent: "Usati di recente",
  allPins: "Mostra tutti i preferiti",
  fewerPins: "Mostra meno preferiti",
  pin: "Aggiungi ai preferiti",
  unpin: "Rimuovi dai preferiti",
  skipToContent: "Vai al contenuto",
  apps: "App",
  addApps: "Aggiungi app",
  appSelection: {
    add: "Aggiungi alle mie app",
    hidden: "Nascosta dalle tue app",
  },
  launcherGroups: {
    money: "Finanze",
    customers: "Clienti e vendite",
    marketing: "Marketing e sito",
    operations: "Operazioni",
    team: "Team",
    ai: "IA",
    system: "Sistema",
  },
  appMenu: "Pagine di {{app}}",
  overview: "Panoramica",
  title: "Strumenti AI",
  backToChat: "Torna a Chat",
  description:
    "Gestire quali strumenti sono disponibili per l'utilizzo di AI. Strumenti Pin per includerli sempre in contesto.",
  openFullPage: "Aprire la pagina completa",
  modal: {
    title: "Strumenti AI",
    description:
      "Gestire quali strumenti sono disponibili per l'utilizzo di AI. Strumenti Pin per includerli sempre in contesto.",
  },
  widget: {
    toolBlocked:
      "Disattivato per l'IA: bloccato in questa slot o spento nella tua libreria di strumenti",
    toolMemoryOff: "La memoria è disattivata",
    toolAlwaysOn: "Sempre disponibile per l'IA",
    tools: "Strumenti",
    overrideForSlot: "Impostazioni degli strumenti di override per questa slot",
    inheritedDefaults:
      "Attualmente utilizzando i default ereditati. Attivare la personalizzazione.",
    customToolsConfigured:
      "Strumenti personalizzati configurati per questa slot.",
    deselectAll: "Deseletti tutti",
    selectAll: "Seleziona tutto",
    reset: "Ripristino",
    pinnedToContext: "incentrata sul contesto",
    requiresConfirmation: "richiede conferma",
    loadingTools: "Strumenti di caricamento...",
  },
  guest: {
    description:
      "Gestisci il tuo account, controlla il saldo dei crediti e crea con l’IA.",
    signIn: "Accedi per vedere i tuoi strumenti",
    publicTools: "Disponibili senza accedere",
  },
  loadError: {
    title: "Impossibile caricare l’area admin",
    message:
      "Non è stato possibile verificare la sessione. Ricarica la pagina; se il problema continua, accedi di nuovo.",
    reload: "Ricarica",
    signIn: "Accedi",
  },
};
