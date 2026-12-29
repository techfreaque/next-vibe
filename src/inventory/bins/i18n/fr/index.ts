import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tags: {
    inventory: "inventaire",
    warehouse: "entrepot",
    bins: "emplacements",
  },
  list: {
    title: "Emplacements",
    titleShort: "Emplacements",
    description:
      "Les étagères et emplacements de vos entrepôts, pour que chacun trouve les articles.",
    success: "Emplacements chargés",
    empty: "Aucun emplacement pour l'instant",
    back: "Retour",
    createAction: "Nouvel emplacement",
    statusInactive: "Inactif",
    emptyHint:
      "Donnez à chaque étagère un code court comme A-01. Vous pourrez y ranger des lots et les retrouver.",
  },
  create: {
    title: "Nouvel emplacement",
    titleShort: "Nouvel emplacement",
    description:
      "Donnez un code court à une étagère. La zone, l'allée et l'étagère aident à la trouver.",
    success: "Emplacement créé",
    createdNotice: "L'emplacement {{code}} est prêt dans {{warehouseName}}.",
    submitAction: "Créer l'emplacement",
    sectionTitle: "Où se trouve-t-il ?",
    backToList: "Tous les emplacements",
    createAnother: "Créer un autre",
  },
  fields: {
    id: "ID emplacement",
    companyId: "Entreprise",
    warehouseId: "Entrepôt",
    warehouseName: "Entrepôt",
    warehouseCode: "Code entrepôt",
    code: "Code",
    zone: "Zone",
    aisle: "Allée",
    shelf: "Étagère",
    isActive: "Actif",
    createdAt: "Créé le",
    updatedAt: "Mis à jour le",
    bins: "Emplacements",
    total: "Total",
    location: "Localisation",
    status: "Statut",
    search: "Rechercher",
  },
  placeholders: {
    code: "ex. A-01-S2",
    zone: "ex. Zone froide",
    aisle: "ex. Allée 01",
    shelf: "ex. Étagère 2B",
  },
  errors: {
    unauthorized: {
      title: "Connexion requise",
      description: "Connectez-vous pour accéder aux emplacements d'entrepôt.",
    },
    validation: {
      title: "Données d'emplacement invalides",
      description: "Vérifiez l'entrepôt sélectionné et le code d'emplacement.",
    },
    forbidden: {
      title: "Accès refusé",
      description:
        "Vous n'avez pas l'autorisation de gérer les emplacements de cette entreprise.",
    },
    notFound: {
      title: "Introuvable",
      description: "L'entrepôt ou l'emplacement demandé est introuvable.",
    },
    conflict: {
      title: "Code d'emplacement en double",
      description:
        "Un emplacement avec ce code existe déjà dans l'entrepôt sélectionné.",
    },
    server: {
      title: "Erreur serveur",
      description: "Impossible de traiter les emplacements pour le moment.",
    },
    unknown: {
      title: "Erreur inattendue",
      description: "Une erreur inattendue est survenue lors du traitement.",
    },
    network: {
      title: "Erreur réseau",
      description: "Connexion interrompue lors du chargement des emplacements.",
    },
    unsavedChanges: {
      title: "Modifications non enregistrées",
      description:
        "Vous avez des modifications non enregistrées dans ce formulaire.",
    },
  },
};
