import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  title: "Zaimportowane historie",
  description:
    "Śledź indeksowanie, wyszukuj fragmenty i przeglądaj sugestie do kanonu z zaimportowanych historii.",
  uploadDescription:
    "Wybierz plik Markdown lub zwykły tekst UTF-8 do 1 MiB. Podaj nazwę z rozszerzeniem.",
  indexDescription:
    "Zindeksuj kolejną partię fragmentów. Możesz wznowić pracę z poziomu plików wiedzy projektu.",
  fields: {
    folder: "Folder projektu",
    file: "Plik historii",
    name: "Nazwa pliku z rozszerzeniem",
    page: "Strona",
    query: "Szukaj fragmentów historii",
    indexed: "Fragmenty już zindeksowane",
  },
  errors: {
    invalid:
      "W pliku nie ma czytelnego tekstu. Wybierz plik UTF-8 z tekstem, do 1 MiB.",
    invalidName:
      "Nazwa pliku musi kończyć się na .md, .markdown lub .txt. Nie może zaczynać się od kropki ani zawierać cudzysłowów, ukośników czy dwóch kropek pod rząd.",
    denied: "Potrzebujesz uprawnień do zarządzania tym projektem.",
    missing: "Projekt lub zaimportowane źródło jest niedostępne.",
    changed:
      "Podział na fragmenty się zmienił. Usuń i ponownie zaimportuj źródło, aby odbudować indeks.",
    failed: "Nie udało się zaktualizować importu historii.",
  },
  ui: {
    saved: "Import historii zaktualizowany.",
    back: "Wstecz",
    upload: "Importuj historię",
    saving: "Zapisywanie historii…",
    duplicate:
      "Te bajty są już w projekcie. Użyto ponownie zindeksowanych fragmentów.",
    progress: "Zindeksowano {{indexed}} z {{total}} fragmentów",
    estimate: "Szacowany koszt indeksowania: {{credits}} kredytów",
    open: "Zobacz źródło",
    continue: "Indeksuj kolejną partię",
    indexing: "Indeksowanie fragmentów…",
    download: "Pobierz oryginał",
    passages: "Zindeksowane fragmenty",
    suggestions: "Sugestie do kanonu",
    noSuggestions:
      "Na tej stronie nie ma nowych adnotacji do kanonu. Proponuj fakty w wierszach takich jak Character: Iona: Opiekuje się latarnią.",
    lines: "Wiersze {{first}}–{{last}}",
    current: "Obecnie: {{value}}",
    proposed: "Propozycja: {{value}}",
    empty: "Nie zaimportowano jeszcze żadnych historii.",
    search: "Szukaj",
    noMatches: "Nie znaleziono pasujących fragmentów.",
    previous: "Poprzednia",
    next: "Następna",
  },
};
