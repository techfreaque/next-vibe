import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  category: "Pagamenti",
  tag: "Avviso di trasferimento piano",

  post: {
    title: "Avviso di trasferimento piano",
    titleShort: "Avviso trasferimento",
    description:
      "Mail unica a ogni abbonato con carta: trasferire il piano al nuovo fornitore di pagamento. La prova elenca i destinatari e genera un'anteprima. Un invio reale scrive a ogni utente una sola volta e resta bloccato finché il nuovo fornitore non è attivo.",
    container: {
      title: "Avviso di trasferimento piano",
      description:
        "Abbonati con carta (attivi, in prova, con pagamento scaduto, in chiusura a fine periodo) non ancora contattati",
    },
    fields: {
      dryRun: {
        label: "Prova",
        description:
          "Elenca i destinatari e genera un'anteprima. Non invia nulla.",
      },
      reminder: {
        label: "Promemoria di rinnovo",
        description:
          "Invia un promemoria nelle 72 ore prima del rinnovo o durante il periodo di tolleranza.",
      },
      batchSize: {
        label: "Dimensione del lotto",
        description:
          "Numero massimo di mail in questo invio (limitato anche dal budget orario)",
      },
      hourlyCap: {
        label: "Limite orario",
        description:
          "Numero massimo di mail della piattaforma all'ora, contando tutte le mail (limite della casella: 500)",
      },
      previewLocale: {
        label: "Lingua dell'anteprima",
        description: "Genera la mail in questa lingua",
      },
      testRecipient: {
        label: "Destinatario di test",
        description:
          "Invia la mail vera solo a questo indirizzo. Senza controllo del provider attivo, nessuno viene segnato come avvisato.",
      },
    },
    response: {
      providerLive: "Nuovo fornitore attivo",
      targetProvider: "Nuovo fornitore",
      totalRecipients: "Abbonati con carta",
      alreadyNotified: "Già contattati",
      pending: "Da contattare",
      planNotSupported: "Piano non offerto dal nuovo fornitore (saltato)",
      hourlyBudget: "Budget orario rimasto",
      sent: "Inviate",
      failed: "Non riuscite",
      byLocale: "Per lingua",
      locale: "Lingua",
      count: "Numero",
      recipients: "Destinatari di questo invio",
      userId: "Utente",
      email: "Email",
      status: "Stato",
      deadline: "Scadenza",
      testSentTo: "Test inviato a",
      previewSubject: "Oggetto anteprima",
      previewHtml: "HTML anteprima",
    },
    widget: {
      dryRunBadge: "Prova",
      liveBadge: "Invio reale",
      notLive:
        "Il nuovo fornitore non è ancora attivo. Un invio reale viene rifiutato.",
      run: "Avvia",
      noRecipients: "Non resta nessuno da contattare.",
    },
    errors: {
      reminderDisabled:
        "Attiva SUBSCRIPTION_SWITCH_REMINDER_EMAIL_ENABLED dopo aver verificato l’email di prova.",
      notLive: {
        title: "Nuovo fornitore non attivo",
        description:
          "Imposta SUBSCRIPTION_SWITCH_PROVIDER e SUBSCRIPTION_SWITCH_ENABLED=true e verifica che il fornitore accetti pagamenti prima di inviare.",
      },
      validation: {
        title: "Richiesta non valida",
        description: "Controlla i campi e riprova.",
      },
      unauthorized: {
        title: "Accesso richiesto",
        description: "Solo per admin.",
      },
      forbidden: {
        title: "Non consentito",
        description: "Solo per admin.",
      },
      server: {
        title: "Invio non riuscito",
        description: "L'invio degli avvisi non è riuscito. Controlla i log.",
      },
      unknown: {
        title: "Errore imprevisto",
        description: "È successo qualcosa di imprevisto.",
      },
    },
    success: {
      title: "Invio completato",
      description: "I numeri sono qui sotto.",
    },
  },

  emailTemplate: {
    name: "Avviso di trasferimento piano",
    description:
      "Mail unica che chiede agli abbonati con carta di trasferire il piano al nuovo fornitore di pagamento",
    category: "Abbonamenti",
    preview: {
      privateName: {
        label: "Nome",
        description: "Nome dell'abbonato",
      },
      planName: {
        label: "Piano",
        description: "Nome del piano",
      },
      deadline: {
        label: "Scadenza",
        description: "Ultimo giorno del periodo pagato",
      },
    },
  },

  email: {
    subject:
      "Importante sul tuo piano {{planName}}: cambia gestore dei pagamenti",
    subjectPastDue:
      "Importante sul tuo piano {{planName}}: rinnovo non riuscito, cambia gestore dei pagamenti",
    subjectNoDate:
      "Importante sul tuo piano {{planName}}: cambia gestore dei pagamenti",
    previewText:
      "Il tuo piano {{planName}} resta attivo se cambi gestore dei pagamenti. I tuoi crediti restano sul tuo account.",
    previewTextPastDue:
      "Paga con il nuovo gestore e il tuo piano {{planName}} riparte subito.",
    headline: "Cambia gestore dei pagamenti e tieni il tuo piano",
    greeting: "Ciao {{privateName}},",
    intro:
      "Il nostro gestore dei pagamenti con carta non elabora più pagamenti per {{appName}}. Per tenere il tuo piano {{planName}}, passa al nuovo gestore entro il {{deadline}}. Fino ad allora il periodo già pagato prosegue normalmente. Senza il cambio il piano termina il {{deadline}}. I tuoi crediti restano sul tuo account.",
    introPastDue:
      "Il nostro gestore dei pagamenti con carta non elabora più pagamenti per {{appName}}, per questo il tuo ultimo rinnovo non è riuscito. Cambia gestore ora per tenere il tuo piano {{planName}}. Altrimenti termina.",
    introNoDate:
      "Il nostro gestore dei pagamenti con carta non elabora più pagamenti per {{appName}}. Passa al nuovo gestore per tenere il tuo piano {{planName}}. Senza il cambio termina con il periodo pagato. I tuoi crediti restano sul tuo account.",
    carry:
      "Con il cambio si aggiunge un altro mese del tuo piano per {{amount}}, addebitato quando confermi il pagamento. Si aggiunge dopo il periodo già pagato, quindi il tuo piano dura fino al {{newEnd}}. Non paghi mai due volte lo stesso periodo.",
    carryYear:
      "Con il cambio si aggiunge un altro anno del tuo piano per {{amount}}, addebitato quando confermi il pagamento. Si aggiunge dopo il periodo già pagato, quindi il tuo piano dura fino al {{newEnd}}. Non paghi mai due volte lo stesso periodo.",
    carryNoDate:
      "Con il cambio si aggiunge un altro mese del tuo piano per {{amount}}, addebitato quando confermi il pagamento. Si aggiunge dopo il periodo già pagato. Non paghi mai due volte lo stesso periodo.",
    carryNoDateYear:
      "Con il cambio si aggiunge un altro anno del tuo piano per {{amount}}, addebitato quando confermi il pagamento. Si aggiunge dopo il periodo già pagato. Non paghi mai due volte lo stesso periodo.",
    carryPastDue:
      "Con il cambio vengono addebitati {{amount}} per un mese, e il tuo piano dura un mese intero da quel giorno.",
    carryPastDueYear:
      "Con il cambio vengono addebitati {{amount}} per un anno, e il tuo piano dura un anno intero da quel giorno.",
    cta: "Cambia gestore e tieni il mio piano",
    methods: "Puoi scegliere tra carta e crypto.",
    reassurance:
      "Stesso piano, stesso prezzo. I giorni già pagati vengono riportati per intero. I tuoi crediti restano sul tuo account.",
    reassurancePastDue:
      "Stesso piano, stesso prezzo. Ricevi i crediti del nuovo mese appena il pagamento è confermato.",
    help: "Domande? Rispondi semplicemente a questa e-mail. Il nostro supporto ti aiuta di persona.",
    signoff:
      "Ci scusiamo per il lavoro in più e ti ringraziamo per la comprensione.\nIl team di {{appName}}",
  },
};
