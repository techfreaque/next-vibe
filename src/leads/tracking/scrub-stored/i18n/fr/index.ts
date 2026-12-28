import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  title: "Nettoyer les journaux enregistrés",
  description:
    "Retire les textes saisis, jetons et identifiants des lignes d’erreur et des liens de prospects enregistrés avant que le filtre ne les connaisse. N’affiche que des nombres.",
  failed: "Impossible de nettoyer les lignes enregistrées.",
  complete: "Lot terminé.",
  part: "À nettoyer",
  errorRows: "Lignes d’erreur",
  leadLinks: "Liens de prospects",
  dryRun: "Simulation",
  dryRunHelp: "Compte ce qui changerait, sans rien modifier.",
  cursor: "Reprendre à",
  cursorHelp:
    "Collez le point de reprise du dernier lot. Laissez vide pour le premier.",
  scanLimit: "Lignes par lot",
  checked: "Lignes vérifiées",
  typedValues: "Lignes avec du texte cité par une erreur",
  links: "Lignes avec un lien privé ou des identifiants",
  changed: "Lignes nettoyées",
  changedMeanwhile: "Lignes modifiées ou supprimées entre-temps",
  failedRows: "Lignes en échec",
  stopped: "Arrêt anticipé à cause de",
  nextCursor: "Point de reprise",
};
