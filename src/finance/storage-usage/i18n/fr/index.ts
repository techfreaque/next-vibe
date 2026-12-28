import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  title: "Espace de stockage et coût",
  titleShort: "Stockage",
  description:
    "La place prise par vos justificatifs, pièces originales et pièces jointes, son rythme de croissance et son coût mensuel.",
  submit: "Afficher le stockage",
  success: "Stockage calculé",
  noPrice: "Saisissez un prix",
  noFiles: "Aucun fichier stocké pour l'instant.",
  duplicateNote:
    "{{count}} pièces jointes sont des copies identiques d'un autre fichier ({{size}}). Supprimez-les sur leurs fiches pour gagner de la place.",
  tags: {
    storage: "Stockage",
    costs: "Coûts",
  },
  enums: {
    store: {
      originals: "Pièces comptables originales",
      attachments: "Pièces jointes",
      deletedAttachments:
        "Pièces jointes supprimées (conservées pour la piste d'audit)",
    },
    quota: {
      noQuota: "Aucune limite définie",
      ok: "Dans la limite",
      near: "Proche de la limite",
      over: "Limite dépassée",
    },
  },
  fields: {
    currencyPlaceholder: "Devise de l'entreprise",
    moreOptions: "Plus d'options",
    companyId: "Société",
    pricePerGbMonth: "Prix par GB et par mois",
    pricePerGbMonthHelp:
      "Ce que facture votre hébergeur, sauvegardes comprises. Vide : tailles seulement, sans coût.",
    priceCurrency: "Devise du prix",
    priceCurrencyHelp: "Vide : devise de la société.",
    quotaMb: "Limite de stockage (MB)",
    quotaMbHelp:
      "Facultatif. Alerte à partir de 80 % et indique quand la limite sera atteinte.",
    reportCompanyName: "Société",
    totalBytes: "Total stocké",
    totalFiles: "Fichiers",
    stores: "Par type",
    store: "Type",
    files: "Fichiers",
    size: "Taille",
    duplicateBytes: "Copies en double",
    duplicateFiles: "Fichiers en double",
    growth: "Croissance par mois",
    month: "Mois",
    addedFiles: "Nouveaux fichiers",
    addedBytes: "Ajouté",
    cumulativeBytes: "Total en fin de mois",
    averageMonthlyGrowthBytes: "Croissance mensuelle moyenne (6 derniers mois)",
    projectedBytes12Months: "Prévu dans 12 mois",
    monthlyCost: "Coût mensuel actuel",
    projectedMonthlyCost12Months: "Coût mensuel dans 12 mois",
    usedPercent: "Limite utilisée",
    quotaStatus: "Limite",
    monthsUntilFull: "Mois avant d'atteindre la limite",
    largestFiles: "Fichiers les plus lourds",
    filename: "Fichier",
    storedAt: "Stocké le",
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
      description: "Connectez-vous pour voir l'espace utilisé.",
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
      description: "Les données ont changé pendant la lecture. Réessayez.",
    },
  },
};
