import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  list: {
    reason: "Problem z dostarczeniem",
    since: "Data otwarcia sprawy",
    title: "Problemy z mailami o zwrotach",
    description:
      "Klienci, którym zwróciliśmy pieniądze w ramach ochrony przed oszustwem, a którzy nadal nie dostali wiadomości: mail wrócił, wysyłka została przerwana albo nigdy nie ruszyła.",
    empty: "Wszyscy klienci ze zwrotem dostali wiadomość.",
  },
  settle: {
    title: "Rozwiąż sprawę maila o zwrocie",
    description:
      "Zapisz maila wysłanego ręcznie albo wyślij standardową wiadomość jeszcze raz. Mail, który już wyszedł, nigdy nie pójdzie drugi raz.",
    caseId: "Sprawa zwrotu",
    action: "Co zrobić",
    actionHelp:
      "Do zapisania potrzebne jest ID wysłanej wiadomości. Ponowna wysyłka używa standardowego tekstu w języku klienta.",
    messageId: "ID wiadomości",
    messageIdHelp:
      "Znajdziesz je w odpowiedzi narzędzia pocztowego. Mail musiał trafić do tego klienta i nie mógł wrócić.",
    submit: "Zatwierdź",
    done: "Sprawa maila jest załatwiona.",
    queued:
      "Limit dostawcy poczty został osiągnięty. Mail wyjdzie przy następnym przebiegu, w ciągu 30 minut.",
  },
  problem: {
    bounced: "Mail wrócił",
    abandoned: "Wysyłka przerwana",
    notSent: "Nie wysłano",
    unfinished: "Zwrot niedokończony",
  },
  action: {
    record: "Zapisz maila wysłanego ręcznie",
    resend: "Wyślij standardową wiadomość ponownie",
  },
  errors: {
    forbidden: "Wymagany dostęp administratora.",
    missing: "Ta sprawa nie ma otwartego problemu z mailem.",
    noMail: "Nie ma dostarczonego maila o tym ID do tego klienta.",
    conflict: "Ten mail został w międzyczasie wysłany lub załatwiony.",
    alreadySent:
      "Ten mail jest zapisany jako wysłany. Zapisz go, podając ID wiadomości.",
    ownText:
      "Standardowy tekst nie pasuje: nie wszystkie płatności w tej sprawie zwróciliśmy sami. Napisz do klienta, a potem zapisz tego maila.",
    unconfirmed:
      "Serwer pocztowy nie potwierdził wysyłki. Zanim spróbujesz ponownie, sprawdź dziennik błędów.",
    failed: "Nie udało się obsłużyć maila o zwrocie.",
  },
};
