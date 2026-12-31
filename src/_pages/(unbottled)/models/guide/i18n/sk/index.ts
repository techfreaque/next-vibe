import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  meta: {
    category: "AI modely",
    title: "Ktorý AI model na čo? Sprievodca úlohami | {{appName}}",
    description:
      "Vyberte správny AI model pre svoju úlohu na {{appName}}: animácia fotky, úprava obrázkov, písanie bez cenzúry, roleplay, programovanie alebo tvorba audia s aktuálnymi cenami v kreditoch.",
    imageAlt: "Sprievodca AI modelmi podľa úloh na {{appName}}",
    keywords:
      "ktorý AI model použiť, animovať fotku AI, obrázok na video AI, písanie bez cenzúry AI, AI model na kód, {{appName}}",
  },
  breadcrumb: {
    models: "Modely",
    guide: "Ktorý model na čo",
  },
  hero: {
    title: "Ktorý model na čo",
    subtitle:
      "Začnite úlohou, ktorú chcete dokončiť, nie dlhým zoznamom názvov. Každé odporúčanie vychádza z nášho živého katalógu s aktuálnou cenou v kreditoch a priamym odkazom.",
  },
  tip: {
    title: "Ako porovnávať modely",
    body: "Hostovaný chat aj vlastná inštalácia napojená na vzdialeného poskytovateľa využívajú pamäť poskytovateľa. Typickú úlohu najprv vyskúšajte s lacnejším modelom. Ak modely spúšťate lokálne, zvoľte verzie, ktoré ponechajú pamäť na kontext, a pri rovnakej úlohe porovnajte kvalitu a rýchlosť odpovedí.",
  },
  roles: {
    budget: "Najlacnejší na skúšku",
    flagship: "Vyššia kvalita",
    uncensored: "Bez cenzúry",
    open: "Otvorené váhy",
    voice: "Hlas",
  },
  actions: {
    tryModel: "Použiť tento model",
    details: "Parametre a cena",
    browseAll: "Zobraziť všetkých {{count}} modelov",
    compareModels: "Porovnať modely vedľa seba",
  },
  tasks: {
    animatePhoto: {
      title: "Animovať fotku na video",
      summary:
        "Nahrajte fotku ako počiatočnú snímku, popíšte pohyb kamery alebo objektu a vytvorte krátky klip.",
      how: "Otvorte Video štúdio, pridajte fotku ako prvú snímku a vyberte obraz-na-video model nižšie, alebo priložte fotku v chate a požiadajte asistenta o animáciu.",
      cta: "Otvoriť Video štúdio",
    },
    editImage: {
      title: "Upraviť alebo zmeniť štýl obrázka",
      summary:
        "Zmeňte svetlo, oblečenie, pozadie alebo štýl existujúcej fotky pri zachovaní hlavného motívu.",
      how: "Otvorte Obrázkové štúdio v režime Úprava s modelom pre vstupný obrázok alebo priložte fotku v chate a popíšte zmenu.",
      cta: "Otvoriť editor obrázkov",
    },
    uncensoredWriting: {
      title: "Písanie bez cenzúry a citlivé témy",
      summary:
        "Príbehy, satira, politická debata a témy pre dospelých bez blokovania bežných modelov.",
      how: "Vyberte si nižšie chatovací model bez cenzúry alebo abliterovaný model (modely bez cenzúry vyžadujú jednorazové potvrdenie 18+).",
      cta: "Zobraziť skilly na písanie",
    },
    roleplay: {
      title: "Roleplay a vlastné postavy",
      summary:
        "Udržte postavu konzistentnú počas dlhých rozhovorov so stálym tónom, pamäťou a voliteľnými modelmi bez cenzúry.",
      how: "Začnite priamo s jedným z modelov nižšie alebo si vyberte hotovú postavu na stránke Skilly.",
      cta: "Preskúmať skilly postáv",
    },
    coding: {
      title: "Programovanie, ladenie a kontrola kódu",
      summary:
        "Tvorba opráv, hľadanie chýb, refaktoring modulov a vysvetlenie cudzieho kódu.",
      how: "Na rýchle úpravy použite rýchly model a na zložité ladenie viacerých súborov prepnite na silnejší model.",
      cta: "Zobraziť všetky chat modely",
    },
    everydayResearch: {
      title: "Prieskum, analýza a každodenné otázky",
      summary:
        "Zhrnutie dokumentov, porovnanie možností, návrh e-mailov a viacstupňové uvažovanie.",
      how: "Na bežné otázky stačí lacný model; keď záleží na presnosti, zvoľte uvažovací model.",
      cta: "Zobraziť všetky chat modely",
    },
    musicVoice: {
      title: "Generovať hudbu a hovorené slovo",
      summary:
        "Vytvorte originálnu hudbu, piesne alebo prirodzený hlasový komentár z textu.",
      how: "Otvorte Hudobné alebo Hlasové štúdio, skontrolujte cenu v kreditoch za klip a generujte priamo v prehliadači.",
      cta: "Otvoriť Hudobné štúdio",
    },
  },
};
