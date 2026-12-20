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
    confirmed: "Confermato",
    email: "Email",
    bonusCredits: "Crediti bonus al mese",
  },
  post: {
    title: "Conferma l’email per la newsletter",
    titleShort: "Conferma l’email",
    description:
      "Conferma un indirizzo newsletter con il codice dell'email di benvenuto. Attiva il bonus mensile di crediti gratis.",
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
      description: "Il bonus si applica al tuo account gratuito",
    },
  },
  widget: {
    heroTitle: "Un clic. +{{bonusCredits}} crediti ogni mese.",
    heroDescription:
      "Conferma l’indirizzo. Se hai un account gratuito, il bonus si aggiunge subito ai tuoi crediti.",
    confirmButton: "Conferma la mia email",
    confirming: "Conferma in corso…",
    confirmedTitle:
      "Email confermata. +{{bonusCredits}} crediti al mese sul tuo account gratuito.",
    confirmedDescription:
      "Hai già effettuato l’accesso? Il bonus è già nel tuo saldo gratuito e si rinnova ogni mese finché resti iscritto. Se non hai un account, registrati gratis in questo browser per attivarlo.",
    startChatting: "Inizia a chattare",
  },
};
