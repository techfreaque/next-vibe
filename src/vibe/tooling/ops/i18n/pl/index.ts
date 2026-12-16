import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  title: "Stan operacyjny",
  description:
    "Sprawdź otwarte zadania, agentów programistycznych, limity i nierozwiązane wpisy w dzienniku.",
  read: "Pobierz stan",
  instance: "Instancja projektów i dzienników",
  instanceDescription: "Pozostaw puste, aby odczytać dane z tej instancji.",
  refresh: "Odśwież limity",
  refreshDescription:
    "Pobierz aktualne pomiary, jeśli zapisane dane są nieaktualne.",
  snapshot: "Stan",
  tasks: "Otwarte zadania projektowe",
  agents: "Aktywni agenci programistyczni",
  quota: "Limity subskrypcji",
  errors: "Nierozwiązane wpisy",
  errorDescription:
    "Policz nierozwiązane grupy błędów i ostrzeżeń bez pobierania ich treści.",
  open: "Otwarte grupy",
  recent: "Odnotowane w ostatniej godzinie",
  unavailable: "Niedostępne",
  local: "Lokalnie",
  shown: "Wyświetlono {{shown}} z {{total}}",
  recommendation: "Sugerowane źródło",
  error: "Nie udało się odczytać danych operacyjnych.",
  deploy: "Stan wdrożenia",
  head: "Lokalny HEAD",
  deployed: "Zweryfikowane wdrożenie",
  commitsAhead: "Commity od wdrożenia",
  stale: "Nieaktualny pomiar",
};
