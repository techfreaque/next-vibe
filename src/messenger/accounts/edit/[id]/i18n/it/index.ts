import { regionalCountryNames } from "next-vibe/core/i18n/core/regions";

import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tags: {
    messaging: "Messaggistica",
  },
  countries: {
    ...regionalCountryNames("it"),
    global: "Globale",
    de: "Germania",
    pl: "Polonia",
    fr: "Francia",
    us: "Stati Uniti",
  },
  languages: {
    it: "Italiano",
    es: "Spagnolo",
    sk: "Slovacco",
    hi: "Hindi",
    pt: "Portoghese",
    id: "Indonesiano",
    en: "Inglese",
    de: "Tedesco",
    pl: "Polacco",
    fr: "Francese",
  },
  get: {
    title: "Visualizza account di messaggistica",
    titleShort: "Visualizza account",
    description: "Recupera i dettagli dell'account di messaggistica",
  },
  enums: {
    channel: {
      email: "Email",
      sms: "SMS",
      whatsapp: "WhatsApp",
      telegram: "Telegram",
    },
    provider: {
      smtp: "SMTP",
      resend: "Resend",
      ses: "Amazon SES",
      mailgun: "Mailgun",
      sendgrid: "SendGrid",
      mailjet: "Mailjet",
      postmark: "Postmark",
      twilio: "Twilio",
      awsSns: "AWS SNS",
      messagebird: "MessageBird",
      http: "HTTP",
      whatsappBusiness: "WhatsApp Business",
      telegramBot: "Telegram Bot",
    },
    status: {
      active: "Attivo",
      inactive: "Inattivo",
      error: "Errore",
      testing: "In test",
    },
    securityType: {
      none: "Nessuna",
      tls: "TLS",
      ssl: "SSL",
      starttls: "STARTTLS",
    },
    imapAuthMethod: {
      plain: "Plain",
      oauth2: "OAuth2",
      xoauth2: "XOAUTH2",
    },
    campaignType: {
      leadCampaign: "Campagna lead",
      newsletter: "Newsletter",
      signupNurture: "Onboarding nuovi iscritti",
      retention: "Fidelizzazione",
      winback: "Recupero utenti",
      transactional: "Transazionale",
      notification: "Notifica",
      system: "Sistema",
    },
    emailJourneyVariant: {
      uncensoredConvert: "Convertito senza censura",
      sideHustle: "Entrata extra",
      quietRecommendation: "Consiglio discreto",
      signupNurture: "Onboarding nuovi iscritti",
      retention: "Fidelizzazione",
      winback: "Recupero utenti",
      newsletterMay2026: "Newsletter maggio 2026",
      newsletterNov2026: "Newsletter novembre 2026",
    },
    emailCampaignStage: {
      notStarted: "Non avviata",
      initial: "Iniziale",
      followup1: "Follow-up 1",
      followup2: "Follow-up 2",
      followup3: "Follow-up 3",
      nurture: "Fidelizzazione",
      reactivation: "Riattivazione",
    },
  },

  sections: {
    identity: "Identità dell'account",
    identitySubtitle: "Nome e impostazioni di base per questo account",
    smtp: "SMTP in uscita",
    smtpSubtitle: "Impostazioni del server per l'invio delle email",
    api: "Credenziali API",
    apiSubtitle: "Chiave API e token di accesso del provider",
    apiSubtitleSms: "Chiave API e ID mittente del provider",
    apiSubtitleWhatsapp:
      "Token API di WhatsApp Business e ID del numero di telefono",
    apiSubtitleTelegram:
      "Inserisci il token del tuo bot Telegram da @BotFather",
    apiTitleSms: "Credenziali provider SMS",
    apiTitleWhatsapp: "Credenziali WhatsApp Business",
    apiTitleTelegram: "Token del bot",
    imap: "IMAP in entrata",
    imapSubtitle:
      "Configura per ricevere e sincronizzare le email in entrata (facoltativo)",
    routing: "Instradamento email",
    routingSubtitle: "Controlla quali campagne e percorsi usano questo account",
    toggleHide: "Nascondi",
    toggleShow: "Mostra",
  },

  delete: {
    title: "Elimina account",
    titleShort: "Elimina account",
    description: "Elimina definitivamente questo account di messaggistica",
    container: {
      title: "Elimina account",
      description:
        "Sei sicuro di voler eliminare definitivamente questo account di messaggistica? Questa azione non può essere annullata.",
    },
    backButton: {
      label: "Annulla",
    },
    deleteButton: {
      label: "Elimina account",
    },
    success: {
      title: "Account eliminato",
      description:
        "L'account di messaggistica è stato eliminato definitivamente",
    },
  },
  put: {
    title: "Modifica account di messaggistica",
    titleShort: "Modifica account",
    description: "Aggiorna le impostazioni dell'account di messaggistica",
    success: {
      title: "Account aggiornato",
      description: "Account di messaggistica aggiornato con successo",
    },
  },
  fields: {
    id: { label: "ID", description: "ID dell'account" },
    name: {
      label: "Nome account",
      description: "Un nome univoco per questo account",
      placeholder: "es. SMTP principale",
    },
    description: {
      label: "Descrizione",
      description: "Descrizione facoltativa",
      placeholder: "Descrivi lo scopo di questo account",
    },
    channel: { label: "Canale", description: "Canale di comunicazione" },
    provider: { label: "Provider", description: "Fornitore del servizio" },
    status: { label: "Stato", description: "Stato dell'account" },
    priority: {
      label: "Priorità",
      description: "Numero più alto = priorità maggiore",
    },
    isDefault: {
      label: "Account predefinito",
      description: "Usa come predefinito per questo canale",
    },
    smtpHost: {
      label: "Host SMTP",
      description: "Nome host del server SMTP",
      placeholder: "smtp.example.com",
    },
    smtpPort: {
      label: "Porta SMTP",
      description: "Porta del server SMTP",
      placeholder: "587",
    },
    smtpSecurityType: {
      label: "Sicurezza",
      description: "Tipo di sicurezza della connessione",
    },
    smtpUsername: {
      label: "Nome utente SMTP",
      description: "Nome utente SMTP",
      placeholder: "user@example.com",
    },
    smtpPassword: {
      label: "Password SMTP",
      description: "Lascia vuoto per mantenere quella attuale",
      placeholder: "Nuova password o lascia vuoto",
    },
    smtpFromEmail: {
      label: "Email mittente",
      description: "Indirizzo email del mittente",
      placeholder: "noreply@example.com",
    },
    smtpFromName: {
      label: "Nome mittente",
      description: "Nome mittente visualizzato nei client email",
      placeholder: "Unbottled",
    },
    smtpConnectionTimeout: {
      label: "Timeout di connessione",
      description: "Timeout in millisecondi",
    },
    smtpMaxConnections: {
      label: "Connessioni massime",
      description: "Numero massimo di connessioni simultanee",
    },
    smtpRateLimitPerHour: {
      label: "Limite orario",
      description:
        "Email all'ora che il server accetta da questo login. Gli account con lo stesso login condividono il limite e vale il numero più basso.",
    },
    apiKey: {
      label: "Chiave API",
      description: "Lascia vuoto per mantenere quella attuale",
      placeholder: "Lascia vuoto per mantenere quella attuale",
    },
    apiToken: {
      label: "Token API",
      description: "Lascia vuoto per mantenere quello attuale",
      placeholder: "Lascia vuoto per mantenere quello attuale",
    },
    apiSecret: {
      label: "Segreto API",
      description: "Lascia vuoto per mantenere quello attuale",
      placeholder: "Lascia vuoto per mantenere quello attuale",
    },
    fromId: {
      label: "ID mittente",
      description: "Numero di telefono o ID mittente",
      placeholder: "+1234567890",
    },
    webhookUrl: {
      label: "URL webhook",
      description: "URL webhook per i messaggi in entrata",
      placeholder: "https://example.com/webhook",
    },
    imapHost: {
      label: "Host IMAP",
      description: "Nome host del server IMAP",
      placeholder: "imap.example.com",
    },
    imapPort: {
      label: "Porta IMAP",
      description: "Porta del server IMAP",
      placeholder: "993",
    },
    imapSecure: { label: "IMAP TLS", description: "Usa TLS/SSL per IMAP" },
    imapUsername: {
      label: "Nome utente IMAP",
      description: "Nome utente IMAP",
      placeholder: "user@example.com",
    },
    imapPassword: {
      label: "Password IMAP",
      description: "Lascia vuoto per mantenere quella attuale",
      placeholder: "Lascia vuoto per mantenere quella attuale",
    },
    imapAuthMethod: {
      label: "Metodo di autenticazione IMAP",
      description: "Metodo di autenticazione IMAP",
    },
    imapSyncEnabled: {
      label: "Attiva sincronizzazione",
      description: "Attiva la sincronizzazione automatica IMAP",
    },
    imapSyncInterval: {
      label: "Intervallo di sincronizzazione",
      description: "Intervallo di sincronizzazione in secondi",
    },
    imapMaxMessages: {
      label: "Max messaggi",
      description: "Numero massimo di messaggi da sincronizzare per cartella",
    },
    campaignTypes: {
      label: "Tipi di campagna",
      description: "Tipi di campagna gestiti da questo account",
      placeholder: "Seleziona tipi di campagna",
    },
    emailJourneyVariants: {
      label: "Varianti di percorso",
      description: "Varianti dei percorsi email",
      placeholder: "Seleziona varianti di percorso",
    },
    emailCampaignStages: {
      label: "Fasi della campagna",
      description: "Fasi della campagna",
      placeholder: "Seleziona fasi",
    },
    countries: {
      label: "Paesi",
      description: "Paesi di destinazione",
      placeholder: "Seleziona paesi",
    },
    languages: {
      label: "Lingue",
      description: "Lingue di destinazione",
      placeholder: "Seleziona lingue",
    },
    isExactMatch: {
      label: "Corrispondenza esatta",
      description: "Richiedi corrispondenza esatta di paese e lingua",
    },
    weight: {
      label: "Peso",
      description: "Peso per il bilanciamento del carico",
    },
    isFailover: {
      label: "Failover",
      description: "Usa come account di backup",
    },
    isSystem: {
      label: "Casella della piattaforma",
      description:
        "Casella operativa della piattaforma. Le credenziali arrivano dalle variabili d'ambiente; esclusa dalle campagne.",
    },
    failoverPriority: {
      label: "Priorità di failover",
      description: "Ordine di priorità di backup",
    },
  },
  response: {
    account: {
      id: "ID",
      name: "Nome",
      channel: "Canale",
      provider: "Provider",
      status: "Stato",
      healthStatus: "Salute",
      isDefault: "Predefinito",
      priority: "Priorità",
      smtpFromEmail: "Email mittente",
      smtpFromName: "Nome mittente",
      fromId: "ID mittente",
      smtpHost: "Host SMTP",
      smtpPort: "Porta SMTP",
      smtpSecurityType: "Sicurezza",
      smtpUsername: "Nome utente SMTP",
      imapHost: "Host IMAP",
      imapPort: "Porta IMAP",
      imapSyncEnabled: "Sincronizzazione IMAP",
      imapLastSyncAt: "Ultima sincronizzazione IMAP",
      campaignTypes: "Tipi di campagna",
      emailJourneyVariants: "Varianti di percorso",
      emailCampaignStages: "Fasi della campagna",
      countries: "Paesi",
      languages: "Lingue",
      isExactMatch: "Corrispondenza esatta",
      weight: "Peso",
      isFailover: "Failover",
      isSystem: "Casella della piattaforma",
      failoverPriority: "Priorità di failover",
      messagesSentTotal: "Messaggi inviati",
      lastUsedAt: "Ultimo utilizzo",
      createdAt: "Creato",
      updatedAt: "Aggiornato",
    },
  },
  errors: {
    validation: {
      title: "Errore di validazione",
      description: "Dati dell'account non validi",
    },
    unauthorized: {
      title: "Non autorizzato",
      description: "Richiesto accesso amministratore",
    },
    forbidden: { title: "Accesso negato", description: "Accesso negato" },
    notFound: { title: "Non trovato", description: "Account non trovato" },
    conflict: {
      title: "Conflitto di nome",
      description: "Esiste già un account con questo nome",
    },
    server: {
      title: "Errore del server",
      description: "Impossibile elaborare la richiesta",
      detail_get: "Impossibile caricare l'account: {{error}}",
      detail_update: "Impossibile salvare l'account: {{error}}",
      detail_delete: "Impossibile eliminare l'account: {{error}}",
    },
    networkError: {
      title: "Errore di rete",
      description: "Comunicazione di rete non riuscita",
    },
    unsavedChanges: {
      title: "Modifiche non salvate",
      description: "Hai modifiche non salvate",
    },
    unknown: {
      title: "Errore sconosciuto",
      description: "Si è verificato un errore imprevisto",
    },
  },
  success: {
    title: "Fatto",
    description: "Account caricato con successo",
  },
};
