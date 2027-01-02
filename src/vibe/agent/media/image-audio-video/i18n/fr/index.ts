import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tags: {
    video: "Vidéo",
    audio: "Audio",
    ai: "IA",
  },
  post: {
    title: "Image + audio en vidéo",
    titleShort: "Image + audio",
    description:
      "Transforme une image et un enregistrement en vidéo, pour une chanson, un podcast ou un livre audio. Gratuit.",
    aiDescription:
      "Transforme une image et un fichier audio en vidéo MP4 : l'image reste à l'écran pendant tout l'audio. Pas de modèle vidéo, aucun coût : les fichiers sont seulement combinés. Parfait pour des chapitres de livre audio, des podcasts ou des chansons avec pochette. Passe imageUrl et audioUrl : les URL exactes d'une image et d'un fichier audio créés ici ou importés par cet utilisateur (ou un lien https public ; les fichiers d'autres personnes sont refusés). Utilise par défaut le profil compact pour image fixe (10 ips constantes, images clés fermées toutes les 5 s, AAC stéréo 48 kHz à 128 kbps, faststart) pour des fichiers légers et fluides sur mobile. Les options quality (compact, balanced, high), crf (0-51) et fps (5-60) permettent d'ajuster la taille et la netteté. 2 heures maximum ; les grandes images sont réduites à 1920 px. Gratuit. Renvoie videoUrl, durationSeconds, width et height. Copiez les chemins de fichier caractère par caractère depuis un imageUrl, videoUrl, audioUrl ou fileUrl affiché ; ne tapez ni ne reconstituez jamais un ID de fichier.",
    imageUrl: {
      label: "Image",
      description:
        "Lien de l'image à afficher. Uniquement tes images : créées ou importées dans tes chats ou le studio. Un lien https public fonctionne aussi.",
      placeholder: "/api/en-GLOBAL/vibe/agent/chat/threads/files/...png",
    },
    audioUrl: {
      label: "Audio",
      description:
        "Lien de la piste son. La vidéo dure exactement aussi longtemps que cet audio. Un lien https public fonctionne aussi.",
      placeholder: "/api/en-GLOBAL/vibe/agent/chat/threads/files/...mp3",
    },
    quality: {
      label: "Profil de qualité",
      description:
        "Facultatif. compact (par défaut) produit des fichiers légers pour image fixe (10 ips, audio 128k). balanced utilise 12 ips et audio 160k. high utilise 25 ips et audio 192k.",
      options: {
        compact: "Compact (fichier léger, par défaut)",
        balanced: "Équilibré (image plus nette, audio 160k)",
        high: "Élevé (25 ips, audio 192k)",
      },
    },
    crf: {
      label: "Qualité vidéo (CRF)",
      description:
        "Réglage facultatif de 0 (sans perte) à 51 (taille minimale). Reprend la valeur du profil par défaut (30 pour compact, 26 pour balanced, 22 pour high).",
    },
    fps: {
      label: "Images par seconde (FPS)",
      description:
        "Cadence constante facultative de 5 à 60. Reprend la valeur du profil par défaut (10 pour compact, 12 pour balanced, 25 pour high).",
    },
    backButton: {
      label: "Retour",
    },
    submitButton: {
      label: "Créer la vidéo",
      loadingText: "Création de la vidéo...",
    },
    response: {
      videoUrl: "Vidéo",
      durationSeconds: "Durée en secondes",
      width: "Largeur",
      height: "Hauteur",
    },
    errors: {
      validation_failed: {
        title: "Vérifie tes fichiers",
        description: "Donne un lien d'image et un lien audio.",
      },
      network_error: {
        title: "Erreur réseau",
        description: "Impossible de joindre le serveur.",
      },
      unauthorized: {
        title: "Connexion requise",
        description: "Connecte-toi pour créer une vidéo.",
      },
      forbidden: {
        title: "Non autorisé",
        description: "Tu n'as pas l'autorisation d'utiliser cet outil.",
      },
      not_found: {
        title: "Fichier introuvable",
        description: "L'image ou l'audio n'existe pas ou ne t'appartient pas.",
      },
      server_error: {
        title: "Erreur serveur",
        description: "Un problème est survenu pendant la création de la vidéo.",
      },
      unknown_error: {
        title: "Erreur inconnue",
        description: "La vidéo n'a pas pu être créée.",
      },
      unsaved_changes: {
        title: "Modifications non enregistrées",
        description: "Enregistre d'abord tes modifications.",
      },
      conflict: {
        title: "Conflit",
        description: "Une autre requête a modifié ceci au même moment.",
      },
      imageUnavailable:
        "Impossible d'ouvrir l'image. Utilise l'URL exacte d'une image créée ou importée ici.",
      audioUnavailable:
        "Impossible d'ouvrir l'audio. Utilise l'URL exacte d'un fichier audio créé ou importé ici.",
      notImage:
        "Le fichier image n'est pas une image fixe. Utilise PNG, JPEG ou WebP.",
      notAudio: "Le fichier audio n'a pas de piste son lisible par cet outil.",
      imageTooLarge: "L'image dépasse {{limit}} Mo.",
      audioTooLarge: "L'audio dépasse {{limit}} Mo.",
      tooLong:
        "L'audio dure {{minutes}} minutes. La limite est de {{limit}} minutes.",
      ffmpegMissing:
        "La création vidéo n'est pas encore configurée sur ce serveur (ffmpeg manque).",
      muxFailed: "La vidéo n'a pas pu être créée. Réessaie.",
      storeFailed: "La vidéo n'a pas pu être enregistrée. Réessaie.",
    },
    success: {
      title: "Vidéo prête",
      description: "Ton image et ton audio forment maintenant une vidéo.",
    },
  },
  widget: {
    duration: "{{minutes}}:{{seconds}}",
    size: "{{width}} x {{height}}",
    free: "Gratuit",
    download: "Télécharger",
    working: "Création de ta vidéo...",
  },
};
