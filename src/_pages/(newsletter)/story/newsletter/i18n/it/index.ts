import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  emailPlaceholder: "Inserisci la tua email",
  page: {
    eyebrow: "La newsletter di {{appName}}",
    title: "Una email al mese. Solo quello che è cambiato.",
    description:
      "Una email al mese da {{appName}}: nuovi modelli IA senza censura e tradizionali, novità della piattaforma e prompt che funzionano.",
    subtitle: "Nuovi modelli, nuove funzionalità, prompt che funzionano.",
    heroDescription:
      "Nuovi modelli il giorno stesso in cui escono, funzionalità che vale la pena conoscere, configurazioni che portano davvero risultati. Una volta al mese. Ti disiscrivi con un clic.",
    invalidEmail: {
      title: "E-mail non valida",
      description: "Quell'indirizzo non sembra giusto. Controllalo e riprova.",
    },
    emailProvided: {
      title: "Gestisci l'abbonamento",
      description:
        "Modifica le impostazioni della newsletter o disiscriviti quando vuoi.",
    },
    unsubscribeText: "Vuoi uscire?",
    unsubscribeLink: "Disiscriviti qui",
    privacyNote: "Niente spam. Il tuo indirizzo non lo diamo a nessuno. Mai.",
    cta: {
      title: "Ricevi il prossimo numero.",
      description: "Una email al mese. Zero riempitivi.",
      subscribeButton: "Iscriviti",
    },
    benefits: {
      title: "Cosa trovi nella tua casella di posta",
      subtitle: "Quattro cose. Nient'altro.",
      benefit1: {
        title: "Nuovi modelli, per primi",
        description:
          "Ogni modello che aggiungiamo: in cosa è bravo, quanto costa, quando sceglierlo.",
      },
      benefit2: {
        title: "Funzionalità appena rilasciate",
        description: "Quello che è cambiato, perché importa, come usarlo oggi.",
      },
      benefit3: {
        title: "Prompt che funzionano",
        description:
          "Configurazioni e skill reali che portano risultati: copiale, adattale, usale.",
      },
      benefit4: {
        title: "Offerte solo per gli iscritti",
        description: "Sconti e accesso anticipato prima di chiunque altro.",
      },
    },
    frequency: {
      title: "Mensile. Tutto qui.",
      description:
        "Una email al mese. Disiscriviti quando vuoi: un clic, nessuna domanda.",
    },
  },
  subscription: {
    unsubscribe: {
      title: "Disiscriviti",
      confirmButton: "Conferma la disiscrizione",
      success: "Iscrizione annullata",
      error: "Impossibile annullare l’iscrizione",
    },
  },
  unsubscribe: {
    page: {
      title: "Disiscrizione alla newsletter",
      description: "Ci dispiace vederti andare.",
      subtitle: "Gestisci l’iscrizione alla newsletter",
      emailProvided: {
        title: "Conferma la disiscrizione",
        description: "Vuoi davvero disiscriverti dalla nostra newsletter?",
      },
      unsubscribeButton: "Disiscriviti",
      subscribeText: "Hai cambiato idea?",
      subscribeLink: "Iscriviti di nuovo",
      info: {
        title: "Che cosa succede",
        description: "Ecco cosa devi sapere sulla disiscrizione:",
        immediate: {
          title: "Effetto immediato",
          description:
            "Non riceverai più le email della newsletter, da subito.",
        },
        resubscribe: {
          title: "Puoi tornare quando vuoi",
          description: "Se cambi idea, puoi sempre iscriverti di nuovo.",
        },
      },
      alternatives: {
        title: "Prima di andare",
        description: "Valuta queste alternative:",
        subscribe: "Cambia piuttosto la frequenza delle email",
        contact: "Scrivici il tuo feedback",
      },
    },
  },
};
