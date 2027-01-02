import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tags: {
    video: "Vidéo",
    trim: "Découper",
    ai: "IA",
  },
  post: {
    title: "Découper une vidéo",
    titleShort: "Découper",
    dynamicTitle: "Découper {{start}} à {{end}}",
    description: "Garde seulement la partie utile d'une vidéo. Gratuit.",
    aiDescription:
      "Découpe un clip vidéo à la milliseconde près avec startMs et endMs. Copie le flux sans perte uniquement si les deux coupes tombent exactement sur des images clés d'un MP4 H.264 sans B-frames ; sinon réencode à l'image près en CFR H.264 + AAC stéréo 48 kHz avec faststart. Passe inputVideoUrl d'une de tes vidéos. Max 30 minutes. Gratuit, sans IA. Copiez les chemins de fichier caractère par caractère depuis un imageUrl, videoUrl, audioUrl ou fileUrl affiché ; ne tapez ni ne reconstituez jamais un ID de fichier.",
    inputVideoUrl: {
      label: "Vidéo",
      description:
        "Lien de ta vidéo : un clip créé ou importé dans tes discussions ou le studio.",
      placeholder: "/api/fr-FR/vibe/agent/chat/threads/files/...mp4",
    },
    startMs: {
      label: "Début (ms)",
      description:
        "Temps de début en millisecondes (ex. 1250 pour 1,25 s). Laisser vide pour commencer à 0 ms.",
    },
    endMs: {
      label: "Fin (ms)",
      description:
        "Temps de fin en millisecondes (ex. 4500 pour 4,5 s). Laisser vide pour garder jusqu'à la fin.",
    },
    reencode: {
      label: "Forcer le réencodage",
      description:
        "Toujours réencoder à l'image près en H.264 + AAC même sur des images clés.",
    },
    backButton: {
      label: "Retour",
    },
    submitButton: {
      label: "Découper la vidéo",
      loadingText: "Découpage...",
    },
    response: {
      videoUrl: "Vidéo découpée",
      durationSeconds: "Durée en secondes",
      durationMs: "Durée en millisecondes",
      trimmedStartMs: "Début (ms)",
      trimmedEndMs: "Fin (ms)",
      width: "Largeur",
      height: "Hauteur",
      reencoded: "Réencodée",
    },
    errors: {
      validation_failed: {
        title: "Vérifie la plage de découpe",
        description:
          "Indique un lien vidéo et des valeurs startMs / endMs valides.",
      },
      network_error: {
        title: "Erreur réseau",
        description: "Impossible de joindre le serveur.",
      },
      unauthorized: {
        title: "Connexion requise",
        description: "Connecte-toi pour découper des vidéos.",
      },
      forbidden: {
        title: "Non autorisé",
        description: "Tu n'as pas l'autorisation d'utiliser cet outil.",
      },
      not_found: {
        title: "Vidéo introuvable",
        description: "La vidéo n'existe pas ou ne t'appartient pas.",
      },
      server_error: {
        title: "Erreur serveur",
        description: "Un problème est survenu pendant le découpage.",
      },
      unknown_error: {
        title: "Erreur inconnue",
        description: "La vidéo n'a pas pu être découpée.",
      },
      unsaved_changes: {
        title: "Modifications non enregistrées",
        description: "Enregistre d'abord tes modifications.",
      },
      conflict: {
        title: "Conflit",
        description: "Une autre requête a modifié ceci en même temps.",
      },
      videoUnavailable:
        "Impossible d'ouvrir la vidéo. Utilise la videoUrl exacte d'un clip créé ou importé ici.",
      notVideo: "Ce fichier n'est pas une vidéo lisible. Utilise un clip MP4.",
      boundsMissing:
        "Indique au moins startMs ou endMs pour définir la plage de découpe.",
      endBeforeStart: "endMs doit être supérieur à startMs.",
      startPastEnd:
        "Le début {{start}} atteint ou dépasse la fin de la vidéo ({{duration}}).",
      endPastEnd: "La fin {{end}} dépasse la durée de la vidéo ({{duration}}).",
      tooLong:
        "Le clip découpé durerait {{minutes}} minutes. La limite est de {{limit}} minutes.",
      tooLarge: "La vidéo dépasse {{limit}} Mo.",
      ffmpegMissing:
        "Le découpage vidéo n'est pas encore configuré sur ce serveur (ffmpeg manquant).",
      trimFailed: "La vidéo n'a pas pu être découpée. Réessaie.",
      storeFailed: "La vidéo découpée n'a pas pu être enregistrée. Réessaie.",
    },
    success: {
      title: "Vidéo découpée",
      description: "Ton clip découpé est prêt.",
    },
  },
  widget: {
    duration: "{{minutes}}:{{seconds}}",
    range: "{{start}} - {{end}}",
    free: "Gratuit",
    download: "Télécharger",
    trimming: "Découpage de ta vidéo...",
    copied: "Copie de flux exacte",
    reencoded: "Réencodage à l'image près",
  },
};
