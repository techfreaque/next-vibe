import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  post: {
    title: "Apri periodo contabile",
    titleShort: "Nuovo periodo",
    description:
      "Apri un periodo per iniziare a contabilizzare in quelle date.",
    companyId: {
      label: "Società",
      description: "Azienda per cui vuoi aprire il periodo",
      placeholder: "Scegli una società",
    },
    name: {
      label: "Nome del periodo",
      description: "Ad esempio, gennaio 2026",
      placeholder: "Gennaio 2026",
    },
    startDate: {
      label: "Data di inizio",
      description: "Data di inizio periodo",
      placeholder: "",
    },
    endDate: {
      label: "Data di fine",
      description: "Data di fine periodo",
      placeholder: "",
    },
    response: { id: "Periodo ID", name: "Nome" },
    errors: {
      unauthorized: {
        title: "Autenticazione richiesta",
        description: "Login richiesto",
      },
      validation: {
        title: "Errore di convalida",
        description: "Controlla le date di inizio e fine",
      },
      forbidden: {
        title: "Accesso negato",
        description: "Autorizzazioni insufficienti",
      },
      server: {
        title: "Errore del server",
        description: "Non è possibile creare il periodo",
      },
      unknown: {
        title: "Errore sconosciuto",
        description: "Si è verificato un errore imprevisto",
      },
      conflict: {
        title: "Date sovrapposte",
        description:
          "Scegli date che non si sovrappongano a un periodo esistente.",
      },
      network: {
        title: "Errore di rete",
        description: "Non è possibile raggiungere il server",
      },
      notFound: { title: "Non trovato", description: "Società non trovata" },
      unsavedChanges: {
        title: "Modifiche non salvate",
        description: "Hai modifiche non salvate",
      },
    },
    success: {
      title: "Periodo aperto",
      description: "Il periodo contabile è aperto.",
    },
    widget: {
      viewButton: "Periodo di visita",
      back: "Indietro",
    },
  },
  title: "Apri un periodo",
  description: "Aprire un nuovo periodo contabile",
  category: "Piano dei conti",
  tag: "Periodo",
};
