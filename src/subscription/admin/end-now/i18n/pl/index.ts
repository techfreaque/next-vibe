import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  title: "Zakończ subskrypcję od razu",
  action: "Zakończ teraz",
  description:
    "Zakończ subskrypcję po pełnym zwrocie lub gdy klient zakwestionował płatność.",
  confirm:
    "Klient od razu straci dostęp do subskrypcji. Kolejne płatności cykliczne za nią zostaną wstrzymane.",
  subscriptionId: "Identyfikator subskrypcji",
  paymentId: "Identyfikator płatności",
  endedAt: "Czas zakończenia",
  ended: "Subskrypcja zakończona",
  errors: {
    unauthorized: "Zaloguj się, aby kontynuować.",
    forbidden: "Tę subskrypcję może zakończyć tylko administrator.",
    validation: "Podaj poprawne identyfikatory subskrypcji i płatności.",
    notFound: "Nie znaleziono subskrypcji.",
    conflict:
      "Ta płatność nie daje już podstaw do zakończenia subskrypcji. Odśwież listę i sprawdź ostatnią płatność.",
    server: "Nie udało się zakończyć subskrypcji.",
    provider: "Operator płatności nie potwierdził anulowania.",
    unsaved: "Zmiany nie zostały zapisane.",
  },
};
