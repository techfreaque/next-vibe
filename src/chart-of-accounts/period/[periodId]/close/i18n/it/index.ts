import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  checklist: {
    title: "Lista di chiusura",
    bank: "Movimenti bancari da riconciliare",
    bills: "Fatture fornitori da verificare",
    drafts: "Scritture contabili in bozza",
    vat: "Aliquote IVA anomale",
    vatUnavailable: "Nessun dato per verificare le aliquote IVA",
    vatScope:
      "Contabilità · Aliquote delle fatture di vendita contabilizzate con data di fornitura registrata.",
    accountant: "Responsabile · Contabilità",
    openRecord: "Apri {{reference}}",
    more: "Restano {{count}} registrazioni. Completa quelle visibili e aggiorna la lista.",
    backToChecklist: "Torna alla lista di controllo della chiusura",
    refresh: "Aggiorna i controlli",
    accruals: "Verifica le scritture di competenza",
    accrualEvidence: "Evidenza della verifica di competenza",
    accrualHelp:
      "Inserisci il riferimento della carta di lavoro o della scrittura contabile. Se non servono rettifiche di competenza, indica il motivo.",
    statutory: "Approvazioni di legge",
    statutoryHelp:
      "La contabilità verifica e approva le dichiarazioni separatamente. Il blocco documenta il controllo contabile.",
    receipt: "Registro di blocco del periodo",
    actor: "Bloccato da",
    time: "Bloccato il (UTC)",
    lockButton: "Blocca periodo",
    lockHelp:
      "Il blocco impedisce di aggiungere o modificare scritture con queste date. Un amministratore o il titolare dell’azienda può riaprire un periodo con un blocco ordinario.",
    adminOnly:
      "Un amministratore o il titolare dell’azienda deve confermare la verifica e bloccare il periodo.",
    reviewAccess:
      "La contabilità, gli amministratori e il titolare dell’azienda possono consultare la lista.",
    conflict: "Impossibile bloccare il periodo",
    blocked: "Risolvi le voci aperte e aggiorna la lista prima del blocco.",
    stale: "Il periodo è cambiato. Aggiorna la lista e ripeti la verifica.",
  },
  post: {
    title: "Chiudi periodo",
    titleShort: "Chiudi periodo",
    description:
      "Controlla la lista di chiusura e blocca il periodo contabile.",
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
          "Per bloccare il periodo serve un amministratore o il titolare dell’azienda.",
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
