import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  title: "Cortex",
  backToChat: "Retour au chat",
  description:
    "La mémoire persistante de votre IA. Fichiers, documents, fils, compétences : parcourez, modifiez, supprimez.",
  openFullPage: "Ouvrir en pleine page",
  signIn: {
    title: "Votre IA se souvient. Dès qu'elle vous connaît.",
    description:
      "Cortex est la mémoire de votre IA, d'un chat à l'autre. Connectez-vous pour voir ce qu'elle sait et la façonner.",
    logIn: "Se connecter",
    signUp: "Créer un compte gratuit",
  },
  modal: {
    title: "Cortex",
    description: "Parcourez et gérez la mémoire persistante de votre IA.",
  },
  workspace: {
    explorer: "Explorateur",
    searchTab: "Recherche",
    filterPlaceholder: "Filtrer par nom de fichier",
    refresh: "Actualiser",
    loading: "Chargement",
    emptyFolder: "Dossier vide",
    loadFailed: "Impossible de charger ce dossier",
    retry: "Réessayer",
    noFilterMatch:
      "Aucun fichier chargé ne correspond. Ouvrez d'autres dossiers ou cherchez dans le contenu.",
    showTree: "Afficher l'arborescence",
    hideTree: "Masquer l'arborescence",
    quickOpen: "Aller au fichier",
    quickOpenPlaceholder: "Tapez un nom de fichier",
    quickOpenEmpty: "Aucun fichier trouvé",
    quickOpenOpenFiles: "Fichiers ouverts",
    quickOpenFiles: "Fichiers",
    quickOpenSearch: 'Chercher "{{query}}" dans le contenu',
    emptyTitle: "Aucun fichier ouvert",
    emptyMessage:
      "Choisissez un fichier dans l'arborescence ou appuyez sur {{shortcut}} pour y aller directement.",
    newFile: "Nouveau fichier",
    newFileTitle: "Chemin du nouveau fichier",
    newFileMessage:
      "Les souvenirs ({{memories}}) sont ce que votre IA sait de vous et utilise dans chaque chat. Les documents ({{documents}}) sont vos notes et fichiers de projet. Saisissez un chemin dans l'un des deux.",
    newFileInvalid:
      "Le chemin doit être un fichier dans {{memories}} ou {{documents}}.",
    newFileFailed: "Impossible de créer le fichier : {{message}}",
    newFileCreate: "Créer",
    cancel: "Annuler",
    delete: "Supprimer",
    deleteTitle: "Supprimer {{name}} ?",
    deleteMessage:
      "Le fichier part à la corbeille et votre IA ne le voit plus. Vous pouvez l'y récupérer.",
    deleteFailed: "Suppression impossible : {{message}}",
    emptyGuide:
      "Les souvenirs sont ce que votre IA retient de vous dans chaque chat. Les documents sont vos notes et fichiers de projet. Les fils, skills, envois et les autres dossiers viennent de vos chats et restent en lecture seule ici. Créez un fichier dans {{memories}} ou {{documents}} pour ajouter vos propres contenus.",
    save: "Enregistrer",
    saving: "Enregistrement",
    saveFailed: "Non enregistré : {{message}}",
    readOnly: "Lecture seule",
    readOnlyHint:
      "Généré à partir de vos chats, compétences ou tâches. Modifiez-le à la source.",
    unsaved: "Modifications non enregistrées",
    closeTab: "Fermer {{name}}",
    discardTitle: "Abandonner les modifications de {{name}} ?",
    discardMessage:
      "Tout ce qui a changé depuis le dernier enregistrement sera perdu.",
    discard: "Abandonner",
    keepEditing: "Continuer",
    stats: "{{lines}} lignes, {{size}}",
    history: "Historique",
    closeHistory: "Fermer l'historique",
    restoreDiff: "Ce qu'une restauration change dans le fichier actuel",
    changeDiff: "Ce qu'a fait cette modification",
    noDiff: "Aucune différence",
    diffTruncated: "Diff long, raccourci.",
    unsavedBeforeRestore:
      "Enregistrez ou abandonnez vos modifications avant de restaurer une version.",
    searchPlaceholder: "Chercher dans les noms et le contenu",
    searchHint:
      "Appuyez sur Entrée pour rechercher des noms de fichiers, du texte dans vos documents et du texte dans les fichiers envoyés compatibles.",
    searchNoResults: "Aucun résultat",
    searchFailed: "Échec de la recherche : {{message}}",
    fileFailed: "Impossible d'ouvrir ce fichier",
  },
};
