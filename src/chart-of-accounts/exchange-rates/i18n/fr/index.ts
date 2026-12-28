import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  category: "Comptabilité",
  tags: {
    ledger: "grand-livre",
    fx: "fx",
    rates: "taux-de-change",
  },
  fields: {
    companyId: "Entreprise",
    baseCurrency: "1 unité de",
    quoteCurrency: "Vaut en",
    rate: "Taux de change",
    rateDate: "Date",
    source: "Source",
    asOfDate: "Valoriser au",
    dryRun: "Aperçu uniquement",
    postReversalNextDay: "L'annuler automatiquement le lendemain",
    currency: "Devise",
    limit: "Nombre max de lignes",
  },
  list: {
    title: "Taux de change",
    titleShort: "Taux de change",
    description:
      "Taux pour convertir les autres devises dans la vôtre. La Banque centrale européenne les publie chaque jour ouvré.",
    syncEcbAction: "Récupérer les taux du jour",
    setManualAction: "Saisir un taux",
    revalueAction: "Valoriser les montants ouverts à la clôture",
    empty: "Pas encore de taux de change",
    countLabel: "Taux enregistrés",
    latestDate: "Dernière date",
    sourceEcb: "Banque centrale",
    sourceManual: "Saisi à la main",
    success: "Taux de change chargés",
  },
  set: {
    title: "Saisir un taux de change",
    description:
      "Votre taux s'applique à cette entreprise ce jour-là, avant celui de la Banque centrale européenne.",
    action: "Enregistrer le taux",
    success: "Taux de change enregistré",
    reads: "1 {{base}} = {{rate}} {{quote}}",
  },
  sync: {
    title: "Récupérer les taux de change du jour",
    description:
      "Charge les derniers taux de l'euro de la Banque centrale européenne.",
    action: "Récupérer les taux",
    success: "Taux de change chargés",
    upsertedCount: "Taux mis à jour",
  },
  revaluation: {
    title: "Valoriser les montants ouverts en devises",
    description:
      "En fin de période, les factures ouvertes et les soldes bancaires en devises sont valorisés au taux du jour. Le gain ou la perte est comptabilisé.",
    action: "Lancer la réévaluation FX",
    previewAction: "Aperçu de la réévaluation",
    postAction: "Comptabiliser l'écart",
    success: "Réévaluation FX terminée",
    noAdjustments: "Rien n'est ouvert dans une autre devise.",
    functionalCurrency: "Votre devise",
    totalUnrealized: "Gain ou perte de change",
    journalEntryId: "Écriture de réévaluation",
    reversalEntryId: "Écriture d'extourne",
    missingRates: "Aucun taux pour",
    account: "Compte",
    foreignBalance: "Solde d'origine",
    carryingFunctional: "Valeur dans les livres",
    closingRate: "Taux du jour",
    revaluedFunctional: "Nouvelle valeur",
    unrealizedDelta: "Écart",
    previewBanner: "Pas encore comptabilisé",
    postedBanner: "L'écart est comptabilisé",
    parametersSection: "Jour",
    openJournal: "Ouvrir l'écriture",
  },
  errors: {
    validation: {
      title: "Saisie invalide",
      description: "Vérifiez les codes devise, la date et le taux de change.",
    },
    unauthorized: {
      title: "Connexion requise",
      description: "Connectez-vous pour gérer les taux de change.",
    },
    forbidden: {
      title: "Accès refusé",
      description: "Des droits comptables sont requis pour cette action.",
    },
    notFound: {
      title: "Introuvable",
      description: "Entreprise ou taux de change introuvable.",
    },
    conflict: {
      title: "Conflit",
      description: "Période comptable ouverte ou comptes FX manquants.",
    },
    network: {
      title: "Erreur réseau",
      description: "Impossible de joindre le flux de taux de la BCE.",
    },
    server: {
      title: "Erreur serveur",
      description: "Erreur inattendue lors du traitement FX.",
    },
    unknown: {
      title: "Erreur inconnue",
      description: "Une erreur inattendue est survenue.",
    },
    unsavedChanges: {
      title: "Modifications non enregistrées",
      description: "Des modifications ne sont pas enregistrées.",
    },
  },
};
