import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  category: "Produkty",
  tags: {
    products: "produkty",
    admin: "admin",
  },
  post: {
    title: "Preniesť plány a balíky do katalógu",
    titleShort: "Synchronizácia plánov",
    description:
      "Zapíše každý plán a balík kreditov z cenníka do katalógu produktov, s jednou cenou pre každú menu. Vyradené položky sa vypnú. Beží denne.",
    response: {
      companies: "Firmy",
      created: "Vytvorené produkty",
      updated: "Aktualizované produkty",
      prices: "Zapísané ceny",
      deactivated: "Vypnuté",
    },
    widget: {
      hint: "Beží denne automaticky. Ručné spustenie je bezpečné: riadky sa párujú podľa SKU, nikdy sa nezdvoja.",
      submit: "Synchronizovať",
      summary:
        "{{companies}} firiem, {{created}} vytvorených, {{updated}} aktualizovaných, {{prices}} cien, {{deactivated}} vypnutých",
    },
  },
  catalog: {
    monthly: "{{name}} (mesačne)",
    yearly: "{{name}} (ročne)",
    oneTime: "{{name}}",
    descMonthly: "{{credits}} kreditov každý mesiac, platba mesačne.",
    descYearly: "{{credits}} kreditov každý mesiac, platba raz ročne.",
    descOneTime:
      "{{credits}} kreditov, jednorazové dobitie pre predplatiteľov.",
  },
  task: {
    description: "Drží katalóg produktov v súlade s cenami plánov a balíkov",
  },
  errors: {
    validation: {
      title: "Neplatné údaje",
      description: "Skontrolujte požiadavku",
    },
    unauthorized: {
      title: "Neprihlásený",
      description: "Prihláste sa ako admin",
    },
    forbidden: {
      title: "Len pre adminov",
      description: "Katalóg plánov môže synchronizovať len admin",
    },
    notFound: {
      title: "Nenájdené",
      description: "Záznam sa nenašiel",
    },
    conflict: {
      title: "Konflikt",
      description: "Údaje sa zmenili, spustite znova",
    },
    server: {
      title: "Chyba servera",
      description: "Katalóg plánov sa nepodarilo synchronizovať",
    },
    network: {
      title: "Chyba siete",
      description: "Požiadavka sa nedostala na server",
    },
    unknown: {
      title: "Neznáma chyba",
      description: "Stalo sa niečo neočakávané",
    },
    unsavedChanges: {
      title: "Neuložené zmeny",
      description: "Najprv zmeny uložte alebo zahoďte",
    },
  },
  success: {
    title: "Synchronizované",
    description: "Katalóg plánov je aktuálny",
  },
};
