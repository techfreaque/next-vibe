import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tags: {
    tax: "fiscalité",
    vat: "TVA",
    oss: "OSS",
    withholding: "retenue à la source",
  },
  enums: {
    scheme: {
      union: "Régime de l'Union (OSS)",
      nonUnion: "Régime hors Union (OSS)",
      import: "Régime d'importation (IOSS)",
    },
    incomeType: {
      dividends: "Dividendes",
      interest: "Intérêts",
      royalties: "Redevances et licences",
      services: "Prestations de non-résidents",
      other: "Autres revenus",
    },
    direction: {
      withheld: "Nous avons retenu l’impôt",
      suffered: "On nous a retenu l’impôt",
    },
    basis: {
      statutory: "Taux légal",
      treaty: "Taux conventionnel",
      exempt: "Exonéré",
      manual: "Taux saisi manuellement",
    },
    status: {
      open: "En attente",
      remitted: "Versée au fisc",
      credited: "Imputée sur notre déclaration",
      cancelled: "Annulée",
    },
    exclusion: {
      domestic: "Vente nationale",
      b2b: "Client professionnel avec numéro de TVA intracommunautaire",
      outsideScheme: "Hors de ce régime",
      notTaxed: "Sans TVA",
      noCountry: "Pays du client manquant",
    },
  },
  fields: {
    companyId: "Société",
    scheme: "Régime",
    period: "Période",
    periodHelp:
      "Trimestre, par ex. 2026-Q3. Régime d'importation : mois, par ex. 2026-10.",
    country: "État membre",
    rate: "Taux de TVA",
    standardRate: "Taux normal sur place",
    documents: "Pièces",
    net: "Base imposable",
    vat: "TVA",
    rows: "Livraisons",
    corrections: "Corrections des périodes antérieures",
    correctedPeriod: "Corrige",
    excluded: "Exclu",
    threshold: "Seuil européen",
    thresholdExceeded: "Au-delà du seuil de 10 000 EUR",
    csv: "Export (CSV)",
    legalBasis: "Base légale",
    totalVat: "TVA due",
    direction: "Type",
    counterparty: "Bénéficiaire ou payeur",
    payeeName: "Qui avez-vous payé, ou qui vous a payé ?",
    counterpartyCountry: "Pays de résidence",
    counterpartyCountryHelp:
      "Pays de résidence fiscale de l’autre partie, par exemple US ou CZ.",
    incomeType: "Type de revenu",
    paymentDate: "Date de paiement",
    currency: "Devise",
    gross: "Montant brut",
    treatyRatePercent: "Taux conventionnel (%)",
    treatyRateHelp:
      "Uniquement avec un certificat de résidence fiscale valide du bénéficiaire.",
    exempt: "Exonéré (directive UE ou décision)",
    nonCooperative: "Bénéficiaire dans un État ou territoire non coopératif",
    manualRatePercent: "Taux retenu (%)",
    manualRateHelp:
      "Pour un impôt retenu sur vos revenus, ou si votre pays ne prévoit pas de taux légal pour ce revenu.",
    certificateRef: "Référence du certificat ou de la décision",
    sourceDocumentId: "Facture fournisseur ou client",
    basis: "Fondement",
    appliedRate: "Taux",
    withheld: "Impôt retenu",
    netPaid: "Versé",
    dueDate: "Échéance",
    status: "Statut",
    settledOn: "Payé ou imputé le",
    settlementRef: "Référence du paiement ou de la déclaration",
    correctsRecordId: "Écriture à corriger",
    correctsRecordIdHelp: "L’écriture erronée que celle-ci remplace.",
    correctionReason: "Qu’est-ce qui était faux ?",
    correctionReasonHelp:
      "Reste avec l’écriture, pour que le motif soit visible lors d’un contrôle.",
    year: "Année",
    records: "Écritures",
    toRemit: "Reste à verser au fisc",
    remitted: "Versée au fisc",
    creditable: "Retenue subie imputable",
    profileId: "Règles du pays",
  },
  oss: {
    title: "Déclaration OSS et IOSS",
    titleShort: "OSS / IOSS",
    description:
      "La TVA sur vos ventes aux particuliers dans les autres pays de l'UE, par pays et par taux, avec les corrections des périodes antérieures et un CSV pour le guichet unique.",
    success: "Montants OSS calculés",
    currentPeriod: "Période en cours",
    openCustomers: "Ouvrir les clients",
    missingCountry:
      "Il manque le pays du client pour {{count}} ventes. Ajoutez-le à ces clients, sinon de la TVA peut manquer ici.",
    noSupplies:
      "Aucune vente aux particuliers dans d'autres pays de l'UE sur cette période.",
    rateMismatch:
      "Ce taux diffère du taux normal. Vérifiez qu'un taux réduit s'applique.",
  },
  withholdingList: {
    title: "Registre des retenues à la source",
    titleShort: "Retenue à la source",
    description:
      "Les retenues opérées sur vos paiements à l'étranger qu'il reste à verser, et celles subies sur vos revenus que vous pouvez imputer.",
    success: "Registre chargé",
    empty: "Aucune retenue à la source enregistrée.",
    emptyHint:
      "L’impôt retenu sur les paiements à l’étranger. Enregistrez un paiement pour voir le taux, l’impôt et l’échéance.",
    add: "Saisir un paiement",
  },
  withholdingGet: {
    title: "Retenue à la source",
    titleShort: "Retenue",
    description:
      "Un paiement avec l’impôt retenu, son échéance et s’il est réglé.",
    success: "Retenue chargée",
    markPaid: "Marquer comme payé",
    markCredited: "Marquer comme imputé",
    markOffset: "Marquer comme compensée",
    correct: "Corriger",
    reverse: "Annuler l’écriture",
    reversedOn: "Annulée le {{date}}",
    counterEntry: "Contre-passation",
    counterEntryHelp:
      "Annule une écriture déjà réglée. Le fisc vous doit ce montant ou le compense.",
    openCounterEntry: "Ouvrir la contre-passation",
    originalEntry: "Ouvrir l’écriture d’origine",
    replacedEntry: "Ouvrir l’écriture remplacée",
    correctedEntry: "Ouvrir l’écriture corrigée",
  },
  withholdingCreate: {
    title: "Saisir une retenue à la source",
    titleShort: "Saisir",
    description:
      "Indiquez le paiement. Le taux découle des règles de votre pays, d'une convention fiscale ou d'une exonération ; l'impôt et l'échéance sont calculés pour vous.",
    success: "Retenue à la source enregistrée",
    submit: "Enregistrer",
  },
  withholdingCorrect: {
    title: "Corriger l’écriture",
    description:
      "Modifiez ce qui était faux, puis enregistrez. L’ancienne écriture reste visible comme annulée. Si son impôt était déjà versé ou imputé, une contre-passation le reprend et seule la différence reste due.",
    submit: "Enregistrer la correction",
  },
  withholdingReverse: {
    title: "Annuler cette écriture",
    titleShort: "Annuler",
    description:
      "Si l’impôt est encore dû, l’écriture est marquée comme annulée. S’il a déjà été versé ou imputé, l’écriture reste et une contre-passation reprend le montant. Rien n’est supprimé.",
    success: "Écriture annulée",
    submit: "Annuler l’écriture",
  },
  withholdingRemit: {
    title: "Marquer comme versée ou imputée",
    titleShort: "Régler",
    description:
      "Indiquez quand la retenue a été versée au fisc, ou sur quelle déclaration vous avez imputé la retenue subie.",
    success: "Écriture réglée",
    submit: "Enregistrer",
  },
  draft: {
    title: "Brouillon pour votre expert-comptable",
    notice:
      "Les taux et les règles sont indicatifs. Faites-les valider par votre expert-comptable avant de déclarer ou de payer.",
  },
  errors: {
    validation: {
      title: "Saisie invalide",
      description: "Vérifiez les champs et réessayez.",
    },
    unauthorized: {
      title: "Non connecté",
      description: "Connectez-vous pour accéder aux registres fiscaux.",
    },
    forbidden: {
      title: "Accès refusé",
      description: "Votre rôle dans cette société ne le permet pas.",
    },
    notFound: {
      title: "Introuvable",
      description: "Société ou écriture introuvable.",
    },
    conflict: {
      title: "Conflit",
      description:
        "Les données ont changé entre-temps. Rechargez puis réessayez.",
    },
    network: {
      title: "Erreur réseau",
      description: "Le serveur est injoignable. Réessayez.",
    },
    server: {
      title: "Erreur serveur",
      description:
        "Un problème est survenu de notre côté. Réessayez dans un instant.",
    },
    unknown: {
      title: "Erreur inattendue",
      description: "Une erreur inattendue s'est produite.",
    },
    unsavedChanges: {
      title: "Modifications non enregistrées",
      description: "Enregistrez ou annulez vos modifications avant de quitter.",
    },
    noCountry: "Renseignez d'abord le pays de la société.",
    periodFormat:
      "Indiquez un trimestre comme 2026-Q3, ou un mois comme 2026-10 pour le régime d'importation.",
    schemeNotApplicable:
      "Ce régime ne s'applique pas à une société établie en {{country}}.",
    tooMany:
      "Trop de pièces sur cette période. Choisissez une période plus courte.",
    noRate:
      "Aucun taux légal pour ce revenu en {{country}}. Saisissez le taux retenu.",
    treatyAboveStatutory:
      "Le taux conventionnel ne peut pas dépasser le taux légal.",
    certificateRequired:
      "Un taux conventionnel ou une exonération exige la référence du certificat de résidence fiscale ou de la décision.",
    manualRateRequired:
      "Saisissez le taux que le payeur a retenu sur vos revenus.",
    notConfigured:
      "Les règles de retenue à la source pour {{country}} ne sont pas encore configurées. Saisissez le taux retenu manuellement.",
    alreadySettled: "Cette écriture est déjà réglée.",
    reasonRequired: "Indiquez ce qui était faux dans l’ancienne écriture.",
    alreadyReversed:
      "Cette écriture est déjà annulée ou est elle-même une contre-passation.",
  },
};
