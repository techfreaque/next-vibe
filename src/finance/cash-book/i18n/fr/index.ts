import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  title: "Livre de caisse",
  description: "L'argent en caisse, avec chaque entrée et sortie.",
  tillDutyTitle: "Pour les entreprises sans caisse électronique",
  tillDuty:
    "À partir du {{date}}, il vous faut une caisse électronique avec un dispositif de sécurité certifié (TSE) si votre chiffre d'affaires annuel dépasse {{turnover}}, dont au moins {{cash}} en espèces. Ce livre de caisse ne la remplace pas.",
  company: "Entreprise",
  desk: "Nom de la caisse",
  deskHelp: "Par exemple BOUTIQUE. Le nom figure sur chaque reçu de caisse.",
  deskFormat:
    "Uniquement des lettres sans accent, des chiffres et des tirets, 24 caractères au plus, sans espace.",
  desks: "Caisses",
  currency: "Devise de la caisse",
  account: "Numéro de compte comptable",
  cashAccount: "Compte de caisse",
  counterAccount: "Imputé à",
  openedOn: "Date d’ouverture",
  openingAmount: "Solde d’ouverture",
  balance: "Espèces disponibles",
  balanceAfter: "Solde après comptabilisation",
  vouchers: "Pièces de caisse",
  voucher: "Pièce de caisse",
  page: "Page",
  previous: "Page précédente",
  next: "Page suivante",
  number: "Numéro de pièce",
  date: "Date",
  recordedAt: "Enregistré le (UTC)",
  amount: "Montant",
  reason: "Motif",
  counterparty: "De qui ou à qui",
  evidence: "Numéro du reçu",
  evidenceHelp:
    "Le numéro inscrit sur le reçu. Chaque reçu ne sert qu’une fois.",
  countEvidence: "Reçu du comptage",
  accountant: "Vérifié par",
  acceptedOn: "Vérifié le",
  acceptance: "Preuve, par exemple une feuille signée",
  acceptanceTitle: "Une autre personne a vérifié le comptage",
  relationship: "Contrat ou commande",
  relationshipHelp:
    "Gardez la même référence pour tous les versements liés au même contrat ou à la même obligation, quelles que soient la caisse et la devise.",
  relationshipTotal: "Montant total convenu (EUR)",
  relationshipTotalHelp:
    "Saisissez le montant intégral dû, y compris les échéances et les montants réglés hors de ce livre de caisse.",
  statutoryAmount: "Montant retenu pour le plafond (EUR)",
  statutoryRule: "Règle de plafonnement des espèces",
  statutoryRateDate: "Date du cours officiel",
  statutoryQuote: "Unités de la devise de caisse pour 1 EUR",
  document: "Numéro de facture",
  documentHelp:
    "Indiquez le numéro de facture client à l’encaissement, ou le numéro de facture fournisseur au décaissement. Sans facture, laissez le champ vide.",
  fiscalReceipt: "Identifiant du reçu fiscal externe",
  fiscalHelp:
    "Indiquez l’identifiant du reçu fiscal déjà émis. Il est obligatoire pour un règlement de facture client ou une écriture au crédit d’un compte de produits.",
  journal: "Écriture comptable",
  postedBy: "Saisi par",
  record: "Enregistrer un mouvement de caisse",
  recordDescription: "Notez les espèces reçues ou payées.",
  openHelp:
    "Comptez les espèces et indiquez combien il y a dans la caisse. Elle est encore vide ? Saisissez 0.",
  confirm: "J’ai compté les espèces et le montant est juste.",
  confirmVoucher: "J’ai le justificatif et le montant est juste.",
  saved: "Mouvement de caisse enregistré",
  opened: "La caisse {{desk}} est ouverte",
  replayed: "Déjà enregistré",
  emptyDesks: "Pas encore de caisse",
  emptyVouchers: "Cette caisse ne contient aucune pièce",
  chooseAccount: "Choisir un compte",
  review: "Consulter la pièce",
  submit: "Confirmer et comptabiliser",
  actions: {
    open: "Ouvrir une caisse",
    in: "Entrée d’espèces",
    out: "Sortie d’espèces",
  },
  errors: {
    unauthorized: "Connectez-vous pour ouvrir le livre de caisse.",
    validation:
      "Vérifiez la date, la devise, le montant et les justificatifs requis.",
    forbidden:
      "Le livre de caisse est réservé aux propriétaires, administrateurs et comptables actifs de cette entreprise.",
    server: "Impossible de terminer l’opération de caisse.",
    unknown: "Le livre de caisse a renvoyé un résultat inattendu.",
    conflict: "Le mouvement est incompatible avec une écriture existante.",
    network:
      "Connexion impossible. Réessayez avec la même référence de justificatif.",
    notFound: "Aucune caisse trouvée pour cette entreprise et cette devise.",
    unsaved: "Ce mouvement contient des modifications non enregistrées.",
    duplicate:
      "La référence ou la caisse a déjà été utilisée avec des données différentes.",
    chronology:
      "Choisissez la date d’ouverture, celle de la dernière pièce ou une date ultérieure.",
    period: "Ouvrez la période comptable de cette date avant la saisie.",
    balance: "Il n’y a que {{amount}} dans la caisse.",
    account:
      "Choisissez un compte actif du type voulu sur lequel cette entreprise peut comptabiliser.",
    accountInUse:
      "Ce compte est déjà affecté à une caisse. Choisissez un compte distinct.",
    carry:
      "Vos comptes indiquent {{books}} en espèces jusqu’à ce jour, vous avez compté {{counted}}. Recomptez ou enregistrez d’abord les paiements manquants.",
    carryLater:
      "Ce compte de caisse a déjà des écritures à partir de ce jour ou dans une autre devise. Choisissez un jour plus tardif ou un autre compte de caisse.",
    acceptance:
      "Indiquez qui a vérifié le comptage, quel jour et avec quelle preuve. Ou laissez les trois champs vides.",
    rule: "Le cours officiel de ce jour manque, le paiement ne peut donc pas être comptabilisé.",
    limit:
      "Une opération peut être réglée en espèces jusqu’à {{amount}}. Ce paiement dépasse la limite, ou un autre total avait été saisi pour l’opération.",
    document:
      "Ce paiement ne correspond pas à la facture. Choisissez une facture fournisseur approuvée et payez exactement le reste dû, ou une facture client ouverte et encaissez au plus le reste dû.",
    fiscal:
      "Avant de comptabiliser, indiquez l’identifiant du reçu fiscal émis pour ce paiement.",
    posting:
      "Impossible de comptabiliser l’écriture. Vérifiez les comptes, la période et le cours de change.",
    wholeAmount:
      "Indiquez le montant total de l’opération. Le plafond d’espèces en dépend.",
  },
  emptyDesksHint:
    "Comptez les espèces et ouvrez une caisse avec ce montant. Notez ensuite chaque paiement ici.",
  actionQuestion: "Que voulez-vous noter ?",
  noCashAccount:
    "Chaque caisse a besoin de son propre compte de caisse, et les vôtres sont déjà pris.",
  addCashAccount: "Créer un compte de caisse",
  whichDesk: "Caisse",
  chooseDesk: "Choisir une caisse",
  payment: "Paiement",
  openingSection: "Caisse",
  wholeAmount: "C'est le montant total de l'opération, sans échéance",
  wholeHint:
    "Une opération peut être réglée en espèces jusqu’à {{amount}}. Les parts payées autrement comptent aussi.",
  confirmFiscal:
    "J’ai le justificatif et le montant est juste. Si un reçu eKasa est obligatoire, il est déjà émis.",
  cashLimit: "Plafond d’espèces par opération (EUR)",
  bill: "Facture fournisseur",
  invoice: "Facture client",
};
