import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  title: "Odbiorcy newslettera",
  description:
    "To wspólna lista adresów platformy. Zawiera potwierdzone adresy ze zgodą na newsletter.",
  search: "Szukaj po adresie e-mail",
  loading: "Wczytujemy odbiorców…",
  total: "Liczba adresów ze zgodą: {{total}}",
  matches: "Pasujące adresy: {{matches}} z {{total}}",
  empty: "Nie ma jeszcze adresów ze zgodą na newsletter.",
  noMatches: "Brak pasujących adresów",
  failed: "Nie udało się wczytać odbiorców. Spróbuj ponownie.",
};
