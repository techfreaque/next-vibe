import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  get: {
    title: "Rechercher",
    titleShort: "Rechercher des fichiers",
    description:
      "Trouve les fichiers par leur nom, et les documents, souvenirs et skills aussi par leur texte. Les chats se retrouvent par leur titre, les fichiers envoyés par leur nom et par le message qui les accompagnait, pas par leur contenu.",
    dynamicTitle: "Recherche : {{query}}",
    status: {
      loading: "Recherche...",
      done: "Trouvé",
    },
    tags: {
      cortex: "Cortex",
    },
    fields: {
      query: {
        label: "Recherche",
        description: "Ce que vous cherchez",
      },
      path: {
        label: "Dans le dossier",
        description: "Ne chercher qu'ici (par défaut : partout)",
      },
      maxResults: {
        label: "Limite",
        description: "Nombre de résultats (par défaut : 20)",
      },
    },
    submitButton: {
      label: "Rechercher",
      loadingText: "Recherche...",
    },
    noResults: "Aucun résultat",
    response: {
      coverage: { content: "Lu dans cette conversation" },
      query: { content: "Recherché" },
      results: {
        path: { content: "Chemin" },
        name: { content: "Nom" },
        nodeType: { text: "Type" },
        excerpt: { content: "Extrait" },
        score: { text: "Score" },
        updatedAt: { content: "Mis à jour" },
      },
      total: { text: "Trouvés" },
      complete: {
        text: "Complet",
        partial: "D'autres fichiers correspondent",
      },
      searchMode: { text: "Mode" },
    },
    errors: {
      validation: {
        title: "Saisie invalide",
        description: "Vérifiez le texte recherché",
      },
      network: { title: "Hors ligne", description: "Serveur injoignable" },
      unauthorized: {
        title: "Non connecté",
        description: "Connectez-vous d'abord",
      },
      forbidden: {
        title: "Accès refusé",
        description: "Impossible de chercher ici",
      },
      notFound: {
        title: "Introuvable",
        description: "Le dossier n'existe pas",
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
      conflict: { title: "Conflit", description: "Réessayez" },
    },
    success: {
      title: "Terminé",
      description: "Recherche terminée",
    },
  },
};
