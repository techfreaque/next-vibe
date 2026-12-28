import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  title: "Odhlásiť odber noviniek",
  description: "Odhláste adresu z odberu noviniek bez odoslania upozornenia.",
  failed: "Odber sa nepodarilo zrušiť.",
  missing: "Odber sa nenašiel.",
  complete: "Kontrola odhlásenia odberu je hotová.",
  email: "E-mail odberateľa",
  emailRequired: "Zadajte e-mailovú adresu odberateľa.",
  subscriptionId: "ID odberu",
  dryRun: "Skúšobný režim",
  dryRunHelp: "Overte výsledok odhlásenia bez zmeny odberu.",
  wouldRemove: "Odber by sa zrušil",
  removed: "Odber zrušený",
  widget: {
    check: "Skontrolovať odber",
    checking: "Kontroluje sa odber…",
    confirm: "Zrušiť odber",
    cancel: "Späť",
    eligible: "Odber na tejto adrese možno zrušiť",
    alreadyRemoved: "Odber na tejto adrese je už zrušený",
    confirmAddress:
      "Zrušiť odber na adrese {{email}} bez odoslania upozornenia?",
    verifyAgain: "Pred zrušením odberu túto adresu znova skontrolujte.",
  },
};
