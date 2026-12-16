import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  eyebrow: "Pobierz",
  title: "Instalujesz jak każdą inną aplikację.",
  intro:
    "Jedno pobranie. Resztę przeprowadzi cię okno instalatora. Bez terminala, bez hasła systemowego.",
  detected: "Twój system",
  os: {
    windows: { name: "Windows", meta: "Windows 10 i 11, 64-bit" },
    macos: { name: "macOS", meta: "Apple silicon i Intel" },
    linux: { name: "Linux", meta: "AppImage, x86-64" },
  },
  download: "Pobierz dla {{os}}",
  appleSilicon: "Apple silicon",
  intel: "Intel",
  size: "{{size}} MB",
  comingSoon: "Wkrótce",
  linuxHint:
    "Linux: zezwól na uruchamianie jako program, potem kliknij dwukrotnie.",
  steps: {
    open: {
      title: "Otwórz instalator",
      body: "Wybierz folder. To jedyna decyzja.",
    },
    install: {
      title: "Sam pobiera wszystko",
      body: "git, Bun i {{appName}}. Do twojego folderu użytkownika, z postępem na żywo na ekranie.",
    },
    start: {
      title: "Zaloguj się i działaj",
      body: "Otworzy się w przeglądarce. Załóż login administratora, podłącz AI i gotowe.",
    },
  },
  footnote: "Około 5 GB miejsca na dysku, 5 do 15 minut.",
  pending:
    "Pierwsze wersje instalatora są w drodze. Do tego czasu konfiguracja dla programistów poniżej uruchomi wszystko trzema komendami.",
  version: "Wersja {{version}}",
  allReleases: "Wszystkie wydania",
  developers: "Konfiguracja dla programistów",
};
