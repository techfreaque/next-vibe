import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tags: {
    purchasing: "achats",
    vendorPrice: "tarif fournisseur",
  },
  fields: {
    companyId: {
      label: "Société",
      description: "La société dont vous gérez les tarifs fournisseurs.",
      placeholder: "Choisir une société",
    },
    vendorId: {
      label: "Fournisseur",
      description: "Le fournisseur qui vous vend ce produit.",
      placeholder: "Choisir un fournisseur",
    },
    productId: {
      label: "Produit",
      description: "Le produit que vous achetez chez ce fournisseur.",
      placeholder: "Choisir un produit",
    },
    vendorProductCode: {
      label: "Référence fournisseur",
      description:
        "La référence article du fournisseur, reprise sur la commande.",
      placeholder: "ex. ACM-4711",
    },
    vendorProductName: {
      label: "Désignation fournisseur",
      description: "Le nom que le fournisseur donne à ce produit.",
      placeholder: "ex. Chaise de bureau, noire",
    },
    currency: {
      label: "Devise",
      description: "Devise du prix. Par défaut, celle du fournisseur.",
      placeholder: "EUR",
    },
    price: {
      label: "Prix unitaire",
      description: "Prix net par unité à partir de cette quantité.",
      placeholder: "0.00",
    },
    minQuantity: {
      label: "Quantité minimum",
      description:
        "Le prix s'applique à partir de cette quantité. Le réapprovisionnement ne commande jamais moins.",
      placeholder: "1",
    },
    leadTimeDays: {
      label: "Délai de livraison (jours)",
      description: "Nombre de jours entre la commande et la livraison.",
      placeholder: "0",
    },
    isPreferred: {
      label: "Fournisseur principal",
      description:
        "Le réapprovisionnement commande d'abord chez ce fournisseur. Un seul fournisseur principal par produit.",
    },
    validFrom: {
      label: "Valable du",
      description:
        "Premier jour d'application du prix. Vide : déjà en vigueur.",
    },
    validTo: {
      label: "Valable jusqu'au",
      description:
        "Dernier jour d'application du prix. Vide : sans date de fin.",
    },
    search: {
      label: "Rechercher",
      description: "Fournisseur, produit ou référence fournisseur.",
      placeholder: "Rechercher un tarif",
    },
    includeArchived: {
      label: "Afficher les archivés",
      description: "Inclure aussi les tarifs archivés.",
    },
    priceId: {
      label: "Tarif fournisseur",
      description: "Le tarif fournisseur à modifier.",
    },
  },
  response: {
    id: "ID",
    vendorName: "Fournisseur",
    productName: "Produit",
    isActive: "Actif",
    canWrite: "Modifiable",
    total: "Tarifs",
  },
  list: {
    title: "Tarifs fournisseurs",
    titleShort: "Tarifs fournisseurs",
    description:
      "Le prix de chaque fournisseur par produit, à partir de quelle quantité et en combien de temps il livre.",
    success: {
      title: "Tarifs fournisseurs chargés",
      description: "Les tarifs fournisseurs sont à jour.",
    },
    widget: {
      add: "Ajouter un tarif",
      edit: "Modifier",
      archive: "Archiver",
      empty:
        "Aucun tarif fournisseur pour l'instant. Ajoutez-en un pour que les commandes d'achat et le réapprovisionnement connaissent le prix à payer.",
      preferred: "Principal",
      archived: "Archivé",
      expired: "Expiré",
      fromQuantity: "dès {{quantity}}",
      leadTime: "{{days}} jours",
      validRange: "du {{from}} au {{to}}",
      validFromOnly: "à partir du {{from}}",
      validToOnly: "jusqu'au {{to}}",
      always: "Sans limite",
      noCompany: "Vous n'êtes encore membre d'aucune société.",
      panelTitle: "Tarifs fournisseurs",
    },
  },
  create: {
    title: "Ajouter un tarif fournisseur",
    titleShort: "Nouveau tarif",
    description:
      "Enregistrez le prix pratiqué par un fournisseur pour un produit. Les lignes de commande d'achat et le réapprovisionnement s'en servent.",
    success: {
      title: "Tarif fournisseur enregistré",
      description:
        "Les nouvelles lignes de commande pour ce produit reprennent ce prix.",
    },
  },
  update: {
    title: "Modifier le tarif fournisseur",
    titleShort: "Modifier le tarif",
    description:
      "Changez le prix, la quantité, le délai ou la période de validité.",
    success: {
      title: "Tarif fournisseur mis à jour",
      description:
        "La modification s'applique aux nouvelles lignes de commande.",
    },
  },
  archive: {
    title: "Archiver le tarif fournisseur",
    titleShort: "Archiver",
    description: "Ne plus utiliser ce prix pour les nouvelles commandes.",
    consequence:
      "Les commandes d'achat existantes gardent leurs prix. Les nouvelles lignes et le réapprovisionnement ignorent ce tarif.",
    success: {
      title: "Tarif fournisseur archivé",
      description: "Les nouvelles commandes n'utilisent plus ce prix.",
    },
  },
  widget: {
    back: "Retour",
    cancel: "Annuler",
    create: "Enregistrer le tarif",
    save: "Enregistrer",
    more: "Référence fournisseur, quantité minimale et dates",
  },
  errors: {
    validation: {
      title: "Vérifiez le tarif",
      description: "Un ou plusieurs champs sont manquants ou invalides.",
    },
    network: {
      title: "Problème de connexion",
      description: "Le serveur est injoignable. Réessayez.",
    },
    unauthorized: {
      title: "Connexion requise",
      description: "Connectez-vous pour gérer les tarifs fournisseurs.",
    },
    forbidden: {
      title: "Accès refusé",
      description:
        "Il vous faut un accès en écriture aux achats de cette société.",
    },
    notFound: {
      title: "Tarif fournisseur introuvable",
      description:
        "Ce tarif fournisseur n'existe pas ou appartient à une autre société.",
    },
    server: {
      title: "Erreur serveur",
      description:
        "Le tarif fournisseur n'a pas pu être enregistré. Réessayez.",
    },
    unknown: {
      title: "Erreur inattendue",
      description: "Un problème est survenu. Réessayez.",
    },
    unsavedChanges: {
      title: "Modifications non enregistrées",
      description: "Enregistrez ou annulez d'abord vos modifications.",
    },
    conflict: {
      title: "Conflit",
      description:
        "Ce tarif a été modifié entre-temps. Rechargez la page et réessayez.",
    },
    vendorNotFound:
      "Ce fournisseur n'existe pas, est inactif ou appartient à une autre société.",
    productNotFound:
      "Ce produit n'existe pas ou appartient à une autre société.",
    invalidValidity:
      "La date de fin doit être égale ou postérieure à la date de début.",
    noCompany: "Vous n'êtes encore membre d'aucune société.",
  },
};
