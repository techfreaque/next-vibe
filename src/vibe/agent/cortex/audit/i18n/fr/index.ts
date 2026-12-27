import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  post: {
    title: "Vérifier tous les fichiers",
    titleShort: "Vérifier",
    description: "Vérifie chaque fichier d'un dossier ou de tout Cortex. Le serveur liste les fichiers, garde un constat par fichier et tient le compte. Lire le fichier en entier, envoyer le constat, puis recommencer jusqu'au dernier.",
    tags: { cortex: "Cortex" },
    status: { loading: "Vérification...", done: "Vérifié" },
    fields: {
      path: { label: "Dossier", description: "Dossier à vérifier. / comprend souvenirs, documents, compétences, favoris et tâches." },
      findings: { label: "Constats", description: "Une entrée par fichier lu en entier : son chemin et le constat." },
      findingsFrom: { label: "Constats à partir du numéro", description: "Relire les constats enregistrés à partir de cette position." },
      restart: { label: "Repartir de zéro", description: "Oublier les constats précédents et tout vérifier à nouveau." },
    },
    state: { complete: "Les {{total}} fichiers sont vérifiés.", open: "{{done}} fichiers vérifiés sur {{total}}. Encore à faire : {{open}}." },
    rejected: { partly: "Lu en partie seulement. Il faut lire le reste d'abord.", changed: "Le fichier a changé après la lecture. Il faut le relire.", unread: "Pas encore lu dans cette conversation.", missing: "Ce fichier n'existe pas dans ce dossier." },
    response: {
      filesDone: { content: "Vérifiés" },
      filesTotal: { content: "Fichiers" },
      complete: { text: "Tout est vérifié" },
      note: { content: "État" },
      file: { content: "Fichier" },
      read: { text: "Lu" },
      reason: { content: "Raison" },
      finding: { content: "Constat" },
    },
    errors: {
      onlyInChat: "La vérification se fait uniquement dans une conversation.",
      notCounted: "Ce dossier n'est pas compté. Choix possibles : /, /memories, /documents, /skills, /favorites ou /tasks.",
      validation: { title: "Demande invalide", description: "Vérifiez le dossier et les constats" },
      network: { title: "Pas de connexion", description: "Les constats n'ont pas été enregistrés. Vérifiez votre connexion." },
      unauthorized: { title: "Connectez-vous", description: "Connectez-vous pour vérifier vos fichiers" },
      forbidden: { title: "Non autorisé", description: "Vous ne pouvez pas vérifier ces fichiers" },
      notFound: { title: "Introuvable", description: "Ce dossier n'existe pas" },
      server: { title: "Non enregistré", description: "Le serveur n'a pas pu enregistrer les constats" },
      unknown: { title: "Non enregistré", description: "Une erreur inattendue s'est produite" },
      unsavedChanges: { title: "Modifications non enregistrées", description: "Enregistrez ou annulez d'abord vos modifications" },
      conflict: { title: "Conflit", description: "Réessayez" },
    },
    success: { title: "Enregistré", description: "Les constats restent avec cette conversation" },
  },
};
