import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  title: "Stan operacyjny",
  description:
    "Sprawdź otwarte zadania, agentów programistycznych, limity i nierozwiązane wpisy w dzienniku.",
  read: "Pobierz stan",
  instance: "Instancja produkcyjna",
  instanceDescription:
    "Puste pole oznacza użycie skonfigurowanej instancji produkcyjnej.",
  refresh: "Odśwież limity",
  refreshDescription:
    "Pobierz aktualne pomiary, jeśli zapisane dane są nieaktualne.",
  snapshot: "Stan",
  tasks: "Otwarte zadania projektowe",
  agents: "Agenci programistyczni i najnowsze wyniki",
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
  deploy: "Wersja produkcyjna",
  head: "Lokalny HEAD",
  deployed: "Działająca wersja",
  commitsAhead: "Commity od wdrożenia",
  stale: "Nieaktualny pomiar",
  started: "Uruchomiono",
  readOnlyQuery: "Zapytanie tylko do odczytu",
  quotaAge: "Pomiar sprzed {{hours}} godz.",
};
