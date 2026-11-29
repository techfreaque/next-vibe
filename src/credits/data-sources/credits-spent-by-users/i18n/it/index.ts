import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tags: { vibeSense: "vibe-sense" },
  post: {
    titleShort: "Portafogli utenti (Obsoleto)",
    title: "Spesa pacchetti su portafogli utenti (Obsoleto)",
    description:
      "Obsoleto. Somma gli addebiti di utilizzo registrati sui portafogli utenti: solo crediti di pacchetti (abbonamenti, pacchetti acquistati, referral e concessioni admin, inclusi gli account admin), esclusi i crediti gratuiti degli utenti registrati. Usa invece «Crediti spesi per fonte» (credits-spent-by-source).",
    fields: {
      resolution: {
        label: "Risoluzione",
        description: "Intervallo di calcolo",
      },
      range: {
        label: "Intervallo",
        description: "Intervallo di tempo da interrogare",
      },
      lookback: {
        label: "Storico",
        description: "Barre aggiuntive prima dell'inizio dell'intervallo",
      },
      result: {
        label: "Spesa pacchetti su portafogli utenti (Obsoleto)",
        description: "Serie temporale in uscita",
      },
      meta: { label: "Meta", description: "Metadati di esecuzione del nodo" },
    },
    success: {
      title: "Spesa pacchetti su portafogli utenti calcolata",
      description:
        "Serie temporale della spesa pacchetti su portafogli utenti restituita",
    },
    errors: {
      unauthorized: {
        title: "Autenticazione richiesta",
        description: "Accedi per continuare",
      },
      forbidden: {
        title: "Accesso negato",
        description: "Accesso all'amministratore richiesto",
      },
      server: { title: "Errore del server", description: "Query fallito" },
      unknown: {
        title: "Errore sconosciuto",
        description: "Si è verificato un errore imprevisto",
      },
      validation: {
        title: "Convalida fallita",
        description: "Parametri della richiesta non validi",
      },
      notFound: {
        title: "Account o sessione non trovati",
        description: "Account o sessione non trovati",
      },
      conflict: { title: "Conflitto", description: "Conflitto" },
      network: {
        title: "Errore di rete",
        description: "La richiesta di rete è fallita",
      },
      unsavedChanges: {
        title: "Modifiche non salvate",
        description: "Salvare le modifiche prima",
      },
    },
  },
};
