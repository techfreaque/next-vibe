import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  vatReview: {
    action: "Sprawdź VAT dostawcy",
    useSupplierVat: "Uwzględnij VAT z faktury dostawcy",
    help: "Wybierz VAT z faktury dostawcy lub odwrotne obciążenie obliczone na podstawie płatności bankowej. Weryfikacja nie daje prawa do odliczenia VAT.",
    reason: "Uzasadnienie rozliczenia VAT",
    reasonRequired: "Podaj uzasadnienie wybranego rozliczenia VAT.",
    unavailable:
      "Do weryfikacji potrzebna jest faktura z VAT powiązana z zaksięgowaną płatnością bankową.",
    save: "Zapisz weryfikację VAT",
    saved: "Weryfikacja VAT została zapisana.",
  },
  approvalIntent: "Czynność dla faktury",
  statusChanged:
    "Status faktury się zmienił. Otwórz ją ponownie i sprawdź jej aktualny status.",
  approveNow: "Zatwierdź od razu",
  approveNowHelp:
    "Księguje szkic w jednym kroku, zamiast tylko odnotować wpływ.",
  receiveOnly: "Tylko oznacz jako otrzymaną",
  receiveBill: "Oznacz fakturę jako otrzymaną",
  supplierDocument: {
    confirmMissing: "Potwierdzam brak dokumentu od dostawcy",
    confirmSeparate: "Potwierdzam, że to osobna opłata",
    missingHelp:
      "Sprawdź dowód bankowy. Zatwierdzenie księguje koszt brutto bez odliczenia VAT.",
    required:
      "Powiąż dokument dostawcy lub potwierdź jego brak. Zatwierdzenie na podstawie banku wymaga zweryfikowanej kwoty brutto bez księgowania VAT.",
    possibleDuplicate:
      "Szkic z banku lub dokument dostawcy ma podobne dane. Powiąż dokument lub potwierdź osobną opłatę.",
  },
  threeWayMatch: {
    accept: "Akceptuję różnicę ceny względem zamówienia",
    acceptHelp:
      "Cena na fakturze różni się od ceny z zamówienia o ponad 2%. Najpierw wyjaśnij to z dostawcą.",
    foreignLine:
      'Pozycja "{{line}}" wskazuje pozycję zamówienia innej firmy lub w innej walucie.',
    quantity:
      'Pozycja "{{line}}" fakturuje więcej, niż przyjęto i jeszcze nie zafakturowano. Najpierw przyjmij towar (PZ) albo zmniejsz ilość.',
    price:
      'Pozycja "{{line}}" różni się od ceny z zamówienia o ponad 2%. Potwierdź różnicę ceny, aby zatwierdzić.',
    missingRate:
      "Brak kursu waluty faktury na dzień faktury. Dodaj kurs i zatwierdź ponownie.",
    priceDifferenceLine: "Różnica ceny: {{line}}",
  },
  reverseCharge: {
    automatic:
      "Dla tego dostawcy ustawiono niemiecki VAT 19%. Sprawdź datę rozliczenia i w razie potrzeby podstawę w EUR.",
    eurBase:
      "Podstawa opodatkowania w EUR po przeliczeniu według § 16 ust. 6 UStG",
    taxDate:
      "Data rozliczenia VAT według § 13b, jeśli różni się od daty faktury",
    review:
      "Sprawdź kraj dostawcy. Jeśli faktura zawiera podatek, wpisz sprawdzoną podstawę i stawkę.",
    title: "Odwrotne obciążenie (opcjonalnie)",
    base: "Podstawa opodatkowania w walucie faktury",
    rate: "Stawka VAT (%)",
    help: "Dla otrzymanej faktury niemieckiej małej firmy podaj obie wartości po potwierdzeniu obowiązku rozliczenia VAT. Podatek zwiększy koszty i VAT należny.",
    invalid:
      "Podaj potwierdzoną podstawę i stawkę dla otrzymanej faktury niemieckiej firmy zwolnionej z VAT.",
    cost: "Nieodliczalny VAT z odwrotnego obciążenia",
  },
  existingBooking: {
    title: "Płatność już zaksięgowana",
    choice: "Płatność bankowa za tę fakturę",
    choiceHelp:
      "Do tej faktury pasuje kilka zaksięgowanych płatności. Wybierz właściwą.",
    chooseRequired:
      "Pasuje kilka zaksięgowanych płatności. Wybierz jedną i zatwierdź ponownie.",
    choiceUnavailable:
      "Ta płatność już nie pasuje do faktury. Odśwież fakturę i wybierz jeszcze raz.",
    onApproval:
      "Opłacona {{date}} ({{amount}}) i już zaksięgowana z wyciągu. Zatwierdzenie dołączy fakturę do tego księgowania jako dowód. Nic nie zostanie zaksięgowane dwa razy.",
    linkedResult:
      "Faktura dołączona do płatności z {{date}} ({{amount}}). Bez nowego księgowania.",
    pick: "{{date}} · {{amount}} · {{counterparty}}",
  },
  tags: { payment: "płatność", bill: "faktura", ap: "zobowiązania" },
  enums: {
    billSettlement: {
      LEDGER: "Zaksięgowano jako fakturę dostawcy",
      EXISTING_BOOKING: "Dołączono do księgowania z banku",
    },
    billStatus: {
      DRAFT: "Szkic",
      RECEIVED: "Otrzymana",
      APPROVED: "Zatwierdzona",
      PAID: "Opłacona",
      DISPUTED: "Sporna",
      VOIDED: "Anulowana",
    },
  },
  post: {
    title: "Zatwierdź fakturę",
    titleShort: "Zatwierdź fakturę",
    description:
      "Zmienia status wersji roboczej lub otrzymanej faktury od dostawcy.",
    billId: { label: "ID faktury", description: "Faktura do zatwierdzenia" },
    errors: {
      existingPosting:
        "Sprawdź i uzgodnij istniejący zapis księgowy przed zatwierdzeniem tej faktury.",
      lineTotalsReview:
        "Pozycje nie zgadzają się z zapisaną kwotą netto, VAT lub brutto. Sprawdź oryginalną fakturę dostawcy przed zatwierdzeniem.",
      billLines:
        "Dodaj pozycje o dodatniej sumie i wybierz aktywne konta kosztów tej firmy.",
      posting:
        "Sprawdź kwoty faktury, walutę firmy, okres księgowy i konta księgowe.",
      validation: {
        title: "Błąd walidacji",
        description: "Nieprawidłowe ID faktury",
      },
      unauthorized: {
        title: "Nie zalogowano",
        description: "Zaloguj się, aby zatwierdzać faktury",
      },
      forbidden: {
        title: "Brak dostępu",
        description: "Wymagana rola Księgowy lub Administrator",
      },
      conflict: {
        title: "Już zatwierdzona",
        description: "Faktura jest już zatwierdzona lub opłacona",
      },
      server: {
        title: "Błąd serwera",
        description: "Nie można zatwierdzić faktury",
      },
      unknown: {
        title: "Nieznany błąd",
        description: "Wystąpił nieoczekiwany błąd",
      },
      network: { title: "Błąd sieci", description: "Sprawdź połączenie" },
      notFound: {
        title: "Faktura nie znaleziona",
        description: "Ta faktura nie istnieje",
      },
      unsavedChanges: {
        title: "Niezapisane zmiany",
        description: "Masz niezapisane zmiany",
      },
    },
    success: {
      title: "Faktura zatwierdzona",
      description: "Status faktury zaktualizowany pomyślnie",
    },
    response: {
      status: "Nowy status",
      journalEntryId: "ID zapisu księgowego",
    },
    widget: {
      back: "Wróć",
      submit: "Zatwierdź fakturę",
      confirmTitle: "Zatwierdzić tę fakturę?",
      confirmDescription:
        "Faktura zostanie zaksięgowana jako koszt i będzie gotowa do zapłaty. Żadne pieniądze nie zostaną wysłane.",
      confirmButton: "Tak, zatwierdź",
      cancelButton: "Anuluj",
      approved: "Status faktury zmieniony",
    },
  },
};
