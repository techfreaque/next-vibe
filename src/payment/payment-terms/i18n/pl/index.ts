import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  category: "Płatności",
  subCategory: "Warunki płatności",
  tags: {
    paymentTerms: "warunki płatności",
  },
  defaults: {
    immediate: "Płatne natychmiast",
    days14: "Przelew 14 dni",
    days30: "Przelew 30 dni",
    days30Discount2: "Przelew 30 dni, 2% skonto przy zapłacie w 10 dni",
    half30: "50% teraz, 50% w ciągu 30 dni",
  },
  describe: {
    now: "{{percent}}% od razu",
    days: "{{percent}}% w ciągu {{days}} dni",
    endOfMonth: "{{percent}}% na koniec miesiąca po {{days}} dniach",
    discount: "{{discount}}% skonto przy zapłacie w ciągu {{days}} dni",
  },
  schedule: {
    heading: "Warunki płatności: {{name}}",
    instalment: "{{amount}} płatne do {{date}}",
    discount: "Zapłać {{amount}} do {{date}} ({{percent}}% skonto)",
  },
  fields: {
    companyId: {
      label: "Firma",
      description: "Firma, do której należą te warunki płatności.",
      placeholder: "Wybierz firmę",
    },
    termId: {
      label: "Warunki płatności",
      description: "Warunki płatności do zmiany.",
    },
    name: {
      label: "Nazwa",
      description:
        "Widoczna na fakturach i listach wyboru, np. Przelew 30 dni.",
      placeholder: "Przelew 30 dni",
    },
    note: {
      label: "Tekst na dokumentach",
      description: "Drukowany na fakturach. Zostaw puste, aby wydrukować raty.",
      placeholder: "Płatne w ciągu 30 dni bez potrąceń.",
    },
    lines: {
      label: "Raty",
      description:
        "Każda rata to część kwoty należnej po określonej liczbie dni. Razem części dają 100%.",
    },
    percent: { label: "Udział (%)" },
    days: { label: "Dni" },
    endOfMonth: { label: "Koniec miesiąca" },
    discountPercent: { label: "Skonto (%)" },
    discountDays: { label: "Dni na skonto" },
  },
  response: {
    id: "ID",
    name: "Nazwa",
    summary: "Raty",
    note: "Tekst na dokumentach",
    isActive: "Aktywne",
    isDefault: "Domyślne",
    canWrite: "Możesz edytować",
    lineCount: "Raty",
  },
  list: {
    title: "Warunki płatności",
    titleShort: "Warunki płatności",
    description: "Terminy, raty i skonto, których używają Twoje faktury.",
    success: {
      title: "Wczytano warunki płatności",
      description: "Oto warunki płatności firmy.",
    },
    widget: {
      add: "Nowe warunki płatności",
      edit: "Edytuj",
      archive: "Archiwizuj",
      empty: "Brak warunków płatności.",
      standardBadge: "Domyślne",
    },
  },
  create: {
    title: "Nowe warunki płatności",
    titleShort: "Nowe warunki",
    description: "Ustaw raty i opcjonalne skonto.",
    success: {
      title: "Utworzono warunki płatności",
      description: "Wybierz je przy kontakcie lub fakturze.",
    },
  },
  update: {
    title: "Edytuj warunki płatności",
    titleShort: "Edytuj warunki",
    description:
      "Zmiany dotyczą nowych faktur. Wystawione faktury zachowują swój harmonogram.",
    success: {
      title: "Zapisano warunki płatności",
      description: "Nowe faktury użyją zmienionych warunków.",
    },
  },
  archive: {
    title: "Archiwizuj warunki płatności",
    titleShort: "Archiwizuj",
    description: "Ukryj te warunki na listach wyboru.",
    success: {
      title: "Zarchiwizowano warunki płatności",
      description: "Nie pojawiają się już na listach wyboru.",
    },
    widget: {
      consequence:
        "Kontakty z tymi warunkami zachowają je, dopóki nie wybierzesz innych. Wystawione faktury się nie zmienią.",
    },
  },
  lineEditor: {
    add: "Dodaj ratę",
    remove: "Usuń",
    total: "Razem: {{percent}}%",
  },
  widget: {
    back: "Wstecz",
    cancel: "Anuluj",
    create: "Utwórz",
    save: "Zapisz",
  },
  errors: {
    sumNot100: "Udziały rat muszą dawać razem dokładnie 100%.",
    discountDays:
      "Termin skonta nie może być dłuższy niż termin płatności raty.",
    termNotFound: "Tych warunków płatności nie ma w tej firmie.",
    noCompany: "Nie należysz jeszcze do żadnej firmy.",
    validation: {
      title: "Sprawdź dane",
      description: "Brakuje niektórych wartości lub są poza zakresem.",
    },
    network: {
      title: "Błąd sieci",
      description: "Brak połączenia z serwerem. Spróbuj ponownie.",
    },
    unauthorized: {
      title: "Wymagane logowanie",
      description: "Zaloguj się, aby zarządzać warunkami płatności.",
    },
    forbidden: {
      title: "Brak dostępu",
      description:
        "Twoja rola w tej firmie nie pozwala zmieniać warunków płatności.",
    },
    notFound: {
      title: "Nie znaleziono",
      description: "Tych warunków płatności nie ma w tej firmie.",
    },
    server: {
      title: "Błąd serwera",
      description: "Nie udało się przetworzyć warunków płatności.",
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
        "Ktoś w międzyczasie zmienił te warunki płatności. Odśwież i spróbuj ponownie.",
    },
  },
  missedDiscount: {
    late: "Skonto obowiązywało do {{date}}, a płatność przyszła później. Reszta jest nadal do zapłaty.",
    short:
      "Zapłacono za mało, żeby skorzystać ze skonta. Reszta jest nadal do zapłaty.",
  },
};
