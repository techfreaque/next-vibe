import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  title: "Augmenter la résolution d’une vidéo",
  description:
    "Améliorez la résolution d’un clip existant. Consultez le prix avant de lancer le traitement.",
  source: "Vidéo d’origine",
  sourceHelp:
    "Collez le chemin d’un fichier enregistré ou un lien HTTPS direct vers la vidéo.",
  resolution: "Résolution de sortie",
  credits: "Crédits",
  maxCreditsHelp:
    "Laissez ce champ vide pour obtenir une estimation gratuite. Pour lancer le traitement, indiquez le montant estimé.",
  result: "Vidéo en meilleure résolution",
  failed: "La résolution de la vidéo n’a pas pu être augmentée.",
  unavailable:
    "L’amélioration de la résolution vidéo est indisponible sur cette instance.",
  sourceFailed: "Choisissez une vidéo accessible de {{limit}} Mo maximum.",
  sourceTooLarge:
    "La vidéo pèse {{size}} Mo. L'agrandissement accepte jusqu'à {{limit}} Mo.",
  invalidClip:
    "Choisissez un clip MP4, MOV ou WebM de {{seconds}} secondes maximum.",
  quoteChanged:
    "Le prix estimé est désormais de {{credits}} crédits. Vérifiez-le à nouveau.",
  preview: "Voir le prix",
  confirm: "Augmenter la résolution",
  running: "Traitement en cours…",
  quoted: "Coût estimé : {{credits}} crédits",
  charged: "Crédits débités : {{credits}}",
  download: "Télécharger la vidéo",
  higherResolution:
    "Choisissez une résolution supérieure à celle de la vidéo d’origine.",
  dimensions: "Dimensions : {{width}} × {{height}}",
  resultUnavailable: "Le lien vers la vidéo traitée est indisponible.",
};
