import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  category: "Notifications",
  tags: {
    notifications: "notifications",
    list: "liste",
    unread: "non lues",
    read: "lues",
  },
  enums: {
    type: {
      paymentRunApproval: "Lot de paiement à approuver",
      taskComplete: "Tâche terminée",
      taskFailed: "Tâche échouée",
      earning: "Gain",
      dreamerResult: "Résultat Dreamer",
      creditLow: "Crédits bas",
      system: "Système",
      contractNotice: "Préavis à donner",
      contractEnding: "Contrat bientôt terminé",
      waitsForApproval: "En attente d’accord",
      paymentRunReturned: "Lot de paiement renvoyé",
    },
  },
  templates: {
    paymentRunApproval: {
      body: "Vérifiez montants et comptes, puis approuvez ou renvoyez-le.",
      title: "Le lot {{name}} vous attend",
    },
    taskComplete: {
      title: "{{name}} est terminé",
      body: "Votre tâche en arrière-plan est terminée. Ouvrez le résultat.",
    },
    taskFailed: {
      title: "{{name}} a échoué",
      body: "Votre tâche en arrière-plan a rencontré une erreur. Ouvrez-la pour en voir la cause.",
    },
    earning: {
      title: "Vous avez gagné {{amount}} crédits",
      body: "Commission sur le paiement de votre filleul du {{date}}. Vous pouvez la dépenser.",
    },
    dreamerResult: {
      title: "{{name}} a un résultat",
      body: "Votre exécution Dreamer est terminée.",
    },
    creditLow: {
      title: "Vos crédits s'épuisent",
      body: "Il vous reste {{amount}} crédits. Rechargez avant que votre prochaine exécution ne bloque.",
    },
    system: {
      title: "{{name}}",
      body: "",
    },
    contractNotice: {
      title: "{{name}} : date limite de préavis",
      body: "Il vous reste {{amount}} jours pour résilier, renégocier ou laisser le contrat se renouveler.",
    },
    contractEnding: {
      title: "{{name}} se termine bientôt",
      body: "La date limite de préavis est passée. Le contrat se termine dans {{amount}} jours.",
    },
    waitsForApproval: {
      title: "{{name}} attend votre accord",
      body: "Une tâche en arrière-plan veut utiliser un outil. Ouvrez la discussion, puis autorisez ou refusez.",
    },
    fallbackTaskName: "Tâche en arrière-plan",
    paymentRunReturned: {
      title: "Le lot {{name}} vous revient",
      body: "Modifiez ce qu'il faut et renvoyez-le. {{note}}",
    },
  },
  list: {
    get: {
      title: "Notifications",
      titleShort: "Notifications",
      description:
        "Les avis sur votre travail et votre compte. Les non lus les plus récents s’affichent en premier.",
      emptyTitle: "Aucune notification",
      emptyHint: "Les nouveaux avis apparaîtront ici.",
      markAllRead: "Tout marquer comme lu",
      unread: "Non lues",
      search: "Rechercher des notifications",
      status: "État de lecture",
      inboxUnread: "Non lues dans toute la boîte",
      group: "Type de notification",
      teamUnread: "Travail d’équipe non lu",
      team: "Travail d’équipe",
      technical: "Avis techniques",
      markAllConfirm:
        "Marquer comme lues toutes les notifications de votre boîte, y compris celles qui ne sont pas affichées ici ?",
      cancel: "Annuler",
      markedAll: "Toutes les notifications sont marquées comme lues",
      response: {
        notifications: {
          id: "ID",
          type: "Type",
          title: "Titre",
          body: "Message",
          link: "Lien",
          read: "État de lecture",
          readState: "Lue",
          createdAt: "Reçue le",
        },
        unreadCount: "Non lues",
      },
    },
  },
  record: {
    title: "Notification",
    description: "Lisez l’avis et ouvrez l’élément lié.",
    openResult: "Ouvrir l’élément lié",
    openContract: "Ouvrir le contrat",
  },
  unreadCount: {
    get: {
      title: "Nombre de notifications non lues",
      titleShort: "Non lues",
      description:
        "Le nombre de notifications que vous n'avez pas encore ouvertes.",
      response: {
        unreadCount: "Notifications non lues",
      },
    },
  },
  read: {
    post: {
      title: "Marquer les notifications comme lues",
      titleShort: "Marquer comme lu",
      description:
        "Marquez une notification, ou toutes, comme lues. Envoyez un id ou all=true.",
      id: {
        label: "ID de la notification",
        description: "La notification à marquer comme lue",
      },
      all: {
        label: "Tout marquer comme lu",
        description: "Vider toute la liste des non lues",
      },
      response: {
        updatedCount: "Marquées comme lues",
      },
      submit: {
        label: "Marquer comme lu",
        loading: "Mise à jour...",
      },
    },
  },
  bell: {
    label: "Notifications",
    empty: "Vous êtes à jour.",
    markAllRead: "Tout marquer comme lu",
    viewAll: "Tout voir",
    loading: "Chargement...",
    unreadBadge: "{{count}} notifications non lues",
  },
  errors: {
    validation: {
      title: "Erreur de validation",
      description: "Envoyez un id de notification, ou all=true",
    },
    network: {
      title: "Erreur réseau",
      description: "Erreur de connexion réseau",
    },
    unauthorized: {
      title: "Non autorisé",
      description: "Connectez-vous pour voir vos notifications",
    },
    forbidden: {
      title: "Accès interdit",
      description: "Accès refusé",
    },
    notFound: {
      title: "Introuvable",
      description: "Notification introuvable",
    },
    serverError: {
      title: "Erreur serveur",
      description: "Une erreur interne du serveur s'est produite",
      detail: "Un problème est survenu de notre côté : {{error}}",
    },
    unknown: {
      title: "Erreur inconnue",
      description: "Une erreur inconnue s'est produite",
    },
    unsavedChanges: {
      title: "Modifications non enregistrées",
      description: "Vous avez des modifications non enregistrées",
    },
    conflict: {
      title: "Conflit",
      description: "Conflit d'état de la notification",
    },
    idOrAllRequired: "Envoyez un id de notification, ou all=true.",
  },
  success: {
    title: "Succès",
    description: "Opération réussie",
  },
};
