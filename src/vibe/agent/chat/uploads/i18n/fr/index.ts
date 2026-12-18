import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  category: "IA",
  tags: {
    uploads: "Envois",
  },
  start: {
    title: "Démarrer un gros envoi",
    description:
      "Envoie une vidéo ou un audio trop lourd pour un seul message.",
    container: {
      title: "Démarrer un gros envoi",
      description:
        "Envoie une vidéo ou un audio trop lourd pour un seul message.",
    },
    threadId: {
      label: "ID du chat",
      description: "Chat auquel le fichier est destiné.",
    },
    rootFolderId: {
      label: "Dossier racine",
      description:
        "Dossier du chat. Les envois en navigation privée appartiennent à ce navigateur.",
    },
    filename: {
      label: "Nom du fichier",
      description: "Nom du fichier choisi.",
    },
    mimeType: {
      label: "Type de fichier",
      description: "Type MIME du fichier.",
      validation:
        "Seuls les fichiers vidéo et audio passent par le gros envoi.",
    },
    size: {
      label: "Taille en octets",
      description: "Taille exacte du fichier.",
      validation: "Le fichier dépasse la limite d'envoi.",
    },
    response: {
      uploadToken: "Jeton d'envoi",
      partSize: "Octets par partie",
      partCount: "Nombre de parties",
    },
    success: {
      title: "Envoi démarré",
      description: "Les parties suivent.",
    },
    errors: {
      validation: {
        title: "Envoi invalide",
        description: "Vérifiez le fichier et réessayez.",
      },
      network: {
        title: "Connexion perdue",
        description: "L'envoi a été interrompu. Réessayez.",
      },
      unauthorized: {
        title: "Non connecté",
        description: "Connectez-vous ou rechargez la page, puis réessayez.",
      },
      forbidden: {
        title: "Non autorisé",
        description: "Cet envoi appartient à quelqu'un d'autre.",
      },
      notFound: {
        title: "Envoi introuvable",
        description: "Recommencez l'envoi.",
      },
      server: {
        title: "Échec de l'envoi",
        description: "Le stockage a refusé le fichier. Réessayez.",
      },
      unknown: {
        title: "Échec de l'envoi",
        description: "Un problème est survenu. Réessayez.",
      },
      unsavedChanges: {
        title: "Modifications non enregistrées",
        description: "Terminez ou annulez d'abord l'envoi.",
      },
      conflict: {
        title: "Conflit d'envoi",
        description: "Cet envoi est déjà terminé. Lancez-en un nouveau.",
      },
    },
  },
  part: {
    title: "Envoyer une partie",
    description: "Enregistre une partie d'un gros envoi.",
    container: {
      title: "Envoyer une partie",
      description: "Enregistre une partie d'un gros envoi.",
    },
    uploadToken: {
      label: "Jeton d'envoi",
      description: "Jeton signé de l'étape de départ.",
    },
    partNumber: {
      label: "Numéro de partie",
      description: "Position de cette partie, à partir de 1.",
    },
    chunk: {
      label: "Données de la partie",
      description: "Les octets de cette partie.",
      validation: "La partie est vide ou dépasse la taille autorisée.",
    },
    response: {
      etag: "Somme de contrôle de la partie",
    },
    success: {
      title: "Partie enregistrée",
      description: "Partie enregistrée.",
    },
    errors: {
      validation: {
        title: "Envoi invalide",
        description: "Vérifiez le fichier et réessayez.",
      },
      network: {
        title: "Connexion perdue",
        description: "L'envoi a été interrompu. Réessayez.",
      },
      unauthorized: {
        title: "Non connecté",
        description: "Connectez-vous ou rechargez la page, puis réessayez.",
      },
      forbidden: {
        title: "Non autorisé",
        description: "Cet envoi appartient à quelqu'un d'autre.",
      },
      notFound: {
        title: "Envoi introuvable",
        description: "Recommencez l'envoi.",
      },
      server: {
        title: "Échec de l'envoi",
        description: "Le stockage a refusé le fichier. Réessayez.",
      },
      unknown: {
        title: "Échec de l'envoi",
        description: "Un problème est survenu. Réessayez.",
      },
      unsavedChanges: {
        title: "Modifications non enregistrées",
        description: "Terminez ou annulez d'abord l'envoi.",
      },
      conflict: {
        title: "Conflit d'envoi",
        description: "Cet envoi est déjà terminé. Lancez-en un nouveau.",
      },
    },
  },
  complete: {
    title: "Terminer le gros envoi",
    description: "Assemble les parties en un seul fichier enregistré.",
    container: {
      title: "Terminer le gros envoi",
      description: "Assemble les parties en un seul fichier enregistré.",
    },
    uploadToken: {
      label: "Jeton d'envoi",
      description: "Jeton signé de l'étape de départ.",
    },
    parts: {
      label: "Parties",
      description: "Chaque numéro de partie avec sa somme de contrôle.",
    },
    response: {
      fileUrl: "Lien du fichier",
      fileId: "ID du fichier",
      filename: "Nom du fichier",
      mimeType: "Type de fichier",
      size: "Taille en octets",
    },
    success: {
      title: "Envoi terminé",
      description: "Le fichier peut être joint.",
    },
    errors: {
      validation: {
        title: "Envoi invalide",
        description: "Vérifiez le fichier et réessayez.",
      },
      network: {
        title: "Connexion perdue",
        description: "L'envoi a été interrompu. Réessayez.",
      },
      unauthorized: {
        title: "Non connecté",
        description: "Connectez-vous ou rechargez la page, puis réessayez.",
      },
      forbidden: {
        title: "Non autorisé",
        description: "Cet envoi appartient à quelqu'un d'autre.",
      },
      notFound: {
        title: "Envoi introuvable",
        description: "Recommencez l'envoi.",
      },
      server: {
        title: "Échec de l'envoi",
        description: "Le stockage a refusé le fichier. Réessayez.",
      },
      unknown: {
        title: "Échec de l'envoi",
        description: "Un problème est survenu. Réessayez.",
      },
      unsavedChanges: {
        title: "Modifications non enregistrées",
        description: "Terminez ou annulez d'abord l'envoi.",
      },
      conflict: {
        title: "Conflit d'envoi",
        description: "Cet envoi est déjà terminé. Lancez-en un nouveau.",
      },
    },
  },
  errors: {
    fileTypeNotAllowed:
      "Impossible de joindre un fichier de type {{fileType}}.",
    storageFailed: "Le stockage a refusé le fichier. Réessayez.",
    partMismatch:
      "Une partie du fichier est arrivée avec une mauvaise taille. Renvoyez le fichier.",
    partsIncomplete:
      "Toutes les parties du fichier ne sont pas arrivées. Renvoyez le fichier.",
    sessionExpired: "Cet envoi a expiré. Renvoyez le fichier.",
    sessionInvalid: "Cet envoi n'est pas valide. Renvoyez le fichier.",
    uploadInterrupted:
      "L'envoi du fichier n'a pas abouti. Vérifiez votre connexion et renvoyez.",
  },
};
