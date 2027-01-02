import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  upload: {
    title: "Envoyer un fichier",
    description: "Placer un fichier de l’appareil dans un dossier.",
    folder: "Dossier",
    file: "Fichier",
    tooLarge: "Plus volumineux que la limite",
  },
  post: {
    title: "Écrire un fichier",
    titleShort: "Écrire le fichier",
    description:
      "Enregistre un fichier sous /documents/ ou /memories/. Indiquez le chemin et le contenu.",
    dynamicTitle: "Enregistré : {{path}}",
    plannedTitle: "Enregistrer {{path}}",
    status: {
      loading: "Écriture...",
      done: "Enregistré",
    },
    tags: {
      cortex: "Cortex",
    },
    fields: {
      path: {
        label: "Chemin",
        description:
          "Où enregistrer. Racines françaises : /memoires/, /documents/. Exemple : /documents/notes/idees.md. Remplacez les caractères % et _ par des tirets.",
      },
      content: {
        label: "Contenu",
        description: "Ce qu'il faut écrire (markdown)",
      },
      createParents: {
        label: "Créer les dossiers",
        description: "Créer les dossiers manquants au passage",
      },
    },
    submitButton: {
      label: "Enregistrer",
      loadingText: "Enregistrement...",
    },
    response: {
      path: { content: "Chemin" },
      size: { text: "Taille" },
      created: { text: "Nouveau fichier" },
      updated: { text: "Mis à jour" },
      updatedAt: { content: "Mis à jour" },
      revisionId: { content: "Révision" },
      diff: { content: "Modifications" },
      pinned: { text: "Épinglé" },
      pinFits: { text: "Tient dans le prompt" },
      note: { content: "Note sur l’épinglage" },
      downloadUrl: { content: "Lien de téléchargement" },
      content: { content: "Contenu" },
    },
    errors: {
      invalidFilePath:
        "Utilisez un chemin court avec des dossiers nommés. Évitez les points consécutifs et les caractères de contrôle.",
      pathWildcards: "Remplacez les caractères % du chemin par des tirets.",
      pathNeedsFileName:
        "Ajoutez un nom de fichier au chemin du dossier, par exemple notes.md.",
      skillNotFound:
        "Aucun skill ne porte ce nom de fichier. Créez d'abord le skill avec skill-create, puis écrivez son fichier.",
      outsideWritableRoots:
        "Ce chemin se trouve en dehors des dossiers Cortex modifiables. Écrivez dans {{documentsRoot}} ou {{memoriesRoot}}.",
      readOnlyMount:
        "Ce dossier Cortex est en lecture seule. Écrivez plutôt dans {{documentsRoot}} ou {{memoriesRoot}}.",
      validation: {
        title: "Saisie invalide",
        description: "Vérifiez le chemin et le contenu",
      },
      network: { title: "Hors ligne", description: "Serveur injoignable" },
      unauthorized: {
        title: "Non connecté",
        description: "Connectez-vous d'abord",
      },
      forbidden: {
        title: "Lecture seule",
        description: "Ce chemin est en lecture seule",
      },
      notFound: {
        title: "Dossier manquant",
        description: "Le dossier parent n'existe pas",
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
      conflict: {
        title: "Existe déjà",
        description: "Il y a déjà quelque chose ici",
      },
    },
    success: {
      title: "Enregistré",
      description: "Fichier enregistré",
    },
  },
};
