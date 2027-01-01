import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tags: {
    travel: "déplacements",
    fleet: "véhicules de société",
    tax: "fiscalité",
  },
  enums: {
    status: {
      withdrawn: "Retiré",
      requested: "En attente de validation",
      approved: "Validé",
      rejected: "Refusé",
      settled: "Remboursé",
    },
    transport: {
      companyVehicle: "Véhicule de société",
      privateCar: "Véhicule personnel",
      publicTransport: "Train, bus ou avion",
      other: "Autre",
    },
    decision: {
      approve: "Valider le déplacement",
      reject: "Refuser le déplacement",
    },
    tripPurpose: {
      business: "Professionnel",
      private: "Personnel",
    },
    fuel: {
      petrol: "Essence",
      diesel: "Diesel",
      hybrid: "Hybride",
      plugInHybrid: "Hybride rechargeable",
      electric: "Électrique",
      gas: "Gaz (GPL, GNV)",
    },
    issue: {
      gap: "Km manquants entre deux trajets",
      overlap: "Deux trajets déclarent les mêmes km",
    },
  },
  fields: {
    companyId: "Société",
    employeeId: "Salarié en déplacement",
    employeeIdHelp: "Laissez vide pour un déplacement à votre nom.",
    status: "Statut",
    purpose: "Objet de la mission",
    destination: "Destination",
    destinationCountry: "Pays de destination",
    destinationCountryHelp: "Code à deux lettres, par exemple DE ou SK.",
    departAt: "Départ",
    returnAt: "Retour",
    transport: "Moyen de transport",
    vehicleAssetId: "Véhicule de société",
    distanceKm: "Distance (km)",
    breakfasts: "Petits-déjeuners fournis",
    lunches: "Déjeuners fournis",
    dinners: "Dîners fournis",
    mealsHelp:
      "Les repas pris en charge par la société ou l'hôte réduisent l'indemnité journalière.",
    foreignDailyRate: "Indemnité journalière à l'étranger",
    foreignDailyRateHelp:
      "Taux pour une journée complète dans le pays de destination, selon le barème officiel. Obligatoire pour un déplacement à l'étranger.",
    advance: "Avance versée",
    decision: "Décision",
    note: "Remarque",
    perDiemAccountId: "Compte des indemnités journalières",
    mileageAccountId: "Compte des indemnités kilométriques",
    accountHelp:
      "Laissez vide : le comptable choisira le compte lors de la saisie.",
    orderNumber: "Déplacement",
    perDiem: "Indemnités journalières",
    mileage: "Indemnités kilométriques (véhicule personnel)",
    total: "Total",
    netDue: "Reste à verser au salarié",
    expenseReport: "Note de frais",
    days: "Jours",
    day: "Jour",
    hours: "Heures",
    allowance: "Indemnité",
    mealCut: "Déduction repas",
    amount: "Montant",
    profileId: "Règles du pays",
    legalBasis: "Base légale",
    currency: "Devise",
    orders: "Déplacements",
    assetId: "Véhicule du registre des immobilisations",
    plate: "Immatriculation",
    fuel: "Carburant",
    powerKw: "Puissance (kW)",
    engineCc: "Cylindrée (cm³)",
    firstRegistration: "Première mise en circulation",
    annualTaxBase: "Taxe annuelle selon le barème",
    annualTaxBaseHelp:
      "Montant annuel pour ce moteur selon le barème officiel, avant les ajustements liés à l'âge et au carburant.",
    businessUseFrom: "Usage professionnel depuis le",
    businessUseTo: "Usage professionnel jusqu'au",
    from: "Départ",
    to: "Arrivée",
    driverEmployeeId: "Conducteur",
    travelOrderId: "Ordre de mission",
    tripDate: "Date",
    odometerStart: "Compteur au départ",
    odometerEnd: "Compteur à l'arrivée",
    tripPurpose: "Type de trajet",
    route: "Itinéraire",
    fuelLitres: "Carburant (litres)",
    fuelCost: "Coût du carburant",
    km: "Km",
    trips: "Trajets",
    businessKm: "Km professionnels",
    privateKm: "Km personnels",
    businessShare: "Part professionnelle",
    consumption: "Litres aux 100 km",
    findings: "Contrôle du compteur",
    vehicleName: "Véhicule",
    taxYear: "Année fiscale",
    advancesPaid: "Acomptes déjà versés",
    months: "Mois d'utilisation",
    agePercent: "Ajustement âge (%)",
    fuelPercent: "Ajustement carburant (%)",
    exempt: "Exonéré",
    missingBase: "Montant annuel manquant",
    tax: "Taxe",
    totalTax: "Taxe de l'année",
    balance: "Reste à payer",
    dueDate: "Échéance",
    frequency: "Acomptes l'an prochain",
    instalments: "Échéances d'acompte",
    number: "N°",
    savedAt: "Enregistré",
    odometer: "Compteur",
  },
  frequency: {
    NONE: "Pas d'acompte",
    QUARTERLY: "Trimestriel",
    MONTHLY: "Mensuel",
  },
  list: {
    search: "Chercher un lieu, une personne ou un numéro",
    from: "En déplacement à partir du",
    to: "En déplacement jusqu'au",
    title: "Déplacements professionnels",
    titleShort: "Déplacements",
    description:
      "Chaque déplacement avec sa validation, ses indemnités journalières et kilométriques et son remboursement.",
    success: "Déplacements chargés",
    empty: "Aucun déplacement pour l'instant.",
  },
  get: {
    waitsFor: "En attente de validation par {{names}}",
    noApprover:
      "Personne d'autre dans cette société ne peut encore valider ce déplacement. Ajoutez un propriétaire ou un administrateur, ou indiquez le responsable de la personne.",
    howPaid:
      "Au retour, cliquez sur « Solder ». Les montants passent dans une note de frais et sont remboursés par ce biais.",
    approvers: "Peut valider",
    decidedBy: "Décision de",
    decidedOn: "Décision du",
    approvedBy: "Validé par {{name}} le {{date}}",
    rejectedBy: "Refusé par {{name}} le {{date}}",
    addReceipt: "Ajouter un justificatif",
    receiptTitle: "Justificatif pour {{destination}}",
    openTrip: "Ouvrir le déplacement",
    loggedDistance: "Distance dans le carnet de bord",
    noLoggedDistance: "Aucun trajet enregistré",
    companyCarHelp:
      "Un véhicule de société ne donne pas droit aux indemnités kilométriques.",
    title: "Déplacement professionnel",
    titleShort: "Déplacement",
    description:
      "Un déplacement avec sa validation, ses indemnités et sa note de frais.",
    success: "Déplacement chargé",
    trip: "Le déplacement",
    money: "Ce qu'il coûte",
    openTraveller: "Ouvrir la fiche du voyageur",
    back: "Retour",
  },
  create: {
    time: "Heure",
    needDateAndTime: "Choisissez une date et saisissez une heure.",
    needDate: "Choisissez une date.",
    needTime: "Saisissez une heure, par exemple 08:30.",
    badTime: "Ce n'est pas une heure. Écrivez-la ainsi : 08:30.",
    clock: "{{label}} (heure au format 24 h)",
    title: "Demander un ordre de mission",
    titleShort: "Nouveau déplacement",
    description:
      "Indiquez où et quand. Les indemnités journalières et kilométriques sont estimées selon les règles de votre pays.",
    success: "Demande envoyée",
    submit: "Demander la validation",
    more: "Repas fournis et avance versée",
  },
  update: {
    title: "Modifier le déplacement",
    titleShort: "Modifier",
    description:
      "Corrigez les dates, le lieu ou le moyen de transport. Le déplacement devra être validé à nouveau.",
    success: "Déplacement modifié",
    submit: "Enregistrer et demander la validation",
  },
  withdraw: {
    receiptsStay:
      "Les justificatifs enregistrés restent en brouillon dans tes frais. Si tu as quand même payé quelque chose, envoie-les depuis là.",
    title: "Retirer le déplacement",
    titleShort: "Retirer",
    description:
      "Le déplacement n'a plus lieu. Il reste dans la liste comme retiré.",
    success: "Déplacement retiré",
    submit: "Retirer le déplacement",
  },
  decide: {
    title: "Valider ou refuser un déplacement",
    titleShort: "Approuver ou refuser",
    description:
      "Le responsable du salarié, un dirigeant ou un administrateur décide avant le départ. Personne ne valide son propre déplacement.",
    success: "Décision enregistrée",
    submit: "Enregistrer la décision",
  },
  settle: {
    title: "Solder un déplacement",
    titleShort: "Solder",
    description:
      "Saisissez l'heure de retour réelle, les km parcourus et les repas. La note de frais est créée avec les indemnités journalières et kilométriques ; ajoutez-y les justificatifs d'hôtel et de billets.",
    success: "Déplacement soldé",
    submit: "Solder le déplacement",
    openReport: "Ouvrir la note de frais",
    meals: "Repas que vous n’avez pas payés vous-même",
    accounts: "Comptes pour la comptabilité",
  },
  vehicle: {
    title: "Enregistrer un véhicule de société",
    titleShort: "Véhicule",
    description:
      "Complétez l'immatriculation, le moteur et la première mise en circulation d'un véhicule du registre des immobilisations. Le carnet de bord et la taxe s'appuient sur ces données.",
    success: "Véhicule enregistré",
    submit: "Enregistrer le véhicule",
  },
  logbook: {
    check: "Vérifiez le compteur",
    gapText: "Aucun trajet n'est saisi entre {{from}} et {{to}} km.",
    overlapText: "Les km de {{from}} à {{to}} figurent dans deux trajets.",
    showMore: "Afficher {{count}} de plus",
    chooseVehicle: "Choisir un véhicule de société",
    noVehicles: "Enregistre d’abord un véhicule de société.",
    periodFrom: "Début de la période",
    periodTo: "Fin de la période",
    title: "Carnet de bord",
    titleShort: "Carnet de bord",
    description:
      "Chaque trajet d'un véhicule de société avec relevés du compteur, part professionnelle et carburant.",
    success: "Carnet de bord chargé",
    show: "Afficher le carnet de bord",
    empty: "Aucun trajet enregistré pour ce véhicule.",
    noFindings: "Les relevés du compteur se suivent sans écart.",
    chooseCar: "Choisissez une voiture de société pour voir ses trajets.",
  },
  trip: {
    routeHelp: "D'où à où, par exemple Paris - Lyon - Paris.",
    odometerHelp:
      "Le relevé le plus élevé est déjà inscrit. Modifiez-le si vous saisissez un trajet plus ancien.",
    chooseDate: "Choisir une date",
    noOrder: "Sans déplacement professionnel",
    linkHelp:
      "Pour un trajet professionnel, choisis un déplacement qui correspond au véhicule, à la date et au conducteur. Tu peux aussi saisir le trajet depuis le déplacement.",
    orderIneligible:
      "Le déplacement ne correspond pas au trajet. Vérifie le véhicule, la date et le conducteur.",
    savedWithoutOrder:
      "Le trajet a été enregistré dans le carnet sans lien avec un déplacement professionnel.",
    title: "Saisir un trajet",
    titleShort: "Nouveau trajet",
    description:
      "Une ligne par trajet : date, itinéraire, relevés du compteur et carburant. Le relevé de départ doit correspondre à l'arrivée du trajet précédent.",
    success: "Trajet enregistré",
    submit: "Enregistrer le trajet",
    fuel: "Carburant acheté pendant ce trajet",
  },
  motorTax: {
    title: "Taxe sur les véhicules",
    titleShort: "Taxe véhicules",
    description:
      "Taxe annuelle des véhicules de société à usage professionnel, avec ajustements âge et carburant, solde après acomptes et acomptes de l'année suivante.",
    success: "Taxe calculée",
    submit: "Calculer",
    noVehicles:
      "Aucun véhicule de société n'a servi à titre professionnel cette année.",
    missingBase:
      "Certains véhicules n'ont pas encore de montant annuel issu du barème. Ajoutez-le sur le véhicule avant la déclaration.",
  },
  draft: {
    title: "Brouillon à vérifier",
    notice:
      "Les taux et règles sont un brouillon issu du profil pays. Votre comptable ou conseiller fiscal les vérifie avant tout paiement ou dépôt.",
  },
  errors: {
    vehicleHasDrives:
      "Des trajets avec ce véhicule sont déjà dans le carnet de bord. Le véhicule de ce déplacement ne peut plus changer.",
    validation: {
      title: "Vérifiez votre saisie",
      description: "Certains champs sont manquants ou invalides.",
    },
    network: {
      title: "Problème de connexion",
      description: "La requête n'a pas atteint le serveur. Réessayez.",
    },
    unauthorized: {
      title: "Connectez-vous",
      description: "Connectez-vous pour gérer les déplacements.",
    },
    forbidden: {
      title: "Accès refusé",
      description: "Votre rôle dans cette société ne le permet pas.",
    },
    notFound: {
      title: "Introuvable",
      description:
        "Ce déplacement, ce véhicule ou cette société n'existe pas ou ne vous est pas accessible.",
    },
    server: {
      title: "Erreur serveur",
      description:
        "Un problème est survenu de notre côté. Réessayez dans un instant.",
    },
    unknown: {
      title: "Erreur inattendue",
      description: "Un problème inattendu est survenu.",
    },
    unsavedChanges: {
      title: "Modifications non enregistrées",
      description: "Enregistrez ou annulez d'abord vos modifications.",
    },
    conflict: {
      title: "Conflit",
      description:
        "L'enregistrement a été modifié entre-temps. Rechargez et réessayez.",
    },
    notConfigured:
      "Les règles de déplacement pour {{country}} ne sont pas encore définies. Demandez à votre comptable de les ajouter au profil pays.",
    notConfiguredCurrency:
      "Les règles de déplacement ne s'appliquent qu'aux comptabilités tenues en {{currency}}.",
    motorTaxNotFiled:
      "Dans ce pays, les sociétés ne déposent pas de déclaration ; l'administration fixe la taxe pour chaque véhicule.",
    noEmployee:
      "Vous n'avez pas de fiche salarié dans cette société. Demandez aux RH de la relier à votre compte.",
    employeeInvalid: "Cette personne n'est pas un salarié actif de la société.",
    notSelfService:
      "Seuls les dirigeants, administrateurs et comptables saisissent des déplacements pour d'autres.",
    returnBeforeDeparture: "Le retour doit être postérieur au départ.",
    foreignRateMissing:
      "Ce déplacement est à l'étranger. Saisissez le taux journée complète pour {{country}} selon le barème officiel.",
    vehicleRequired: "Choisissez le véhicule de société pour ce déplacement.",
    vehicleInvalid:
      "Ce véhicule ne figure pas au registre des immobilisations de la société.",
    wrongStatus:
      "Ce déplacement est au statut {{status}} et ne peut pas être modifié ainsi.",
    ownTrip: "Personne ne valide son propre déplacement.",
    notApprover:
      "Seul le responsable du salarié, un dirigeant ou un administrateur décide d'un déplacement.",
    accountInvalid:
      "Ce compte n'existe pas dans le plan comptable de la société.",
    odometerOrder:
      "Le relevé d'arrivée ne peut pas être inférieur au relevé de départ.",
    vehicleNotRegistered:
      "Enregistrez d'abord ce véhicule (immatriculation, moteur, première mise en circulation).",
    orderInvalid: "Cet ordre de mission n'appartient pas à la société.",
  },
};
