import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  steerUnknown:
    "Miestny agent možno správu dostal. Pred opätovným odoslaním skontroluj chat.",
  steerUnavailable:
    "Miestny agent teraz nemôže prijať správu. Počkaj, kým dokončí odpoveď.",
  steerConflict: "Tento identifikátor už patrí inej správe.",
  cancelUnknown:
    "Miestny agent možno dostal pokyn na zastavenie. Pred ďalším pokusom skontroluj chat.",
  cancelUnavailable:
    "S miestnym agentom sa nepodarilo spojiť, aby zastavil odpoveď.",
  lost: "Spojenie s miestnym agentom sa prerušilo. Doterajšia časť odpovede sa uložila.",
};
