import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  category: "Newsletter",
  tags: {
    newsletter: "Newsletter",
  },
  token: {
    label: "Kod potwierdzenia",
    description: "Kod z linku w Twoim mailu powitalnym",
    placeholder: "Wklej kod z maila",
  },
  response: {
    alreadyConfirmed: "Link został już użyty",
    creditBonus: "Status premii za newsletter",
    balance: "Dostępne kredyty",
    confirmed: "Potwierdzono",
    email: "E-mail",
    bonusCredits: "Bonusowe kredyty miesięcznie",
  },
  post: {
    title: "Potwierdź e-mail newslettera",
    titleShort: "Potwierdź e-mail",
    description: "Potwierdź adres e-mail, aby dokończyć zapis na newsletter.",
    errors: {
      validation: {
        title: "Nieprawidłowy kod",
        description: "Brakuje kodu potwierdzenia albo jest uszkodzony",
      },
      notFound: {
        title: "Link wygasł lub jest nieprawidłowy",
        description:
          "Ten link potwierdzający nie działa. Zapisz się ponownie, a wyślemy nowy.",
      },
      unauthorized: {
        title: "Brak autoryzacji",
        description: "Wymagane logowanie",
      },
      forbidden: {
        title: "Zabronione",
        description: "Brak dostępu",
      },
      internal: {
        title: "Potwierdzenie nie powiodło się",
        description:
          "Coś poszło nie tak po naszej stronie. Otwórz link jeszcze raz.",
      },
    },
    success: {
      title: "E-mail potwierdzony",
      description: "Subskrypcja newslettera potwierdzona",
    },
  },
  widget: {
    bonusActive:
      "Twój miesięczny limit obejmuje {{bonusCredits}} kredytów za newsletter.",
    bonusUnavailable:
      "W tym miesiącu Twoje konto nie może otrzymać premii za newsletter.",
    bonusGuest:
      "Premia za newsletter przysługuje uprawnionym kontom. Zaloguj się tym adresem e-mail, aby sprawdzić saldo.",
    bonusOtherAccount:
      "Premię za newsletter możesz sprawdzić na koncie powiązanym z tą subskrypcją.",
    bonusCheckBalance:
      "Sprawdź saldo, aby zobaczyć, czy premia została naliczona.",
    availableBalance: "Dostępne kredyty: {{balance}}.",
    heroTitle: "Potwierdź subskrypcję newslettera",
    heroDescription:
      "Potwierdź adres e-mail, aby dokończyć zapis na newsletter.",
    confirmButton: "Potwierdź mój e-mail",
    confirming: "Potwierdzam...",
    confirmedTitle: "Subskrypcja newslettera potwierdzona",
    confirmedDescription:
      "Subskrypcja newslettera została już potwierdzona tym linkiem.",
    startChatting: "Zacznij czatować",
  },
};
