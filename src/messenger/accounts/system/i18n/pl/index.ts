import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  title: "Poczta wychodząca",
  description:
    "Z tego adresu aplikacja wysyła nowe hasła, faktury i powiadomienia. Te dane znajdziesz w ustawieniach swojej skrzynki.",
  tag: "poczta",
  submit: "Wyślij mail testowy i zapisz",
  sending: "Wysyłanie maila testowego",
  ready: "Maile wychodzą z {{sender}} przez {{server}}.",
  none: "Nie ma jeszcze konta pocztowego. Do tego czasu nikt nie dostanie mailem nowego hasła ani faktury.",
  sent: "Mail testowy poszedł na {{email}}, a konto jest zapisane. Zajrzyj do skrzynki, także do spamu.",
  captured:
    "To serwer deweloperski: wszystkie inne maile zostają w .tmp/mail-sink i nie są wysyłane.",
  unavailable: "To teraz niedostępne.",
  fields: {
    sender: { label: "Adres nadawcy", hint: "Tak widzi go odbiorca." },
    senderName: {
      label: "Nazwa nadawcy",
      hint: "Na przykład nazwa twojej firmy.",
    },
    host: {
      label: "Serwer poczty wychodzącej (SMTP)",
      hint: "Na przykład smtp.example.com",
    },
    port: { label: "Port", hint: "Zwykle 587, czasem 465." },
    username: {
      label: "Nazwa użytkownika",
      hint: "Często to sam adres e-mail.",
    },
    password: {
      label: "Hasło",
      hint: "Niektóre skrzynki wymagają tu hasła aplikacji.",
    },
  },
  mail: {
    subject: "Mail testowy od {{name}}",
    text: "Działa: {{name}} może wysyłać maile.",
  },
  errors: {
    login:
      "{{server}} odrzucił nazwę użytkownika lub hasło. Niektóre skrzynki wymagają hasła aplikacji. ({{detail}})",
    unreachable:
      "Nie można połączyć się z {{server}}. Sprawdź serwer i port. ({{detail}})",
    sender: "{{server}} nie przyjmuje tego adresu nadawcy. ({{detail}})",
    other: "Mail testowy nie wyszedł. Nic nie zapisano. ({{detail}})",
  },
};
