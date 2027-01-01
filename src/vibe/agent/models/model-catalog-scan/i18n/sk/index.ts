import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  category: "Agent",
  tags: {
    models: "Modely",
  },

  get: {
    title: "Vzor katalógu Scan",
    titleShort: "Katalógový sken",
    description:
      "Najnovšie skenovanie modelového zoznamu každého poskytovateľa: nové modely proti prúdu zatiaľ neslúžime, cenový posun, odstránené ids a ohlásené vypnutie. Len na čítanie.",
    success: {
      title: "Načítaný sken",
      description: "Najnovšie model katalóg skenovanie načítané.",
    },
  },

  post: {
    title: "Spustiť model katalógu Scan",
    titleShort: "Spustiť skenovanie",
    description:
      "Získajte zoznam modelov každého poskytovateľa a živé ceny teraz, diff je proti našim definíciám, uložiť správu a poslať ju do priečinkov operácií. Nikdy neupravujte kód.",
    fields: {
      force: {
        label: "Spustiť aj pri čerstvej správe",
        description:
          "Spustí nový sken, aj keď už existuje dnešná správa. Bez tejto voľby dostaneš dnešnú správu.",
      },
      sendEmail: {
        label: "E-mailom správu",
        description: "Pošlite správu na adresu hi@ a thea@ unbottled.ai.",
      },
    },
    success: {
      title: "Sken ukončený",
      description: "Modelový katalóg uložený.",
    },
  },

  response: {
    scan: "Skenovanie",
    report: "Správa",
    history: "Predchádzajúce skeny",
    skipped: "Skipped (nedávny sken)",
    reportText: "Správa",
  },

  widget: {
    model: "Model",
    providerModel: "Poskytovateľ a ID modelu",
    details: "Podrobnosti",
    kind: "Typ",
    publishedAt: "Dátum zverejnenia",
    expiresAt: "Dátum vypnutia",
    back: "Späť",
    runNow: "Spustite skenovanie",
    running: "Prehľadáva sa…",
    empty: {
      title: "Zatiaľ žiadny sken",
      message:
        "Prvý sken beží na svojom dennom rozvrhu. Spustite jeden teraz vidieť, čo zmenilo proti prúdu.",
    },
    skipped:
      "Dnešná správa už existuje, preto sa nič nové nenačítalo. Nový sken spustíš voľbou „Spustiť aj pri čerstvej správe“.",
    scannedAt: "Skenované",
    newSince: "Nový od",
    emailedTo: "E-mail",
    notEmailed: "Neposlané",
    emailError: "E- mail zlyhal",
    metrics: {
      newModels: "Nové modely",
      uncensored: "Necenzurovaný",
      priceChanges: "Zmeny cien",
      missing: "Preč proti prúdu",
      deprecations: "Vypovedanie",
      sourceErrors: "Zlyhané zdroje",
    },
    sections: {
      newModels: "Nové modely v počiatočnej fáze",
      priceChanges: "Cenový a kontextový posun",
      missing: "Preč proti prúdu",
      deprecations: "Ohlásené vypnutie",
      sources: "Zdroje",
      history: "Predchádzajúce skeny",
    },
    legacy: "odkaz",
    suspect: "podozrivý, skontrolujte sťahováka",
    uncensored: "bez cenzorovaného",
    ok: "Ok.",
    failed: "zlyhal",
    models: "modely",
    perMillion: "na 1M",
    context: "ctx",
  },

  reportEmail: {
    subject:
      "Kontrola katalógu modelov z {{date}}: {{new}} nových, {{changes}} zmien cien{{underPriced}}, {{gone}} vyradených",
    since:
      "Nové modely u poskytovateľov od {{date}}. Kontrola nevykonala žiadne automatické zmeny.",
    underPriced: "{{count}} s príliš nízkou cenou",
    belowLive: "Cena v katalógu je nižšia než aktuálna cena",
    rises: "Zvýšenia cien do ďalšieho vydania",
    riseRates: "stará → nová cena",
    riseUnits: {
      tokens: "vstup / výstup / cache, USD za 1 mil. tokenov",
      imageTokens: "za 1 mil. obrazových tokenov",
      image: "za obrázok",
      clip: "za skladbu",
      second: "za sekundu",
      character: "za 1 000 znakov",
      request: "za požiadavku",
    },
    riseCost: "pri súčasnom používaní nás stojí asi {{cost}} denne",
    riseCostUnknown: "denné náklady nie sú známe",
    observed: "Cena v katalógu je nižšia než zistené náklady",
    observedRow:
      "Medián nákladov na odpoveď dosiahol {{ratio}}-násobok katalógovej ceny ({{samples}} odpovedí, súčet podľa katalógu {{listed}}, odhadované náklady {{observed}})",
    additional: "Ďalších {{count}} položiek je v uloženom prehľade",
    fullReport: "Úplný prehľad: {{command}}",
    input: "vstup",
    output: "výstup",
  },

  task: {
    name: "Vzor katalógu Scan",
    description:
      "Každý deň porovná zoznamy modelov a ceny poskytovateľov s naším katalógom, uloží správu a pri novinkách ju pošle e-mailom.",
  },

  errors: {
    scanFailed: "Modelový katalóg zlyhal: {{error}}",
    loadFailed: "Nepodarilo sa načítať sken z katalógu modelu: {{error}}",
    server: {
      title: "Chyba servera",
      description: "Sken sa nepodarilo dokončiť. Skontrolujte záznamy servera.",
    },
    network: {
      title: "Chyba siete",
      description: "Nepodarilo sa dovolať serveru.",
    },
    unknown: {
      title: "Neznáma chyba",
      description: "Niečo nečakané sa pokazilo.",
    },
    validation: {
      title: "Neplatný vstup",
      description: "Skontrolujte možnosti skenovania.",
    },
    unauthorized: {
      title: "Neprihlásený účet",
      description: "Prihláste sa ako admin pre zobrazenie katalógových skenov.",
    },
    forbidden: {
      title: "iba administrátori",
      description:
        "Iba redaktori môžu zobraziť alebo spustiť katalógové skeny.",
    },
    notFound: {
      title: "Nenájdené",
      description: "Nenašiel sa žiadny katalóg.",
    },
    conflict: {
      title: "Konflikt",
      description: "Skús to o chvíľu.",
    },
    unsavedChanges: {
      title: "Neuložené zmeny",
      description: "Najprv si uložte alebo zahoďte zmeny.",
    },
  },
};
