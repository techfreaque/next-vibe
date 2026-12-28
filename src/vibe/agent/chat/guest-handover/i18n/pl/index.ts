import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tags: { maintenance: "Konserwacja" },
  post: {
    title: "Przekaż treści gościa na konta",
    titleShort: "Treści gościa",
    description:
      "Przypisuje wyniki z Create, czaty i foldery utworzone jako gość do konta, które założył ten użytkownik. Gość z dwoma kontami zostaje bez zmian.",
    submit: "Uruchom",
    dryRun: "Próba na sucho",
    dryRunHint: "Pokazuje, co zostałoby przeniesione, i niczego nie zmienia",
    undoKeys: "Cofnij te wpisy",
    undoKeysHint:
      "Klucze cofnięcia z wcześniejszego uruchomienia. Wrócą do gościa, nic innego się nie zmieni.",
    found: "Znalezione",
    changed: "Zmienione",
    accounts: "Konta",
    rows: "Wpisy",
    nothing: "Nic nie zostało",
    nothingHint:
      "Wszystkie wpisy gości z jasnym właścicielem są już na kontach.",
    kindLabel: "Rodzaj",
    kind: { studio: "Wynik z Create", folder: "Folder", chat: "Czat" },
    undoKey: "Klucz cofnięcia",
    account: "Konto",
    success: "Zakończono",
    errors: {
      validation: {
        title: "Sprawdź klucze cofnięcia",
        description: "Co najmniej jeden klucz jest nieprawidłowy.",
      },
      access: {
        title: "Brak dostępu",
        description: "Może to uruchomić tylko administrator.",
      },
      server: {
        title: "Nie udało się",
        description:
          "Nic nie zostało zmienione. Przyczynę znajdziesz w dzienniku błędów.",
      },
      network: {
        title: "Brak połączenia",
        description: "Sprawdź połączenie i uruchom ponownie.",
      },
      unsavedChanges: {
        title: "Niezapisane zmiany",
        description: "Dane nie zostały jeszcze wysłane.",
      },
    },
  },
};
