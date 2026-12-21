import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  post: {
    title: "Znova zaúčtovať platby",
    titleShort: "Znova zaúčtovať",
    description:
      "Znova zaúčtuje platby, ktorých webhook prišiel skôr, ako ich poskytovateľ ukázal vo svojej evidencii. Whop, Stripe a NOWPayments, s čoraz dlhšími prestávkami medzi pokusmi.",
    tag: "Platby",
    submit: "Spustiť teraz",
    yes: "Áno",
    no: "Nie",
    fields: {
      whopPaymentId: {
        label: "ID platby Whop",
        description: "Znova zaúčtovať jeden už overený predaj cez Whop",
      },
      limit: {
        label: "Max. platieb",
        description: "Horný limit platieb na jedno spustenie",
      },
      dryRun: {
        label: "Skúška",
        description: "Len spočítať, čo je na rade, nič neúčtovať",
      },
    },
    response: {
      dueCount: "Na rade teraz",
      postedCount: "Zaúčtované",
      pendingCount: "Stále čaká",
      abandonedCount: "Vzdané, zaúčtuj ručne",
      dryRun: "Skúška",
    },
    errors: {
      saleNotFound: {
        title: "ID platby Whop",
        description: "Zodpovedajúci overený predaj cez Whop sa nenašiel",
      },
      unauthorized: {
        title: "Neprihlásený",
        description: "Prihlás sa ako admin, aby si to spustil",
      },
      forbidden: {
        title: "Nepovolené",
        description: "Len admini môžu znova zaúčtovať platby",
      },
      server: {
        title: "Chyba servera",
        description: "Platby sa nepodarilo znova zaúčtovať",
      },
      unknown: { title: "Neznáma chyba", description: "Niečo sa pokazilo" },
      validation: { title: "Neplatný vstup", description: "Skontroluj limit" },
    },
    success: {
      title: "Opakovanie dokončené",
      description: "Platby na rade boli overené u poskytovateľa",
    },
  },
  task: {
    name: "Znova zaúčtovať platby",
    description:
      "Každých 10 minút: zaúčtuje platby, ktorých webhook prišiel pred evidenciou poskytovateľa",
  },
};
