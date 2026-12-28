import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  title: "Livre de caisse",
  description: "L'argent en caisse, avec chaque entrée et sortie.",
  company: "Entreprise",
  desk: "Nom court de la caisse",
  deskHelp:
    "Saisissez au plus 24 lettres, chiffres ou traits d’union. Chaque caisse dispose d’une série par devise.",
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
    "À l’ouverture, indiquez la référence du comptage des espèces. Pour chaque paiement, utilisez une référence de pièce distincte.",
  accountant: "Comptable externe ayant validé l’ouverture",
  acceptedOn: "Date de validation",
  acceptance: "Référence de la validation externe",
  acceptanceTitle: "Validation du comptable externe",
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
    "Saisissez les espèces comptées au début de la date choisie. Le montant doit correspondre au solde antérieur du compte dédié. Saisissez zéro pour une caisse vide.",
  confirm:
    "J’ai vérifié le comptage des espèces et consigné la validation du comptable externe.",
  confirmVoucher:
    "J’ai vérifié les justificatifs et le montant total dû. Le règlement et l’opération ont eu lieu en Slovaquie. Si un reçu fiscal est obligatoire, il a déjà été émis.",
  saved: "Mouvement de caisse enregistré",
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
    balance: "Le paiement rendrait le solde de caisse négatif.",
    account:
      "Choisissez un compte actif du type voulu sur lequel cette entreprise peut comptabiliser.",
    accountInUse:
      "Ce compte est déjà affecté à une caisse. Choisissez un compte distinct.",
    carry:
      "Le comptage doit correspondre au solde avant l’ouverture. Traitez d’abord les écritures à partir de cette date ou dans une autre devise.",
    acceptance:
      "Indiquez le nom du comptable externe, la date et la référence de sa validation.",
    rule: "Aucune règle vérifiée ou aucun cours officiel ne couvre ce paiement. La comptabilisation est bloquée.",
    limit:
      "Le total du contrat ou des paiements dépasse le plafond, ou le montant total déclaré a changé.",
    document:
      "Vérifiez la facture, la devise, le solde et le compte de tiers. Dans la devise fonctionnelle, les clients peuvent régler une partie de leur facture et les fournisseurs doivent être réglés intégralement.",
    fiscal:
      "Avant de comptabiliser, indiquez l’identifiant du reçu fiscal émis pour ce paiement.",
    posting:
      "Impossible de comptabiliser l’écriture. Vérifiez les comptes, la période et le cours de change.",
  },
  emptyDesksHint:
    "Comptez les espèces et ouvrez une caisse avec ce montant. Notez ensuite chaque paiement ici.",
  whichDesk: "Caisse",
  payment: "Paiement",
  openingSection: "Caisse",
  moreSection: "Correspond à une facture",
  wholeAmount: "C'est le montant total de l'opération, sans échéance",
  wholeHint:
    "La limite en espèces compte tout ce qui est convenu avec le même partenaire, même payé autrement.",
};
