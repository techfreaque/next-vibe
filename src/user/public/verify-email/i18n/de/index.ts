import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  category: "Konto",
  title: "E-Mail bestätigen",
  titleShort: "E-Mail bestätigen",
  description:
    "Bestätige deine E-Mail-Adresse über den Link, den wir dir geschickt haben. Ohne Token wird der Link erneut gesendet.",
  tag: "email-bestaetigen",
  token: {
    label: "Bestätigungs-Token",
    description:
      "Aus dem Link in deiner Bestätigungs-E-Mail. Leer lassen, um die E-Mail erneut zu senden.",
    placeholder: "Token aus der E-Mail",
  },
  response: {
    verified: "Bestätigt",
    message: "Status",
    email: "E-Mail",
    emailChanged: "E-Mail geändert",
  },
  widget: {
    heroTitle: "E-Mail bestätigen",
    heroDescription: "Ein Klick, und deine Adresse ist bestätigt.",
    confirmButton: "E-Mail bestätigen",
    confirming: "Wird bestätigt...",
    doneTitle: "E-Mail bestätigt",
    doneDescription: "Deine Adresse ist bestätigt. Alles erledigt.",
    resend: "Neuen Link senden",
    continue: "Weiter",
    changedTitle: "E-Mail geändert",
    changedDescription:
      "Du meldest dich ab jetzt mit {{email}} an. Die alte Adresse ist nicht mehr aktiv.",
  },
  accountChallenge: {
    settings: "Kontoeinstellungen",
    prompt:
      "Gib den sechsstelligen Code ein, den wir an {{email}} geschickt haben. Er gilt 30 Minuten. Du kannst auch den Link in der E-Mail öffnen und dich danach anmelden.",
    mail: "Bestätige deine E-Mail-Adresse über den Link unten. Beim Anmelden kannst du auch diesen Code eingeben. Er gilt 30 Minuten.",
    notice:
      "Bestätige deine E-Mail-Adresse {{email}}. Bis dahin kannst du dein Konto weiter nutzen.",
    undeliverable:
      "Die E-Mail an {{email}} konnte nicht zugestellt werden. Wenn du angemeldet bist, prüfe die Adresse in den Einstellungen. Sonst wende dich an den Support.",
    invalid:
      "Der Code ist falsch oder abgelaufen. Prüfe die neueste E-Mail oder fordere einen neuen Code an.",
    paced:
      "Dein Mailanbieter bekommt gerade viel Post von uns. Versuch es in einer Minute noch einmal.",
    cooldown: "Warte fünf Minuten, bevor du eine neue E-Mail anforderst.",
    dismiss: "Ausblenden",
  },
  creditsPrompt: {
    titleCredits:
      "E-Mail bestätigen, bis zu {{count}} Gratis-Credits im Monat bekommen",
    descriptionCredits:
      "Öffne den Link aus unserer E-Mail. Nichts angekommen? Schick dir einen neuen.",
    title: "E-Mail bestätigen",
    description:
      "Öffne den Link aus unserer E-Mail und prüfe danach dein Guthaben.",
    resend: "Link erneut senden",
    sending: "Wird gesendet...",
    sent: "Link an {{email}} gesendet. Schau auch im Spam-Ordner nach.",
  },
  email: {
    subject: "Bestätige deine E-Mail-Adresse für {{appName}}",
    title: "E-Mail bestätigen",
    previewText:
      "Bestätige deine E-Mail-Adresse, um dein Konto fertig einzurichten.",
    greeting: "Hallo {{name}},",
    body: "Nach der Bestätigung kannst du mit deinem Konto monatlich bis zu {{credits}} Gratis-Credits nutzen. Du brauchst keine Kreditkarte.",
    newsletter:
      "Dieser Link bestätigt auch deine Newsletter-Anmeldung. Nach dem Anmelden siehst du, ob dein Konto den Bonus erhalten hat.",
    button: "E-Mail bestätigen",
    reminder: {
      subject: "Hast du deine E-Mail-Adresse schon bestätigt?",
      previewText: "Über den Link kannst du deine Adresse bestätigen.",
      body: "Bestätige dein {{appName}}-Konto über den Link und melde dich an, um dein Guthaben zu prüfen.",
    },
    expiry:
      "Dieser Link ist {{days}} Tage gültig. Falls du kein Konto erstellt hast, ignoriere diese E-Mail.",
    signoff: "Dein {{appName}} Team",
  },
  changedNotice: {
    subject: "Die E-Mail-Adresse deines {{appName}}-Kontos wurde geändert",
    title: "Deine E-Mail-Adresse wurde geändert",
    previewText: "Dein {{appName}}-Konto läuft nicht mehr über diese Adresse.",
    greeting: "Hallo {{name}},",
    body: "dein {{appName}}-Konto läuft jetzt über {{email}}. Mit {{oldEmail}} kannst du dich nicht mehr anmelden, und E-Mails zu deinem Konto gehen ab sofort an die neue Adresse.",
    notYouTitle: "Das warst du nicht?",
    notYou:
      "Dann hat womöglich jemand anderes Zugriff auf dein Konto. Antworte auf diese E-Mail oder melde dich sofort bei unserem Support, damit wir die Änderung prüfen und dein Konto sichern können.",
    button: "Support kontaktieren",
    signoff: "Dein {{appName}}-Team",
  },
  emailTemplates: {
    name: "E-Mail-Bestätigung",
    description:
      "Wird nach der Registrierung und auf Anfrage gesendet, um die Konto-E-Mail zu bestätigen",
    category: "Konto",
  },
  errors: {
    emailTaken:
      "Diese Adresse gehört inzwischen zu einem anderen Konto. Deine E-Mail bleibt unverändert.",
    invalidToken:
      "Dieser Bestätigungslink ist ungültig oder abgelaufen. Fordere in den Einstellungen einen neuen an.",
    userNotFound: "Konto nicht gefunden.",
    failed: "Die E-Mail konnte nicht bestätigt werden.",
    needLogin: "Melde dich an, um die Bestätigungs-E-Mail erneut zu senden.",
    validation: {
      title: "Validierungsfehler",
      description: "Prüfe deine Eingabe und versuche es erneut",
    },
    unauthorized: {
      title: "Nicht autorisiert",
      description: "Melde dich an, um die Bestätigungs-E-Mail erneut zu senden",
    },
    server: {
      title: "Serverfehler",
      description: "Bestätigung wegen eines Serverfehlers fehlgeschlagen",
    },
    unknown: {
      title: "Unbekannter Fehler",
      description: "Ein unerwarteter Fehler ist aufgetreten",
    },
    network: {
      title: "Netzwerkfehler",
      description: "Netzwerkverbindung fehlgeschlagen",
    },
    forbidden: {
      title: "Zugriff verweigert",
      description: "Dafür fehlt dir die Berechtigung",
    },
    notFound: {
      title: "Nicht gefunden",
      description: "Konto konnte nicht gefunden werden",
    },
    unsavedChanges: {
      title: "Ungespeicherte Änderungen",
      description: "Du hast ungespeicherte Änderungen",
    },
    conflict: {
      title: "Konflikt",
      description: "Ein Konflikt ist aufgetreten",
    },
  },
  success: {
    title: "Erledigt",
    description: "E-Mail-Bestätigung aktualisiert",
    verified: "Deine E-Mail ist bestätigt.",
    alreadyVerified: "Deine E-Mail ist bereits bestätigt.",
    emailChanged: "Erledigt. Deine E-Mail lautet jetzt {{email}}.",
    sent: "Bestätigungs-E-Mail gesendet. Schau in dein Postfach.",
  },
};
