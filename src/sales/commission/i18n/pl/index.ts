import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tags: {
    sales: "Sprzedaż",
    commission: "Prowizja",
  },
  enums: {
    basis: {
      invoiced: "Przy wystawieniu faktury",
      paid: "Po zapłacie",
    },
    source: {
      opportunity: "Opiekun szansy sprzedaży w CRM",
      salesOrder: "Autor zamówienia",
      none: "Brak handlowca",
    },
    action: {
      save: "Zapisz plan",
      remove: "Usuń plan",
    },
  },
  report: {
    title: "Prowizje od sprzedaży",
    titleShort: "Prowizje",
    description:
      "Ile zarobił każdy handlowiec w danym okresie: sprzedaż netto z faktur minus faktury korygujące za zwroty, pomnożona przez jego stawkę prowizji.",
    submit: "Oblicz prowizje",
    success: "Prowizje obliczone",
    howItWorks:
      "Handlowcem jest opiekun szansy sprzedaży w CRM, a jeśli jej nie ma, autor zamówienia. Faktury korygujące zmniejszają prowizję pierwotnego handlowca w miesiącu ich wystawienia. Kwoty są netto, bez VAT.",
    ownOnly: "Widzisz tylko swoją prowizję.",
    unattributedNote:
      "{{count}} faktur nie ma handlowca. Wystaw je z szansy sprzedaży w CRM albo z zamówienia, aby go przypisać.",
    withoutPlanNote:
      "{{count}} handlowców nie ma planu prowizyjnego ani domyślnej stawki firmy. Ich prowizja wynosi 0.",
    noSales: "Brak faktur i faktur korygujących w tym okresie.",
    unattributed: "Brak handlowca",
    noPlan: "Brak planu",
    creditNote: "faktura korygująca",
  },
  plan: {
    title: "Plan prowizyjny",
    titleShort: "Plan",
    description:
      "Ustaw stawkę prowizji dla handlowca albo domyślną stawkę firmy dla wszystkich bez własnego planu.",
    submit: "Zapisz",
    success: "Plany prowizyjne zaktualizowane",
    companyDefault: "Domyślna stawka firmy",
    noPlans: "Nie ma jeszcze planów prowizyjnych.",
    everyone: "Wszyscy bez własnej stawki",
  },
  fields: {
    currency: "Waluta",
    invoiceCount: "Liczba faktur",
    creditNoteCount: "Liczba korekt",
    plan: "Plan prowizji",
    companyId: "Firma",
    from: "Od",
    fromHelp: "Puste: pierwszy dzień bieżącego miesiąca.",
    to: "Do",
    reportCompanyName: "Firma",
    ownOnly: "Tylko własna prowizja",
    salespeople: "Prowizja według handlowców",
    totals: "Razem",
    unattributedCount: "Faktury bez handlowca",
    withoutPlanCount: "Handlowcy bez planu",
    documents: "Faktury i faktury korygujące",
    salesperson: "Handlowiec",
    salespersonUserId: "Handlowiec (ID użytkownika)",
    salespersonHelp:
      "Członek tej firmy. Puste: domyślna stawka firmy dla wszystkich bez własnego planu.",
    action: "Akcja",
    ratePercent: "Stawka",
    ratePercentHelp: "Procent sprzedaży netto (bez VAT), od 0 do 100.",
    basis: "Naliczana",
    basisHelp:
      "Przy wystawieniu faktury: liczy się w miesiącu daty faktury. Po zapłacie: liczy się w miesiącu, w którym faktura została opłacona w całości.",
    plans: "Plany prowizyjne",
    updatedAt: "Ostatnia zmiana",
    invoicedNet: "Zafakturowano (netto)",
    creditedNet: "Korekty (netto)",
    commissionBase: "Podstawa prowizji",
    commission: "Prowizja",
    invoiceNumber: "Numer",
    invoiceDate: "Data",
    paidDate: "Zapłacono",
    source: "Przypisano przez",
    net: "Netto",
  },
  errors: {
    validation: {
      title: "Sprawdź dane",
      description: "Niektórych wartości brakuje lub są nieprawidłowe.",
    },
    network: {
      title: "Problem z połączeniem",
      description: "Żądanie nie dotarło do serwera. Spróbuj ponownie.",
    },
    unauthorized: {
      title: "Wymagane logowanie",
      description: "Zaloguj się, aby zobaczyć prowizje.",
    },
    forbidden: {
      title: "Brak dostępu",
      description: "Twoja rola w tej firmie na to nie pozwala.",
    },
    notFound: {
      title: "Nie znaleziono",
      description: "Ta firma tutaj nie istnieje.",
    },
    server: {
      title: "Błąd serwera",
      description: "Obliczenie się nie udało. Spróbuj później.",
    },
    unknown: {
      title: "Nieoczekiwany błąd",
      description: "Coś poszło nie tak. Spróbuj ponownie.",
    },
    unsavedChanges: {
      title: "Niezapisane zmiany",
      description: "Najpierw zapisz lub odrzuć zmiany.",
    },
    conflict: {
      title: "Konflikt",
      description:
        "Ktoś zmienił to w tym samym czasie. Odśwież i spróbuj ponownie.",
    },
    invalidRange: "Data końcowa jest wcześniejsza niż początkowa.",
    rateRequired: "Podaj stawkę, aby zapisać plan.",
    notMember: "Ta osoba nie jest aktywnym członkiem firmy.",
  },
};
