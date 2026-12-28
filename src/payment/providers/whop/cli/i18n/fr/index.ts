import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  title: "Écoute des événements du bac à sable Whop",
  titleShort: "Écoute des événements du bac à sable Whop",
  description: "Transmet les événements du bac à sable Whop au webhook local.",
  tags: {
    whop: "Whop",
    cli: "CLI",
    webhook: "Webhook",
  },
  form: {
    fields: {
      checkouts: {
        label: "Identifiants de commande",
        description:
          "Récupérez seulement les commandes indiquées, séparées par des virgules.",
      },
      command: {
        label: "Commande",
      },
      events: {
        label: "Types d’événements",
        description:
          "Liste facultative d’événements Whop séparés par des virgules.",
      },
      port: {
        label: "Port local",
        description: "Port du serveur de développement.",
      },
    },
  },
  errors: {
    validation: {
      title: "Options non valides",
      description:
        "Indiquez les types d’événements Whop pris en charge, séparés par des virgules.",
    },
    network: {
      title: "Échec de la connexion",
      description:
        "Impossible d’interroger le bac à sable Whop (HTTP {{status}}).",
    },
    unauthorized: {
      title: "Connexion requise",
      description:
        "Utilisez un serveur de développement et les identifiants du bac à sable Whop.",
    },
    forbidden: {
      title: "Accès refusé",
      description:
        "Utilisez un serveur de développement et les identifiants du bac à sable Whop.",
    },
    notFound: {
      title: "Écoute indisponible",
      description:
        "Configurez WHOP_SANDBOX_API_KEY et WHOP_SANDBOX_WEBHOOK_SECRET.",
    },
    serverError: {
      title: "Échec de l’écoute",
      description: "Impossible de mettre à jour l’état local de l’écoute Whop.",
    },
    unknown: {
      title: "Erreur inattendue",
      description: "Impossible de mettre à jour l’état local de l’écoute Whop.",
    },
    unsavedChanges: {
      title: "Modifications non enregistrées",
      description: "Écoute terminée",
    },
    conflict: {
      title: "Écoute déjà active",
      description: "Une écoute Whop est déjà active sur le port {{port}}.",
    },
    sandboxOnly:
      "Utilisez un serveur de développement et les identifiants du bac à sable Whop.",
    credentials:
      "Configurez WHOP_SANDBOX_API_KEY et WHOP_SANDBOX_WEBHOOK_SECRET.",
    events:
      "Indiquez les types d’événements Whop pris en charge, séparés par des virgules.",
    running: "Une écoute Whop est déjà active sur le port {{port}}.",
    state: "Impossible de mettre à jour l’état local de l’écoute Whop.",
    account:
      "Impossible de lire le compte du bac à sable Whop (HTTP {{status}}).",
    poll: "Impossible d’interroger le bac à sable Whop (HTTP {{status}}).",
  },
  success: {
    title: "Écoute terminée",
    description: "Écoute du bac à sable Whop arrêtée.",
  },
  status: {
    filtered:
      "Écoute des commandes sélectionnées du bac à sable Whop sur le port {{port}}.",
    conflict:
      "Plusieurs commandes payées dans le bac à sable doivent être vérifiées avant leur récupération : {{checkouts}}.",
    started: "Écoute du bac à sable Whop sur le port {{port}}.",
    snapshots:
      "Écoute du bac à sable Whop sur le port {{port}} via les paiements et les adhésions (inscription ou consultation du webhook : HTTP {{status}}).",
    stopped: "Écoute du bac à sable Whop arrêtée.",
    missingBody:
      "Un envoi Whop a un corps illisible. Vérification des paiements et des adhésions.",
    event: "{{event}} {{id}} → HTTP {{status}}",
    unreachable: "{{event}} {{id}} → aucune confirmation du webhook local",
  },
};
