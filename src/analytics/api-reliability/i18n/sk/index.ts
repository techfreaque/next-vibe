import { translations as analyticsTranslations } from "next-vibe/unified-ui/analytics/i18n/sk";

import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  ...analyticsTranslations,
  providerOpsMail: {
    outage: "{{model}} zlyháva u poskytovateľa {{provider}}",
    outageEvidence:
      "Za {{hours}} hodiny zlyhalo {{count}} požiadaviek a na tejto trase sa nepotvrdilo dokončenie žiadnej odpovede.",
    outageConcurrency:
      "HTTP 429. Poskytovateľ dosiahol limit súbežných požiadaviek.",
    outageContext:
      "HTTP 400. Požiadavka prekročila kontextové okno poskytovateľa.",
    outageWorker: "HTTP 546. Poskytovateľ dosiahol limit pracovných procesov.",
    outageStream: "Odpoveď poskytovateľa sa skončila chybou streamovania.",
    outageHttp: "Poskytovateľ vrátil HTTP {{status}}.",
    action: "Čo urobiť",
    dailySpend: "Dnešné výdavky",
    dailyCap: "Denný limit",
    remaining: "Zostáva",
    impact: "Dôsledok",
    zone: "Časové pásmo",
    creditAmount: "{{amount}} kreditov",
    capHit: "Kľúč {{provider}} dosiahol denný limit",
    lowBalance: "Zostatok u {{provider}} nestačil na požiadavku",
    reached: "Kľúč {{provider}} využil {{percent}} denného limitu {{cap}}",
    statusCap:
      "O {{date}} požiadavka narazila na limit poskytovateľa (429, api_key_usd_limit).",
    statusPayment:
      "O {{date}} poskytovateľ odmietol rezervovať kredity pre požiadavku (402, insufficient_balance).",
    spent: "Dnešné evidované výdavky u {{provider}}: {{amount}}.",
    recorded: "Dnešné evidované využitie kvóty Gab: {{credits}}.",
    gab: "Gab /v1/credits v čase upozornenia: spolu {{total}} ({{plan}} mesačných + {{purchased}} zakúpených).",
    gabUnknown: "Gab /v1/credits v čase upozornenia nebol dostupný.",
    reported:
      "Hlásený zostatok u {{provider}}: dostupné {{available}}{{required}}.",
    required: " (požiadavka potrebovala až {{amount}})",
    unavailable: "nedostupné",
    consequence:
      "Po dosiahnutí limitu poskytovateľ vracia 429 až do 00:00 UTC. Požiadavky /v1 vracajú 503 model_overloaded a čety s dotknutými modelmi zlyhajú.",
    unexpected:
      "Pre tento kľúč nie je v PROVIDER_DAILY_CAPS stanovený denný limit. Odstráňte limit v paneli poskytovateľa.",
    raiseCap:
      "Zvýšte limit v paneli poskytovateľa a aktualizujte PROVIDER_DAILY_CAPS (teraz {{cap}} denne) v {{file}}.",
    compare:
      "Porovnajte rezerváciu požiadavky so zostatkom. Overte použiteľné kredity a prebiehajúce rezervácie.",
    retry:
      "Nové požiadavky krátko vynechajú {{provider}} a potom ho znova vyskúšajú. Modely s inou trasou ju využijú. Ostatné dotknuté požiadavky zlyhajú bez poplatku.",
    topup:
      "Zvýšte hranicu a sumu automatického dobitia nad najvyššiu rezerváciu alebo dobite účet teraz.",
    checked: "Skontrolované o {{date}}.",
    usage:
      "Dnešné evidované výdavky u {{provider}}: {{spent}} z {{cap}} ({{percent}}).",
    ledger:
      "Evidencia použije cenu poskytovateľa alebo, ak chýba, katalógovú cenu bez prirážky. Počítadlo poskytovateľa môže byť v predstihu.",
  },
  category: "API",
  tags: {
    api: "API",
    reliability: "Spoľahlivosť",
  },

  get: {
    title: "Spoľahlivosť API",
    titleShort: "Spoľahlivosť API",
    description:
      "Úspešnosť, latencia a triedy chýb požiadaviek /v1 podľa modelu a API kľúča.",
    hours: "Obdobie (hodiny)",
    since: "Od",
    empty: "V tomto období nie sú žiadne požiadavky /v1.",
    successRateHint:
      "Do úspešnosti sa nezapočítavajú chyby na strane klienta (chybná požiadavka, chýbajúci kľúč, žiadne kredity).",
    totals: {
      requests: "Požiadavky",
      ok: "Úspešné",
      successRate: "Úspešnosť",
      p50Ms: "p50 celkovo",
      p95Ms: "p95 celkovo",
      ttftP50Ms: "p50 prvý token",
      ttftP95Ms: "p95 prvý token",
      latency: "p50 / p95 celkovo",
      firstToken: "p50 / p95 prvý token",
      credits: "Účtované kredity",
    },
    sections: {
      models: "Podľa modelu",
      keys: "Podľa API kľúča",
      errors: "Chyby podľa triedy",
    },
    columns: {
      model: "Model",
      provider: "Poskytovateľ",
      key: "API kľúč",
      user: "Účet",
      requests: "Požiadavky",
      successRate: "Úspešnosť",
      p50Ms: "p50",
      p95Ms: "p95",
      ttftP50Ms: "p50 prvý token",
      ttftP95Ms: "p95 prvý token",
      retries: "Opakovania",
      topErrorClass: "Najčastejšia chyba",
      status: "Stav",
      errorClass: "Trieda",
      errorCode: "Kód",
      count: "Počet",
      credits: "Kredity",
    },
    success: {
      title: "Prehľad načítaný",
      description: "Výsledky /v1 za zvolené obdobie.",
    },
  },

  cleanup: {
    title: "Zmazať staré záznamy výsledkov /v1",
    titleShort: "Čistenie výsledkov",
    description:
      "Zmaže záznamy výsledkov požiadaviek /v1 staršie ako doba uchovávania.",
    taskName: "Čistenie výsledkov /v1",
    taskDescription:
      "Denne: zmaže záznamy výsledkov /v1 po uplynutí doby uchovávania.",
    deleted: "Zmazané záznamy",
    retentionDays: "Uchovávanie (dni)",
    success: {
      title: "Vyčistené",
      description: "Staré záznamy výsledkov boli zmazané.",
    },
  },

  capAlert: {
    title: "Upozornenie na denný limit poskytovateľa",
    titleShort: "Upozornenie na limit",
    description:
      "Pošle e-mail tímu ops, keď kľúč poskytovateľa dosiahne 80 % alebo 100 % denného limitu výdavkov. Jeden e-mail na poskytovateľa, prah a deň v UTC.",
    taskName: "Upozornenie na denný limit poskytovateľa",
    taskDescription:
      "Každých 15 minút: porovná dnešné výdavky z ledgera pre každého poskytovateľa s denným limitom jeho kľúča.",
    alertsSent: "Odoslané upozornenia",
    providersChecked: "Skontrolovaní poskytovatelia",
    success: {
      title: "Limity skontrolované",
      description: "Výdavky poskytovateľov sa porovnali s dennými limitmi.",
    },
  },

  errors: {
    validation: {
      title: "Neplatný vstup",
      description: "Skontrolujte hodnoty a skúste to znova.",
    },
    network: {
      title: "Chyba siete",
      description: "Požiadavka sa nedostala na server.",
    },
    unauthorized: {
      title: "Vyžaduje sa prihlásenie",
      description: "Pokračujte prihlásením ako admin.",
    },
    forbidden: {
      title: "Bez prístupu",
      description: "Len pre adminov.",
    },
    notFound: {
      title: "Nenájdené",
      description: "Nič sa nenašlo.",
    },
    server: {
      title: "Chyba servera",
      description: "Údaje o výsledkoch sa nepodarilo načítať ani zmeniť.",
    },
    unknown: {
      title: "Neznáma chyba",
      description: "Stalo sa niečo neočakávané.",
    },
    unsavedChanges: {
      title: "Neuložené zmeny",
      description: "Najprv zmeny uložte alebo zahoďte.",
    },
    conflict: {
      title: "Konflikt",
      description: "Údaje sa medzitým zmenili.",
    },
  },
  figures: {
    title: "Spoľahlivosť API",
    description:
      "Koľko požiadaviek API prišlo, koľko sa podarilo a ako dlho trvali.",
    requests: "Požiadavky API",
    successRate: "Úspešné požiadavky API",
    slowRequests: "95 % požiadaviek API sa dokončí do",
    firstToken: "95 % odpovedí API začne do",
    overTime: "Požiadavky API v čase",
    byModel: "Požiadavky API podľa modelu",
    succeeded: "Úspešné",
    failed: "Neúspešné",
    callerError: "Chyba volajúceho",
  },
};
