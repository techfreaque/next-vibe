import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tags: { payment: "płatność", bill: "faktura", ap: "zobowiązania" },
  enums: {
    existingBooking: {
      LINKED: "Dowód do zaksięgowanej płatności",
      ON_APPROVAL: "Płatność już zaksięgowana",
      CHOOSE: "Wybierz płatność",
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
  get: {
    title: "Szczegóły faktury",
    titleShort: "Szczegóły rachunku",
    description: "Pobierz fakturę dostawcy z wszystkimi pozycjami",
    billId: { label: "ID faktury", description: "Faktura do pobrania" },
    errors: {
      validation: {
        title: "Błąd walidacji",
        description: "Nieprawidłowe ID faktury",
      },
      unauthorized: {
        title: "Nie zalogowano",
        description: "Zaloguj się, aby przeglądać faktury",
      },
      forbidden: {
        title: "Brak dostępu",
        description: "Nie jesteś członkiem tej firmy",
      },
      conflict: { title: "Konflikt", description: "Konflikt danych" },
      server: {
        title: "Błąd serwera",
        description: "Nie można załadować faktury",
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
      title: "Faktura załadowana",
      description: "Szczegóły faktury pobrane",
    },
    response: {
      id: "ID",
      companyId: "ID firmy",
      supplierName: "Dostawca",
      supplierVatNumber: "NIP dostawcy",
      billNumber: "Numer faktury",
      billDate: "Data faktury",
      dueDate: "Termin płatności",
      currency: "Waluta",
      subtotal: "Wartość netto",
      taxAmount: "VAT",
      total: "Wartość brutto",
      status: "Status",
      notes: "Uwagi",
      journalEntryId: "Zapis księgowy",
      paidAt: "Opłacono",
      amountPaid: "Zapłacono dotąd",
      openAmount: "Pozostało",
      createdAt: "Utworzono",
      updatedAt: "Zaktualizowano",
      lines: "Pozycje",
      lineId: "ID pozycji",
      lineDescription: "Opis",
      quantity: "Ilość",
      unitPrice: "Cena jedn.",
      expectedVendorTierUnitPrice:
        "Aktualna cena jednostkowa dostawcy dla progu ilościowego",
      taxRate: "Stawka VAT",
      lineTaxAmount: "VAT",
      lineTotal: "Razem",
    },
  },
  widget: {
    existingBooking: {
      linked:
        "Opłacona {{date}} ({{amount}}). Ta płatność była już zaksięgowana, więc faktura jest do niej dowodem. Nic nie zaksięgowano podwójnie.",
      onApproval:
        "Opłacona {{date}} ({{amount}}) i już zaksięgowana z wyciągu. Zatwierdzenie dołączy fakturę do tego księgowania zamiast księgować ją ponownie.",
      choose:
        "Pasuje kilka zaksięgowanych płatności, najbliższa {{date}} ({{amount}}). Właściwą wybierzesz przy zatwierdzaniu.",
      journal: "Księgowanie: {{numbers}}",
    },
    vendorTierDifference:
      "Cena jednostkowa na fakturze ({{bill}}) różni się od aktualnej ceny dostawcy dla tego progu ilościowego ({{tier}}).",
    lineReviewRequired:
      "Suma pozycji różni się od zapisanej kwoty. Sprawdź oryginalną fakturę dostawcy przed edycją lub zatwierdzeniem.",
    removeAction: "Usuń",
    removeLine: "Usuń {{description}}",
    grossTotal: "Suma brutto",
    taxPending:
      "Kwota podatku dostawcy jest nieznana. Potwierdź ją na podstawie dokumentu przed przyjęciem lub zaksięgowaniem faktury.",
    confirmSupplierTax: "Potwierdź podatek dostawcy",
    bankDocumentMissing:
      "Brak dokumentu od dostawcy. Powiąż go tutaj lub przy zatwierdzaniu potwierdź koszt brutto na podstawie dowodu bankowego.",
    bankDocumentTaxReview:
      "Dokument dostawcy powiązano po zaksięgowaniu. Ewentualną korektę podatku lub konta rozpatrz oddzielnie. Pierwotny zapis pozostaje bez zmian.",
    linkBankDocument: "Powiąż dokument dostawcy",
    inputVat: "Odliczenie VAT naliczonego",
    taxIncludedCost: "VAT wliczony w koszt",
    reverseCharge: "VAT należny z tytułu odwrotnego obciążenia",

    markReceived: "Oznacz jako otrzymaną",
    back: "Wróć",
    submit: "Wyszukaj rachunek",
    billNumber: "Faktura",
    supplier: "Dostawca",
    overdue: "Przeterminowana",
    billDate: "Data faktury",
    dueDate: "Termin",
    paidAt: "Opłacono",
    journalEntry: "Zapis księgowy",
    lineItems: "Pozycje",
    description: "Opis",
    qty: "Ilość",
    unitPrice: "Cena jedn.",
    tax: "VAT",
    total: "Razem",
    subtotal: "Netto",
    approveBill: "Zatwierdź fakturę",
    payBill: "Opłać fakturę",
    addLine: "Dodaj pozycję",
    accountingEvidence: "Zapisy księgowe",
    approvalJournal: "Zaksięgowanie faktury",
    settlementJournal: "Zaksięgowanie płatności",
    payments: "Płatności",
    reversePayment: "Cofnij płatność",
    paymentReversed: "cofnięta",
    applyAdvance: "Rozlicz zaliczkę",
    voidBill: "Anuluj fakturę",
    approveConfirmTitle: "Zatwierdzić fakturę?",
    approveConfirmDescription:
      "Status faktury zostanie zmieniony. Po zatwierdzeniu zostanie utworzony zapis księgowy. Tej operacji nie można cofnąć.",
    approveConfirmProceed: "Tak, zatwierdź",
    approveConfirmCancel: "Anuluj",
    status: {
      draft: "Szkic",
      received: "Otrzymana",
      approved: "Zatwierdzona",
      paid: "Opłacona",
      disputed: "Sporna",
      voided: "Anulowana",
    },
  },
};
