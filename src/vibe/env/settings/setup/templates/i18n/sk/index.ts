import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  step: {
    title: "Čo chcete prevádzkovať?",
    body: "Vyberte, čo sa hodí najviac, pokojne aj viac možností. V ďalšom kroku môžete všetko zmeniť.",
    search:
      "Povedzte to vlastnými slovami, napríklad: pekáreň s dvoma predajňami",
    noMatch: "Nič sa nehodí. Tu je všetko:",
    firstDayLabel: "V prvý deň:",
    picked: "Zapne: {{names}}",
    pickedNothing: "Nezapne nič. Vyberiete si v ďalšom kroku.",
    needs: "{{name}} sa pridá, lebo to potrebuje {{by}}.",
    continueLabel: "Pokračovať",
    self: "Moduly si vyberiem",
  },
  privateAi: {
    name: "Vlastná AI",
    sentence: "Váš tím má vlastný AI chat, na vašom serveri.",
    firstDay: "Pýtajte sa na vlastné súbory.",
    words: "chat, chatgpt, asistent, tím, súbory, súkromná, ai",
  },
  freelancer: {
    name: "Živnostník",
    sentence: "Pracujete pre zákazníkov a papiere si vybavujete sami.",
    firstDay: "Vystavte prvú faktúru.",
    words:
      "živnostník, freelancer, faktúra, faktúry, zákazníci, grafik, fotograf, textár, kouč, prekladateľ",
  },
  shop: {
    name: "Obchod alebo kaviareň",
    sentence: "Predávate cez pult.",
    firstDay: "Pridajte produkt, otvorte pokladňu, predajte ho.",
    words:
      "obchod, pekáreň, kaviareň, reštaurácia, bar, stánok, pokladňa, pult, sklad, kaderníctvo",
  },
  wholeCompany: {
    name: "Celá firma",
    sentence:
      "Predaj, nákup, sklad, projekty, ľudia a účtovníctvo na jednom mieste.",
    firstDay: "Vystavte faktúru a nájdite ju v účtovníctve.",
    words:
      "firma, podnik, spoločnosť, erp, všetko, účtovníctvo, zamestnanci, sklad",
  },
  developer: {
    name: "Vývojár",
    sentence: "Staviate vlastnú aplikáciu. Zapnutá je len AI.",
    firstDay:
      "Nechajte si postaviť nástroj: bude z neho stránka, príkaz aj API.",
    words: "vývojár, kód, programovanie, aplikácia, api, softvér, framework",
  },
  empty: {
    name: "Prázdna",
    sentence: "Viete, čo chcete. Všetko je vypnuté.",
    firstDay: "Zapnite prvý modul.",
    words: "prázdna, nič, vlastné, minimum, nula",
  },
};
