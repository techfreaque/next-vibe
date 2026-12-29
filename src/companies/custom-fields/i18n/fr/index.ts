import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tags: {
    customFields: "champs personnalisés",
    settings: "paramètres",
  },
  enums: {
    entity: {
      contactPartner: "Contacts",
      product: "Produits",
      project: "Projets",
    },
    fieldType: {
      text: "Texte",
      number: "Nombre",
      date: "Date",
      boolean: "Oui ou non",
      choice: "Liste de choix",
    },
    status: {
      active: "Actif",
      archived: "Archivé",
      all: "Tous",
    },
  },
  fields: {
    settings: "Paramètres du champ",
    companyId: "Entreprise",
    entity: "Type de fiche",
    entityHint:
      "Où le champ apparaît : sur les contacts, les produits ou les projets.",
    status: "Statut",
    label: "Nom du champ",
    labelHint:
      "Affiché sur la fiche et en colonne de liste, tel que vous le saisissez.",
    labelPlaceholder: "ex. Secteur, N° de contrat, Type de machine",
    fieldType: "Type",
    options: "Choix",
    optionsHint: "Pour une liste de choix : un choix par ligne.",
    optionsPlaceholder: "Nord\nSud\nExport",
    required: "Obligatoire",
    requiredHint:
      "Saisissez une valeur avant d’enregistrer les champs personnalisés.",
    showInList: "Afficher en colonne",
    showInListHint:
      "Ajoute une colonne à la liste et un filtre à sa recherche.",
    position: "Ordre",
    isActive: "Actif",
    isActiveHint:
      "Les champs archivés gardent leurs valeurs mais sont masqués.",
    fieldId: "Champ",
    recordId: "Fiche",
    values: "Valeurs",
    key: "Clé",
    createdAt: "Créé le",
    updatedAt: "Modifié le",
    usage: "Fiches renseignées",
    canManage: "Peut gérer les champs",
    canEdit: "Peut modifier les valeurs",
    fieldsTotal: "Champs",
  },
  list: {
    title: "Champs personnalisés",
    titleShort: "Champs perso",
    description:
      "Les champs supplémentaires que votre entreprise ajoute aux contacts, produits et projets, avec colonnes et filtres dans les listes.",
    empty: "Aucun champ personnalisé pour l'instant",
    emptyHint:
      "Ajoutez un champ comme Secteur ou N° de contrat. Il apparaît sur chaque contact, produit ou projet.",
    success: "Champs personnalisés chargés",
  },
  create: {
    title: "Ajouter un champ personnalisé",
    titleShort: "Ajouter un champ",
    description:
      "Ajoutez un champ à tous les contacts, produits ou projets de l'entreprise. Le nom s'affiche tel que vous le saisissez.",
    action: "Ajouter le champ",
    success: "Champ ajouté",
  },
  update: {
    title: "Modifier le champ personnalisé",
    titleShort: "Modifier le champ",
    description:
      "Renommez un champ, modifiez ses choix ou archivez-le. Les valeurs enregistrées sont conservées.",
    action: "Enregistrer le champ",
    success: "Champ enregistré",
  },
  values: {
    title: "Valeurs des champs personnalisés",
    titleShort: "Champs perso",
    description:
      "Les champs personnalisés de l'entreprise sur un contact, un produit ou un projet.",
    success: "Valeurs chargées",
    heading: "Champs personnalisés",
    noFields: "Aucun champ personnalisé pour ce type de fiche.",
    manage: "Gérer les champs",
    readOnly:
      "Vous pouvez consulter ces valeurs. Pour les modifier, il faut un accès membre.",
    choose: "Choisir",
    none: "Aucun",
  },
  save: {
    title: "Enregistrer les valeurs des champs personnalisés",
    titleShort: "Enregistrer les valeurs",
    description:
      "Enregistre les valeurs des champs personnalisés de l'entreprise sur un contact, un produit ou un projet.",
    action: "Enregistrer",
    success: "Valeurs enregistrées",
  },
  errors: {
    validation: {
      title: "Vérifiez le champ",
      description: "Une valeur manque ou n'a pas le bon format.",
    },
    network: {
      title: "Pas de connexion",
      description: "Le serveur est injoignable. Réessayez.",
    },
    unauthorized: {
      title: "Connectez-vous d'abord",
      description: "Les champs personnalisés sont liés à un compte entreprise.",
    },
    forbidden: {
      title: "Accès refusé",
      description:
        "Gérer les champs est réservé au propriétaire et aux administrateurs ; modifier les valeurs demande un accès membre.",
    },
    notFound: {
      title: "Introuvable",
      description: "Ce champ ou cette fiche n'existe pas dans l'entreprise.",
    },
    server: {
      title: "Erreur serveur",
      description: "Un problème est survenu de notre côté. Réessayez.",
    },
    unknown: {
      title: "Erreur inattendue",
      description: "Réessayez ou rechargez la page.",
    },
    unsavedChanges: {
      title: "Modifications non enregistrées",
      description: "Enregistrez ou annulez d'abord vos modifications.",
    },
    conflict: {
      title: "Nom déjà utilisé",
      description: "Un autre champ de ce type de fiche porte déjà ce nom.",
    },
    optionsRequired: "Une liste de choix doit contenir au moins un choix.",
    tooManyFields:
      "Un type de fiche accepte au maximum {{max}} champs personnalisés.",
    invalidValue: "{{field}} : cette valeur ne convient pas à ce champ.",
    requiredValue: "{{field}} doit être renseigné.",
    unknownField: "{{field}} n'est pas un champ de ce type de fiche.",
    typeLocked:
      "Le type d'un champ qui contient déjà des valeurs ne peut plus être modifié.",
  },
};
