import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tags: {
    payments: "płatności",
  },
  run: {
    title: "Przypomnienia o odnowieniu",
    titleShort: "Przypomnienia o odnowieniu",
    description:
      "Wysyła subskrybentom Whop e-mail 3 dni przed odnowieniem planu, raz na okres rozliczeniowy. Próbny przebieg pokazuje, kto jest w kolejce, i nic nie wysyła.",
    taskDescription:
      "Co godzinę: e-mail do subskrybentów Whop 3 dni przed odnowieniem",
    endingPlans: "Plany opłacone jednorazowo",
    endingPlansHint:
      "Wysyłaj też do osób, których plan się kończy, a nie odnawia (UPI), z linkiem do ponownej płatności",
    dryRun: "Próbny przebieg",
    dryRunHint: "Pokaż, kto jest w kolejce, bez wysyłania",
    due: "Do wysłania",
    sent: "Wysłane",
    steps: "Plany",
    submit: "Uruchom przypomnienia",
    success: "Przypomnienia sprawdzone",
    nothing: "Żaden plan nie odnawia się w ciągu 3 dni",
    nothingHint:
      "Tutaj pojawią się plany, które odnowią się automatycznie w ciągu 3 dni.",
    subscription: "Subskrypcja",
    renewsAt: "Odnowienie",
    outcomeLabel: "Wynik",
    outcome: {
      due: "Do wysłania (próba)",
      sent: "Wysłane",
      alreadySent: "Już wysłane w tym okresie",
      failed: "Wysyłka nieudana, kolejna próba w następnym przebiegu",
      noPayment: "Brak opłaconej płatności",
    },
    errors: {
      validation: {
        title: "Nieprawidłowe żądanie",
        description: "Sprawdź dane i spróbuj ponownie",
      },
      unauthorized: {
        title: "Wymagane logowanie",
        description: "Zaloguj się jako admin",
      },
      forbidden: {
        title: "Brak dostępu",
        description: "Tylko dla adminów",
      },
      notFound: {
        title: "Nie znaleziono",
        description: "Nie ma o czym przypominać",
      },
      server: {
        title: "Błąd serwera",
        description: "Przebieg przypomnień nie powiódł się",
      },
      network: {
        title: "Błąd sieci",
        description: "Brak połączenia z serwerem",
      },
      unknown: {
        title: "Nieznany błąd",
        description: "Coś poszło nie tak",
      },
      unsavedChanges: {
        title: "Niezapisane zmiany",
        description: "Najpierw zapisz zmiany",
      },
      conflict: {
        title: "Konflikt",
        description: "Trwa inny przebieg",
      },
    },
  },
};
