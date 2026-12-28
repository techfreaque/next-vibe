import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  category: "Account",
  title: "Verifica la tua email",
  titleShort: "Verifica email",
  description:
    "Conferma il tuo indirizzo email con il link che ti abbiamo inviato. Chiama senza token per inviare di nuovo il link.",
  tag: "verifica-email",
  token: {
    label: "Token di verifica",
    description:
      "Dal link nella tua email di verifica. Lascia vuoto per inviare di nuovo l'email.",
    placeholder: "Token dall'e-mail",
  },
  response: {
    verified: "Verificato",
    message: "Stato",
    email: "Email",
    emailChanged: "E-mail cambiata",
  },
  widget: {
    heroTitle: "Conferma la tua email",
    heroDescription: "Basta un clic per verificare il tuo indirizzo.",
    confirmButton: "Verifica la mia email",
    confirming: "Verifica in corso…",
    doneTitle: "Email verificata",
    doneDescription: "Hai confermato il tuo indirizzo. È tutto pronto.",
    resend: "Inviami un nuovo link",
    continue: "Continua",
    changedTitle: "E-mail cambiata",
    changedDescription:
      "Ora accedi con {{email}}. Il vecchio indirizzo non è più in uso.",
  },
  accountChallenge: {
    settings: "Impostazioni account",
    prompt:
      "Inserisci il codice di sei cifre inviato a {{email}}. È valido per 30 minuti. Puoi anche aprire il link nell’email e accedere di nuovo.",
    mail: "Conferma il tuo indirizzo con il link qui sotto. Per accedere puoi anche inserire questo codice entro 30 minuti.",
    notice:
      "Verifica l’indirizzo {{email}}. Nel frattempo puoi continuare a usare il tuo account.",
    undeliverable:
      "Non siamo riusciti a consegnare l’email a {{email}}. Se hai già effettuato l’accesso, controlla l’indirizzo nelle impostazioni. In alternativa, contatta l’assistenza.",
    invalid:
      "Il codice è errato o scaduto. Controlla l’ultima email o richiedi un nuovo codice.",
    paced:
      "Il tuo provider di posta sta ricevendo molte nostre email in questo momento. Riprova tra un minuto.",
    cooldown: "Attendi cinque minuti prima di richiedere un’altra email.",
    dismiss: "Nascondi",
  },
  creditsPrompt: {
    titleCredits:
      "Conferma l’email e ricevi fino a {{count}} crediti gratis al mese",
    descriptionCredits:
      "Apri il link che ti abbiamo inviato. Non è arrivato? Fattene mandare un altro.",
    title: "Conferma la mia email",
    description:
      "Apri il link che ti abbiamo inviato e controlla i crediti disponibili.",
    resend: "Invia di nuovo il link",
    sending: "Invio in corso…",
    sent: "Link inviato a {{email}}. Controlla anche la posta indesiderata.",
  },
  email: {
    subject: "Conferma la tua email per {{appName}}",
    title: "Conferma la tua email",
    previewText:
      "Conferma l’indirizzo email per completare la configurazione dell’account.",
    greeting: "Ciao {{name}},",
    body: "Dopo la conferma, il tuo account può usare fino a {{credits}} crediti gratuiti al mese. Non serve una carta.",
    newsletter:
      "Questo link conferma anche l’iscrizione alla newsletter. Una volta effettuato l’accesso, puoi controllare se il tuo account ha ricevuto il bonus.",
    button: "Conferma la mia email",
    reminder: {
      subject: "Devi ancora confermare il tuo indirizzo email?",
      previewText: "Usa il link per confermare il tuo indirizzo.",
      body: "Usa il link per verificare il tuo account {{appName}}, poi accedi per controllare i crediti disponibili.",
    },
    expiry:
      "Il link è valido per {{days}} giorni. Se non hai creato tu l’account, ignora questa email.",
    signoff: "Il team di {{appName}}",
  },
  changedNotice: {
    subject: "L’indirizzo email del tuo account {{appName}} è cambiato",
    title: "Il tuo indirizzo email è cambiato",
    previewText: "Il tuo account {{appName}} non usa più questo indirizzo.",
    greeting: "Ciao {{name}},",
    body: "il tuo account {{appName}} ora usa {{email}}. Con {{oldEmail}} non puoi più accedere e le email sul tuo account arriveranno al nuovo indirizzo.",
    notYouTitle: "Non sei stato tu?",
    notYou:
      "Forse qualcun altro è entrato nel tuo account. Rispondi a questa email o scrivi subito al supporto: controlleremo la modifica e metteremo al sicuro il tuo account.",
    button: "Contatta il supporto",
    signoff: "Il team di {{appName}}",
  },
  emailTemplates: {
    name: "Verifica e-mail",
    description:
      "Inviato dopo l'iscrizione e su richiesta per verificare l'e-mail dell'account",
    category: "Account",
  },
  errors: {
    emailTaken:
      "Un altro account usa già questo indirizzo. La tua email non è stata modificata.",
    invalidToken:
      "Il link di verifica non è valido oppure è scaduto. Richiedine uno nuovo dalle impostazioni.",
    userNotFound: "Account non trovato.",
    failed: "Impossibile verificare l’email.",
    needLogin: "Accedi per ricevere di nuovo l’email di verifica.",
    validation: {
      title: "Errore di convalida",
      description: "Controlla i dati inseriti e riprova",
    },
    unauthorized: {
      title: "Autenticazione richiesta",
      description: "Accedi per ricevere di nuovo l’email di verifica",
    },
    server: {
      title: "Errore del server",
      description: "La verifica non è riuscita a causa di un errore del server",
    },
    unknown: {
      title: "Errore sconosciuto",
      description: "Si è verificato un errore imprevisto",
    },
    network: {
      title: "Errore di rete",
      description: "Connessione di rete non riuscita",
    },
    forbidden: {
      title: "Accesso non consentito",
      description: "Non hai il permesso di farlo.",
    },
    notFound: {
      title: "Account o sessione non trovati",
      description: "L'account non è stato trovato",
    },
    unsavedChanges: {
      title: "Modifiche non salvate",
      description: "Hai modifiche non salvate",
    },
    conflict: {
      title: "Conflitto",
      description: "Si è verificato un conflitto",
    },
  },
  success: {
    title: "Fatto",
    description: "Verifica e-mail aggiornata",
    verified: "Abbiamo verificato la tua email.",
    alreadyVerified: "La tua email è già verificata.",
    emailChanged: "Fatto. La tua email ora è {{email}}.",
    sent: "Email di verifica inviata. Controlla la posta.",
  },
};
