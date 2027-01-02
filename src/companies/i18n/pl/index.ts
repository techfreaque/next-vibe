import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  category: "Firmy",
  tags: {
    companies: "Firmy",
    create: "Utwórz",
    list: "Lista",
    get: "Pobierz",
    update: "Edytuj",
    members: "Członkowie",
    invite: "Zaproś",
    management: "Zarządzanie",
  },
  endpointCategories: {
    companies: "Firmy",
    companyManagement: "Zarządzanie firmą",
    companyMembers: "Członkowie firmy",
  },
  roleHelp: {
    compare: "Porównaj wszystkie role",
    owner: "Może wszystko, zmienia role i wyznacza kolejnych właścicieli.",
    admin:
      "Prowadzi firmę razem z tobą: ustawienia, dostęp zespołu i zatwierdzanie, a także wszystko, co role poniżej.",
    accountant:
      "Prowadzi księgi: faktury, faktury zakupu, bank i księgowość, a także codzienną pracę członka zespołu.",
    member:
      "Wykonuje codzienną pracę: kontakty, sprzedaż, zakupy, magazyn i kasa. Może też przeglądać księgi.",
    viewer:
      "Przegląda księgi, zakupy, magazyn i szanse sprzedaży oraz otwiera profil firmy. Niczego nie zmienia.",
    booksViewer:
      "Przegląda księgowość i raporty, takie jak rachunek zysków i strat oraz bilans. Nie otworzy profilu firmy i niczego nie zmieni.",
  },
  enums: {
    companyType: {
      b2b: "Sprzedaż firmom",
      b2c: "Sprzedaż konsumentom",
      individual: "Osoba fizyczna",
    },
    companyMemberRole: {
      booksViewer: "Tylko podgląd ksiąg",
      owner: "Właściciel",
      admin: "Administrator",
      member: "Członek",
      accountant: "Księgowy",
      viewer: "Wgląd w księgi i działalność firmy",
    },
  },

  auth: {
    errors: {
      noAccess: {
        title:
          "Nie masz dostępu do tej firmy albo Twoja rola w niej na to nie pozwala. Wybierz jedną ze swoich firm z listy firm.",
      },
      forbidden: {
        title: "Brak dostępu",
        description: "Nie masz uprawnień do wykonania tej czynności",
      },
      notFound: {
        title: "Firma nie znaleziona",
        description: "Ta firma nie istnieje",
      },
      server: {
        title: "Błąd serwera",
        description: "Coś poszło nie tak. Spróbuj ponownie.",
      },
      patchNotFound: {
        title: "Firma nie znaleziona",
        description: "Nie znaleziono firmy do zaktualizowania",
      },
      patchServer: {
        title: "Błąd serwera",
        description: "Nie udało się zaktualizować firmy",
      },
    },
  },

  updateRole: {
    patch: {
      title: "Zmień rolę",
      titleShort: "Zmień dostęp",
      description: "Zmień rolę członka. Tylko właściciel.",
      companyId: { label: "ID firmy", description: "Firma" },
      memberId: {
        label: "ID członka",
        description: "Członek do zaktualizowania",
      },
      role: {
        label: "Nowa rola",
        description: "Rola do przypisania temu członkowi",
        placeholder: "Wybierz rolę",
      },
      errors: {
        validation: {
          title: "Błąd walidacji",
          description: "Nieprawidłowe dane",
        },
        unauthorized: {
          title: "Nie zalogowano",
          description: "Zaloguj się, aby zmieniać role",
        },
        forbidden: {
          title: "Tylko właściciel",
          description: "Tylko właściciel firmy może zmieniać role członków",
        },
        conflict: { title: "Konflikt", description: "Konflikt danych" },
        server: {
          title: "Błąd serwera",
          description: "Coś poszło nie tak. Spróbuj ponownie.",
        },
        unknown: {
          title: "Nieznany błąd",
          description: "Wystąpił nieoczekiwany błąd",
        },
        network: {
          title: "Błąd sieci",
          description: "Sprawdź połączenie i spróbuj ponownie",
        },
        notFound: {
          title: "Nie znaleziono członka",
          description: "Ten członek nie istnieje w firmie",
        },
        unsavedChanges: {
          title: "Niezapisane zmiany",
          description: "Masz niezapisane zmiany",
        },
      },
      success: {
        title: "Rola zaktualizowana",
        description: "Rola członka została zmieniona",
      },
      response: {
        memberId: "ID członka",
        role: "Nowa rola",
      },
      widget: {
        back: "Wróć do członków",
        successLabel: "Rola zaktualizowana",
        title: "Zmień rolę członka",
      },
    },
  },

  removeMember: {
    post: {
      title: "Odbierz dostęp",
      titleShort: "Odbierz dostęp",
      description:
        "Usuń członka z firmy. Nie można usunąć ostatniego właściciela.",
      companyId: { label: "ID firmy", description: "Firma" },
      memberId: { label: "ID członka", description: "Członek do usunięcia" },
      errors: {
        validation: {
          title: "Błąd walidacji",
          description: "Nieprawidłowe dane",
        },
        unauthorized: {
          title: "Nie zalogowano",
          description: "Zaloguj się, aby usuwać członków",
        },
        forbidden: {
          title: "Brak dostępu",
          description:
            "Wymagana rola właściciela lub administratora. Nie można usunąć ostatniego właściciela.",
        },
        conflict: {
          title: "Ostatni właściciel",
          description: "Nie można usunąć ostatniego właściciela firmy",
        },
        server: {
          title: "Błąd serwera",
          description: "Coś poszło nie tak. Spróbuj ponownie.",
        },
        unknown: {
          title: "Nieznany błąd",
          description: "Wystąpił nieoczekiwany błąd",
        },
        network: {
          title: "Błąd sieci",
          description: "Sprawdź połączenie i spróbuj ponownie",
        },
        notFound: {
          title: "Nie znaleziono członka",
          description: "Ten członek nie istnieje w firmie",
        },
        unsavedChanges: {
          title: "Niezapisane zmiany",
          description: "Masz niezapisane zmiany",
        },
      },
      success: {
        title: "Członek usunięty",
        description:
          "Ta osoba nie ma już dostępu do firmy. Pozostałe uprawnienia sprawdzisz na liście zespołu.",
      },
      response: {
        removedMemberId: "ID usuniętego członka",
      },
      widget: {
        currentAccess: "Dotychczasowy dostęp",
        revokedHint:
          "{{person}} nie ma już dostępu „{{role}}” w tej firmie. Sprawdź na liście zespołu, kto nadal ma dostęp.",
        back: "Wróć do członków",
        successLabel: "Dostęp odebrany",
        confirmTitle: "Odbierz dostęp?",
        confirmDescription:
          "Potwierdź, aby od razu odebrać tej osobie dostęp do firmy. Później możesz nadać jej dostęp ponownie.",
        confirmButton: "Odbierz dostęp",
        cancelButton: "Anuluj",
      },
    },
  },
};
