import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  post: {
    title: "Uruchom Pythona",
    titleShort: "Python",
    description:
      "Zamień swoje dane w arkusze, dokumenty, PDF-y lub wykresy, a Python je posortuje i uporządkuje.",
    aiDescription:
      'Uruchamia Pythona 3 w piaskownicy na plikach użytkownika z Cortexu. Służy do tworzenia i konwertowania plików (Excel .xlsx, Word .docx, PDF, CSV, JSON, wykresy jako PNG) oraz do czyszczenia, filtrowania, łączenia, sortowania i podsumowywania danych. Gotowe do importu: pandas, numpy, scipy, openpyxl, xlsxwriter, python-docx (import docx), pypdf, matplotlib, lxml, pillow, cryptography, pycryptodome (import Crypto), reportlab (PDF). Bez powłoki, podprocesów i wątków. Nie ma ffmpeg: dźwięku i wideo tu nie przetworzysz. Nie ma czcionek systemowych: w Pillow użyj ImageFont.load_default(size=24), a w reportlab zarejestruj matplotlib.get_data_path()/fonts/ttf/DejaVuSans.ttf dla liter polskich, słowackich, greckich i cyrylicy. Bez sieci i bez pip: najpierw pobierz dane przez fetch-url (saveTo), potem wczytaj je tutaj. Pliki: Cortex jest dostępny pod swoimi zwykłymi ścieżkami. Każdy plik tekstowy z /documents i /memories jest na miejscu. Zapisane pliki (xlsx, pdf...) oraz ścieżki /uploads/... i /gens/... wczytują się, gdy kod podaje je jako literał tekstowy albo gdy wymienisz je w files (folder wczytuje wszystkie swoje pliki). Wyniki zapisuj w /documents/ (np. /documents/exports/report.xlsx): nowe lub zmienione pliki trafiają tam do Cortexu i wracają z linkiem do pobrania. Wszystko zapisane gdzie indziej (katalog roboczy /work, /tmp) przepada. Nowy folder najpierw utwórz: os.makedirs("/documents/exports", exist_ok=True). W czatach publicznych i incognito oraz przy wyłączonej pamięci Cortex jest wyłączony: podaj własne adresy URL plików w files (pojawią się w /inputs/) i zapisuj wyniki w /outputs/. Każde wywołanie to nowy interpreter (bez stanu między wywołaniami). Wywołania działają jedno po drugim, także te wysłane razem: kroki, które nie wymagają wglądu we wcześniejszy wynik, umieść w jednym skrypcie. Limity na jedno uruchomienie: 120 sekund CPU, 1,5 GB pamięci, 5 minut, 50 plików wyjściowych po maksymalnie 50 MB. Czekanie i sleep wliczają się do 5 minut. Zatrzymane uruchomienie nie zapisuje plików i zwraca tylko końcówkę tego, co wypisało: pracę, która może przekroczyć limit, podziel na kilka wywołań, z których każde zapisuje wynik pośredni w /documents/. stdout i stderr wracają (długi wynik jest przycinany w środku; tekst pliku czytaj przez cortex-read, strona po stronie), błąd Pythona wraca jako error z tracebackiem. Linki do pobrania: zawsze podawaj każdy jako link markdown [nazwa pliku](url), nigdy w backtickach ani w bloku kodu. Link działa w przeglądarce zalogowanego użytkownika (logowanie cookie), po kliknięciu lub w nowej karcie; nie jest przeznaczony dla narzędzi fetch ani innych sesji.',
    dynamicTitle: "Python: {{path}}",
    status: {
      loading: "Działa...",
      done: "Gotowe",
    },
    tags: {
      code: "Kod",
      files: "Pliki",
    },
    fields: {
      code: {
        label: "Kod Pythona",
        description:
          "Kod źródłowy Pythona 3. Czytaj i zapisuj pliki Cortexu pod ich ścieżkami, wyniki zapisuj w /documents/. Jeśli narzędzie zwróci identyfikator zadania, poczekaj na wynik za pomocą await-task. W kodzie Pythona nie używaj sleep ani pętli odpytywania.",
        placeholder:
          'import pandas as pd\ndf = pd.read_csv("/documents/data.csv")\ndf.to_excel("/documents/data.xlsx", index=False)',
      },
      files: {
        label: "Dodatkowe pliki",
        description:
          "Ścieżki Cortexu (pliki lub foldery) albo własne adresy URL plików do wczytania. Ścieżki podane w kodzie wczytają się i bez tego.",
        placeholder: "/uploads/documents/.../sales-xlsx.md",
      },
    },
    submitButton: {
      label: "Uruchom",
      loadingText: "Działa...",
    },
    response: {
      ok: { text: "Zakończono bez błędów" },
      stdout: { content: "Wynik" },
      stderr: { content: "Błędy i ostrzeżenia" },
      error: { content: "Błąd Pythona" },
      outputFiles: {
        path: { content: "Plik" },
        size: { text: "Rozmiar" },
        mimeType: { content: "Typ" },
        created: { text: "Nowy" },
        downloadUrl: { content: "Pobierz" },
      },
      notes: { content: "Uwagi" },
      cpuSeconds: { text: "Sekundy CPU" },
      wallMs: { text: "Czas trwania (ms)" },
      queuePosition: { text: "Miejsce w kolejce" },
    },
    notes: {
      loaded: "Wczytano {{path}}",
      loadedAs: "Wczytano {{source}} jako {{path}}",
      inputNotFound:
        "Nie znaleziono {{source}} albo ten plik nie należy do Ciebie. Sprawdź ścieżkę przez cortex-list.",
      existsNotLoaded:
        "{{path}} istnieje, ale nie został wczytany. Podaj go w files i uruchom kod jeszcze raz.",
      moreFilesNotLoaded:
        "Nie wczytano plików, które mogą być potrzebne w kodzie: {{count}}. Limit na jedno uruchomienie to {{limit}}. Podaj potrzebne pliki w files.",
      inputNotAllowed: "Nie da się otworzyć {{source}} w Pythonie.",
      inputTooLarge:
        "Nie wczytano {{source}}: jedno uruchomienie przyjmuje najwyżej {{limit}} MB plików wejściowych. Pliki podane w files wczytują się najpierw, więc uruchom ponownie tylko z tym, czego potrzebujesz, a jeśli to nadal za dużo, podziel pracę na kilka uruchomień.",
      inputWithoutCortex:
        "Nie wczytano {{source}}: ten czat nie ma Cortexu. Podaj zamiast tego własny URL pliku.",
      saveFailed: "Nie zapisano {{path}}: {{reason}}",
      outputSkipped: "Nie zapisano {{path}} (limit: {{limit}}).",
      discarded:
        "Nie zapisano (zapis poza /documents i /memories): {{paths}}. Pliki, które chcesz zachować, zapisuj w /documents/.",
      discardedWithoutCortex:
        "Nie zapisano (zapis poza /outputs): {{paths}}. Pliki, które chcesz zachować, zapisuj w /outputs/.",
      gap: {
        process:
          "Sandbox nie uruchomi innych programów, ponowna próba nic nie da. Zrób ten krok w Pythonie.",
        mediaProcess:
          "Sandbox nie ma ffmpeg i nie uruchomi innych programów, ponowna próba nic nie da. Do dźwięku i wideo użyj narzędzi multimedialnych: {{tools}}.",
        thread:
          "Sandbox nie uruchomi wątków, ponowna próba nic nie da. Wykonaj pracę krok po kroku.",
        font: "Sandbox nie ma czcionek systemowych. W Pillow użyj ImageFont.load_default(size=24).",
        module:
          "Tego modułu nie ma w sandboxie, a pip tu nie działa. Użyj pakietu z opisu narzędzia albo wpisz własny kod prosto do skryptu.",
        pdfModule:
          "Do plików PDF sandbox ma tylko pypdf i reportlab, a pip tu nie działa. Czytaj, dziel i łącz pliki PDF przez pypdf, a nowe twórz w reportlab. Sandbox nie zamieni stron PDF na obrazy.",
        network:
          "Sandbox nie ma dostępu do sieci, ponowna próba nic nie da. Najpierw pobierz dane przez fetch-url z saveTo, a potem odczytaj tutaj zapisany plik.",
        networkWithoutCortex:
          "Sandbox nie ma dostępu do sieci, ponowna próba nic nie da. Najpierw pobierz dane przez fetch-url z saveTo, podaj otrzymany link w files i odczytaj plik z /inputs/.",
        networkAddress: "Ten adres pobierz przez fetch-url: {{address}}",
      },
    },
    widget: {
      code: "Kod",
      output: "Wynik",
      noOutput: "Brak wyniku",
      files: "Pliki",
      download: "Pobierz",
      failed: "Błąd Pythona",
      stats: "{{cpu}} s CPU, {{ms}} ms",
      queued:
        "W kolejce: miejsce {{position}}. Ruszy, gdy tylko piaskownica się zwolni.",
    },
    errors: {
      validation: {
        title: "Sprawdź dane",
        description: "Podaj kod Pythona (do 100 000 znaków)",
      },
      network: {
        title: "Brak połączenia",
        description: "Nie można połączyć się z serwerem",
      },
      unauthorized: {
        title: "Nie zalogowano",
        description:
          "Załóż darmowe konto, żeby uruchamiać kod na swoich plikach",
      },
      forbidden: {
        title: "Brak dostępu",
        description: "Tutaj nie możesz uruchamiać kodu",
      },
      notFound: {
        title: "Nie znaleziono",
        description: "Podany plik nie istnieje",
      },
      server: {
        title: "Błąd serwera",
        description: "Piaskownica zawiodła. Spróbuj ponownie.",
      },
      unknown: { title: "Błąd", description: "Coś poszło nie tak" },
      unsavedChanges: {
        title: "Niezapisane zmiany",
        description: "Najpierw zapisz albo odrzuć zmiany",
      },
      conflict: {
        title: "Konflikt",
        description: "Plik zmienił się w trakcie działania kodu",
      },
      inputsFailed: "Nie udało się wczytać Twoich plików. Spróbuj ponownie.",
      printedBeforeStop:
        "Końcówka tego, co skrypt wypisał przed zatrzymaniem:\n{{output}}",
      nothingPrinted:
        "Przed zatrzymaniem skrypt niczego nie wypisał. W długich pętlach wypisuj postęp przez print: przy następnym zatrzymaniu zobaczysz, jak daleko doszedł.",
      limitsLine:
        "Limity na jedno uruchomienie: {{cpuSeconds}} sekund CPU, {{memoryMb}} MB pamięci, łącznie {{wallSeconds}} sekund (czekanie i sleep też się liczą), bez sieci. Każde wywołanie startuje nowy interpreter: podziel dłuższą pracę na kilka wywołań, które zapisują wynik pośredni w /documents/ i wczytują poprzedni.",
      cpuLimit:
        "Zatrzymano: to uruchomienie zużyło {{used}} sekund CPU, a jedno może zużyć {{seconds}}. Python działa tu w WebAssembly, mniej więcej dwa razy wolniej niż na zwykłym komputerze. Zamiast pętli w Pythonie po bajtach lub wierszach użyj operacji na tablicach z numpy albo pandas, lub przetwarzaj mniej danych na raz. {{limits}}",
      memoryLimit:
        "Zatrzymano: to uruchomienie zajęło {{used}} MB pamięci, a jedno może zająć {{megabytes}} MB. Wczytuj tylko potrzebne kolumny albo podziel dane na części. {{limits}}",
      wallLimit:
        "Zatrzymano po {{seconds}} sekundach. Kod czekał albo działał za długo. {{limits}}",
      outputLimit:
        "Uruchomienie wygenerowało więcej danych, niż piaskownica może zwrócić. Zapisuj mniej plików albo mniejsze.",
      crashed:
        "Piaskownica Pythona nieoczekiwanie się zatrzymała. Uruchom ponownie; jeśli to się powtórzy, uprość kod.",
      cancelled: "Zatrzymano: wywołujący anulował uruchomienie.",
      unavailable:
        "Piaskownica Pythona jest teraz niedostępna na tym serwerze. Spróbuj za minutę.",
    },
    success: {
      title: "Kod wykonany",
      description: "Wynik i pliki znajdziesz poniżej",
    },
  },
};
