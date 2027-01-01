import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  UBL_XML: "Plik e-faktury",
  EMAIL_ATTACHMENT: "Załącznik e-mail",
  PDF_UPLOAD: "Plik PDF",
  PHOTO_UPLOAD: "Zdjęcie",
  MANUAL_INTAKE: "Wpisane ręcznie",

  PENDING_REVIEW: "Do sprawdzenia",
  NEEDS_CLARIFICATION: "Czeka na wyjaśnienie",
  APPROVED_TO_DRAFT: "Faktura utworzona",
  REJECTED: "Odrzucono",

  INVOICE: "Faktura",
  CREDIT_NOTE: "Nota korygująca",
  RECEIPT: "Paragon",

  approve_to_draft: "Utwórz szkic faktury",
  reject: "Odrzuć",
  save_corrections: "Zapisz zmiany",

  tags: {
    finance: "Finanse",
    suppliers: "Dostawcy",
    review: "Weryfikacja dokumentów",
    ubl: "E-faktura UBL",
  },

  provenance: {
    ubl_xml: "Z e-faktury",
    vendor_directory_match: "Z Twoich kontaktów",
    manual_correction: "Poprawione ręcznie",
    extracted_unverified: "Odczytane automatycznie",
    missing: "Brak",
  },

  reasons: {
    missing_supplier_name: "Brak nazwy dostawcy",
    missing_document_number: "Brak numeru dokumentu",
    missing_issue_date: "Brak daty wystawienia",
    missing_total_amount: "Brak kwoty całkowitej",
    missing_currency: "Brak waluty",
    missing_lines: "Brak pozycji dokumentu",
    line_sum_mismatch: "Pozycje nie sumują się do kwoty netto",
    tax_total_mismatch: "Netto plus VAT nie daje sumy",
    payable_total_mismatch: "Kwota do zapłaty nie jest równa sumie",
    tax_subtotal_mismatch: "Kwoty VAT się nie zgadzają",
    line_price_mismatch: "Ilość × cena nie zgadza się z pozycją",
    buyer_vat_mismatch: "Numer VAT na dokumencie nie jest Twój",
    unresolved_supplier: "Dostawcy nie ma jeszcze w kontaktach",
    possible_duplicate: "Ta faktura może już być zapisana",
    low_extraction_confidence: "Niektóre pola były słabo czytelne",
    invalid_date: "Nieprawidłowa data dokumentu",
    invalid_amount: "Nieprawidłowa kwota",
  },

  fields: {
    companyId: "Firma",
    status: "Status",
    sourceChannel: "Otrzymano przez",
    documentType: "Typ dokumentu",
    sourceFilename: "Nazwa pliku",
    sourceMimeType: "Typ MIME",
    ublXml: "Treść pliku XML",
    ublXmlPlaceholder: "Wklej tutaj XML",
    supplierName: "Nazwa dostawcy",
    supplierVatNumber: "Numer VAT dostawcy",
    supplierRegistrationNumber: "Numer rejestrowy dostawcy",
    supplierIban: "IBAN dostawcy",
    matchedVendorId: "Dopasowany dostawca",
    documentNumber: "Numer dokumentu",
    issueDate: "Data wystawienia",
    dueDate: "Termin płatności",
    currency: "Waluta",
    subtotal: "Kwota netto",
    taxAmount: "VAT",
    totalAmount: "Suma",
    extractedLines: "Pozycje",
    rawConfidenceHints: "Pewność każdego pola",
    forceDuplicate: "Dodaj, nawet jeśli już tu jest",
    reviewId: "Dokument",
    action: "Decyzja",
    expectedRevision: "Wersja",
    correctionReason: "Powód zmiany",
    resolutionNote: "Notatka",
    search: "Szukaj",
    limit: "Limit",
    problems: "Do sprawdzenia",
    datePlaceholder: "2026-12-31",
    lineDescription: "Towar",
    quantity: "Ilość",
    unitPrice: "Cena jednostkowa",
  },

  list: {
    page: "Strona",
    title: "Dokumenty od dostawców do sprawdzenia",
    titleShort: "Do sprawdzenia",
    anyStatus: "Każdy status",
    anyChannel: "Każde źródło",
    searchPlaceholder: "Dostawca, numer, plik lub kwota",
    description:
      "Faktury i paragony od dostawców, które trzeba szybko przejrzeć, zanim staną się fakturą kosztową.",
    emptyTitle: "Nic do sprawdzenia",
    emptyDescription:
      "Tu trafiają nowe dokumenty od dostawców. Sprawdź je i jednym kliknięciem zrób z nich fakturę.",
    success: {
      title: "Załadowano skrzynkę",
      description: "Załadowano dokumenty do weryfikacji.",
    },
  },

  intake: {
    fromMail: "Z załącznika e-maila",
    title: "Dodaj e-fakturę",
    titleShort: "Dodaj e-fakturę",
    description:
      "Wybierz e-fakturę od dostawcy. Sprawdzasz ją, zanim stanie się fakturą kosztową.",
    chooseFile: "Wybierz e-fakturę",
    replaceFile: "Wybierz inny plik",
    fileHint:
      "XML (XRechnung, Peppol) lub PDF ZUGFeRD. Możesz też przeciągnąć plik tutaj.",
    more: "Nie masz pliku? Wpisz dane",
    submit: "Odczytaj dokument",
    submitting: "Odczytywanie dokumentu...",
    back: "Wróć do listy",
    openReview: "Sprawdź teraz",
    reusedNotice: "Ten plik jest już dodany. Oto on.",
    success: {
      title: "Dokument dodany",
      description: "Sprawdź go teraz albo później w „Do sprawdzenia”.",
    },
  },

  resolve: {
    documentTitle: "Dokument dostawcy",
    documentTitleShort: "Dokument",
    documentDescription:
      "Faktura lub paragon od dostawcy, tak jak go odczytaliśmy.",
    title: "Sprawdź dokument",
    titleShort: "Sprawdź",
    description: "Popraw to, co się nie zgadza, i utwórz szkic faktury.",
    back: "Wróć do listy",
    problems: "Sprawdź to",
    duplicate: "Możesz już mieć tę fakturę.",
    openDuplicate: "Otwórz drugą fakturę",
    creditNoteTitle: "To korekta, a nie faktura do zapłaty.",
    creditNoteHint:
      "Zapisz ją jako korektę od dostawcy, a potem odrzuć ją tutaj z krótką notatką.",
    recordCreditNote: "Zapisz korektę",
    linesSection: "Pozycje",
    noLines:
      "Nie odczytano pozycji. Faktura dostanie jedną pozycję z całą kwotą.",
    more: "Więcej o dostawcy",
    noteHint: "Potrzebna, gdy odrzucasz.",
    approveButton: "Utwórz szkic faktury",
    saveCorrectionsButton: "Zapisz zmiany",
    rejectButton: "Odrzuć",
    openCreatedBill: "Otwórz fakturę",
    draftCreatedBanner:
      "Szkic faktury jest gotowy. Nic nie zostanie zaksięgowane, dopóki go nie zatwierdzisz.",
    rejectedBanner: "Odrzucono. Faktura nie powstała.",
    correctionsSavedBanner: "Zmiany zapisane.",
    fieldConfidenceSection: "Jak odczytano dokument",
    confidenceLabel: "{{percent}}% pewności",
    originalPayloadSection: "Oryginalny plik",
    correctionsSection: "Zmiany",
    success: {
      title: "Gotowe",
      description: "Dokument jest aktualny.",
    },
  },

  errors: {
    validation: {
      title: "Błąd walidacji",
      description: "Sprawdź przesłane pola dokumentu i spróbuj ponownie.",
    },
    network: {
      title: "Błąd sieci",
      description: "Nie można połączyć się z serwerem.",
    },
    unauthorized: {
      title: "Wymagane logowanie",
      description: "Zaloguj się, aby kontynuować.",
    },
    forbidden: {
      title: "Brak dostępu",
      description: "Nie możesz zobaczyć dokumentów tej firmy.",
    },
    notFound: {
      title: "Nie znaleziono",
      description: "Tego dokumentu już nie ma.",
    },
    server: {
      title: "Błąd serwera",
      description: "Nie udało się przetworzyć dokumentu. Spróbuj ponownie.",
    },
    unknown: {
      title: "Nieoczekiwany błąd",
      description: "Coś poszło nie tak.",
    },
    unsavedChanges: {
      title: "Niezapisane zmiany",
      description: "Masz niezapisane zmiany weryfikacji.",
    },
    conflict: {
      title: "Konflikt",
      description:
        "Ktoś w międzyczasie zmienił ten dokument. Otwórz go ponownie.",
    },
    invalidXml:
      "To nie jest czytelna e-faktura. Poproś dostawcę o ponowne przesłanie. ({{detail}})",
    unreadableFile:
      "Nie da się odczytać tego pliku. Wybierz plik XML lub PDF do 2 MB.",
    noInvoiceData:
      "Ten plik nie ma danych e-faktury, tylko obraz lub tekst. Poproś dostawcę o XRechnung lub ZUGFeRD albo dodaj go w fakturach od dostawców.",
    missingPayload: "Wybierz plik albo wpisz dane.",
    missingResolutionNote: "Napisz krótko, dlaczego odrzucasz.",
    missingApprovalFields:
      "Do faktury potrzebujemy dostawcy, daty wystawienia, waluty i sumy większej od zera.",
    invalidCurrency: "Nie obsługujemy waluty {{currency}}.",
    revisionMismatch:
      "Ktoś w międzyczasie zmienił ten dokument. Otwórz go ponownie.",
    alreadyResolved: "Ten dokument jest już załatwiony.",
  },
};
