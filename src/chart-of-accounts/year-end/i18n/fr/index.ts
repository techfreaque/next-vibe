import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  checklist: {
    nothingHint:
      "Il n’y a rien à clôturer. Choisissez un autre exercice ou saisissez d’abord les écritures manquantes.",
    nothingTitle: "Aucune écriture sur cet exercice",
    title: "Liste de contrôle de clôture",
    next: "Étape suivante",
    steps: {
      calendar: "Attendre la fin de l’exercice",
      periods: "Vérifier les périodes de l’exercice",
      opening: "Préparer l’exercice suivant",
      ledger: "Vérifier les livres comptables",
      setup: "Vérifier le paramétrage comptable",
      posting: "Vérifier et comptabiliser la clôture",
    },
    status: {
      done: "Terminé",
      todo: "À faire",
      blocked: "Bloqué",
      later: "Plus tard",
    },
    actions: {
      periods: "Ouvrir les périodes",
      journal: "Ouvrir le journal",
      balance: "Ouvrir la balance générale",
      accounts: "Ouvrir le plan comptable",
    },
  },
  title: "Clôture de l’exercice",
  description:
    "Rapprochez les comptes et vérifiez les écritures de clôture et de réouverture.",
  tag: "Clôture comptable",
  company: "Entreprise",
  year: "Année de début de l’exercice",
  yearHelp:
    "Saisissez l’année civile au cours de laquelle commence l’exercice.",
  summary: "Rapprochement avant clôture",
  range: "Exercice",
  nextFrom: "Début de l’exercice suivant",
  currency: "Monnaie fonctionnelle",
  debit: "Débit",
  credit: "Crédit",
  difference: "Écart de la balance générale",
  beforeTax: "Résultat avant impôts",
  currentTax: "Impôt exigible comptabilisé",
  result: "Résultat après impôts",
  retained: "Comptes de report à nouveau",
  accounts: "Soldes des comptes avant clôture",
  account: "Compte",
  opening: "Solde d’ouverture",
  closing: "Solde avant clôture",
  plan: "Écritures de clôture et d’ouverture",
  entry: "Écriture",
  amount: "Montant",
  blocked: "Points à régler avant comptabilisation",
  token: "Référence de l’aperçu",
  missingAccounts: "Compte manquant",
  missingAccountsList:
    "Comptes absents du plan comptable : {{codes}}. Créez-les depuis le plan du pays ou réactivez-les, puis actualisez l’aperçu.",
  pendingReview: {
    title: "En attente de validation par un expert-comptable",
    message:
      "Aucun expert-comptable n’a encore validé la correspondance des comptes pour ce pays. Faites vérifier chaque écriture par votre cabinet avant de comptabiliser. Ce résultat n’a pas valeur de clôture certifiée.",
  },
  receipt: "Historique de comptabilisation",
  postedAt: "Comptabilisé le (UTC)",
  unavailable: "Indisponible",
  preview: "Afficher l’aperçu",
  review: "Vérifier et confirmer",
  back: "Retour",
  confirmTitle: "Comptabiliser la clôture et l’ouverture",
  confirmDescription:
    "Comptabilisez les écritures vérifiées, verrouillez l’exercice clos et ouvrez le suivant.",
  evidenceTitle: "Pièces justificatives",
  evidenceDescription:
    "Indiquez une référence pour chaque contrôle. Comptabilisez les régularisations requises avant de confirmer.",
  assessedTax: "Montant d’impôt exigible calculé",
  assessedTaxHelp:
    "Saisissez le montant en monnaie fonctionnelle avec un point décimal. Indiquez zéro uniquement si le calcul le justifie.",
  confirm:
    "Je confirme avoir vérifié les pièces et les conditions de clôture. J’autorise les écritures et le verrouillage de l’exercice.",
  posted: "Clôture comptabilisée",
  postedHelp:
    "L’exercice est verrouillé. Les soldes à reporter figurent dans les écritures d’ouverture.",
  replayed: "Les écritures ont déjà été enregistrées",
  stage: {
    nominal: "Solder les comptes de charges et de produits",
    balance: "Solder les comptes du bilan",
    result: "Transférer le résultat de l’exercice",
    opening: "Ouvrir l’exercice suivant",
  },
  evidence: {
    eligibility: "Forme sociale et conditions de clôture",
    reconciliation: "Rapprochement des livres auxiliaires",
    fx: "Évaluation des postes en devises",
    depreciation: "Amortissements et dépréciations",
    provisions: "Provisions et régularisations",
    stocktake: "Inventaire et confirmations de soldes",
    tax: "Calcul de l’impôt sur les bénéfices",
  },
  evidenceHelp: {
    eligibility:
      "Référencez le justificatif du régime en partie double applicable à la société et de l’absence d’approbation ou de dépôt définitif ou rectifié.",
    reconciliation:
      "Référencez le rapprochement des comptes clients, fournisseurs, banque, caisse et autres auxiliaires avec le grand livre.",
    fx: "Indiquez l’évaluation de clôture et les écritures, ou le dossier qui établit l’absence de régularisation.",
    depreciation:
      "Indiquez le contrôle des immobilisations et les amortissements ou dépréciations comptabilisés.",
    provisions:
      "Indiquez les justificatifs des provisions et des régularisations et les écritures correspondantes.",
    stocktake:
      "Indiquez les inventaires signés, les confirmations de soldes et le traitement des écarts.",
    tax: "Indiquez le calcul de l’impôt exigible, l’examen de l’impôt différé et les écritures ou le justificatif de l’impôt nul.",
  },
  blockers: {
    profile:
      "Aucune procédure de comptabilisation vérifiée pour ce profil pays ou cet exercice.",
    currency:
      "La monnaie fonctionnelle est manquante ou diffère de celle du profil.",
    periods:
      "L’exercice doit couvrir des périodes sans interruption, avec une dernière période ouverte et des périodes précédentes admissibles.",
    priorPeriods:
      "Une période antérieure reste modifiable. Verrouillez-la définitivement avant de reporter ses soldes.",
    openingPeriod:
      "Une période ouverte admissible doit commencer le premier jour du prochain exercice.",
    future: "Attendez la fin de l’exercice.",
    amended:
      "Une période de clôture ou d’ouverture a été rouverte. Examinez la modification avec le comptable.",
    drafts:
      "Comptabilisez ou traitez les brouillons d’écritures de l’exercice.",
    openingActivity:
      "La période d’ouverture contient des écritures ou un exercice ultérieur est définitif. Rapprochez l’ouverture séparément.",
    existingClose:
      "Le grand livre comporte déjà une clôture ou des mouvements inattendus sur les comptes techniques.",
    empty:
      "Le périmètre sélectionné ne contient aucune écriture comptabilisée.",
    valuations:
      "Une ligne au moins présente une évaluation incohérente en monnaie fonctionnelle.",
    integrity:
      "Une écriture au moins est incomplète, déséquilibrée ou rattachée à une autre entreprise ou période.",
    unbalanced:
      "La balance générale en monnaie fonctionnelle présente un écart.",
    mapping:
      "Vérifiez les comptes ordinaires et les comptes de clôture selon le profil pays.",
    priorNominal:
      "Régularisez les soldes d’ouverture de produits ou de charges des exercices précédents.",
    priorResult:
      "Résorbez le solde de l’ancien résultat en attente d’affectation.",
    foreignOpening:
      "Le report des soldes ouverts en devises doit conserver les deux monnaies.",
    precision:
      "Une ligne d’écriture dépasse la précision ou le montant maximal du grand livre.",
    taxPosting:
      "Rapprochez la charge d’impôt exigible et la dette fiscale avant de clôturer.",
  },
  errors: {
    unauthorized: "Connectez-vous pour vérifier l’exercice.",
    validation:
      "Renseignez chaque référence et confirmez explicitement la comptabilisation.",
    forbidden:
      "L’entreprise doit vous avoir attribué un rôle actif de propriétaire, d’administrateur ou de comptable.",
    server: "L’opération de clôture a échoué.",
    unknown: "Une erreur inattendue s’est produite pendant la clôture.",
    conflict: "L’aperçu a changé. Actualisez-le avant de confirmer.",
    network: "Vérifiez votre connexion et réessayez.",
    notFound: "L’exercice est introuvable.",
    unsaved: "Les modifications de vos justificatifs restent à enregistrer.",
    blocked: "Réglez les points signalés dans l’aperçu avant de comptabiliser.",
    taxMismatch:
      "L’impôt calculé diffère du montant comptabilisé. Rapprochez l’impôt et actualisez l’aperçu.",
    final: "Cet exercice possède déjà un enregistrement de clôture immuable.",
  },
};
