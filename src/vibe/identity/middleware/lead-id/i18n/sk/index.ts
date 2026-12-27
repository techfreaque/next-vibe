import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  toolsUnavailable: {
    title: "Nástroje správcu sú dočasne nedostupné",
    description: "O chvíľu znova načítajte stránku.",
    reload: "Znova načítať stránku",
  },
  pageRetry: {
    title: "Stránka sa načítava dlhšie ako zvyčajne",
    description: "Načíta sa znova sama. Nemusíte nič robiť.",
    reload: "Načítať teraz",
  },
  formNotSent: {
    title: "Formulár sa neodoslal",
    description:
      "Stránka sa ešte nestihla celá načítať. Vráťte sa v prehliadači späť k vyplneným údajom alebo stránku znova načítajte a formulár vyplňte ešte raz.",
    reload: "Znova načítať stránku",
  },
};
