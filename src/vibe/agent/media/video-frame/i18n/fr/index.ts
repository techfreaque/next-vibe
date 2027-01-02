import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tags: {
    video: "Vidéo",
    frame: "Image fixe",
    image: "Image",
  },
  post: {
    title: "Enregistrer une image de la vidéo",
    titleShort: "Image de vidéo",
    dynamicTitleAt: "Image à {{timestamp}}",
    dynamicTitleFirst: "Première image",
    description:
      "Enregistre une image d'une vidéo, par exemple pour commencer le clip suivant. Gratuit.",
    aiDescription:
      "Enregistre une image d'une vidéo : la dernière (par défaut), la première, ou celle à un instant donné. La dernière image sert d'image de départ au prochain clip generate_video, pour enchaîner les clips en une scène plus longue. Passe videoUrl : la videoUrl exacte d'un clip créé ici ou envoyé par cet utilisateur (ou un lien https public ; les fichiers d'autres personnes sont refusés). En option position (last, first, timestamp), timestamp (secondes ou m:ss, par ex. 14.9 ou 0:14.9) et format (webp par défaut, jpeg, png sans perte). Gratuit, sans IA. Renvoie imageUrl (utilisable comme frameReferences [{url, role: first}] dans generate_video), timestampSeconds, videoDurationSeconds, width et height. Copiez les chemins de fichier caractère par caractère depuis un imageUrl, videoUrl, audioUrl ou fileUrl affiché ; ne tapez ni ne reconstituez jamais un ID de fichier.",
    videoUrl: {
      label: "Vidéo",
      description:
        "Lien vers ta vidéo : un clip créé ou envoyé dans tes chats ou dans le studio.",
      placeholder: "/api/en-GLOBAL/vibe/agent/chat/threads/files/...mp4",
    },
    position: {
      label: "Image",
      description:
        "La dernière image lance le clip suivant. La première montre le début. Instant prend l'image au moment indiqué.",
      options: {
        last: "Dernière image",
        first: "Première image",
        timestamp: "À un instant précis",
      },
    },
    timestamp: {
      label: "Instant",
      description: "Secondes ou minutes:secondes, par ex. 14,9 ou 0:14,9.",
      placeholder: "0:14.9",
    },
    format: {
      label: "Format d'image",
      description:
        "WebP est léger. PNG garde chaque pixel. Le JPEG s’ouvre partout.",
      options: {
        webp: "WebP (plus léger)",
        png: "PNG (sans perte)",
        jpeg: "JPEG",
      },
    },
    backButton: {
      label: "Retour",
    },
    submitButton: {
      label: "Enregistrer l'image",
      loadingText: "Enregistrement...",
    },
    response: {
      imageUrl: "Image extraite",
      timestampSeconds: "Prise à (secondes)",
      videoDurationSeconds: "Durée de la vidéo (secondes)",
      width: "Largeur",
      height: "Hauteur",
    },
    errors: {
      validation_failed: {
        title: "Vérifie ta saisie",
        description: "Indique un lien vidéo et un instant valide.",
      },
      network_error: {
        title: "Erreur réseau",
        description: "Impossible de joindre le serveur.",
      },
      unauthorized: {
        title: "Connexion requise",
        description: "Connecte-toi pour enregistrer des images de vidéo.",
      },
      forbidden: {
        title: "Accès refusé",
        description: "Tu n'as pas le droit d'utiliser cet outil.",
      },
      not_found: {
        title: "Vidéo introuvable",
        description: "Cette vidéo n'existe pas ou ne t'appartient pas.",
      },
      server_error: {
        title: "Erreur serveur",
        description: "Un problème est survenu pendant l'enregistrement.",
      },
      unknown_error: {
        title: "Erreur inconnue",
        description: "L'image n'a pas pu être enregistrée.",
      },
      unsaved_changes: {
        title: "Modifications non enregistrées",
        description: "Enregistre d'abord tes modifications.",
      },
      conflict: {
        title: "Conflit",
        description: "Une autre requête a modifié cela au même moment.",
      },
      videoUnavailable:
        "Impossible d'ouvrir la vidéo. Utilise la videoUrl exacte d'un clip créé ou envoyé ici.",
      notVideo:
        "Ce fichier n'est pas une vidéo lisible par cet outil. Utilise un clip MP4.",
      badTimestamp:
        "{{timestamp}} n'est pas un instant valide. Indique des secondes ou minutes:secondes, par ex. 14,9 ou 0:14,9.",
      timestampMissing:
        "Indique un instant, par ex. 0:14,9, ou choisis la première ou la dernière image.",
      pastEnd:
        "{{timestamp}} se situe après la fin de la vidéo. La vidéo dure {{duration}}.",
      tooLarge: "La vidéo dépasse {{limit}} Mo.",
      ffmpegMissing:
        "L'export d'images n'est pas encore configuré sur ce serveur (ffmpeg manque).",
      extractFailed: "Impossible de lire l'image dans cette vidéo. Réessaie.",
      storeFailed: "L'image n'a pas pu être enregistrée. Réessaie.",
    },
    success: {
      title: "Image enregistrée",
      description: "L'image de la vidéo est enregistrée.",
    },
  },
  widget: {
    saveFrame: "Enregistrer l'image",
    saveFrameHint:
      "Enregistrer la dernière image, la première ou celle d'un instant précis",
    takenAt: "À {{timestamp}} sur {{duration}}",
    size: "{{width}} x {{height}}",
    free: "Gratuit",
    download: "Télécharger",
    extracting: "Lecture de l'image...",
    useAsStart: "Lancer un nouveau clip avec",
  },
};
