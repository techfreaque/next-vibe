import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  signIn: {
    title: "Anmelden",
    intro:
      "Im Konto sehen Sie, wie weit Ihre Installation ist, und finden Ihre Rechnungen.",
    submitting: "Sie werden angemeldet…",
    emailHint: "Die Adresse, mit der Sie Ihr Konto angelegt haben.",
    password: "Passwort",
    passwordHint: "Das Passwort, das Sie beim Anlegen gewählt haben.",
    remember: "Angemeldet bleiben",
    create: "Noch kein Konto? Konto anlegen",
    appCode: "Geben Sie den 6-stelligen Code aus Ihrer Authenticator-App ein.",
    recoveryCode:
      "Geben Sie einen Ihrer Wiederherstellungscodes ein. Jeder gilt nur einmal.",
    pendingEmail:
      "Bitte bestätigen Sie zuerst Ihre E-Mail-Adresse, dann können Sie sich anmelden.",
    done: "Sie sind angemeldet.",
  },
  signUp: {
    title: "Konto anlegen",
    intro:
      "Ein Konto für Ihre Bestellung, Ihre Rechnungen und Ihre Installation.",
    name: "Ihr Name",
    nameHint: "So sprechen wir Sie an.",
    namePlaceholder: "Vor- und Nachname",
    nameMissing: "Bitte geben Sie Ihren Namen an.",
    nameTooLong: "Bitte höchstens 100 Zeichen.",
    emailHint:
      "Damit melden Sie sich an. Wir schicken Ihnen einen Code zur Bestätigung.",
    emailPlaceholder: "name@beispiel.de",
    passwordHint:
      "Mindestens 8 Zeichen mit Groß- und Kleinbuchstaben und einer Zahl.",
    passwordPlaceholder: "Passwort wählen",
    repeatMissing: "Bitte wiederholen Sie Ihr Passwort.",
    readPrefix: "Bitte lesen Sie die",
    termsMissing:
      "Bitte akzeptieren Sie die Nutzungsbedingungen und bestätigen Sie, dass Sie mindestens 13 Jahre alt sind.",
  },
  confirm: {
    title: "Bitte sehen Sie in Ihr Postfach",
    description:
      "Schließen Sie die Anmeldung mit dem Code oder Link aus unserer E-Mail ab.",
    suggestion: "Meinten Sie {{email}}?",
    invalid:
      "Der Code oder Link ist ungültig oder abgelaufen. Bitte fordern Sie einen neuen Code an.",
    expired:
      "Diese Anmeldung ist abgelaufen. Bitte beginnen Sie noch einmal, dann bekommen Sie einen neuen Code.",
    slowMail:
      "Outlook und Hotmail stellen unsere E-Mails gerade verspätet zu. Bitte sehen Sie im Spam-Ordner nach oder nehmen Sie eine andere Adresse. Ein neuer Code macht den alten ungültig.",
  },
  shared: {
    email: "E-Mail-Adresse",
    emailMissing: "Bitte geben Sie Ihre E-Mail-Adresse ein.",
    emailInvalid: "Bitte geben Sie eine gültige E-Mail-Adresse ein.",
    passwordMissing: "Bitte geben Sie Ihr Passwort ein.",
    checkInput:
      "Bitte prüfen Sie Ihre Angaben und versuchen Sie es noch einmal.",
    unsaved: "Ihre Änderungen sind nicht gespeichert.",
  },
};
