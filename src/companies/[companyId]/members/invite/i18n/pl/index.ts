import { translations as companyTranslations } from "@/companies/i18n/pl";

import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  enums: {
    companyType: companyTranslations.enums.companyType,
    companyMemberRole: companyTranslations.enums.companyMemberRole,
  },
  tags: {
    companies: "Firmy",
    members: "Członkowie",
    invite: "Zaproś",
  },
  post: {
    title: "Nadaj dostęp",
    titleShort: "Nadaj dostęp",
    description:
      "Podaj e-mail, którym ta osoba się loguje. Nie ma jeszcze konta? Po wysłaniu formularza dostaniesz link do rejestracji, który jej przekażesz. Nie wysyłamy żadnego e-maila.",
    companyId: {
      label: "ID firmy",
      description: "Firma, do której zapraszamy",
    },
    email: {
      required: "Wpisz adres e-mail tej osoby, na przykład name@example.com.",
      label: "E-mail użytkownika",
      description: "E-mail zarejestrowanego użytkownika do zaproszenia",
      placeholder: "kolega@firma.pl",
    },
    role: {
      label: "Rola",
      description: "Rola przypisana nowemu członkowi",
      placeholder: "Wybierz rolę",
    },
    errors: {
      validation: {
        title: "Błąd walidacji",
        description: "Sprawdź e-mail i spróbuj ponownie",
      },
      unauthorized: {
        title: "Nie zalogowano",
        description: "Zaloguj się, aby zapraszać członków",
      },
      forbidden: {
        title: "Brak dostępu",
        description: "Wymagana rola Administratora lub Właściciela",
      },
      conflict: {
        title: "Już jest członkiem",
        description:
          "Ten adres ma już dostęp. Znajdź go na liście zespołu, aby zmienić uprawnienia.",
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
        title: "Użytkownik nie znaleziony",
        description: "Brak zarejestrowanego użytkownika z tym adresem e-mail",
      },
      unsavedChanges: {
        title: "Niezapisane zmiany",
        description: "Masz niezapisane zmiany",
      },
    },
    success: {
      title: "Zaproszenie przetworzone",
      description:
        "Jeśli ten adres ma konto, ta osoba jest już członkiem. Nie ma konta? Poproś ją o rejestrację na ten adres, a potem zaproś ponownie.",
    },
    response: {
      email: "E-mail",
      role: "Rola",
    },
    widget: {
      notInTeam: "Jeszcze bez dostępu",
      notInTeamHint:
        "{{email}} nie ma jeszcze dostępu do zespołu. Wyślij tej osobie link. Gdy zarejestruje się tym adresem, nadaj jej tu dostęp jeszcze raz.",
      copySignup: "Kopiuj link do rejestracji",
      signupCopied: "Link skopiowany",
      checkAccess: "Sprawdź dostęp",
      granted: "Dostęp przyznany",
      grantedHint: "{{person}} ma teraz dostęp do firmy w roli {{role}}.",
      back: "Wróć do członków",
      invited: "Zaproszenie przetworzone",
      invitedHint:
        "Jeśli {{email}} ma konto, ta osoba jest już członkiem. Nie ma konta? Poproś ją o rejestrację na ten adres, a potem zaproś ponownie.",
    },
  },
};
