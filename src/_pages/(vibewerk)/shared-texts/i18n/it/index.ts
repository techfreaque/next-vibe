// oxlint-disable boilerplate/i18n-pattern -- replaces texts of other scopes, is none itself
import type { OwnScopeTexts } from "next-vibe/core/site/site-texts";

import type { SharedScopes } from "../../scopes";

/** The shared Italian texts in the words of this site: "Lei", and nothing about chat or
 * credits. */
export const translations = {
  env: {
    appDescription:
      "Piattaforma di IA per aziende ed enti pubblici. Costruisca i Suoi strumenti con parole Sue, sul Suo server o sul nostro.",
    group: {
      name: "Vibewerk",
    },
    error: {
      message: "Si è verificato un errore imprevisto. Ricarichi la pagina.",
      description: "Riprovi. Se il problema continua, ci scriva.",
    },
  },
  "chart-of-accounts/datev": {
    unsupported:
      "DATEV lavora con i piani dei conti tedeschi SKR03 e SKR04. Questa azienda ne usa un altro: consegni l’esportazione del giornale.",
    numbersTitle: "I numeri del Suo commercialista",
    numbersHint:
      "Chieda entrambi i numeri al Suo commercialista. Li inserisce una volta sola.",
    accountLengthHint:
      "Di solito sono 4. Ne scelga di più solo se lo dice il Suo commercialista.",
    accountsHint:
      "La Sua contabilità ha alcuni conti propri. Indichi una volta a quale conto DATEV va ciascuno. Se ha dubbi, chieda al commercialista.",
    missingNumbers: "Mancano i due numeri del Suo commercialista.",
    missingEuro:
      "Registrazioni senza importo in euro: {{count}}. Inserisca prima il cambio.",
    missingTooMany:
      "Sono troppe registrazioni per un solo file. Scelga un periodo più breve.",
    importSectionHint:
      "Ha ricevuto un file DATEV con scritture di chiusura o paghe? Lo controlli qui e lo registri.",
  },
  "messenger/providers/email/smtp-client": {
    components: {
      email: {
        tagline: "Lei dice cosa Le serve. L’IA costruisce lo strumento.",
        footer: {
          needHelp: "Serve aiuto?",
          helpText: "Serve aiuto? Ci scriva a",
          feedbackHook: "Il Suo parere ci aiuta a migliorare {{appName}}.",
          feedbackBody:
            "Ha trovato un errore, Le manca una funzione o ha un suggerimento? Ci scriva.",
        },
      },
    },
  },
  "vibe/agent/chat/threads/[threadId]/messages": {
    widget: {
      steps: {
        usedTools_one: "Controllato nel programma",
        usedTools_other: "Controllato nel programma",
        usedToolsIn_one: "Controllato nel programma",
        usedToolsIn_other: "Controllato nel programma",
      },
    },
  },
  "messenger/greeting": {
    hey: "Buongiorno,",
    heyNamed: "Buongiorno {{fullName}},",
    hi: "Buongiorno,",
    hiNamed: "Buongiorno {{fullName}},",
    hello: "Buongiorno,",
    helloNamed: "Buongiorno {{fullName}},",
  },
  "user/public/login": {
    title: "Accedi",
    description:
      "Nel Suo account vede a che punto è l’installazione e trova le Sue fatture.",
    actions: {
      submit: "Accedi",
      submitting: "Accesso in corso…",
    },
    fields: {
      email: {
        label: "Indirizzo e-mail",
        description: "L’indirizzo con cui ha creato l’account.",
        validation: {
          required: "Inserisca il Suo indirizzo e-mail.",
          invalid: "Inserisca un indirizzo e-mail valido.",
        },
      },
      password: {
        label: "Password",
        description: "La password scelta quando ha creato l’account.",
        help: "Inserisca la Sua password.",
        validation: {
          required: "Inserisca la Sua password.",
        },
      },
      rememberMe: {
        label: "Resta connesso",
      },
    },
    groups: {
      credentials: {
        description: "Inserisca i Suoi dati di accesso.",
      },
    },
    footer: {
      createAccount: "Non ha ancora un account? Lo crei",
    },
    twoFactorStep: {
      helper: "Inserisca il codice a 6 cifre della Sua app di autenticazione.",
      recoveryHelper:
        "Inserisca uno dei Suoi codici di recupero. Ognuno vale una volta sola.",
    },
    errors: {
      account_locked:
        "Troppi tentativi falliti. Riprovi tra {{minutes}} min o reimposti la password.",
      account_locked_wait:
        "Troppi tentativi falliti. Riprovi tra {{minutes}} min.",
      accountLockedDescription: "Il Suo account è bloccato. Ci scriva.",
      invalid_credentials:
        "E-mail o password errata. Se non ha ancora un account, ne crei prima uno.",
      pendingEmail:
        "Confermi prima il Suo indirizzo e-mail, poi potrà accedere.",
      shippedPassword:
        "Questa password arriva con l’app e la conoscono tutti. Ne imposti una Sua nella pagina di configurazione.",
      shippedPasswordReset:
        "Questa password arriva con l’app e la conoscono tutti. Ne imposti una Sua con «Password dimenticata».",
      validation: {
        description: "Controlli i dati inseriti e riprovi.",
      },
      unsaved: {
        description: "Le modifiche non sono salvate.",
      },
    },
    success: {
      description: "Accesso effettuato.",
      message: "Accesso effettuato.",
    },
  },
  "user/public/signup": {
    form: {
      title: "Crea account",
      description:
        "Un solo account per il Suo ordine, le Sue fatture e la Sua installazione.",
    },
    fields: {
      privateName: {
        label: "Il Suo nome",
        description: "Così sappiamo come rivolgerci a Lei.",
        placeholder: "Nome e cognome",
        validation: {
          required: "Indichi il Suo nome.",
          maxLength: "Al massimo 100 caratteri.",
        },
      },
      publicName: {
        description:
          "Visibile nelle chat condivise e nei forum. Se lascia vuoto, gliene diamo uno noi.",
      },
      email: {
        label: "Indirizzo e-mail",
        description:
          "Serve per accedere. Le inviamo un codice per confermarlo.",
        placeholder: "nome@esempio.it",
        help: "Serve per accedere.",
        validation: {
          required: "Inserisca il Suo indirizzo e-mail.",
          invalid: "Inserisca un indirizzo e-mail valido.",
        },
      },
      password: {
        description:
          "Almeno 8 caratteri, con maiuscole, minuscole e un numero.",
        placeholder: "Scelga una password",
        validation: {
          required: "Inserisca la password.",
        },
      },
      confirmPassword: {
        validation: {
          required: "Ripeta la password.",
        },
      },
      acceptTerms: {
        descriptionPrefix: "Legga i",
        validation: {
          required:
            "Accetti le condizioni d’uso e confermi di avere almeno 13 anni.",
        },
      },
    },
    confirmation: {
      title: "Controlli la posta in arrivo",
      description:
        "Completi l’account con il codice o il link della nostra e-mail.",
      sent: "Inserisca il codice inviato a {{email}}. Vale 30 minuti.",
      linkSent:
        "Le abbiamo inviato una nuova e-mail di conferma. Apra il link nel messaggio per accedere.",
      microsoftDelay:
        "In questo momento Outlook e Hotmail consegnano le nostre e-mail in ritardo. Controlli la posta indesiderata o usi un altro indirizzo. Un nuovo codice sostituisce il precedente.",
      subject: "{{code}} è il Suo codice {{appName}}",
      hint: "Per completare l’account, confermi il Suo indirizzo e-mail. Inserisca il codice qui sotto nella pagina di registrazione oppure usi il pulsante.",
      codeLabel: "Il Suo codice di conferma:",
      ignore: "Non ha creato un account? Può ignorare questa e-mail.",
      newsletter:
        "Con la conferma attiva anche l’iscrizione alla newsletter che ha richiesto.",
      heldTitle: "I Suoi dati sono salvati",
      bounce:
        "Non siamo riusciti a consegnare l’e-mail di conferma a {{email}}. Controlli l’indirizzo o ne usi un altro.",
      bouncePolicy:
        "Il Suo servizio di posta ha rifiutato il nostro messaggio. Provi con un altro indirizzo.",
      bounceMailboxMissing:
        "Secondo il Suo provider, {{email}} non esiste. Controlli come è scritto o usi un altro indirizzo.",
      bounceMailboxFull:
        "La casella di {{email}} è piena. Usi un altro indirizzo per ricevere un nuovo codice.",
      mailServiceFull:
        "In questo momento non possiamo inviare altri codici agli indirizzi {{domain}}. Usi un altro indirizzo o riprovi tra un’ora.",
      domain: "Questo dominio non può ricevere e-mail. Controlli l’indirizzo.",
      sendFailed:
        "Non siamo riusciti a inviare l’e-mail a {{email}}. Controlli l’indirizzo o riprovi.",
      invalid:
        "Il codice o il link non è valido o è scaduto. Richieda un nuovo codice.",
      expired:
        "Questa registrazione è scaduta. Ricominci per ricevere un nuovo codice.",
      wrongCode: "Codice errato. Usi quello dell’e-mail più recente e riprovi.",
      staleLink:
        "Questo link viene da un’e-mail precedente. Apra la più recente o inserisca il suo codice.",
      alreadyConfirmed:
        "Questa e-mail è già confermata. Acceda per continuare.",
      done: "E-mail confermata. Accesso effettuato.",
      doneDeferred:
        "Accesso effettuato. Potrà confermare l’indirizzo e-mail più avanti.",
    },
    reminder: {
      subject: "Confermi il Suo indirizzo e-mail per {{appName}}",
      hint: "Ha iniziato a creare un account su {{appName}}. Manca solo la conferma del Suo indirizzo e-mail. Poi potrà ordinare e vedere a che punto è la Sua installazione.",
      button: "Conferma l’indirizzo e-mail",
      ignore:
        "Non ha creato un account? Può ignorare questa e-mail. Senza la Sua conferma non viene attivato nessun account.",
    },
    emailCheck: {
      errors: {
        validation: {
          description: "Inserisca un indirizzo e-mail valido.",
        },
        forbidden: {
          description: "Non ha il permesso per questa operazione.",
        },
        unsaved: {
          description: "Le modifiche non sono salvate.",
        },
      },
    },
    post: {
      errors: {
        unsaved: {
          description: "Le modifiche non sono salvate.",
        },
      },
    },
    errors: {
      validation: {
        description: "Controlli i dati inseriti e riprovi.",
      },
      conflict: {
        detail: "Esiste già un account con questa e-mail. Acceda.",
      },
      unsaved: {
        description: "Le modifiche non sono salvate.",
      },
      autoLoginFailed:
        "L’account è stato creato, ma l’accesso automatico non è riuscito. Acceda con la nuova password.",
    },
    success: {
      title: "Controlli la posta",
      description: "Inserisca il codice ricevuto per e-mail.",
    },
  },
  "user/public/verify-email": {
    description:
      "Confermi il Suo indirizzo e-mail con il link che Le abbiamo inviato. Senza token il link viene inviato di nuovo.",
    token: {
      description:
        "Dal link nell’e-mail di conferma. Lasci vuoto per ricevere di nuovo l’e-mail.",
    },
    widget: {
      heroDescription: "Un clic e il Suo indirizzo è confermato.",
      doneDescription: "Il Suo indirizzo è confermato.",
      changedDescription:
        "Da ora accede con {{email}}. Il vecchio indirizzo non vale più.",
    },
    accountChallenge: {
      prompt:
        "Inserisca il codice di sei cifre inviato a {{email}}. Vale 30 minuti. Può anche aprire il link nell’e-mail e accedere di nuovo.",
      mail: "Confermi il Suo indirizzo con il link qui sotto. Al momento di accedere può anche inserire questo codice, entro 30 minuti.",
      notice:
        "Confermi il Suo indirizzo {{email}}. Nel frattempo può continuare a usare l’account.",
      undeliverable:
        "Non siamo riusciti a consegnare l’e-mail a {{email}}. Controlli l’indirizzo nel Suo account oppure ci scriva.",
      invalid:
        "Il codice è errato o scaduto. Usi quello dell’e-mail più recente o ne richieda uno nuovo.",
      cooldown: "Aspetti cinque minuti prima di richiedere un’altra e-mail.",
    },
    creditsPrompt: {
      descriptionCredits:
        "Apra il link che Le abbiamo inviato. Non è arrivato niente? Se ne faccia mandare un altro.",
      description:
        "Apra il link nella nostra e-mail. Nel frattempo può continuare a usare l’account.",
      sent: "Link inviato a {{email}}. Controlli anche la posta indesiderata.",
    },
    email: {
      subject: "Confermi il Suo indirizzo e-mail per {{appName}}",
      previewText: "Confermi il Suo indirizzo e-mail per completare l’account.",
      body: "Confermi questo indirizzo. È lì che inviamo le fatture e le novità sulla Sua installazione.",
      newsletter: "Questo link conferma anche l’iscrizione alla newsletter.",
      reminder: {
        subject: "Ha già confermato il Suo indirizzo e-mail?",
        previewText: "Con il link può confermare il Suo indirizzo.",
        body: "Confermi con il link qui sotto l’indirizzo del Suo account {{appName}}.",
      },
      expiry:
        "Il link vale {{days}} giorni. Se non ha creato un account, ignori questa e-mail.",
    },
    changedNotice: {
      subject: "L’indirizzo e-mail del Suo account {{appName}} è cambiato",
      title: "Il Suo indirizzo e-mail è cambiato",
      previewText: "Il Suo account {{appName}} non usa più questo indirizzo.",
      body: "il Suo account {{appName}} ora usa {{email}}. Con {{oldEmail}} non può più accedere e le e-mail sul Suo account arriveranno al nuovo indirizzo.",
      notYouTitle: "Non è stato Lei?",
      notYou:
        "Forse qualcun altro è entrato nel Suo account. Risponda a questa e-mail o ci scriva subito: controlleremo la modifica e metteremo al sicuro l’account.",
    },
    errors: {
      emailTaken:
        "Un altro account usa già questo indirizzo. La Sua e-mail non è stata modificata.",
      needLogin: "Acceda per ricevere di nuovo l’e-mail di conferma.",
      validation: {
        description: "Controlli i dati inseriti e riprovi.",
      },
      unauthorized: {
        description: "Acceda per ricevere di nuovo l’e-mail di conferma.",
      },
      forbidden: {
        description: "Non ha il permesso per questa operazione.",
      },
      unsavedChanges: {
        description: "Le modifiche non sono salvate.",
      },
    },
    success: {
      verified: "Il Suo indirizzo e-mail è confermato.",
      alreadyVerified: "Il Suo indirizzo e-mail è già confermato.",
      emailChanged: "Fatto. Il Suo indirizzo e-mail ora è {{email}}.",
      sent: "E-mail di conferma inviata. Controlli la posta.",
    },
  },
  "user/public/reset-password": {
    confirm: {
      groups: {
        newPassword: {
          description: "Imposti la nuova password.",
        },
      },
      fields: {
        token: {
          description: "Il codice ricevuto per e-mail",
          help: "Controlli la posta e inserisca qui il codice.",
        },
        email: {
          description: "Il Suo indirizzo e-mail",
          validation: {
            invalid: "Inserisca un indirizzo e-mail valido.",
          },
        },
        confirmPassword: {
          description: "Confermi la nuova password.",
        },
      },
      errors: {
        validation: {
          description: "Controlli i dati inseriti e riprovi.",
        },
        forbidden: {
          description: "Non ha il permesso per questa operazione.",
        },
      },
      success: {
        description: "La password è stata reimpostata.",
        password_reset: "La password è stata reimpostata.",
      },
    },
    request: {
      ui: {
        subtitle: "Inserisca il Suo indirizzo e-mail. Le inviamo un link.",
        microsoftDelivery:
          "In questo periodo le e-mail per reimpostare la password potrebbero non arrivare su Outlook o Hotmail. Se il link non arriva, scriva a {{email}}.",
      },
      fields: {
        email: {
          description: "Inserisca il Suo indirizzo e-mail.",
          help: "Inserisca l’indirizzo e-mail del Suo account.",
          validation: {
            invalid: "Inserisca un indirizzo e-mail valido.",
          },
        },
      },
    },
  },
  "user/public/reset-password/request": {
    ui: {
      subtitle:
        "Inserisca il Suo indirizzo e-mail. Le inviamo un link per scegliere una nuova password.",
    },
    email: {
      title: "Nuova password per {{appName}}",
      previewText:
        "Imposti una nuova password per {{appName}}. Il link vale {{hours}} ore.",
      requestInfo:
        "È stata richiesta una nuova password per il Suo account {{appName}}. Se è stato Lei, la imposti con il pulsante qui sotto.",
      ignoreTitle: "Non ha richiesto una nuova password?",
      ignoreInfo:
        "Allora può ignorare questa e-mail. La password attuale resta invariata.",
    },
    groups: {
      emailInput: {
        description:
          "Inserisca il Suo indirizzo e-mail e Le inviamo le istruzioni.",
      },
    },
    fields: {
      email: {
        description: "Inserisca il Suo indirizzo e-mail.",
        placeholder: "nome@esempio.it",
        help: "Inserisca l’indirizzo e-mail del Suo account.",
        validation: {
          invalid: "Inserisca un indirizzo e-mail valido.",
        },
      },
    },
    response: {
      nextSteps: {
        checkEmail: "Controlli la posta in arrivo e la posta indesiderata.",
        clickLink: "Apra il link nella nostra e-mail.",
        createPassword: "Scelga una nuova password sicura.",
      },
    },
  },
  "user/public/reset-password/confirm": {
    description: "Scelga qui la nuova password.",
    email: {
      previewText:
        "La password di {{appName}} è stata cambiata. Ora può accedere.",
      successMessage:
        "La Sua password è stata cambiata. Può accedere subito con la nuova.",
      securityTitle: "Non ha cambiato Lei la password?",
      securityWarning: "Ci scriva subito, così proteggiamo il Suo account.",
    },
    groups: {
      verification: {
        description: "Confermi di voler cambiare la password.",
      },
      newPassword: {
        description: "Imposti la nuova password.",
      },
    },
    fields: {
      token: {
        help: "Controlli la posta e inserisca qui il codice.",
      },
      email: {
        description: "Il Suo indirizzo e-mail",
        validation: {
          invalid: "Inserisca un indirizzo e-mail valido.",
        },
      },
      password: {
        description: "La nuova password",
        help: "Scelga una password sicura di almeno 8 caratteri, con lettere, numeri e simboli.",
      },
      confirmPassword: {
        description: "Confermi la nuova password.",
      },
    },
    response: {
      securityTip:
        "Attivi l’autenticazione a due fattori per proteggere meglio l’account.",
      nextSteps: [
        "Acceda con la nuova password.",
        "Aggiorni le password salvate nel browser.",
      ],
    },
    errors: {
      validation: {
        description: "Controlli i dati inseriti e riprovi.",
      },
      forbidden: {
        description: "Non ha il permesso per questa operazione.",
      },
    },
    success: {
      description: "La password è stata reimpostata.",
      password_reset: "La password è stata reimpostata.",
    },
  },
  "user/private/me/password": {
    currentPassword: {
      placeholder: "La Sua password attuale",
    },
  },
  "users/create": {
    invite: {
      name: "Il Suo account è pronto",
      subject: "Il Suo account su {{appName}}",
      preview: "Scelga la password e acceda",
      title: "Il Suo account è pronto",
      body: "abbiamo creato per Lei un account su {{appName}}. Accede con questo indirizzo e-mail: {{email}}. Prima scelga la password.",
      expiry:
        "Il link vale {{hours}} ore. Dopo, apra {{loginUrl}} e scelga «Password dimenticata?»: riceverà un nuovo link.",
    },
  },
  contact: {
    errors: {
      intakeRateLimited:
        "Abbiamo appena ricevuto diverse richieste da Lei. Riprovi tra {{seconds}} secondi.",
      createFailed: {
        description:
          "In questo momento non possiamo elaborare la richiesta. Riprovi più tardi.",
      },
      repositoryCreateDetails:
        "In questo momento non possiamo elaborare la richiesta. Riprovi più tardi.",
      validation: {
        description: "Controlli i dati inseriti e riprovi.",
        messageEmpty: "Scriva un messaggio prima di inviare.",
        emailInvalid: "Inserisca un indirizzo e-mail valido.",
        emailRequired:
          "Inserisca un indirizzo e-mail, così possiamo risponderLe.",
      },
      unauthorized: {
        description: "Non ha il permesso per questa operazione.",
      },
      unsavedChanges: {
        description: "Le modifiche non sono salvate.",
      },
    },
    response: {
      success: "Il Suo messaggio ci è arrivato.",
      successTicket:
        "Il Suo messaggio ci è arrivato. Ha il numero {{ticketRef}}.",
    },
    success: {
      description: "Il Suo messaggio ci è arrivato.",
    },
    email: {
      user_confirmation: {
        title: "Abbiamo ricevuto la Sua richiesta",
        subject: "{{tag}}Abbiamo ricevuto la Sua richiesta",
        previewText: "La risposta arriva per e-mail.",
        confirmation:
          "Rispondiamo a questo indirizzo. Per aggiungere dettagli, risponda semplicemente a questa e-mail.",
        overviewTitle: "La Sua richiesta in breve",
        yourMessage: "Il Suo messaggio",
        step1: "Leggiamo il Suo messaggio",
        step3: "Vuole aggiungere qualcosa? Risponda a questa e-mail.",
      },
    },
  },
  contacts: {
    list: {
      description:
        "Tutti i clienti e i fornitori della Sua azienda in un’unica rubrica. La ricerca trova nome, codice, e-mail e partita IVA.",
    },
    widget: {
      openBalance: "Quanto il cliente Le deve ancora",
      toBill: "Importo per cui deve ancora emettere fattura",
      mainAddressHint:
        "Questo indirizzo compare sulle fatture ai clienti, se non ne indica uno di fatturazione diverso.",
      nextFirstSale: "Il contatto è pronto. Ora può preparare il preventivo.",
      emptyHint:
        "Aggiunga il primo cliente o fornitore. Preventivi e fatture useranno questi contatti.",
    },
    fields: {
      name: {
        required: "Inserisca il nome del contatto.",
      },
      code: {
        description:
          "Il codice con cui identifica il cliente o il fornitore. Usi ogni codice una sola volta per azienda.",
      },
      vatNumber: {
        description:
          "Inserisca la partita IVA UE come compare sui documenti del contatto.",
      },
      country: {
        description: "Scelga il Paese in cui si trova l’indirizzo.",
      },
      notes: {
        description: "Visibili solo al Suo team.",
      },
    },
    create: {
      description:
        "Inserisca il nome. E-mail, telefono e indirizzo li può aggiungere subito o più tardi.",
    },
    archive: {
      success: {
        description:
          "Il contatto non compare più negli elenchi di scelta. Lo può ripristinare quando vuole.",
      },
    },
  },
  contracts: {
    figures: {
      monthlyScope:
        "I totali riguardano tutta l’azienda. Ricerca e filtri non li modificano.",
    },
    detail: {
      endWarning: "Decida prima della scadenza se rinnovare.",
      noMilestonesHint:
        "Inserisca le prestazioni o le rate da tenere d’occhio.",
      noDocumentsHint:
        "Colleghi al contratto le fatture attive e passive per vedere il guadagno.",
      noPricesHint:
        "Inserisca i prezzi concordati in «Modifica condizioni», così il controllo li confronta con le fatture.",
    },
    milestone: {
      actionHint:
        "Se incassa, da una voce con importo può creare una fattura. Se paga, colleghi la fattura del fornitore.",
      invoiceNext: "Controlli la bozza in «Fatture» e la invii.",
    },
    fields: {
      endDateHint: "Lasci vuoto se il contratto è a tempo indeterminato.",
      currencyHint: "Senza scelta vale la valuta della Sua azienda.",
      taxRateHint: "Lasci vuoto se vale l’aliquota ordinaria del Suo Paese.",
    },
    list: {
      emptyMessage:
        "Inserisca il primo contratto: La avvisiamo in tempo, prima del termine di disdetta.",
    },
    create: {
      description:
        "Indichi con chi è il contratto, cosa paga o incassa e quanto dura.",
    },
    terms: {
      pricesHint:
        "Questo elenco sostituisce tutti i prezzi concordati. Se un prezzo non vale più, rimuova la riga.",
    },
  },
  crm: {
    opportunityList: {
      widget: {
        emptyHint: "Inserisca la prima richiesta.",
      },
    },
    activityList: {
      success: {
        description: "Le Sue attività sono in ordine.",
      },
    },
    inquiry: {
      inquiryNext: "Apra la richiesta per programmare la prossima chiamata.",
      nextCallHint: "Lasci vuoto se non serve richiamare.",
    },
    fields: {
      assignedUserId: {
        description: "Chi se ne occupa? Se lascia vuoto, se ne occupa Lei.",
      },
    },
    opportunityMove: {
      description:
        "Sposti la richiesta in un’altra fase. Vale la probabilità della nuova fase, finché non ne inserisce una Sua.",
    },
    opportunityQuote: {
      widget: {
        consequence:
          "Crea una bozza di preventivo per il cliente. Apra il preventivo per aggiungere le voci e inviarlo.",
      },
    },
    activityCreate: {
      success: {
        description:
          "L’attività compare nella richiesta e tra le Sue attività.",
      },
    },
    pipelineReport: {
      success: {
        description: "I numeri vengono dalle Sue richieste.",
      },
    },
  },
  documents: {
    list: {
      widget: {
        emptyHint:
          "Carichi un file. Lo può collegare a un cliente o a una pratica.",
      },
    },
    linkCustomer: {
      description: "Scelga il cliente a cui appartiene questo file.",
      customerMissing: "Scelga un cliente di questa azienda.",
    },
    filing: {
      duplicateNext:
        "Scelga un altro file oppure torni ai documenti e cerchi il nome indicato.",
      folderHelp: "Scriva il nome di una cartella esistente o nuova.",
      afterCopy: "Invii il link ai colleghi che possono già aprire il file.",
      copyError: "Riprovi a copiare il link.",
    },
    upload: {
      description:
        "Metta un file in una cartella o lo colleghi a un cliente o a una pratica.",
      widget: {
        chooseTypeHint:
          "Carichi un file. Lo può collegare a un cliente o a una pratica.",
      },
    },
  },
  expenses: {
    enums: {
      reportScope: {
        toApprove: "Aspetta Lei",
      },
    },
    widget: {
      approvalQueue:
        "Qui trova le spese che può approvare. Le Sue sono in «{{mine}}».",
      unnamedApprover:
        "Una persona autorizzata può controllare questa spesa. Chieda in azienda chi approva le spese.",
      noApprover:
        "Al momento nessun altro può approvare questa spesa. Chieda all’azienda di autorizzare un’altra persona.",
      addEmployeeHint:
        "Aggiunga un dipendente attivo prima di inserire una spesa.",
      noLines: "Inserisca per prima cosa per che cosa e quanto ha pagato.",
    },
    list: {
      description:
        "Consegnare i giustificativi, approvare le spese e vedere a chi l’azienda deve ancora dei soldi.",
    },
    fields: {
      employeeId: {
        description:
          "Chi ha anticipato i soldi? Lasci vuoto se la spesa è Sua.",
      },
    },
    create: {
      description:
        "Inserisca quello che ha pagato e alleghi il giustificativo.",
      widget: {
        receiptRequired: "Aggiunga una foto o un PDF dello scontrino.",
        titleHelp: "Scriva in breve per che cosa ha pagato.",
        amountHelp: "Inserisca un importo di almeno 0,01.",
        taxHelp: "Inserisca un’aliquota da 0 a 100%.",
        receiptTooLarge: "Scelga un file più piccolo.",
        receiptUnreadable: "Scelga una foto leggibile o un PDF.",
        savedReady:
          "Il giustificativo c’è. Ora può inviare la spesa per l’approvazione.",
        savedNeedsAmount:
          "Il giustificativo c’è. Inserisca l’importo prima di inviare la spesa.",
      },
    },
    submit: {
      success: {
        description: "La Sua spesa è in attesa di approvazione.",
      },
      widget: {
        consequence:
          "Invii la spesa per il controllo. Se torna indietro, potrà modificarla.",
      },
    },
    post: {
      description:
        "Registri in contabilità la spesa approvata. Quello pagato di tasca propria resta da rimborsare.",
      widget: {
        companyPaidHint:
          "Alcune voci le ha pagate l’azienda. Scelga il conto della carta, della banca o della cassa.",
      },
    },
    reimburse: {
      widget: {
        consequence:
          "Registri il rimborso dopo aver bonificato o consegnato i soldi.",
      },
    },
    repayment: {
      explain:
        "Segni l’importo solo dopo averlo bonificato o pagato. La data viene salvata. La registrazione contabile si può fare a parte.",
      changed:
        "L’importo aperto è cambiato. Riapra l’elenco e controlli quello nuovo.",
    },
  },
  "finance/bank": {
    ui: {
      csvHelp:
        "Scelga un’esportazione della banca o abbini le colonne del CSV. Servono data contabile e importo con segno.",
      chooseBankAccount: "Scelga un conto bancario",
      chooseBankAccountHint:
        "Apra un conto per vedere i movimenti ancora da abbinare.",
      chooseScope: "Scelga un’azienda e un conto bancario attivo.",
      chooseScopeHint:
        "Scelga sopra un’azienda e un conto, oppure colleghi una banca per ricevere gli estratti conto.",
      chooseScopeHintImport:
        "Qui abbina i movimenti del conto a fatture e giustificativi. Scelga il conto qui sopra e carichi l’estratto conto della Sua banca in CSV, CAMT.053, MT940 o PDF.",
      pickLineHint: "Apra i movimenti bancari e scelga una riga ancora aperta.",
      noAccountsHint:
        "Prima configuri la contabilità o vi aggiunga un conto bancario. Poi potrà importare un estratto conto.",
      noCandidatesHint:
        "Controlli conto bancario, valuta e importo della registrazione.",
    },
    workList: {
      confirmOne:
        "Controlli il movimento e l’abbinamento proposto. Se la registrazione esiste già, viene collegata.",
      confirmSummary:
        "Ogni movimento selezionato viene collegato alla voce indicata. Quello che è già registrato non viene registrato di nuovo. Tolga la spunta dove non va bene. Può annullare subito dopo.",
    },
    adjustment: {
      followupHint:
        "Controlli la bozza di fattura provvisoria o sciolga un abbinamento confermato.",
      settingsHint:
        "Stabilisca quando un movimento bancario e una fattura valgono come lo stesso pagamento.",
      invalidSettings:
        "Controlli coppia di valute, limiti e conti attivi di questa azienda.",
      unavailable:
        "La registrazione di rettifica non è riuscita. Controlli la data, il periodo contabile aperto e i conti.",
    },
    statement: {
      textColumnHint:
        "Scelga la colonna con chi paga o con la causale. Senza, i pagamenti non si possono abbinare a nessuna fattura.",
      dropHint:
        "Trascini qui un estratto conto della Sua banca: CSV, CAMT.053, MT940 o PDF. Il formato viene riconosciuto da solo.",
    },
    balances: {
      differenceHint:
        "La differenza è il saldo della banca meno quello del mastro. Se non coincide già il saldo iniziale, controlli le registrazioni precedenti.",
    },
    check: {
      balanceDetails:
        "Controlli data e valuta dell’estratto conto. La verifica dei saldi richiede giornate contabili complete.",
      journalMatch:
        "Scelga una riga di registrazione aperta con lo stesso conto, importo e valuta.",
    },
    autoMatch: {
      undoChanged:
        "Uno di questi movimenti è stato modificato nel frattempo. Non è stato annullato nulla. Apra il movimento e sciolga lì l’abbinamento.",
      description:
        "Questi movimenti corrispondono chiaramente a una fattura, a una fattura fornitore o a una registrazione. Controlli l’elenco e li accetti tutti insieme.",
    },
    split: {
      description:
        "Un solo pagamento per più fatture? Indichi quale parte va a ciascuna.",
      missing: {
        target: "Scelga in ogni riga a che cosa serviva il denaro.",
        amount: "Inserisca un importo in ogni riga.",
      },
    },
    list: {
      description:
        "Controlli i movimenti importati e li abbini alle registrazioni.",
    },
    reconcile: {
      splitWhy:
        "Non si abbina in un solo passaggio. Dividendo, questa voce è già inserita: aggiunga il resto.",
      noSuggestionHint:
        "In contabilità non c’è ancora una registrazione corrispondente. Di cosa si trattava?",
      chooseCategory:
        "Scelga a che cosa si riferiva il pagamento, poi potrà registrarlo.",
      suggestedCategory:
        "Il testo del pagamento corrisponde a questa categoria. La può cambiare.",
    },
  },
  "finance/payroll-import": {
    list: {
      description:
        "Qui importa il file del consulente del lavoro, controlla il costo per persona e vede gli importi per i bonifici.",
    },
  },
  notifications: {
    list: {
      get: {
        description:
          "Avvisi sul Suo lavoro e sul Suo account. In cima i più recenti non letti.",
      },
    },
  },
  "tax/vat-return": {
    description:
      "Qui vede quanto pagherà presumibilmente e prepara i numeri per il commercialista.",
    workflow: {
      draft: "Bozza · da controllare prima di pagare",
      file: "Scarica la tabella per il commercialista",
      scope:
        "Qui vede i documenti registrati nel periodo. Per alcuni acquisti l’imposta è calcolata a parte. Gli importi esclusi sono segnalati.",
      excludedNotice:
        "Nella bozza mancano {{amount}} di imposta. Controlli i documenti segnalati.",
    },
    enums: {
      vatXmlValidation: {
        portalUpload:
          "Scarichi il file, acceda a Mein ELSTER, apra la dichiarazione IVA periodica (UStVA) e scelga di caricare i dati del modulo. Il portale compila i campi e li controlla. Confronti i numeri e invii la dichiarazione da lì. Prima non risulta presentata.",
      },
    },
    disclaimer:
      "Controlli gli importi. Presenti la dichiarazione dal Suo portale fiscale o la passi al commercialista.",
  },
  "contact/tickets": {
    list: {
      description:
        "Qui trova le Sue domande, segnalazioni e richieste, con lo stato e l’ultima risposta.",
    },
    widget: {
      waitingForYou: "Aspetta la Sua risposta",
    },
  },
  "payment/invoice/[invoiceId]/public-view": {
    get: {
      success: {
        description: "I dettagli della Sua fattura",
      },
    },
  },
  hr: {
    requestRefuse: {
      widget: {
        consequence:
          "La persona vede il Suo messaggio e può richiedere di nuovo i giorni.",
      },
    },
    fields: {
      workWeek: {
        description:
          "Scelga i giorni di lavoro abituali. Se li deseleziona tutti, contano solo i turni inseriti per singole date.",
      },
      extraWorkDays: {
        description:
          "Inserisca i giorni di lavoro che non seguono l’orario settimanale.",
      },
      daysOff: {
        description:
          "Inserisca i giorni liberi, comprese le festività non lavorate.",
      },
      country: {
        description: "Scelga il Paese in cui lavora la persona.",
      },
      createDimension: {
        description:
          "Crea in contabilità un centro di costo a cui imputare costi e spese.",
      },
      requestEmployee: {
        description: "Scelga la persona che sarà assente.",
      },
      scope: {
        description: "Tutte le richieste: le Sue o quelle che aspettano Lei.",
      },
    },
    figures: {
      ownTeamOnly: "Solo Lei e le persone che gestisce.",
    },
    employeeCreate: {
      description:
        "Inserisca il nome, il primo giorno di lavoro e le ore settimanali.",
    },
    employeeUpdate: {
      description:
        "Qui può modificare i dati sul lavoro, sull’accesso e quelli riservati.",
    },
    departmentCreate: {
      description: "Crei un reparto, se vuole anche dentro un altro.",
      success: {
        description: "Ora può assegnare i dipendenti al reparto.",
      },
    },
    typeCreate: {
      description:
        "Crei un motivo di assenza, per esempio formazione o congedo parentale.",
    },
    typeList: {
      description: "Quali assenze prevede la Sua azienda e con quali regole.",
    },
    requestCreate: {
      description: "Inserisca quando la persona è assente e perché.",
    },
    workflow: {
      employeeReady:
        "{{name}} è nell’elenco del personale. Ora può inserire i suoi giorni di assenza.",
    },
    widget: {
      emptyEmployeesHint:
        "Inserisca le persone che lavorano per Lei, se vuole con accesso all’app.",
      emptyDepartmentsHint: "Crei i reparti per raggruppare personale e costi.",
      nothingToApprove: "Niente aspetta la Sua approvazione",
    },
    holidays: {
      regionUnknown:
        "Le festività locali contano solo se la zona è indicata nell’indirizzo dell’azienda.",
      national:
        "Conosciamo solo le festività nazionali. Inserisca quelle locali come giorni liberi nell’orario.",
    },
    team: {
      description: "Scelga un giorno e veda chi c’è e chi manca.",
    },
  },
  inventory: {
    stockList: {
      get: {
        description: "Cosa c’è, dove, e cosa sta per finire.",
        widget: {
          valueMissing:
            "Indichi quanto ha pagato al pezzo. Qui comparirà il valore del magazzino.",
          emptyHint: "Registri l’arrivo della merce e qui vedrà le giacenze.",
        },
      },
    },
    warehouseCreate: {
      post: {
        code: {
          description: "Lasci vuoto per assegnare il codice in automatico.",
        },
      },
    },
    warehouseList: {
      get: {
        widget: {
          subtitle:
            "Qui c’è la Sua merce. Apra un magazzino per giacenze e valore.",
          emptyHint: "Crei il primo magazzino per gestire le giacenze.",
        },
      },
    },
    warehouseGet: {
      get: {
        widget: {
          select: "Scelga un magazzino",
        },
      },
    },
    valuation: {
      fields: {
        counterAccountId: {
          description:
            "Lasci vuoto se vuole registrare acquisto o perdita come di consueto in contabilità.",
        },
      },
    },
    stockReceive: {
      post: {
        description:
          "Inserisca quanto è arrivato. Se conosce il prezzo di acquisto, può aggiungerlo.",
      },
    },
    breakage: {
      quantityError:
        "Inserisca una quantità maggiore di 0 che ha in magazzino.",
    },
    transferCreate: {
      post: {
        widget: {
          pickSource:
            "Scelga il magazzino di partenza per vederne le giacenze.",
          itemsRequired: "Inserisca una quantità per almeno un prodotto.",
        },
      },
    },
    transferList: {
      get: {
        widget: {
          emptyHint:
            "Crei un trasferimento per spostare la merce da un magazzino all’altro.",
        },
      },
    },
    transferGet: {
      get: {
        widget: {
          noItemsHint:
            "Quando crea il trasferimento, aggiunga i prodotti da spostare. Senza righe non si può spedire.",
          select: "Scelga un trasferimento",
        },
      },
    },
  },
  "inventory/replenishment": {
    reorderRuleSet: {
      description:
        "Stabilisca scorta minima e quantità da ordinare di un prodotto in magazzino.",
    },
  },
  "payment/estimate/[estimateId]/get": {
    widget: {
      nextLines: "Inserisca cosa offre e a che prezzo.",
      nextSend:
        "Il preventivo è salvato. Lo invii per e-mail o segni che lo ha già inviato.",
      nextAcceptDraft:
        "Il preventivo è salvato. Se il cliente ha già accettato, ora può creare l’ordine.",
    },
  },
  "payment/estimate/[estimateId]/send": {
    post: {
      description:
        "Invii il preventivo al cliente per e-mail o segni che lo ha già inviato.",
      form: {
        description:
          "Invii il preventivo al cliente per e-mail o segni che lo ha già inviato.",
      },
    },
    share: {
      emailFailed:
        "Il preventivo risulta inviato, ma l’e-mail non è partita. Copi il link e lo mandi Lei.",
    },
  },
  "payment/invoice/[invoiceId]/get": {
    widget: {
      cancelledSummary: "Il cliente non deve più pagare questa fattura.",
      draftNext:
        "È ancora una bozza. Emetta la fattura e, se vuole, la invii subito al cliente.",
      customerStillOwes:
        "Questo cliente Le deve ancora {{amount}} per altre fatture.",
    },
  },
  sales: {
    fields: {
      dueDate: {
        description:
          "Lasci vuoto se valgono i termini di pagamento dell’ordine.",
      },
      partnerId: {
        description: "Scelga il cliente tra i Suoi contatti.",
      },
      deliveryPartnerId: {
        description:
          "Scelga un altro indirizzo di consegna del cliente. Se lascia vuoto, vale l’indirizzo del cliente.",
      },
      currency: {
        description:
          "Scelga la valuta di prezzi e fatture. Se lascia vuoto, vale la valuta dell’azienda.",
      },
      paymentTermsDays: {
        description:
          "Indichi tra quanti giorni scadono le fatture. Se lascia vuoto, vale il termine del cliente.",
      },
      unitPrice: {
        description:
          "Prezzo netto unitario prima dello sconto. Dopo aver scelto l’articolo, lasci vuoto per usare il listino del cliente.",
      },
    },
    orderInvoice: {
      success: {
        description: "Apra la fattura per controllare la bozza e inviarla.",
      },
      widget: {
        downPaymentHint:
          "Inserisca una percentuale o un importo netto fisso. L’IVA si aggiunge secondo le aliquote dell’ordine.",
      },
      description:
        "Crei una bozza di fattura per la merce consegnata, un acconto o le quantità scelte. Gli acconti si scalano nel saldo.",
    },
    orderGet: {
      widget: {
        nextPayment: "Il cliente Le deve ancora {{amount}}.",
        nextConfirm: "Confermi l’ordine. Poi potrà consegnare e fatturare.",
        nextAddLine: "Aggiunga la prima riga.",
        noLines: "Ancora nessuna riga. Aggiunga il primo articolo o servizio.",
      },
    },
    orderCreate: {
      description:
        "Inserisca cosa ha ordinato il cliente, con prezzi, sconti e IVA. L’ordine resta in bozza finché non lo conferma.",
    },
    orderUpdate: {
      description:
        "Modifichi cliente, date, condizioni o note di un ordine in bozza.",
      success: {
        description: "Le modifiche sono salvate.",
      },
    },
    orderLineAdd: {
      description: "Aggiunga un articolo o un servizio a un ordine in bozza.",
    },
    orderLineRemove: {
      description: "Rimuova una riga da un ordine in bozza.",
    },
    orderConfirm: {
      description:
        "Confermi un ordine in bozza. Le righe vengono bloccate, poi potrà consegnare e fatturare.",
      success: {
        description: "Ora può consegnare e fatturare l’ordine.",
      },
      widget: {
        consequence:
          "Righe e prezzi restano fissati. Da quel momento può consegnare e fatturare.",
      },
    },
    orderReturn: {
      widget: {
        nothingOpen:
          "Il cliente non ha merce di questo ordine che si possa riprendere.",
        consequenceReplace:
          "La merce torna in magazzino. Nell’ordine risulta di nuovo da consegnare, così può mandare la sostituzione.",
      },
    },
  },
  projects: {
    fields: {
      scope: {
        description: "Le registrazioni di tutto il personale o solo le Sue.",
      },
      taxRate: {
        description:
          "L’aliquota in percentuale, per esempio 22 per il 22%. Se lascia vuoto, vale quella standard dell’azienda.",
      },
      agent: {
        description:
          "Nome dell’assistente IA che modifica l’attività. Lasci vuoto se la modifica è Sua.",
      },
      entryEmployee: {
        description: "Scelga chi ha lavorato. Per le Sue ore lasci «Io».",
      },
    },
    projectInvoice: {
      widget: {
        hoursHint:
          "Nella bozza entrano solo le ore aperte e fatturabili. Senza una data, il periodo resta aperto da quel lato.",
      },
    },
    taskList: {
      description:
        "Le attività per fase in bacheca, per scadenza nel calendario, oppure solo le Sue.",
    },
    timesheetList: {
      description:
        "Le ore per progetto e dipendente: questa settimana, le Sue o quelle da fatturare.",
    },
    widget: {
      minutesHelp: "Indichi quanti minuti ha lavorato, per esempio 45.",
      taskAdded: "«{{title}}» aggiunta. Può inserire subito la prossima.",
      emptyTasksHint:
        "Dia un nome alla prima attività. Una scadenza propria si imposta negli altri dettagli.",
    },
    projectCreate: {
      description:
        "Dia un nome al progetto. Se sa la data di fine, la inserisca subito.",
      success: {
        description: "Ora può aggiungere le attività di questo progetto.",
      },
    },
    taskComment: {
      description:
        "Scrive un commento nella cronologia dell’attività. Se sceglie una fase, la sposta nello stesso passaggio.",
    },
    taskCreate: {
      success: {
        description:
          "Può aprire l’attività o inserire la prossima dall’elenco.",
      },
    },
  },
  purchasing: {
    deliveryProgress: {
      draftSaved:
        "La bozza è salvata. Passi l’ordine al fornitore e poi segni qui che è partito.",
      supplierAccepted:
        "La conferma del fornitore è registrata. Inserisca la consegna quando arriva la merce.",
      sentRecorded:
        "L’ordine risulta inviato. Inserisca la consegna quando arriva la merce.",
      quantityTooHigh: "Inserisca una quantità da 0 a {{maximum}}.",
      quantityPrecision: "Al massimo quattro decimali.",
    },
    defaultTaxRate: {
      description:
        "L’IVA che il fornitore indica in fattura, già compresa in quanto gli paga. Lasci vuoto se non ne applica.",
    },
    vendorCreate: {
      post: {
        description: "Inserire un nuovo fornitore per la Sua azienda.",
      },
      partnerId: {
        nameRequired: "Inserisca il nome del fornitore o scelga un contatto.",
      },
    },
    vendorList: {
      get: {
        widget: {
          emptyHint:
            "Inserisca da chi compra. In ordini e fatture passive li sceglierà per nome.",
        },
      },
    },
    vendorDeactivate: {
      post: {
        widget: {
          reactivateHint:
            "Per ordinare di nuovo, apra il fornitore, scelga «Modifica fornitore» e lo riattivi.",
        },
      },
    },
    orderUpdate: {
      patch: {
        description: "Modifichi dati e righe dell’ordine in bozza.",
      },
    },
    orderSend: {
      post: {
        widget: {
          noLines: "Aggiunga almeno una riga prima di inviare l’ordine.",
        },
      },
    },
    orderLineRemove: {
      post: {
        widget: {
          unavailable: "Riapra l’ordine in bozza e scelga la riga da togliere.",
        },
      },
    },
  },
  "vibe/unified-ui/hooks": {
    widgets: { toolCall: { status: { complete: "Fatto" } } },
    formErrors: {
      email: "Inserisca un indirizzo e-mail valido.",
    },
  },
  "vibe/ui/locale-picker": {
    description: "Scelga la lingua e il Paese per imposte e fatture.",
    regionHint: "Mostra cosa vale nel Suo Paese.",
    noResults: "Nessun Paese trovato. Provi con un altro nome.",
  },
  "products/catalog/[productId]/update": {
    patch: {
      productDescription: {
        placeholder: "Cosa deve sapere il cliente",
      },
      purchasePrice: {
        description:
          "Inserisca quanto paga per unità, IVA esclusa. Così stimiamo in classifica i costi di acquisto mancanti.",
        invalid: "Inserisca un prezzo di acquisto valido, da zero in su.",
      },
      sku: {
        description: "Il Suo codice per il prodotto",
      },
      categoryId: {
        description: "Raggruppa i prodotti negli elenchi",
      },
    },
  },
  "products/catalog/create": {
    variants: {
      priceError: "Inserisca un prezzo da 0 in su.",
      saved:
        "Ha salvato {{count}} taglie, ognuna con il suo prezzo di vendita. Ora può inserire la giacenza per taglia.",
    },
    opening: {
      warehouseError:
        "La giacenza iniziale richiede un magazzino attivo nella Sua azienda.",
      quantityError:
        "Inserisca una quantità da 0 in su, con al massimo quattro decimali.",
    },
    post: {
      description: "Aggiunga un prodotto o un servizio al catalogo.",
      sku: {
        description: "Il Suo codice per il prodotto",
      },
      categoryId: {
        description: "Raggruppa i prodotti negli elenchi",
      },
      success: {
        description: "Il prodotto è nel catalogo.",
      },
    },
  },
  "products/catalog/list": {
    sales: {
      description: "Veda con quale prodotto guadagna di più, tolto l’acquisto.",
    },
    get: {
      description: "Tutti i prodotti del catalogo, per gruppo, tipo o stato.",
    },
  },
  "payment/invoice/[invoiceId]/record-payment": {
    post: {
      description: "Inserisca quanto ha incassato per questa fattura.",
    },
    receiptKey: {
      description:
        "Usi la stessa chiave per ripetere questo pagamento e una nuova per un altro incasso.",
    },
    accountNodeId: {
      description:
        "Scelga il conto bancario o di cassa su cui è arrivato il pagamento.",
    },
    widget: {
      notOpenMessage:
        "Si possono registrare incassi solo per fatture emesse e ancora aperte. Emetta prima la fattura o apra quella giusta.",
    },
    overpaymentAsAdvance: {
      description:
        "La parte oltre il saldo viene registrata come acconto, da usare sulla prossima fattura di questo cliente.",
    },
    paymentAmount: {
      description:
        "Importo accreditato sul Suo conto nella valuta del pagamento.",
    },
  },
  "payment/bill/[billId]/pay": {
    post: {
      widget: {
        fxHint:
          "Solo se ha pagato in una valuta diversa da quella della fattura.",
      },
    },
    paymentCurrency: {
      description:
        "Se ha pagato in un’altra valuta, la indichi qui. Altrimenti vale quella della fattura.",
    },
    paymentAmount: {
      description:
        "Importo addebitato sul Suo conto nella valuta del pagamento.",
    },
    requestKey: {
      description:
        "Se ripete la richiesta, usi la stessa chiave: la registrazione avviene una volta sola. Per la prossima, una chiave nuova.",
    },
  },
  "payment/bill/[billId]/get": {
    widget: {
      creditNext:
        "Il pagamento è registrato. Se il fornitore Le ha inviato una nota di credito, la registri qui.",
      supplierOwedTotal: "A questo fornitore deve ancora in tutto {{amount}}.",
      existingBooking: {
        choose:
          "Corrispondono più pagamenti registrati, il più vicino il {{date}} ({{amount}}). Scelga quello giusto al momento dell’approvazione.",
      },
      taxPending:
        "L’imposta del fornitore è ancora da chiarire. La confermi sul documento prima di segnare la fattura come ricevuta o registrarla.",
    },
  },
  "payment/bill/list": {
    duplicates: {
      chooseCompany:
        "Scelga un’azienda per controllare le sue fatture passive.",
    },
    widget: {
      empty: {
        hint: "Registri la fattura quando la riceve dal fornitore.",
      },
    },
  },
  "payment/invoice/list": {
    widget: {
      noInvoicesHint: "Scriva la Sua prima fattura.",
    },
  },
  "vibe/unified-ui/templates/control-panel": {
    noRecordsHint: "Tolga un filtro o cerchi qualcos’altro.",
  },
} satisfies OwnScopeTexts<SharedScopes>;
