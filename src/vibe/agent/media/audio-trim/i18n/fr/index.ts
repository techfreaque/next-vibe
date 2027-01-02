import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tags: {
    audio: "Audio",
    trim: "Découpe",
    ai: "IA",
  },
  post: {
    title: "Découper un audio",
    titleShort: "Découper un audio",
    dynamicTitle: "Découper de {{start}} à {{end}}",
    description:
      "Garde seulement la partie utile d'un enregistrement, ou convertis-le en MP3. Gratuit.",
    aiDescription:
      "Découpe un fichier audio sur une plage avec startMs et endMs (millisecondes depuis le début ; 90 s = 90000). Les fichiers AAC (.m4a) et MP3 sont coupés par copie de flux, sans perte, à une trame audio près (environ 25 ms) ; les autres codecs, reencode=true ou un changement de format réencodent à l'échantillon près en AAC .m4a ou MP3 à 192 kbit/s. Mets format sur mp3 si le résultat part dans concat_audio (qui n'assemble que du MP3). Passe inputAudioUrl : l'audioUrl exacte d'un fichier créé ou importé ici (ou un lien https public ; les fichiers d'autres personnes sont refusés). Une vidéo marche aussi : sa piste son est découpée. Pour découper la piste, indique startMs (0 par défaut), endMs (fin du fichier par défaut) ou les deux. Pour convertir toute la piste, choisis mp3 ou m4a dans format et laisse les deux temps vides. 2 heures maximum. Gratuit, sans IA. Renvoie audioUrl, durationSeconds, durationMs, trimmedStartMs, trimmedEndMs, codec et reencoded. Copiez les chemins de fichier caractère par caractère depuis un imageUrl, videoUrl, audioUrl ou fileUrl affiché ; ne tapez ni ne reconstituez jamais un ID de fichier.",
    inputAudioUrl: {
      label: "Audio",
      description:
        "Lien vers ton fichier audio : voix, musique ou piste son de tes chats ou du studio.",
      placeholder: "/api/fr-FR/vibe/agent/chat/threads/files/...mp3",
    },
    startMs: {
      label: "Début (ms)",
      description:
        "Début en millisecondes (ex. 12500 pour 12,5 s). Laisse vide pour partir de 0.",
    },
    endMs: {
      label: "Fin (ms)",
      description:
        "Fin en millisecondes (ex. 95000 pour 1:35). Laisse vide pour garder jusqu'à la fin.",
    },
    format: {
      label: "Format audio",
      description:
        "Garder le codec d'origine, ou toujours écrire du MP3 ou du M4A (AAC).",
      options: {
        auto: "Garder l'original (AAC ou MP3)",
        mp3: "MP3",
        m4a: "M4A (AAC)",
      },
    },
    reencode: {
      label: "Coupe à l'échantillon près",
      description:
        "Réencoder pour que la coupe tombe pile sur la milliseconde et non sur la trame audio la plus proche.",
    },
    backButton: {
      label: "Retour",
    },
    submitButton: {
      label: "Découper l'audio",
      loadingText: "Découpe...",
    },
    response: {
      audioUrl: "Audio découpé",
      durationSeconds: "Durée en secondes",
      durationMs: "Durée en millisecondes",
      trimmedStartMs: "Début (ms)",
      trimmedEndMs: "Fin (ms)",
      codec: "Codec",
      reencoded: "Réencodé",
    },
    errors: {
      validation_failed: {
        title: "Vérifie la plage",
        description:
          "Indique un lien audio et des valeurs startMs / endMs valides.",
      },
      network_error: {
        title: "Erreur réseau",
        description: "Impossible de joindre le serveur.",
      },
      unauthorized: {
        title: "Connexion requise",
        description: "Connecte-toi pour découper de l'audio.",
      },
      forbidden: {
        title: "Non autorisé",
        description: "Tu n'as pas le droit d'utiliser cet outil.",
      },
      not_found: {
        title: "Audio introuvable",
        description: "Le fichier audio n'existe pas ou ne t'appartient pas.",
      },
      server_error: {
        title: "Erreur serveur",
        description: "Un problème est survenu pendant la découpe.",
      },
      unknown_error: {
        title: "Erreur inconnue",
        description: "L'audio n'a pas pu être découpé.",
      },
      unsaved_changes: {
        title: "Modifications non enregistrées",
        description: "Enregistre d'abord tes modifications.",
      },
      conflict: {
        title: "Conflit",
        description: "Une autre requête a modifié cet élément en même temps.",
      },
      audioUnavailable:
        "Impossible d'ouvrir le fichier audio. Utilise l'audioUrl exacte d'un fichier créé ou importé ici.",
      notAudio:
        "Ce fichier ne contient aucun son lisible par cet outil. Utilise un MP3, M4A, WAV ou une vidéo avec du son.",
      boundsMissing:
        "Indiquez startMs ou endMs pour découper un passage. Pour convertir toute la piste, choisissez mp3 ou m4a dans format.",
      endBeforeStart: "endMs doit être supérieur à startMs.",
      startPastEnd:
        "Le début {{start}} tombe à la fin de l'audio ou après ({{duration}}).",
      endPastEnd: "La fin {{end}} dépasse la fin de l'audio ({{duration}}).",
      tooLong:
        "L'audio découpé durerait {{minutes}} minutes. La limite est de {{limit}} minutes.",
      tooLarge: "Le fichier dépasse {{limit}} Mo.",
      ffmpegMissing:
        "La découpe audio n'est pas encore configurée sur ce serveur (ffmpeg manque).",
      trimFailed: "L'audio n'a pas pu être découpé. Réessaie.",
      storeFailed: "L'audio découpé n'a pas pu être enregistré. Réessaie.",
    },
    success: {
      title: "Audio découpé",
      description: "Ton audio découpé est prêt.",
    },
  },
  widget: {
    duration: "{{minutes}}:{{seconds}}",
    range: "{{start}} - {{end}}",
    free: "Gratuit",
    download: "Télécharger",
    trimming: "Découpe de ton audio...",
    copied: "Copie de flux, sans perte",
    reencoded: "Réencodé à l'échantillon près",
  },
};
