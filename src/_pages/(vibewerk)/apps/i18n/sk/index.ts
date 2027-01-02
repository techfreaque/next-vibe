import type { translations as enTranslations } from "../en";

/** Each app: the question it answers, the answer in one line, three things. */
export const translations: typeof enTranslations = {
  title: "{{count}} aplikácií.\nA miesto pre vaše vlastné.",
  text: "Všetky máte od prvého dňa bez príplatku. Čo nepotrebujete, vypnete.",
  metaTitle: "Všetky aplikácie {{name}}",
  metaDescription:
    "{{count}} aplikácií na faktúry, účtovníctvo, nákup, sklad, projekty a zamestnancov. Všetky v cene, nech vás je koľkokoľvek.",
  pageTitle: "{{app}}: {{question}}",
  /** On the note or button that opens the app to use it. */
  open: "Vyskúšajte si to",
  all: "Všetky aplikácie",
  worksWith: "Spolupracuje s",
  duties: "Dobré vedieť",
  enquiry: "Zaujíma nás aplikácia {{app}}.",
  /** Takes the place of the texts below where a country has its own rules. */
  country: {
    accounting: {
      DE_HGB: {
        title: "Všetko pre účtovníka naraz",
        text: "Jedno stiahnutie vo formáte DATEV, so zápismi aj dokladmi. Vopred vidíte, čo ešte chýba.",
      },
    },
    tax: {
      DE_USTVA: {
        answer: "DPH priamo z vášho účtovníctva, hneď vedľa termínov.",
        title: "Pripravte priznanie k DPH",
        text: "Daň na výstupe, daň na vstupe a rozdiel. K tomu súbor, ktorý nahráte do nemeckého daňového portálu.",
      },
      AT_UVA: {
        answer: "DPH priamo z vášho účtovníctva, hneď vedľa termínov.",
        title: "Pripravte priznanie UVA",
        text: "Daň na výstupe, daň na vstupe a rozdiel, každá suma s číslom riadku pre FinanzOnline.",
      },
      SK_DPH: {
        answer: "DPH priamo z vášho účtovníctva, hneď vedľa termínov.",
        title: "Pripravte priznanie k DPH",
        text: "Daň na výstupe, daň na vstupe a rozdiel, riadok po riadku ako v tlačive. K tomu kontrolný výkaz ako súbor.",
      },
    },
  },
  /** The note on the page of an app that lies on no desk. */
  notes: {
    cancel: {
      text: "Zmluvu na telefón treba vypovedať.",
      done: "Výpoveď zaznamenaná. List treba ešte poslať.",
    },
    cash: {
      text: "Pekáreň Rascový Peceň zaplatila v hotovosti.",
      done: "Platba zapísaná.",
    },
    delivery: {
      text: "Kábel prišiel. Len či celý?",
      done: "Čo prišlo, je na sklade.",
    },
    expense: {
      text: "Jakub zaplatil naftu zo svojho.",
      done: "Nafta schválená.",
    },
    handover: {
      text: "Účtovníčka čaká na doklady.",
      done: "Súbor pre účtovníčku je hotový.",
    },
    logHours: {
      text: "Jakub bol 3 hodiny u pani Jabloňovej. Nikde to nie je.",
      done: "3 hodiny zapísané.",
    },
    newNumber: {
      text: "Kablík Sever má nové číslo: {{phone}}.",
      done: "Nové číslo uložené.",
    },
    nextCall: {
      text: "Volali z Farmárskeho dvora Medunica. Kým nezabudnete…",
      done: "Hovor zapísaný.",
    },
    payBill: {
      text: "Kablík Sever je zaplatený. Vie o tom len banka.",
      done: "Označené ako uhradené.",
    },
    price: {
      text: "Biela zásuvka zdražuje.",
      done: "Nová cena je nastavená.",
    },
    vatReturn: {
      text: "Daňový úrad čaká na priznanie k DPH.",
      done: "Súbor pre ELSTER je hotový.",
    },
  },
  items: {
    businessDocuments: {
      question: "Kto vám ešte dlhuje?",
      answer:
        "Vystavujte faktúry, sledujte, kto nezaplatil, a slušne pripomeňte.",
      things: {
        first: {
          title: "Vidíte, čo nie je uhradené",
          text: "Každá faktúra so sumou, splatnosťou a tým, čo ešte chýba. Meškajúce hneď udrú do očí.",
        },
        second: {
          title: "Priateľská upomienka",
          text: "AI ju napíše. Vy ju prečítate a poviete áno.",
        },
        third: {
          title: "Viete, čo už prišlo",
          text: "Keď prídu peniaze, priradíte ich k faktúre. Čiastočná platba? Zvyšok ostáva otvorený.",
        },
      },
    },
    bills: {
      question: "Čo musíte tento týždeň zaplatiť?",
      answer: "Všetky faktúry od dodávateľov, od doručenia po úhradu.",
      things: {
        first: {
          title: "Žiadna faktúra neutečie",
          text: "Každý dodávateľ, každá suma, každý termín. Čo je najbližšie splatné, máte pred očami.",
        },
        second: {
          title: "Rovno z objednávky",
          text: "Z objednávky urobíte prijatú faktúru bez prepisovania. Ak niečo nesedí, uvidíte to.",
        },
        third: {
          title: "Priraďte platby",
          text: "Každá platba patrí k nejakej faktúre. Tu vidíte, ku ktorej.",
        },
      },
    },
    bank: {
      question: "Za čo bola tá platba?",
      answer:
        "Pohyby na účte na jednej strane, faktúry na druhej. Tu sa stretnú.",
      things: {
        first: {
          title: "Načítajte výpis",
          text: "Nahráte súbor z banky a prejdete ho riadok po riadku. Čo nemá doklad, to vidno.",
        },
        second: {
          title: "Priraďte prijaté platby",
          text: "Zákazník zaplatil len časť? Na jeho faktúre vidno, koľko ešte chýba.",
        },
        third: {
          title: "Vysvetlite výdavky",
          text: "Faktúra z veľkoobchodu a platba za ňu. Tu vidíte oboje.",
        },
      },
    },
    accounting: {
      question: "Čo vám na konci zostane?",
      answer: "Výnosy, náklady a zisk z vašich účtovných zápisov.",
      things: {
        first: {
          title: "Zisky a straty",
          text: "Za ľubovoľné obdobie. Nákladové strediská ukážu, kam idú peniaze.",
        },
        second: {
          title: "Priraďte pohyby na účte",
          text: "Prejdete účet a poviete, čo k čomu patrí. Z toho je účtovníctvo.",
        },
        third: {
          title: "Všetko pre účtovníka",
          text: "Zápisy odídu ako súbor CSV. Každý doklad je pri svojej faktúre, takže sa naň nikto nemusí pýtať.",
        },
      },
    },
    tax: {
      question: "Čo chce daňový úrad tentoraz?",
      answer: "DPH priamo z vášho účtovníctva, spočítaná podľa sadzieb.",
      things: {
        first: {
          title: "Spočítajte DPH",
          text: "Daň na výstupe, daň na vstupe a rozdiel. Čísla prepíšete do priznania.",
        },
        second: {
          title: "DPH z vašich faktúr",
          text: "Čo účtujete zákazníkom, je už započítané.",
        },
        third: {
          title: "DPH z prijatých faktúr",
          text: "Aj to, čo vám účtujú dodávatelia.",
        },
      },
    },
    expenses: {
      question: "Kto platil naftu?",
      answer: "Výdavky, pracovné cesty a kniha jázd na jednom mieste.",
      things: {
        first: {
          title: "Peniaze späť",
          text: "Nafta, vrtáky, parkovné: odovzdáte bloček, schvália vám ho a dostanete peniaze.",
        },
        second: {
          title: "Dohľadajte platby kartou",
          text: "Čerpačka je na výpise, ale kde je bloček? Tu vidíte, čo chýba.",
        },
        third: {
          title: "Čo koľko stojí",
          text: "Autá, materiál, mzdy: v účtovníctve sú oddelene.",
        },
      },
    },
    sales: {
      question: "Kto sa ešte neozval k ponuke?",
      answer: "Ponuka, objednávka, dodanie, faktúra: jedno vedie k druhému.",
      things: {
        first: {
          title: "Sledujte ponuky",
          text: "Vidíte, kto súhlasil a ktorej ponuke končí platnosť. Zákazník ju môže prijať rovno z e-mailu.",
        },
        second: {
          title: "Fakturujte, čo ste dodali",
          text: "Z objednávky je faktúra. Zálohy sa odpočítajú z konečnej.",
        },
        third: {
          title: "Pozrite sklad, kým sľúbite",
          text: "Vidíte, čo je voľné a čo je už odložené pre iné objednávky.",
        },
      },
    },
    crm: {
      question: "Komu dnes zavolať?",
      answer: "Každý dopyt so stavom, hodnotou a ďalším termínom.",
      things: {
        first: {
          title: "Žiadny dopyt sa nestratí",
          text: "Od prvého telefonátu po objednávku. Vidíte aj, koľko roboty sa črtá.",
        },
        second: {
          title: "Zákazníka už poznáte",
          text: "Adresa a platobné podmienky sú pri kontakte, do ponuky ich nepíšete znova.",
        },
        third: {
          title: "Zapíšte ďalší krok",
          text: "Kto sa ozve a dokedy? Z toho je úloha s menom a termínom.",
        },
      },
    },
    contacts: {
      question: "Ako sa volal ten z veľkoobchodu?",
      answer: "Zákazníci a dodávatelia. Zapísaní raz, po ruke všade.",
      things: {
        first: {
          title: "Zapíšte raz",
          text: "Adresa, IČO, DIČ a číslo účtu na jednom mieste. Zákazníci a dodávatelia majú vlastné zoznamy.",
        },
        second: {
          title: "Vyberte v objednávke",
          text: "Ponuky aj objednávky berú ten istý kontakt, nič nepíšete dvakrát.",
        },
        third: {
          title: "Je aj na faktúre",
          text: "Názov a adresa sa tam doplnia.",
        },
      },
    },
    messenger: {
      question: "Čo je dnes nové?",
      answer: "Správy zo všetkých aplikácií v jednom zozname.",
      things: {
        first: {
          title: "Dozviete sa včas",
          text: "Keď sa má zmluva predĺžiť, prečítate si to tu skôr, než uplynie lehota.",
        },
        second: {
          title: "Rovno k zmluve",
          text: "Jedným ťuknutím ste tam, o čo ide.",
        },
        third: {
          title: "Schvaľujte platby",
          text: "Keď platobný príkaz čaká na váš súhlas, dostanete správu.",
        },
      },
    },
    purchasing: {
      question: "Je už materiál objednaný?",
      answer:
        "Opýtajte sa na cenu, objednajte, prevezmite, skontrolujte faktúru.",
      things: {
        first: {
          title: "Majte objednávky pod dohľadom",
          text: "Každá objednávka s dodávateľom, sumou a termínom dodania.",
        },
        second: {
          title: "Objednajte skôr, než dôjde",
          text: "Keď zásoba klesne pod minimum, ukáže sa tu s množstvom, dodávateľom a cenou.",
        },
        third: {
          title: "Z objednávky faktúra",
          text: "Z objednávky je prijatá faktúra od dodávateľa. Nikto nič neprepisuje.",
        },
      },
    },
    contracts: {
      question: "Dokedy sa dá vypovedať?",
      answer: "Každá zmluva s dobou trvania, lehotou a mesačnou cenou.",
      things: {
        first: {
          title: "Lehoty na očiach",
          text: "Posledný deň na výpoveď je priamo pri zmluve. Aj to, koľko vás mesačne stojí.",
        },
        second: {
          title: "Nechajte si pripomenúť",
          text: "Správa príde skôr, než lehota uplynie.",
        },
        third: {
          title: "Fakturujte servis",
          text: "Čo je každý mesiac rovnaké, napíšete raz. Potom odchádza ako opakovaná faktúra.",
        },
      },
    },
    inventory: {
      question: "Máme ešte dosť kábla?",
      answer: "Čo je, čo je odložené a čo je na ceste.",
      things: {
        first: {
          title: "Viete, čo máte",
          text: "V sklade aj v dodávke. Čo je odložené pre zákazku, sa už neráta ako voľné.",
        },
        second: {
          title: "Doobjednajte včas",
          text: "Keď niečo dochádza, ukáže sa tu s množstvom, dodávateľom a cenou. Ostáva len objednať.",
        },
        third: {
          title: "Viete, čo je na ceste",
          text: "V objednávke je termín dodania. Keď tovar príde, naskladníte ho.",
        },
      },
    },
    products: {
      question: "Koľko to vlastne stojí?",
      answer: "Tovar, služby a ceny, pre všetkých rovnaké.",
      things: {
        first: {
          title: "Ceny nastavíte raz",
          text: "Hodinová sadzba je hneď vedľa zásuvky. Stáli zákazníci môžu mať vlastný cenník.",
        },
        second: {
          title: "Vložte do objednávky",
          text: "Vyberiete položku, zadáte množstvo. Cena sa doplní sama.",
        },
        third: {
          title: "Hneď vidíte aj zásobu",
          text: "Pri tovare vidíte aj, koľko ho leží na sklade.",
        },
      },
    },
    projects: {
      question: "Kto čo robí a dokedy?",
      answer: "Úlohy s menom, termínom a odpracovanými hodinami.",
      things: {
        first: {
          title: "Rozdeľte prácu",
          text: "Každá úloha má meno a termín. Plánované a odpracované hodiny stoja vedľa seba.",
        },
        second: {
          title: "Zapisujte hodiny",
          text: "Ľudia si ich zapisujú sami, pokojne v mobile. V kancelárii nikto neprepisuje lístky.",
        },
        third: {
          title: "Vyfakturujte hodiny",
          text: "Z nevyfakturovaných hodín vznikne návrh faktúry. Skontrolujete ho a odíde.",
        },
      },
    },
    documents: {
      question: "Kde je dodací list?",
      answer: "Tam, kde patrí: pri objednávke alebo pri faktúre.",
      things: {
        first: {
          title: "Nájdite súbor",
          text: "Napíšete názov a je tu, aj so záznamom, ku ktorému patrí.",
        },
        second: {
          title: "Doklady pri faktúre",
          text: "Dodací list je pripnutý k svojej faktúre.",
        },
        third: {
          title: "Podpísané odložte na miesto",
          text: "Podpísané potvrdenie objednávky je pri objednávke, nie na nástenke.",
        },
      },
    },
    hr: {
      question: "Kto bude v pondelok v práci?",
      answer: "Dovolenky, škola, nové žiadosti: vidíte, kto bude chýbať.",
      things: {
        first: {
          title: "Schvaľujte dovolenky",
          text: "Niekto požiada, vy schválite. Skôr než rozplánujete deň, vidíte, kto chýba.",
        },
        second: {
          title: "Ľudia v jednom zozname",
          text: "Pozícia, oddelenie a dátum nástupu. Kto sa smie prihlásiť, určujete vy.",
        },
        third: {
          title: "Vidíte aj mzdy",
          text: "Načítate mzdy od mzdovej účtovníčky. Hrubá, čistá a čo ešte treba zaplatiť, mesiac po mesiaci.",
        },
      },
    },
    payroll: {
      question: "Koľko vás mesačne stojí tím?",
      answer: "Mzdy od mzdovej účtovníčky a to, čo ešte treba vyplatiť.",
      things: {
        first: {
          title: "Načítajte mzdy",
          text: "Súbor od mzdovej účtovníčky nahráte namiesto prepisovania. Výpočet miezd ostáva na nej.",
        },
        second: {
          title: "Mzdy vedľa ostatných nákladov",
          text: "Vo výkaze ziskov a strát sú hneď pod materiálom.",
        },
        third: {
          title: "Viete, kto je v tíme",
          text: "Kto nastupuje a kto odchádza, vidno v zozname zamestnancov.",
        },
      },
    },
    aiChat: {
      question: "Kde to len bolo?",
      answer:
        "Opýtajte sa. AI sa pozrie do aplikácií, odpovie a urobí, čo jej schválite.",
      things: {
        first: {
          title: "Jednoducho sa opýtajte",
          text: "Píšete, ako hovoríte. AI si to dohľadá a ukáže, odkiaľ odpoveď má.",
        },
        second: {
          title: "Posledné slovo máte vy",
          text: "Vy určíte, kedy sa AI musí najprv opýtať. Tu čaká na vaše áno. Vyskúšajte si to.",
        },
        third: {
          title: "Každé ráno to, čo horí",
          text: "Čo sa opakuje, beží podľa plánu, aj keď si na to nikto nespomenie.",
        },
      },
    },
  },
};
