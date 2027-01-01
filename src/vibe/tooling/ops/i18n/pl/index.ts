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
  hosterWork: "Prace serwisowe hostingu",
  hosterQuiet: "Brak zapowiedzi",
  release: {
    title: "Wdrożenie produkcyjne",
    description:
      "Sprawdź commit, zaktualizuj oba węzły produkcyjne i zweryfikuj wdrożenie przez oba punkty brzegowe.",
    commit: "Commit",
    mode: "Działanie",
    modeDescription:
      "Zweryfikuj bieżące wdrożenie, sprawdź lub wdróż commit, wznów przerwane wdrożenie albo wycofanie lub wróć do zapisanego poprzedniego obrazu. Wycofanie opróżnia i przywraca węzły po kolei, a potem sprawdza oba. browserTests uruchamia testy w przeglądarce, których nie uruchamia żadne wydanie.",
    commitDescription:
      "Commit do sprawdzenia, wdrożenia lub weryfikacji. Przy wycofaniu zostaw HEAD, aby użyć zapisanego obrazu, albo podaj wersję, do której chcesz wrócić.",
    checked: "Commit przeszedł kontrolę wdrożeniową",
    verified: "Zweryfikowano oba węzły i punkty brzegowe",
    complete: "Wdrożenie zakończone",
    blocked: "Wdrożenie wymaga uwagi",
    includes: "Musi zawierać",
    includesDescription:
      "Commity, które muszą być w tym wdrożeniu, oddzielone przecinkami. Gdy któregoś brakuje lub został cofnięty, wdrożenie się zatrzyma.",
    excludes: "Nie może zawierać",
    excludesDescription:
      "Wstrzymane commity, oddzielone przecinkami. Gdy któryś jest w środku i nie został cofnięty, wdrożenie się zatrzyma.",
    toolCommit: "Commit narzędzia",
    toolCommitDescription:
      "Wdraża narzędziem z tego commita, a wysyła obraz z drugiego. Nie ruszy, jeśli różnią się poza src/vibe/tooling.",
    toolCommitDiffers:
      "Commit narzędzia różni się od wdrażanego poza src/vibe/tooling albo jeden z nich nie istnieje.",
    newMigrations: "Nowe migracje",
    newMigrationsDescription:
      "Ile migracji to wdrożenie dodaje do bazy produkcyjnej. Gdy liczba się nie zgadza, wdrożenie się zatrzyma i je wymieni.",
    held: "Wdrożenia są wstrzymane.",
    commitMissing:
      "W commicie brakuje zmian, które to wdrożenie musi zawierać:",
    heldCommitPresent: "Commit zawiera wstrzymane zmiany:",
    heldCommitUnknown:
      "Tych wstrzymanych commitów nie ma na gałęzi, więc nie wiadomo, czy zmiany naprawdę brakuje. Podaj ich aktualne identyfikatory:",
    migrationsMissing:
      "Baza produkcyjna ma migracje, których nie ma w tym commicie, zastosowane:",
    migrationsUnexpected:
      "Liczba nowych migracji różni się od oczekiwanej. Sprawdź je i podaj ich liczbę w --newMigrations:",
    nodeMismatch: "Węzły nie działają na docelowym commicie.",
    browserFailed:
      "Test w przeglądarce nie powiódł się na co najmniej jednym punkcie brzegowym.",
    edgeReportFailed: "Nie udało się odczytać raportu błędów brzegowych.",
    rollFailed: "Wdrożenie nie powiodło się. Sprawdź log image-push.",
    interruptedRoll:
      "Wdrożenie rozpoczęto. Sprawdź oba węzły przed ponowieniem.",
    browser: "Testy przeglądarkowe zaliczone · S1 {{s1}} · S2 {{s2}}",
    edge: "Odpowiedzi dla użytkowników · 502 {{user502}} · 503 {{user503}} · 504 {{user504}}",
    pageLimit:
      "{{count}} z odpowiedzi 503 to limit nagłej fali wejść bez logowania. Dostały stronę, która sama się odświeża.",
    site: {
      current: "{{site}}: bez zmian, wersja zostaje",
      shipped: "{{site}}: nowa wersja działa na S2",
      failed: "{{site}}: wdrożenie się nie udało, działa poprzednia wersja",
    },
    configMissing: "Skonfiguruj oba węzły HA oraz polecenia weryfikacji.",
    locked: "Trwa inna operacja wdrożeniowa.",
    noCheckpoint: "Brak zapisanego wdrożenia lub wycofania dla tego commita.",
    duringMaintenance: "Wdrażaj mimo prac hostingu",
    duringMaintenanceDescription:
      "Powód, by iść dalej, choć strona statusu hostingu zapowiada prace na serwerach teraz albo w ciągu dwóch godzin. Powód trafia do logów. Gdy pole jest puste, wdrożenie wtedy się zatrzymuje.",
    hosterMaintenance:
      'Hosting pracuje na serwerach teraz albo zacznie w ciągu dwóch godzin. Uruchom ponownie później albo idź dalej z --duringMaintenance="<powód>":',
    takeover: "Przejmij martwe wdrożenie",
    takeoverDescription:
      "Przejmuje blokadę węzła po wdrożeniu, które padło i jej nie zwolniło. Działa tylko wtedy, gdy od 2 minut nie daje ono znaku życia i żaden jego krok nie działa już na węźle.",
    rollbackNodes: "Węzły objęte wycofaniem: {{nodes}}",
    migrationsSince:
      "Baza zawiera migracje, których ta wersja nie zna: {{migrations}}. Starszy kod działa na nowszym schemacie.",
    migrationsUnknown:
      "Nie udało się ustalić, czy od tej wersji uruchomiono migracje. Sprawdź schemat, zanim zaufasz starszemu kodowi.",
    nodeUnavailable:
      "Nie udało się odczytać kontenerów aplikacji na obu węzłach. Ten krok niczego nie zmienił.",
    noRollbackImage:
      "Jeden z węzłów nie ma zapisanego obrazu do wycofania. Wdróż poprawiony commit.",
    rollbackIsRunning: "Zapisany obraz do wycofania już działa.",
    rollbackAmbiguous:
      "Węzły nie mają wspólnej wersji, do której można wrócić. Podaj ją w --commit.",
    rollbackChanged:
      "Na jednym z węzłów działa teraz obraz spoza tego wycofania. Zacznij nowe wycofanie albo wdróż commit.",
    rollbackFailed:
      "Wycofanie zatrzymało się. Sprawdź log opróżniania węzła i kontynuuj z --mode=resume.",
  },
};
