import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  title: "Napisz newsletter",
  description: "Wyślij próbę na potwierdzony adres e-mail swojego konta.",
  subject: "Temat",
  body: "Wiadomość",
  subjectRequired: "Wpisz temat.",
  subjectTooLong: "Skróć temat do 180 znaków.",
  bodyRequired: "Wpisz wiadomość.",
  bodyTooLong: "Skróć wiadomość do 20 000 znaków.",
  send: "Wyślij próbę do siebie",
  sending: "Wysyłamy próbę…",
  complete: "Próba wysłana",
  capturedTitle: "Próba zapisana lokalnie",
  captured:
    "Próba „{{subject}}” dla {{email}} została zapisana na tym serwerze. Żaden e-mail nie wyszedł.",
  sent: "Próba „{{subject}}” wysłana na {{email}}.",
  next: "Subskrybenci nic nie dostali. Sprawdź, kto dostałby newsletter.",
  recipients: "Zobacz odbiorców",
  recipient: "Odbiorca",
  capturedLabel: "Zapisano lokalnie",
  failed: "Nie udało się wysłać próby. Spróbuj ponownie.",
  missingAddress: "Potwierdź adres e-mail konta, zanim wyślesz próbę.",
  localOnly:
    "Próba zostanie w środowisku testowym. Żaden e-mail z niego nie wyjdzie.",
  draftSaved: "Szkic zapisany w tej karcie.",
  testSubject: "Próba: {{subject}}",
};
