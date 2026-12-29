import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  title: "Zrušiť odberateľovi odber noviniek",
  description:
    "Zadajte e-mailovú adresu a vyhľadajte odber. Pri odhlásení sa upozornenie neodošle.",
  failed: "Odber sa nepodarilo zrušiť.",
  missing:
    "K tejto e-mailovej adrese sme nenašli odber. Skontrolujte adresu a skúste znova.",
  complete: "Kontrola odhlásenia odberu je hotová.",
  email: "E-mail odberateľa",
  emailRequired: "Zadajte e-mailovú adresu odberateľa.",
  subscriptionId: "ID odberu",
  dryRun: "Skúšobný režim",
  dryRunHelp: "Overte výsledok odhlásenia bez zmeny odberu.",
  wouldRemove: "Odber by sa zrušil",
  removed: "Odber zrušený",
  widget: {
    match: "Odber sa našiel",
    name: "Meno",
    removing: "Odhlasuje sa odber…",
    check: "Vyhľadať odber",
    checking: "Kontroluje sa odber…",
    confirm: "Zrušiť odber",
    cancel: "Späť",
    eligible: "Pred odhlásením odberu skontrolujte adresu.",
    alreadyRemoved: "Odber na tejto adrese je už zrušený",
    confirmAddress:
      "Zrušiť odber na adrese {{email}} bez odoslania upozornenia?",
    verifyAgain: "Pred zrušením odberu túto adresu znova skontrolujte.",
  },
};
