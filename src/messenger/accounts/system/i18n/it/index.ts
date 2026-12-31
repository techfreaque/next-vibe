import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  title: "Posta in uscita",
  description:
    "Da questo indirizzo l'app invia nuove password, fatture e avvisi. Trovi questi dati nelle impostazioni della tua casella.",
  tag: "posta",
  submit: "Invia email di prova e salva",
  sending: "Invio dell'email di prova",
  ready: "Le email partono da {{sender}} tramite {{server}}.",
  none: "Ancora nessun account di posta. Fino ad allora nessuno riceve nuove password o fatture via email.",
  sent: "L'email di prova è andata a {{email}} e l'account è salvato. Guarda nella posta in arrivo, anche nello spam.",
  captured:
    "Questo è un server di sviluppo: tutte le altre email restano in .tmp/mail-sink e non vengono inviate.",
  unavailable: "Al momento non è disponibile.",
  fields: {
    sender: {
      label: "Indirizzo del mittente",
      hint: "È quello che vede chi riceve.",
    },
    senderName: {
      label: "Nome del mittente",
      hint: "Per esempio il nome della tua azienda.",
    },
    host: {
      label: "Server della posta in uscita (SMTP)",
      hint: "Per esempio smtp.example.com",
    },
    port: { label: "Porta", hint: "Di solito 587, a volte 465." },
    username: { label: "Nome utente", hint: "Spesso è l'indirizzo stesso." },
    password: {
      label: "Password",
      hint: "Alcune caselle chiedono qui una password per le app.",
    },
  },
  mail: {
    subject: "Email di prova da {{name}}",
    text: "Funziona: {{name}} può inviare email.",
  },
  errors: {
    login:
      "{{server}} ha rifiutato nome utente o password. Alcune caselle vogliono una password per le app. ({{detail}})",
    unreachable:
      "{{server}} non è raggiungibile. Controlla server e porta. ({{detail}})",
    sender: "{{server}} non accetta questo indirizzo mittente. ({{detail}})",
    other:
      "L'email di prova non è partita. Non è stato salvato nulla. ({{detail}})",
  },
};
