import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  post: {
    title: "Chiudi periodo",
    titleShort: "Chiudi periodo",
    description:
      "Chiude un periodo contabile dopo aver registrato o rimosso tutte le scritture in bozza.",
    periodId: {
      label: "Periodo contabile",
      description: "Scegli il periodo aperto da chiudere",
      placeholder: "Scegli un periodo",
    },
    errors: {
      unauthorized: {
        title: "Accesso richiesto",
        description: "Effettua l’accesso per continuare",
      },
      validation: {
        title: "Errore di validazione",
        description: "Seleziona un periodo contabile valido",
      },
      forbidden: {
        title: "Accesso negato",
        description:
          "Per chiudere un periodo contabile è necessario il ruolo di contabile",
      },
      server: {
        title: "Errore del server",
        description: "Impossibile chiudere il periodo",
      },
      unknown: {
        title: "Errore imprevisto",
        description: "Si è verificato un errore imprevisto",
      },
      conflict: {
        title: "Scritture in bozza presenti",
        description:
          "Tutte le scritture di prima nota devono essere registrate prima della chiusura",
      },
      network: {
        title: "Errore di rete",
        description: "Impossibile raggiungere il server",
      },
      notFound: {
        title: "Non trovato",
        description: "Periodo contabile non trovato",
      },
      unsavedChanges: {
        title: "Modifiche non salvate",
        description: "Ci sono modifiche non salvate",
      },
    },
    success: {
      title: "Periodo chiuso",
      description: "Il periodo contabile è stato chiuso",
    },
    widget: {
      closeNamed: "Chiudi {{name}}",
      draftCount: "Scritture in bozza",
      reviewDrafts: "Verifica le bozze",
      checkingPeriod: "Verifica dei dettagli del periodo…",
      checkingDrafts: "Controllo delle scritture in bozza…",
      previewFailed: "Impossibile caricare i dettagli del periodo",
      draftCheckFailed: "Impossibile verificare le scritture in bozza",
      alreadyClosedTitle: "Periodo già chiuso",
      alreadyClosedMessage:
        "Questo periodo contabile è già chiuso. Non sono necessarie altre azioni.",
      notOpenTitle: "Impossibile chiudere il periodo",
      notOpenMessage:
        "È possibile chiudere solo un periodo contabile aperto. I periodi bloccati non possono essere chiusi di nuovo.",
      draftsBlocking:
        "In questo periodo sono ancora aperte {{count}} scritture in bozza. Registrale o eliminale prima della chiusura.",
      unbalancedWarning:
        "Dare e Avere registrati non quadrano per questo periodo. Controlla il bilancio di verifica e la revisione registrazioni prima di chiudere.",
      closedLabel: "Chiuso",
      failedLabel: "Non riuscito",
      confirmTitle: "Chiudere il periodo contabile?",
      confirmDescription:
        "Dopo la chiusura, solo un amministratore autorizzato può riaprire il periodo e consentire nuove scritture.",
      confirmButton: "Sì, chiudi periodo",
      cancelButton: "Annulla",
    },
  },
  title: "Chiudi periodo",
  description: "Chiudi un periodo contabile",
  category: "Piano dei conti",
  tag: "Periodo",
};
