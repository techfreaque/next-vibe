import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  title: "Grand livre",
  titleShort: "Grand livre",
  description:
    "Chaque compte avec son solde d'ouverture, chaque écriture et sa pièce, puis le solde de clôture.",
  tag: "Grand livre",
  company: {
    label: "Société",
    description: "La société dont vous voulez consulter les comptes.",
    placeholder: "Choisir une société",
  },
  currency: {
    label: "Devise",
    description:
      "Laissez vide pour la devise de la société. Un code n'affiche que les écritures dans cette devise.",
  },
  dateFrom: {
    label: "Du",
    description: "Premier jour de la période.",
  },
  dateTo: {
    label: "Au",
    description: "Dernier jour de la période.",
  },
  accountCodeFrom: {
    label: "Du compte",
    description: "Plus petit numéro de compte inclus.",
  },
  accountCodeTo: {
    label: "Au compte",
    description: "Plus grand numéro de compte inclus.",
  },
  accountType: {
    label: "Type de compte",
    description:
      "Afficher uniquement l'actif, le passif, les capitaux propres, les produits ou les charges.",
  },
  accountTypes: {
    ASSET: "Actif",
    LIABILITY: "Passif",
    EQUITY: "Capitaux propres",
    REVENUE: "Produits",
    EXPENSE: "Charges",
  },
  page: {
    label: "Page",
  },
  pageSize: {
    label: "Comptes par page",
    description:
      "Nombre de comptes par page, chacun avec toutes ses écritures.",
  },
  columns: {
    code: "N° de compte",
    account: "Compte",
    opening: "Solde d'ouverture",
    debit: "Débit",
    credit: "Crédit",
    closing: "Solde de clôture",
    date: "Date",
    entry: "Écriture",
    source: "Pièce",
    partner: "Tiers",
    description: "Libellé",
    balance: "Solde",
  },
  totals: {
    accounts: "Comptes",
    debits: "Total débit",
    credits: "Total crédit",
    balanced: "Débit égal au crédit",
  },
  widget: {
    back: "Retour",
    selectCompany: "Choisissez une société pour ouvrir son grand livre.",
    loading: "Chargement du grand livre",
    empty: "Aucune écriture ni aucun solde sur cette période.",
    noLines: "Aucune écriture sur la période",
    openingRow: "Solde d'ouverture",
    closingRow: "Solde de clôture",
    periodTotal: "Mouvements de la période",
    balanced: "Le total débit égale le total crédit sur la période.",
    unbalanced: "Le débit et le crédit diffèrent de {{amount}}.",
    pageInfo: "Comptes {{from}} à {{to}} sur {{total}}",
    previous: "Comptes précédents",
    next: "Comptes suivants",
    openEntry: "Ouvrir l'écriture {{entry}}",
    openSource: "Ouvrir la pièce",
    downloadCsv: "Télécharger le CSV",
    copyCsv: "Copier le CSV",
    copiedCsv: "CSV copié",
    copyFailed: "Copie impossible",
    mixedCurrency:
      "Des écritures sont en plusieurs devises sans contre-valeur en devise de la société. Choisissez une devise.",
  },
  success: {
    title: "Grand livre prêt",
    description: "Les écritures et soldes de la période sont chargés.",
  },
  errors: {
    validation: {
      title: "Vérifiez les filtres",
      description: "Choisissez une société et une période valide.",
    },
    unauthorized: {
      title: "Connexion requise",
      description: "Connectez-vous pour consulter le grand livre.",
    },
    forbidden: {
      title: "Accès refusé",
      description: "Vous n'avez pas accès à la comptabilité de cette société.",
    },
    notFound: {
      title: "Introuvable",
      description: "Société ou compte introuvable.",
    },
    server: {
      title: "Grand livre non chargé",
      description: "Relancez le rapport.",
    },
    network: {
      title: "Connexion indisponible",
      description: "Vérifiez votre connexion et réessayez.",
    },
    conflict: {
      title: "Plusieurs devises",
      description:
        "Certaines écritures n'ont pas de contre-valeur en devise de la société. Choisissez une devise.",
    },
    unknown: {
      title: "Erreur inattendue",
      description: "Réessayez ou contactez le support.",
    },
    unsavedChanges: {
      title: "Modifications non enregistrées",
      description: "Enregistrez ou annulez vos modifications avant de partir.",
    },
  },
};
