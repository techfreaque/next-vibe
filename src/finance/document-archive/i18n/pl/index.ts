import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  attachBillFile: "Dołącz plik lub zdjęcie faktury",
  list: {
    search: "Dostawca, numer faktury lub plik",
    title: "Archiwum dokumentów",
    description:
      "Oryginalne pliki faktur od dostawców, bezpiecznie przechowywane.",
    empty: "Brak plików faktur z tego roku.",
  },
  register: {
    title: "Zapisz oryginał",
    description: "Wybierz oryginalny plik PDF, XML, JPG lub PNG do 2 MiB.",
  },
  original: {
    title: "Sprawdź i pobierz",
    description: "Sprawdź integralność pliku przed pobraniem.",
    provenance: "Dane archiwizacji",
  },
  export: {
    title: "Pobierz cały rok",
    description:
      "Pobierz części ZIP z oryginałami, spisem plików i sumami SHA-256.",
    more: "Zapisz tę część ZIP i przejdź do następnej.",
    complete: "To ostatnia część ZIP.",
  },
  hold: {
    title: "Przechowywanie i blokada usunięcia",
    description: "Podaj powód zmiany i numer sprawy, jeśli go masz.",
    clear: "Brak aktywnej blokady prawnej",
  },
  retention: {
    unconfirmed: "Termin przechowywania dokumentu wymaga potwierdzenia.",
    jurisdiction:
      "Ustal właściwy kraj i okres przechowywania. Zachowaj oryginał do czasu weryfikacji.",
    date: "Sprawdź przepisy obowiązujące w dniu wystawienia. Zachowaj oryginał do czasu weryfikacji.",
    category:
      "Poproś księgowość o potwierdzenie rodzaju dokumentu i okresu księgowego. Do tego czasu zachowaj oryginał.",
    extensions:
      "Poproś księgowość o sprawdzenie, czy VAT, kontrola lub inne przepisy wydłużają minimalny okres.",
    vatAct: "Słowacka ustawa o VAT, § 76",
  },
  actions: {
    back: "Wstecz",
    search: "Szukaj",
    first: "Pierwsza strona",
    next: "Dalej",
    saved: "Zapisano w archiwum",
    reused: "Ten plik jest już przypisany do tej faktury.",
    download: "Pobierz plik",
    downloadStarted: "Pobieranie rozpoczęte. Sprawdź pobrane pliki.",
    openBill: "Otwórz fakturę dostawcy",
    place: "Nałóż blokadę prawną",
    release: "Zwolnij blokadę prawną",
    browserFiles: "Prześlij lub pobierz oryginały w przeglądarce.",
  },
  fields: {
    company: "Firma",
    bill: "Faktura od dostawcy",
    id: "Identyfikator oryginału",
    sequence: "Numer porządkowy",
    date: "Data faktury",
    year: "Rok",
    supplier: "Dostawca",
    amount: "Kwota",
    currency: "Waluta",
    filename: "Nazwa pliku",
    file: "Plik źródłowy",
    format: "Rozpoznany format",
    bytes: "Rozmiar w bajtach",
    digest: "Suma kontrolna SHA-256",
    country: "Kraj rejestracji firmy",
    profile: "Profil przechowywania",
    act: "Podstawa prawna",
    minimumThrough: "Przechowywać co najmniej do",
    review: "Weryfikacja okresu przechowywania",
    held: "Blokada prawna aktywna",
    recordedAt: "Czas zapisu w bazie (UTC)",
    actor: "Zapisane przez",
    formerMember: "Ktoś, kogo już tu nie ma",
    platform: "Platforma zapisu",
    search: "Dostawca, numer faktury, data, kwota lub nazwa pliku",
    accountingDocument: "To dowód księgowy do zaksięgowanej faktury.",
    reused: "Oryginał już w archiwum",
    count: "Oryginały w tej części",
    reason: "Powód lub numer sprawy",
  },
  errors: {
    forbidden: "Twoja rola w firmie nie pozwala na tę operację w archiwum.",
    missing: "Brak pasującego rekordu lub oryginału.",
    invalid: "Sprawdź dane i wybierz plik w obsługiwanym formacie do 2 MiB.",
    conflict:
      "Blokada uległa zmianie. Otwórz oryginał ponownie i sprawdź jego stan.",
    integrity:
      "Plik nie przeszedł kontroli integralności. Skontaktuj się z administratorem archiwum.",
    server: "Nie udało się wykonać operacji w archiwum.",
    unsaved: "Zmiany nie zostały zapisane.",
  },
};
