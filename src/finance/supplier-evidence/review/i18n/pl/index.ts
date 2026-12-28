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

  approve_to_draft: "Zatwierdź jako szkic faktury",
  reject: "Odrzuć dokument",
  save_corrections: "Zapisz poprawki",

  tags: {
    finance: "Finanse",
    suppliers: "Dostawcy",
    review: "Weryfikacja dokumentów",
    ubl: "E-faktura UBL",
  },

  provenance: {
    ubl_xml: "UBL XML",
    vendor_directory_match: "Baza dostawców",
    manual_correction: "Korekta ręczna",
    extracted_unverified: "Niezweryfikowany odczyt",
    missing: "Brak",
  },

  reasons: {
    missing_supplier_name: "Brak nazwy dostawcy",
    missing_document_number: "Brak numeru dokumentu",
    missing_issue_date: "Brak daty wystawienia",
    missing_total_amount: "Brak kwoty całkowitej",
    missing_currency: "Brak waluty",
    missing_lines: "Brak pozycji dokumentu",
    line_sum_mismatch: "Suma pozycji nie zgadza się z kwotą netto",
    tax_total_mismatch: "Kwota netto + podatek nie zgadza się z brutto",
    payable_total_mismatch: "Niezgodność kwoty do zapłaty",
    tax_subtotal_mismatch: "Niezgodność podsumowań podatku",
    line_price_mismatch: "Niezgodność ilość × cena jednostkowa",
    buyer_vat_mismatch: "NIP/VAT nabywcy nie pasuje do firmy",
    unresolved_supplier: "Dostawca nie znaleziony w bazie",
    possible_duplicate: "Wykryto możliwy duplikat faktury",
    low_extraction_confidence: "Niska pewność odczytu",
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
    ublXml: "Kod XML UBL 2.1",
    ublXmlPlaceholder:
      "Wklej XML UBL 2.1 Invoice lub CreditNote albo wgraj plik .xml...",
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
    taxAmount: "Kwota podatku",
    totalAmount: "Kwota brutto",
    extractedLines: "Pozycje (JSON)",
    rawConfidenceHints: "Wskazówki pewności (JSON)",
    forceDuplicate: "Zezwól na duplikat",
    reviewId: "Element weryfikacji",
    action: "Akcja weryfikacji",
    expectedRevision: "Oczekiwana rewizja",
    correctionReason: "Powód korekty",
    resolutionNote: "Notatka rozstrzygnięcia",
    search: "Szukaj",
    limit: "Limit",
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
    intakeAction: "Dodaj dokument",
    reviewAction: "Sprawdź",
    openBill: "Otwórz szkic faktury",
    refresh: "Zastosuj filtry",
    selectCompany: "Wybierz firmę, aby zobaczyć jej dokumenty do sprawdzenia.",
    emptyTitle: "Nic do sprawdzenia",
    emptyDescription:
      "Tu trafiają nowe dokumenty od dostawców. Sprawdź je i jednym kliknięciem zrób z nich fakturę.",
    loading: "Ładowanie skrzynki weryfikacji...",
    confidenceLabel: "Pewność: {{percent}}%",
    duplicateAlert: "Możliwy duplikat {{count}} istniejących faktur",
    revisionLabel: "Wersja {{revision}}",
    sha256Label: "SHA-256: {{digest}}",
    stats: {
      pending: "Do sprawdzenia",
      clarification: "Czeka na wyjaśnienie",
      approved: "Faktura utworzona",
      rejected: "Odrzucone",
    },
    success: {
      title: "Załadowano skrzynkę",
      description: "Załadowano dokumenty do weryfikacji.",
    },
  },

  intake: {
    title: "Dodaj dokument od dostawcy",
    titleShort: "Dodaj dokument",
    description:
      "Wprowadź przychodzącą e-fakturę UBL 2.1 XML lub niepewny dokument do skrzynki księgowego.",
    uploadXml: "Wgraj plik UBL .xml",
    uploadReady: "Załadowano {{filename}} ({{bytes}} B)",
    submit: "Przekaż do weryfikacji",
    submitting: "Analizowanie dokumentu...",
    back: "Powrót do skrzynki",
    openReview: "Otwórz dokument",
    reusedNotice:
      "Identyczny dokument (ten sam SHA-256) jest już w kolejce — zwrócono istniejący wpis.",
    success: {
      title: "Dokument dodany do weryfikacji",
      description: "Dokument został sparsowany, oceniony i dodany do skrzynki.",
    },
  },

  resolve: {
    title: "Weryfikacja i rozstrzygnięcie dokumentu dostawcy",
    titleShort: "Rozstrzygnij",
    description:
      "Sprawdź pewność pól, pochodzenie, ostrzeżenia i źródłowy XML przed zapisaniem poprawek, odrzuceniem lub zatwierdzeniem szkicu.",
    back: "Powrót do skrzynki",
    fieldConfidenceSection: "Pewność i pochodzenie pól",
    uncertaintySection: "Ostrzeżenia niepewności",
    duplicateSection: "Potencjalne duplikaty",
    originalPayloadSection: "Oryginalny dokument",
    linesSection: "Odczytane pozycje",
    correctionsSection: "Historia poprawek",
    editFieldsSection: "Zweryfikuj lub popraw pola",
    approveButton: "Zatwierdź jako szkic faktury",
    saveCorrectionsButton: "Zapisz poprawki",
    rejectButton: "Odrzuć dokument",
    openCreatedBill: "Otwórz szkic faktury",
    noLines: "Nie wyodrębniono żadnych pozycji.",
    noCorrections: "Nie zapisano jeszcze żadnych poprawek.",
    alreadyResolved: "Ten element został już rozstrzygnięty ({{status}}).",
    draftCreatedBanner:
      "Utworzono szkic faktury AP (nigdy nie księgowany automatycznie).",
    rejectedBanner:
      "Dokument odrzucony. Nie utworzono faktury ani zapisu księgowego.",
    correctionsSavedBanner: "Zapisano poprawki (wersja {{revision}}).",
    success: {
      title: "Zaktualizowano weryfikację",
      description: "Decyzja weryfikacji została zapisana.",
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
      description: "Nie masz uprawnień do skrzynki weryfikacji tej firmy.",
    },
    notFound: {
      title: "Nie znaleziono",
      description: "Nie znaleziono żądanego elementu weryfikacji.",
    },
    server: {
      title: "Błąd serwera",
      description: "Wystąpił nieoczekiwany błąd podczas przetwarzania.",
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
        "Element został zmodyfikowany równolegle lub już rozstrzygnięty.",
    },
    invalidXml: "Nieprawidłowy lub niebezpieczny XML UBL: {{detail}}",
    missingPayload: "Podaj plik XML UBL lub ustrukturyzowane pola dokumentu.",
    missingResolutionNote:
      "Przy odrzuceniu dokumentu wymagana jest notatka uzasadnienia.",
    missingApprovalFields:
      "Nazwa dostawcy, data wystawienia, waluta oraz przynajmniej jedna poprawna pozycja lub dodatnia kwota są wymagane.",
    invalidCurrency: "Nieobsługiwany kod waluty: {{currency}}",
    revisionMismatch:
      "Element został zaktualizowany (oczekiwana wersja {{expected}}, bieżąca {{current}}). Odśwież i spróbuj ponownie.",
    alreadyResolved:
      "Ten element weryfikacji został już zamknięty i nie można go zmienić.",
  },
};
