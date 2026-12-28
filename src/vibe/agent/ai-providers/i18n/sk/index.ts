import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tags: { providers: "Poskytovatelia AI" },
  list: {
    title: "Poskytovatelia AI",
    description:
      "Všetci poskytovatelia AI na jednom mieste: prihlásenia, limity, API kľúče a zostatky. Hore je to, čo treba riešiť.",
    refresh: "Skontrolovať znova",
    refreshDescription:
      "Opýtať sa všetkých poskytovateľov znova namiesto údajov z poslednej minúty.",
    subscriptions: "Predplatné",
    quotas: "Limity",
    keys: "API kľúče",
    writable: "Kľúče sa dajú uložiť tu",
    attention: "Treba riešiť",
    rules: "Pravidlá používania",
    back: "Späť",
    notInstalled: "Na tomto serveri nie je nainštalované",
    signedOut: "Odhlásené",
    signedIn: "Prihlásené",
    signIn: "Prihlásiť sa",
    signInAgain: "Prihlásiť sa znova",
    addAccount: "Pridať účet",
    addKey: "Pridať kľúč",
    replaceKey: "Vymeniť kľúč",
    openAccount: "Otvoriť účet",
    readOnly: "Tento server číta kľúče zo svojho prostredia. Zmeňte ich tam.",
    balance: "Zostatok {{amount}}",
    credits: "Kredity: {{amount}}",
    lowBelow: "Nízky pod {{amount}}",
    pausedUntil: "Pozastavené do {{time}}",
    asOf: "Stav k {{time}}",
    states: {
      rejected: "Kľúč odmietnutý",
      empty: "Zostatok vyčerpaný",
      paused: "Poskytovateľ odmieta",
      low: "Nízky zostatok",
      unreachable: "Neodpovedá",
      restart: "Uložený, aktívny po reštarte",
      working: "Funguje",
      saved: "Uložený, bez bezplatnej kontroly",
      missing: "Bez kľúča",
    },
  },
  key: {
    title: "Kľúč poskytovateľa",
    description:
      "Overí API kľúč u poskytovateľa a uloží ho. Odmietnutý kľúč sa neuloží.",
    envKey: "Nastavenie",
    envKeyDescription: "Názov nastavenia kľúča, napríklad OPENROUTER_API_KEY.",
    apiKey: "API kľúč",
    apiKeyDescription: "Pred uložením sa overí bezplatnou požiadavkou.",
    provider: "Poskytovateľ",
    checked: "Overené u poskytovateľa",
    balance: "Zostatok",
    submit: "Overiť a uložiť",
    saved: "Kľúč je uložený.",
    savedWorks: "{{provider}} kľúč prijal. Je uložený.",
    savedUnchecked:
      "Kľúč pre {{provider}} je uložený. Bezplatná kontrola tu nie je, až prvá požiadavka ukáže, či funguje.",
    restart: "Reštartujte server, aby sa začal používať.",
    getKey: "Získať kľúč od {{provider}}",
    errors: {
      unknownProvider: "Toto nastavenie nepoužíva žiadny poskytovateľ.",
      rejected:
        "{{provider}} tento kľúč odmietol. Nič sa nezmenilo. Skontrolujte, či ste ho skopírovali celý.",
    },
  },
  errors: {
    validation: {
      title: "Skontrolujte údaje",
      description: "Hodnota chýba alebo je neplatná.",
    },
    network: {
      title: "Bez pripojenia",
      description: "Server neodpovedá.",
    },
    unauthorized: {
      title: "Neprihlásené",
      description: "Prihláste sa, aby ste mohli spravovať poskytovateľov.",
    },
    forbidden: {
      title: "Bez prístupu",
      description: "Poskytovateľov môžu spravovať iba správcovia.",
    },
    notFound: {
      title: "Nenájdené",
      description: "Tento poskytovateľ neexistuje.",
    },
    server: {
      title: "Chyba servera",
      description: "Poskytovateľov sa nepodarilo načítať alebo uložiť.",
    },
    unknown: {
      title: "Neznáma chyba",
      description: "Stalo sa niečo neočakávané.",
    },
    unsavedChanges: {
      title: "Neuložené zmeny",
      description: "Máte neuložené zmeny.",
    },
    conflict: {
      title: "Konflikt",
      description:
        "Nastavenia sa medzitým zmenili. Obnovte stránku a skúste to znova.",
    },
  },
};
