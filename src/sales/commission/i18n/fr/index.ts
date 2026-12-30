import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tags: {
    sales: "Ventes",
    commission: "Commission",
  },
  enums: {
    basis: {
      invoiced: "À la facturation",
      paid: "À l'encaissement",
    },
    source: {
      opportunity: "Responsable de l'opportunité CRM",
      salesOrder: "Auteur de la commande client",
      none: "Aucun commercial",
    },
    action: {
      save: "Enregistrer le barème",
      remove: "Supprimer le barème",
    },
  },
  report: {
    title: "Commissions commerciales",
    titleShort: "Commissions",
    description:
      "Ce que chaque commercial a gagné sur une période : ventes nettes facturées, moins les avoirs pour retours, multipliées par son taux de commission.",
    submit: "Calculer les commissions",
    success: "Commissions calculées",
    howItWorks:
      "Le commercial est le responsable de l'opportunité CRM, à défaut l'auteur de la commande client. Les avoirs réduisent la commission du vendeur d'origine le mois de leur émission. Montants hors TVA.",
    ownOnly: "Vous ne voyez que votre propre commission.",
    unattributedNote:
      "{{count}} factures n'ont pas de commercial. Créez-les depuis une opportunité CRM ou une commande client pour en attribuer un.",
    withoutPlanNote:
      "{{count}} commerciaux n'ont ni barème de commission ni taux par défaut de la société. Leur commission s'affiche à 0.",
    noSales: "Aucune facture ni aucun avoir sur cette période.",
    unattributed: "Aucun commercial",
    noPlan: "Aucun barème",
    creditNote: "avoir",
  },
  plan: {
    title: "Barème de commission",
    titleShort: "Barème",
    description:
      "Définissez le taux de commission d'un commercial, ou le taux par défaut de la société pour tous ceux qui n'ont pas leur propre barème.",
    submit: "Enregistrer",
    success: "Barèmes de commission mis à jour",
    companyDefault: "Taux par défaut de la société",
    noPlans: "Aucun barème de commission pour l'instant.",
    everyone: "Tous ceux sans taux personnel",
  },
  fields: {
    currency: "Devise",
    invoiceCount: "Nombre de factures",
    creditNoteCount: "Nombre d’avoirs",
    plan: "Plan de commission",
    companyId: "Société",
    from: "Du",
    fromHelp: "Vide : premier jour du mois en cours.",
    to: "Au",
    reportCompanyName: "Société",
    ownOnly: "Ma commission uniquement",
    salespeople: "Commission par commercial",
    totals: "Total",
    unattributedCount: "Factures sans commercial",
    withoutPlanCount: "Commerciaux sans barème",
    documents: "Factures et avoirs",
    salesperson: "Commercial",
    salespersonUserId: "Commercial (ID utilisateur)",
    salespersonHelp:
      "Un membre de cette société. Vide : taux par défaut de la société pour tous ceux sans barème propre.",
    action: "Action",
    ratePercent: "Taux",
    ratePercentHelp: "Pourcentage des ventes nettes (hors TVA), de 0 à 100.",
    basis: "Acquise",
    basisHelp:
      "À la facturation : compte dans le mois de la date de facture. À l'encaissement : compte dans le mois où la facture est entièrement payée.",
    plans: "Barèmes de commission",
    updatedAt: "Dernière modification",
    invoicedNet: "Facturé (HT)",
    creditedNet: "Avoirs (HT)",
    commissionBase: "Assiette de commission",
    commission: "Commission",
    invoiceNumber: "Numéro",
    invoiceDate: "Date",
    paidDate: "Payée le",
    source: "Attribué via",
    net: "HT",
  },
  errors: {
    validation: {
      title: "Vérifiez la saisie",
      description: "Certaines valeurs manquent ou ne sont pas valides.",
    },
    network: {
      title: "Problème de connexion",
      description: "La requête n'a pas atteint le serveur. Réessayez.",
    },
    unauthorized: {
      title: "Connexion requise",
      description: "Connectez-vous pour voir les commissions.",
    },
    forbidden: {
      title: "Accès refusé",
      description: "Votre rôle dans cette société ne le permet pas.",
    },
    notFound: {
      title: "Introuvable",
      description: "La société n'existe pas ici.",
    },
    server: {
      title: "Erreur serveur",
      description: "Le calcul a échoué. Réessayez plus tard.",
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
        "Quelqu'un a modifié cet élément en même temps. Rechargez et réessayez.",
    },
    invalidRange: "La date de fin précède la date de début.",
    rateRequired: "Saisissez un taux pour enregistrer le barème.",
    notMember: "Cette personne n'est pas un membre actif de la société.",
  },
};
