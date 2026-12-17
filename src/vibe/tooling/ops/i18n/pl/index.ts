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
  release: {
    title: "Wdrożenie produkcyjne",
    description:
      "Sprawdź commit, zaktualizuj oba węzły produkcyjne i zweryfikuj wdrożenie przez oba punkty brzegowe.",
    commit: "Commit",
    mode: "Działanie",
    modeDescription:
      "Zweryfikuj bieżące wdrożenie, sprawdź lub wdróż commit albo wznów weryfikację.",
    checked: "Commit przeszedł kontrolę wdrożeniową",
    verified: "Zweryfikowano oba węzły i punkty brzegowe",
    complete: "Wdrożenie zakończone",
    blocked: "Wdrożenie wymaga uwagi",
    nodeMismatch: "Węzły nie działają na docelowym commicie.",
    browserFailed:
      "Test w przeglądarce nie powiódł się na co najmniej jednym punkcie brzegowym.",
    edgeReportFailed: "Nie udało się odczytać raportu błędów brzegowych.",
    rollFailed: "Wdrożenie nie powiodło się. Sprawdź log image-push.",
    interruptedRoll:
      "Wdrożenie rozpoczęto. Sprawdź oba węzły przed ponowieniem.",
    browser: "Testy przeglądarkowe zaliczone · S1 {{s1}} · S2 {{s2}}",
    edge: "Odpowiedzi dla użytkowników · 502 {{user502}} · 503 {{user503}} · 504 {{user504}}",
    configMissing: "Skonfiguruj oba węzły HA oraz polecenia weryfikacji.",
    locked: "Trwa inna operacja wdrożeniowa.",
    noCheckpoint: "Brak zapisanego wdrożenia dla tego commita.",
  },
};
