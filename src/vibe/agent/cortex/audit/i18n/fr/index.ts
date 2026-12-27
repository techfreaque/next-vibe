import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  post: {
    title: "Vérifier tous les fichiers",
    titleShort: "Vérifier",
    description:
      "Vérifier chaque fichier d'un dossier ou de tout Cortex. Le serveur remet le texte des fichiers par lots, garde un résultat par fichier et tient le compte. Renvoyez vos résultats pour recevoir le lot suivant, jusqu'à ce qu'il ne reste rien.",
    tags: { cortex: "Cortex" },
    status: { loading: "Vérification...", done: "Vérifié" },
    fields: {
      path: {
        label: "Dossier",
        description:
          "Dossier à vérifier. / couvre les souvenirs, documents, skills, favoris et tâches. Laissez vide pour reprendre la vérification en cours.",
      },
      findings: {
        label: "Constats",
        description:
          'Une entrée par fichier vérifié. status : "finding" avec ce que vous avez trouvé, ou "clean" s\'il n\'y a rien à signaler.',
      },
      findingsFrom: {
        label: "Constats à partir du numéro",
        description:
          "Relire les constats enregistrés à partir de cette position.",
      },
      restart: {
        label: "Repartir de zéro",
        description:
          "Oublier les constats précédents et tout vérifier à nouveau.",
      },
    },
    state: {
      complete: "Les {{total}} fichiers sont vérifiés.",
      open: "{{done}} fichiers vérifiés sur {{total}}. Encore à faire : {{open}}.",
    },
    view: {
      complete: "Les {{total}} fichiers sont vérifiés",
      open: "{{done}} fichiers vérifiés sur {{total}}",
      findings: "À signaler",
      findingsOfStep: "Relevé à cette étape",
      noFindings: "Rien à signaler.",
      notChecked: "Non vérifiés",
      more: "et {{count}} de plus",
    },
    rejected: {
      empty:
        "Un résultat a besoin d'un texte. S'il n'y a rien à signaler, envoyez status \"clean\".",
      partly: "Lu en partie seulement. Il faut lire le reste d'abord.",
      changed: "Le fichier a changé après la lecture. Il faut le relire.",
      unread: "Pas encore lu dans cette conversation.",
      missing: "Ce fichier n'existe pas dans ce dossier.",
      unreadable: "Le fichier n'a pas pu être lu.",
    },
    next: {
      check:
        "Vérifiez les fichiers ci-dessous, puis appelez {{call}} : une entrée pour chaque fichier, status \"finding\" avec votre texte, ou status \"clean\" s'il n'y a rien à signaler. La réponse apporte les fichiers suivants. Un fichier avec page.next continue à l'appel suivant ; envoyez son résultat une fois que vous l'avez en entier.",
      owed: 'Vous avez déjà le texte de ces fichiers. Il ne manque que ceci : {{call}}, une entrée pour chaque fichier, status "finding" avec votre texte, ou status "clean" s\'il n\'y a rien à signaler. Si un texte n\'est plus sous vos yeux, relisez-le avec {{read}}.',
      complete:
        "Tous les fichiers sont vérifiés. Répondez maintenant à l'utilisateur : ce que vous avez trouvé et ce qui en découle. L'utilisateur peut ouvrir la vérification dans le chat et voir chaque point relevé.",
      unreadable:
        "Les fichiers restants sont illisibles. Dites à l'utilisateur lesquels et répondez avec ce que vous avez.",
    },
    response: {
      filesDone: { content: "Vérifiés" },
      filesTotal: { content: "Fichiers" },
      complete: { text: "Tout est vérifié" },
      note: { content: "État" },
      next: { content: "Étape suivante" },
      content: { content: "Texte" },
      file: { content: "Fichier" },
      read: { text: "Lu" },
      reason: { content: "Raison" },
      finding: { content: "Constat" },
    },
    errors: {
      onlyInChat: "La vérification se fait uniquement dans une conversation.",
      notCounted:
        "Ce dossier n'est pas compté. Choix possibles : /, /memories, /documents, /skills, /favorites ou /tasks.",
      validation: {
        title: "Demande invalide",
        description: "Vérifiez le dossier et les constats",
      },
      network: {
        title: "Pas de connexion",
        description:
          "Les constats n'ont pas été enregistrés. Vérifiez votre connexion.",
      },
      unauthorized: {
        title: "Connectez-vous",
        description: "Connectez-vous pour vérifier vos fichiers",
      },
      forbidden: {
        title: "Non autorisé",
        description: "Vous ne pouvez pas vérifier ces fichiers",
      },
      notFound: {
        title: "Introuvable",
        description: "Ce dossier n'existe pas",
      },
      server: {
        title: "Non enregistré",
        description: "Le serveur n'a pas pu enregistrer les constats",
      },
      unknown: {
        title: "Non enregistré",
        description: "Une erreur inattendue s'est produite",
      },
      unsavedChanges: {
        title: "Modifications non enregistrées",
        description: "Enregistrez ou annulez d'abord vos modifications",
      },
      conflict: { title: "Conflit", description: "Réessayez" },
    },
    success: {
      title: "Enregistré",
      description: "Les constats restent avec cette conversation",
    },
  },
};
