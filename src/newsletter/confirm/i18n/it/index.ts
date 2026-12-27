import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  category: "Newsletter",
  tags: {
    newsletter: "Newsletter",
  },
  token: {
    label: "Codice di conferma",
    description: "Il codice nel link dell’email di benvenuto",
    placeholder: "Incolla il codice ricevuto via email",
  },
  response: {
    alreadyConfirmed: "Link già utilizzato",
    creditBonus: "Stato del bonus della newsletter",
    balance: "Saldo crediti disponibile",
    confirmed: "Confermato",
    email: "Email",
    bonusCredits: "Crediti bonus al mese",
  },
  post: {
    title: "Conferma l’email per la newsletter",
    titleShort: "Conferma l’email",
    description:
      "Conferma il tuo indirizzo email per completare l’iscrizione alla newsletter.",
    errors: {
      validation: {
        title: "Codice non valido",
        description: "Il codice di conferma manca o non è nel formato corretto",
      },
      notFound: {
        title: "Link scaduto o non valido",
        description:
          "Il link di conferma non è valido. Iscriviti di nuovo per riceverne uno nuovo.",
      },
      unauthorized: {
        title: "Autenticazione richiesta",
        description: "Accedi per continuare",
      },
      forbidden: {
        title: "Accesso negato",
        description: "Accesso non consentito",
      },
      internal: {
        title: "Conferma non riuscita",
        description:
          "Qualcosa è andato storto dal nostro lato. Riprova con il link.",
      },
    },
    success: {
      title: "Email confermata",
      description: "Iscrizione alla newsletter confermata",
    },
  },
  widget: {
    bonusActive:
      "La tua quota mensile include {{bonusCredits}} crediti bonus per la newsletter.",
    bonusUnavailable:
      "Questo mese il tuo account non può ricevere il bonus della newsletter.",
    bonusGuest:
      "Il bonus della newsletter è previsto per gli account idonei. Accedi con questo indirizzo email per controllare i tuoi crediti.",
    bonusOtherAccount:
      "Puoi verificare il bonus della newsletter dall’account associato a questa iscrizione.",
    bonusCheckBalance:
      "Controlla i tuoi crediti per vedere se il bonus è stato applicato.",
    availableBalance: "Saldo disponibile: {{balance}} crediti.",
    heroTitle: "Conferma l’iscrizione alla newsletter",
    heroDescription:
      "Conferma il tuo indirizzo email per completare l’iscrizione alla newsletter.",
    confirmButton: "Conferma la mia email",
    confirming: "Conferma in corso…",
    confirmedTitle: "Iscrizione alla newsletter confermata",
    confirmedDescription:
      "Questo link è già stato usato per confermare l’iscrizione alla newsletter.",
    startChatting: "Inizia a chattare",
  },
};
