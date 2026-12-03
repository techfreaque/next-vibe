import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  trigger: "Idioma e região: {{language}}, {{region}}",
  title: "Idioma e região",
  description:
    "Escolha o idioma da interface e a região que define sua moeda e seus preços.",
  language: "Idioma",
  region: "Região",
  regionHint: "Define sua moeda e seus preços.",
  pricesIn: "Preços em {{currency}}",
  searchRegions: "Buscar países",
  noResults: "Nenhum país encontrado. Tente outro nome.",
};
