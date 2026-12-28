import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  yes: "Oui",
  no: "Non",
  tags: {
    accounting: "Comptabilité",
    nonprofit: "Associations",
    statements: "Comptes annuels",
  },
  enums: {
    sphere: {
      main: "Activité principale",
      business: "Activité économique",
      ideal: "Sphère non lucrative (idéale)",
      assetManagement: "Gestion patrimoniale",
      purposeOperation: "Activité liée à l'objet statutaire",
      commercial: "Activité commerciale",
      statutoryUnpaid: "Activité statutaire, à titre gratuit",
      statutoryPaid: "Activité statutaire, à titre onéreux",
      mission: "Activité de mission",
      trading: "Activité marchande",
    },
    control: {
      notMarked:
        "La société n'est pas encore déclarée comme organisme sans but lucratif. Faites-le dans les paramètres associatifs.",
      sphereWithoutDimension:
        "{{sphere}} n'a pas d'axe analytique. Toutes ses écritures tombent pour l'instant dans l'activité principale.",
      taxableProfit:
        "{{sphere}} dégage un bénéfice de {{amount}}. Cette part est en général soumise à l'impôt sur les bénéfices.",
      thresholdExceeded:
        "Les recettes de {{sphere}} dépassent le seuil annuel de {{amount}}. Vérifiez les conséquences fiscales avec votre expert-comptable.",
      notBalanced:
        "L'actif n'est pas égal au passif plus les fonds propres (écart {{amount}}). Vérifiez la comptabilité avant d'utiliser ces comptes.",
      noCountryProfile:
        "Pas encore de règles pour le pays de la société. Les comptes utilisent une répartition générale entre activité de mission et activité marchande.",
    },
  },
  statements: {
    title: "Comptes d'un organisme sans but lucratif",
    titleShort: "Comptes associatifs",
    description:
      "Produits et charges ventilés par secteur d'activité, actif et passif en fin de période, établis à partir de votre comptabilité pour une association, une fondation ou un autre organisme sans but lucratif.",
    submit: "Établir les comptes",
    success: "Comptes établis",
    draftNote:
      "Projet issu de votre comptabilité, à faire revoir par un expert-comptable. Non certifié et pas prêt pour le dépôt.",
    genericProfile: "Aucune règle nationale enregistrée",
    bySphereTitle: "Résultat par secteur d'activité",
    incomeTitle: "Produits et charges",
    noMovements: "Aucune écriture de produits ou de charges sur cette période.",
    assetsTitle: "Actif et passif",
  },
  settings: {
    title: "Paramètres associatifs",
    titleShort: "Paramètres associatifs",
    description:
      "Déclarez la société comme organisme sans but lucratif et choisissez le centre de coûts ou le projet qui identifie chaque secteur d'activité.",
    submit: "Enregistrer",
    success: "Paramètres enregistrés",
    untagged: "Toutes les écritures sans axe de secteur",
    howItWorks:
      "Affectez chaque écriture à l'axe de son secteur. Les écritures sans affectation comptent dans l'activité principale. Pour retirer une affectation, choisissez le secteur et laissez l'axe vide.",
  },
  fields: {
    currencyPlaceholder: "Devise de l'entreprise",
    companyId: "Société",
    from: "Du",
    fromHelp: "Vide : 1er janvier de cette année.",
    to: "Au",
    currency: "Devise",
    currencyHelp: "Laisser vide pour la devise de la société.",
    reportCompanyName: "Société",
    reportCurrency: "Devise",
    country: "Règles nationales",
    draft: "Projet",
    legalBasis: "Base légale",
    isNonprofit: "Organisme sans but lucratif",
    isNonprofitHelp:
      "Association, fondation, œuvre caritative ou autre organisme qui ne distribue pas de bénéfices.",
    sphereDimensions: "Secteurs et leurs axes",
    spheres: "Secteurs",
    incomeAccounts: "Produits et charges",
    totalRevenue: "Produits",
    totalExpenses: "Charges",
    totalResult: "Résultat",
    assets: "Actif",
    liabilities: "Dettes",
    totalAssets: "Total actif",
    totalLiabilities: "Total dettes",
    netAssets: "Fonds propres",
    isBalanced: "Équilibré",
    controls: "Contrôles",
    sphere: "Secteur d'activité",
    sphereHelp: "Seuls les secteurs du pays de la société s'appliquent.",
    dimensionId: "Centre de coûts ou projet",
    dimensionHelp:
      "Sélectionnez un nom. Laissez le champ vide pour retirer l’affectation.",
    taxable: "En général imposable",
    code: "Numéro",
    name: "Compte",
    total: "Total",
    income: "produits",
    kind: "Sens",
    amount: "Montant",
  },
  errors: {
    validation: {
      title: "Vérifiez la saisie",
      description: "Certaines valeurs manquent ou ne sont pas valides.",
    },
    network: {
      title: "Problème de connexion",
      description: "La requête n'a pas atteint le serveur. Réessayez.",
    },
    unauthorized: {
      title: "Connexion requise",
      description: "Connectez-vous pour utiliser les outils comptables.",
    },
    forbidden: {
      title: "Accès refusé",
      description: "Votre rôle dans cette société ne le permet pas.",
    },
    notFound: {
      title: "Introuvable",
      description: "La société ou l'axe analytique n'existe pas ici.",
    },
    server: {
      title: "Erreur serveur",
      description: "Le calcul a échoué. Réessayez plus tard.",
    },
    unknown: {
      title: "Erreur inattendue",
      description: "Un problème est survenu. Réessayez.",
    },
    unsavedChanges: {
      title: "Modifications non enregistrées",
      description: "Enregistrez ou annulez d'abord vos modifications.",
    },
    conflict: {
      title: "Devises mélangées",
      description:
        "Écritures en plusieurs devises sans montant en devise de la société. Choisissez une devise.",
    },
    invalidRange: "La date de fin précède la date de début.",
    sphereNotInProfile:
      "Ce secteur n'existe pas dans les règles du pays de la société.",
  },
};
