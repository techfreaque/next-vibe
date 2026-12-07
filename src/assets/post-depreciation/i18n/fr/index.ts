import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  title: "Amortissement comptable",
  description:
    "Vérifiez une immobilisation et un mois. La validation comptabilise la charge au grand livre. L’amortissement fiscal et les projections restent distincts.",
  company: "Entreprise",
  asset: "Immobilisation",
  month: "Mois d’amortissement",
  monthHelp: "Saisissez le mois au format AAAA-MM.",
  from: "Calcul à partir du",
  through: "Calcul jusqu’au",
  bookingDate: "Date d’écriture",
  amount: "Dotation aux amortissements",
  receiptAmount: "Dotation d’origine",
  currency: "Monnaie fonctionnelle",
  debit: "Débit · Charge d’amortissement",
  credit: "Crédit · Amortissements cumulés",
  approvalReference: "Référence de validation comptable",
  preview: "Vérifier l’écriture",
  post: "Comptabiliser l’amortissement",
  confirmHelp:
    "Vérifiez le montant, les comptes et la date avant de comptabiliser.",
  confirm: "J’approuve ces lignes pour leur inscription au grand livre.",
  token: "Référence de vérification",
  blocked: "Comptabilisation bloquée",
  receipt: "Historique des écritures",
  status: "Statut",
  posted: "Comptabilisée",
  reversed: "Contrepassée",
  journal: "Écriture d’origine",
  reversal: "Écriture de contrepassation",
  blockers: {
    currency:
      "L’immobilisation et sa validation doivent utiliser la monnaie fonctionnelle configurée pour l’entreprise.",
    precision:
      "Le coût d’acquisition et la valeur résiduelle doivent être exprimés en unités divisionnaires entières de la monnaie fonctionnelle.",
    unsupported:
      "Aucun plan comptable compatible ne couvre ce mois pour cette immobilisation mise en service.",
    zero: "La dotation du mois est nulle après arrondi.",
    future: "Le mois peut être comptabilisé à partir de son dernier jour.",
    period:
      "La date de l’écriture doit relever d’une période ouverte, sans chevauchement avec une période clôturée ou verrouillée.",
    year: "Une clôture annuelle couvre cette date ou une date ultérieure. Faites valider la correction par la comptabilité.",
    approval:
      "La comptabilité doit valider une paire de comptes en vigueur pour cette immobilisation, cette entreprise, ce pays et ce mois.",
    accounts:
      "Les comptes validés doivent rester actifs, mouvementables et correctement classés dans le plan de comptes de l’entreprise.",
  },
  errors: {
    validation: "Vérifiez le mois, l’immobilisation et la confirmation.",
    signIn: "Connectez-vous pour vérifier l’amortissement comptable.",
    forbidden:
      "Vous devez être comptable, administrateur ou propriétaire de l’entreprise.",
    notFound: "Cette immobilisation est introuvable dans l’entreprise.",
    stale: "Générez un nouvel aperçu avant de comptabiliser.",
    posted:
      "Une écriture existe déjà pour cette immobilisation et ce mois. Ouvrez la vérification pour voir l’historique.",
    history:
      "Les liens entre les écritures sont incohérents. Demandez à la comptabilité de les rapprocher.",
    server: "L’opération d’amortissement n’a pas abouti.",
    network: "Le service comptable est inaccessible.",
    unsaved: "Votre confirmation n’a pas encore été envoyée.",
  },
};
