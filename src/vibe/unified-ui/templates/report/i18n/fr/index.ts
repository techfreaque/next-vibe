import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  dates: "Du {{from}} au {{through}}",
  asOf: "Au {{day}}",
  fiscalPeriod: "Période comptable {{period}}",
  comparison: "Comparaison avec la période suivante : {{dates}}",
  comparisonUnavailable: "Aucune donnée de comparaison",
  readAt: "Lecture le {{time}} UTC",
  watermarkUnavailable:
    "Dates d’arrêté des écritures et du contrôle indisponibles",
  account: "Compte",
  debitCredit: "Débit {{debit}} · Crédit {{credit}}",
  ledgerTitle: "Écritures de cette ligne",
  sortAmount: "Plus gros montants",
  sortDate: "Plus anciens en premier",
  included: "Ce qui entre dans le total",
  openEntry: "Ouvrir la fiche",
  operatingPopulation:
    "Les opérations courantes sont incluses. Les écritures de clôture et leur annulation sont exclues.",
  postedPopulation: "Opérations enregistrées, y compris les annulations.",
  originalCurrency:
    "Seuls les montants enregistrés à l’origine en {{currency}} sont inclus.",
  loadingEvidence: "Lecture du grand livre…",
  reconciled: "Les écritures correspondent au montant de l’état",
  noEntries: "Aucune écriture dans ce périmètre",
  originalAmount: "Montant en devise d’origine : {{amount}}",
  bookedRate: "Taux de change comptabilisé : {{rate}}",
  mismatch:
    "Le total du grand livre diffère de l’état. Actualisez l’état et réessayez.",
  evidenceUnavailable:
    "Il manque des écritures du grand livre pour justifier ce montant.",
  retryEvidence: "Relire le grand livre",
  profitLossQuestion: "{{company}} a-t-elle dégagé un bénéfice ?",
  balanceSheetQuestion: "Que possède et que doit {{company}} ?",
  trialBalanceQuestion:
    "Les débits et les crédits de {{company}} s’équilibrent-ils ?",
  profit: "Les produits ont dépassé les charges.",
  loss: "Les charges ont dépassé les produits.",
  breakEven: "Les produits et les charges étaient à égalité.",
  revenueExplanation:
    "Ventes et autres produits, après déduction des remboursements et contrepassations.",
  expenseExplanation:
    "Charges comptabilisées, après déduction des remboursements et contrepassations.",
  balanceMatches:
    "L’actif correspond à la somme du passif et des capitaux propres.",
  balanceMismatch:
    "L’actif diffère de la somme du passif et des capitaux propres. Vérifiez les écritures.",
  trialMatches: "Les totaux du débit et du crédit sont égaux.",
  trialMismatch:
    "Les totaux du débit et du crédit diffèrent. Vérifiez les écritures.",
  tabProfitLoss: "Compte de résultat",
  tabBalanceSheet: "Bilan",
  tabTrialBalance: "Balance générale",
  statementSwitcherLabel: "États comptables",
  postingSourcesTitle: "Origine des écritures",
  sourceAutoPayments: "Auto-comptabilisées des paiements : {{count}}",
  sourceSupplierBills: "Factures fournisseurs : {{count}}",
  sourceManual: "Écritures manuelles : {{count}}",
  sourceNeedsReview: "À vérifier : {{count}}",
  sourceNonePosted: "0 écriture comptabilisée",
  emptyNextStepsTitle: "Aucune écriture enregistrée pour cette période",
  emptyNextStepsDetail:
    "Les écritures apparaissent automatiquement à partir des paiements, factures fournisseurs, relevés bancaires et saisies manuelles.",
  actionRecordBill: "Enregistrer une facture fournisseur",
  actionImportBank: "Importer un relevé bancaire",
  actionSwitchYtd: "Passer à l'année en cours",
  noPostingsAnswer:
    "Aucun produit ni aucune charge n'a été comptabilisé pour {{company}} sur cette période.",
  noRevenueEntries: "Aucune écriture de produit sur cette période.",
  noExpenseEntries: "Aucune écriture de charge sur cette période.",
  zeroEntriesHint: "0 écriture",
  accountCountHint: {
    one: "{{count}} compte",
    few: "{{count}} comptes",
    many: "{{count}} comptes",
    other: "{{count}} comptes",
  },
  openJournal: "Ouvrir le journal",
  reviewFlag: "À vérifier",
  priorPeriodHeader: "Précédent ({{dates}})",
  samePeriodLastYear: "Même période l’an dernier : {{amount}}",
  samePeriodLastMonth: "Même période le mois dernier : {{amount}}",
  sameDateLastYear: "Même date l’an dernier : {{amount}}",
};
