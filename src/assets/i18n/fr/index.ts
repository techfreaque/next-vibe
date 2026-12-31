import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  figureNames: {
    acquisitionCostByCurrency: "Prix d'achat des immobilisations hors TVA",
  },
  list: {
    empty: "Aucune immobilisation pour l'instant",
    emptyHint: "Saisissez un achat pour créer son plan d'amortissement.",
    title: "Registre des immobilisations",
    description:
      "Retrouvez les immobilisations de l’entreprise et consultez leurs plans d’amortissement comptable.",
  },
  detail: {
    title: "Fiche d’immobilisation",
    description:
      "Consultez les données du bien, sa valeur comptable prévisionnelle et le statut de la vérification fiscale.",
  },
  create: {
    title: "Ajouter une immobilisation",
    description:
      "Gardez la trace de ce que votre entreprise a acheté pour des années : prix, lieu, responsable, puis l'amortissement.",
    submit: "Ajouter le bien",
    book: "Comptabiliser l'achat",
  },
  edit: {
    title: "Modifier la fiche",
    description:
      "Corrigez les données d’acquisition avant la mise en service. Vous pouvez encore modifier le nom, l’emplacement ou le responsable après la mise en service.",
    submit: "Enregistrer",
  },
  commission: {
    title: "Mettre en service",
    description:
      "Fixez le début de l’amortissement comptable, la durée d’utilisation et la valeur résiduelle. Ces données sont figées à la mise en service.",
  },
  retire: {
    title: "Sortir le bien du registre",
    description:
      "Indiquez la date et le motif de sortie. L’amortissement comptable court jusqu’à la veille de la sortie.",
  },
  fields: {
    companyId: "Entreprise",
    id: "Identifiant du bien",
    inventoryNumber: "Numéro d’inventaire",
    name: "Nom du bien",
    acquisitionCost: "Prix d'achat hors TVA",
    currency: "Devise",
    acquiredOn: "Acheté le",
    location: "Emplacement",
    responsiblePerson: "Responsable",
    status: "Statut",
    commissionedOn: "Date de mise en service",
    depreciationStartOn: "Début de l’amortissement comptable",
    usefulLifeMonths: "Durée d’utilisation en mois",
    residualValue: "Valeur résiduelle",
    retiredOn: "Date de sortie",
    retirementReason: "Motif de sortie",
    revision: "Version de la fiche",
    search: "Chercher par nom ou numéro d’inventaire",
    page: "Page",
    pageSize: "Biens par page",
    total: "Biens trouvés",
    depreciableBase: "Base amortissable",
    terminalNetBookValue: "Valeur comptable en fin de plan",
    periodStart: "Premier jour d’amortissement",
    periodEnd: "Dernier jour d’amortissement",
    fiscalYearStartOn: "Début de l’exercice",
    depreciation: "Amortissement",
    accumulatedDepreciation: "Amortissement cumulé",
    netBookValue: "Valeur nette comptable",
    countryProfile: "Profil du pays",
    taxVerification: "Vérification de l’amortissement fiscal",
  },
  status: {
    acquired: "Acquis",
    commissioned: "En service",
    retired: "Sorti",
  },
  tax: {
    needsVerification: "Le traitement fiscal slovaque reste à vérifier",
    unavailable: "Aucun plan fiscal vérifié pour ce profil de pays",
  },
  book: {
    title: "Plan d’amortissement comptable",
    policy:
      "Amortissement linéaire par jour calendaire à partir de la date choisie. Les montants mensuels sont calculés à partir du cumul arrondi à quatre décimales.",
    awaiting: "Le plan s’affiche après la mise en service du bien.",
  },
  format: {
    date: "Saisissez la date au format AAAA-MM-JJ.",
    amount: "Utilisez un point et jusqu’à quatre décimales.",
    currency: "Saisissez un code devise à trois lettres, par exemple EUR.",
  },
  feedback: {
    done: "Enregistré",
    loaded: "Données chargées",
    empty: "Aucun bien ne correspond.",
    pickCompany: "Choisissez une entreprise pour afficher ses biens.",
    missing: "Ce bien est introuvable dans cette entreprise.",
    duplicate: "Cette entreprise utilise déjà ce numéro d’inventaire.",
    stale: "La fiche a changé. Rouvrez-la avant d’enregistrer.",
    state: "Le statut actuel du bien ne permet pas cette action.",
    frozen:
      "Le coût, la devise et la date d’acquisition sont figés après la mise en service.",
    commissionDate:
      "La mise en service doit avoir lieu à la date d’acquisition ou après. L’amortissement commence à la date de mise en service ou après.",
    residual:
      "La valeur résiduelle ne peut pas dépasser le coût d’acquisition.",
    lowValueExpensed:
      "Ce bien a été passé en charges comme bien de faible valeur. Il reste inventorié mais ne peut plus être mis en service pour l'amortissement.",
    retireDate:
      "La sortie doit avoir lieu à la date de mise en service ou après.",
    fiscal:
      "Définissez d’abord un mois de début d’exercice valide pour l’entreprise.",
    validation: "Vérifiez les données du bien.",
    signIn: "Connectez-vous pour accéder au registre.",
    forbidden: "Votre rôle dans l’entreprise ne permet pas cette action.",
    error: "Le registre n’a pas pu traiter la demande.",
    network: "Vérifiez la connexion et réessayez.",
    unsaved: "Des modifications restent à enregistrer.",
  },
  workflow: {
    bookDepreciation: "Enregistrer la baisse de valeur en comptabilité",
    options: "Autres renseignements",
    view: "Voir le bien",
    amountError:
      "Saisis un prix supérieur à zéro, avec quatre décimales au maximum.",
    purchaseSaved: "{{name}} enregistré pour {{amount}}",
    purchaseNext:
      "Indique combien de temps tu comptes l’utiliser pour connaître sa valeur future. Il reste à enregistrer l’achat dans ta comptabilité.",
    plan: "Estimer sa valeur",
    durationHelp:
      "Combien de temps comptes-tu l’utiliser ? Indique le nombre de mois, par exemple 36 pour trois ans.",
    showValue: "Enregistrer et voir la valeur",
    planSaved: "Estimation enregistrée",
    planNext:
      "Le bien est en service. Ouvre sa fiche pour suivre sa valeur mois par mois.",
    yearEnd: "Valeur comptable estimée au {{date}}",
    yearEndHelp:
      "C’est la valeur dans tes comptes après la baisse prévue liée à l’usage. Le prix de vente peut être différent.",
    recordSale: "Noter une vente",
    sold: "Vendu",
    endSaved: "Fin d’utilisation enregistrée",
    endNext: "Tu peux enregistrer l’opération séparément dans ta comptabilité.",
    bookSale: "Enregistrer la vente en comptabilité",
    purchaseDetails: "Détails de l’achat",
    monthByMonth: "Valeur mois par mois",
    useFrom: "En service depuis le {{date}}",
  },
  navigation: {
    previous: "Page précédente",
    next: "Page suivante",
  },
};
