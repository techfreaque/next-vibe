import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  attachments: {
    label: "Pièces jointes",
    description:
      "Dans les outils, indiquez les chemins ou les références des fichiers enregistrés (@path).",
  },
  replyProtection: {
    allowSecondReply: "Autoriser une deuxième réponse",
    secondReplyReason: "Motif de la deuxième réponse",
  },
  tags: {
    supportTickets: "Tickets de support",
    bugReports: "Signalements de bugs",
    featureRequests: "Suggestions de fonctionnalités",
    supportQueue: "File du support",
  },

  enums: {
    assignee: {
      me: "Assignés à moi",
      unassigned: "Non assignés",
    },
    category: {
      bug: "Bug",
      featureRequest: "Suggestion de fonctionnalité",
      question: "Question",
      billing: "Facturation",
      other: "Autre",
    },
    author: {
      user: "Client",
      support: "Support",
      note: "Note interne",
    },
    replyKind: {
      reply: "Réponse au client",
      note: "Note interne",
      userEmail: "E-mail du client",
    },
  },

  /** Contact status values, labelled in this scope too. */
  status: {
    new: "Ouvert",
    inProgress: "En cours",
    waitingForUser: "En attente du client",
    resolved: "Résolu",
    closed: "Clôturé",
  },
  /** Contact priority values, labelled in this scope too. */
  priority: {
    low: "Basse",
    medium: "Moyenne",
    high: "Haute",
    urgent: "Urgente",
  },
  /** Contact form subjects, labelled in this scope too. */
  subject: {
    helpSupport: "Aide et support",
    generalInquiry: "Question générale",
    technicalSupport: "Support technique",
    accountQuestion: "Question sur le compte",
    billingQuestion: "Question de facturation",
    salesInquiry: "Demande commerciale",
    featureRequest: "Suggestion de fonctionnalité",
    bugReport: "Signaler un bug",
    feedback: "Avis",
    complaint: "Réclamation",
    partnership: "Partenariat",
    investment: "Investissement",
    other: "Autre",
  },

  fields: {
    assignee: "Assigné à",
    supportAgents: "Équipe support",
    accessToken: {
      label: "Jeton d'accès",
      description:
        "Issu du lien vers le ticket dans un e-mail du support. Ouvre ce seul ticket sans connexion.",
    },
    id: "ID",
    ticketId: {
      label: "Ticket",
      description: "Numéro de ticket comme T-42, ou l'ID du ticket.",
      placeholder: "T-42",
    },
    ticketRef: "Ticket",
    ticketUrl: "Lien du ticket",
    title: "Titre",
    category: "Catégorie",
    status: "Statut",
    priority: "Priorité",
    subject: "Objet du formulaire de contact",
    messageCount: "Messages",
    lastMessagePreview: "Dernier message",
    lastMessageAuthor: "Dernier message de",
    lastActivityAt: "Dernière activité",
    createdAt: "Ouvert le",
    authorType: "De",
    authorName: "Nom",
    body: "Message",
    emailDelivered: "E-mail remis",
    emailWaiting: "E-mail en attente d'envoi",
    sourceMailbox: "Boîte mail",
    requesterName: "Client",
    requesterEmail: "E-mail",
    isGuest: "Invité",
    waitingOnSupport: "Réponse attendue",
    userId: "ID utilisateur",
    leadId: "ID du lead",
    locale: "Langue",
    page: "Envoyé depuis la page",
  },

  list: {
    title: "Mes tickets de support",
    titleShort: "Tickets de support",
    description:
      "Vos signalements de bugs, suggestions et questions au support, avec leur statut et la dernière réponse. Les réponses sont ici, inutile de fouiller votre boîte mail.",
    openCount: "Tickets ouverts",
    status: {
      label: "Statut",
      description: "Afficher uniquement les tickets avec ces statuts.",
      placeholder: "Tous les statuts",
    },
    success: {
      title: "Tickets chargés",
      description: "Vos tickets de support sont à jour.",
    },
  },

  detail: {
    title: "Ticket de support",
    titleShort: "Ticket",
    description:
      "Un de vos tickets avec tout l'échange : vos messages et chaque réponse du support.",
    success: {
      title: "Ticket chargé",
      description: "Tout l'échange est affiché.",
    },
  },

  reply: {
    title: "Répondre à un ticket de support",
    titleShort: "Répondre",
    description:
      "Ajoutez un message à l'un de vos tickets. Un ticket résolu ou clôturé est rouvert et le support reçoit votre message. Une IA ne l'envoie que si la personne le demande ou l'accepte, jamais à propos d'elle ni de ses contenus et sans rien inventer. La personne lit d'abord tout le texte et le confirme.",
    message: {
      label: "Message",
      description: "Ce que vous voulez dire au support.",
      placeholder: "Écrivez votre réponse…",
    },
    response: {
      success:
        "Votre message est ajouté au ticket {{ticketRef}}. Le support l'a bien reçu.",
    },
    success: {
      title: "Message envoyé",
      description: "Le support a bien reçu votre message.",
    },
  },

  resolve: {
    title: "Marquer un ticket de support comme résolu",
    titleShort: "Marquer comme résolu",
    description:
      "Confirmez qu'un de vos tickets de support est réglé. Il passe en résolu ; un nouveau message le rouvre. Une IA ne le fait que si la personne dit que c'est réglé ou le demande.",
    response: {
      success:
        "Le ticket {{ticketRef}} est résolu. Écrivez-y à tout moment pour le rouvrir.",
    },
    success: {
      title: "Ticket résolu",
      description:
        "Ravis que ça fonctionne. Le ticket est clôturé comme résolu.",
    },
  },

  autoResolve: {
    title: "Résoudre d'office les tickets sans réponse",
    titleShort: "Résolution auto des tickets",
    description:
      "Résout les tickets sans réponse une fois toutes les tâches associées terminées.",
    dryRun: {
      label: "Simulation",
      description:
        "Compter seulement les tickets concernés, sans rien modifier.",
    },
    resolved: "Résolus",
    due: "Concernés",
    success: {
      title: "Passage terminé",
      description: "Les tickets d’assistance admissibles ont été traités.",
    },
    taskName: "Tickets de support : résolution automatique",
    taskDescription:
      "Résout les tickets sans réponse une fois toutes les tâches associées terminées.",
  },

  feedback: {
    impactLabel: "Impact du signalement",
    tasksLabel: "Tâches Projet associées",
    stateLabel: "Récompense du signalement",
    grantedLabel: "Crédits attribués",
    summaryLabel: "Changement mis en ligne",
    summaryHelp:
      "Décrivez la mise en ligne dans la langue de la personne qui a ouvert le ticket. Elle verra ce texte. La récompense n’est versée qu’une fois ce texte rempli.",
    tasksHelp:
      "Remplacez les liens par ces identifiants de tâches. Envoyez une liste vide pour tout dissocier.",
    topUpLabel: "Complément de crédits promis",
    topUpHelp:
      "Honorez la promesse de verser la différence par rapport à l’ancienne récompense.",
    legacyGrantLabel: "Récompense précédente pour un retour",
    legacyGrantHelp:
      "Associez une récompense vérifiée qui avait été enregistrée sans référence au ticket.",
    invalidTasks: "Au moins une tâche Projet est introuvable.",
    invalidLegacyGrant:
      "Cette transaction ne correspond pas à une récompense valable pour la personne qui a ouvert le ticket.",
    impact: {
      criticalBug: "Bug critique (1 500)",
      bug: "Bug corrigé (800)",
      feature: "Fonctionnalité publiée (400)",
      smallFix: "Petite retouche d’interface ou de texte (200)",
      none: "Question, doublon ou problème connu (0)",
    },
    state: {
      unclassified: "Impact à renseigner",
      noReward: "Aucune récompense prévue",
      needsAccount: "Compte de la personne requis",
      needsTasks: "Aucune tâche associée",
      needsSummary: "Changement mis en ligne à décrire",
      waiting: "En attente de mise en ligne",
      legacyPaid: "Versée selon l’ancien barème",
      granted: "Crédits attribués",
    },
    shipped: "Le changement lié à votre ticket « {{title}} » est en ligne.",
    credited: "+{{amount}} crédits pour votre retour. Merci !",
    save: "Enregistrer les détails du signalement",
    linkTask: "Associer une tâche",
    unlinkTask: "Dissocier « {{title}} »",
    unavailableTask: "Tâche indisponible",
    empty: "Aucun",
  },

  notes: {
    feedbackNoAccount:
      "Aucun compte ne permettait de créditer la récompense pour ce ticket.",
  },
  mailSync: {
    customer: "Adresse e-mail du client",
    reviewedMatches:
      "Correspondances vérifiées (un ticket et un Message-ID par ligne)",
    title: "Classer dans les tickets les réponses des boîtes mail",
    titleShort: "Synchro e-mails des tickets",
    description:
      "Crée des tickets à partir des messages reçus à l’adresse d’assistance et ajoute les réponses des boîtes de l’équipe. Recherche d’abord le fil de discussion, puis un ticket ouvert du même expéditeur. La lecture ne change pas le statut des messages.",
    dryRun: {
      label: "Simulation",
      description: "Indique seulement ce qui serait classé. Ne change rien.",
    },
    days: {
      label: "Jours à relire",
      description:
        "Nombre de jours relus dans les deux dossiers. 2 pour le passage normal, davantage pour rattraper les anciens tickets.",
    },
    mailboxes: "Boîtes mail",
    listed: "E-mails trouvés",
    repliesFiled: "Réponses classées",
    answersFiled: "Retours clients classés",
    alreadyOnTicket: "Déjà dans le ticket",
    unsubscribed: "Désabonnés par réponse",
    ticketRefs: "Tickets",
    failedMailboxes: "Boîtes injoignables",
    success: {
      title: "Boîtes synchronisées",
      description: "Chaque réponse au client figure dans son ticket.",
    },
    taskName: "Tickets support : synchroniser les réponses des boîtes mail",
    taskDescription:
      "Toutes les 5 minutes : range dans leurs tickets les réponses envoyées depuis les boîtes du support et les retours des clients.",
    errors: {
      notConfigured:
        "Aucune boîte de support n'est configurée sur cette instance.",
      mailbox:
        "Impossible de lire les boîtes du support. Consultez le journal des erreurs.",
    },
  },
  mailIntake: {
    title: "Classer dans les tickets les réponses par e-mail",
    titleShort: "E-mails des tickets",
    description:
      "Lit les e-mails non lus de la boîte du support qui portent une référence de ticket comme [#T-42]. Si l'expéditeur est le client du ticket, le nouveau texte rejoint le ticket comme son message, le ticket est rouvert et l'e-mail passe en lu. Les autres e-mails restent non lus. Tourne toutes les 5 minutes.",
    dryRun: {
      label: "Simulation",
      description: "Indique seulement ce qui serait classé. Ne change rien.",
    },
    limit: {
      label: "E-mails par passage",
      description:
        "Nombre d'e-mails de tickets non lus, les plus récents d'abord, lus à chaque passage.",
    },
    scanned: "E-mails lus",
    filed: "Classés dans les tickets",
    skipped: "Laissés non lus",
    ticketRefs: "Tickets",
    success: {
      title: "Boîte vérifiée",
      description: "Les réponses des clients sont dans leurs tickets.",
    },
    taskName: "Tickets support : classer les réponses par e-mail",
    taskDescription:
      "Toutes les 5 minutes : range dans leurs tickets les réponses des clients reçues dans la boîte du support.",
    errors: {
      notConfigured:
        "Aucune boîte de support n'est configurée sur cette instance.",
      mailbox:
        "Impossible de lire la boîte du support. Consultez le journal des erreurs.",
    },
  },
  admin: {
    workflow: {
      byPerson: "Attente par personne",
      byTicket: "Voir chaque demande séparément",
      waitingPeople: "Personnes en attente de réponse : {{count}}",
      replyHistory: "Délais de réponse passés",
      allFigures: "Afficher tous les chiffres",
      more: "Plus",
      moreViews: "Plus de vues",
      waitingNow: "Demandes en attente de réponse : {{count}}",
      longestCurrentWait: "Attente la plus longue : {{duration}}",
      answerOldest: "Répondre à la demande la plus ancienne",
      sendAndSolve: "Envoyer la réponse et marquer comme résolue",
      longestReplyTimes: "Attentes les plus longues avant une première réponse",
      replyTimes: "Délai de première réponse",
      averageReplyTime: "Délai moyen avant la première réponse",
      replyTimeScope:
        "Toutes les demandes d’assistance ouvertes sur cette période. Premières réponses comptées : {{count}}.",
      otherMessages: "Note interne ou e-mail reçu",
      previousMessages: "Messages précédents",
      requestDetails: "Détails de la demande",
      sendAndWait: "Répondre et attendre",
      nowWaiting: "Tu attends maintenant la réponse du client.",
      currentStatus: "État actuel : {{status}}",
      shortMessage: "Écris au moins deux caractères.",
      reasonRequired: "Indique pourquoi tu dois répondre de nouveau.",
      openRequest: "Ouvrir la demande",
      updateSaved: "Modification enregistrée.",
    },
    list: {
      waitingSince: "Temps d’attente",
      title: "File du support",
      titleShort: "File du support",
      description:
        "Tous les tickets issus du formulaire de contact et de l'outil de contact de l'IA. Filtrez par statut, catégorie et priorité ; ouvrez un ticket pour répondre.",
      openTickets: "Demandes ouvertes",
      completedTickets: "Résolues ou fermées",
      countsByStatus: "Tickets par statut",
      summary:
        "{{open}} ouverts · {{waiting}} en attente du client · {{done}} traités",
      empty: "Aucun ticket ne correspond à ces filtres.",
      search: {
        label: "Recherche",
        description: "Nom, e-mail, texte du message ou numéro de ticket.",
        placeholder: "T-42, nom ou texte…",
      },
      category: {
        label: "Catégorie",
        description: "Afficher uniquement ces catégories.",
        placeholder: "Toutes les catégories",
      },
      priority: {
        label: "Priorité",
        description: "Afficher uniquement ces priorités.",
        placeholder: "Toutes les priorités",
      },
      assignee: {
        label: "Responsable",
        description:
          "Affiche les tickets qui vous sont assignés ou à personne.",
        placeholder: "Tout le monde",
      },
      presets: {
        mine: "Mes tickets",
        unassigned: "Sans responsable",
        needsReply: "Réponse attendue",
        waiting: "En attente du client",
        bugs: "Bugs",
        features: "Suggestions",
      },
      success: {
        title: "File chargée",
        description: "La file du support est à jour.",
      },
    },
    detail: {
      title: "Ticket de support (vue support)",
      titleShort: "Ticket",
      description:
        "Un ticket tel que le support le voit : coordonnées du client, tout l'échange et les notes internes.",
      success: {
        title: "Ticket chargé",
        description: "L'échange et les notes sont affichés.",
      },
    },
    update: {
      assignee: {
        description:
          "Admin du support responsable du ticket. Vide retire l'assignation. La première réponse à un ticket sans responsable l'assigne à la personne qui répond.",
      },
      title: "Modifier un ticket de support",
      titleShort: "Modifier le ticket",
      description:
        "Changer le statut, la priorité ou la catégorie d'un ticket.",
      status: {
        description: "Nouveau statut. Le client le voit sur son ticket.",
      },
      priority: {
        description: "Le degré d'urgence pour le support.",
      },
      category: {
        description: "Bug, suggestion, question, facturation ou autre.",
      },
      success: {
        title: "Ticket mis à jour",
        description: "La modification est enregistrée.",
      },
    },
    reply: {
      title: "Répondre à un ticket de support (support)",
      titleShort: "Répondre",
      description:
        "Répondre au ticket d'un client : la réponse est enregistrée sur le ticket et envoyée par e-mail avec un lien vers celui-ci. Type 'note interne' pour une note réservée au support, 'e-mail du client' pour classer un e-mail envoyé par le client. Le courriel part de la boîte du support, la réponse du client revient donc au support. Le support répond aux tickets avec cet outil.",
      body: {
        label: "Message",
        description: "Réponse, note ou texte de l'e-mail du client.",
        placeholder: "Écrivez la réponse…",
      },
      kind: {
        label: "Type",
        description:
          "Une réponse part par e-mail au client. Une note interne reste au support. 'E-mail du client' classe un e-mail qu'il a envoyé.",
      },
      status: {
        label: "Statut ensuite",
        description:
          "Laissez vide : une réponse passe le ticket 'en attente du client', un e-mail client classé le rouvre, une note ne change pas le statut.",
      },
      response: {
        mailed:
          "Réponse enregistrée sur {{ticketRef}} et envoyée au client par e-mail.",
        noAddress:
          "Ta réponse à {{ticketRef}} a été enregistrée. Aucun e-mail n’a été envoyé.",
        mailWaiting:
          "Réponse enregistrée sur {{ticketRef}}, e-mail pas encore envoyé. La boîte a atteint sa limite horaire. L'e-mail partira tout seul dès qu'il y aura de la place.",
        mailFailed:
          "Réponse enregistrée sur {{ticketRef}}, mais l'e-mail au client a échoué. Consultez le journal des erreurs et renvoyez-le.",
        note: "Note interne enregistrée sur {{ticketRef}}.",
        userEmail: "E-mail du client classé sur {{ticketRef}}.",
      },
      success: {
        title: "Enregistré sur le ticket",
        description: "Le message figure sur le ticket.",
      },
    },
  },

  staffNotifications: {
    title: "Notifications à l’équipe d’assistance",
    queued: "En file d’attente",
    claimed: "En cours de transmission",
    accepted: "Acceptée par le relais de messagerie",
    deferred: "Nouvelle tentative prévue",
    unknown: "Acceptation SMTP inconnue · en attente de vérification",
    failed: "Refusée par SMTP",
    skipped: "Notification ignorée",
    legacy: "Aucune trace de notification antérieure",
    downstreamFailure: "Échec de la remise en aval",
    downstreamDelay: "Remise en aval retardée",
  },
  widget: {
    customerAccount: "Compte client",
    noPlan: "Aucun abonnement actif",
    noEarlierTickets: "Aucun ticket précédent",
    exportConversation: "Télécharger la conversation avec le client",
    attachedChat: "Conversation jointe (partagée par l’utilisateur)",
    attachedChatFiles: "Pièces jointes",
    customerSupportActivity: "Demandes d’assistance",
    unassigned: "Personne",
    assigneeMe: "{{name}} (moi)",
    loading: "Chargement du ticket…",
    you: "Vous",
    supportBy: "Support · {{name}}",
    noteBy: "Note interne · {{name}}",
    waitingForYou: "En attente de votre réponse",
    waitingHint:
      "Le support a répondu. Si le problème n'est pas encore réglé, répondez ci-dessous et le ticket sera rouvert.",
    markSolved: "C'est réglé",
    autoResolveHint:
      "Si toutes les tâches associées sont terminées, le ticket peut être résolu après {{days}} jours sans réponse.",
    backToList: "Tous les tickets",
    openedOn: "Ouvert le {{date}}",
    send: "Envoyer",
    sending: "Envoi…",
    save: "Enregistrer",
    saving: "Enregistrement…",
    replyHint: "Le support voit votre réponse immédiatement.",
    reopenHint: "Ce ticket est clôturé. Répondre le rouvre.",
    filters: {
      all: "Tous",
      open: "Ouverts",
      waiting: "Votre réponse attendue",
      done: "Traités",
    },
    newTicket: "Nouveau ticket",
    emptyTitle: "Aucun ticket pour l'instant",
    emptyHint:
      "Vos signalements de bugs, suggestions et questions au support apparaissent ici, avec chaque réponse.",
    openTicket: "Ouvrir le ticket {{ticketRef}}",
    guest: "Invité",
    noEmail: "Aucun e-mail fourni",
    noPriority: "Sans priorité",
    account: "Compte",
    requester: "Client",
    triage: "Tri",
    mailDelivered: "Envoyé au client par e-mail",
    mailWaiting: "Pas encore envoyé, partira tout seul",
    mailFailed: "Échec de l'e-mail au client",
    sentByMail: "Envoyé par e-mail depuis {{mailbox}}",
    receivedByMail: "Reçu par e-mail sur {{mailbox}}",
    composer: {
      reply: {
        placeholder: "Répondre au client…",
        send: "Envoyer la réponse",
        hint: "Part à {{email}} et sur le ticket.",
        noEmail:
          "Il manque une adresse e-mail. Ta réponse sera enregistrée ici.",
      },
      note: {
        placeholder: "Note pour l'équipe support…",
        send: "Enregistrer la note",
      },
      userEmail: {
        placeholder: "Collez l'e-mail du client…",
        send: "Classer l'e-mail du client",
      },
    },
  },

  email: {
    reply: {
      subject: "{{tag}} Re: {{title}}",
      title: "Réponse à votre demande de support ({{ticketRef}})",
      notice: "L’assistance a répondu à votre demande.",
      previewText: "Nouvelle réponse : {{title}}",
      cta: "Voir la réponse du support",
      credited:
        "Récompense pour votre retour sur {{ticketRef}} : +{{amount}} crédits, ajoutés à votre compte le {{date}}.",
      answerHint:
        "Une question ? Répondez à cet e-mail ou sur la page du ticket. Le numéro {{ticketRef}} reste dans l'objet : votre réponse arrive ainsi dans le bon ticket.",
    },
    userMessage: {
      subject: "{{tag}} Nouveau message de {{name}} : {{title}}",
      title: "Nouveau message sur le ticket {{ticketRef}}",
      previewText: "{{name}} a écrit sur son ticket",
      intro:
        "{{name}} a ajouté un message au ticket {{ticketRef}} ({{title}}) :",
      cta: "Ouvrir le ticket",
    },
  },

  emailTemplates: {
    category: "Tickets de support",
    reply: {
      name: "Réponse à un ticket de support",
      description:
        "La réponse du support à un client, avec le lien du ticket et son numéro dans l'objet.",
    },
    userMessage: {
      name: "Ticket de support : nouveau message client",
      description:
        "Prévient le support qu'un client a ajouté un message à son ticket.",
    },
  },

  errors: {
    assigneeNotSupport:
      "Seul un admin du support peut être responsable d'un ticket.",
    ticketNotFound: "Aucun ticket {{ticketId}} pour ce compte.",
    noSuchTicket:
      "Le ticket {{ticketId}} n'existe pas. Le plus récent est {{newest}}.",
    attachmentNotForTools:
      "Les outils ne peuvent pas ouvrir les fichiers d'un ticket. Ouvrez le ticket {{ticketId}} dans le navigateur pour les télécharger.",
    attachmentNotFound: "Le ticket {{ticketId}} ne contient pas ce fichier.",
    ticketNotFoundStaff:
      "Le ticket {{ticketId}} n'appartient pas à ce compte. L'équipe ouvre n'importe quel ticket avec support-ticket-admin.",
    database: "Impossible de lire ou d'enregistrer le ticket : {{error}}",
    messageNotSaved: "Le message n'a pas été enregistré. Réessayez.",
    nothingToUpdate:
      "Indiquez un statut, une priorité ou une catégorie à modifier.",
    validation: {
      title: "Vérifiez votre saisie",
      description: "Certains champs sont manquants ou invalides.",
    },
    network: {
      title: "Problème de connexion",
      description: "La requête n'a pas atteint le serveur. Réessayez.",
    },
    unauthorized: {
      title: "Connexion requise",
      description: "Connectez-vous pour voir vos tickets de support.",
    },
    forbidden: {
      title: "Accès refusé",
      description: "Votre compte ne peut pas ouvrir ceci.",
    },
    notFound: {
      title: "Ticket introuvable",
      description: "Ce ticket n'existe pas ou appartient à quelqu'un d'autre.",
    },
    serverError: {
      title: "Erreur serveur",
      description:
        "Un problème est survenu chez nous. Réessayez dans une minute.",
    },
    unknown: {
      title: "Erreur inattendue",
      description: "Quelque chose s'est mal passé. Réessayez.",
    },
    unsavedChanges: {
      title: "Modifications non enregistrées",
      description: "Envoyez ou supprimez d'abord votre message.",
    },
    conflict: {
      title: "Ticket modifié",
      description:
        "Quelqu'un a mis à jour ce ticket. Rechargez la page et réessayez.",
    },
  },
};
