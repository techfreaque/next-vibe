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
    otherAsks: "{{app}}. AI sa opýta pred každým spustením.",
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
  refusedUnwatched:
    "{{tool}} potrebuje súhlas človeka a tento beh nikto nesleduje, preto sa nespustil. Použite ho v chate, kde sa žiadosť zobrazí. Pre naplánovanú úlohu alebo beh na pozadí ho môže človek povoliť vopred, keď ho uvedie medzi povolenými nástrojmi. AI toto povolenie dať nemôže.",
  unread:
    "Zoznam nástrojov, ktoré sa vždy pýtajú, sa nepodarilo načítať, preto sa {{tool}} nespustil. Skúste to o chvíľu znova.",
  errors: {
    unknownTool: "Nástroj s názvom {{tool}} neexistuje.",
    adminsOnly: "Zmeniť to môžu iba administrátori.",
    failed: "Nepodarilo sa to. Skúste to znova.",
    invalid: "Vyberte nástroj zo zoznamu.",
  },
  tools: {
    messenger_send_POST: {
      name: "Poslať mail alebo správu",
      asks: "AI sa opýta skôr, než príde k príjemcovi.",
    },
    "support-ticket-admin-reply": {
      name: "Odpoveď na žiadosť o podporu",
      asks: "AI sa opýta skôr, než zákazník dostane odpoveď.",
    },
    "outreach-send-batch": {
      name: "Poslať maily viacerým kontaktom",
      asks: "AI sa opýta skôr, než maily odídu.",
    },
    "x-post": {
      name: "Zverejniť na X",
      asks: "AI sa opýta skôr, než príspevok niekto uvidí.",
    },
    "skill-publish": {
      name: "Zverejniť zručnosť",
      asks: "AI sa opýta skôr, než ju uvidia a použijú iní.",
    },
    "invoice-refund": {
      name: "Vrátiť peniaze za faktúru",
      asks: "AI sa opýta skôr, než peniaze odídu späť.",
    },
    "payment-batch-approve": {
      name: "Schváliť platby",
      asks: "AI sa opýta skôr, než schváli zoznam platieb.",
    },
    "user-delete": {
      name: "Vymazať účet",
      asks: "AI sa opýta skôr, než účet osoby zmizne.",
    },
    "cortex-delete": {
      name: "Vymazať súbory",
      asks: "AI sa opýta skôr, než niečo skončí v koši.",
    },
    "cortex-exec": {
      name: "Spúšťať príkazy na serveri",
      asks: "AI sa opýta skôr, než niečo urobí na pripojenom počítači.",
    },
  },
};
