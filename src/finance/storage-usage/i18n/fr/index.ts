import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  figureNames: {
    storageProjectedBytes: "Stockage prévu dans 12 mois",
    storageProjectedCost: "Coût mensuel du stockage dans 12 mois",
    storageCostNow: "Coût mensuel du stockage aujourd'hui",
    storageQuota: "Limite de stockage",
  },
  title: "Espace de stockage et coût",
  titleShort: "Stockage",
  description:
    "Consultez les fichiers stockés par votre entreprise et estimez leur coût de stockage.",
  submit: "Actualiser le rapport",
  success: "Stockage calculé",
  noPrice: "Coût indéterminé sans tarif",
  noFiles: "Aucun fichier stocké pour l'instant.",
  duplicateNote:
    "Copies supplémentaires dans les pièces jointes actives : {{count}} ({{size}}). Les pièces retirées occupent de la place jusqu’à leur suppression définitive.",
  unknown: "Inconnu",
  loading: "Chargement du rapport…",
  estimates: "Estimations du coût et de la capacité",
  scope:
    "Les trois catégories entrent dans le total. La taille des fichiers exclut les sauvegardes et l’espace supplémentaire utilisé par la base de données.",
  growthScope:
    "Le dernier mois est incomplet. Seuls les fichiers encore stockés à la date du relevé sont comptés.",
  usage: "{{size}} · Fichiers : {{count}}",
  growthRow: "Ajout : {{added}} ({{count}} fichiers) · Conservé : {{total}}",
  fileRow: "{{store}} · {{date}} · {{size}}",
  utc: "{{time}} UTC",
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
    snapshotAt: "Mesuré le",
    currencyPlaceholder: "Devise de l'entreprise",
    moreOptions: "Tarif et limite de stockage",
    companyId: "Société",
    pricePerGbMonth: "Prix par GiB et par mois",
    pricePerGbMonthHelp:
      "Saisissez le tarif pour estimer le coût mensuel des fichiers du rapport.",
    priceCurrency: "Devise du prix",
    priceCurrencyHelp: "Vide : devise de la société.",
    quotaMb: "Limite de stockage (MiB)",
    quotaMbHelp:
      "Facultatif. Alerte à partir de 80 % et indique quand la limite sera atteinte.",
    reportCompanyName: "Société",
    totalBytes: "Total stocké",
    totalFiles: "Fichiers",
    stores: "État du stockage",
    store: "Type",
    files: "Fichiers",
    size: "Taille",
    duplicateBytes: "Copies en double",
    duplicateFiles: "Fichiers en double",
    growth: "Ajouts mensuels parmi les fichiers conservés",
    month: "Mois",
    addedFiles: "Nouveaux fichiers",
    addedBytes: "Ajouté",
    cumulativeBytes: "Conservé jusqu’au mois indiqué",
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
