import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tags: {
    inventory: "inventaire",
    warehouse: "entrepot",
    bins: "emplacements",
  },
  list: {
    title: "Emplacements d'entrepôt",
    titleShort: "Emplacements",
    description:
      "Parcourez les emplacements physiques, zones, allées et étagères par entrepôt.",
    success: "Emplacements chargés",
    empty: "Aucun emplacement n'a encore été créé pour ce périmètre.",
    createAction: "Nouvel emplacement",
    back: "Retour",
    allStatuses: "Tous les statuts",
    activeOnly: "Actifs uniquement",
    inactiveOnly: "Inactifs uniquement",
    pickCompany: "Sélectionnez une entreprise pour afficher les emplacements.",
    totalLabel: "Total emplacements",
    activeLabel: "Emplacements actifs",
    zonesLabel: "Zones distinctes",
    statusActive: "Actif",
    statusInactive: "Inactif",
  },
  create: {
    title: "Créer un emplacement d'entrepôt",
    titleShort: "Nouvel emplacement",
    description:
      "Définissez un code d'emplacement avec zone, allée et étagère optionnelles.",
    success: "Emplacement créé",
    createdNotice: "L'emplacement {{code}} est prêt dans {{warehouseName}}.",
    submitAction: "Créer l'emplacement",
    sectionTitle: "Coordonnées de l'emplacement",
    backToList: "Tous les emplacements",
    createAnother: "Créer un autre",
  },
  fields: {
    id: "ID emplacement",
    companyId: "Entreprise",
    warehouseId: "Entrepôt",
    warehouseName: "Entrepôt",
    warehouseCode: "Code entrepôt",
    code: "Code emplacement",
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
