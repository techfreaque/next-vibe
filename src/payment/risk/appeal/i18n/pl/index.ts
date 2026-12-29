import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tag: "Odwołania od zwrotów ze względów bezpieczeństwa",
  customer: {
    title: "Odwołania od decyzji o płatności",
    refundedTitle: "Zwróciliśmy Ci {{amount}}",
    voidedTitle: "Anulowaliśmy płatność na {{amount}}",
    paidOn: "Płatność kartą z dnia {{date}}",
    description:
      "Zobacz płatności kartą, które zwróciliśmy lub anulowaliśmy ze względów bezpieczeństwa, i sprawdź, na jakim etapie są Twoje odwołania.",
    appeal: "Odwołaj się i potwierdź tożsamość",
    decidedOn: "Data decyzji: {{date}}",
    reason:
      "Zwróciliśmy pieniądze, bo nie udało się potwierdzić, że płaciła osoba, do której należy karta.",
    reasonVoided:
      "Anulowaliśmy tę płatność, zanim pobraliśmy pieniądze z karty, bo nie udało się potwierdzić, że płaciła osoba, do której należy karta.",
    notStarted: "Nie złożono",
    approved: "Możesz znów zapłacić kartą.",
    denied: "Nadal możesz płacić kryptowalutą i korzystać z bezpłatnego planu.",
  },
  submit: {
    title: "Odwołaj się od decyzji o płatności",
    description:
      "Podaj dane karty użytej do tej płatności. Prześlij zdjęcie dokumentu z imieniem i nazwiskiem posiadacza karty oraz selfie, na którym trzymasz dokument i odręcznie zapisany kod. Na dokumencie możesz zasłonić wszystko poza imieniem, nazwiskiem i zdjęciem.",
    cardLast4: "Ostatnie cztery cyfry karty",
    issuerCountry: "Kraj wydania karty",
    countryHelp: "Podaj dwuliterowy kod kraju, na przykład PL lub DE.",
    documentType: "Rodzaj dokumentu",
    document: "Zdjęcie dokumentu",
    selfie: "Selfie z dokumentem i kodem",
    privacy:
      "Twoje odwołanie rozpatrzy osoba, która porówna zdjęcia. Przechowamy je w naszej bazie do czasu decyzji, a potem usuniemy. Zdjęcia nie trafią do dostawcy AI.",
    consent:
      "Zgadzam się, by osoba rozpatrująca to odwołanie porównała moją twarz na selfie ze zdjęciem w dokumencie.",
    message: "Co się stało?",
    send: "Wyślij odwołanie",
    done: "Twoje odwołanie wpłynęło.",
  },
  review: {
    title: "Odwołania od zwrotów ze względów bezpieczeństwa",
    description:
      "Rozpatruj odwołania klientów od zwrotów ze względów bezpieczeństwa.",
    allStatuses: "Wszystkie statusy",
    clearFilters: "Wyczyść filtry",
    empty: "Brak odwołań spełniających te warunki.",
    customer: "Identyfikator konta",
    identity: "Weryfikacja tożsamości przy tym zwrocie",
    openProof: "Zobacz dowody",
    proofInstructions:
      "Przed decyzją sprawdź nazwisko na dokumencie i nazwisko posiadacza karty, porównaj zdjęcia i zweryfikuj odręczny kod.",
    cardMatched: "Cyfry karty i kraj jej wydania się zgadzają.",
    cardUnverified: "Nie udało się potwierdzić podanych danych karty.",
    noIdentity: "Brak weryfikacji",
    submittedAt: "Data wpływu",
    decidedAt: "Data decyzji",
    reviewer: "Identyfikator osoby rozpatrującej",
    deletedReviewer: "Konto usunięte",
    decide: "Rozpatrz odwołanie",
    decideDescription: "Zapisz wynik rozpatrzenia i uzasadnienie decyzji.",
    note: "Notatka wewnętrzna",
    noteHint:
      "Wskaż, na czym opierasz decyzję. Notatka jest widoczna wewnętrznie.",
    save: "Zapisz decyzję",
    saved: "Decyzja została zapisana.",
  },
  fields: {
    transaction: "Identyfikator płatności",
    status: "Status",
    page: "Strona",
    more: "Więcej wyników",
    appealId: "Identyfikator odwołania",
    decision: "Decyzja",
  },
  status: {
    pending: "Czeka na rozpatrzenie",
    approved: "Uwzględnione",
    rejected: "Odrzucone",
  },
  decision: {
    approve: "Uwzględnij odwołanie",
    reject: "Odrzuć odwołanie",
  },
  paging: {
    previous: "Poprzednia strona",
    next: "Następna strona",
  },
  errors: {
    webOnly: "Otwórz odwołanie w aplikacji, aby przejść dalej.",
    cardUnavailable: "Nie udało się pobrać danych karty dla tej płatności.",
    proofRequired:
      "Do uznania odwołania potrzebne są dokument, selfie i zgodne dane karty.",
    validation: "Sprawdź pola i spróbuj ponownie.",
    network: "Połączenie zostało przerwane. Spróbuj ponownie.",
    unauthorized: "Zaloguj się, aby kontynuować.",
    forbidden:
      "Do rozpatrywania odwołań potrzebujesz uprawnień administratora.",
    notFound: "Nie udało się znaleźć tego odwołania.",
    ineligible: "Od zwrotu tej płatności nie można się odwołać.",
    selfReview: "Twoje odwołanie musi rozpatrzyć inny administrator.",
    conflict: "Decyzja w sprawie tego odwołania już zapadła.",
    server: "Nie udało się obsłużyć żądania. Spróbuj ponownie.",
    unsaved: "Masz niezapisane zmiany.",
  },
};
