import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  category: "Salariés",
  tags: {
    hr: "RH",
    employee: "Salariés",
    department: "Services",
    timeOff: "Absences",
  },
  enums: {
    workWeekday: {
      monday: "Lundi",
      tuesday: "Mardi",
      wednesday: "Mercredi",
      thursday: "Jeudi",
      friday: "Vendredi",
      saturday: "Samedi",
      sunday: "Dimanche",
    },
    employmentType: {
      fullTime: "Temps plein",
      partTime: "Temps partiel",
      contractor: "Prestataire",
      intern: "Stagiaire",
    },
    timeOffUnit: {
      days: "Jours",
      hours: "Heures",
    },
    timeOffStatus: {
      draft: "Brouillon",
      submitted: "En attente de validation",
      approved: "Validée",
      refused: "Refusée",
      cancelled: "Annulée",
    },
    statusFilter: {
      active: "Actifs",
      archived: "Archivés",
      all: "Tous",
    },
    requestScope: {
      all: "Toutes les demandes",
      mine: "Mes demandes",
      toApprove: "À valider",
    },
    teamDay: {
      there: "Présent",
      away: "Absent",
      trip: "En déplacement",
      requested: "Congé demandé",
      holiday: "Jour férié",
      free: "Repos",
    },
  },
  defaultTypes: {
    paidLeave: "Congés payés",
    sickLeave: "Arrêt maladie",
    unpaidLeave: "Congé sans solde",
  },
  fields: {
    workWeek: {
      label: "Jours de travail habituels",
      description:
        "Sélectionnez les jours travaillés habituellement. Sans sélection, seuls les jours de travail saisis par date seront comptés.",
    },
    extraWorkDays: {
      label: "Jours de travail supplémentaires",
      description:
        "Ajoutez les dates travaillées en dehors de la semaine habituelle.",
    },
    daysOff: {
      label: "Jours de repos prévus",
      description:
        "Ajoutez les jours de repos, y compris les jours fériés chômés.",
    },
    companyId: {
      label: "Société",
      description: "La société à laquelle appartient cette fiche.",
    },
    search: {
      label: "Rechercher",
      description: "Nom, matricule, poste ou e-mail.",
      placeholder: "Rechercher",
    },
    statusFilter: {
      label: "Statut",
      description: "Afficher les fiches actives, archivées ou toutes.",
    },
    page: {
      label: "Page",
      description: "Numéro de page, à partir de 1.",
    },
    pageSize: {
      label: "Par page",
      description: "Lignes par page (200 maximum).",
    },
    name: {
      label: "Nom",
      description:
        "Nom complet, tel qu'il figure sur le contrat et la fiche de paie.",
      placeholder: "Anna Weber",
    },
    employeeNumber: {
      label: "Matricule",
      description: "Votre matricule interne. Unique dans la société.",
      placeholder: "E-0001",
    },
    jobTitle: {
      label: "Poste",
      description:
        "Le métier de la personne, par exemple responsable d'entrepôt.",
      placeholder: "Responsable d'entrepôt",
    },
    workEmail: {
      label: "E-mail professionnel",
      description: "L'adresse où les collègues joignent cette personne.",
      placeholder: "name@example.com",
    },
    workPhone: {
      label: "Téléphone professionnel",
      description: "Ligne directe ou portable professionnel.",
      placeholder: "+49 30 1234567",
    },
    departmentId: {
      label: "Service",
      description: "Le service dans lequel travaille cette personne.",
    },
    departmentFilter: {
      description: "Uniquement les personnes de ce service.",
    },
    managerId: {
      label: "Responsable",
      description:
        "Le supérieur direct de cette personne. Il valide ses absences.",
    },
    employmentType: {
      label: "Type de contrat",
      description: "Temps plein, temps partiel, prestataire ou stagiaire.",
    },
    employmentTypeFilter: {
      description: "Uniquement ce type de contrat.",
    },
    weeklyHours: {
      label: "Heures hebdomadaires",
      description: "Durée de travail prévue au contrat, par semaine.",
      placeholder: "40",
    },
    startDate: {
      label: "Date de début",
    },
    endDate: {
      label: "Date de fin",
    },
    employeeStartDate: {
      description: "Premier jour de travail.",
    },
    employeeEndDate: {
      description: "Dernier jour de travail, s'il est connu.",
    },
    archiveEndDate: {
      description: "Dernier jour de travail. Vide : aujourd'hui.",
    },
    country: {
      label: "Pays de travail",
      description: "Sélectionnez le pays où travaille la personne.",
      placeholder: "Choisir un pays",
    },
    loginEmail: {
      label: "Accès",
      description:
        "E-mail d'un membre de la société. Avec un accès, la personne peut demander elle-même ses absences.",
      placeholder: "name@example.com",
    },
    iban: {
      label: "IBAN",
      description: "Compte bancaire pour le remboursement des notes de frais.",
      placeholder: "DE89 3704 0044 0532 0130 00",
    },
    hourlyCost: {
      label: "Coût horaire",
      description:
        "Coût d'une heure dans la devise de la société, pour valoriser les feuilles de temps.",
      placeholder: "32.50",
    },
    notes: {
      label: "Notes privées",
      description:
        "Visibles uniquement par les propriétaires, administrateurs et comptables.",
      placeholder: "Détails du contrat, accords",
    },
    isActive: {
      label: "Actif",
    },
    code: {
      label: "Code",
    },
    departmentName: {
      description: "Nom du service, par exemple Entrepôt.",
      placeholder: "Entrepôt",
    },
    departmentCode: {
      description: "Code court pour les rapports. Unique dans la société.",
      placeholder: "WH",
    },
    parentId: {
      label: "Service parent",
      description: "Le service dont celui-ci fait partie.",
    },
    managerEmployeeId: {
      label: "Chef de service",
      description: "Le salarié qui dirige ce service.",
    },
    createDimension: {
      label: "Suivre les coûts par service",
      description:
        "Crée un axe analytique correspondant en comptabilité, pour y imputer coûts et dépenses.",
    },
    typeName: {
      description: "Nom affiché aux salariés, par exemple Jours de formation.",
      placeholder: "Jours de formation",
    },
    typeCode: {
      description: "Code stable pour les exports, par exemple TRAINING.",
      placeholder: "TRAINING",
    },
    typeActive: {
      description: "Un type archivé ne peut plus être demandé.",
    },
    unit: {
      label: "Unité",
      description: "Décompté en jours ou en heures.",
    },
    isPaid: {
      label: "Rémunéré",
      description: "Le salarié reste payé pendant cette absence.",
    },
    requiresApproval: {
      label: "Validation requise",
      description:
        "Le responsable valide chaque demande. Désactivé : les demandes envoyées sont validées aussitôt.",
    },
    requiresAllocation: {
      label: "Droits nécessaires",
      description:
        "Chacun ne peut prendre que ses droits de l'année. Désactivé : sans limite, par exemple pour un arrêt maladie.",
    },
    sortOrder: {
      label: "Ordre d'affichage",
      description: "Les plus petits numéros s'affichent en premier.",
    },
    employeeId: {
      label: "Salarié",
      description: "Le salarié concerné.",
    },
    employeeFilter: {
      description: "Uniquement ce salarié.",
    },
    typeId: {
      label: "Type d'absence",
      description: "Congés payés, arrêt maladie ou autre type.",
    },
    typeFilter: {
      description: "Uniquement ce type.",
    },
    year: {
      label: "Année",
      description: "L'année civile à laquelle s'appliquent les droits.",
    },
    yearFilter: {
      description: "Uniquement cette année civile.",
    },
    balanceYear: {
      description: "Année civile. Vide : l'année en cours.",
    },
    amount: {
      label: "Quantité",
    },
    allocationAmount: {
      description:
        "Nombre de jours ou d'heures. Un moins corrige une saisie précédente.",
    },
    note: {
      label: "Note",
      description: "Le motif, par exemple report de l'année précédente.",
      placeholder: "Report de l'année précédente",
    },
    requestEmployee: {
      description:
        "Le salarié qui s'absente. Sans droits d'administration : vous-même.",
    },
    requestStart: {
      description: "Premier jour d'absence.",
    },
    requestEnd: {
      description:
        "Dernier jour d’absence. Laissez vide pour une absence d’une journée.",
    },
    hours: {
      label: "Heures",
      description: "Heures d'absence, pour les types décomptés en heures.",
    },
    reason: {
      label: "Motif",
      description: "Facultatif. Visible par la personne qui valide.",
      placeholder: "Vacances d'été",
    },
    requestId: {
      label: "Demande d'absence",
      description: "La demande à modifier.",
    },
    requestStatus: {
      label: "Statut",
      description: "Brouillon, en attente, validée, refusée ou annulée.",
    },
    scope: {
      label: "Afficher",
      description:
        "Toutes les demandes, les vôtres ou celles qui attendent votre décision.",
    },
    decisionNote: {
      label: "Message au salarié",
      description: "Affiché au salarié avec la décision.",
      placeholder: "Bonnes vacances",
    },
  },
  figures: {
    title: "Chiffres RH",
    description:
      "Personnes par service et par type, qui est absent aujourd'hui et quelles demandes attendent une décision.",
    range: "Période",
    peopleByDepartment: "Personnes par service",
    peopleByType: "Personnes par type de contrat",
    absentToday: "Absents aujourd'hui",
    absentTodayHint: "Personnes dont l'absence est approuvée pour aujourd'hui.",
    absentTodayList: "Qui est absent aujourd'hui",
    requestsToApprove: "Absences à approuver",
    noDepartment: "Sans service",
    ownTeamOnly: "Uniquement vous et les personnes que vous dirigez.",
  },
  response: {
    id: "ID",
    total: "Total",
    currentPage: "Page",
    pageSizeApplied: "Par page",
    pageCount: "Pages",
    selectedCompanyId: "Société",
    canWrite: "Peut modifier",
    canSeePrivate: "Voit les données privées",
    hasLogin: "A un accès",
    employee: "Salarié",
    department: "Service",
    type: "Type d'absence",
    allocation: "Droits",
    request: "Demande d'absence",
    path: "Service",
    depth: "Niveau",
    employeeCount: "Effectif",
    dimensionId: "Axe analytique",
    directReports: "Collaborateurs directs",
    daysTakenThisYear: "Jours validés cette année",
    allocated: "Droits",
    taken: "Validés",
    pending: "En attente",
    remaining: "Restants",
    carriedIn: "Reporté de l'année précédente",
    carriedOut: "Reporté sur l'année suivante",
    lastYearLeft: "Restants de l'année précédente",
    canSubmit: "Peut envoyer",
    canDecide: "Peut décider",
    canCancel: "Peut annuler",
    why: "D'où vient ce chiffre",
    left: "Ce qu'il reste",
    allowanceEntered: "Droits saisis",
  },
  errors: {
    workCalendarOverlap:
      "Une date ne peut pas être à la fois travaillée et chômée. Retirez-la de l’une des listes.",
    validation: {
      title: "Vérifiez la saisie",
      description: "Des champs sont manquants ou incorrects.",
    },
    network: {
      title: "Pas de connexion",
      description: "Le serveur est injoignable. Réessayez.",
    },
    unauthorized: {
      title: "Connectez-vous",
      description: "Connectez-vous pour gérer les salariés.",
    },
    forbidden: {
      title: "Action non autorisée",
      description: "Votre rôle dans cette société ne le permet pas.",
    },
    notFound: {
      title: "Introuvable",
      description:
        "Cette fiche n'existe pas ou appartient à une autre société.",
    },
    server: {
      title: "Erreur serveur",
      description: "Un problème est survenu de notre côté. Réessayez.",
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
      title: "Impossible pour le moment",
      description: "La fiche a changé ou entre en conflit avec une autre.",
    },
    nameRequired: "Saisissez un nom.",
    invalidIban: "{{value}} n'est pas un IBAN valide.",
    invalidDates: "La date de fin précède la date de début.",
    unknownDepartment: "Choisissez un service de cette société.",
    unknownManager: "Choisissez un salarié de cette société.",
    unknownType: "Choisissez un type d'absence de cette société.",
    managerCycle:
      "Personne ne peut être son propre responsable, ni dépendre de l'un de ses collaborateurs.",
    departmentCycle:
      "Un service ne peut pas se trouver dans lui-même ni dans l'un de ses sous-services.",
    duplicateNumber: "Le matricule {{number}} est déjà attribué à {{name}}.",
    duplicateCode: "Le code {{code}} est déjà utilisé.",
    notAMember:
      "{{email}} n'est pas membre de cette société. Invitez cette personne, puis associez l'accès.",
    loginLinked: "Cet accès est déjà associé à {{name}}.",
    managesOthers:
      "{{name}} est encore responsable de {{names}}. Attribuez-leur d'abord un nouveau responsable.",
    departmentInUse:
      "{{name}} compte encore {{employees}} salariés actifs et {{children}} sous-services actifs. Déplacez-les d'abord.",
    employeeInactive: "Ce salarié est archivé.",
    hoursExceedSpan:
      "{{hours}} heures ne tiennent pas en {{days}} jours. Saisissez au plus 24 heures par jour.",
    crossYear:
      "Coupez ce congé en fin d'année : une demande jusqu'au 31 décembre {{year}}, une autre à partir du 1er janvier. Chaque année décompte ses propres jours.",
    unitInUse:
      "Ce type a déjà des droits ou des demandes : son unité ne peut plus changer. Créez un nouveau type.",
    typeInactive: "Ce type d'absence est archivé.",
    hoursRequired: "Saisissez les heures : ce type est décompté en heures.",
    noWorkingDays:
      "Aucun jour de travail n’est prévu pour cette personne sur la période.",
    zeroAmount: "Saisissez une quantité différente de 0.",
    overlap: "{{name}} est déjà absent du {{start}} au {{end}}.",
    overBalance:
      "Solde {{type}} {{year}} : {{remaining}} seulement. Cette demande en nécessite {{amount}}.",
    notSelfService:
      "Vous ne pouvez demander et modifier que vos propres absences. Les administrateurs gèrent celles de tous.",
    selfApproval: "Vous ne pouvez pas valider ni refuser votre propre absence.",
    notApprover:
      "Seul le responsable du salarié ou un administrateur de la société peut statuer sur cette demande.",
    wrongStatus:
      "Cette demande est au statut {{status}}. Cette étape n'est pas possible.",
  },
  employeeCreate: {
    title: "Nouveau salarié",
    titleShort: "Nouveau salarié",
    description:
      "Ajoutez une personne qui travaille pour la société. L'accès est facultatif.",
    success: {
      title: "Salarié ajouté",
      description: "Le salarié figure dans l'annuaire.",
    },
  },
  employeeList: {
    title: "Salariés",
    titleShort: "Salariés",
    description:
      "Toutes les personnes qui travaillent pour la société, par service.",
    success: {
      title: "Salariés chargés",
      description: "L'annuaire des salariés est à jour.",
    },
  },
  employeeGet: {
    title: "Salarié",
    titleShort: "Salarié",
    description:
      "Un salarié avec son service, son responsable, ses collaborateurs directs et son solde de congés de l'année.",
    success: {
      title: "Salarié chargé",
      description: "La fiche du salarié est à jour.",
    },
  },
  employeeUpdate: {
    title: "Modifier le salarié",
    titleShort: "Modifier",
    description:
      "Changez le poste, le service, le responsable, l'accès ou les données privées.",
    success: {
      title: "Salarié enregistré",
      description: "Les modifications sont enregistrées.",
    },
  },
  employeeArchive: {
    title: "Archiver le salarié",
    titleShort: "Archiver",
    description:
      "Marquez une personne qui a quitté la société. Son historique est conservé.",
    success: {
      title: "Salarié archivé",
      description: "Il n'apparaît plus dans l'annuaire actif.",
    },
    widget: {
      consequence:
        "La personne quitte la liste des salariés et ne peut plus demander de congé. Ses demandes et droits passés restent.",
    },
  },
  departmentCreate: {
    title: "Nouveau service",
    titleShort: "Nouveau service",
    description: "Ajoutez un service, éventuellement rattaché à un autre.",
    success: {
      title: "Service ajouté",
      description: "Vous pouvez maintenant y affecter des salariés.",
    },
  },
  departmentList: {
    title: "Services",
    titleShort: "Services",
    description:
      "L'organisation de la société, avec chefs de service et effectifs.",
    success: {
      title: "Services chargés",
      description: "L'organigramme des services est à jour.",
    },
  },
  departmentUpdate: {
    title: "Modifier le service",
    titleShort: "Modifier",
    description: "Renommez ou déplacez un service, ou changez son chef.",
    success: {
      title: "Service enregistré",
      description: "Les modifications sont enregistrées.",
    },
  },
  departmentArchive: {
    title: "Archiver le service",
    titleShort: "Archiver",
    description: "Fermez un service où plus personne ne travaille.",
    success: {
      title: "Service archivé",
      description: "Il n'apparaît plus dans l'organigramme actif.",
    },
    widget: {
      consequence:
        "Possible uniquement s'il ne contient plus aucun salarié actif ni sous-service actif.",
    },
  },
  typeCreate: {
    title: "Nouveau type d'absence",
    titleShort: "Nouveau type",
    description:
      "Ajoutez un type d'absence, par exemple jours de formation ou congé parental.",
    success: {
      title: "Type d'absence ajouté",
      description: "Les salariés peuvent désormais le demander.",
    },
  },
  typeList: {
    title: "Types d'absence",
    titleShort: "Types d'absence",
    description: "Les absences proposées par votre société et leurs règles.",
    success: {
      title: "Types d'absence chargés",
      description: "La liste est à jour.",
    },
  },
  typeUpdate: {
    title: "Modifier le type d'absence",
    titleShort: "Modifier",
    description: "Renommez un type, changez ses règles ou archivez-le.",
    success: {
      title: "Type d'absence enregistré",
      description: "Les modifications s'appliquent aux nouvelles demandes.",
    },
  },
  allocationCreate: {
    title: "Saisir les droits à congés",
    titleShort: "Saisir les droits",
    description:
      "Combien de jours ou d'heures la personne peut prendre sur l'année.",
    carry: {
      done: "Reporté de {{year}} sur {{next}} : {{amount}}",
      from: "Année d'où viennent les jours",
      title: "Reporter les congés de {{year}}",
      help: "Les jours quittent {{year}} et comptent en {{next}}. Rien n'est compté deux fois.",
      note: "Report de {{year}} sur {{next}}",
    },
    success: {
      title: "Droits saisis",
      description: "Les jours sont utilisables dès maintenant.",
    },
  },
  allocationList: {
    title: "Droits à congés par an",
    titleShort: "Droits",
    description:
      "Les jours ou heures accordés à chaque personne par an. Le solde se trouve dans Congés restants.",
    success: {
      title: "Droits chargés",
      description: "La liste est à jour.",
    },
  },
  requestCreate: {
    title: "Demander une absence",
    titleShort: "Demander une absence",
    description:
      "Choisissez le type et les dates. Vous l'envoyez à l'étape suivante.",
    success: {
      title: "Brouillon enregistré",
      description: "Envoyez-le pour le transmettre au responsable.",
    },
  },
  requestList: {
    title: "Absences",
    titleShort: "Absences",
    description: "Les demandes par statut et sur le calendrier.",
    success: {
      title: "Absences chargées",
      description: "La liste est à jour.",
    },
  },
  requestSubmit: {
    title: "Envoyer la demande",
    titleShort: "Envoyer",
    description: "Transmettez le brouillon au responsable.",
    success: {
      title: "Demande envoyée",
      description:
        "Le responsable décide ensuite. Les types sans validation sont validés aussitôt.",
    },
    widget: {
      consequence:
        "Les jours passent en attente et sont déduits du solde jusqu'à la décision du responsable.",
    },
  },
  requestApprove: {
    title: "Valider la demande",
    titleShort: "Valider",
    description: "Accordez l'absence.",
    success: {
      title: "Demande validée",
      description: "Les jours sont déduits des droits.",
    },
    widget: {
      approvedFor: "Demande de {{name}} validée.",
      leftAfter: "Solde après",
      alsoAway: "Aussi absents à ces dates",
      nobodyAway: "Personne",
      consequence:
        "L'absence est alors confirmée et les jours sont déduits des droits.",
    },
  },
  requestRefuse: {
    title: "Refuser la demande",
    titleShort: "Refuser",
    description: "Refusez la demande avec un court motif.",
    success: {
      title: "Demande refusée",
      description: "Les jours sont recrédités sur le solde.",
    },
    widget: {
      consequence:
        "Le salarié voit votre message. Les jours sont recrédités sur le solde.",
    },
  },
  requestCancel: {
    title: "Annuler la demande",
    titleShort: "Annuler",
    description: "Retirez une demande, même déjà validée.",
    success: {
      title: "Demande annulée",
      description: "Les jours sont recrédités sur le solde.",
    },
    widget: {
      consequence:
        "Les jours en attente ou validés sont recrédités sur le solde.",
    },
  },
  balance: {
    plusLastYear: "{{left}} + {{amount}} de {{year}}",
    search: "Rechercher par nom",
    grants: "Voir les droits",
    title: "Congés restants",
    titleShort: "Congés restants",
    description: "Ce qu'il reste à chaque personne, et pourquoi.",
    success: {
      title: "Chargé",
      description: "Les soldes sont à jour.",
    },
    why: {
      allowance: "{{amount}} de droits",
      carriedIn: "{{amount}} reportés de {{year}}",
      carriedOut: "{{amount}} reportés sur {{year}}",
      approved: "{{amount}} validés ({{dates}})",
      waiting: "{{amount}} en attente ({{dates}})",
      more: "{{count}} de plus",
      noAllowance: "Aucun droit saisi pour {{year}}.",
      lastYear: "il reste {{amount}} de {{year}}, pas encore reportés",
      nothing: "Rien de saisi.",
    },
    takeOver: "Reporter {{amount}} de congés {{year}}",
    left: "{{type}} {{year}} : il reste {{remaining}}",
    sentence: "{{type}} {{year}} : il reste {{remaining}} ({{why}}).",
    after: "Après cette absence : {{amount}}.",
    requests: "Voir les absences",
    leftIn: "Restants en {{year}}",
    approvedIn: "Jours validés en {{year}}",
    notEntered: "Non saisi",
  },
  workflow: {
    upcoming: "Prochaines absences",
    nextWeek: "Semaine prochaine",
    recordTimeOff: "Saisir une absence",
    recordNow:
      "L’absence est enregistrée ou envoyée pour validation si nécessaire.",
    recorded: "Absence enregistrée",
    recordedMessage:
      "Ces dates sont validées. Vous n’avez rien d’autre à faire.",
    submitted: "Envoyée pour validation",
    submittedMessage:
      "Ces dates seront confirmées lorsque la demande sera validée.",
    allowanceAdded: "Les droits {{year}} ont augmenté de {{amount}}.",
    grantAndRecord: "Ajouter {{amount}} de droits et enregistrer l'absence",
    grantDays: "Saisir les droits",
    employeeReady:
      "{{name}} figure dans votre liste du personnel. Vous pouvez maintenant saisir ses jours d’absence.",
    saveEmployee: "Enregistrer le salarié",
  },
  widget: {
    back: "Retour",
    save: "Enregistrer",
    saveDraft: "Enregistrer le brouillon",
    edit: "Modifier",
    archive: "Archiver",
    submit: "Envoyer",
    approve: "Valider",
    refuse: "Refuser",
    cancelRequest: "Annuler la demande",
    retry: "Réessayer",
    loading: "Chargement",
    yes: "Oui",
    no: "Non",
    active: "Actif",
    archived: "Archivé",
    count: "{{shown}} sur {{total}}",
    newEmployee: "Nouveau salarié",
    newDepartment: "Nouveau service",
    newType: "Nouveau type",
    newAllocation: "Saisir les droits",
    newRequest: "Demander une absence",
    openEmployee: "Ouvrir la fiche",
    allDepartments: "Tous les services",
    allTypes: "Tous les types",
    allRequests: "Toutes les demandes",
    requestTimeOff: "Demander une absence",
    sectionIdentity: "Identité",
    sectionWorkCalendar: "Planning de travail",
    addCalendarDate: "Ajouter une date à {{label}}",
    removeCalendarDate: "Retirer le {{date}}",
    datedShiftsOnly: "Uniquement les jours saisis par date",
    sectionWork: "Poste",
    sectionPrivate: "Données privées",
    sectionMore: "Plus de détails",
    sectionPay: "Compte bancaire, coût et notes (privé)",
    sectionTimeOff: "Absences {{year}}",
    noLogin: "Sans accès",
    remainingOf: "{{remaining}} restants sur {{allocated}}",
    unlimited: "Sans limite",
    headcount: "{{count}} personnes",
    period: "Période",
    holidaysHint:
      "Seuls les jours travaillés comptent. Les jours fériés n'entament pas les congés.",
    noCompany: "Vous n'êtes encore membre d'aucune société.",
    emptyEmployees: "Aucun salarié",
    emptyEmployeesHint:
      "Ajoutez les personnes qui travaillent pour vous, avec ou sans accès.",
    emptyDepartments: "Aucun service",
    emptyDepartmentsHint:
      "Créez des services pour regrouper salariés et coûts.",
    emptyTypes: "Aucun type d'absence",
    emptyAllocations: "Aucun droit saisi",
    emptyAllocationsHint:
      "Définissez le nombre de jours ou d’heures de congé dont dispose une personne sur l’année.",
    emptyRequests: "Aucune demande d'absence",
    nothingToApprove: "Rien à valider pour vous",
    emptyBalances: "Aucun salarié",
  },
  holidays: {
    counted: "Cela coûte {{amount}}.",
    free: "{{days}} : jours fériés, ils ne comptent pas.",
    regionUnknown:
      "Les jours fériés de votre région ne comptent que si elle figure dans l'adresse de l'entreprise.",
    national:
      "Seuls les jours fériés nationaux sont connus. Ajoutez les jours régionaux comme repos dans le planning.",
    missing:
      "Aucun calendrier de jours fériés pour ce pays. Ajoutez-les comme repos dans le planning.",
  },
  team: {
    title: "Qui est là ?",
    description: "Choisissez un jour et voyez qui est là et qui est absent.",
    success: {
      title: "Chargé",
      description: "La semaine est à jour.",
    },
    summary: "{{day}} : {{parts}}",
    thereOf: "présents : {{there}} sur {{total}}",
    awayCount: "absents : {{count}}",
    tripCount: "en déplacement : {{count}}",
    askedCount: "demandes à trancher : {{count}}",
    asked: "Demandé, pas encore décidé ({{count}})",
    decide: "Trancher les demandes",
    holiday: "{{day}} est un jour férié",
    nobodyWorks: "{{day}} : personne n'est prévu",
    day: {
      label: "Jour",
      description: "Le jour à vérifier. Vide : aujourd'hui.",
    },
    week: "Toute la semaine",
    previousWeek: "Semaine précédente",
    nextWeek: "Semaine suivante",
    today: "Aujourd'hui",
    away: "Absents ({{count}})",
    there: "Présents ({{count}})",
    off: "Ne travaillent pas ce jour-là ({{count}})",
    trip: "En déplacement ({{count}})",
    awayUntil: "{{type}} jusqu'au {{date}}",
    tripUntil: "Déplacement : {{place}}, jusqu'au {{date}}",
    askedUntil: "Demande : {{type}} jusqu'au {{date}}",
    allThere: "{{day}} : tout le monde est là ({{total}})",
  },
};
