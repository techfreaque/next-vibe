import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  plansPage: {
    other: "Altri metodi di pagamento",
    benefits:
      "Ricevi più crediti ogni mese, acquista pacchetti senza scadenza e usa l’API. Puoi usare lo stesso saldo per chattare, anche con modelli senza censura, e per le funzioni di immagini, video e voce disponibili.",
    renews: "Si rinnova il {{date}} a {{price}}.",
    renewsOn: "Si rinnova il {{date}}.",
    ends: "Termina il {{date}}. Non ti addebiteremo altro.",
    chatBack: "Torna alla tua chat",
    chatUnsent: "Quello che hai scritto è ancora lì. Devi solo inviarlo.",
  },
  buyHeading: "Piani e pacchetti di crediti",
  subscription: {
    title: "Crediti e abbonamento",
    description: "Gestisci i crediti e il tuo abbonamento mensile",
    billingInterval: "Frequenza di fatturazione",
    currentPeriodStart: "Inizio del periodo in corso",
    nextBillingDate: "Prossima data di fatturazione",
    endsOn: "L’abbonamento termina il",
    canceledOn: "Annullato il",
    endedOn: "Terminato il",
    cancellation: {
      title: "Disdetta programmata",
      description:
        "Il tuo abbonamento terminerà il {{date}}. Fino ad allora potrai continuare a usarlo.",
    },
    canceled: {
      title: "Abbonamento annullato",
    },
    manage: {
      stripe: {
        button: "Gestisci l’abbonamento",
      },
      nowpayments: {
        button: "Vedi i dettagli dell’abbonamento",
        info: "Gestisci il tuo abbonamento via email. Troverai nella posta i link di pagamento e i dettagli inviati da NOWPayments.",
      },
      portal: {
        error: "Impossibile aprire il portale di fatturazione. Riprova.",
      },
    },
    overview: {
      howItWorks: {
        title: "Come funzionano i crediti",
        description:
          "Un unico saldo per tutti i modelli. Inizia con i crediti gratuiti o scegli un piano a pagamento.",
        expiring: {
          title: "Piani mensili",
          description:
            "Piani da {{minPrice}} a {{maxPrice}} al mese, fino a {{maxCredits}} crediti. Tutti i {{modelCount}} modelli inclusi.",
        },
        permanent: {
          title: "Pacchetti di crediti",
          description:
            "Puoi comprare pacchetti di crediti solo con un abbonamento attivo. Ogni pacchetto costa {{packPrice}} e aggiunge {{packCredits}} crediti che non scadono.",
        },
        free: {
          title: "Crediti gratuiti",
          description:
            "Senza un account puoi usare fino a {{guest}} crediti gratuiti al mese. Fino a {{signedIn}} crediti gratuiti al mese con un account verificato, o fino a {{max}} con il bonus della newsletter. I crediti gratuiti non danno accesso alle chiavi API né all’acquisto di pacchetti.",
        },
      },
      plans: {
        title: "Piani di abbonamento",
        chooseLink: "Confronta e acquista i piani",
        perMonth: "{{price}} / mese",
        creditsPerMonth: "{{credits}} crediti / mese",
        perYear: "Fatturazione annuale: {{price}} all’anno",
      },
      costs: {
        title: "Quanto costa",
        features: {
          title: "Funzionalità",
          braveSearchLabel: "Brave Search (per ricerca)",
          mojeekSearchLabel: "Mojeek Search (per ricerca)",
          yepSearchLabel: "Yep Search (per ricerca)",
          kagiSearchLabel: "Kagi Search (per ricerca)",
          fetchUrlLabel: "Ottieni il testo di una pagina web (per richiesta)",
        },
      },
    },
    tabs: {
      overview: "Panoramica",
      buy: "Acquista crediti",
      history: "Storico",
      plans: "Piani",
    },
    purchaseSuccess: {
      planHeadline: "Il tuo piano è attivo",
      packHeadline: "I tuoi crediti sono arrivati",
      plan: "Piano",
      credits: "Crediti",
      creditsMonthly: "{{credits}} crediti ogni mese",
      creditsAdded: "Già nel tuo saldo",
      creditsPending: "In arrivo tra pochi secondi",
      renewsOn: "Si rinnova il",
      activeUntil: "Attivo fino al",
      balance: "Il tuo saldo",
      reminder:
        "Ti avvisiamo via e-mail {{days}} giorni prima di ogni rinnovo.",
      startChatting: "Inizia a chattare",
      manage: "Gestisci abbonamento",
    },
    payment: {
      success: {
        title: "Pagamento riuscito",
        subscription:
          "Il tuo abbonamento è attivo. I crediti saranno disponibili a breve.",
        credits:
          "Hai acquistato il pacchetto. I crediti saranno disponibili a breve.",
      },
    },
  },
  meta: {
    category: "Prezzi",
    imageAlt: "Prezzi di {{appName}}: crediti per tutti i modelli IA",
    keywords:
      "prezzi chat IA, prezzi IA senza censura, IA a pagamento per messaggio, crediti IA, {{appName}}",
    overview: {
      title: "Abbonamento e prezzi IA senza censura | {{appName}}",
      heading: "Abbonamento e prezzi IA senza censura",
      description:
        "Fino a {{freeCredits}} crediti gratis al mese, senza carta. Piani da {{subPrice}} ({{subCredits}} a {{maxCredits}} crediti) per {{modelCount}} modelli IA senza censura e top.",
    },
    buyCredits: {
      title: "Piani e pacchetti di crediti | {{appName}}",
      description:
        "Piani da {{subPrice}} per {{subCredits}} crediti al mese. Per acquistare pacchetti di crediti serve un abbonamento attivo.",
    },
    prices: {
      title: "Prezzi dei modelli di IA | {{appName}}",
      description:
        "Quanto costa in crediti ognuno dei {{modelCount}} modelli di IA: chat, immagini, video, musica e voce. {{subCredits}} crediti al mese da {{subPrice}}.",
    },
    history: {
      title: "Storico dei crediti | {{appName}}",
      description:
        "Tutti i crediti in entrata e in uscita: acquisti, assegnazioni mensili, guadagni da inviti e costo di ogni chat.",
    },
  },
};
