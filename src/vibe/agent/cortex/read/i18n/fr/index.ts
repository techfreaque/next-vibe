import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  get: {
    title: "Lire un fichier",
    titleShort: "Lire le fichier",
    description:
      "Ouvrez n'importe lequel de vos fichiers : notes, discussions, souvenirs, skills ou tâches.",
    aiDescription:
      "Ouvre n'importe quel fichier : vos notes, fils, mémoires, compétences ou tâches. Liens de téléchargement : présente toujours chaque lien comme un lien markdown [nom du fichier](url), jamais entre accents graves ni dans un bloc de code. Le lien fonctionne dans le navigateur connecté de l'utilisateur (cookie), au clic ou dans un nouvel onglet ; il n'est pas prévu pour les outils fetch ni d'autres sessions.",
    dynamicTitle: "Lecture de {{path}}",
    status: {
      loading: "Lecture...",
      done: "Chargé",
    },
    tags: {
      cortex: "Cortex",
    },
    fields: {
      path: {
        label: "Chemin",
        description:
          "Quel fichier. Racines françaises : /memoires/, /documents/. Exemple : /documents/notes/idees.md. Toujours le chemin complet d'un fichier depuis la racine, jamais un dossier (utilisez cortex-list pour les dossiers) ni le seul nom du fichier.",
      },
      startLine: {
        label: "Ligne de départ",
        description:
          "La lecture commence à cette ligne. La première porte le numéro 1.",
      },
      startByte: {
        label: "Octet de départ",
        description:
          "Utilisez l’octet de départ indiqué sur la page précédente pour reprendre dans une ligne.",
      },
      maxLines: {
        label: "Lignes max",
        description:
          "Nombre maximal de lignes. Laissez ce champ vide pour voir un fichier court en entier.",
      },
      endLine: {
        label: "Ligne de fin",
        description:
          "Lire jusqu'à cette ligne incluse. À utiliser à la place de maxLines.",
      },
      query: {
        label: "Chercher dans le fichier",
        description:
          "N'affiche que les passages qui correspondent à ce texte ou à cette regex.",
      },
      download: {
        label: "Télécharger",
        description: "Renvoie le fichier lui-même au lieu de l'afficher",
      },
    },
    submitButton: {
      label: "Lire",
      loadingText: "Lecture...",
    },
    download: {
      label: "Télécharger le fichier",
    },
    missingDownload: {
      title: "Fichier introuvable",
      description: "Aucun fichier à l'emplacement {{path}}.",
      filesHeading: "Fichiers dans {{folder}} :",
      noFiles: "Le dossier {{folder}} ne contient aucun fichier.",
      openCortex: "Ouvrir Cortex",
    },
    emptyFile: "Ce fichier est vide.",
    query: {
      matched:
        'Uniquement les passages qui correspondent à "{{query}}", les meilleurs d\'abord. Retirez query pour lire le fichier.',
      noMatch:
        'Rien ne correspond à "{{query}}". Voici le fichier sans la recherche.',
    },
    resolvedByName:
      "Aucun fichier à {{requested}}. Le seul fichier de ce nom est {{path}}, affiché ici. Utilise désormais ce chemin complet.",
    partial: {
      tooLarge:
        "Le fichier est plus long que ce qui est affiché : ce n’est que le début. Lisez la suite avec une commande, par exemple sed -n ou tail.",
      notText:
        "Ce fichier n’est pas du texte UTF-8 : certains caractères s’affichent mal. Il ne peut pas être modifié ici.",
    },
    response: {
      coverage: { content: "Lu dans cette conversation" },
      path: { content: "Chemin" },
      content: { content: "Contenu" },
      size: { text: "Taille" },
      truncated: { text: "Tronqué" },
      page: { content: "Limites de la page", next: "Poursuivre la lecture" },
      totalLines: { text: "Lignes" },
      readonly: { text: "Lecture seule" },
      pinned: { text: "Épinglé" },
      pinFits: { text: "Tient dans le prompt" },
      nodeType: { text: "Type" },
      updatedAt: { content: "Mis à jour" },
      lastChange: { content: "Dernière modification par" },
      link: { content: "Lien pour les notes" },
      links: { content: "Fichiers liés" },
      usedIn: { content: "Utilisé dans" },
      downloadUrl: { content: "Lien de téléchargement" },
      note: { content: "Remarque" },
    },
    archive: {
      missingFile: "NON-INCLUS.txt",
      missing:
        "Ces fichiers n'ont pas pu être lus et ne sont pas dans ce zip :",
    },
    errors: {
      endBeforeStart:
        "endLine {{endLine}} se trouve avant startLine {{startLine}}. Envoie un endLine égal ou postérieur à startLine, ou utilise maxLines.",
      isDirectory:
        "{{path}} est un dossier. Affichez ses fichiers avec cortex-list, puis lisez-en un.",
      pathEncoding:
        "Copiez le chemin du fichier depuis cortex-list. Gardez les espaces et évitez les codes URL comme %20.",
      isDirectoryNoList:
        "{{path}} est un dossier. Lisez l'un de ses fichiers avec son chemin complet.",
      pathEncodingNoList:
        "Utilisez le chemin du fichier tel qu'il est écrit : gardez les espaces et retirez les codes URL comme %20.",
      validation: {
        title: "Saisie invalide",
        description: "Vérifiez le chemin",
      },
      network: { title: "Hors ligne", description: "Serveur injoignable" },
      unauthorized: {
        title: "Non connecté",
        description: "Connectez-vous d'abord",
      },
      forbidden: {
        title: "Accès refusé",
        description: "Vous ne pouvez pas lire ceci",
      },
      notFound: {
        title: "Introuvable",
        description: "Rien à ce chemin",
        noMatch:
          "Aucun fichier à {{path}}, et aucun fichier nommé {{name}}. Appelle cortex-list avec le chemin {{folder}} pour voir ce qu'il contient, puis lis le chemin exact.",
        noMatchNoList:
          "Aucun fichier à {{path}}, et aucun fichier nommé {{name}}. Demande le chemin exact ou une copie du fichier.",
        nearbyFiles:
          "Aucun fichier à l’emplacement {{path}}. Fichiers existants dans les dossiers voisins. Si l’un est celui que vous cherchez, lisez-le avec son chemin exact :\n{{files}}",
        candidates:
          "Aucun fichier à {{path}}. Fichiers nommés {{name}} : {{candidates}}. Relis avec le chemin complet du fichier voulu.",
      },
      server: {
        title: "Erreur serveur",
        description: "Quelque chose a planté",
      },
      unknown: { title: "Erreur", description: "Une erreur s'est produite" },
      unsavedChanges: {
        title: "Modifications non enregistrées",
        description: "Enregistrez ou annulez d'abord",
      },
      conflict: { title: "Conflit", description: "Versions différentes" },
    },
    success: {
      title: "C'est bon",
      description: "Fichier chargé",
    },
  },
};
