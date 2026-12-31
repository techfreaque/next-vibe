import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  figureNames: {
    lostCount: "Affaires perdues",
    wonCount: "Affaires gagnées",
  },
  category: "CRM",
  inquiry: {
    home: "Clients potentiels",
    newInquiry: "Ajouter une demande",
    saveInquiry: "Enregistrer la demande",
    inquirySaved: "Demande enregistrée",
    inquiryNext: "Ouvre la demande pour planifier un appel de suivi.",
    scheduleCall: "Planifier un appel",
    tomorrow: "Demain",
    recordCall: "Noter un appel",
    callNote: "De quoi avez-vous parlé ?",
    callNoteExample: "Par exemple : souhaite connaître le prix de 20 chaises.",
    nextCall: "Prochain appel",
    nextCallHint: "Laisse ce champ vide si aucun rappel n’est nécessaire.",
    callSaved: "Appel noté",
    callDate: "Prochain appel le {{date}}.",
    noNextCall: "Aucun autre appel prévu.",
    todayCalls: "Appels du jour",
    allInquiries: "Toutes les demandes",
    allActivities: "Toutes les tâches",
    filters: "Filtrer le bilan",
    possibleSalesHint:
      "Total des montants estimés pour toutes les demandes en cours.",
    likelySalesHint:
      "Chaque montant compte à hauteur de ses chances d’être accepté.",
    openInquiries: "Demandes en cours",
  },
  tags: {
    crm: "CRM",
    pipeline: "Pipeline",
    opportunity: "Opportunité",
    activity: "Activité",
    stage: "Étape",
    report: "Rapport",
  },
  enums: {
    opportunityStatus: {
      open: "En cours",
      won: "Gagnée",
      lost: "Perdue",
    },
    activityKind: {
      call: "Appel",
      email: "E-mail",
      meeting: "Rendez-vous",
      todo: "Tâche",
    },
    activityDue: {
      overdue: "En retard",
      today: "À faire aujourd'hui",
      week: "À faire cette semaine",
    },
  },
  stages: {
    new: "Nouvelle",
    qualified: "Qualifiée",
    proposal: "Devis envoyé",
    negotiation: "Négociation",
    won: "Gagnée",
  },
  errors: {
    validation: {
      title: "Vérifiez votre saisie",
      description: "Certaines valeurs manquent ou sont hors limites.",
    },
    unauthorized: {
      title: "Connexion requise",
      description: "Connectez-vous pour accéder au pipeline.",
    },
    forbidden: {
      title: "Accès refusé",
      description:
        "Votre rôle dans cette entreprise ne permet pas cette action.",
    },
    notFound: {
      title: "Opportunité introuvable",
      description:
        "Cette opportunité n'existe pas ou appartient à une autre entreprise.",
    },
    conflict: {
      title: "Impossible pour le moment",
      description:
        "La fiche a été modifiée entre-temps. Rechargez-la et réessayez.",
    },
    server: {
      title: "Erreur serveur",
      description: "La modification n'a pas pu être enregistrée. Réessayez.",
    },
    unknown: {
      title: "Erreur inattendue",
      description: "Un problème est survenu. Réessayez.",
    },
    network: {
      title: "Pas de connexion",
      description: "Vérifiez votre connexion et réessayez.",
    },
    unsavedChanges: {
      title: "Modifications non enregistrées",
      description: "Enregistrez ou annulez d'abord vos modifications.",
    },
    noCompany: "Créez ou rejoignez d'abord une entreprise.",
    stageNotFound:
      "Cette étape n'existe pas ou appartient à une autre entreprise.",
    activityNotFound:
      "Cette activité n'existe pas ou appartient à une autre entreprise.",
    stageInUse:
      "Des opportunités en cours se trouvent encore dans cette étape. Déplacez-les d'abord vers une autre étape.",
    lastStage: "Le pipeline doit garder au moins une étape active.",
    reorderMismatch: "Indiquez chaque étape active une seule fois.",
    stageNameRequired: "Donnez un nom à l'étape.",
    invalidReference:
      "L'étape, le commercial ou le contact n'appartient pas à cette entreprise.",
    lostReasonRequired: "Indiquez pourquoi l'opportunité a été perdue.",
    notOpen:
      "Une opportunité clôturée ne peut pas changer d'étape. Rouvrez-la d'abord.",
    alreadyOpen: "Cette opportunité est déjà en cours.",
    alreadyWon: "Cette opportunité est déjà gagnée.",
    alreadyLost: "Cette opportunité est déjà marquée comme perdue.",
    quoteExists: "Cette opportunité a déjà un devis.",
    quoteNeedsCustomer:
      "Le devis a besoin d'un client. Renseignez d'abord une entreprise, un contact ou un e-mail.",
    alreadyDone: "Cette activité est déjà terminée.",
    invalidPeriod:
      "La date de début doit être antérieure ou égale à la date de fin.",
  },
  fields: {
    companyId: {
      label: "Entreprise",
      description: "L'entreprise dont vous gérez le pipeline.",
      placeholder: "Choisissez une entreprise",
    },
    search: {
      label: "Recherche",
      description: "Opportunité, client ou montant",
      placeholder: "Opportunité, client ou montant",
    },
    activitySearch: {
      description:
        "Recherchez une activité par son objet, son opportunité ou sa note.",
      placeholder: "Activité, opportunité ou note",
    },
    stageId: {
      first: "Première étape",
      label: "Étape",
      description: "Étape du pipeline.",
      placeholder: "Choisissez une étape",
    },
    status: {
      label: "Statut",
      description: "En cours, gagnée ou perdue.",
      placeholder: "Tous les statuts",
    },
    mine: {
      label: "Uniquement les miennes",
      description: "Seulement ce qui vous est attribué.",
    },
    ownerUserId: {
      self: "Moi",
      unassigned: "Personne",
      label: "Commercial",
      description:
        "Le responsable de cette opportunité. Doit être membre de l'entreprise.",
      placeholder: "Choisissez un commercial",
    },
    page: {
      label: "Page",
      description: "Numéro de page.",
    },
    pageSize: {
      label: "Par page",
      description: "Lignes par page.",
    },
    opportunityId: {
      label: "Opportunité",
      description: "L'opportunité concernée.",
      placeholder: "Choisissez une opportunité",
    },
    title: {
      label: "Opportunité",
      description:
        "Ce que vous voulez vendre, par ex. « 20 chaises de bureau ».",
      placeholder: "20 chaises de bureau pour Dupont SARL",
    },
    partnerId: {
      label: "Client",
      description: "Contact existant. Laissez vide pour un nouveau prospect.",
      placeholder: "Choisissez un contact",
    },
    contactName: {
      label: "Interlocuteur",
      description: "La personne avec qui vous échangez.",
      placeholder: "Claire Martin",
    },
    companyName: {
      label: "Entreprise cliente",
      description: "Nom de l'entreprise du prospect.",
      placeholder: "Dupont SARL",
    },
    email: {
      label: "E-mail",
      description: "E-mail du contact.",
      placeholder: "claire@example.com",
    },
    phone: {
      label: "Téléphone",
      description: "Numéro de téléphone du contact.",
      placeholder: "+33 1 23 45 67 89",
    },
    expectedRevenue: {
      description: "Montant HT que vous comptez facturer.",
      placeholder: "4800",
    },
    currency: {
      label: "Devise",
      description: "Devise du revenu prévu.",
      placeholder: "Devise de l'entreprise",
    },
    probability: {
      label: "Probabilité (%)",
      description:
        "Chance de gagner, de 0 à 100. Vide : la probabilité de l'étape s'applique.",
      placeholder: "25",
    },
    expectedCloseDate: {
      label: "Clôture prévue",
      description: "Date à laquelle vous attendez la décision.",
      placeholder: "Choisir une date",
    },
    source: {
      label: "Origine",
      description: "D'où vient le prospect, par ex. salon ou site web.",
      placeholder: "Site web",
    },
    tags: {
      label: "Étiquettes",
      description: "Libellés courts pour trier et retrouver vos opportunités.",
      placeholder: "Ajouter une étiquette",
    },
    description: {
      label: "Notes",
      description: "Notes internes sur l'affaire.",
      placeholder: "Livraison nécessaire avant mars.",
    },
    lostReason: {
      label: "Motif de perte",
      description: "Pourquoi le client a dit non.",
      placeholder: "Prix trop élevé",
    },
    name: {
      label: "Nom de l'étape",
      description: "Affiché comme colonne dans le pipeline.",
      placeholder: "Démo planifiée",
    },
    stageProbability: {
      label: "Probabilité (%)",
      description:
        "Probabilité attribuée aux opportunités qui entrent dans cette étape.",
      placeholder: "40",
    },
    isWonStage: {
      label: "Étape gagnée",
      description: "Une opportunité placée ici est marquée comme gagnée.",
    },
    isFolded: {
      label: "Repliée",
      description: "Afficher la colonne repliée dans le kanban.",
    },
    stageIds: {
      label: "Ordre des étapes",
      description:
        "Tous les identifiants d'étapes actives dans le nouvel ordre.",
    },
    activityId: {
      label: "Activité",
      description: "L'activité concernée.",
      placeholder: "Choisissez une activité",
    },
    kind: {
      label: "Type",
      description: "Appel, e-mail, rendez-vous ou tâche.",
      placeholder: "Choisissez un type",
    },
    summary: {
      label: "Résumé",
      description: "Ce qu'il faut faire.",
      placeholder: "Appeler au sujet du devis",
    },
    note: {
      label: "Note",
      description: "Les détails pour la personne qui s'en charge.",
      placeholder: "Demander la date de livraison.",
    },
    dueDate: {
      label: "Échéance",
      description: "Date à laquelle c'est dû.",
      placeholder: "Choisir une date",
    },
    assignedUserId: {
      self: "M’attribuer l’activité",
      unassigned: "Sans responsable",
      label: "Attribuée à",
      description: "Le membre de l'entreprise qui s'en charge. Vide : vous.",
      placeholder: "Choisissez un membre",
    },
    due: {
      label: "Échéance",
      description: "En retard, aujourd'hui ou cette semaine.",
      placeholder: "Toutes les dates",
    },
    includeDone: {
      label: "Inclure les terminées",
      description: "Afficher aussi les activités terminées.",
    },
    from: {
      label: "Du",
      description:
        "Premier jour de la période pour les affaires gagnées et perdues.",
      placeholder: "Choisir une date",
    },
    to: {
      label: "Au",
      description:
        "Dernier jour de la période pour les affaires gagnées et perdues.",
      placeholder: "Choisir une date",
    },
  },
  response: {
    platform: "Clients du site",
    id: "ID",
    canWrite: "Modification autorisée",
    total: "Total",
    title: "Opportunité",
    customer: "Client",
    stageName: "Étape",
    status: "Statut",
    expectedRevenue: "Montant estimé de la commande",
    weightedRevenue: "Prévision (montant × chance de conclure)",
    currency: "Devise",
    probability: "Probabilité (%)",
    expectedCloseDate: "Clôture prévue",
    ownerName: "Commercial",
    nextActivityDate: "Prochaine activité",
    nextActivityOverdue: "En retard",
    estimateId: "Devis",
    revenueTotals: "Total des montants estimés",
    weightedTotals: "Prévision selon les chances de conclure",
    stageCounts: "Opportunités par étape",
    stageTotals: "Montants estimés par étape",
    stages: "Étapes",
    stage: "Étape",
    name: "Nom",
    sequence: "Ordre",
    isWonStage: "Étape gagnée",
    isFolded: "Repliée",
    openCount: "Opportunités en cours",
    opportunity: "Opportunité",
    activity: "Activité",
    activities: "Activités",
    kind: "Type",
    summary: "Résumé",
    note: "Note",
    dueDate: "Échéance",
    assignedName: "Attribuée à",
    doneAt: "Terminée le",
    opportunityTitle: "Opportunité",
    contactName: "Interlocuteur",
    companyName: "Entreprise cliente",
    email: "E-mail",
    phone: "Téléphone",
    source: "Origine",
    tags: "Étiquettes",
    description: "Notes",
    lostReason: "Motif de perte",
    wonAt: "Gagnée le",
    lostAt: "Perdue le",
    createdAt: "Créée le",
    estimateNumber: "N° de devis",
    estimateStatus: "Statut du devis",
    estimateTotal: "Montant du devis",
    partnerCreated: "Contact créé",
    count: "Nombre",
    wonCount: "Gagnées",
    lostCount: "Perdues",
    winRate: "Taux de transformation (%)",
    avgDaysToWin: "Délai moyen de signature (jours)",
    wonRevenue: "Revenu gagné",
    byStage: "Pipeline en cours par étape",
    byOwner: "Affaires par commercial",
    periodFrom: "Du",
    periodTo: "Au",
  },
  stageList: {
    title: "Étapes du pipeline",
    titleShort: "Étapes",
    description:
      "Les colonnes de votre pipeline, avec leur ordre et leur probabilité de gain.",
    success: {
      title: "Étapes chargées",
      description: "Vos étapes de pipeline sont à jour.",
    },
    widget: {
      empty: "Aucune étape pour l'instant.",
      add: "Ajouter une étape",
      reorder: "Modifier l'ordre",
      edit: "Modifier",
      archive: "Archiver",
      wonBadge: "Étape gagnée",
      foldedBadge: "Repliée",
      openCount: "{{count}} en cours",
      moveUp: "Monter",
      moveDown: "Descendre",
    },
  },
  stageCreate: {
    title: "Ajouter une étape",
    titleShort: "Ajouter une étape",
    description: "Ajoutez une colonne à votre pipeline.",
    success: {
      title: "Étape ajoutée",
      description: "L'étape apparaît maintenant dans votre pipeline.",
    },
  },
  stageUpdate: {
    title: "Modifier l'étape",
    titleShort: "Modifier l'étape",
    description: "Renommez une étape ou changez sa probabilité.",
    success: {
      title: "Étape enregistrée",
      description: "Vos modifications sont enregistrées.",
    },
  },
  stageReorder: {
    title: "Réorganiser les étapes",
    titleShort: "Réorganiser",
    description: "Définissez l'ordre des colonnes du pipeline.",
    success: {
      title: "Ordre enregistré",
      description: "Le pipeline affiche les étapes dans le nouvel ordre.",
    },
  },
  stageArchive: {
    title: "Archiver l'étape",
    titleShort: "Archiver",
    description:
      "Retirez une étape du pipeline. Possible uniquement si aucune opportunité en cours ne s'y trouve.",
    success: {
      title: "Étape archivée",
      description: "L'étape n'apparaît plus dans le pipeline.",
    },
    widget: {
      consequence:
        "La colonne disparaît du pipeline. Les opportunités gagnées et perdues gardent leur historique.",
    },
  },
  opportunityCreate: {
    title: "Nouvelle opportunité",
    titleShort: "Nouvelle",
    description: "Ajoutez une affaire à votre pipeline.",
    success: {
      title: "Opportunité créée",
      description: "Elle apparaît maintenant dans votre pipeline.",
    },
  },
  opportunityList: {
    title: "Pipeline",
    titleShort: "Pipeline",
    description:
      "Vos affaires en cours par étape, avec revenu prévu, revenu pondéré et prochaine activité.",
    success: {
      title: "Pipeline chargé",
      description: "Votre pipeline est à jour.",
    },
    widget: {
      presetMine: "Mon pipeline",
      presetWon: "Gagnées",
      presetLost: "Perdues",
      empty: "Aucune opportunité pour l'instant.",
      emptyHint: "Ajoutez votre première affaire pour lancer le pipeline.",
      noCompany: "Créez ou rejoignez une entreprise pour utiliser le CRM.",
      noActivity: "Aucune activité prévue",
      kanban: "Kanban",
      list: "Liste",
    },
  },
  opportunityGet: {
    title: "Opportunité",
    titleShort: "Opportunité",
    description:
      "Une affaire avec son étape, son client, son revenu, ses activités et son devis.",
    success: {
      title: "Opportunité chargée",
      description: "L'opportunité est à jour.",
    },
    widget: {
      nextQuote:
        "Envoyez un devis au client. Le contact et le titre sont déjà remplis.",
      nextSend: "Le client n’a pas encore reçu le devis.",
      nextAnswer: "Le client a le devis. A-t-il dit oui ?",
      select: "Ouvrir",
      edit: "Modifier",
      markWon: "Marquer gagnée",
      markLost: "Marquer perdue",
      reopen: "Rouvrir",
      createQuote: "Nouveau devis",
      openQuote: "Ouvrir le devis",
      scheduleActivity: "Planifier une activité",
      markDone: "Terminé",
      deal: "Affaire",
      customer: "Client",
      quote: "Devis",
      activities: "Activités",
      noActivities: "Rien de prévu. Planifiez la prochaine étape.",
      noValue: "Non renseigné",
      overdue: "En retard",
      moveFailed: "Impossible de changer l'étape.",
    },
  },
  opportunityUpdate: {
    title: "Modifier l'opportunité",
    titleShort: "Modifier",
    description: "Modifiez l'affaire, le client ou le revenu.",
    success: {
      title: "Opportunité enregistrée",
      description: "Vos modifications sont enregistrées.",
    },
  },
  opportunityMove: {
    title: "Changer d'étape",
    titleShort: "Déplacer",
    description:
      "Déplacez une opportunité vers une autre étape. La probabilité de l'étape s'applique, sauf si vous fixez la vôtre.",
    success: {
      title: "Étape modifiée",
      description: "L'opportunité est passée à la nouvelle étape.",
    },
  },
  opportunityWon: {
    title: "Marquer gagnée",
    titleShort: "Gagnée",
    description: "Clôturez l'affaire comme gagnée.",
    success: {
      title: "Affaire gagnée",
      description: "L'opportunité est marquée comme gagnée.",
    },
    widget: {
      consequence:
        "L'opportunité passe à l'étape gagnée avec une probabilité de 100 %.",
    },
  },
  opportunityLost: {
    title: "Marquer perdue",
    titleShort: "Perdue",
    description: "Clôturez l'affaire comme perdue et notez pourquoi.",
    success: {
      title: "Marquée perdue",
      description: "L'opportunité est clôturée comme perdue.",
    },
    widget: {
      consequence:
        "L'opportunité sort du pipeline en cours. Vous pourrez la rouvrir plus tard.",
    },
  },
  opportunityReopen: {
    title: "Rouvrir",
    titleShort: "Rouvrir",
    description:
      "Remettez une opportunité gagnée ou perdue dans le pipeline en cours.",
    success: {
      title: "Rouverte",
      description: "L'opportunité est de nouveau en cours.",
    },
    widget: {
      consequence:
        "L'opportunité redevient en cours dans son étape. Une opportunité gagnée revient à la dernière étape avant « gagnée ».",
    },
  },
  opportunityQuote: {
    title: "Nouveau devis",
    titleShort: "Devis",
    description:
      "Créez un brouillon de devis pour cette opportunité. Sans contact lié, un contact est créé à partir des données du client.",
    success: {
      title: "Devis créé",
      description: "Un brouillon de devis est lié à l'opportunité.",
    },
    widget: {
      consequence:
        "Crée un brouillon de devis pour le client. Ajoutez les lignes et envoyez-le depuis le devis.",
    },
  },
  activityCreate: {
    title: "Planifier une activité",
    titleShort: "Planifier",
    description: "Prévoyez la prochaine étape sur une opportunité.",
    success: {
      title: "Activité planifiée",
      description: "Elle apparaît sur l'opportunité et dans vos activités.",
    },
  },
  activityList: {
    title: "Activités",
    titleShort: "Activités",
    description:
      "Appels, e-mails, rendez-vous et tâches sur l'ensemble de votre pipeline.",
    success: {
      title: "Activités chargées",
      description: "Vos activités sont à jour.",
    },
    widget: {
      presetOverdue: "Mes retards",
      presetToday: "Aujourd'hui",
      presetWeek: "Cette semaine",
      empty: "Aucune activité ne correspond.",
      markDone: "Terminé",
    },
  },
  activityDone: {
    title: "Marquer l'activité terminée",
    titleShort: "Terminé",
    description: "Indiquez que l'activité a eu lieu.",
    success: {
      title: "Activité terminée",
      description: "Elle passe dans l'historique de l'opportunité.",
    },
  },
  activityUpdate: {
    title: "Modifier l'activité",
    titleShort: "Modifier",
    description:
      "Changez le type, le résumé, l'échéance ou la personne attribuée.",
    success: {
      title: "Activité enregistrée",
      description: "Vos modifications sont enregistrées.",
    },
  },
  pipelineReport: {
    figures: "Indicateurs du suivi commercial",
    period: "Période du rapport",
    allSalespeople: "Toute l’équipe commerciale",
    title: "Analyse du pipeline",
    titleShort: "Analyse",
    description:
      "Pipeline en cours par étape, affaires gagnées et perdues sur une période, taux de transformation et délai de signature, par commercial.",
    success: {
      title: "Analyse chargée",
      description: "Les chiffres sont calculés à partir de vos opportunités.",
    },
    widget: {
      platformTitle: "Clients du site",
      platformHint:
        "Compté à partir des vrais paiements : chaque compte qui a commencé un paiement, payé pour la première fois ou abandonné sur la période.",
      platformStarted: "Paiements commencés",
      platformNewCustomers: "Nouveaux clients payants",
      platformOpen: "Paiement en attente",
      platformAbandoned: "Paiements abandonnés",
      platformRevenue: "Ventes du site",
      openPipeline: "Pipeline en cours",
      closed: "Clôturées sur la période",
      noOwner: "Non attribuée",
      empty: "Aucune opportunité pour l'instant.",
      days: "{{days}} jours",
    },
  },
  widget: {
    sectionMore: "Plus de détails",
    back: "Retour",
    cancel: "Annuler",
    save: "Enregistrer",
    create: "Créer",
    confirm: "Confirmer",
    openOpportunity: "Ouvrir l'opportunité",
    openPipeline: "Ouvrir le pipeline",
    noValue: "Non renseigné",
  },
};
