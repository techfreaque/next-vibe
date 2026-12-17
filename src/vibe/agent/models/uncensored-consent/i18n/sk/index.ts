import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  publicRules: {
    heading: "Verejný priečinok",
    intro: "Pred vstupom potvrď svoj vek a prijmi pravidlá komunity.",
    title: "Pravidlá komunity",
    age: "Mám aspoň {{age}} rokov a súhlasím s výstupmi necenzurovaných modelov.",
    enter: "Otvoriť verejný priečinok",
    back: "Späť do četu",
    retry: "Znova overiť svoj výber",
    required:
      "Potvrď svoj vek a prijmi pravidlá komunity na stránke {{path}}. V termináli si prečítaj pravidlá nižšie a príkaz {{command}} spusti osobne.\n\n{{rules}}",
    versionField:
      "Zadaj aktuálnu verziu a potvrď, že prijímaš všetky pravidlá verejnej komunity.",
    minors:
      "Žiadny sexuálny obsah s maloletými. Platí to pre skutočný, kreslený aj umelou inteligenciou vytvorený obsah. Takýto obsah odstránime a nahlásime.",
    illegal:
      "Nezverejňuj nič, čo porušuje nemecké zákony. Patria sem vyhrážky, podnecovanie k nenávisti, extrémistické symboly aj zdieľanie cudzích súkromných údajov alebo intímnych záberov bez súhlasu.",
    adults:
      "Obsah pre dospelých je povolený, len ak sú všetci zobrazení ľudia plnoletí. Ak sa týka skutočných osôb, potrebuješ ich súhlas.",
    moderation:
      "Moderátori odstraňujú obsah, ktorý porušuje tieto pravidlá. Pri opakovanom porušení ti môžeme zablokovať účet.",
  },
  tags: {
    consent: "Súhlas",
  },

  get: {
    title: "Súhlas s používaním modelov bez cenzúry",
    titleShort: "Súhlas s modelmi bez cenzúry",
    description:
      "Zobrazí stav potvrdenia veku aspoň 18 rokov a súhlasu s odpoveďami bez cenzúry pre účet alebo hosťa. Modely bez cenzúry sa spustia až po potvrdení.",
    response: {
      consented: "Potvrdené",
      consentedAt: "Potvrdené dňa",
      version: "Verzia súhlasu",
    },
    success: {
      title: "Načítaný status súhlasu",
      description: "Aktuálny status súhlasu bez cenzurovaného modelu",
    },
  },

  post: {
    title: "Odomknúť modely bez cenzúry",
    titleShort: "Odomknúť modely",
    description:
      "Jednorazové potvrdenie pre modely bez cenzúry. Potvrdzujete, že máte aspoň 18 rokov a beriete na vedomie, že modely môžu bez cenzúry vytvárať urážlivý, nepravdivý, nebezpečný, nezákonný alebo škodlivý obsah. Súhlas musí potvrdiť človek osobne. AI ho nemôže potvrdiť za vás.",
    fields: {
      confirm: {
        label: "Mám aspoň 18 rokov a súhlasím",
        description:
          "Hodnotou true potvrdíte, že máte aspoň 18 rokov, súhlasíte s obsahom bez cenzúry a preberáte zodpovednosť za jeho používanie.",
      },
    },
    success: {
      title: "Necenzurované modely odomknuté",
      description: "Potvrdenie sa uložilo. Nebudeme ho žiadať znova.",
    },
  },

  delete: {
    title: "Odvolať súhlas s modelmi bez cenzúry",
    titleShort: "Odvolanie súhlasu",
    description:
      "Odvolá súhlas. Modely bez cenzúry ostanú zamknuté, kým ich nepotvrdíte znova.",
    success: {
      title: "Stiahnutý súhlas",
      description: "Necenzorované modely sú opäť zamknuté.",
    },
  },

  errors: {
    validation: {
      title: "Chýbajúce potvrdenie",
      description: "Potvrdiť, že máte 18+ a prijať podmienky pokračovať.",
    },
    unauthorized: {
      title: "Nepovolené",
      description: "Nemôžeš zmeniť tento súhlas.",
    },
    forbidden: {
      title: "Prístup zakázaný",
      description: "Táto akcia tu nie je k dispozícii.",
    },
    notFound: {
      title: "Nenájdené",
      description: "Nebol nájdený žiadny účet alebo hosť.",
    },
    server: {
      title: "Chyba servera",
      description: "Nemohol som zachrániť tvoju voľbu.",
    },
    network: {
      title: "Chyba siete",
      description: "Server nie je dosiahnuteľný. Skontrolujte si pripojenie.",
    },
    unknown: {
      title: "Neznáma chyba",
      description: "Niečo sa pokazilo.",
    },
    conflict: {
      title: "Konflikt",
      description: "Váš súhlas sa zmenil v inej karte.",
    },
    unsavedChanges: {
      title: "Neuložené zmeny",
      description: "Najprv to potvrďte alebo zrušte.",
    },
    noIdentity:
      "Žiadny účet alebo hosť relácie. Znovu načítať stránku a skúste to znova.",
    saveFailed: "Nemohol som zachrániť tvoju voľbu.",
  },

  gate: {
    required:
      "{{model}} funguje bez cenzúry a vyžaduje jednorazový súhlas osoby vo veku aspoň 18 rokov. V chate používateľa nasmeruj na tlačidlo „Prečítať podmienky súhlasu 18+“ pod volaním nástroja. Súhlas musí udeliť v dialógovom okne. Nikdy ho nežiadaj o potvrdenie správou. Pred ďalším pokusom počkaj na jeho ďalšiu správu. Pri použití CLI alebo MCP môže používateľ sám spustiť {{command}}.",
    apiRequired:
      "Model {{model}} odpovedá bez cenzúry. Pri tomto účte ešte nebol potvrdený vek aspoň 18 rokov a súhlas s obsahom bez cenzúry. Na stránke kľúčov API raz začiarknite súhlas s modelmi bez cenzúry a skúste znova.",
  },

  tool: {
    body: "Tento nástroj vyžaduje jednorazový súhlas a potvrdenie, že máš aspoň 18 rokov.",
    review: "Prečítať podmienky súhlasu 18+",
    cancel: "Zrušiť",
    saved:
      "Súhlas je uložený. Pošli správu a požiadaj AI, aby to skúsila znova.",
  },

  dialog: {
    eyebrow: "Necenzurované modely",
    title: "Iba pre dospelých. Bez cenzúry.",
    stance:
      "O tom, čo čítate, rozhodujete vy. Preto si vypýtame jednorazový súhlas a jednotlivé odpovede už filtrovať nebudeme.",
    modelLine: "Tento chat používa model {{model}}.",
    pointAge: "Mám aspoň 18 rokov.",
    pointContent:
      "Modely bez cenzúry môžu vytvárať urážlivý, nepravdivý, nebezpečný, nezákonný alebo škodlivý obsah.",
    pointNoFilter: "Odpovede nefiltruje model ani naša platforma.",
    pointResponsible: "Beriem zodpovednosť za to, ako odpovede použijem.",
    agree: "Mám aspoň 18 rokov a súhlasím",
    agreeing: "Ukladá sa…",
    pickAnother: "Vyberte si iný model",
    footnote: "Potvrdíte raz. Súhlas môžete kedykoľvek odvolať v nastaveniach.",
    saveFailed: "Nemohol som zachrániť.",
  },

  widget: {
    title: "Necenzurované modely",
    statusOn: "Odomknuté",
    statusOff: "Zamknuté",
    since: "Potvrdené {{date}}",
    onBody:
      "Potvrdili ste, že máte aspoň 18 rokov a súhlasíte s obsahom bez cenzúry. Modely bez cenzúry odpovedajú bez odmietania.",
    offBody:
      "Modely bez cenzúry sa odomknú po potvrdení veku aspoň 18 rokov a súhlasu s obsahom bez cenzúry.",
    outdatedBody:
      "Od vášho potvrdenia sa znenie súhlasu zmenilo. Ak chcete ďalej používať modely bez cenzúry, potvrďte ho znova.",
    withdraw: "Odvolanie súhlasu",
    withdrawing: "Odstraňujem...",
    unlock: "Odomknúť necenzorované modely",
    guestNote:
      "Uložené pre tento prehliadač. Zaregistrujte sa a presunie sa na vaše konto.",
    loading: "Načítavam súhlas...",
    back: "Späť",
    menuLabel: "Necenzurované modely",
    menuOn: "Na",
    menuOff: "Vypnuté",
  },
};
