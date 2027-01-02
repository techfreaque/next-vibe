import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tags: {
    video: "Vidéo",
    concat: "Assemblage",
    ai: "IA",
  },
  post: {
    title: "Assembler des clips vidéo",
    titleShort: "Assembler des vidéos",
    dynamicTitle: "Assembler {{count}} clips",
    description:
      "Réunis tes clips en une seule vidéo, avec des transitions si tu veux. Gratuit.",
    aiDescription:
      "Assemble 1 à 20 clips vidéo en un seul fichier MP4, dans l'ordre donné, ou réencode un seul clip pour le rendre plus léger. Passe videoUrls : les valeurs videoUrl exactes de clips créés ici ou importés par cet utilisateur (ou un lien https public ; les fichiers d'autres personnes sont refusés). Les clips MP4 compatibles sont assemblés sans perte ; les clips différents, les transitions ou les réencodages sortent en H.264 CFR + AAC stéréo 48 kHz avec faststart. Les options transition (none par défaut, crossfade, fadeToBlack) et transitionDuration (0,1 à 5 secondes, 0,5 par défaut) ajoutent des transitions vidéo et audio fluides entre les clips et déclenchent un réencodage. Les options quality (compact pour image fixe ou fichier minimal, balanced par défaut, high), crf (0-51) et fps (5-60) déclenchent un réencodage. 30 minutes maximum au total. Gratuit. Renvoie videoUrl, durationSeconds, clipCount et reencoded. Copiez les chemins de fichier caractère par caractère depuis un imageUrl, videoUrl, audioUrl ou fileUrl affiché ; ne tapez ni ne reconstituez jamais un ID de fichier.",
    videoUrls: {
      label: "Clips dans l'ordre de lecture",
      description:
        "Un lien vidéo par ligne, le premier clip en haut. Tes clips créés ou importés dans tes chats ou le studio, ou des liens https publics.",
      placeholder: "/api/en-GLOBAL/vibe/agent/chat/threads/files/...mp4",
    },
    reencode: {
      label: "Réencoder la vidéo",
      description:
        "Recrée les horodatages et produit un MP4 en H.264. Un clip seul est toujours réencodé.",
    },
    quality: {
      label: "Profil de qualité",
      description:
        "Facultatif. compact vise des fichiers légers pour les vidéos à image fixe ou voix off (10 ips, réglage image fixe, audio 128k). balanced (par défaut) convient aux clips courants (audio 128k). high préserve un maximum de détails (audio 192k). Choisir un profil entraîne un réencodage.",
      options: {
        compact: "Compact (fichier léger, optimisé image fixe)",
        balanced: "Équilibré (vidéo générale, par défaut)",
        high: "Élevé (détail maximal, audio 192k)",
      },
    },
    crf: {
      label: "Qualité vidéo (CRF)",
      description:
        "Réglage facultatif de 0 (sans perte) à 51 (taille minimale). Reprend la valeur du profil par défaut (30 pour compact, 23 pour balanced, 18 pour high). Tout réglage entraîne un réencodage.",
    },
    fps: {
      label: "Images par seconde (FPS)",
      description:
        "Cadence constante facultative de 5 à 60. Reprend celle du premier clip par défaut (ou 10 ips pour compact). Tout réglage entraîne un réencodage.",
    },
    transition: {
      label: "Transition entre les clips",
      description:
        "Facultatif. none (par défaut) enchaîne les clips en coupe franche. crossfade réalise un fondu enchaîné vers le clip suivant. fadeToBlack passe par un fondu au noir. Toute transition entraîne un réencodage.",
      options: {
        none: "Aucune (coupe franche, par défaut)",
        crossfade: "Fondu enchaîné (Crossfade)",
        fadeToBlack: "Fondu au noir",
      },
    },
    transitionDuration: {
      label: "Durée de la transition (secondes)",
      description:
        "Durée facultative de chaque transition, de 0,1 à 5 secondes (0,5 par défaut). Réduite automatiquement sur les clips très courts pour éviter tout chevauchement.",
    },
    backButton: {
      label: "Retour",
    },
    submitButton: {
      label: "Assembler les clips",
      loadingText: "Assemblage...",
    },
    response: {
      videoUrl: "Fichier final",
      durationSeconds: "Durée en secondes",
      clipCount: "Clips assemblés",
      reencoded: "Réencodé",
    },
    errors: {
      validation_failed: {
        title: "Vérifie tes clips",
        description: "Donne entre 1 et 20 liens de clips.",
      },
      network_error: {
        title: "Erreur réseau",
        description: "Impossible de joindre le serveur.",
      },
      unauthorized: {
        title: "Connexion requise",
        description: "Connecte-toi pour assembler des clips vidéo.",
      },
      forbidden: {
        title: "Non autorisé",
        description: "Tu n'as pas l'autorisation d'utiliser cet outil.",
      },
      not_found: {
        title: "Clip introuvable",
        description: "Un des clips n'existe pas ou ne t'appartient pas.",
      },
      server_error: {
        title: "Erreur serveur",
        description: "Un problème est survenu pendant l'assemblage.",
      },
      unknown_error: {
        title: "Erreur inconnue",
        description: "Les clips n'ont pas pu être assemblés.",
      },
      unsaved_changes: {
        title: "Modifications non enregistrées",
        description: "Enregistre d'abord tes modifications.",
      },
      conflict: {
        title: "Conflit",
        description: "Une autre requête a modifié ceci au même moment.",
      },
      clipUnavailable:
        "Impossible d'ouvrir le clip {{position}}. Utilise la videoUrl exacte d'un clip créé ou importé ici.",
      notVideo:
        "Le clip {{position}} n'est pas un fichier vidéo lisible par cet outil. Utilise des clips MP4.",
      stillImage:
        "Le clip {{position}} est une image fixe, pas une vidéo. Transforme d'abord chaque image en clip avec image_audio_to_video, puis assemble les clips.",
      tooLong:
        "La vidéo finale durerait {{minutes}} minutes. La limite est de {{limit}} minutes.",
      tooLarge:
        "Les clips dépassent {{limit}} Mo au total. Assemble moins de clips à la fois.",
      ffmpegMissing:
        "L'assemblage vidéo n'est pas encore configuré sur ce serveur (ffmpeg manque).",
      joinFailed:
        "Les clips n'ont pas pu être assemblés. Réessaie ou assemble moins de clips.",
      storeFailed: "La vidéo finale n'a pas pu être enregistrée. Réessaie.",
    },
    success: {
      title: "Vidéo assemblée",
      description: "Tes clips ne forment plus qu'une vidéo.",
    },
  },
  widget: {
    clips: "{{count}} clips",
    duration: "{{minutes}}:{{seconds}}",
    free: "Gratuit",
    download: "Télécharger",
    joining: "Assemblage de tes clips...",
    copied: "Assemblé sans réencodage",
    reencoded: "Réencodé en H.264 + AAC",
  },
};
