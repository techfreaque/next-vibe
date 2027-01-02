import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tags: {
    video: "Vidéo",
    audio: "Audio",
    ai: "IA",
  },
  post: {
    title: "Vidéo + Audio",
    titleShort: "Vidéo + Audio",
    description:
      "Ajoute de la musique ou une voix à une vidéo, ou remplace le son. Gratuit.",
    aiDescription:
      "Combine un clip vidéo et une piste audio en un seul MP4 (H.264 + AAC stéréo 48 kHz avec faststart). Ajoute de la musique ou une voix off sur des clips muets, ou remplace/mixe l'audio existant. Passe inputVideoUrl et audioUrl de tes propres fichiers. Options : audioMode (replace/mix), audioVolume (0-4), videoAudioVolume (0-4), audioFit (trim/loop). Max 30 minutes. Gratuit, sans IA. Copiez les chemins de fichier caractère par caractère depuis un imageUrl, videoUrl, audioUrl ou fileUrl affiché ; ne tapez ni ne reconstituez jamais un ID de fichier.",
    inputVideoUrl: {
      label: "Vidéo",
      description:
        "Lien de ton clip vidéo : un fichier créé ou importé dans tes discussions ou le studio.",
      placeholder: "/api/fr-FR/vibe/agent/chat/threads/files/...mp4",
    },
    audioUrl: {
      label: "Audio",
      description:
        "Lien de ta piste audio (musique, voix off ou effet sonore).",
      placeholder: "/api/fr-FR/vibe/agent/chat/threads/files/...mp3",
    },
    audioMode: {
      label: "Mode audio",
      description:
        "Remplacer supprime le son existant de la vidéo. Mixer mélange le nouvel audio avec le son d'origine.",
      options: {
        replace: "Remplacer l'audio vidéo (par défaut)",
        mix: "Mixer avec l'audio vidéo existant",
      },
    },
    audioFit: {
      label: "Adapter l'audio à la vidéo",
      description:
        "Couper ajuste un audio plus long (ou complète avec du silence). Boucler répète un audio court sur toute la vidéo.",
      options: {
        trim: "Couper / compléter à la durée vidéo (par défaut)",
        loop: "Boucler l'audio sur toute la vidéo",
      },
    },
    audioVolume: {
      label: "Volume de l'audio ajouté",
      description:
        "Multiplicateur de volume pour la piste ajoutée (0 à 4, défaut 1.0, ex. 0.3 pour musique de fond).",
    },
    videoAudioVolume: {
      label: "Volume audio vidéo original",
      description:
        "Multiplicateur de volume pour l'audio existant lors du mixage (0 à 4, défaut 1.0).",
    },
    backButton: {
      label: "Retour",
    },
    submitButton: {
      label: "Combiner vidéo et audio",
      loadingText: "Combinaison...",
    },
    response: {
      videoUrl: "Vidéo combinée",
      durationSeconds: "Durée en secondes",
      width: "Largeur",
      height: "Hauteur",
      appliedAudioMode: "Mode audio",
      mixedExistingAudio: "Mixé avec l'audio existant",
      reencodedVideo: "Vidéo réencodée",
    },
    errors: {
      validation_failed: {
        title: "Vérifie tes fichiers",
        description:
          "Indique un lien vidéo, un lien audio et des options valides.",
      },
      network_error: {
        title: "Erreur réseau",
        description: "Impossible de joindre le serveur.",
      },
      unauthorized: {
        title: "Connexion requise",
        description: "Connecte-toi pour combiner vidéo et audio.",
      },
      forbidden: {
        title: "Non autorisé",
        description: "Tu n'as pas l'autorisation d'utiliser cet outil.",
      },
      not_found: {
        title: "Fichier introuvable",
        description: "La vidéo ou l'audio n'existe pas ou ne t'appartient pas.",
      },
      server_error: {
        title: "Erreur serveur",
        description: "Un problème est survenu lors de la combinaison.",
      },
      unknown_error: {
        title: "Erreur inconnue",
        description: "Impossible de combiner la vidéo et l'audio.",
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
        "Impossible d'ouvrir la vidéo. Utilise l'URL exacte d'une vidéo créée ou importée ici.",
      audioUnavailable:
        "Impossible d'ouvrir l'audio. Utilise l'URL exacte d'un fichier audio créé ou importé ici.",
      notVideo:
        "Le fichier vidéo n'est pas une vidéo lisible. Utilise un clip MP4.",
      notAudio: "Le fichier audio ne contient pas de piste sonore lisible.",
      videoTooLarge: "La vidéo dépasse {{limit}} Mo.",
      audioTooLarge: "L'audio dépasse {{limit}} Mo.",
      tooLong:
        "La vidéo dure {{minutes}} minutes. La limite est de {{limit}} minutes.",
      ffmpegMissing:
        "Le multiplexage vidéo n'est pas encore configuré sur ce serveur (ffmpeg manquant).",
      muxFailed: "Impossible de combiner la vidéo et l'audio. Réessaie.",
      storeFailed: "Impossible d'enregistrer la vidéo combinée. Réessaie.",
    },
    success: {
      title: "Vidéo prête",
      description: "Ta vidéo et ton audio sont maintenant combinés.",
    },
  },
  widget: {
    duration: "{{minutes}}:{{seconds}}",
    size: "{{width}} x {{height}}",
    free: "Gratuit",
    download: "Télécharger",
    working: "Combinaison vidéo et audio...",
    replaced: "Piste audio ajoutée (AAC)",
    mixed: "Mixé avec l'audio d'origine (AAC)",
  },
};
