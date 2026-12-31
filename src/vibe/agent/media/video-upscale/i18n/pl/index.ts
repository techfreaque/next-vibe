import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  title: "Zwiększ rozdzielczość filmu",
  description:
    "Popraw rozdzielczość gotowego klipu. Przed rozpoczęciem sprawdź koszt.",
  source: "Film źródłowy",
  sourceHelp:
    "Wklej ścieżkę zapisanego pliku lub bezpośredni link HTTPS do filmu.",
  resolution: "Rozdzielczość docelowa",
  credits: "Kredyty",
  maxCreditsHelp:
    "Zostaw pole puste, aby bezpłatnie sprawdzić koszt. Aby rozpocząć, podaj wyświetloną liczbę kredytów.",
  result: "Film w wyższej rozdzielczości",
  failed: "Nie udało się zwiększyć rozdzielczości filmu.",
  unavailable:
    "Zwiększanie rozdzielczości filmów jest niedostępne w tej instancji.",
  sourceFailed: "Wybierz dostępny dla Ciebie film o rozmiarze do {{limit}} MB.",
  sourceTooLarge:
    "Wideo ma {{size}} MB. Zwiększanie rozdzielczości działa dla plików do {{limit}} MB.",
  invalidClip:
    "Wybierz klip w formacie MP4, MOV lub WebM o długości do {{seconds}} s.",
  quoteChanged: "Nowa cena to {{credits}} kredytów. Sprawdź koszt ponownie.",
  preview: "Sprawdź koszt",
  confirm: "Zwiększ rozdzielczość",
  running: "Przetwarzanie…",
  quoted: "Szacowany koszt: {{credits}} kredytów",
  charged: "Pobrano kredyty: {{credits}}",
  download: "Pobierz film",
  higherResolution: "Wybierz rozdzielczość wyższą niż w filmie źródłowym.",
  dimensions: "Wymiary filmu: {{width}} × {{height}}",
  resultUnavailable: "Link do gotowego filmu jest niedostępny.",
};
