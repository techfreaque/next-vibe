import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tags: { tax: "Fiscalité", vatReturn: "Déclaration de TVA" },
  title: "Brouillon de déclaration de TVA",
  titleShort: "Brouillon TVA",
  description:
    "Préparez un brouillon de TVA et exportez les montants pour les vérifier.",
  company: {
    label: "Entreprise",
    description: "L'entreprise concernée par la déclaration",
  },
  workflow: {
    filingDue:
      "Déposez la déclaration au plus tard le {{date}}, selon le délai habituel.",
    excludedNotice:
      "Il manque {{amount}} de taxe dans le brouillon. Vérifiez les justificatifs signalés.",
    openOriginals: "Ouvrir les justificatifs originaux",
    handOver: "Transmettre écritures et justificatifs (DATEV)",
    documents: "Voir les factures et justificatifs",
    adviser: "Pour votre comptable",
    overview: "Vue d’ensemble",
    detail: "Déclaration et dépôt",
    scope:
      "Voici les justificatifs enregistrés pour cette période. La taxe sur certains achats est calculée séparément. Les montants écartés sont signalés.",
    empty: "Aucun justificatif correspondant.",
    search: "Recherchez un numéro de pièce",
    more: "Afficher plus de justificatifs",
    file: "Télécharger le tableau pour votre comptable",
    saved:
      "Le tableau est prêt au téléchargement. Transmettez-le à votre comptable avec les pièces originales et vérifiez les points signalés. La déclaration reste à déposer.",
    draft: "Brouillon · vérifiez le montant avant paiement",
    source: "Type de pièce",
    date: "Date prise en compte",
    tax: "Montant de la taxe",
    excluded: "Écarté du brouillon",
    separate: "Taxe calculée séparément",
    fileTooLarge:
      "Le tableau est trop volumineux. Téléchargez le tableau de la déclaration et examinez les pièces séparément.",
    reference: "Numéro de pièce",
    taxBase: "Montant hors taxe",
    noPayment: "Rien à payer",
    periodError: "Choisissez une période valide.",
  },
  period: {
    label: "Période",
    description:
      "Mois ou trimestre. Pour les petites entreprises allemandes, l’année civile est aussi disponible.",
    month: "{{month}} {{year}}",
    quarter: "T{{quarter}} {{year}}",
  },
  disclaimer:
    "Vérifiez les montants avant de déposer la déclaration sur votre espace fiscal.",
  summary: "{{company}}, du {{from}} au {{to}}",
  formats: {
    DE_UST_ANNUAL: "Déclaration annuelle de TVA allemande",
    SK_DPH: "Feuille de calcul de la TVA slovaque (modèle DPHv25)",
    DE_USTVA: "Déclaration de TVA allemande (UStVA)",
    DE_EUR_SMALL_BUSINESS: "Synthèse EÜR (franchise § 19 UStG)",
    AT_UVA: "Déclaration de TVA autrichienne (U30)",
    AT_EA_SMALL_BUSINESS: "Synthèse recettes-dépenses (§ 6 al. 1 Z 27 UStG)",
    GENERIC_VAT: "Synthèse de TVA par taux",
  },
  dueByFormat: {
    DE_UST_ANNUAL:
      "Saisissez les chiffres dans la déclaration annuelle de TVA sur Mein ELSTER. Vos acomptes sont encore à déduire.",
    SK_DPH:
      "À déposer par voie électronique au plus tard le 25 du mois suivant.",
    DE_USTVA: "Échéance le 10 du mois suivant via ELSTER.",
    DE_EUR_SMALL_BUSINESS:
      "Synthèse annuelle EÜR avec la déclaration de revenus.",
    AT_UVA: "Échéance le 15 du deuxième mois suivant via FinanzOnline.",
    AT_EA_SMALL_BUSINESS: "Synthèse annuelle pour petites entreprises.",
    GENERIC_VAT:
      "Vérifiez la date limite auprès de votre administration fiscale.",
  },
  smallBusiness: {
    title: "Aucune déclaration de TVA requise (franchise petite entreprise)",
    body: {
      DE_UST_ANNUAL: "",
      SK_DPH: "Cette entreprise n'est pas assujettie à la TVA.",
      DE_USTVA: "Aucune déclaration UStVA périodique n'est requise.",
      DE_EUR_SMALL_BUSINESS:
        "L’exonération du § 19 couvre vos ventes. Déclarez la TVA due au titre du § 13b pour les périodes concernées. Le récapitulatif EÜR figure ci-dessous.",
      AT_UVA: "Aucune déclaration UVA périodique n'est requise.",
      AT_EA_SMALL_BUSINESS:
        "Cette entreprise applique la franchise § 6 al. 1 Z 27 UStG. Voici votre synthèse recettes-dépenses pour la période.",
      GENERIC_VAT: "Aucune déclaration de TVA n'est requise pour ce régime.",
    },
  },
  xmlSection: {
    SK_DPH: "Relevé de contrôle (KV DPH)",
    DE_USTVA: "XML ELSTER UStVA",
    DE_EUR_SMALL_BUSINESS: "Export XML",
    AT_UVA: "XML FinanzOnline UVA (U30)",
    AT_EA_SMALL_BUSINESS: "Export XML",
    GENERIC_VAT: "Export XML",
  },
  enums: {
    vatXmlValidation: {
      noXml: "Ce rapport est disponible uniquement au format CSV.",
      portalUpload:
        "Téléchargez le fichier, connectez-vous à Mein ELSTER, ouvrez la déclaration provisoire de TVA (UStVA) et choisissez l'envoi de données de formulaire. Le portail remplit les champs et les vérifie. Comparez les chiffres et envoyez la déclaration depuis le portail. Avant cela, elle n'est pas déposée.",
      draftOnly:
        "Vous pouvez télécharger un brouillon XML sans validation pour le vérifier.",
      unsupportedPeriod:
        "Aucun schéma XML pris en charge pour cette période. Utilisez le formulaire qui s’applique.",
      validatorUnavailable:
        "Le service de validation XML est indisponible. Réessayez plus tard.",
      schemaUnavailable:
        "Le schéma XML local est indisponible. Réessayez plus tard.",
      invalid:
        "Le fichier XML ne respecte pas le schéma XSD. Vérifiez les données de l’entreprise et les opérations.",
      valid:
        "Le fichier XML respecte le schéma XSD. Vérifiez les montants avant le dépôt.",
    },
  },
  headline: {
    title: "En bref",
    outputVat: "TVA collectée",
    outputVatHint: "Facturée aux clients, autoliquidation comprise",
    inputVat: "TVA déductible",
    inputVatHint: "Payée sur les factures fournisseurs",
    netDue: "TVA à payer",
    refund: "Crédit de TVA",
  },
  reconciliation: {
    openDocument: "Ouvrir le document",
    hide: "Masquer",
    show: "Afficher",
    uncheckedHint:
      "Ils ont été comptabilisés sans leurs informations fiscales, par exemple lors d’un import. Leurs montants figurent dans la déclaration. Comparez la TVA avec le document d’origine.",
    unchecked: "Impossible à vérifier automatiquement : {{count}}",
    differences: "Ne concordent pas : {{count}}",
    allGood: "Tous les documents concordent avec la comptabilité.",
    title: "Vérification avant le dépôt",
    summary: "{{affected}} documents sur {{checked}} sont à regarder.",
    empty:
      "Aucune facture de vente ou d’achat comptabilisée pour cette période.",
    scope: "La TVA de chaque facture est comparée à ce qui est comptabilisé.",
    profileUnavailable:
      "Aucun profil de TVA ne couvre le pays de cette entreprise.",
    sourceDelta: "Écarts sur les pièces {{amount}}",
    inputDelta: "Écarts de TVA déductible {{amount}}",
    outputDelta: "Écarts de TVA collectée {{amount}}",
    reversal: "Contrepassation",
    taxDate: "Date fiscale {{date}}",
    line: "Ligne {{number}}",
    openJournal: "Ouvrir l’écriture",
    document: {
      invoice: "Facture de vente",
      creditNote: "Avoir",
      bill: "Facture fournisseur",
      expenseReport: "Note de frais",
      supplierCreditNote: "Avoir fournisseur",
    },
    reason: {
      sourceAmount:
        "La TVA de cette ligne ne correspond pas à quantité × prix × taux.",
      postedAmount: "La comptabilité indique une autre TVA que le document.",
      unresolvedRate:
        "Ce taux de TVA est-il le bon pour ce pays et cette date ?",
      missingHistory:
        "Aucune information fiscale n’est enregistrée avec ce document.",
      missingLines: "Ce document n’a pas de lignes à vérifier.",
      sourceTotals: "Les lignes ne donnent pas le total du document.",
      missingPosting: "Ce document n’est pas encore comptabilisé.",
      postingLink: "Vérifiez le lien entre la pièce et l’écriture.",
      postingPeriod:
        "La date de l’écriture est hors de la période comptable associée.",
      postingCurrency:
        "La TVA comptabilisée est libellée dans une autre devise que celle de la pièce.",
      reversalLink: "Vérifiez le lien vers l’écriture d’origine.",
      reverseCharge:
        "Confirmez la base, le taux, la date ou le droit à déduction pour l’autoliquidation.",
      reversalAmount:
        "La contrepassation de TVA diffère des mouvements d’origine.",
    },
    amount: {
      source: "Calculé {{expected}} · Enregistré {{actual}}",
      input: "TVA déductible attendue {{expected}} · Comptabilisée {{actual}}",
      output: "TVA collectée attendue {{expected}} · Comptabilisée {{actual}}",
      review: "Attendu {{expected}} · Enregistré {{actual}}",
    },
  },
  xmlValidation: {
    title: "Fichier XML de déclaration",
    schema: "Schéma",
    worksheetOutOfPeriod:
      "La feuille de calcul utilise le modèle DPHv25, applicable depuis juillet 2025. Consultez le formulaire en vigueur pour la période choisie.",
  },
  lines: {
    title: "Lignes de déclaration",
    line: "Ligne",
    meaning: "Signification",
    rate: "Taux",
    form: {
      deKz81: "Ventes taxées à 19 %",
      deKz86: "Ventes taxées à 7 %",
      deKz41: "Livraisons exonérées de biens à des entreprises de l'UE",
      deKz43:
        "Autres ventes exonérées ouvrant droit à déduction (exportations)",
      deKz21: "Services à des entreprises de l'UE, non imposables en Allemagne",
      deKz45: "Autres ventes imposées à l'étranger (clients hors UE, OSS)",
      deKz48: "Ventes exonérées sans droit à déduction",
      deKz46: "Services de fournisseurs de l'UE (vous payez la TVA)",
      deKz84: "Autres achats où vous payez la TVA (autoliquidation)",
      deKz66: "TVA déductible sur les factures fournisseurs",
      deKz67: "TVA déductible sur les achats en autoliquidation",
      deKz83: "TVA à payer ou à rembourser",
      deKz816: "TVA de l'année avant déduction des acomptes",
      deKz846: "Services de fournisseurs de l'UE (vous payez la TVA)",
      deKz877: "Autres achats où vous payez la TVA (autoliquidation)",
      deZeile74: "Total de la TVA autoliquidée avant acomptes",
      eurRevenue: "Total des recettes de l'entreprise",
      eurExpenses: "Total des dépenses de l'entreprise",
      eurResult: "Bénéfice ou perte",
      atKz000: "Montant net total de toutes les ventes",
      atKz011: "Exportations exonérées",
      atKz017: "Livraisons exonérées de biens à des entreprises de l'UE",
      atKz022: "Ventes au taux normal de 20 %",
      atKz029: "Ventes au taux réduit de 10 %",
      atKz006: "Ventes au taux réduit de 13 %",
      atKz057: "TVA due sur les achats en autoliquidation",
      atKz060: "Total de la TVA déductible",
      atKz095: "TVA à payer ou à rembourser",
      outRate: "Ventes taxées à {{rate}} %",
      outZero: "Ventes à taux zéro, exportations et ventes exonérées",
      reverseCharge: "Achats où vous payez la TVA (autoliquidation)",
      outTotal: "Total de la TVA collectée",
      inputVat: "TVA déductible",
      netPayable: "TVA à payer",
      netRefundable: "TVA à rembourser",
    },
    base: "Base imposable",
    amount: "Montant",
    r01: "Base imposable à 19 %",
    r02: "TVA à 19 %",
    r01a: "Base imposable à 5 %",
    r02a: "TVA à 5 %",
    r03: "Base imposable à 23 %",
    r04: "TVA à 23 %",
    r09: "Autoliquidation, base à 19 % (vous payez la taxe)",
    r10: "Autoliquidation, TVA à 19 %",
    r09a: "Autoliquidation, base à 5 %",
    r10a: "Autoliquidation, TVA à 5 %",
    r09b: "Autoliquidation, base à 23 %",
    r10b: "Autoliquidation, TVA à 23 %",
    r13: "Opérations exonérées",
    r14: "dont livraisons intracommunautaires de biens (§ 43)",
    r15: "dont exportations (§§ 46, 47)",
    r17: "TVA collectée totale",
    r18: "TVA déductible à 19 %",
    r18a: "TVA déductible à 5 %",
    r19: "TVA déductible à 23 %",
    r20: "dont factures nationales à 19 %",
    r20a: "dont factures nationales à 5 %",
    r21: "dont factures nationales à 23 %",
    r24: "Régularisations de base (avoirs, § 25)",
    r25: "Régularisations de TVA (avoirs, § 25)",
    r28: "Régularisation de la TVA déduite (§ 53)",
    r32: "TVA à payer",
    r33: "Crédit de TVA (remboursement)",
  },
  sections: {
    title: "Relevé de contrôle",
    section: "Section",
    count: "Lignes",
    A1: "A.1 Factures émises à des assujettis",
    A2: "A.2 Factures émises en autoliquidation nationale",
    B1: "B.1 Factures reçues, vous payez la taxe",
    B2: "B.2 Factures nationales reçues avec déduction",
    B31: "B.3.1 Factures simplifiées reçues (total)",
    C1: "C.1 Avoirs émis",
    C2: "C.2 Avoirs reçus",
    D1: "D.1 Chiffre d'affaires de caisse",
    D2: "D.2 Autres opérations (clients sans numéro de TVA)",
  },
  warnings: {
    direction: {
      sales: "Factures clients",
      posSales: "Ventes en caisse",
      creditNotes: "Avoirs",
      purchases: "Factures fournisseurs",
      reverseCharge: "Autoliquidation",
      nonDeductible: "Non déductible",
    },
    noRate: "sans taux de TVA",
    rowAmounts: "{{net}} HT, {{tax}} de TVA",
    unclassifiedReverseCharge:
      "Vérifiez la base en EUR et le pays du fournisseur pour {{count}} écritures d’autoliquidation avant le dépôt.",
    noVatId:
      "L'entreprise n'a pas de numéro de TVA valide configuré. Ajoutez-le avant le dépôt.",
    taxNumberState:
      "Le numéro fiscal ne correspond pas au Land de l'entreprise, ou le Land manque. Vérifiez les deux dans les données de l'entreprise, nous pourrons alors créer le fichier pour ELSTER.",
    noTaxId:
      "L'entreprise n'a pas de numéro fiscal configuré. Ajoutez-le avant l'export.",
    customerVatIds:
      "{{count}} factures concernent des clients sans numéro de TVA et sont déclarées en D.2.",
    unmappedRates:
      "{{count}} montants ont un taux de TVA sans ligne dans cette déclaration. Ils manquent dans les chiffres ci-dessous.",
    b32Required:
      "La TVA déduite sur les factures simplifiées a atteint 3 000 EUR. Détaillez-les par fournisseur en B.3.2 avant le dépôt.",
    waitingCorrections:
      "Factures payées avec une remise dont la facture rectificative manque : {{count}}. La TVA est reversée dès son arrivée. Saisissez-la sur la facture.",
    correctionsWithoutDocument:
      "Corrections de TVA comptabilisées sans facture rectificative : {{count}}. Elles comptent dans cette déclaration, mais le relevé de contrôle ne les liste pas.",
    exemptDocuments:
      "{{count}} documents de vente ont été émis sans TVA sous l'ancien régime. Comptabilisez la TVA des ventes passées dans le régime de TVA de l'entreprise, sinon elle manque ici.",
    taxWithoutDocument:
      "Écritures avec TVA mais sans facture dans le système : {{count}}. Leur taxe manque dans le montant ci-dessus. Ajoutez la facture ou voyez avec votre comptable comment les déclarer.",
    missingRates:
      "Il manque le taux de change de {{count}} mois de ventes en devise. Elles n'apparaissent pas ci-dessous. Chargez d'abord les taux de la BCE.",
  },
  actions: {
    downloadValidatedXml: "Télécharger le XML validé",
    downloadPortalXml: "Télécharger le fichier pour ELSTER",
    copyPortalXml: "Copier le fichier pour ELSTER",
    downloadDraftXml: "Télécharger le brouillon XML",
    copyValidatedXml: "Copier le XML validé",
    copyDraftXml: "Copier le brouillon XML",
    downloadEur: "Télécharger le CSV EÜR",
    openFilings: "Ouvrir le registre des dépôts",
    openPortal: "Ouvrir {{portal}}",
    downloadXml: "Télécharger le XML",
    downloadCsv: "Télécharger le CSV",
    openCompanySettings: "Ouvrir les paramètres de l'entreprise",
    showXml: "Afficher le XML",
    hideXml: "Masquer le XML",
    copy: "Copier",
    copied: "Copié",
    copyError:
      "Copie impossible. Sélectionnez le texte et copiez-le manuellement.",
    openLedgerVat: "Ouvrir la TVA comptabilisée",
    openJournal: "Ouvrir le journal",
  },
  back: "Retour",
  loading: "Préparation du brouillon de TVA…",
  pickCompany:
    "Choisissez une entreprise pour préparer son brouillon de déclaration de TVA.",
  empty: "Aucun document pertinent sur cette période.",
  errors: {
    validation: {
      title: "Requête invalide",
      description: "Choisissez une entreprise et un mois ou trimestre valide.",
    },
    unauthorized: {
      title: "Connexion requise",
      description: "Connectez-vous pour préparer les déclarations de TVA.",
    },
    forbidden: {
      title: "Accès refusé",
      description: "Vous n'êtes pas membre de cette entreprise.",
    },
    notFound: {
      title: "Entreprise introuvable",
      description: "L'entreprise n'existe pas ou est inactive.",
    },
    conflict: {
      title: "Conflit",
      description: "Les données ont changé pendant la préparation. Réessayez.",
    },
    server: {
      title: "Déclaration non préparée",
      description: "La déclaration de TVA n'a pas pu être préparée. Réessayez.",
    },
    network: {
      title: "Erreur réseau",
      description: "Vérifiez votre connexion et réessayez.",
    },
    unknown: {
      title: "Erreur inattendue",
      description: "Un problème est survenu. Réessayez.",
    },
    unsavedChanges: {
      title: "Modifications non enregistrées",
      description: "Enregistrez ou annulez d'abord vos modifications.",
    },
  },
  success: {
    title: "Déclaration de TVA préparée",
    description:
      "Les lignes et les fichiers d'export reflètent les documents enregistrés.",
  },
};
