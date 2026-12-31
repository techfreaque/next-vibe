import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  title: "Ausgehende Mails",
  description:
    "Von dieser Adresse verschickt die App neue Passwörter, Rechnungen und Hinweise. Die Angaben findest du in den Einstellungen deines Postfachs.",
  tag: "mail",
  submit: "Testmail senden und speichern",
  sending: "Testmail wird gesendet",
  ready: "Mails gehen von {{sender}} über {{server}} raus.",
  none: "Noch kein Mailkonto. So lange bekommt niemand ein neues Passwort oder eine Rechnung per Mail.",
  sent: "Die Testmail ging an {{email}}, das Konto ist gespeichert. Schau in den Posteingang, auch in den Spam.",
  captured:
    "Das ist ein Entwicklungsserver: Alle anderen Mails bleiben in .tmp/mail-sink und werden nicht verschickt.",
  unavailable: "Das geht gerade nicht.",
  fields: {
    sender: {
      label: "Absenderadresse",
      hint: "Sie steht beim Empfänger als Absender.",
    },
    senderName: {
      label: "Absendername",
      hint: "Zum Beispiel der Name deiner Firma.",
    },
    host: {
      label: "Postausgangsserver (SMTP)",
      hint: "Zum Beispiel smtp.example.com",
    },
    port: { label: "Port", hint: "Meist 587, manchmal 465." },
    username: { label: "Benutzername", hint: "Oft die Mailadresse selbst." },
    password: {
      label: "Passwort",
      hint: "Manche Postfächer verlangen hier ein App-Passwort.",
    },
  },
  mail: {
    subject: "Testmail von {{name}}",
    text: "Es klappt: {{name}} kann Mails verschicken.",
  },
  errors: {
    login:
      "{{server}} hat Benutzername oder Passwort abgelehnt. Manche Postfächer verlangen ein App-Passwort. ({{detail}})",
    unreachable:
      "{{server}} ist nicht erreichbar. Prüf Server und Port. ({{detail}})",
    sender: "{{server}} nimmt diese Absenderadresse nicht an. ({{detail}})",
    other:
      "Die Testmail ging nicht raus. Es wurde nichts gespeichert. ({{detail}})",
  },
};
