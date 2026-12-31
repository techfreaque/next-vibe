import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tags: {
    clients: "Clients",
  },
  get: {
    title: "Vue des dossiers clients",
    titleShort: "Clients",
    description:
      "Toutes les sociétés dont vous tenez la comptabilité : éléments ouverts, déclarations à rendre et état de la clôture. Ouvrez une ligne pour voir ses tâches.",
    success: "Clients chargés",
    show: "Actualiser",
    empty: "Aucune société trouvée",
    emptyHint:
      "Vous voyez les sociétés dont vous êtes membre. Demandez au client de vous inviter comme comptable.",
  },
  fields: {
    search: "Rechercher",
    searchPlaceholder: "Nom de la société",
    onlyOpen: "Seulement avec éléments ouverts",
    onlyOpenHint: "Masque les sociétés sans tâche.",
    clients: "Travail en cours par client",
    totals: "Totaux",
  },
  totals: {
    companies: "Entreprises clientes",
    withOpenItems: "{{count}} avec éléments ouverts",
    taxFilingsDue: "Déclarations à rendre",
    documentsToBook: "Pièces et lignes bancaires à comptabiliser",
    periodsToClose: "Mois à clôturer",
  },
  columns: {
    company: "Société",
    role: "Votre rôle",
    openItems: "Éléments ouverts",
    overdueInvoices: "Factures en retard",
    billsToPay: "Factures à payer",
    toBook: "À comptabiliser",
    tax: "Déclarations",
    close: "Clôture",
  },
  tax: {
    none: "Rien à rendre",
    due: "{{count}} à rendre, prochaine le {{date}}",
    count: "{{count}} à rendre",
  },
  close: {
    open: "{{count}} mois passés ouverts",
    closedThrough: "Clôturé jusqu'à {{period}}",
    none: "Aucun mois clôturé",
  },
  roles: {
    owner: "Propriétaire",
    admin: "Admin",
    accountant: "Comptable",
    member: "Membre",
    viewer: "Lecture seule",
  },
  errors: {
    validation: {
      title: "Vérifiez votre saisie",
      description: "Certains champs sont invalides.",
    },
    network: {
      title: "Problème de connexion",
      description: "La requête n'a pas atteint le serveur. Réessayez.",
    },
    unauthorized: {
      title: "Connexion requise",
      description: "Connectez-vous pour voir vos clients.",
    },
    forbidden: {
      title: "Non autorisé",
      description: "Vous ne pouvez pas ouvrir cette vue.",
    },
    notFound: {
      title: "Introuvable",
      description: "Rien trouvé.",
    },
    server: {
      title: "Échec de la vue",
      description: "La vue des clients n'a pas pu être chargée. Réessayez.",
    },
    unknown: {
      title: "Une erreur est survenue",
      description: "Erreur inattendue. Réessayez.",
    },
    unsavedChanges: {
      title: "Modifications non enregistrées",
      description: "Enregistrez ou annulez d'abord vos modifications.",
    },
    conflict: {
      title: "Modifié entre-temps",
      description: "Les données ont changé. Rechargez et réessayez.",
    },
  },
};
