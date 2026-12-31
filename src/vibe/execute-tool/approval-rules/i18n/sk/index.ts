import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  title: "Vždy sa najprv opýtať",
  description:
    "Vyberte nástroje, ktoré AI použije až po súhlase človeka. Nikto si to nemôže vypnúť pre seba.",
  how: "AI ukáže, čo chce urobiť, a čaká na povolenie alebo odmietnutie. Ak pracuje na pozadí, žiadosť čaká v jej chate a človek dostane upozornenie.",
  schedules:
    "Nástroj, ktorý niekto naplánoval bez AI, sa spustí načas a nepýta sa.",
  add: {
    title: "Pridať ďalší nástroj",
    label: "Nástroj",
    search: "Hľadať nástroje",
    placeholder: "Vyberte nástroj",
  },
  list: {
    title: "Ktoré nástroje sa najprv opýtajú?",
    hint: "Zapnutý nástroj čaká u každého na súhlas. Každá zmena platí hneď.",
    asks: "{{tool}} sa vždy najprv opýta",
    empty: "V zozname zatiaľ nie je žiadny nástroj",
    everyone: "Všetci",
    who: "Koho sa opýtať pred spustením {{tool}}",
    gone: "Tento nástroj už neexistuje",
  },
  save: {
    title: "Uložiť nástroj, ktorý sa vždy pýta",
    description:
      "Nastavte, aby sa nástroj najprv opýtal všetkých alebo vybraných rolí, alebo ho odoberte zo zoznamu.",
    tool: "Názov nástroja",
    asks: "Či sa vždy najprv opýta",
    roles: "Koho sa pýta. Prázdne znamená všetkých.",
  },
  saved: "Uložené. Platí od ďalšieho použitia nástroja.",
  refused:
    "{{tool}} sa tu spustí len so súhlasom človeka a na tomto mieste nemá kto odpovedať. Spustite ho z chatu, kde sa žiadosť zobrazí.",
  unread:
    "Zoznam nástrojov, ktoré sa vždy pýtajú, sa nepodarilo načítať, preto sa {{tool}} nespustil. Skúste to o chvíľu znova.",
  errors: {
    unknownTool: "Nástroj s názvom {{tool}} neexistuje.",
    adminsOnly: "Zmeniť to môžu iba administrátori.",
    failed: "Nepodarilo sa to. Skúste to znova.",
    invalid: "Vyberte nástroj zo zoznamu.",
  },
};
