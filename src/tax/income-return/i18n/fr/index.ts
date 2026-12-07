import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  title: "Déclaration de revenus ou de bénéfices",
  description:
    "Préparez une feuille de travail à partir de la comptabilité ou du registre de caisse. Justifiez les données manquantes.",
  worksheet: "Feuille de travail fiscale",
  xmlWithheld:
    "Aucun fichier XML de dépôt n’est disponible pour cette feuille.",
  instructions: "Notice officielle",
  download: "Télécharger la feuille",
  copy: "Copier la feuille",
  copied: "Feuille copiée",
  copyError: "Impossible de copier la feuille",
  trace: "Montants et sources",
  remaining: "Contrôles avant le dépôt",
  template: "Insérer le modèle de justificatifs",
  personalHelp:
    "Seul le propriétaire actif de l’entreprise peut préparer une feuille personnelle. Indiquez les références des pièces sans identifiants personnels.",
  prepare: "Préparer la feuille",
  fields: {
    company: "Entreprise",
    year: "Année fiscale civile",
    taxpayer: "Contribuable",
    kind: "Type de déclaration",
    evidence: "Justificatifs",
    evidenceHelp:
      "Données JSON facultatives. Attribuez une référence de pièce et de ligne unique à chaque montant. Une liste vide avec une référence confirme un montant nul. Pour le forfait, utilisez flat, le statut TVA none ou partYear et les références d’éligibilité et de cotisations payées.",
  },
  kind: {
    original: "Déclaration initiale",
    corrective: "Déclaration rectificative avant échéance",
    supplementary: "Déclaration complémentaire après échéance",
  },
  taxpayer: {
    corporation: "Personne morale",
    self: "Mes revenus d’activité indépendante",
  },
  errors: {
    forbidden: "Vous n’avez pas accès à cette entreprise ou à ce contribuable.",
    invalid: "Vérifiez le périmètre, les années et les références en double.",
    evidence:
      "Vérifiez le format des justificatifs, les montants et les références requises.",
    server: "Impossible de préparer la feuille fiscale.",
  },
  sources: {
    ledger: "Écritures comptabilisées",
    register: "Registre fiscal de caisse",
    document: "Référence de pièce",
    calculation: "Calcul",
    law: "Règle légale",
  },
  lines: {
    postedRevenue: "Produits comptabilisés",
    postedExpenses: "Charges comptabilisées",
    postedResult: "Résultat comptabilisé",
    profitBeforeTax: "Résultat comptable avant impôt",
    adjustment: "Ajustement fiscal",
    taxBase: "Base avant imputation des pertes",
    currentLoss: "Déficit fiscal de l’année",
    priorLoss: "Déficit antérieur imputable",
    afterLoss: "Base après imputation des pertes",
    taxableRevenue: "Recettes imposables pour déterminer le taux",
    corporateRate: "Taux d’impôt sur les sociétés",
    computedTax: "Impôt avant allégements et crédits",
    minimumTax: "Minimum d’impôt applicable",
    taxAdvances: "Acomptes justifiés",
    settlementBeforeOtherCredits:
      "Solde avant autres crédits et impôts particuliers",
    cashIncome: "Recettes imposables du registre de caisse",
    cashExpenses: "Dépenses déductibles du registre",
    unclassifiedIncome: "Autres recettes à classer",
    flatExpense: "Frais forfaitaires",
    paidInsurance: "Cotisations obligatoires versées",
    businessBase: "Base de l’activité avant abattements",
    businessLoss: "Déficit fiscal de l’activité",
    businessRate: "Barème des revenus d’activité indépendante",
    businessBracketCeiling:
      "Plafond de la tranche à 19 % pour le revenu d’activité",
  },
  blockers: {
    ledgerPeriods:
      "Vérifiez la date, la période comptable et la société de chaque écriture.",
    ledgerBalance:
      "Équilibrez les débits et les crédits de chaque écriture validée en monnaie fonctionnelle.",
    ledgerTaxAccounts:
      "Vérifiez les comptes d’impôt sur les bénéfices et les transferts de bénéfices ou de pertes aux associés.",
    corporatePeriod:
      "Justifiez les dates exactes de l’exercice fiscal. Le calcul couvre la période du 1er janvier au 31 décembre.",
    cashVatConflict:
      "Rapprochez le statut TVA déclaré des régimes enregistrés par l’entreprise pour toute l’année.",
    unsupportedCountry:
      "Le profil du pays fournit les données sources. Obtenez le formulaire et les taux locaux.",
    unsupportedYear:
      "Utilisez le formulaire et les règles de l’année choisie. Le calcul slovaque couvre 2025.",
    nonCalendar:
      "Faites contrôler par un comptable la déclaration de l’exercice décalé.",
    corporateScope:
      "Justifiez le statut de société slovaque résidente de droit commun tenant une comptabilité en partie double.",
    openBooks:
      "Régularisez les brouillons d’écriture et clôturez toutes les périodes de l’année.",
    ledgerReview:
      "Référencez le contrôle final du grand livre et confirmez les comptes d’impôt sur les bénéfices.",
    mixedCurrency:
      "Rapprochez les devises et confirmez les montants en monnaie fonctionnelle.",
    noLedger:
      "Comptabilisez et rapprochez les produits et les charges de l’année choisie.",
    reconciliation:
      "Justifiez les ajustements et vérifiez les régimes spéciaux, allégements, éléments étrangers et déductions.",
    revenueReview:
      "Rapprochez les recettes imposables de la ligne 560 séparément des produits comptables.",
    lossReview:
      "Référencez les déclarations déposées et confirmez les déficits disponibles ou un solde nul.",
    lossEligibility:
      "Faites examiner les déficits expirés, particuliers ou d’un exercice incomplet.",
    minimumTaxReview:
      "Justifiez le minimum intégral, réduit de moitié ou l’exonération.",
    advancesReview:
      "Rapprochez les acomptes des paiements et confirmez les remboursements ou un solde nul.",
    corporateFiling:
      "Faites contrôler l’identité, toutes les rubriques et les annexes requises dans le portail officiel.",
    cashReview:
      "Justifiez l’identité du contribuable, le périmètre complet de l’activité et la méthode de déduction des frais.",
    noCashMethod:
      "Vérifiez la méthode annuelle et les écritures de caisse de l’entreprise.",
    cashMethodMismatch:
      "Rapprochez la méthode du registre et le pays avant le calcul.",
    cashInsuranceOverlap:
      "Retenez une seule source de cotisations payées, le registre ou les justificatifs séparés.",
    personalEmployment:
      "Réunissez les attestations de salaires et de retenues prévues au § 5.",
    personalRentalRoyalties:
      "Vérifiez les loyers et droits d’auteur visés au § 6, al. 3 et 4.",
    personalCapital: "Vérifiez les revenus du capital visés au § 7.",
    personalOther:
      "Vérifiez les autres revenus personnels imposables visés au § 8.",
    personalForeignSpecial:
      "Vérifiez les revenus étrangers, dividendes et bases d’imposition particulières.",
    personalAllowances:
      "Vérifiez les abattements, crédits, déductions, allégements et imputations d’impôts étrangers.",
    personalFiling:
      "Complétez l’identité du contribuable, les rubriques personnelles et les annexes dans le portail officiel.",
    previousReturn:
      "Référencez la dernière déclaration du même contribuable pour la même année.",
    correctiveFiling:
      "Vérifiez l’échéance et comparez la rectificative à la dernière déclaration déposée.",
    supplementaryFiling:
      "Notez la date de découverte et rapprochez les changements de la dernière imposition établie.",
  },
};
