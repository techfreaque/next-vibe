import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  title: "Status newslettera",
  titleShort: "Status newslettera",
  description:
    "Pokazuje, czy dostajesz newsletter i czy Twój adres jest potwierdzony",
  category: "Newsletter",
  tags: {
    status: "Status",
  },
  response: {
    subscribed: "Status subskrypcji",
    status: "Aktualny status",
    confirmed: "Potwierdzona",
    confirmsAtOnce: "Potwierdzenie bez linku w mailu",
    email: "Adres e-mail",
  },
  errors: {
    validation: {
      title: "Nieprawidłowy e-mail",
      description: "Proszę podać prawidłowy adres e-mail",
    },
    internal: {
      title: "Błąd wewnętrzny",
      description: "Wystąpił błąd podczas sprawdzania statusu subskrypcji",
      detail: "Nie udało się sprawdzić statusu subskrypcji: {{error}}",
    },
    unauthorized: {
      title: "Nieautoryzowany",
      description: "Nie masz uprawnień do sprawdzenia tego statusu subskrypcji",
    },
    notFound: {
      title: "Nie znaleziono",
      description: "Brak informacji o subskrypcji dla tego adresu e-mail",
    },
  },
  success: {
    title: "Status pobrany",
    description: "Pomyślnie pobrano status subskrypcji newslettera",
  },
};
