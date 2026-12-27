import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  category: "Rozliczenia",
  tags: {
    payment: "płatność",
    invoice: "faktura",
    reminders: "wezwania",
    dunning: "windykacja",
  },
  cron: {
    name: "Harmonogram przypomnień o płatności faktur",
    description:
      "Ocenia przeterminowane otwarte faktury dla włączonych firm i wysyła etapowe przypomnienia o płatności.",
  },
  policy: {
    title: "Polityka przypomnień o płatności",
    titleShort: "Polityka przypomnień",
    description:
      "Konfiguruj harmonogram automatycznych przypomnień, wykluczenia klientów, wstrzymania sporów oraz historię wysyłek.",
    loadSuccess: "Wczytano politykę przypomnień",
    saveTitle: "Zaktualizuj politykę przypomnień",
    saveTitleShort: "Aktualizuj politykę",
    saveDescription:
      "Zapisz harmonogram przypomnień firmy, wyjątki dla klientów lub wstrzymania faktur.",
    saveSuccess: "Zaktualizowano politykę przypomnień",
    companySection: "Domyślna polityka firmy",
    scheduleSection: "Harmonogram etapów przypomnień",
    customTextSection: "Opcjonalne komunikaty etapów",
    overridesSection: "Wyjątki i wykluczenia klientów",
    holdsSection: "Wstrzymania i spory na fakturach",
    upcomingSection: "Podgląd nadchodzących przypomnień",
    deliveriesSection: "Ostatnie wysyłki przypomnień",
    editAction: "Edytuj politykę",
    addOverrideAction: "Dodaj wyjątek klienta",
    addHoldAction: "Ustaw wstrzymanie",
    placeDisputeHold: "Wstrzymanie sporne",
    releaseHold: "Zdejmij wstrzymanie",
    removeOverride: "Usuń wyjątek",
    runRemindersAction: "Uruchom przypomnienia",
    saveAction: "Zapisz zmiany",
    back: "Wstecz",
    retry: "Spróbuj ponownie",
    pickCompany:
      "Wybierz firmę, aby zarządzać polityką przypomnień o płatności",
    enabledLabel: "Automatyczne przypomnienia włączone",
    disabledLabel: "Automatyczne przypomnienia wyłączone",
    excludedLabel: "Wykluczony",
    activeLabel: "Aktywne",
    releasedLabel: "Zwolnione",
    notConfigured: "Nie skonfigurowano",
    daysBeforeDue: "{{days}} dni przed terminem",
    daysAfterDue: "{{days}} dni po terminie",
    noOverrides: "Brak skonfigurowanych wyjątków ani wykluczeń klientów.",
    noHolds: "Brak zarejestrowanych wstrzymań faktur.",
    noUpcoming: "Żadne faktury nie kwalifikują się obecnie do przypomnienia.",
    noDeliveries: "Nie zarejestrowano jeszcze wysyłek przypomnień.",
    disabledBanner:
      "Automatyczne przypomnienia są wyłączone dla tej firmy. Włącz je w polityce, gdy będziesz gotowy.",
    stageOrderInvalid:
      "Etapy muszą być ściśle rosnące (Etap 1 < Etap 2 < Etap 3).",
    customerEmailRequired:
      "Wymagany jest prawidłowy adres e-mail klienta dla wyjątku.",
    invoiceIdRequired:
      "Wybierz fakturę należącą do tej firmy, aby zaktualizować wstrzymanie.",
    invoiceNotInCompany: "Nie znaleziono faktury w wybranej firmie.",
  },
  run: {
    title: "Uruchom przypomnienia o płatności",
    titleShort: "Przypomnij",
    description:
      "Podgląd lub wysyłka etapowych przypomnień o płatności dla przeterminowanych otwartych faktur.",
    success: "Zakończono uruchamianie przypomnień",
    previewRun: "Podgląd wiadomości",
    applyRun: "Wyślij sprawdzone przypomnienia",
    openPolicy: "Polityka przypomnień",
    empty: "Żadna faktura nie wymagała akcji przypomnienia na ten dzień.",
    companyDisabled:
      "Automatyczne przypomnienia są obecnie wyłączone dla tej firmy.",
    reviewAgain:
      "Niektóre przypomnienia zmieniły się lub nie można ich już wysłać. Przed wysłaniem ponownie sprawdź wiadomości.",
    single: {
      title: "Przypomnienie o płatności",
      hint: "Przeczytaj wiadomość i dopiero wtedy ją wyślij. Wcześniej nic nie wychodzi.",
      subject: "Temat",
      send: "Wyślij przypomnienie",
      sent: "Przypomnienie wysłane",
      sentHint: "Poszło na adres {{email}}.",
      failed: "Przypomnienie nie zostało wysłane",
      changed:
        "Od ostatniego podglądu zmieniła się faktura albo dane klienta. Przeczytaj wiadomość jeszcze raz przed wysłaniem.",
      showAgain: "Pokaż wiadomość ponownie",
      allSent: "Ostatnie przypomnienie już wysłano",
      nothing:
        "Do tej faktury wysłano już wszystkie trzy przypomnienia. Zadzwoń do klienta albo ustal nowy termin.",
      notNeeded: "Ta faktura nie wymaga przypomnienia",
      noEmail:
        "Klient nie ma adresu e-mail. Dodaj go w danych klienta i wróć tutaj.",
      disputed: "Ta faktura jest sporna. Najpierw wyjaśnij spór.",
      excluded:
        "Ten klient lub ta faktura są wyłączone z przypomnień. Zmienisz to w zasadach przypomnień.",
      paid: "Ta faktura jest już opłacona.",
      cancelled: "Ta faktura została anulowana.",
    },
  },
  stages: {
    pre_due: "Przypomnienie przed terminem",
    stage_1: "1. przypomnienie",
    stage_2: "2. przypomnienie",
    stage_3: "3. przypomnienie",
  },
  deliveryStatus: {
    pending: "Oczekujące",
    sent: "Wysłano",
    failed: "Błąd",
    stopped: "Zatrzymano",
    preview: "Podgląd",
    skipped: "Pominięto",
  },
  stopReasons: {
    paid: "Opłacona / rozliczona",
    disputed: "Sporna",
    excluded: "Wykluczona",
    cancelled: "Anulowana",
    no_recipient: "Brak adresu e-mail odbiorcy",
  },
  holdReasons: {
    disputed: "Faktura sporna",
    excluded: "Wykluczona z przypomnień",
    arrangement: "Ustalenie płatności",
  },
  actions: {
    save_policy: "Polityka firmy",
    upsert_customer_override: "Wyjątek / wykluczenie klienta",
    delete_customer_override: "Usuń wyjątek klienta",
    set_hold: "Ustaw wstrzymanie faktury",
    release_hold: "Zdejmij wstrzymanie faktury",
  },
  fields: {
    companyId: "Firma",
    action: "Operacja",
    enabled: "Włącz automatyczne przypomnienia",
    excluded: "Wyklucz z automatycznych przypomnień",
    preDueDays: "Przypomnienie przed terminem (dni przed)",
    stage1Days: "1. przypomnienie (dni po terminie)",
    stage2Days: "2. przypomnienie (dni po terminie)",
    stage3Days: "3. przypomnienie (dni po terminie)",
    customStage1Text: "Własna treść 1. przypomnienia",
    customStage2Text: "Własna treść 2. przypomnienia",
    customStage3Text: "Własna treść 3. przypomnienia",
    customerEmail: "E-mail klienta",
    invoiceId: "Faktura",
    invoiceNumber: "Numer faktury",
    holdReason: "Powód wstrzymania",
    holdNote: "Notatka wstrzymania",
    asOfDate: "Data odniesienia (RRRR-MM-DD)",
    dryRun: "Tylko podgląd próbny",
    stage: "Etap",
    status: "Status",
    stopReason: "Powód zatrzymania",
    openAmount: "Kwota do zapłaty",
    dueDate: "Termin płatności",
    daysOverdue: "Dni po terminie",
    attemptCount: "Próby",
    sentAt: "Wysłano",
    scheduledForDate: "Planowana data",
    recipientEmail: "Odbiorca",
    processedCount: "Oceniono",
    sentCount: "Wysłano",
    previewCount: "Podgląd",
    stoppedCount: "Zatrzymano",
    failedCount: "Błędy",
    skippedCount: "Pominięto",
    items: "Wyniki",
    saved: "Zapisano",
    canManage: "Może zarządzać",
    policy: "Domyślna polityka firmy",
    customerOverrides: "Wyjątki klientów",
    holds: "Wstrzymania faktur",
    recentDeliveries: "Ostatnie wysyłki",
    upcomingPreview: "Nadchodzące przypomnienia",
  },
  email: {
    templateName: "Przypomnienie o płatności faktury",
    templateDescription:
      "Etapowe powiadomienie o płatności z pozostałym saldem, danymi przelewu i linkiem do faktury.",
    templateCategory: "Rozliczenia",
    preview: {
      companyName: {
        label: "Wystawca",
        description: "Nazwa firmy wysyłającej przypomnienie",
      },
      invoiceNumber: {
        label: "Numer faktury",
        description: "Numer referencyjny faktury",
      },
      stage: {
        label: "Etap",
        description: "pre_due, stage_1, stage_2 lub stage_3",
      },
      openAmountFormatted: {
        label: "Kwota otwarta",
        description: "Pozostała kwota do zapłaty z walutą",
      },
      dueDate: {
        label: "Termin płatności",
        description: "Pierwotny termin płatności faktury",
      },
    },
    subject: {
      pre_due:
        "Zbliżający się termin płatności faktury {{invoiceNumber}} ({{companyName}})",
      stage_1:
        "Przypomnienie o płatności faktury {{invoiceNumber}} ({{companyName}})",
      stage_2:
        "Drugie przypomnienie o płatności faktury {{invoiceNumber}} ({{companyName}})",
      stage_3:
        "Ostateczne przypomnienie o płatności faktury {{invoiceNumber}} ({{companyName}})",
    },
    headline: {
      pre_due: "Zbliżający się termin płatności",
      stage_1: "Przypomnienie o płatności",
      stage_2: "Drugie przypomnienie o płatności",
      stage_3: "Ostateczne przypomnienie o płatności",
    },
    previewText:
      "Faktura {{invoiceNumber}}: pozostała kwota {{amount}}, termin {{dueDate}}.",
    greeting: "Dzień dobry {{customerName}},",
    greetingFallback: "Dzień dobry,",
    intro: {
      pre_due:
        "Przypominamy uprzejmie, że termin płatności faktury {{invoiceNumber}} od {{companyName}} upływa {{dueDate}}. Pozostała kwota do zapłaty to {{amount}}.",
      stage_1:
        "Według naszej ewidencji termin płatności faktury {{invoiceNumber}} od {{companyName}} minął {{dueDate}}, a pozostałe saldo wynosi {{amount}}.",
      stage_2:
        "Ponownie przypominamy o fakturze {{invoiceNumber}} od {{companyName}} z terminem płatności {{dueDate}}. Pozostała kwota do zapłaty to {{amount}}.",
      stage_3:
        "Faktura {{invoiceNumber}} od {{companyName}} z terminem {{dueDate}} nadal ma otwarte saldo {{amount}}. Prosimy o uregulowanie należności lub kontakt w razie pytań.",
    },
    detailsHeading: "Szczegóły faktury i płatności",
    invoiceLabel: "Numer faktury: {{invoiceNumber}}",
    dueDateLabel: "Termin płatności: {{dueDate}}",
    openAmountLabel: "Pozostała kwota: {{amount}}",
    referenceLabel: "Tytuł przelewu: {{reference}}",
    variableSymbolLabel: "Symbol zmienny: {{variableSymbol}}",
    accountHolderLabel: "Właściciel rachunku: {{accountHolder}}",
    ibanLabel: "IBAN: {{iban}}",
    bicLabel: "BIC / SWIFT: {{bic}}",
    viewInvoiceCta: "Zobacz fakturę i opcje płatności",
    viewInvoiceLinkLine: "Zobacz fakturę online: {{paymentUrl}}",
    alreadyPaidNote:
      "Jeśli płatność została już dokonana, prosimy zignorować tę wiadomość.",
    signoff: "Z poważaniem,\n{{companyName}}",
  },
  errors: {
    validation: {
      title: "Sprawdź wprowadzone dane",
      description: "Sprawdź daty, odstępy między etapami i wymagane pola.",
    },
    network: {
      title: "Błąd sieci",
      description: "Sprawdź połączenie i spróbuj ponownie.",
    },
    unauthorized: {
      title: "Wymagane logowanie",
      description: "Zaloguj się, aby zarządzać przypomnieniami o płatności.",
    },
    forbidden: {
      title: "Brak dostępu",
      description: "Twoja rola w firmie nie pozwala na tę akcję.",
    },
    notFound: {
      title: "Nie znaleziono rekordu",
      description: "Żądana firma lub faktura nie istnieje.",
    },
    server: {
      title: "Operacja nie powiodła się",
      description: "Wystąpił nieoczekiwany błąd. Spróbuj ponownie.",
    },
    unknown: {
      title: "Nieoczekiwany błąd",
      description: "Wystąpił nieoczekiwany błąd. Spróbuj ponownie.",
    },
    unsavedChanges: {
      title: "Niezapisane zmiany",
      description: "Twoje zmiany nadal znajdują się w tym formularzu.",
    },
    conflict: {
      title: "Akcja zablokowana",
      description: "Stan przypomnienia uniemożliwił tę aktualizację.",
    },
  },
};
