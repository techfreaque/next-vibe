import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  title: "Déplacer les pièces jointes intégrées",
  description:
    "Déplacez par lots les fichiers intégrés aux anciens messages vers le stockage de fichiers du chat.",
  failed: "Impossible d’examiner le lot de pièces jointes.",
  complete: "Traitement du lot terminé.",
  dryRun: "Simulation",
  dryRunHelp:
    "Lit et vérifie chaque fichier, sans rien enregistrer ni modifier.",
  afterId: "Commencer après cet identifiant de message",
  afterIdHelp:
    "Collez le point de reprise du lot précédent pour continuer. Laissez ce champ vide pour le premier lot.",
  scanLimit: "Messages à examiner par lot",
  scanned: "Messages examinés",
  matched: "Messages avec des fichiers intégrés",
  encodedBytes: "Octets encodés",
  moved: "Messages dont les fichiers ont été déplacés",
  files: "Fichiers déplaçables",
  fileBytes: "Taille de ces fichiers en octets",
  undecodable: "Laissés en place : illisibles",
  wrongType: "Laissés en place : contenu différent du type indiqué",
  changedMeanwhile: "Messages modifiés ou supprimés entre-temps",
  failedMessages: "Messages en échec",
  walBytes: "Journal de la base écrit, en octets",
  stopped: "Arrêt anticipé à cause de",
  nextCursor: "Point de reprise",
};
