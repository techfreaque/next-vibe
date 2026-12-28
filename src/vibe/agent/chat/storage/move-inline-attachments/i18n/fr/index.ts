import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  title: "Déplacer les pièces jointes intégrées",
  description: "Déplacez par lots les fichiers intégrés aux anciens messages vers le stockage de fichiers du chat.",
  failed: "Impossible d’examiner le lot de pièces jointes.",
  complete: "Traitement du lot terminé.",
  dryRun: "Simulation",
  dryRunHelp: "Comptez les messages concernés et les octets encodés sans lire ni déplacer les fichiers.",
  afterId: "Commencer après cet identifiant de message",
  afterIdHelp: "Collez le point de reprise du lot précédent pour continuer. Laissez ce champ vide pour le premier lot.",
  scanLimit: "Messages à examiner par lot",
  scanned: "Messages examinés",
  matched: "Messages avec des fichiers intégrés",
  encodedBytes: "Octets encodés",
  moved: "Messages dont les fichiers ont été déplacés",
  skipped: "Messages ignorés",
  nextCursor: "Point de reprise",
};
