import type { translations as enTranslations } from "../en";

/** Four fields: why they come, and one day there. */
export const translations: typeof enTranslations = {
  apps: "Aplikácie, ktoré sa sem hodia",
  open: "Vyskúšajte si to",
  know: "Dobré vedieť",
  duties: "Účtovník a vaše údaje",
  enquiry:
    "Chceli by sme vidieť, čo pre nás {{name}} dokáže. Náš odbor: {{field}}.",
  /** Takes the place of a fact below where a country has its own rules. */
  country: {
    DE: {
      trade: {
        first: {
          title: "Robíte subdodávky pre iné stavebné firmy?",
          text: "Ak DPH odvádza objednávateľ (§ 13b), zvolíte to na faktúre. Program doplní text, ktorý vyžaduje zákon. Zálohy sa odpočítajú z konečnej faktúry.",
        },
        second: {
          title: "E-faktúra začína byť povinná",
          text: "Od 1. januára 2027 musia nemecké firmy s obratom nad 800 000 € za predošlý rok posielať firemným zákazníkom e-faktúry. Ostatné od roku 2028. {{name}} vytvára ZUGFeRD a XRechnung.",
        },
        missing: {
          title: "Čo ešte nevie",
          text: "Katalógy DATANORM 4 a 5 načíta, súbory GAEB nie. Ani zameranie výmer zatiaľ nerobí. Ak niečo z toho potrebujete, napíšte to do dopytu.",
        },
      },
      townHall: {
        first: {
          title: "E-faktúry od dodávateľov",
          text: "Súbory XRechnung načítate, alebo ich vezmete rovno z e-mailu. Suma sa vyplní sama.",
        },
      },
      office: {
        missing: {
          title: "Čo ešte nevie",
          text: "Nepočíta zákonné tarify nemeckých advokátov a architektov (RVG, HOAI) a nie je prepojený s advokátskou schránkou beA.",
        },
      },
    },
    AT: {
      trade: {
        second: {
          title: "Faktúry, ktoré prečíta program",
          text: "Každá faktúra v PDF nesie so sebou svoje údaje, takže program zákazníka ich načíta a nikto nič neprepisuje. V Rakúsku je e-faktúra povinná len pri práci pre spolkovú správu.",
        },
      },
    },
    SK: {
      trade: {
        second: {
          title: "E-faktúra bude povinná",
          text: "Od {{from}} si platitelia DPH na Slovensku musia posielať e-faktúry. {{name}} súbor vytvorí. Na doručenie potrebujete ešte certifikovaného doručovateľa.",
        },
      },
    },
  },
  items: {
    trade: {
      name: "Remeslá",
      /** Leads from the example on the start page to this page. */
      more: "Viac pre remeselníkov",
      pageTitle: "{{name}} pre remeselníkov",
      hook: "Lístok ostal v dodávke.",
      text: "Ponuka, objednávka, hodiny, materiál, faktúra: jedna robota na jednom mieste, od kancelárie po stavbu.",
      things: {
        first: {
          title: "Najprv ponuka",
          text: "Auto Lindava ju dostane e-mailom a rovno v ňom súhlasí. Z ponuky je objednávka a nikto ju neprepisuje.",
        },
        second: {
          title: "Potom hodiny",
          text: "Marek a Tomáš ich zapíšu v mobile, priamo v Auto Lindava. Nevyfakturované hodiny ostávajú v zozname, kým sa nedostanú na faktúru.",
        },
        third: {
          title: "A nakoniec faktúra",
          text: "Z objednávky alebo z hodín vznikne faktúra pre Auto Lindava. Keď prídu peniaze, priradíte ich tu.",
        },
      },
      know: {
        first: {
          title: "Robíte subdodávky pre iné stavebné firmy?",
          text: "Ak DPH odvádza objednávateľ (prenesenie daňovej povinnosti), zvolíte to na faktúre. Program doplní text, ktorý vyžaduje zákon. Zálohy sa odpočítajú z konečnej faktúry.",
        },
        second: {
          title: "Faktúry, ktoré prečíta program",
          text: "Každá faktúra v PDF nesie so sebou svoje údaje, takže program zákazníka ich načíta a nikto nič neprepisuje. Či musíte posielať e-faktúry, závisí od krajiny.",
        },
        missing: {
          title: "Čo ešte nevie",
          text: "Súbory z verejných súťaží nenačíta a zameranie výmer zatiaľ nerobí. Ak niečo z toho potrebujete, napíšte to do dopytu.",
        },
      },
    },
    townHall: {
      name: "Obecný úrad",
      /** Leads from the example on the start page to this page. */
      more: "Viac pre úrady",
      pageTitle: "{{name}} pre obecné úrady",
      hook: "Kto má vlastne ten kľúč?",
      text: "Uznesenia, zmluvy, kľúče: na každom úrade o tom vie presne jeden človek. A práve má dovolenku.",
      things: {
        first: {
          title: "Zastupiteľstvo schváli novú lampu",
          text: "Na ihrisku je tma. Z uznesenia je úloha s menom a termínom. Na ďalšom zasadnutí viete, či lampa už svieti.",
        },
        second: {
          title: "Zuzana Koláriková chce dovolenku",
          text: "Požiada, vy schválite, hotovo. Lampa má byť pred jej odchodom a v tom istom zozname vidno, kto ešte chýba.",
        },
        third: {
          title: "Lampa stojí a prišla faktúra",
          text: "Lampa a Kábel dostane peniaze, keď faktúru schválite. Dovtedy čaká tu, so sumou a splatnosťou.",
        },
      },
      know: {
        first: {
          title: "E-faktúry od dodávateľov",
          text: "Súbor načítate, alebo ho vezmete rovno z e-mailu. Suma sa vyplní sama.",
        },
        second: {
          title: "Kde sú vaše údaje",
          text: "Na vlastnom systéme u nás v Nemecku, alebo na vašom serveri v budove. Skôr než niečo dostaneme, uzavrieme zmluvu o spracúvaní údajov.",
        },
        missing: {
          title: "Čo ešte nevie",
          text: "Nie je prepojený s rozpočtovým a pokladničným softvérom obcí a nemá modul na verejné obstarávanie.",
        },
      },
    },
    office: {
      name: "Kancelária",
      /** Leads from the example on the start page to this page. */
      more: "Viac pre kancelárie",
      pageTitle: "{{name}} pre kancelárie",
      hook: "Je to v zmluve. Len v ktorej?",
      text: "Pre projektantov, agentúry, advokátske kancelárie a všetkých, ktorým už nestačia police na šanóny.",
      things: {
        first: {
          title: "Je to v zmluve. A tá je tu.",
          text: "Telefón, kopírka, databáza: jeden zoznam s partnerom, cenou a termínom. Žiadne šanóny a nikoho sa netreba pýtať.",
        },
        second: {
          title: "Dokedy z nej vieme odísť?",
          text: "Opýtate sa, dokedy sa dá vypovedať telefón. AI pozrie zoznam a ukáže, odkiaľ odpoveď má.",
        },
        third: {
          title: "Termín sa ozve sám",
          text: "Skôr než sa zmluva na telefón predĺži, príde vám správa. Aj keď si na to nikto nespomenie.",
        },
      },
      know: {
        first: {
          title: "Čo vidí AI",
          text: "Poskytovateľ modelu vidí vašu otázku a to, čo si AI kvôli odpovedi pozrie. Povolené modely určujete vy. Všetko ostatné funguje aj bez AI.",
        },
        second: {
          title: "Fakturácia po hodinách",
          text: "Hodinovú sadzbu nastavíte pre projekt, a ak chcete, aj pre jednotlivé hodiny. Z nevyfakturovaných hodín vznikne návrh faktúry.",
        },
        missing: {
          title: "Čo ešte nevie",
          text: "Nepočíta zákonné tarify advokátov ani architektov a nie je prepojený so súdnymi schránkami.",
        },
      },
    },
    security: {
      name: "IT bezpečnosť",
      /** Leads from the example on the start page to this page. */
      more: "Viac pre IT bezpečnosť",
      pageTitle: "{{name}} pre IT bezpečnosť",
      hook: "Správa z auditu leží v šuplíku.",
      text: "Z každého zistenia je tu úloha s menom a termínom. Nič nečaká do ďalšieho auditu.",
      things: {
        first: {
          title: "Každé zistenie má meno",
          text: "V správe z auditu stojí: staré administrátorské účty. Zablokovať ich má Emil Kalina. Termín je hneď pri tom a každý vidí, ako to pokročilo.",
        },
        second: {
          title: "O siedmej to skontroluje AI",
          text: "Každé ráno prejde, čo je otvorené. Ak účty ešte nie sú zablokované, sú v zozname.",
        },
        third: {
          title: "Potom to pripomenie Emilovi",
          text: "E-mail je napísaný a čaká na váš súhlas. Vy určíte, na čo sa AI musí najprv opýtať. Vyskúšajte si to.",
        },
      },
      know: {
        first: {
          title: "Ak chcete, priamo u vás",
          text: "Beží na vašom serveri, alebo na takom, ktorý prevádzkujeme len pre vás. Zdrojový kód je otvorený, takže váš tím si ho môže prečítať ešte pred nasadením.",
        },
        second: {
          title: "Niekto odíde z tímu",
          text: "Zrušíte mu prihlásenie a s ním sa končí aj prístup ku všetkým údajom.",
        },
        missing: {
          title: "Čo ešte nevie",
          text: "Výsledky zo skenerov zraniteľností sám nenačíta. Napíšte nám, ktorý používate, a import postavíme.",
        },
      },
    },
  },
};
