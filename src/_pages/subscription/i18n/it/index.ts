import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  buyHeading: "Piani e pacchetti di crediti",
  subscription: {
    title: "Crediti e abbonamento",
    description: "Gestisci i crediti e il tuo abbonamento mensile",
    backToChat: "Torna alla chat",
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
      description:
        "Il tuo abbonamento è stato annullato. Puoi riattivarlo in qualsiasi momento per ricevere di nuovo i crediti mensili.",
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
    balance: {
      title: "Saldo dei crediti",
      description:
        "Crediti disponibili per chattare con {{modelCount}} modelli IA",
      credit: "{{count}} credito",
      credits: "{{count}} crediti",
      nextExpiration: "Prossima scadenza",
      expiring: {
        title: "Crediti dell’abbonamento",
        description: "Inclusi nel piano mensile",
      },
      permanent: {
        title: "Crediti senza scadenza",
        description: "I crediti acquistati in pacchetti non scadono mai",
      },
      free: {
        title: "Crediti mensili gratuiti",
        description:
          "Senza un account puoi usare fino a {{guest}} crediti gratuiti al mese. Fino a {{signedIn}} crediti gratuiti al mese con un account verificato, o fino a {{max}} con il bonus della newsletter.",
      },
      earned: {
        title: "Crediti guadagnati",
        description: "Guadagna invitando amici →",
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
        description:
          "Tariffe aggiornate per modello generate dal catalogo (già comprensive del nostro ricarico del {{markupRange}}% sul costo del fornitore in base al percorso). I modelli OpenRouter addebitano il costo reale più il ricarico di percorso. Apri un modello per i prezzi per token.",
        models: {
          title: "Modelli IA (per messaggio)",
          gpt4: "GPT-4",
          claude: "Claude Sonnet",
          gpt35: "GPT-3.5",
          llama: "Llama 3",
          cost: "{{count}} crediti",
          showLegacy: "Mostra i modelli precedenti",
          hideLegacy: "Nascondi i modelli precedenti",
          free: "Gratis",
          approxCost: "~crediti",
          legacyBadge: "Precedente",
          types: {
            text: "Chat",
            tts: "Da testo a voce",
            stt: "Da voce a testo",
            image: "Generazione di immagini",
            audio: "Generazione di musica",
            video: "Generazione di video",
          },
        },
        features: {
          title: "Funzionalità",
          braveSearchLabel: "Brave Search (per ricerca)",
          mojeekSearchLabel: "Mojeek Search (per ricerca)",
          yepSearchLabel: "Yep Search (per ricerca)",
          kagiSearchLabel: "Kagi Search (per ricerca)",
          fetchUrlLabel: "Ottieni il testo di una pagina web (per richiesta)",
          costFormat: "{{value}} {{unit}}",
          creditsUnit: "crediti",
        },
      },
      cta: {
        title: "Accedi a tutti i modelli",
        description:
          "Crediti mensili per tutti i {{modelCount}} modelli. Puoi ricaricare in qualsiasi momento con un pacchetto.",
        button: "Abbonati",
      },
    },
    buy: {
      signInRequired: {
        title: "Accedi al tuo account",
        description:
          "Accedi o crea un account per acquistare crediti o abbonarti.",
      },
      provider: {
        stripe: {
          description: "Carte di credito e debito",
        },
        nowpayments: {
          description: "Criptovalute",
        },
        cryptoMinimumPacks:
          "Per pagare in criptovalute devi acquistare almeno {{minPacks}} pacchetti di crediti ({{minValue}}) per raggiungere l’importo minimo della transazione.",
      },
      subscription: {
        badge: "Più conveniente",
        title: "Abbonamento mensile",
        description:
          "{{subPrice}} al mese per {{subCredits}} crediti mensili, validi per tutti i {{modelCount}} modelli IA",
        perMonth: "/mese",
        perYear: "/anno",
        features: {
          credits: "{{count}} crediti al mese",
          expiry: "Accedi a tutti i {{modelCount}} modelli IA",
          bestFor: "Per chi usa l’IA regolarmente",
        },
        button: "Abbonati ora",
        buttonAlreadySubscribed: "Abbonamento già attivo",
      },
      pack: {
        title: "Pacchetti di crediti extra",
        description: "Ricarica il tuo piano. I crediti non scadono mai.",
        badge: "Ricarica",
        perPack: "/pacchetto",
        quantity: "Quantità",
        total: "{{count}} crediti",
        features: {
          credits: "{{count}} crediti per pacchetto",
          permanent: "Nessuna scadenza",
          expiry: "Nessuna scadenza",
          bestFor: "Per chi usa l’IA intensamente e ha bisogno di più crediti",
        },
        button: {
          submit: "Acquista il pacchetto",
        },
        totalPrice: "Totale: {{price}}",
        pack: "Pacchetto",
        packs: "Pacchetti",
      },
    },
    history: {
      title: "Storico delle transazioni",
      description: "Le tue ultime transazioni in crediti",
      empty: {
        title: "Nessuna transazione",
        description: "Qui vedrai lo storico delle tue transazioni in crediti",
      },
      balance: "Saldo: {{count}}",
      loadMore: "Carica altre transazioni",
      types: {
        purchase: "Acquisto",
        subscription: "Abbonamento",
        usage: "Utilizzo",
        expiry: "Scadenza",
        free_tier: "Piano gratuito",
        monthly_reset: "Rinnovo mensile",
        free_grant: "Assegnazione di crediti gratuiti",
        free_reset: "Rinnovo dei crediti gratuiti",
        refund: "Rimborso",
        transfer: "Trasferimento",
        other_devices: "Spesa da altri dispositivi",
        referral_earning: "Guadagno da inviti",
        referral_payout: "Pagamento dei guadagni da inviti",
      },
    },
    tabs: {
      overview: "Panoramica",
      buy: "Acquista crediti",
      adminBuy: "Gestisci crediti",
      billing: "Fatturazione",
      history: "Storico",
      plans: "Piani",
      remote: "Sincronizzazione cloud",
    },
    admin: {
      title: "Crediti e limiti",
      description:
        "Gestisci le assegnazioni di crediti e i limiti di utilizzo di questa istanza",
      allocate: {
        title: "Assegna crediti",
        description:
          "Aggiungi crediti a qualsiasi account. I crediti limitano la spesa per l’IA. Se gestisci la tua istanza, imposta qui il budget che vuoi consentire.",
        howItWorks: {
          title: "Come funzionano i limiti di credito",
          freePool: {
            title: "Crediti gratuiti condivisi",
            description:
              "Tutti gli utenti attingono alla stessa riserva di crediti gratuiti, che si rinnova ogni mese. Imposta l’importo nelle impostazioni dell’ambiente.",
          },
          bonus: {
            title: "Crediti bonus per utente",
            description:
              "I crediti bonus non scadono e si sommano ai crediti gratuiti condivisi. Usali per dare a singoli utenti più margine di utilizzo.",
          },
          apiKeys: {
            title: "Rimuovi tutti i limiti",
            description:
              "Configura le tue chiavi API per i modelli linguistici nelle impostazioni per usare l’IA senza crediti. Anche ogni utente può usare la propria chiave API.",
          },
        },
      },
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
      canceled: {
        title: "Pagamento annullato",
        subscription:
          "Il pagamento dell’abbonamento è stato annullato. Puoi riprovare quando vuoi.",
        credits:
          "Il pagamento del pacchetto è stato annullato. Puoi riprovare quando vuoi.",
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
    history: {
      title: "Storico dei crediti | {{appName}}",
      description:
        "Tutti i crediti in entrata e in uscita: acquisti, assegnazioni mensili, guadagni da inviti e costo di ogni chat.",
    },
  },
  payment: {
    success: {
      title: "Pagamento riuscito",
      subscription:
        "Il tuo abbonamento è attivo. Ricevi {{subCredits}} crediti al mese da spendere su tutti i {{modelCount}} modelli.",
      credits: "Hai acquistato il pacchetto. I crediti non scadono mai.",
    },
    canceled: {
      title: "Pagamento annullato",
      subscription:
        "Il pagamento dell’abbonamento è stato annullato. Puoi riprovare quando vuoi.",
      credits:
        "Il pagamento del pacchetto è stato annullato. Puoi riprovare quando vuoi.",
    },
  },
};
