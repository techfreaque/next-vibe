import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  figureNames: {
    revenue: "Facturé sur les projets",
    margin: "Marge sur projets",
    cost: "Coût du personnel sur les projets",
    amountToInvoice: "Travail de projet à facturer",
  },
  category: "Projets",
  tags: {
    projects: "Projets",
    project: "Projet",
    task: "Tâches",
    timesheet: "Feuilles de temps",
    invoicing: "Facturation",
  },
  enums: {
    planClash: {
      off: "Absent",
      holiday: "Jour férié",
      notScheduled: "Non prévu",
      trip: "En déplacement",
      doubleBooked: "Réservé deux fois",
    },
    projectStatus: {
      active: "En cours",
      onHold: "En pause",
      done: "Terminé",
      cancelled: "Annulé",
    },
    billingMode: {
      nonBillable: "Non facturable",
      timeAndMaterials: "En régie",
      fixedPrice: "Au forfait",
    },
    taskStatus: {
      backlog: "Plus tard",
      todo: "À faire",
      inProgress: "En cours",
      review: "À vérifier",
      waitingDeploy: "Reste à livrer",
      waitingDecision: "En attente de décision",
      done: "Terminée",
      cancelled: "Annulée",
    },
    activityKind: {
      created: "Création",
      comment: "Commentaire",
      status: "Changement d'étape",
      updated: "Modification",
    },
    inbox: {
      overdue: "En retard",
      all: "Toutes les tâches",
      newFromPeople: "Du nouveau dans l’équipe",
      open: "Tâches ouvertes",
    },
    taskPriority: {
      normal: "Normale",
      high: "Haute",
      urgent: "Urgente",
    },
    scope: {
      all: "Toute l'équipe",
      mine: "Les miens",
    },
    period: {
      all: "Depuis le début",
      thisWeek: "Cette semaine",
      lastWeek: "Semaine dernière",
      thisMonth: "Ce mois-ci",
    },
    billingState: {
      toInvoice: "À facturer",
      invoiced: "Facturé",
      nonBillable: "Non facturable",
    },
    invoiceGrouping: {
      perTask: "Une ligne par tâche",
      perEmployee: "Une ligne par collaborateur",
    },
    invoiceMode: {
      hours: "Heures saisies",
      milestone: "Échéance du forfait",
    },
  },
  plan: {
    week: {
      title: "Planning hebdomadaire",
      description: "Qui travaille où, jour par jour.",
      success: {
        title: "Chargé",
        description: "Le planning est à jour.",
      },
    },
    add: {
      title: "Planifier une intervention",
      description:
        "Placez une ou plusieurs personnes sur un projet, pour un ou plusieurs jours.",
      submit: "Planifier",
      success: {
        title: "Intervention planifiée",
        description: "Elle figure dans le planning.",
      },
    },
    update: {
      title: "Modifier l’intervention",
      description: "Déplacez-la vers un autre jour, horaire ou personne.",
      success: {
        title: "Intervention modifiée",
        description: "Le planning affiche les nouvelles données.",
      },
    },
    delete: {
      title: "Retirer l’intervention",
      description:
        "Retire cette personne de l’intervention ce jour-là. Les heures saisies restent.",
      success: {
        title: "Intervention retirée",
        description: "Elle ne figure plus dans le planning.",
      },
    },
    copy: {
      title: "Copier la semaine",
      description:
        "Reprenez les interventions d’une semaine dans une autre, jour par jour.",
      submit: "Copier la semaine",
      submitMove: "Déplacer la semaine",
      success: {
        title: "Semaine reprise",
        description: "Les interventions sont dans l’autre semaine.",
      },
    },
    fields: {
      startTime:
        "Début de l’intervention. Vide : les derniers horaires de ce projet, sinon les horaires habituels de la personne.",
      endTime: "Fin de l’intervention. Vide : comme pour le début.",
      project: "Le projet concerné.",
      task: "Une tâche de ce projet, si utile.",
      person: "Qui intervient.",
      assignmentId: "Intervention planifiée",
      week: {
        label: "Semaine",
        description:
          "N’importe quel jour de la semaine. Sans choix : cette semaine.",
      },
      date: {
        label: "Jour",
        description: "Le jour de l’intervention.",
      },
      fromDate: {
        label: "Du",
        description: "Le premier jour de l’intervention.",
      },
      toDate: {
        label: "Au",
        description:
          "Le dernier jour. Vide : un seul jour. Les jours non travaillés et fériés entre les deux sont laissés de côté.",
      },
      note: {
        label: "Note",
        description:
          "Ce que la personne doit savoir, par exemple pour la clé ou le matériel.",
      },
      people: {
        label: "Qui",
        description: "Choisissez au moins une personne.",
      },
      fromWeek: {
        label: "De la semaine",
        description: "N’importe quel jour de la semaine d’origine.",
      },
      toWeek: {
        label: "Vers la semaine",
        description: "N’importe quel jour de la semaine cible.",
      },
      move: {
        label: "Déplacer au lieu de copier",
        description: "Les interventions quittent l’ancienne semaine.",
      },
    },
    response: {
      skipped: "Jours écartés",
      clashCount: "Interventions en conflit",
      people: "Personnes",
      assignments: "Interventions",
      alreadyPlanned: "Déjà planifiées",
      copied: "Interventions copiées",
    },
    widget: {
      timesHint:
        "Sans horaires : les derniers de ce projet, sinon les horaires habituels de la personne.",
      nothingPlanned: "Rien n’a été planifié",
      planFor: "Planifier une intervention pour {{name}} le {{day}}",
      jobs: "Interventions : {{count}}",
      clashes: "En conflit : {{count}}",
      myWeek: "Ma semaine",
      team: "Tout le monde",
      noEmployeeRecord:
        "Votre compte n’est lié à aucun employé, vous n’avez donc pas de semaine à vous.",
      noEmployees: "Aucun employé pour l’instant.",
      loading: "Chargement de la semaine",
      projectFirst: "Choisissez d’abord un projet.",
      alreadyPlanned: "Déjà planifiées auparavant : {{count}}",
      moved: "Déplacées : {{count}}",
      copied: "Copiées : {{count}}",
      showWeek: "Voir cette semaine",
    },
    errors: {
      range: "Le dernier jour précède le premier.",
      rangeTooLong: "{{days}} jours au maximum en une fois.",
      projectCancelled: "Ce projet est annulé.",
      taskOfProject: "Cette tâche appartient à un autre projet.",
      employee:
        "Cette personne n’est pas un employé actif de cette entreprise.",
      alreadyPlanned: "Cette personne a déjà cette intervention à cette heure.",
      sameWeek: "Choisissez deux semaines différentes.",
    },
  },
  fields: {
    startTime: {
      label: "Début",
      description:
        "Quand le travail a commencé. Avec le début et la fin, les heures sont calculées.",
    },
    endTime: {
      label: "Fin",
      description:
        "Quand le travail s'est terminé. Une fin avant le début tombe le lendemain.",
    },
    breakMinutes: {
      label: "Pause (minutes)",
      description: "Pause non payée entre le début et la fin.",
    },
    companyId: {
      label: "Société",
      description: "La société concernée.",
    },
    search: {
      label: "Rechercher",
      description: "Recherche par nom, code, client ou description.",
      placeholder: "Rechercher",
    },
    scope: {
      label: "Périmètre",
      description: "Les saisies de toute l'équipe, ou seulement les vôtres.",
    },
    page: { label: "Page", description: "Numéro de page." },
    pageSize: { label: "Par page", description: "Lignes par page." },
    projectId: {
      label: "Projet",
      description: "Le projet.",
    },
    projectFilter: {
      description: "Afficher uniquement ce projet.",
    },
    employeeId: {
      label: "Collaborateur",
    },
    employeeFilter: {
      description: "Afficher uniquement ce collaborateur.",
    },
    partnerFilter: {
      description: "Afficher uniquement les projets de ce client.",
    },
    managerFilter: {
      description:
        "Afficher uniquement les projets pilotés par cette personne.",
    },
    name: {
      label: "Nom",
      description: "Intitulé du projet.",
      placeholder: "Refonte du site web",
    },
    code: {
      label: "Code",
      description: "Référence courte, unique dans la société.",
      placeholder: "WEB-26",
    },
    partnerId: {
      label: "Client",
      description: "Le client à qui les heures sont facturées.",
    },
    managerEmployeeId: {
      label: "Chef de projet",
      description: "Le collaborateur responsable du projet.",
    },
    billingMode: {
      label: "Facturation",
      description:
        "En régie, le temps saisi est facturé au taux horaire. Au forfait, vous facturez par échéances. Non facturable, le temps reste interne.",
    },
    hourlyRate: {
      label: "Taux horaire",
      description: "Prix de vente de l'heure, hors taxes.",
      placeholder: "90",
    },
    currency: {
      label: "Devise",
      description: "Devise du taux horaire et des factures.",
      placeholder: "Devise de l'entreprise",
    },
    fixedPrice: {
      label: "Montant du forfait",
      description: "Prix convenu pour l'ensemble du projet, hors taxes.",
      placeholder: "12000",
    },
    budgetHours: {
      label: "Budget (heures)",
      description: "Nombre d'heures prévues pour le projet.",
      placeholder: "120",
    },
    startDate: {
      label: "Début",
      description: "Premier jour du projet.",
    },
    endDate: {
      label: "Fin",
      description: "Dernier jour prévu.",
    },
    description: {
      label: "Description",
      description: "Périmètre et consignes pour l'équipe.",
      placeholder: "Ce qui est inclus, ce qui ne l'est pas",
    },
    createDimension: {
      label: "Suivre les revenus et les coûts de ce projet",
      description:
        "Crée un axe analytique projet correspondant en comptabilité, pour suivre le chiffre d'affaires et les coûts par projet.",
    },
    status: {
      label: "Statut",
      description: "Où en est le projet.",
    },
    statusFilter: {
      description: "Afficher uniquement les projets ayant ce statut.",
    },
    closeStatus: {
      description: "Terminé si le travail est livré, annulé s'il a été arrêté.",
    },
    title: {
      label: "Tâche",
      description: "Ce qu'il y a à faire.",
      placeholder: "Concevoir la page d'accueil",
    },
    taskId: {
      label: "Tâche",
      description: "La tâche.",
    },
    taskDescription: {
      label: "Détails",
      description: "Tout ce que la personne assignée doit savoir.",
      placeholder: "Critères de recette, liens, remarques",
    },
    parentId: {
      label: "Tâche parente",
      description: "Rattacher cette tâche à une autre tâche du projet.",
    },
    assigneeEmployeeId: {
      label: "Assignée à",
      description: "Qui réalise le travail.",
    },
    priority: {
      label: "Priorité",
      description: "Degré d'urgence de la tâche.",
    },
    deadline: {
      label: "Échéance",
      description: "Date à laquelle la tâche doit être terminée.",
    },
    plannedHours: {
      label: "Heures prévues",
      description: "Temps estimé pour cette tâche.",
      placeholder: "8",
    },
    taskStatus: {
      label: "Étape",
      description: "Colonne du tableau kanban où se trouve la tâche.",
    },
    assigneeLabel: {
      label: "Attribuée à (nom)",
      description:
        "Une personne sans fiche employé, ou un agent comme un assistant IA.",
      placeholder: "ex. Release bot",
    },
    tags: {
      label: "Étiquettes",
      description:
        "Regroupent des tâches de plusieurs projets : ERP, SEO, support.",
      placeholder: "Ajouter une étiquette",
    },
    links: {
      label: "Liens",
      description:
        'Un par ligne : une URL, un commit ou un numéro de ticket. Ajoutez un libellé avec "Libellé | lien".',
      placeholder: "https://",
    },
    agent: {
      label: "Agent",
      description:
        "Nom de l'agent IA ou du script qui fait la modification. Laissez vide quand une personne agit : seules ses modifications apparaissent sous Nouveau de la part des équipes.",
      placeholder: "ex. Release bot",
    },
    comment: {
      label: "Commentaire",
      description:
        "Le Markdown fonctionne. Toutes les personnes sur la tâche le voient dans l'historique.",
      placeholder: "Écrire un commentaire",
    },
    inbox: {
      label: "Afficher",
      description:
        "Les tâches ouvertes, ou celles qu'une personne a créées, modifiées ou commentées depuis la dernière réponse d'un agent.",
    },
    tagFilter: {
      label: "Étiquette",
      description: "Uniquement les tâches avec cette étiquette.",
      placeholder: "ERP",
    },
    activitySince: {
      label: "Modifiées depuis",
      description:
        "Uniquement les tâches créées, modifiées ou commentées après ce moment.",
    },
    taskStatusFilter: {
      description: "Afficher uniquement les tâches à cette étape.",
    },
    moveStatus: {
      description:
        "Colonne de destination. Terminée enregistre l'heure de fin.",
    },
    sortOrder: {
      label: "Position",
      description:
        "Position dans la colonne, 0 correspond au sommet. Vide la place en dernier.",
    },
    entryId: {
      label: "Saisie de temps",
      description: "Les heures saisies.",
    },
    entryProject: {
      description: "Projet sur lequel les heures ont été passées.",
    },
    entryTask: {
      description:
        "Tâche sur laquelle les heures ont été passées, le cas échéant.",
    },
    entryEmployee: {
      empty: "Moi",
      description:
        "Qui a travaillé. Vide signifie vous. Les propriétaires et administrateurs peuvent saisir pour n'importe qui.",
    },
    entryDate: {
      label: "Date",
      updateDescription:
        "Laissez ce champ vide pour conserver la date enregistrée.",
      description: "Jour où le travail a été fait. Vide signifie aujourd'hui.",
    },
    hours: {
      label: "Heures",
      description:
        "Temps passé, par exemple 1,5 pour 90 minutes. 24 heures maximum par jour.",
      placeholder: "1,5",
    },
    entryDescription: {
      label: "Travail réalisé",
      description:
        "Si vous regroupez par tâche, l’activité figure sur la facture pour les entrées sans tâche.",
      placeholder: "Maquettes de la page d'accueil",
    },
    billable: {
      label: "Facturable",
      description: "Facturer ces heures au client.",
    },
    entryRate: {
      label: "Taux spécifique",
      description:
        "Taux horaire pour ces heures uniquement. Vide applique le taux du projet.",
      placeholder: "110",
    },
    period: {
      label: "Période",
      description: "Afficher les heures de cette période.",
    },
    billingState: {
      label: "Facturation",
      description: "À facturer, déjà facturé ou non facturable.",
    },
    invoiceMode: {
      label: "À facturer",
      description:
        "Les heures saisies pour les projets en régie, une échéance pour les projets au forfait.",
    },
    fromDate: { label: "Heures à partir du" },
    upToDate: {
      label: "Heures jusqu'au",
      description: "Inclut les entrées jusqu’à cette date comprise.",
    },
    entryIds: {
      label: "Heures sélectionnées",
      description: "Facturer uniquement ces saisies de temps.",
    },
    grouping: {
      label: "Lignes de facture",
      description: "Une ligne par tâche ou une ligne par collaborateur.",
    },
    taxRate: {
      label: "Taux de TVA",
      description:
        "Saisissez le taux en pourcentage, par exemple 19 pour 19 %. Si le champ est vide, le taux habituel de votre entreprise s’applique.",
      placeholder: "p. ex. 19",
    },
    milestoneAmount: {
      label: "Montant",
      description: "Montant de cette échéance, hors taxes.",
    },
    milestoneDescription: {
      label: "Échéance",
      description: "Ce que le client règle avec cette facture.",
      placeholder: "Validation des maquettes",
    },
  },
  figures: {
    title: "Chiffres des projets",
    description:
      "Tâches, heures, reste à facturer et ce que rapporte chaque projet.",
    range: "Période",
    overdueTasks: "Tâches en retard",
    invoicedHoursAmount: "Facturé sur les heures",
    invoicedHoursHint:
      "Montant HT des lignes de facture liées aux heures saisies, brouillons compris.",
    revenueHint:
      "Factures ouvertes et payées moins les avoirs, dans la devise de l'entreprise.",
    marginHint:
      "Facturé HT moins le coût du personnel, dans la devise de l'entreprise.",
    byProject: "Projets en chiffres",
    hoursWithoutCost:
      "{{hours}} h n'ont pas de coût connu et ne sont pas comptées.",
    documentsWithoutRate:
      "Documents sans taux de change, non comptés : {{count}}.",
  },
  response: {
    workingTimeNotes: "Vérifiez le temps de travail",
    customFilters: "Filtres des champs personnalisés",
    custom: "Champs personnalisés",
    customFields: "Définitions des champs personnalisés",
    id: "ID",
    total: "Total",
    currentPage: "Page",
    pageSizeApplied: "Par page",
    pageCount: "Pages",
    selectedCompanyId: "Société",
    canWrite: "Modification autorisée",
    canInvoice: "Facturation autorisée",
    canChange: "Changement autorisé",
    project: "Projet",
    task: "Tâche",
    entry: "Saisie de temps",
    invoice: "Facture",
    dimensionId: "Axe analytique",
    hoursLogged: "Heures saisies",
    billableHours: "Heures facturables",
    toInvoiceHours: "Heures à facturer",
    toInvoiceAmount: "Reste à facturer",
    invoicedHours: "Heures facturées",
    invoicedAmount: "Facturé",
    tasksOpen: "Tâches ouvertes",
    tasksTotal: "Tâches",
    loggedHours: "Saisi",
    completedAt: "Terminée le",
    profitability: "Rentabilité",
    revenue: "Facturé (HT)",
    cost: "Coût du personnel",
    margin: "Marge",
    costUnknownHours: "Heures sans coût",
    invoiceId: "Facture",
    invoiceNumber: "N° de facture",
    invoiceStatus: "Statut de la facture",
    invoiceTotal: "Total",
    createdAt: "Créée le",
    entryCount: "Saisies de temps",
    lineCount: "Lignes de facture",
    netAmount: "HT",
    taxAmount: "TVA",
    totalHours: "Total des heures",
    periodStart: "Début de période",
    periodEnd: "Fin de la période",
    billedPeriod: "Période facturée",
    activityId: "Commentaire",
    statusCounts: "Tâches par étape",
    newFromPeople: "Du nouveau dans l’équipe",
    lastActivityAt: "Dernière modification",
    linkTarget: "Lien",
    linkLabel: "Libellé",
    createdBy: "Créée par",
    updatedAt: "Modifiée",
    activityKind: "Type",
    fromStatus: "De",
    toStatus: "Vers",
    changedFields: "Champs modifiés",
    author: "Auteur",
    deletedId: "Supprimé",
  },
  errors: {
    hoursOrTimes: "Saisissez les heures, ou le début et la fin.",
    breakWithoutTimes: "Une pause demande un début et une fin.",
    startAndEnd: "Saisissez le début et la fin, ou aucun des deux.",
    noTimeWorked: "Après la pause, il ne reste aucun temps de travail.",
    hoursDiffer:
      "Début, fin et pause font {{hours}} heures, pas {{given}}. Modifiez les horaires ou laissez les heures vides.",
    timesOverlap:
      "Cela chevauche le travail du {{date}} de {{start}} à {{end}}.",
    validation: {
      title: "Vérifiez la saisie",
      description: "Certains champs sont manquants ou invalides.",
    },
    network: {
      title: "Pas de connexion",
      description: "Le serveur est injoignable. Réessayez.",
    },
    unauthorized: {
      title: "Connectez-vous",
      description: "Connectez-vous pour travailler sur les projets.",
    },
    forbidden: {
      title: "Action non autorisée",
      description: "Votre rôle dans cette société ne le permet pas.",
    },
    notFound: {
      title: "Introuvable",
      description:
        "Cet enregistrement n'existe pas ou appartient à une autre société.",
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
      description:
        "L'enregistrement a été modifié ou entre en conflit avec un autre.",
    },
    nameRequired: "Donne un nom à ton projet.",
    titleRequired: "Saisissez un intitulé.",
    invalidDates: "La date de fin précède la date de début.",
    unknownPartner: "Choisissez un contact de cette société.",
    unknownEmployee: "Choisissez un collaborateur de cette société.",
    unknownProject: "Choisissez un projet de cette société.",
    unknownTask: "Choisissez une tâche de ce projet.",
    unknownParentTask: "La tâche parente doit appartenir au même projet.",
    taskCycle:
      "Une tâche ne peut pas dépendre d'elle-même ni de l'une de ses sous-tâches.",
    duplicateCode: "Le code {{code}} est déjà utilisé par {{name}}.",
    hoursToInvoice:
      "{{hours}} heures facturables ne sont pas encore facturées. Facturez-les ou passez-les en non facturable d'abord.",
    noLinkedEmployee:
      "Votre compte n'est relié à aucun collaborateur. Demandez à un administrateur de le relier dans Collaborateurs, ou choisissez le collaborateur.",
    employeeInactive: "{{name}} est archivé.",
    rateManagersOnly:
      "Seuls les propriétaires, les admins et le chef de projet peuvent fixer un taux horaire sur des heures. Laissez le champ vide pour appliquer le taux du projet.",
    projectClosed: "{{name}} est clôturé. Rouvrez-le pour saisir des heures.",
    dayFull:
      "Le {{date}} compte déjà {{logged}} heures. Il reste au plus {{left}} heures sur la journée.",
    entryInvoiced:
      "Ces heures figurent sur la facture {{invoice}}. Annulez cette facture pour les modifier.",
    noPartner: "Renseignez d'abord un client sur le projet.",
    notBillable: "Ce projet n'est pas facturable.",
    fixedPriceUseMilestone:
      "Ce projet est au forfait. Facturez une échéance plutôt que des heures.",
    milestoneNeedsFixedPrice:
      "Les échéances concernent les projets au forfait. Facturez plutôt les heures saisies.",
    milestoneRequired: "Indiquez l'échéance et son montant.",
    nothingToInvoice: "Il ne reste aucune heure facturable à facturer.",
    selectionNotBillable:
      "Certaines heures sélectionnées sont déjà facturées, non facturables ou rattachées à un autre projet.",
    noRate:
      "Renseignez d'abord un taux horaire sur le projet ou sur les heures.",
    alreadyInvoiced:
      "Quelqu'un a facturé une partie de ces heures au même moment. Votre brouillon a été annulé. Rechargez la page et réessayez.",
  },
  projectCreate: {
    title: "Nouveau projet",
    titleShort: "Nouveau projet",
    description:
      "Donne un nom à ton projet et indique sa date de fin si tu la connais.",
    success: {
      title: "Projet créé",
      description: "Tu peux maintenant ajouter les tâches du projet.",
    },
  },
  projectList: {
    title: "Projets",
    titleShort: "Projets",
    description:
      "Tous les projets avec client, chef de projet, heures consommées sur le budget et reste à facturer.",
    success: {
      title: "Projets chargés",
      description: "La liste des projets est à jour.",
    },
  },
  projectGet: {
    title: "Projet",
    titleShort: "Projet",
    description:
      "Un projet en détail : tâches ouvertes, heures consommées sur le budget, reste à facturer et, pour les propriétaires, administrateurs et comptables, la marge.",
    success: {
      title: "Projet chargé",
      description: "Le projet est à jour.",
    },
  },
  projectUpdate: {
    title: "Modifier le projet",
    titleShort: "Modifier le projet",
    description:
      "Changez le client, le chef de projet, la facturation, le budget ou les dates.",
    success: {
      title: "Projet enregistré",
      description: "Les modifications sont enregistrées.",
    },
  },
  projectArchive: {
    title: "Clôturer le projet",
    titleShort: "Clôturer le projet",
    description:
      "Passez un projet en terminé ou annulé. Les heures restant à facturer doivent l'être avant.",
    success: {
      title: "Projet clôturé",
      description: "Plus aucune heure ne peut y être saisie.",
    },
    widget: {
      consequence:
        "Personne ne peut saisir d'heures sur un projet clôturé. Vous pouvez le rouvrir en modifiant son statut.",
    },
  },
  projectInvoice: {
    title: "Créer un brouillon de facture",
    titleShort: "Brouillon de facture",
    description:
      "Préparez un brouillon pour le client à partir des heures du projet ou d’une échéance du forfait.",
    success: {
      title: "Brouillon de facture créé",
      description:
        "Le brouillon est enregistré. Ouvrez-le pour vérifier les montants et les lignes. Les heures y sont réservées jusqu’à l’émission ou l’annulation de la facture.",
    },
    widget: {
      openDraft: "Ouvrir le brouillon",
      eligibleHours: "Heures facturables pour ce brouillon",
      sample:
        "Les {{entries}} premières entrées sont affichées. Le total inclut toutes les entrées facturables de la période.",
      previewError:
        "Impossible de charger les heures. Rouvrez ce formulaire pour réessayer.",
      invalidPeriod:
        "La date de fin doit être égale ou postérieure à la date de début.",
      hoursHint:
        "Seules les heures facturables encore disponibles entrent dans le brouillon. Une date vide laisse la période ouverte de ce côté.",
      milestoneHint:
        "Crée un brouillon de facture avec une seule ligne pour l'échéance. Les heures saisies restent inchangées.",
    },
  },
  taskComment: {
    title: "Commenter la tâche",
    titleShort: "Commenter",
    description:
      "Ajoute un commentaire à l'historique de la tâche. Choisissez une étape pour la déplacer dans la foulée.",
    success: {
      title: "Commentaire publié",
      description: "Le commentaire figure dans l'historique de la tâche.",
    },
  },
  taskCreate: {
    title: "Nouvelle tâche",
    titleShort: "Nouvelle tâche",
    description: "Ajoutez une tâche à un projet.",
    success: {
      title: "Tâche créée",
      description:
        "Ouvre la tâche enregistrée ou ajoute la suivante depuis la liste.",
    },
  },
  taskList: {
    title: "Tâches",
    titleShort: "Tâches",
    description:
      "Les tâches par étape sur un tableau, sur un calendrier par échéance, ou seulement les vôtres.",
    success: {
      title: "Tâches chargées",
      description: "La liste des tâches est à jour.",
    },
  },
  taskGet: {
    title: "Tâche",
    titleShort: "Tâche",
    description:
      "Une tâche avec la personne assignée, l'échéance, les heures et les sous-tâches.",
    success: {
      title: "Tâche chargée",
      description: "La tâche est à jour.",
    },
  },
  taskUpdate: {
    expectedUpdatedAt:
      "Utilisez la date et l’heure de la dernière mise à jour pour refuser les modifications fondées sur une ancienne version.",
    title: "Modifier la tâche",
    titleShort: "Modifier la tâche",
    description:
      "Changez l'intitulé, la personne assignée, l'échéance ou les heures prévues.",
    success: {
      title: "Tâche enregistrée",
      description: "Les modifications sont enregistrées.",
    },
  },
  taskMove: {
    title: "Déplacer la tâche",
    titleShort: "Déplacer",
    description:
      "Déplacez une tâche vers une autre étape du tableau. Terminée enregistre la date de fin.",
    success: {
      title: "Tâche déplacée",
      description: "Le tableau est à jour.",
    },
  },
  timesheetCreate: {
    title: "Saisir du temps",
    titleShort: "Saisir du temps",
    description: "Enregistrez les heures passées sur un projet.",
    success: {
      title: "Heures saisies",
      description:
        "Elles sont prises en compte dans le budget et la facturation du projet.",
    },
  },
  timesheetList: {
    title: "Feuilles de temps",
    titleShort: "Feuilles de temps",
    description:
      "Heures saisies par projet et par collaborateur : cette semaine, les vôtres, ou le reste à facturer.",
    success: {
      title: "Heures chargées",
      description: "La feuille de temps est à jour.",
    },
  },
  timesheetUpdate: {
    title: "Corriger des heures",
    titleShort: "Corriger",
    description:
      "Corrigez la date, les heures ou la description. Les heures facturées sont verrouillées.",
    success: {
      title: "Heures corrigées",
      description: "La modification est enregistrée.",
    },
  },
  timesheetDelete: {
    title: "Supprimer des heures",
    titleShort: "Supprimer",
    description:
      "Supprimez des heures saisies par erreur. Les heures facturées sont verrouillées.",
    success: {
      title: "Heures supprimées",
      description: "Elles ne comptent plus pour le projet.",
    },
    widget: {
      consequence: "Les heures sont supprimées définitivement.",
    },
  },
  workingTime: {
    breakShort:
      "{{taken}} min de pause. Pour un travail de {{over}} h ou plus, il en faut {{required}}.",
    dayLong: "{{worked}} h de travail, plus de {{max}} h sur une journée.",
    restShort:
      "{{rested}} h de repos depuis la veille, moins de {{required}} h.",
  },
  widget: {
    timesColumn: "Horaires",
    times: "{{start}}–{{end}}, {{minutes}} min de pause",
    overdueProjects: "Projets en retard",
    projectDeadline: "Reprise du projet",
    overdueWork: "Tâches en retard",
    minutesLabel: "Minutes",
    minutesHelp: "Saisis le temps passé en minutes, par exemple 45.",
    minutes: "{{minutes}} min",
    useHours: "Saisir en heures",
    useMinutes: "Saisir en minutes",
    finishTask: "Marquer comme terminée",
    taskFinished: "« {{title}} » est terminée.",
    taskAdded: "« {{title}} » a été ajoutée. Tu peux saisir la tâche suivante.",
    timeSaved:
      "Ton temps a été enregistré. Tu peux revenir à la tâche ou consulter tes heures.",
    back: "Retour",
    save: "Enregistrer",
    edit: "Modifier",
    delete: "Supprimer",
    move: "Déplacer",
    retry: "Réessayer",
    loading: "Chargement",
    count: "{{shown}} sur {{total}}",
    hours: "{{hours}} h",
    hoursOfBudget: "{{logged}} sur {{budget}}",
    amountForHours: "{{amount}} pour {{hours}}",
    openOfTotal: "{{open}} sur {{total}}",
    hoursInEntries: "{{hours}} en {{entries}} saisies",
    totalHoursIn: "{{hours}} en {{entries}} saisies",
    loggedOn: "{{hours}} le {{date}}",
    billedOn: "Facturé sur {{invoice}}",
    costUnknown: "{{hours}} sans coût horaire renseigné pour le collaborateur",
    movedTo: "La tâche est maintenant à l'étape {{status}}.",
    moveTo: "Passer à {{status}}",
    newProject: "Nouveau projet",
    newTask: "Nouvelle tâche",
    logTime: "Saisir du temps",
    createInvoice: "Créer un brouillon de facture",
    preparePeriodDraft: "Brouillon pour cette période",
    inInvoiceDraft: "Dans un brouillon de facture",
    includedAmount: "Dans les brouillons et factures",
    includedHours: "Heures dans les brouillons ou factures",
    closeProject: "Clôturer le projet",
    cancelTask: "Annuler la tâche",
    reopen: "Rouvrir",
    openProject: "Ouvrir le projet",
    openTask: "Ouvrir la tâche",
    openTasks: "Voir les tâches",
    openTimesheets: "Voir les feuilles de temps",
    openInvoice: "Ouvrir la facture",
    tasks: "Tâches",
    timesheets: "Feuilles de temps",
    subtasks: "Sous-tâches",
    noTask: "Travail général",
    noInvoices: "Aucune facture pour l'instant.",
    myProjects: "Mes projets",
    myTasks: "Mes tâches",
    myTime: "Mon temps",
    weekGrid: "Grille hebdomadaire",
    employeeAndProject: "Collaborateur et projet",
    sectionProject: "Projet",
    sectionBilling: "Facturation",
    notInvoicedYet: "{{amount}} ne sont pas encore facturés et manquent ici.",
    moreTaskActions: "Autres actions",
    sectionMore: "Plus de détails",
    sectionPlanning: "Planification",
    sectionInvoices: "Factures",
    sectionInvoice: "Facture",
    sectionTask: "Tâche",
    sectionTime: "Temps",
    postComment: "Publier",
    quickAdd: "Ajouter la tâche",
    quickAddPlaceholder: "Nom de la tâche",
    quickAddHint:
      "Les mots précédés de # deviennent des étiquettes. La tâche va dans le projet et l'étape filtrés, sinon dans À faire.",
    addSubtask: "Ajouter une sous-tâche",
    agentAuthor: "{{name}} (agent)",
    someone: "Quelqu'un",
    activityComment: "{{author}} a commenté",
    activityStatus: "{{author}} l'a déplacée de {{from}} à {{to}}",
    activityUpdated: "{{author}} a modifié : {{fields}}",
    activityCreated: "{{author}} a créé la tâche",
    activityLog: "Historique",
    noActivity: "Rien pour l'instant.",
    commentPlaceholder:
      "Écrire un commentaire. Le Markdown fonctionne, Ctrl+Entrée publie.",
    sectionHistory: "Historique",
    noValue: "Non renseigné",
    emptyProjects: "Aucun projet pour l'instant",
    emptyProjectsHint:
      "Créez un projet pour un client afin de planifier les tâches et saisir les heures.",
    emptyTasks: "Aucune tâche ici",
    emptyTasksHint:
      "Donne un nom à ta première tâche. Tu peux choisir sa propre échéance dans les autres détails.",
    emptyTimesheets: "Aucune heure saisie",
    emptyTimesheetsHint:
      "Saisissez du temps sur un projet, ou changez de période.",
  },
};
