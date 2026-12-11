import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  emailTemplate: {
    name: "Powiadomienie o zakwestionowanej płatności",
    description:
      "Wysyłane raz, gdy bank karty kwestionuje lub zgłasza płatność i pieniądze wracają: kredyty usunięte, plan zakończony",
    category: "Płatności",
    preview: {
      privateName: {
        label: "Imię",
        description: "Imię klienta",
      },
      planEnded: {
        label: "Plan zakończony",
        description: "Czy mail informuje, że plan się zakończył",
      },
    },
  },

  email: {
    subject: "Twoja płatność dla {{appName}} wróciła na kartę",
    previewText:
      "Bank Twojej karty zakwestionował płatność. Pieniądze wróciły, kredyty z niej zostały usunięte.",
    headline: "Twoja płatność wróciła na kartę",
    greeting: "Cześć {{privateName}},",
    returned:
      "Bank Twojej karty zakwestionował płatność dla {{appName}}, więc pieniądze wróciły na Twoją kartę.",
    creditsRemoved: "Kredyty z tej płatności usunęliśmy z Twojego konta.",
    planEnded: "Twój plan również się zakończył.",
    notYou:
      "Jeśli to nie Ty dokonałeś tej płatności, nie musisz nic więcej robić.",
    wasYou:
      "Jeśli to była Twoja płatność, możesz w każdej chwili wybrać plan ponownie na tym samym koncie.",
    cta: "Zobacz plany",
    help: "Masz pytania? Po prostu odpisz na tego maila.",
    signoff: "Zespół {{appName}}",
  },
};
