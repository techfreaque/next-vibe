import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  parentalConsent:
    "Jeśli nie masz ukończonych 16 lat, do zapisu na newsletter potrzebujesz zgody rodzica lub opiekuna prawnego.",
  heading: "Zapisz się do newslettera",
  subheadingPublic: "Nowe nieocenzurowane modele, nowości, zero spamu.",
  subheadingLoggedIn: "Nowe nieocenzurowane modele, nowości, zero spamu.",
  bonusGuest:
    "Do {{freeCreditsSignedIn}} darmowych kredytów miesięcznie z kontem lub do {{freeCreditsMax}} z premią za newsletter.",
  bonusGuestLink: "Załóż konto za darmo",
  bonusAccount:
    "Uprawnione konta z potwierdzoną subskrypcją mogą otrzymywać co miesiąc {{bonusCredits}} dodatkowych darmowych kredytów, łącznie do {{freeCreditsMax}}.",
  emailPlaceholder: "ty@przyklad.pl",
  invalidEmail: "Wpisz poprawny adres e-mail.",
  subscribe: "Zapisz się",
  success: "Już prawie. Sprawdź skrzynkę i potwierdź.",
  error: "Nie udało się. Spróbuj jeszcze raz.",
  privacy: "W każdej chwili wypiszesz się jednym kliknięciem.",
  loggedInHint: "Wyślemy go na adres e-mail Twojego konta.",
  pending: {
    title: "Potwierdź w skrzynce",
    bodyWithEmail: "Link potwierdzający poszedł na {{email}}.",
    body: "Link potwierdzający czeka w Twojej skrzynce.",
    bonus:
      "Uprawnione konta mogą otrzymywać {{bonusCredits}} dodatkowych darmowych kredytów miesięcznie",
    resend: "Wyślij ponownie",
    resending: "Wysyłanie...",
    resent: "Wysłane. Nie widzisz? Zajrzyj do spamu.",
  },
  subscribedNotice: {
    title: "Jesteś zapisany",
    body: "Nowe modele i nowości trafiają prosto do Twojej skrzynki.",
    manage: "Zarządzaj lub wypisz się",
  },
};
