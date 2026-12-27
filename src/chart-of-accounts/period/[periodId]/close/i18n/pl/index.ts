import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  checklist: {
    title: "Lista kontrolna zamknięcia",
    bank: "Nierozliczone operacje bankowe",
    bills: "Faktury zakupu do sprawdzenia",
    drafts: "Robocze zapisy księgowe",
    vat: "Nieprawidłowe stawki VAT",
    vatUnavailable: "Brak danych o stawkach VAT",
    vatScope:
      "Księgowość · Stawki z zaksięgowanych faktur sprzedaży z zapisaną datą wykonania dostawy lub usługi.",
    accountant: "Odpowiada · Księgowość",
    openRecord: "Otwórz {{reference}}",
    more: "Pozostało jeszcze {{count}} pozycji. Zajmij się widocznymi pozycjami i odśwież wyniki.",
    backToChecklist: "Wróć do listy kontrolnej zamknięcia",
    refresh: "Odśwież listę",
    accruals: "Sprawdź rozliczenia międzyokresowe",
    accrualEvidence: "Dokumentacja rozliczeń międzyokresowych",
    accrualHelp:
      "Wpisz numer dokumentu roboczego lub zapisu księgowego. Jeśli rozliczenia nie są potrzebne, podaj uzasadnienie.",
    statutory: "Zatwierdzenia ustawowe",
    statutoryHelp:
      "Księgowość sprawdza i zatwierdza deklaracje osobno. Blokada potwierdza przegląd ksiąg.",
    receipt: "Protokół blokady okresu",
    actor: "Zablokował(a)",
    time: "Data blokady (UTC)",
    lockButton: "Zablokuj okres",
    lockHelp:
      "Po zablokowaniu nie można księgować ani zmieniać zapisów z tego okresu. Administrator lub właściciel firmy może cofnąć zwykłą blokadę.",
    adminOnly:
      "Administrator lub właściciel firmy musi potwierdzić przegląd i zablokować okres.",
    reviewAccess:
      "Listę może sprawdzić księgowość, administrator lub właściciel firmy.",
    conflict: "Nie można zablokować okresu",
    blocked:
      "Zajmij się otwartymi pozycjami i odśwież listę przed zablokowaniem okresu.",
    stale: "Okres się zmienił. Odśwież listę i jeszcze raz sprawdź dane.",
  },
  post: {
    title: "Zamknij okres",
    titleShort: "Zamknij okres",
    description: "Sprawdź listę zamknięcia i zablokuj okres księgowy.",
    periodId: {
      label: "Okres rozliczeniowy",
      description: "Wybierz otwarty okres do zamknięcia",
      placeholder: "Wybierz okres",
    },
    errors: {
      unauthorized: {
        title: "Brak autoryzacji",
        description: "Wymagane logowanie",
      },
      validation: {
        title: "Błąd walidacji",
        description: "Wybierz poprawny okres rozliczeniowy",
      },
      forbidden: {
        title: "Brak uprawnień",
        description:
          "Okres może zablokować administrator lub właściciel firmy.",
      },
      server: {
        title: "Błąd serwera",
        description: "Nie udało się zamknąć okresu",
      },
      unknown: {
        title: "Nieznany błąd",
        description: "Wystąpił nieoczekiwany błąd",
      },
      conflict: {
        title: "Istnieją szkice zapisów",
        description:
          "Wszystkie zapisy w dzienniku muszą zostać zaksięgowane przed zamknięciem",
      },
      network: {
        title: "Błąd sieci",
        description: "Nie udało się połączyć z serwerem",
      },
      notFound: {
        title: "Nie znaleziono",
        description: "Nie znaleziono okresu rozliczeniowego",
      },
      unsavedChanges: {
        title: "Niezapisane zmiany",
        description: "Masz niezapisane zmiany",
      },
    },
    success: {
      title: "Okres zamknięty",
      description: "Okres rozliczeniowy został zamknięty",
    },
    widget: {
      closeNamed: "Zamknij {{name}}",
      draftCount: "Szkice w dzienniku",
      reviewDrafts: "Sprawdź szkice",
      checkingPeriod: "Sprawdzanie danych okresu…",
      checkingDrafts: "Sprawdzanie szkiców w dzienniku…",
      previewFailed: "Nie udało się wczytać danych okresu",
      draftCheckFailed: "Nie udało się zweryfikować szkiców w dzienniku",
      alreadyClosedTitle: "Okres jest już zamknięty",
      alreadyClosedMessage:
        "Ten okres rozliczeniowy został już zamknięty. Nie wymaga dalszych działań.",
      notOpenTitle: "Nie można zamknąć okresu",
      notOpenMessage:
        "Zamknąć można tylko otwarty okres rozliczeniowy. Zablokowanego okresu nie można zamknąć ponownie.",
      draftsBlocking:
        "W tym okresie pozostaje {{count}} szkiców w dzienniku. Zaksięguj je lub usuń przed zamknięciem.",
      unbalancedWarning:
        "Zaksięgowane obroty Winien i Ma w tym okresie nie bilansują się. Sprawdź zestawienie obrotów i sald oraz przegląd księgowań przed zamknięciem.",
      closedLabel: "Zamknięty",
      failedLabel: "Niepowodzenie",
      confirmTitle: "Zamknąć okres rozliczeniowy?",
      confirmDescription:
        "Po zamknięciu nie można księgować nowych zapisów do czasu ponownego otwarcia okresu przez uprawnionego administratora.",
      confirmButton: "Tak, zamknij okres",
      cancelButton: "Anuluj",
    },
  },
  title: "Zamknij okres",
  description: "Zamknij okres rozliczeniowy",
  category: "Plan kont",
  tag: "Okres",
};
