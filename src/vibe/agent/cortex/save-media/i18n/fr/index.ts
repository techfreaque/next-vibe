import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  post: {
    title: "Garder un média dans Cortex",
    titleShort: "Garder dans Cortex",
    description:
      "Gardez une image, une vidéo ou un enregistrement pour de bon, même si vous supprimez la discussion.",
    aiDescription:
      "Conserve pour de bon un fichier généré ou importé. /gens/ et /uploads/ sont des collections automatiques liées aux chats : supprimer un chat supprime ses médias. Cet outil stocke une copie indépendante du fichier et écrit un fichier Cortex qui l'affiche (dossier par défaut /documents/media/). Supprimer le chat plus tard ne touche pas à la copie. Passe source : un chemin /gens/ ou /uploads/ issu de cortex-list, ou l'URL exacte du fichier stocké (imageUrl, audioUrl, videoUrl) d'un fichier créé ou importé ici. path optionnel : l'emplacement du fichier Cortex, sous /documents/ ou /memories/, terminé par .md. title optionnel. Indisponible dans les chats incognito. Renvoie path, link (à mettre dans une note pour désigner le fichier ; il reste valable après un déplacement ou un nouveau nom) et mediaUrl (mediaUrl sert d'entrée aux autres outils média). Copiez les chemins de fichier caractère par caractère depuis un imageUrl, videoUrl, audioUrl ou fileUrl affiché ; ne tapez ni ne reconstituez jamais un ID de fichier. Utilise le chemin Cortex pour supprimer la copie. Pour vérifier avant de la supprimer, lance cortex-preview avec change=delete.",
    dynamicTitle: "Enregistré dans {{path}}",
    status: {
      loading: "Enregistrement...",
      done: "Enregistré",
    },
    tags: {
      cortex: "Cortex",
    },
    fields: {
      source: {
        label: "Fichier à garder",
        description:
          "Un chemin /gens/ ou /uploads/, ou l'URL stockée d'un de tes fichiers",
        placeholder: "/gens/images/2026-12/red-fox-...md",
      },
      path: {
        label: "Enregistrer sous",
        description:
          "Fichier Cortex sous /documents/ ou /memories/. Vide : /documents/media/<name>.md",
        placeholder: "/documents/media/red-fox.md",
      },
      title: {
        label: "Titre",
        description:
          "Titre du fichier Cortex. Vide : le prompt ou le nom du fichier",
      },
    },
    submitButton: {
      label: "Garder dans Cortex",
      loadingText: "Enregistrement...",
    },
    response: {
      path: { content: "Chemin Cortex" },
      link: { content: "Lien pour les notes" },
      mediaUrl: { content: "Adresse du média" },
      mimeType: { content: "Type" },
      size: { text: "Taille" },
    },
    errors: {
      validation: {
        title: "Vérifie la saisie",
        description:
          "Donne un chemin /gens/ ou /uploads/, ou une URL de fichier stocké",
      },
      network: { title: "Hors ligne", description: "Serveur injoignable" },
      unauthorized: {
        title: "Non connecté",
        description: "Connecte-toi d'abord",
      },
      forbidden: {
        title: "Non autorisé",
        description: "Ce fichier ne peut pas être enregistré dans ton Cortex",
      },
      notFound: {
        title: "Fichier introuvable",
        description: "Le fichier n'existe pas ou ne t'appartient pas",
      },
      server: {
        title: "Erreur serveur",
        description: "L'enregistrement a échoué",
      },
      unknown: { title: "Erreur", description: "Un problème est survenu" },
      unsavedChanges: {
        title: "Modifications non enregistrées",
        description: "Enregistre ou annule d'abord",
      },
      conflict: {
        title: "Nom déjà pris",
        description: "Un fichier Cortex existe déjà à ce chemin",
      },
      sourceNotFound:
        "Fichier introuvable. Utilise un chemin /gens/ ou /uploads/ issu de cortex-list, ou l'URL exacte d'un fichier que tu as créé ou importé.",
      incognito:
        "Les médias incognito ne sont jamais stockés dans ton compte. Ouvre le fichier dans un chat normal pour le garder.",
      tooLarge: "Le fichier dépasse {{limit}} Mo.",
      destinationNotWritable:
        "Enregistre le fichier sous /documents/ ou /memories/, par exemple /documents/media/name.md.",
      destinationExists:
        "{{path}} existe déjà. Choisis un autre chemin ou laisse le champ vide.",
      storeFailed: "La copie n'a pas pu être stockée. Réessaie.",
    },
    success: {
      title: "Gardé dans Cortex",
      description: "Le fichier reste même si son chat est supprimé",
    },
    widget: {
      deleteHint:
        "Utilise le chemin Cortex pour supprimer la copie. Pour vérifier avant de la supprimer, lance cortex-preview avec change=delete.",
      keptHint:
        "Cette copie est à toi : supprimer le chat d'origine ne l'efface pas.",
      open: "Ouvrir dans Cortex",
    },
  },
};
