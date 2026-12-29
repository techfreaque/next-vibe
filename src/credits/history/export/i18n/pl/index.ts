import { translations as creditsTranslations } from "@/credits/i18n/pl";

import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  history: {
    get: {
      direction: creditsTranslations.history.get.direction,
      usageKind: creditsTranslations.history.get.usageKind,
      source: creditsTranslations.history.get.source,
      packId: creditsTranslations.history.get.packId,
    },
  },
  enums: {
    historyDirection: creditsTranslations.enums.historyDirection,
    historyUsageKind: creditsTranslations.enums.historyUsageKind,
    historySource: creditsTranslations.enums.historySource,
  },
  category: "Kredyty",
  tags: {
    credits: "kredyty",
    export: "eksport",
  },
  get: {
    title: "Eksportuj historię kredytów (CSV)",
    titleShort: "Eksportuj CSV",
    description:
      "Pobierz historię kredytów jako plik CSV: każde obciążenie, zakup, przyznanie i zwrot z datą, typem, modelem lub funkcją, kwotą i saldem po operacji. Otworzysz go w Excelu, Arkuszach Google i każdym programie księgowym. Opcjonalnie zakres dni i filtr typu. Do 10 000 wierszy w pliku.",
    from: {
      label: "Od",
      description:
        "Pierwszy dzień eksportu, RRRR-MM-DD. Puste oznacza wszystko.",
    },
    to: {
      label: "Do",
      description: "Ostatni dzień eksportu, RRRR-MM-DD. Puste oznacza dziś.",
    },
    timeZone: {
      label: "Strefa czasowa",
      description:
        "Strefa czasowa IANA dla dni i godzin w pliku, np. Europe/Warsaw. Bez podania: UTC.",
    },
    typeFilter: {
      label: "Typ",
      description: "Tylko operacje tego typu.",
    },
    targetUserId: {
      label: "ID konta (admin)",
    },
    targetLeadId: {
      label: "ID leada (admin)",
    },
    response: {
      fileName: { content: "Nazwa pliku" },
      csv: { content: "CSV" },
      rowCount: { content: "Wiersze" },
      truncated: { content: "Ucięte na limicie wierszy" },
    },
    csv: {
      date: "Data ({{zone}})",
      type: "Typ",
      detail: "Model lub funkcja",
      amount: "Kwota (kredyty)",
      balanceAfter: "Saldo po operacji",
      messageId: "ID wiadomości",
    },
    widget: {
      intro:
        "Każdy ruch kredytów w jednym pliku. Gotowy do Excela, Arkuszy Google albo Twojej księgowości.",
      button: "Eksportuj CSV",
      exporting: "Eksportuję…",
      download: "Pobierz CSV",
      rows: "Wiersze: {{count}}",
      truncated:
        "Ucięto na {{max}} wierszach. Wybierz krótszy zakres, żeby pobrać resztę.",
      empty: "Brak ruchów kredytów w tym zakresie.",
      failed: "Eksport się nie udał. Spróbuj jeszcze raz.",
      saved: "Zapisano {{fileName}} w folderze Pobrane.",
    },
    errors: {
      validation: {
        title: "Nieprawidłowy zakres",
        description: "Podaj dni jako RRRR-MM-DD, Od przed Do.",
      },
      network: {
        title: "Błąd sieci",
        description: "Nie udało się połączyć z serwerem.",
      },
      unauthorized: {
        title: "Wymagane logowanie",
        description: "Zaloguj się, żeby wyeksportować historię kredytów.",
      },
      forbidden: {
        title: "Brak dostępu",
        description: "Nie możesz wyeksportować tej historii.",
      },
      notFound: {
        title: "Nie znaleziono",
        description: "To konto nie ma historii kredytów.",
      },
      server: {
        title: "Eksport nieudany",
        description: "Nie udało się wyeksportować historii kredytów.",
      },
      unknown: {
        title: "Nieoczekiwany błąd",
        description: "Coś poszło nie tak podczas eksportu.",
      },
      unsavedChanges: {
        title: "Niezapisane zmiany",
        description: "Najpierw zapisz albo odrzuć zmiany.",
      },
      conflict: {
        title: "Konflikt",
        description: "Eksport zderzył się z innym żądaniem.",
      },
      rangeInverted: "Od ({{from}}) jest po Do ({{to}}).",
    },
    success: {
      title: "Eksport gotowy",
      description: "Twój plik CSV z historią kredytów jest gotowy.",
    },
  },
};
