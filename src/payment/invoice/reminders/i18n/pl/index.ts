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
    title: "Przypomnienia o płatności",
    titleShort: "Przypomnienia",
    description:
      "Kiedy klienci dostają przypomnienie o niezapłaconej fakturze, kto go nie dostaje i co już wysłano.",
    loadSuccess: "Przypomnienia wczytane",
    saveTitle: "Zmień przypomnienia o płatności",
    saveTitleShort: "Zmień przypomnienia",
    saveDescription:
      "Ustal dni dla wszystkich klientów, dodaj regułę dla jednego klienta albo wstrzymaj jedną fakturę.",
    saveSuccess: "Zapisano",
    companySection: "Dla wszystkich klientów",
    scheduleSection: "Kiedy wychodzi przypomnienie",
    customTextSection: "Własny tekst w e-mailu (opcjonalnie)",
    overridesSection: "Klienci z własną regułą",
    holdsSection: "Wstrzymane faktury",
    upcomingSection: "Do wysłania dziś",
    deliveriesSection: "Wysłane do tej pory",
    editAction: "Zmień",
    addOverrideAction: "Dodaj klienta",
    addHoldAction: "Wstrzymaj fakturę",
    placeDisputeHold: "Wstrzymaj",
    releaseHold: "Przypominaj znowu",
    removeOverride: "Usuń",
    runRemindersAction: "Przeczytaj i wyślij",
    saveAction: "Zapisz",
    back: "Wstecz",
    retry: "Spróbuj ponownie",
    pickCompany: "Wybierz firmę, aby zobaczyć jej przypomnienia",
    enabledLabel: "Włączone",
    disabledLabel: "Wyłączone",
    excludedLabel: "Bez przypomnień",
    releasedLabel: "Przerwa zakończona",
    notConfigured: "Brak",
    daysBeforeDue: "{{days}} dni przed terminem",
    daysAfterDue: "{{days}} dni po terminie",
    noOverrides: "Wszystkich klientów dotyczy reguła powyżej.",
    noHolds: "Żadna faktura nie jest wstrzymana.",
    noUpcoming: "Dziś nie ma nic do wysłania.",
    noDeliveries: "Jeszcze nic nie wysłano.",
    disabledBanner:
      "Nic nie wychodzi samo. Przypomnienie nadal możesz wysłać z każdej faktury.",
    stageOrderInvalid: "Każde przypomnienie musi być później niż poprzednie.",
    customerEmailRequired: "Wybierz klienta z adresem e-mail.",
    invoiceIdRequired: "Wybierz fakturę.",
    invoiceNotInCompany: "Ta faktura należy do innej firmy.",
    ownDays: "{{first}}, {{second}} i {{third}} dni po terminie",
    pausedLabel: "Wstrzymana",
    noUpcomingOff:
      "Włącz przypomnienia, a zobaczysz tu faktury, na które przyszła pora.",
  },
  run: {
    title: "Wyślij przypomnienia o płatności",
    titleShort: "Wyślij przypomnienia",
    description:
      "Najpierw przeczytaj każdą wiadomość. Nic nie wyjdzie, zanim jej nie wyślesz.",
    success: "Przypomnienia wysłane",
    previewRun: "Pokaż wiadomości",
    applyRun: "Wyślij wszystkie ({{count}})",
    openPolicy: "Ustawienia przypomnień",
    empty: "W tym dniu nie ma nic do wysłania",
    reviewAgain:
      "Niektóre przypomnienia zmieniły się w międzyczasie i nie wyszły. Pokaż wiadomości ponownie i przeczytaj je.",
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
        "Ten klient lub ta faktura nie dostaje przypomnień. Zmienisz to w ustawieniach przypomnień.",
      paid: "Ta faktura jest już opłacona.",
      cancelled: "Ta faktura została anulowana.",
    },
    emptyHint:
      "Albo żadna faktura nie jest dość spóźniona, albo automatyczne przypomnienia są wyłączone. Dni znajdziesz w ustawieniach.",
  },
  stages: {
    pre_due: "Informacja przed terminem",
    stage_1: "1. przypomnienie",
    stage_2: "2. przypomnienie",
    stage_3: "3. przypomnienie",
  },
  deliveryStatus: {
    pending: "Oczekujące",
    sent: "Wysłano",
    failed: "Błąd",
    stopped: "Niewysłane",
    preview: "Jeszcze niewysłane",
    skipped: "Pominięto",
  },
  stopReasons: {
    paid: "Już zapłacona",
    disputed: "Klient ją kwestionuje",
    excluded: "Bez przypomnień",
    cancelled: "Anulowana",
    no_recipient: "Brak adresu e-mail",
  },
  arrangement: {
    action: "Zapisz obietnicę zapłaty",
    note: "Kiedy klient zapowiedział zapłatę?",
    example: "Na przykład w przyszły piątek",
    save: "Zapisz obietnicę",
    saved: "Zapisano obietnicę zapłaty",
    remaining:
      "Faktura nadal czeka na zapłatę. Przypomnienia pozostaną wstrzymane, dopóki ich nie wznowisz.",
    pause:
      "Przypomnienia o tej fakturze pozostaną wstrzymane, dopóki ich nie wznowisz.",
    invoice: "Zobacz fakturę",
    overdue: "Zaległe faktury",
  },
  holdReasons: {
    disputed: "Klient kwestionuje fakturę",
    excluded: "Ta faktura ma być bez przypomnień",
    arrangement: "Ustalono późniejszą płatność",
  },
  actions: {
    save_policy: "Przypomnienia dla wszystkich klientów",
    upsert_customer_override: "Reguła dla jednego klienta",
    delete_customer_override: "Usuń regułę klienta",
    set_hold: "Wstrzymaj przypomnienia o fakturze",
    release_hold: "Przypominaj znowu o fakturze",
  },
  fields: {
    companyId: "Firma",
    action: "Co chcesz zrobić?",
    enabled: "Wysyłaj przypomnienia automatycznie",
    excluded: "Nie wysyłaj żadnych przypomnień",
    preDueDays: "Informacja, dni przed terminem (puste: brak)",
    stage1Days: "1. przypomnienie, dni po terminie",
    stage2Days: "2. przypomnienie, dni po terminie",
    stage3Days: "3. przypomnienie, dni po terminie",
    customStage1Text: "Dodatkowy tekst w 1. przypomnieniu",
    customStage2Text: "Dodatkowy tekst w 2. przypomnieniu",
    customStage3Text: "Dodatkowy tekst w 3. przypomnieniu",
    customerEmail: "Klient",
    invoiceId: "Faktura",
    invoiceNumber: "Numer faktury",
    holdReason: "Powód",
    holdNote: "Notatka dla Ciebie",
    asOfDate: "Do wysłania dnia",
    dryRun: "Tylko pokaż, nic nie wysyłaj",
    stage: "Przypomnienie",
    status: "Status",
    stopReason: "Dlaczego nie wysłano",
    openAmount: "Do zapłaty",
    dueDate: "Termin płatności",
    daysOverdue: "Dni po terminie",
    attemptCount: "Próby",
    sentAt: "Wysłano",
    scheduledForDate: "Data",
    recipientEmail: "Do",
    processedCount: "Sprawdzone faktury",
    sentCount: "Wysłano",
    previewCount: "Gotowe do wysłania",
    stoppedCount: "Niewysłane",
    failedCount: "Błędy",
    skippedCount: "Pominięto",
    items: "Wyniki",
    saved: "Zapisano",
    canManage: "Może zarządzać",
    policy: "Dla wszystkich klientów",
    customerOverrides: "Klienci z własną regułą",
    holds: "Wstrzymane faktury",
    recentDeliveries: "Wysłane do tej pory",
    upcomingPreview: "Do wysłania dziś",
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
  actionHints: {
    save_policy: "Dotyczy wszystkich klientów bez własnej reguły.",
    upsert_customer_override:
      "Nie wysyłaj temu klientowi przypomnień albo wysyłaj je w inne dni.",
    delete_customer_override: "Potem znowu obowiązuje reguła dla wszystkich.",
    set_hold:
      "O tej fakturze nie wyjdzie żadne przypomnienie, dopóki nie zakończysz przerwy.",
    release_hold: "Od teraz ta faktura znowu dostaje przypomnienia.",
  },
};
