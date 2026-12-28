import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  back: "Retour",
  save: "Enregistrer",
  fields: {
    company: "Entreprise",
    year: "Année civile",
    month: "Mois",
    monthHelp: "Laissez ce champ vide pour afficher toute l’année civile.",
    page: "Page",
    id: "Identifiant de l’écriture",
    cashDate: "Date d’encaissement ou de paiement",
    classification: "Catégorie",
    amount: "Montant",
    amountHelp:
      "Saisissez un montant positif avec quatre décimales au maximum. Utilisez un point décimal.",
    currency: "Code de devise",
    reference: "Référence du justificatif",
    referenceHelp:
      "Indiquez la référence d’un reçu, d’un paiement bancaire ou d’un document. Utilisez une référence distincte pour chaque paiement ou fraction.",
    from: "Du",
    until: "Avant le",
    method: "Méthode de suivi",
    wholeYear: "Toute l’année",
  },
  methods: {
    actual: "Frais réels",
    flatRate: "Déduction forfaitaire",
  },
  classes: {
    taxableIncome: "Recette imposable",
    otherIncome: "Autre recette",
    deductible: "Dépense déductible",
    nonDeductible: "Dépense non déductible",
    paidContribution: "Cotisations payées admissibles",
  },
  list: {
    title: "Registre fiscal",
    description:
      "Consignez les encaissements et les paiements. Consultez les totaux par mois ou année civile.",
    ledger:
      "Cette méthode s’applique aux saisies manuelles. Les factures, la banque et la caisse continuent d’utiliser le journal comptable habituel.",
    total: "Écritures trouvées",
    legalSources: "Texte de loi officiel",
    sourceLink:
      "Loi slovaque relative à l’impôt sur le revenu, version {{version}}",
    transactions: "Encaissements et paiements",
    recordCount: "Écritures trouvées : {{count}}",
    chooseCompany:
      "Choisissez l’entreprise dont vous souhaitez consulter les écritures.",
    empty: "Aucune écriture pour cette période",
    emptyHint:
      "Saisissez chaque encaissement et décaissement avec sa date et la référence du justificatif.",
    noMethod: "Choisissez la méthode de suivi pour cette année.",
    summary: "Totaux par devise",
    income: "Total des recettes encaissées",
    taxableIncome: "Recettes imposables encaissées",
    flatRateConditional:
      "Le profil de la Slovaquie couvre la déduction forfaitaire de 2026 pour les personnes physiques qui remplissent les conditions.",
    flatRateUnverified:
      "Les règles du forfait restent à vérifier pour le pays de cette entreprise et l’année choisie. Vous pouvez saisir les frais réels à la main.",
    estimate: "Estimation annuelle du forfait",
    estimateScope:
      "Cette estimation repose sur les paiements saisis ici et sur votre confirmation. Utilisez le registre complet pour préparer votre déclaration.",
    estimateBlocked:
      "Estimation indisponible. Vérifiez le profil du pays et la nécessité d’une conversion vérifiée en EUR des recettes ou cotisations admissibles.",
    annualOnly:
      "Effacez le mois pour afficher l’estimation annuelle du forfait.",
    allowance: "Montant forfaitaire",
    deduction: "Total estimé de la déduction",
  },
  method: {
    title: "Choisir la méthode de suivi",
    description:
      "Choisissez la méthode une fois par année civile. Saisissez ici vos encaissements et paiements.",
    confirmEligibility:
      "Je confirme remplir les conditions pour l’ensemble de l’année choisie",
    eligibilityDetails:
      "Confirmez que vous êtes une personne physique qui perçoit des revenus relevant de l’article 6, paragraphe 1 ou 2, au cours d’un exercice fiscal ordinaire correspondant à l’année civile, que vous avez été assujetti à la TVA pendant une partie de l’année au plus et que vous appliquerez le forfait à ces revenus.",
    eligibilityReference: "Justificatif d’admissibilité",
    saved: "Méthode de suivi enregistrée",
  },
  entry: {
    title: "Ajouter un encaissement ou un paiement",
    description:
      "Indiquez le jour où l’argent a été encaissé ou payé et la référence du justificatif.",
    eligibleIncomeHelp:
      "Incluez uniquement les recettes imposables relevant de l’article 6, paragraphe 1 ou 2.",
    contributionHelp:
      "Choisissez cette catégorie pour les cotisations obligatoires de sécurité sociale ou de santé payées et justifiées, liées aux revenus admissibles et jamais déduites au titre d’une période antérieure.",
    saved: "Écriture enregistrée",
  },
  errors: {
    invalid: "Vérifiez la date, le montant et la référence du justificatif.",
    forbidden:
      "Cette action requiert de faire partie de l’entreprise et d’avoir les droits correspondants.",
    methodRequired:
      "Un administrateur de l’entreprise doit choisir la méthode de suivi pour l’année de ce paiement.",
    methodConflict:
      "Une autre méthode ou référence justificative existe déjà pour cette année.",
    server: "Le traitement du registre fiscal a échoué.",
    unsaved: "Enregistrez ou abandonnez vos modifications avant de quitter.",
    profile:
      "La méthode forfaitaire est indisponible pour le pays de cette entreprise et l’année choisie.",
    eligibility:
      "Confirmez les conditions du forfait et saisissez une référence justificative.",
    classification: "Cette catégorie est indisponible pour la méthode choisie.",
    centPrecision:
      "Utilisez deux décimales au maximum pour les recettes et cotisations admissibles en EUR.",
  },
};
