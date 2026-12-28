import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  title: "Investuj do {{appName}}",
  meta: {
    title: "Investuj do {{appName}}: AI bez cenzúry",
    description:
      "V {{appName}} rozhoduje používateľ, na čo smie AI odpovedať. Kto platí, na čom zarábame a čo sa môže pokaziť. Investície od {{ticket}}.",
    category: "Investície",
    imageAlt: "Investuj do {{appName}}",
    keywords:
      "investícia do {{appName}}, AI startup, AI bez cenzúry, anjelský investor, open source AI",
  },
  hero: {
    eyebrow: "Investuj do {{appName}}",
    title: "Investuj do AI, ktorá odpovedá.",
    subtitle:
      "{{appName}} je AI čet s mnohými modelmi v jednom účte. Na čet ich je dnes {{catalogChatCount}}, od prísnych až po modely bez cenzúry. K tomu modely na obrázky, video a hudbu. Kto odpovie, si vyberá používateľ. My mu do toho nehovoríme.",
    cta: "Napíš nám",
    ticket: "Investície od {{ticket}}",
  },
  choice: {
    title: "Jedna otázka. Kto má odpovedať?",
    tiers: {
      mainstream: "Filtre výrobcov ostávajú zapnuté.",
      open: "Výrobcovia ich sprístupnili všetkým.",
      uncensored: "Nevykrúcajú sa. Používateľ raz potvrdí, že je plnoletý.",
    },
    link: "Pozrieť všetky modely",
  },
  who: {
    title: "Kto to používa a kto platí?",
    intro:
      "Ľudia, ktorých iné AI odbili. Vyskúšať sa dá zadarmo. Komu nestačí {{freeCredits}} kreditov zadarmo mesačne, ten si kúpi program.",
    items: {
      blunt: {
        title: "Ľudia, ktorí sa pýtajú priamo",
        body: "Na zdravie, právo, politiku či sex. Chcú odpoveď, nie kázanie.",
      },
      writers: {
        title: "Autori",
        body: "Zloduch musí byť zloduch. AI, ktorá uprostred scény cúvne, im nepomôže.",
      },
      builders: {
        title: "Vývojári a firmy",
        body: "Napájajú naše modely na vlastný softvér alebo prevádzkujú celú platformu na svojom serveri.",
      },
    },
  },
  why: {
    title: "Prečo teraz a prečo my?",
    items: {
      models: {
        title: "Dobré modely sú dostupné každému",
        body: "Silný AI model si dnes môže stiahnuť ktokoľvek, niekedy už bez zabudovaného odmietania. Nikto nemusí prosiť veľké laboratórium o povolenie.",
      },
      live: {
        title: "Produkt už beží",
        body: "{{appName}} funguje od roku {{foundedYear}}. Vyskúšaj ho a pozri si kód skôr, než nám napíšeš.",
      },
      team: {
        title: "Jeden zakladateľ, veľa AI agentov",
        body: "Naši agenti píšu kód, odpovedajú na podporu a opravujú chyby. O peniazoch, práve a dizajne rozhoduje zakladateľ. Preto toho postavíme veľa a platov vyplácame málo.",
      },
    },
    teamLink: "Ako pracujeme s agentmi",
  },
  moat: {
    title: "Prečo to nerobia veľkí hráči?",
    items: {
      rules: {
        title: "Musia vyhovieť všetkým",
        body: "Tú istú AI používajú školy, banky aj úrady. Pravidlá sa preto píšu pre najopatrnejšieho zákazníka.",
      },
      labs: {
        title: "Predávajú vlastné modely",
        body: "U nás stoja vedľa seba modely rôznych laboratórií, dnes ich je {{catalogLabCount}}. Žiadne neposiela zákazníkov rado ku konkurencii.",
      },
      open: {
        title: "Svoj kód neukážu",
        body: "Náš je otvorený. Každý si môže overiť, čo sa deje s otázkou, alebo platformu prevádzkovať bez nás.",
      },
    },
  },
  income: {
    title: "Na čom zarábame?",
    intro:
      "Každá odpoveď stojí kredity. Jeden kredit má hodnotu {{creditValue}}. Kupujú sa v mesačnom programe.",
    items: {
      free: {
        title: "Zadarmo",
        body: "Kredity na mesiac: {{guestCredits}} bez účtu, {{freeCredits}} s účtom, {{maxCredits}} s naším newsletterom. Bez karty.",
      },
      plans: {
        title: "Programy",
        body: "{{planList}} mesačne. Čím väčší program, tým viac kreditov.",
      },
      packs: {
        title: "Dokúpenie",
        body: "{{packCredits}} kreditov navyše za {{packPrice}} pre tých, čo už program majú.",
      },
      margin: {
        title: "Čo zostane nám",
        body: "Cena odpovede pokryje model, platobné poplatky, servery aj kredity zadarmo. A niečo zostane aj nám.",
      },
      referrals: {
        title: "O čo sa delíme",
        body: "Až {{totalPct}} z platby dostanú ľudia, ktorí zákazníka priviedli.",
      },
    },
  },
  money: {
    title: "Čo sa stane s tvojimi peniazmi?",
    items: {
      reach: {
        title: "Nájde nás viac ľudí",
        body: "Cez vyhľadávače, tvorcov a komunity, v každom jazyku, ktorý ponúkame.",
      },
      product: {
        title: "Viac z nich zostane",
        body: "Vďaka AI zručnostiam, ktoré si používatelia zdieľajú, verejným četom a nástrojom, ktoré im šetria prácu.",
      },
      terms: {
        title: "Najprv zmluva, potom peniaze",
        body: "Koľko vložíš, čo za to dostaneš a na čo to použijeme: dohodneme sa písomne skôr, než sa pohne akákoľvek suma.",
      },
    },
  },
  risks: {
    title: "Čo sa môže pokaziť?",
    intro: "Dosť vecí. Prečítaj si to, kým nám napíšeš.",
    items: {
      loss: {
        title: "Môžeš prísť o všetko",
        body: "Sme mladá firma. Investuj len peniaze, bez ktorých sa zaobídeš.",
      },
      founder: {
        title: "Veľa závisí od jedného človeka",
        body: "Ak zakladateľ vypadne, naši agenti jeho úlohu neprevezmú.",
      },
      providers: {
        title: "Nakupujeme od iných",
        body: "Dodávatelia modelov môžu zdvihnúť ceny alebo model stiahnuť. Máme ich viac, ale aj tak by sme to pocítili.",
      },
      law: {
        title: "Zákony sa menia",
        body: "Čoraz viac štátov píše vlastné pravidlá pre AI. Na tú bez cenzúry sa budú pozerať prísnejšie.",
      },
      rivals: {
        title: "Dokážu to aj iní",
        body: "Náš kód je otvorený a malí konkurenti sú rýchli. Musíme zostať lepší.",
      },
    },
  },
  start: {
    title: "Ako začať?",
    steps: {
      write: {
        title: "Napíšeš nám",
        body: "Kto si, o akej sume približne uvažuješ a čo chceš vedieť.",
      },
      talk: {
        title: "Porozprávame sa",
        body: "Ty sa pýtaš. My ti ukážeme aj čísla, ktoré na tejto stránke nie sú.",
      },
      decide: {
        title: "Rozhodneš sa",
        body: "Neponáhľaj sa a poraď sa s niekým nezávislým. Kým nepodpíšu obe strany, nič nie je dohodnuté.",
      },
    },
    notice:
      "Táto stránka je pozvánka na rozhovor. Nie je to ponuka na predaj podielov ani iných cenných papierov a nesľubujeme žiadny výnos.",
  },
};
