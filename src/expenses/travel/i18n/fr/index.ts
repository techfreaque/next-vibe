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
    tripChange: {
      corrected: "Corrigé",
      cancelled: "Annulé",
    },
    ownership: {
      bought: "Acheté",
      leased: "En leasing",
      rented: "Loué",
      private: "Personnel",
    },
    distanceKmBoth: "Kilomètres aller-retour",
    distanceKmOneWay: "Kilomètres à l’aller",
    distanceWay: {
      both: "Pour tout le voyage",
      oneWay: "Pour l'aller, et autant au retour",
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
    vehicleId: "Voiture",
    distanceKm: "Kilomètres",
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
    assetId: "Immobilisation en comptabilité",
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
    travelOrderId: "Déplacement professionnel",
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
    vehicleName: "Voiture",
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
    occasion: "Client ou motif",
    name: "Marque et modèle",
    ownership: "Mode de détention",
    firstOdometer: "Relevé du compteur",
    firstOdometerHelp: "Le carnet de bord commence ici.",
    assetIdHelp:
      "Uniquement pour une voiture achetée. Tu peux la relier plus tard.",
    distanceWay: "Ces kilomètres couvrent",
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
    driveHome: "Saisir le retour",
    waitsFor: "En attente de validation par {{names}}",
    noApprover:
      "Personne d'autre dans cette société ne peut encore valider ce déplacement. Ajoutez un propriétaire ou un administrateur, ou indiquez le responsable de la personne.",
    howPaid:
      "Au retour, cliquez sur « Solder ». Indemnités et justificatifs sont alors soumis ensemble et remboursés.",
    approvers: "Peut valider",
    decidedBy: "Décision de",
    decidedOn: "Décision du",
    approvedBy: "Validé par {{name}} le {{date}}",
    rejectedBy: "Refusé par {{name}} le {{date}}",
    addReceipt: "Ajouter un justificatif",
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
    back: "Retour",
    meals: "Repas offerts",
    mealCounts:
      "Petits-déjeuners : {{breakfasts}}, déjeuners : {{lunches}}, dîners : {{dinners}}",
    onTheWay: "En route",
    howPaidLater:
      "Une fois le déplacement approuvé, tu le soldes sur cette page. Indemnités et justificatifs sont remboursés ensemble.",
    driveRecorded: "{{km}} km notés dans le carnet de bord",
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
      "Indiquez où et quand. Le montant remboursé s’affiche aussitôt en dessous.",
    success: "Demande envoyée",
    submit: "Demander la validation",
    more: "Repas offerts, avance",
    forMe: "Moi",
    tooManyMeals: "Plus que de jours de déplacement ({{days}}).",
    noCar: "Sans carnet de bord",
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
      "Vérifiez ce qui s’est réellement passé : retour, km et repas. Le total ci-dessous suit.",
    success: "Déplacement soldé",
    submit: "Solder le déplacement",
    openReport: "Ouvrir la note de frais",
    meals: "Repas que vous n’avez pas payés vous-même",
    accounts: "Comptes pour la comptabilité",
  },
  vehicle: {
    title: "Ajouter une voiture",
    titleShort: "Voiture",
    description:
      "Le modèle, l’immatriculation et le compteur suffisent. Ensuite, note le premier trajet.",
    success: "Voiture enregistrée",
    submit: "Enregistrer la voiture",
    editTitle: "Modifier la voiture",
    more: "Taxe sur le véhicule et comptabilité",
  },
  file: {
    readingStart: "Compteur au début",
    readingEnd: "Compteur à la fin",
    share: "Part professionnelle (hors km sans trajet)",
    created: "Créé le",
    noteCancelled:
      "Les trajets annulés restent listés et ne comptent dans aucun total.",
    noteGaps:
      "« Km sans trajet » : le compteur les affiche, aucun trajet n’est saisi.",
    noDrive: "Aucun trajet saisi",
    cancelled: "Annulé, ne compte dans aucun total ({{km}} km)",
    total: "Total",
  },
  logbook: {
    shareWithoutGaps: "Sans les {{km}} km sans trajet",
    chooseVehicle: "Choisir une voiture",
    noVehicles: "Aucune voiture pour l’instant",
    periodFrom: "Début de la période",
    periodTo: "Fin de la période",
    title: "Carnet de bord",
    titleShort: "Carnet de bord",
    description:
      "Chaque trajet avec ses relevés de compteur. Choisis une voiture, note un trajet ou ouvre-en un pour le corriger.",
    success: "Carnet de bord chargé",
    show: "Afficher le carnet de bord",
    emptyCar: "Aucun trajet saisi pour cette voiture.",
    empty: "Aucun trajet de cette voiture sur cette période.",
    chooseCar: "Choisis une voiture",
    nothingFound: "Aucun trajet ne correspond à ta recherche.",
    search: "Rechercher un lieu, un client, un conducteur ou une date",
    driveCount: "Trajets : {{count}}",
    lastReading: "Dernier relevé",
    noReading: "Rien de saisi",
    noFuel: "Aucun plein saisi",
    noDriver: "Conducteur non indiqué",
    cancelled: "Annulé",
    corrected: "corrigé",
    downloadCsv: "Télécharger pour Excel",
    copyCsv: "Copier comme tableau",
    copiedCsv: "Copié",
    copyFailed: "La copie a échoué. Réessaie.",
    askForCar:
      "Demande à un propriétaire, un administrateur ou à la comptabilité d’en ajouter une.",
    period: "Période",
    misfit: "Ne colle pas avec les autres trajets",
    missing: "Il manque encore : {{what}}",
    noEntry: "Km sans trajet",
    gaps: "Trous",
    openGaps: "Trous : {{count}} ({{km}} km)",
    whatWasIt: "C'était quoi ?",
    open: "À clarifier",
    nothingOpen: "Aucun trou, rien ne manque.",
    stillOpen: "Reste à clarifier",
    showOpen: "N'afficher que ceux-ci",
    showAll: "Afficher tous les trajets",
  },
  trip: {
    routeHelp: "D'où à où, par exemple Paris - Lyon - Paris.",
    chooseDate: "Choisir une date",
    noOrder: "Sans déplacement professionnel",
    linkHelp:
      "Pour un trajet professionnel, choisis un déplacement qui correspond au véhicule, à la date et au conducteur. Tu peux aussi saisir le trajet depuis le déplacement.",
    orderIneligible:
      "Le déplacement ne correspond pas au trajet. Vérifie le véhicule, la date et le conducteur.",
    title: "Saisir un trajet",
    titleShort: "Nouveau trajet",
    description:
      "Où, pourquoi et ce que le compteur affiche à l'arrivée. Le carnet connaît le reste.",
    success: "Trajet enregistré",
    submit: "Enregistrer le trajet",
    fuel: "Plein fait pendant ce trajet",
    occasionHelp:
      "Qui tu as vu ou le but du trajet, par exemple : Martin SARL, réparation.",
  },
  entry: {
    where: "Dans quel trajet sont ces kilomètres pour l'instant ?",
    whereTo: "Où se place ce trajet ?",
    whyInside:
      "Le carnet n'a pas de trou ici, ces km font donc partie d'un autre trajet. Choisis lequel. Il raccourcit d'autant et ses anciens relevés restent dans l'historique.",
    placeInside: "Dans le trajet du {{date}}",
    placeGap: "Dans le trou de {{km}} km",
    placeBefore: "Avant le début du carnet",
    placeBeforeHint: "Le carnet commencera alors en dessous de {{km}} km.",
    placeEnd: "Après le dernier trajet",
    placeEndHint: "Il commence là où le dernier s'est arrêté.",
    placeManual: "Je connais les deux relevés",
    placeManualHint: "Tu les as lus sur le compteur.",
    km: "Combien de km était-ce ?",
    startHelp:
      "Laisse vide si le trajet a commencé là où le précédent s'est arrêté.",
    startsAfter:
      "Départ à {{km}} km, là où s'est terminé le trajet du {{date}}.",
    startsAt: "Départ à {{km}} km, là où commence le carnet.",
    otherStart: "Au départ, le compteur affichait plus",
    earlier: "C'était avant le dernier trajet",
    takeBefore: "Ajouter les {{km}} km d'avant",
    takeAfter: "Ajouter les {{km}} km d'après",
    yours: "Ton trajet : {{km}} km, de {{from}} à {{to}}.",
    long: "Cela ferait {{km}} km d'une traite. Vérifie les chiffres.",
    otherDrive: "Le trajet du {{date}} passe de {{before}} à {{after}} km.",
    otherNow: "Le trajet du {{date}} compte maintenant {{km}} km.",
    newGap:
      "Il manque un trajet pour les {{km}} km d'avant. Ils apparaissent comme un trou dans le carnet.",
    kmRange: "de {{from}} à {{to}} km",
    between: "entre le {{first}} et le {{second}}",
    until: "avant le {{date}}",
    stillMissing:
      "Le fisc te le demandera : {{what}}. Tu peux enregistrer maintenant et compléter plus tard.",
    missingStart: "Indique ce que le compteur affichait au départ.",
    missingEnd: "Indique ce que le compteur affiche à l'arrivée.",
    missingKm: "Indique le nombre de km, même approximatif.",
    missingRoute: "Indique où tu es allé.",
    missingReason: "Dis pourquoi tu le changes. Le fisc veut le voir.",
    future: "Ce jour n'est pas encore arrivé.",
    below:
      "Le {{date}}, la voiture était déjà à {{km}} km. Le relevé d'arrivée doit être plus élevé.",
    belowStart: "Le relevé d'arrivée doit dépasser {{km}} km.",
    taken:
      "Les km de {{from}} à {{to}} appartiennent déjà au trajet du {{date}}.",
    tooLong:
      "Ce trajet faisait {{km}} km en tout. Le tien doit être plus court.",
    noRoom:
      "Il n'y a pas de place pour un trajet ce jour-là. Vérifie la date ou les km.",
    dayBetween:
      "Ces relevés se placent entre le {{first}} et le {{second}}. Change la date ou les relevés.",
    dayFrom:
      "Ces relevés datent du {{date}} ou d'après. Change la date ou les relevés.",
    dayUntil:
      "Ces relevés datent du {{date}} ou d'avant. Change la date ou les relevés.",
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
    incomplete:
      "Non compris : {{names}}. Indique sur la voiture le carburant, la première mise en circulation et le début de l’usage professionnel.",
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
      "Cette voiture n’appartient pas à l’entreprise ou ne convient pas au déplacement.",
    wrongStatus:
      "Ce déplacement est au statut {{status}} et ne peut pas être modifié ainsi.",
    ownTrip: "Personne ne valide son propre déplacement.",
    notApprover:
      "Seul le responsable du salarié, un dirigeant ou un administrateur décide d'un déplacement.",
    accountInvalid:
      "Ce compte n'existe pas dans le plan comptable de la société.",
    orderInvalid: "Ce déplacement n'appartient pas à l'entreprise.",
    driveCancelled: "Ce trajet est déjà annulé.",
    notYourDrive:
      "Seuls le conducteur, la personne qui l'a saisi et la comptabilité peuvent le modifier.",
    nothingChanged: "Rien n'a encore changé. Modifie d'abord une valeur.",
    firstOdometerRequired: "Indique ce qu’affiche le compteur.",
    assetInvalid: "Cette immobilisation n’appartient pas à l’entreprise.",
    assetTaken: "Cette immobilisation est déjà reliée à une autre voiture.",
    distanceRequired:
      "Indique les kilomètres parcourus. L’indemnité en dépend.",
    firstOdometerTooHigh:
      "Le trajet du {{date}} commence à {{km}} km, le carnet commence donc là au plus tard.",
  },
  drive: {
    title: "Trajet",
    titleShort: "Trajet",
    description:
      "Un trajet du carnet avec ses relevés, ce qui manque encore et chaque modification.",
    success: "Trajet chargé",
    enteredBy: "Saisi par",
    enteredOn: "Saisi le",
    history: "Historique",
    enteredEvent: "Saisi par {{name}}",
    correctedEvent: "Corrigé par {{name}}",
    cancelledEvent: "Annulé par {{name}}",
    because: "Motif : {{reason}}",
    nothing: "Non indiqué",
    unknownPerson: "un compte supprimé",
    cancelledTitle: "Ce trajet est annulé",
    cancelledHelp:
      "Il reste dans le carnet pour le fisc et ne compte plus dans aucun total.",
    privateRoute: "Trajet privé",
    misfitHelp:
      "La date et les relevés contredisent les autres trajets. Ouvre ce trajet et dis où il se place.",
    findPlace: "Trouver sa place",
    missingHelp:
      "Le trajet compte quand même. Avec cette information, le fisc n'a plus de question.",
    complete: "Compléter",
    addedReason: "Ajouté après coup",
    splitReason: "Un autre trajet a été détaché de celui-ci",
    movedReason: "Le trajet voisin a été corrigé",
  },
  driveUpdate: {
    title: "Corriger un trajet",
    titleShort: "Corriger",
    description:
      "Change ce qui est faux et dis pourquoi. Les anciennes valeurs restent visibles dans l'historique.",
    success: "Trajet corrigé",
    submit: "Enregistrer la correction",
    reason: "Pourquoi cette modification ?",
    reasonHelp:
      "Le fisc veut le voir, par exemple : faute de frappe dans le relevé d'arrivée.",
  },
  driveCancel: {
    title: "Annuler un trajet",
    titleShort: "Annuler le trajet",
    description:
      "Pour un trajet qui n'a pas eu lieu ou saisi deux fois. Il reste dans le carnet avec la mention « annulé » et ne compte plus.",
    success: "Trajet annulé",
    submit: "Annuler ce trajet",
    reason: "Pourquoi cette annulation ?",
    reasonHelp: "Par exemple : saisi deux fois.",
  },
  payback: {
    column: "À rembourser",
    you: "Vous récupérez {{amount}}",
    person: "{{name}} récupère {{amount}}",
    someone: "Ce déplacement donne droit à {{amount}}",
    nothing: "Rien à rembourser pour ce déplacement pour l’instant",
    giveBack: "{{amount}} de l’avance reviennent à l’entreprise",
    cancelled: "Ce déplacement n’a pas lieu : rien n’est versé",
    day: "Repas du {{day}}",
    hours: "{{hours}} h de déplacement",
    tooShort: "trop court pour une indemnité",
    mealCut: "{{allowance}} moins {{cut}} pour les repas offerts",
    perKm: "{{km}} km à {{rate}} chacun",
    receiptOf: "Justificatif du {{day}}",
    companyPaid: "payé par l’entreprise, hors total",
    noFile:
      "Le justificatif manque encore. Ouvrez et ajoutez une photo ou un PDF.",
    fewerFiles:
      "Justificatifs : {{receipts}}, photos ou PDF : {{files}}. Ouvrez-les et voyez ce qui manque.",
    advance: "Avance déjà versée",
    sum: "Total à rembourser",
    owed: "Revient à l’entreprise",
    waiting: "Saisissez départ et retour pour voir ici le montant remboursé.",
    receiptsLater:
      "Hôtel, billets et taxi s’ajoutent. Vous joignez les justificatifs sur la page du déplacement.",
    receiptHint:
      "Hôtel, billet ou taxi payé ? Ajoutez le justificatif, il entre dans le total.",
    basis:
      "Calculé selon : {{basis}}. Faites vérifier les taux par votre comptable avant de payer.",
    distanceMissing:
      "Indique les kilomètres : l’indemnité kilométrique s’ajoute ici.",
  },
  next: {
    draftTitle: "Dernière étape : soumettre",
    draftHelp:
      "Ouvrez la note de frais et soumettez-la. L’argent est versé une fois la note approuvée.",
    submitted: "Soumis. En attente d’approbation",
    approved: "Approuvé. Le versement suit",
    paid: "L’argent a été versé",
  },
};
