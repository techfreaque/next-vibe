import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  search: "Szukaj według dostawcy, e-maila, numeru lub kwoty",
  page: "Strona",
  noMatches: "Nie znaleziono dokumentów pasujących do wyszukiwania.",
  taxPending:
    "Kwota podatku dostawcy jest nieznana. Potwierdź ją na podstawie dokumentu przed przyjęciem lub zaksięgowaniem faktury.",
  confirmTax: "Potwierdź podatek dostawcy",
  confirmTaxHint:
    "Wpisz zero tylko wtedy, gdy dokument dostawcy potwierdza brak podatku.",
  title: "Faktury dostawców z poczty",
  description:
    "Sprawdź faktury i potwierdzenia oraz otwórz powiązane faktury dostawców.",
  tag: "Faktury z poczty",
  company: "Firma",
  selectCompany: "Wybierz firmę",
  empty: "Nie ma dokumentów do sprawdzenia.",
  vendor: "Dostawca",
  reference: "Numer dokumentu",
  date: "Data dokumentu",
  currency: "Waluta",
  gross: "Kwota brutto",
  tax: "Kwota podatku",
  ready: "Gotowe do zapisania",
  review: "Do sprawdzenia",
  posted: "Faktura powiązana",
  missingFields: "Brakuje wymaganych danych",
  conflictingDocuments:
    "Dane dokumentu różnią się od danych w innym dokumencie lub na fakturze.",
  unsupportedContent: "Załącznik jest niekompletny lub nieobsługiwany",
  aiReviewRequested: "Zlecono wspomaganą weryfikację",
  evidence: "Zobacz dokument",
  file: "Plik",
  approve: "Zapisz szkic faktury",
  approveTitle: "Sprawdź dokument",
  manual: "Wpisz z załącznika numer dokumentu, datę, walutę i kwoty.",
  openBill: "Otwórz fakturę",
  createBill: "Dodaj rachunek",
  back: "Wstecz",
  syncTitle: "Sprawdź skrzynkę faktur dostawców",
  syncDescription:
    "Sprawdź skonfigurowany folder i utwórz szkice faktur na podstawie zaufanych, kompletnych dokumentów.",
  previewScan: "Sprawdź skrzynkę bez zapisu",
  applyScan: "Sprawdź skrzynkę i zapisz szkice",
  newDraftCount: "Nowe dokumenty do zapisania",
  existingCount: "Już powiązane lub zapisane",
  dryRun: "Tylko podgląd",
  limit: "Maksymalna liczba wiadomości",
  scanned: "Sprawdzone",
  readyCount: "Kandydaci do utworzenia szkicu",
  linkedCount: "Powiązane faktury",
  reviewCount: "Do sprawdzenia",
  persisted: "Zapisane",
  skipped: "Pominięte",
  flagged: "Oznaczone",
  attachmentDescription:
    "Pobierz oryginalną fakturę dostawcy lub paragon załączony do sprawdzonej wiadomości.",
  attachmentTitle: "Pobierz dokument",
  download: "Pobierz",
  errors: {
    disabled: "Skrzynka faktur jest wyłączona w tej sesji.",
    configuration: "Sprawdź skrzynkę i powiązania dostawców.",
    read: "Nie udało się ukończyć operacji na skrzynce.",
    forbidden: "Nie masz dostępu do dokumentów tej firmy.",
    fields: "Wpisz brakujące dane dokumentu.",
    conflict: "Dokument uległ zmianie lub jest niezgodny z fakturą dostawcy.",
    conflictReasons: {
      billDeleted: "Rachunek utworzony z tego dowodu został usunięty.",
      taxMismatch:
        "Potwierdzony podatek różni się od podatku na zaksięgowanym rachunku.",
      noBillYet:
        "Ten dowód nie ma jeszcze rachunku. Najpierw go zatwierdź, potem potwierdź podatek.",
      needsReview: "Ten dowód trzeba sprawdzić, zanim stanie się rachunkiem.",
    },
  },
  success: {
    title: "Operacja na skrzynce zakończona",
    description: "Wynik jest gotowy do sprawdzenia.",
  },
  billDescription: "Faktura dostawcy otrzymana pocztą",
  fileIndex: "Numer pliku",
  reasonsTitle: "Dlaczego pobieranie poczty nie ruszyło",
  noticesTitle: "Warto sprawdzić",
  blocked: "Pobieranie faktur z poczty jest zablokowane. {{reasons}}",
  reasons: {
    notProduction: "Skrzynka jest czytana tylko na serwerze produkcyjnym.",
    intakeDisabled:
      "Pobieranie faktur z poczty jest wyłączone na tym serwerze (THEA_MAIL_BILLS_ENABLED).",
    mailboxMissing:
      "Brakuje danych logowania do skrzynki (THEA_MAIL_ADDRESS, THEA_MAIL_HOST, THEA_MAIL_PASSWORD).",
    actorMissing:
      "Nie wskazano użytkownika, który uruchamia pobieranie (THEA_MAIL_BILLS_ACTOR).",
    actorMismatch:
      "Pobieranie działa tylko jako wskazany użytkownik, a to nie Ty.",
    noBindings:
      "Żaden dostawca nie ma jeszcze nadawcy poczty. Dodaj go na stronie dostawcy.",
    noCostBindings:
      "Żaden dostawca usług nie ma nadawcy poczty z rodzajem dokumentu kosztowego.",
    noAutoDraft:
      "Zaplanowane uruchomienia czytają tylko nadawców z automatycznymi szkicami faktur. Żaden nie jest tak ustawiony.",
    invalidBindings:
      "Pominięto część nadawców: nieaktywny dostawca, niepasujące konto albo niepełne ustawienia automatycznych szkiców.",
    loginFailed: "Nie udało się zalogować do skrzynki.",
    folderMissing:
      "W skrzynce nie ma folderu z fakturami (THEA_MAIL_BILLS_FOLDER).",
    searchFailed: "Wyszukiwanie w skrzynce nie powiodło się.",
    readFailed: "Czytanie skrzynki przerwał błąd.",
    previewOnly:
      "Zaplanowane uruchomienia pokazują tylko podgląd, dopóki zapis bez nadzoru jest wyłączony (THEA_MAIL_BILLS_UNATTENDED_APPLY).",
  },
};
