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
      "Azione richiesta: sposta il tuo piano {{appName}} entro il {{deadline}}",
    subjectPastDue:
      "Azione richiesta: il rinnovo {{appName}} non è andato a buon fine. Sposta il piano ora",
    subjectNoDate:
      "Azione richiesta: sposta il tuo piano {{appName}} per tenerlo",
    previewText:
      "Pagamenti con carta fermi. Un clic sposta il tuo piano {{planName}}. I crediti restano.",
    headline: "Pagamenti con carta fermi. Sposta il piano per tenerlo.",
    greeting: "Ciao {{privateName}},",
    intro:
      "Il nostro gestore dei pagamenti con carta ha smesso di incassare per noi, quindi sposta il tuo piano {{planName}} con un clic entro il {{deadline}}. Altrimenti il piano termina il {{deadline}} e i tuoi crediti restano sul tuo account.",
    introPastDue:
      "Il nostro gestore dei pagamenti con carta ha smesso di incassare per noi, per questo il tuo ultimo rinnovo non è andato a buon fine. Sposta il tuo piano {{planName}} con un clic adesso, altrimenti termina e sul tuo account restano solo i crediti.",
    introNoDate:
      "Il nostro gestore dei pagamenti con carta ha smesso di incassare per noi, quindi sposta il tuo piano {{planName}} con un clic per tenerlo. Altrimenti il piano termina con il periodo già pagato e i tuoi crediti restano sul tuo account.",
    carry:
      "Spostare addebita subito un mese intero, anche se hai appena pagato. Non perdi nulla: quel mese si aggiunge dopo la fine di quello attuale, quindi il tuo piano dura fino al {{newEnd}}.",
    carryYear:
      "Spostare addebita subito un anno intero, anche se hai appena pagato. Non perdi nulla: quell'anno si aggiunge dopo la fine di quello attuale, quindi il tuo piano dura fino al {{newEnd}}.",
    carryNoDate:
      "Spostare addebita subito un mese intero, anche se hai appena pagato. Non perdi nulla: quel mese si aggiunge dopo la fine di quello attuale.",
    carryNoDateYear:
      "Spostare addebita subito un anno intero, anche se hai appena pagato. Non perdi nulla: quell'anno si aggiunge dopo la fine di quello attuale.",
    carryPastDue:
      "Spostare addebita subito un mese, e il tuo piano dura un mese intero da quel giorno.",
    carryPastDueYear:
      "Spostare addebita subito un anno, e il tuo piano dura un anno intero da quel giorno.",
    cta: "Sposta il mio piano",
    methods: "Carta o crypto: scegli al passo successivo.",
    reassurance:
      "Stesso piano, stesso prezzo. I giorni già pagati restano tuoi. Non paghi mai due volte, e ogni credito sul tuo account è al sicuro.",
    stance:
      "A loro un'AI che risponde liberamente non piace. A noi sì. E anche a te.",
    help: "Domande? Rispondi a questa mail. Ogni risposta la legge una persona.",
    signoff: "Grazie di essere dalla nostra parte,\nIl team di {{appName}}",
  },
};
