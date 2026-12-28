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
    body: "Sichere sie mit deinem eigenen Admin-Zugang, verbinde eine KI und leg los. Dauert zwei Minuten.",
    inProgress:
      "Die Einrichtung dieser Instanz läuft bereits. Melde dich als Admin an, um sie abzuschließen.",
    failed:
      "Der eingebaute Admin-Zugang hat nicht funktioniert. Falls du ihn schon geändert hast, melde dich mit deinem eigenen an.",
    start: "Einrichtung starten",
    starting: "Wird gestartet",
    signIn: "Als Admin anmelden",
  },
  readOnly: {
    title: "Einstellungen sind hier schreibgeschützt",
    body: "Diese Instanz liest ihre Einstellungen aus der Deployment-Umgebung, daher kann diese Seite nichts speichern. Trag sie dort ein, wo du deployst, und starte neu.",
  },
  admin: {
    confirm: "Passwort wiederholen",
    save: "Speichern und weiter",
    errors: {
      email: "Gib eine gültige E-Mail-Adresse ein.",
      passwordShort: "Mindestens 8 Zeichen.",
      passwordDefault: "Wähl ein eigenes Passwort, nicht das Standardpasswort.",
      mismatch: "Die Passwörter stimmen nicht überein.",
    },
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
