import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  meta: {
    title: "{{appName}} einrichten",
    description: "Ersteinrichtung für deine selbst gehostete Instanz.",
  },
  stepOf: "Schritt {{current}} von {{total}}",
  back: "Zurück",
  continue: "Weiter",
  getKey: "Schlüssel holen",
  restart: {
    title: "Einstellungen werden übernommen",
    reload: "Seite neu laden",
  },
  welcome: {
    title: "Deine Instanz läuft.",
    inProgress:
      "Die Einrichtung dieser Instanz läuft bereits. Melde dich als Admin an, um sie abzuschließen.",
    start: "Einrichtung starten",
    signIn: "Als Admin anmelden",
  },
  readOnly: {
    title: "Einstellungen sind hier schreibgeschützt",
    body: "Diese Instanz liest ihre Einstellungen aus der Deployment-Umgebung, daher kann diese Seite nichts speichern. Trag sie dort ein, wo du deployst, und starte neu.",
  },
  admin: {
    title: "Administrator anlegen",
    shippedPassword:
      "Diese Installation hatte noch das mitgelieferte Passwort. Das kann jeder nachlesen, deshalb gilt es nicht mehr. Leg dein eigenes fest, dann geht es weiter. Deine Daten bleiben.",
    body: "Dieses Konto verwaltet die ganze Installation. Wähl deine eigene E-Mail-Adresse und dein eigenes Passwort.",
    code: "Einmalcode",
    codeHint:
      "Er steht im Server-Log, zusammen mit dem Link zu dieser Seite. Bei jedem Start gibt es einen neuen.",
    email: "E-Mail",
    password: "Passwort",
    confirm: "Passwort wiederholen",
    save: "Speichern und weiter",
    saving: "Konto wird angelegt",
    created: "Administrator angelegt",
    log: "Diese Installation gehört noch niemandem. Einmalcode: {{code}} Administrator hier anlegen: {{url}}",
    errors: {
      code: "Der Code stimmt nicht. Kopier ihn aus dem Server-Log.",
      newCode: "Zu viele Versuche. Im Server-Log steht jetzt ein neuer Code.",
      emailTaken:
        "Diese E-Mail-Adresse gehört zu einem anderen Konto. Nimm eine andere.",
      closed:
        "Diese Installation hat schon einen Administrator. Melde dich an.",
      failed: "Das Konto wurde nicht angelegt. Der Grund steht im Server-Log.",
      email: "Gib eine gültige E-Mail-Adresse ein.",
      passwordShort: "Mindestens 8 Zeichen.",
      passwordDefault: "Wähl ein eigenes Passwort, nicht das Standardpasswort.",
      mismatch: "Die Passwörter stimmen nicht überein.",
    },
  },
  ai: {
    title: "Wer antwortet im Chat?",
    body: "Der Chat braucht ein Modell, das antwortet. Ein Weg reicht, weitere kannst du jederzeit ergänzen.",
    question: "Such dir einen Weg aus",
    another: "Noch einen Weg hinzufügen",
    connected: "Verbunden: {{names}}",
    problem:
      "Antwortet nicht: {{names}}. Prüf dort den Schlüssel und das Guthaben.",
    provider: "Welcher Anbieter?",
    later: "Später machen",
    account: {
      title: "Ein unbottled.ai-Konto",
      hint: "Einmal anmelden, alle Modelle, bezahlt mit den Credits dieses Kontos.",
    },
    key: {
      title: "Dein eigener Schlüssel von einem Anbieter",
      hint: "Du zahlst direkt beim Anbieter.",
    },
    server: {
      title: "Dein eigener KI-Server",
      hint: "Die Modelle laufen auf deiner Hardware. Nichts verlässt dein Netz.",
    },
    all: {
      title: "Alle Wege zeigen",
      hint: "Schlüssel für Bilder, Stimme und Websuche, Abos und andere Instanzen.",
    },
  },
  mail: {
    title: "Welches Postfach verschickt die Mails?",
    body: "Ohne Postfach bekommt niemand ein neues Passwort oder eine Rechnung per Mail. Du kannst das später nachholen.",
  },
  extras: {
    skipFinish: "Überspringen und abschließen",
    finish: "Einrichtung abschließen",
    errors: {
      s3Incomplete:
        "S3-Speicher braucht Endpunkt, Region, Bucket und beide Schlüssel.",
    },
  },
  done: {
    title: "Alles bereit.",
    body: "Deine Instanz ist eingerichtet und gehört dir.",
    admin: "Admin-Zugang: {{email}}",
    aiUnbottled: "KI: dein unbottled.ai-Konto",
    aiKeys: "KI: deine eigenen Anbieterschlüssel",
    aiClaude: "KI: Claude Code auf diesem Rechner",
    aiNone:
      "Noch keine KI verbunden. Zum Chatten brauchst du einen Anbieter. Du kannst ihn jederzeit in den Admin-Einstellungen ergänzen.",
    start: "Chat starten",
    later: "Alles hier lässt sich später in den Admin-Einstellungen ändern.",
  },
};
