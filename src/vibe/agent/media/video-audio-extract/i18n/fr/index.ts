import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tags: {
    video: "Vidéo",
    audio: "Audio",
    ai: "IA",
  },
  post: {
    title: "Extraire l'audio d'une vidéo",
    titleShort: "Extraire l'audio",
    dynamicTitle: "Extraire l'audio en {{format}}",
    description:
      "Enregistre le son d'une vidéo dans un fichier audio. Gratuit.",
    aiDescription:
      "Enregistre la piste son d'une vidéo dans un fichier audio. Une piste AAC (.m4a) ou MP3 (.mp3) est copiée telle quelle, sans perte de qualité ; tout autre codec est réencodé en AAC .m4a à 192 kbit/s. Mets format sur mp3 si le fichier part ensuite dans concat_audio (qui n'assemble que du MP3), ou sur m4a pour toujours obtenir de l'AAC. Passe inputVideoUrl : l'URL exacte d'une vidéo créée ou importée ici (ou un lien https public ; les fichiers d'autres personnes sont refusés). Si la vidéo n'a pas de piste son, l'outil le dit clairement. Jusqu'à 2 heures d'audio et 500 Mo de vidéo. Gratuit, sans IA. Renvoie audioUrl, durationSeconds, codec, sourceCodec et reencoded. Copiez les chemins de fichier caractère par caractère depuis un imageUrl, videoUrl, audioUrl ou fileUrl affiché ; ne tapez ni ne reconstituez jamais un ID de fichier.",
    inputVideoUrl: {
      label: "Vidéo",
      description:
        "Lien vers ta vidéo : un clip créé ou importé dans tes chats ou le studio.",
      placeholder: "/api/fr-FR/vibe/agent/chat/threads/files/...mp4",
    },
    format: {
      label: "Format audio",
      description:
        "Garder la piste d'origine, ou toujours écrire du MP3 ou du M4A (AAC).",
      options: {
        auto: "Garder l'original (AAC ou MP3)",
        mp3: "MP3",
        m4a: "M4A (AAC)",
      },
    },
    backButton: {
      label: "Retour",
    },
    submitButton: {
      label: "Extraire l'audio",
      loadingText: "Extraction...",
    },
    response: {
      audioUrl: "Fichier audio",
      durationSeconds: "Durée en secondes",
      codec: "Codec",
      sourceCodec: "Codec source",
      reencoded: "Réencodé",
    },
    errors: {
      validation_failed: {
        title: "Vérifie le lien de la vidéo",
        description: "Indique le lien d'une vidéo créée ou importée ici.",
      },
      network_error: {
        title: "Erreur réseau",
        description: "Impossible de joindre le serveur.",
      },
      unauthorized: {
        title: "Connexion requise",
        description: "Connecte-toi pour extraire de l'audio.",
      },
      forbidden: {
        title: "Non autorisé",
        description: "Tu n'as pas le droit d'utiliser cet outil.",
      },
      not_found: {
        title: "Vidéo introuvable",
        description: "La vidéo n'existe pas ou ne t'appartient pas.",
      },
      server_error: {
        title: "Erreur serveur",
        description: "Un problème est survenu pendant l'extraction de l'audio.",
      },
      unknown_error: {
        title: "Erreur inconnue",
        description: "L'audio n'a pas pu être extrait.",
      },
      unsaved_changes: {
        title: "Modifications non enregistrées",
        description: "Enregistre d'abord tes modifications.",
      },
      conflict: {
        title: "Conflit",
        description: "Une autre requête a modifié cet élément en même temps.",
      },
      videoUnavailable:
        "Impossible d'ouvrir la vidéo. Utilise la videoUrl exacte d'un clip créé ou importé ici.",
      notVideo:
        "Ce fichier n'est pas une vidéo lisible par cet outil. Utilise un MP4 ou un autre clip vidéo.",
      noAudioTrack:
        "Cette vidéo n'a pas de piste son : il n'y a aucun audio à extraire.",
      tooLong:
        "La piste son dure {{minutes}} minutes. La limite est de {{limit}} minutes.",
      tooLarge: "La vidéo dépasse {{limit}} Mo.",
      ffmpegMissing:
        "L'extraction audio n'est pas encore configurée sur ce serveur (ffmpeg manque).",
      extractFailed: "L'audio n'a pas pu être extrait. Réessaie.",
      storeFailed: "Le fichier audio n'a pas pu être enregistré. Réessaie.",
    },
    success: {
      title: "Audio extrait",
      description: "Ton fichier audio est prêt.",
    },
  },
  widget: {
    duration: "{{minutes}}:{{seconds}}",
    free: "Gratuit",
    download: "Télécharger",
    extracting: "Extraction de la piste son...",
    copied: "Piste d'origine, sans perte",
    reencoded: "Réencodé depuis {{codec}}",
  },
};
