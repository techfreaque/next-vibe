import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tags: {
    assets: "Immobilisations",
    lifecycle: "Écritures de cycle de vie",
  },
  eventType: {
    ACQUISITION_POST: "Acheté",
    TECHNICAL_IMPROVEMENT: "Amélioré ou agrandi",
    DISPOSAL_SALE: "Vendu",
    DISPOSAL_SCRAP: "Mis au rebut ou perdu",
    LOW_VALUE_EXPENSE: "Charge immédiate (faible valeur)",
  },
  lineSide: {
    DEBIT: "Débit",
    CREDIT: "Crédit",
  },
  lineRole: {
    ASSET: "Compte d'immobilisation",
    CLEARING: "Compte d'attente / fournisseurs",
    ACCUMULATED_DEPRECIATION: "Amortissements cumulés",
    RECEIVABLE_OR_CLEARING: "Créance / compte d'attente",
    DISPOSAL_GAIN: "Plus-value de cession",
    DISPOSAL_LOSS: "Moins-value de cession",
  },
  fields: {
    companyId: "Entreprise",
    assetId: "Immobilisation",
    eventType: "Que s'est-il passé ?",
    eventDate: "Date",
    currency: "Devise",
    amountCents: "Montant brut (centimes)",
    accumulatedDepreciationCents: "Amortissements cumulés (centimes)",
    proceedsCents: "Produit de cession (centimes)",
    netBookValueCents: "Valeur nette comptable",
    gainOrLossCents: "Gain / perte",
    assetAccountId: "Compte d'immobilisation",
    clearingAccountId: "Payé depuis",
    accumulatedDepAccountId: "Compte des amortissements passés",
    receivableOrClearingAccountId: "Argent reçu sur",
    disposalGainAccountId: "Compte pour un gain",
    disposalLossAccountId: "Compte pour une perte",
    notes: "Notes",
    idempotencyKey: "Clé d'idempotence",
    journalEntry: "Écriture comptable",
    total: "Total des événements",
    events: "Événements de cycle de vie",
    idempotentReplay: "Relecture idempotente",
    purchasePrice: "Prix d'achat hors TVA",
    improvementCost: "Coût de l'amélioration hors TVA",
    originalPrice: "Prix d'achat d'origine",
    writtenOff: "Amorti jusqu'ici",
    salePrice: "Prix de vente hors TVA",
  },
  placeholders: {
    notes: "Référence, facture ou procès-verbal de sortie",
    idempotencyKey: "Clé unique d'écriture (ex. asset-acq-2026-001)",
    selectAccount: "Sélectionner un compte",
    selectAsset: "Sélectionner une immobilisation",
  },
  list: {
    title: "Écritures de cycle de vie des immobilisations",
    titleShort: "Cycle de vie",
    description:
      "Consultez les acquisitions, améliorations techniques et sorties liées au grand livre.",
    success: "Événements chargés",
    back: "Retour",
    postAction: "Comptabiliser un événement",
    taxPlanAction: "Plan d'amortissement fiscal",
    allEvents: "Tous les types d'événements",
    emptyTitle: "Aucune écriture de cycle de vie",
    emptyDescription:
      "Comptabilisez une acquisition, une amélioration technique, une vente ou une mise au rebut.",
    metrics: {
      totalEvents: "Événements comptabilisés",
      capitalizedTotal: "Additions capitalisées",
      disposalNetGainLoss: "Résultat net de sortie",
    },
    columns: {
      eventDate: "Date",
      asset: "Immobilisation",
      eventType: "Événement",
      amount: "Montant brut",
      nbv: "VNC",
      gainLoss: "Gain / perte",
      journalEntry: "Écriture",
    },
  },
  post: {
    noAccounts:
      "Aucun compte ne permet la saisie d’écritures. Ajoutez un compte actif dans le plan comptable.",
    title: "Enregistrer l'achat, la vente ou la sortie d'une immobilisation",
    titleShort: "Enregistrer",
    description:
      "Inscrit dans vos comptes l'achat, l'amélioration, la vente ou la mise au rebut d'une immobilisation.",
    success: "Comptabilisé",
    submitAction: "Comptabiliser",
    viewListAction: "Toutes les écritures d'immobilisations",
    previewTitle: "Voici ce qui sera comptabilisé",
    receiptTitle: "Comptabilisé",
    replayNotice:
      "C'était déjà comptabilisé. Vous voyez la première écriture ; rien n'a été enregistré deux fois.",
    totalDebit: "Total débit",
    totalCredit: "Total crédit",
    columns: {
      role: "Rôle",
      account: "Compte",
      side: "Sens",
      amount: "Montant",
    },
  },
  errors: {
    validation: {
      title: "Données invalides",
      description: "Vérifiez les comptes, montants et paramètres saisis.",
    },
    unauthorized: {
      title: "Connexion requise",
      description:
        "Connectez-vous pour gérer les écritures de cycle de vie des immobilisations.",
    },
    forbidden: {
      title: "Accès refusé",
      description:
        "Le rôle comptable est requis pour comptabiliser des écritures d'immobilisations.",
    },
    notFound: {
      title: "Immobilisation introuvable",
      description:
        "L'immobilisation sélectionnée est introuvable dans cette entreprise.",
    },
    conflict: {
      title: "Période clôturée ou indisponible",
      description:
        "La date tombe dans un exercice clôturé ou sans période comptable ouverte.",
    },
    server: {
      title: "Échec de la comptabilisation",
      description: "Impossible de comptabiliser l'écriture au grand livre.",
    },
    network: {
      title: "Erreur réseau",
      description: "Impossible de joindre le serveur. Veuillez réessayer.",
    },
    unknown: {
      title: "Erreur inattendue",
      description: "Une erreur inattendue est survenue lors du traitement.",
    },
    unsavedChanges: {
      title: "Modifications non enregistrées",
      description: "Vous avez des saisies non enregistrées.",
    },
    accountsInvalid:
      "Tous les comptes sélectionnés doivent être actifs et imputables dans cette entreprise.",
    invalidAmount: "Saisissez un montant supérieur à 0.",
    invalidAccumulatedDep:
      "Les amortissements cumulés doivent être compris entre 0 et le coût brut.",
    invalidProceeds: "Le produit de cession doit être nul ou positif.",
    missingClearingAccount:
      "Un compte d'acquisition ou d'attente est requis pour cet événement.",
    missingAccumulatedDepAccount:
      "Un compte d'amortissements cumulés est requis pour une sortie.",
    missingReceivableAccount:
      "Un compte de créance ou d'attente est requis pour une vente.",
    missingDisposalGainAccount:
      "Un compte de plus-value est requis pour une vente.",
    missingDisposalLossAccount:
      "Un compte de moins-value est requis pour une sortie.",
    unbalancedLines: "Les lignes comptables générées ne sont pas équilibrées.",
    lowValueExpensed:
      "Ce bien a été passé en charges comme bien de faible valeur : il n'a plus de valeur comptable.",
    periodClosed:
      "Impossible de comptabiliser dans un exercice ou une période clôturée.",
    journalPostFailed:
      "Échec de l'enregistrement de l'écriture équilibrée au grand livre.",
  },
};
