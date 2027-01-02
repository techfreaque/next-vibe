import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tags: {
    audio: "Audio",
    concat: "Assemblage",
    ai: "IA",
  },
  post: {
    title: "Assembler des clips audio",
    titleShort: "Assembler l'audio",
    dynamicTitle: "Assembler {{count}} clips",
    description:
      "Réunis plusieurs extraits MP3 en un seul fichier, pour un livre audio ou une longue histoire. Gratuit.",
    aiDescription:
      "Assemble 2 à 50 clips MP3 en un seul fichier MP3, dans l'ordre donné. Pratique pour réunir plusieurs passages de synthèse vocale en un livre audio ou une histoire. Passe audioUrls : les valeurs audioUrl exactes de clips créés ici ou importés par cet utilisateur (ou un lien https public ; les fichiers d'autres personnes sont refusés). Tous les clips doivent avoir la même fréquence d'échantillonnage et le même nombre de canaux, ce qui est toujours le cas avec une même voix. Gratuit. Renvoie audioUrl, durationSeconds et clipCount. Copiez les chemins de fichier caractère par caractère depuis un imageUrl, videoUrl, audioUrl ou fileUrl affiché ; ne tapez ni ne reconstituez jamais un ID de fichier.",
    form: {
      title: "Assembler l'audio",
      description: "Colle les liens des clips dans l'ordre de lecture",
    },
    audioUrls: {
      label: "Clips dans l'ordre de lecture",
      description:
        "Un lien MP3 par ligne, le premier clip en haut. Uniquement tes clips : fichiers créés ou importés dans tes chats ou le studio. Un lien https public fonctionne aussi.",
      placeholder: "/api/en-GLOBAL/vibe/agent/chat/threads/files/...mp3",
    },
    backButton: {
      label: "Retour",
    },
    submitButton: {
      label: "Assembler les clips",
      loadingText: "Assemblage...",
    },
    response: {
      audioUrl: "Fichier assemblé",
      durationSeconds: "Durée en secondes",
      clipCount: "Clips assemblés",
    },
    errors: {
      validation_failed: {
        title: "Vérifie tes clips",
        description: "Indique entre 2 et 50 liens de clips.",
      },
      network_error: {
        title: "Erreur réseau",
        description: "Impossible de joindre le serveur.",
      },
      unauthorized: {
        title: "Connexion requise",
        description: "Connecte-toi pour assembler des clips audio.",
      },
      forbidden: {
        title: "Non autorisé",
        description: "Tu n'as pas accès à cet outil.",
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
        "Impossible d'ouvrir le clip {{position}}. Utilise l'audioUrl exact d'un clip créé ou importé ici.",
      notMp3:
        "Le clip {{position}} n'est pas un fichier MP3. Seuls les clips MP3 peuvent être assemblés.",
      formatMismatch:
        "Le clip {{position}} est en {{found}}, le clip 1 en {{expected}}. Assemble uniquement des clips au même format, par exemple ceux d'une même voix.",
      tooLong:
        "Le fichier assemblé durerait {{minutes}} minutes. La limite est de {{limit}} minutes.",
      tooLarge:
        "Les clips dépassent {{limit}} Mo au total. Assemble moins de clips à la fois.",
      storeFailed: "Le fichier assemblé n'a pas pu être enregistré. Réessaie.",
    },
    success: {
      title: "Audio assemblé",
      description: "Tes clips forment maintenant un seul fichier.",
    },
  },
  widget: {
    format: "{{rate}} Hz, {{channels}}",
    mono: "mono",
    stereo: "stéréo",
    clips: "{{count}} clips",
    duration: "{{minutes}}:{{seconds}}",
    free: "Gratuit",
    download: "Télécharger",
    joining: "Assemblage de tes clips...",
  },
};
