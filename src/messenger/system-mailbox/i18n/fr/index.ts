import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  attachments: {
    label: "Pièces jointes",
    hint: "Sélectionnez ou déposez jusqu’à {{count}} documents ou images, pour un total de {{size}}.",
    description:
      "Dans les outils, indiquez les chemins ou les références des fichiers enregistrés (@path).",
    invalid:
      "Choisissez un document ou une image dans un format pris en charge.",
    tooLarge: "La taille totale des pièces jointes est limitée à {{size}}.",
    unreadable: "Impossible de lire la pièce jointe.",
    tooMany: "Choisissez {{count}} fichiers au maximum.",
    remove: "Retirer les pièces jointes",
  },
  dailyMail: {
    previous: "Comparaison avec la période précédente",
    action:
      "Examinez les nouvelles erreurs et les alertes financières avant de prendre une décision sur ces chiffres.",
    subject: "État quotidien",
    window: "État de la plateforme sur les {{hours}} dernières heures",
    generated: "Généré le",
    skipped: "Sections ignorées",
    failed: "échec",
    missing: "Table {{table}} manquante",
    finance: "Finances",
    signups: "Inscriptions",
    subscriptions: "Abonnements",
    credits: "Crédits",
    funnel: "Parcours de conversion",
    incidents: "Incidents de tâches",
    tasks: "Exécutions cron",
    errors: "Erreurs de production",
    newUsers: "Nouveaux comptes",
    totalUsers: "Comptes au total",
    automated:
      "Inscriptions automatiques : {{count}} (incluses dans les nouveaux comptes)",
    wave: "Une vague d’inscriptions partage désormais les crédits gratuits : {{count}} comptes, {{wave}}. Annuler : {{command}}",
    activeSubs: "Abonnements actifs",
    newSubs: "Nouveaux",
    canceled: "Résiliés",
    spent:
      "Crédits dépensés : {{credits}} ({{events}} événements d’utilisation)",
    purchased: "Crédits achetés",
    visits: "Visites",
    chats: "Conversations",
    signup: "Inscriptions",
    paid: "Paiements",
    retained: "Fidélisés",
    opened: "Ouverts pendant la période",
    open: "Actuellement ouverts",
    runs: "Exécutions",
    failedRuns: "Échecs ou expirations",
    distinct: "Erreurs distinctes : {{count}} ({{total}} occurrences)",
    occurrences: "{{count}} occurrences",
  },
  category: "Boîte mail de la plateforme",
  tag: "Boîte mail de la plateforme",

  task: {
    description:
      "Rédige le rapport interne quotidien et l'envoie depuis la boîte mail de la plateforme",
  },

  send: {
    title: "Envoyer un e-mail plateforme",
    titleShort: "Envoyer un e-mail",
    description:
      "Envoie un e-mail transactionnel depuis la boîte mail de la plateforme et le classe dans Envoyés",
    container: {
      title: "Envoyer un e-mail plateforme",
      description:
        "Un destinataire, un message. Classé dans Envoyés après livraison.",
    },
    fields: {
      to: {
        label: "Destinataire",
        description: "Une seule adresse e-mail",
        placeholder: "nom@example.com",
      },
      subject: {
        label: "Objet",
        description: "Ligne d'objet",
        placeholder: "De quoi s'agit-il ?",
      },
      body: {
        label: "Message",
        description: "Corps en texte brut",
        placeholder: "Rédigez le message...",
      },
      html: {
        label: "Corps HTML",
        description: "Version HTML simple, facultative",
        placeholder: "<p>HTML facultatif</p>",
      },
    },
    response: {
      messageId: "ID du message",
      from: "De",
      to: "À",
      storedInSent: "Classé dans Envoyés",
      sentFolder: "Dossier Envoyés",
      sentLastHour: "Envoyés dans la dernière heure",
      rateLimitPerHour: "Limite horaire",
      waiting: "En attente d'envoi",
    },
    widget: {
      submit: "Envoyer l'e-mail",
      submitting: "Envoi...",
      sent: "E-mail envoyé",
      filed: "Classé dans Envoyés",
      waiting:
        "Pas encore envoyé : limite horaire atteinte. L'e-mail partira tout seul.",
      notFiled: "Livré, mais pas classé dans Envoyés",
      yes: "Oui",
      no: "Non",
    },
    success: {
      title: "E-mail envoyé",
      description: "Le message a été remis au serveur de messagerie",
    },
  },

  inbox: {
    folders: {
      inbox: "Boîte de réception",
      sent: "Envoyés",
    },
    title: "Boîte de réception plateforme",
    titleShort: "Boîte de la plateforme",
    description:
      "Liste les messages récents de la boîte de réception de la plateforme",
    container: {
      title: "Boîte de réception plateforme",
      description:
        "Les plus récents d'abord. La lecture ne marque jamais un message comme lu.",
    },
    fields: {
      limit: {
        label: "Limite",
        description: "Nombre de messages à renvoyer (1-200)",
        placeholder: "20",
      },
      beforeUid: {
        label: "Avant cet UID",
        description:
          "Affiche les messages antérieurs à cet UID. Laissez vide pour voir les plus récents.",
      },
      unreadOnly: {
        label: "Non lus uniquement",
        description: "Ne renvoyer que les messages non lus",
      },
      folder: {
        label: "Dossier",
        description: "Dossier de messagerie à lister (Réception ou Envoyés)",
      },
    },
    response: {
      nextBeforeUid: "UID limite pour la page suivante",
      address: "Boîte mail",
      messages: {
        forwardedFrom: "Transféré de {{sender}}",
        forwardedFromLabel: "Expéditeur d’origine",
        title: "Messages",
        uid: "UID",
        from: "De",
        subject: "Objet",
        date: "Date",
        snippet: "Extrait",
        unread: "Non lu",
      },
    },
    widget: {
      clearFilters: "Effacer les filtres",
      search: "Rechercher dans les e-mails",
      previousPage: "Messages plus récents",
      nextPage: "Messages plus anciens",
      submit: "Actualiser la boîte",
      submitting: "Chargement...",
      empty: "Aucun message",
      emptyDescription: "Aucun message ne correspond à ces filtres.",
      unread: "Non lu",
      noSubject: "(sans objet)",
      open: "Ouvrir",
    },
    success: {
      title: "Boîte de réception chargée",
      description: "Messages récupérés depuis la boîte mail de la plateforme",
    },
  },

  message: {
    attachmentExport: {
      title: "Enregistrer une pièce jointe",
      description:
        "Exécutez mail-read-attachment en ligne de commande avec l’UID du message, la valeur UIDVALIDITY de la boîte de réception et l’identifiant de la partie affichés par mail-read.",
      done: "Pièce jointe enregistrée",
    },
    title: "Lire un e-mail plateforme",
    titleShort: "Lire l'e-mail",
    description:
      "Récupère un message de la boîte de réception de la plateforme par son UID",
    container: {
      title: "Lire un e-mail plateforme",
      description: "Corps complet d'un message. Ne le marque pas comme lu.",
    },
    fields: {
      uid: {
        label: "UID",
        description: "UID du message tiré de la liste de réception",
        placeholder: "42",
      },
    },
    response: {
      uid: "UID",
      from: "De",
      to: "À",
      subject: "Objet",
      date: "Date",
      messageId: "ID du message",
      unread: "Non lu",
      bodyText: "Corps",
      attachments: {
        title: "Pièces jointes",
        partId: "ID de partie",
        filename: "Nom du fichier",
        mimeType: "Type MIME",
        size: "Taille",
      },
    },
    widget: {
      submit: "Lire le message",
      submitting: "Chargement...",
      unread: "Non lu",
      noSubject: "(sans objet)",
      unnamedAttachment: "(pièce jointe sans nom)",
    },
    success: {
      title: "Message chargé",
      description: "Message récupéré depuis la boîte mail de la plateforme",
    },
  },

  report: {
    title: "Rapport d'état quotidien",
    titleShort: "Rapport quotidien",
    description:
      "Rédige le rapport plateforme des dernières 24 h et l'envoie depuis la boîte mail de la plateforme",
    container: {
      title: "Rapport d'état quotidien",
      description:
        "Inscriptions, abonnements, crédits dépensés, funnel, incidents de tâches et erreurs. Texte brut.",
    },
    fields: {
      to: {
        label: "Destinataire",
        description:
          "Laisser vide pour utiliser l'adresse de rapport configurée",
        placeholder: "nom@example.com",
      },
      dryRun: {
        label: "Aperçu uniquement",
        description: "Rédiger le rapport sans l'envoyer",
      },
    },
    response: {
      subject: "Objet",
      body: "Rapport",
      recipient: "Destinataire",
      sent: "Envoyé",
      sections: "Sections incluses",
      skippedSections: "Sections ignorées",
    },
    widget: {
      submit: "Envoyer le rapport",
      submitting: "Rédaction...",
      sent: "Rapport envoyé",
      preview: "Aperçu",
    },
    success: {
      title: "Rapport prêt",
      description: "Le rapport d'état quotidien a été rédigé",
    },
  },

  replyProtection: {
    allowSecondReply: "Autoriser une deuxième réponse",
    secondReplyReason: "Motif de la deuxième réponse",
    answered: "Répondu",
    inReplyTo: "Identifiant du message In-Reply-To",
    references: "References",
    referencesDescription:
      "Saisissez les identifiants des messages séparés par des espaces, du plus ancien au plus récent. Si In-Reply-To est vide, le dernier identifiant indique le message auquel vous répondez.",
  },
  ops: {
    readEInvoice: "Lire comme facture électronique",
    replyDraft: {
      title: "Enregistrer un brouillon de réponse",
      description:
        "Enregistre une réponse dans les brouillons de la messagerie pour relecture.",
      folder: "Dossier Brouillons",
      done: "Brouillon enregistré",
      submit: "Enregistrer le brouillon",
      submitting: "Enregistrement du brouillon…",
    },
    unreadCount: "Non lus",
    matchingCount: "Messages correspondants",
    uidValidity: {
      label: "Validité des UID de la boîte",
      description: "Reprenez la valeur affichée dans la liste des messages.",
    },
    body: {
      label: "Message Markdown",
      description:
        "Utilisez des titres, des listes et des tableaux. Le courriel contient aussi une version texte.",
    },
    tagLinks: {
      label: "Ajouter des UTM aux liens de prospection",
      description:
        "Ajoute des paramètres UTM aux liens unbottled.ai. Laissez cette option désactivée pour les articles et les liens entrants.",
    },
    utmCampaign: "Campagne UTM (facultatif)",
    utmContent: "Contenu UTM (facultatif)",
    markSeen: {
      title: "Marquer des courriels comme lus",
      description:
        "Marquez les messages choisis comme lus à partir de leur UID IMAP.",
      uids: "UID des messages",
      uidDescription: "Copiez chaque UID depuis la liste des messages.",
      marked: "Marqués comme lus",
      missing: "UID absents de la boîte de réception",
      none: "Aucun",
      submit: "Marquer comme lu",
      submitting: "Mise à jour…",
      done: "Statut de lecture mis à jour",
      doneDescription:
        "Vérifiez les UID marqués comme lus et ceux qui manquent.",
    },
    suppression: {
      title: "Importer des règles d’exclusion",
      description:
        "Ajoutez des adresses et des domaines à la liste d’exclusion commune.",
      digests: "Empreintes des règles",
      digestDescription:
        "Saisissez les empreintes SHA-256 en minuscules des règles normalisées.",
      accepted: "Règles acceptées",
      added: "Nouvelles règles",
      submit: "Importer les règles",
      importing: "Importation…",
      done: "Règles d’exclusion importées",
      doneDescription:
        "Les règles s’appliquent aux réponses et aux envois en Markdown.",
    },
    ticketRef: {
      label: "Enregistré dans le ticket",
      description:
        "Ticket où ce courriel est enregistré comme réponse du support. Vide si l’objet ne cite aucun ticket.",
    },
    reply: {
      title: "Répondre à un courriel",
      description:
        "Envoyez une réponse Markdown dans le fil du message sélectionné. Si l’objet porte un numéro de ticket comme [#T-42] et que la réponse part au client de ce ticket, elle est aussi enregistrée dans le ticket comme réponse du support.",
      submit: "Envoyer la réponse",
    },
    send: {
      title: "Envoyer un courriel Markdown",
      description:
        "Envoyez un message depuis la boîte Thea à une seule adresse. Ajoutez un numéro de ticket comme [#T-42] dans l’objet et le courriel est aussi enregistré dans ce ticket comme réponse du support.",
      recipient: "Saisissez l’adresse e-mail du destinataire.",
    },
    fileInvoice: {
      title: "Classer une pièce jointe comme facture fournisseur",
      titleShort: "Classer la facture jointe",
      description:
        "Récupère un PDF joint à un message et le traite via le flux d’import de facture fournisseur (lecture, déduplication SHA-256, rapprochement bancaire, brouillon).",
      fields: {
        partId: {
          label: "ID de partie de la pièce jointe",
          description: "ID de partie du PDF renvoyé par mail-read.",
          placeholder: "2",
        },
        companyId: {
          label: "Société",
          description: "La société destinataire de la facture.",
        },
        vendorId: {
          label: "Fournisseur",
          description: "Le fournisseur qui a émis la facture.",
        },
        filename: {
          label: "Nom du fichier",
          description:
            "Nom facultatif pour l’archive. Par défaut, le nom de la pièce jointe.",
        },
        debitAccountId: {
          label: "Compte d’imputation",
          description:
            "Compte de charges pour cette facture ou compte de solde prépayé pour les recharges.",
        },
        reference: {
          label: "Numéro de facture",
          description: "Corrigez-le si la lecture est inexacte.",
        },
        date: {
          label: "Date de facture",
          description: "Date figurant sur la facture.",
        },
        currency: {
          label: "Devise",
          description: "Devise de la facture.",
        },
        grossAmount: {
          label: "Total TTC",
          description:
            "Montant total facturé taxes comprises avec un point décimal, ex. 119.00.",
        },
        taxAmount: {
          label: "Taxe",
          description: "Taxe indiquée sur la facture. 0 si aucune.",
        },
        bankDraftBillId: {
          label: "Paiement déjà comptabilisé",
          description:
            "Brouillon créé depuis le paiement bancaire en attente de cette facture.",
        },
        dryRun: {
          label: "Lire uniquement, sans enregistrer",
          description:
            "Affiche les champs lus et les paiements correspondants sans enregistrer de facture.",
        },
      },
      response: {
        documentSha256: "SHA-256 du document",
        outcome: "Résultat",
        extracted: "Lu depuis le PDF",
        issue: "Problème de lecture",
        missing: "Champs manquants",
        billId: "Facture",
        archivedOriginalId: "Original archivé",
        bankMatches: "Paiements bancaires correspondants",
      },
      widget: {
        actionButton: "Classer comme facture fournisseur",
        attachmentSummary: "Pièce jointe",
      },
      success: {
        title: "Pièce jointe traitée",
        description:
          "Le PDF joint a été traité via le flux de facture fournisseur.",
      },
    },
  },

  errors: {
    replyAlreadySent:
      "Une réponse ayant pour objet « {{subject}} » a déjà été envoyée à {{time}}.",
    replyReserved:
      "Une réponse ayant pour objet « {{subject}} » a été réservée à {{time}}. Son envoi est en cours ou n’a pas pu être confirmé.",
    secondReplyReasonRequired: "Indiquez le motif de la deuxième réponse.",
    invalidReplyHeaders:
      "Utilisez des identifiants de message valides dans In-Reply-To et References.",
    replyCheckFailed:
      "Impossible de vérifier ou de réserver l’envoi de la réponse. Aucun e-mail n’a été envoyé.",
    mailDeliveryFailed: "Le serveur de messagerie n’a pas accepté le message.",
    mailConnectionFailed: "Impossible de se connecter à la boîte de réception.",
    cannotReply: "Ce message doit avoir une seule adresse de réponse.",
    replyInvalidMessageId: "Le Message-ID de ce message n’est pas valide.",
    replySelfAddress: "L’adresse de réponse appartient à cette boîte mail.",
    replyOriginalUnresolved:
      "Impossible d’identifier le message d’origine dans ce transfert.",
    staleInbox:
      "Les identifiants de la boîte ont changé. Actualisez la liste et utilisez les UID actuels.",
    suppressionUnavailable: "La liste d’exclusion commune est indisponible.",
    suppressedRecipient: "Le destinataire figure sur la liste d’exclusion.",
    neverContactRecipient:
      "Cette adresse figure sur la liste de contact interdit. Rien n’a été envoyé.",
    unauthorized: {
      title: "Non autorisé",
      description: "Authentification requise",
    },
    forbidden: {
      title: "Accès refusé",
      description:
        "Seuls les administrateurs peuvent utiliser la boîte mail de la plateforme",
    },
    server: {
      title: "Erreur serveur",
      description: "La requête vers la boîte mail de la plateforme a échoué",
    },
    unknown: {
      title: "Erreur inconnue",
      description: "Une erreur inconnue est survenue",
    },
    validation: {
      title: "Erreur de validation",
      description: "Paramètres de requête non valides",
    },
    notConfigured:
      "La boîte mail de la plateforme n'est pas configurée. Définissez THEA_MAIL_ADDRESS, THEA_MAIL_HOST et THEA_MAIL_PASSWORD.",
    invalidRecipient:
      "Le destinataire doit être une seule adresse e-mail valide",
    noRecipient:
      "Aucun destinataire. Indiquez-en un ou définissez THEA_MAIL_REPORT_TO.",
    smtpFailed: "Le serveur de messagerie a rejeté le message : {{error}}",
    imapFailed: "Impossible de joindre la boîte mail : {{error}}",
    messageNotFound:
      "Aucun message avec cet UID dans ce dossier. Chaque dossier numérote ses propres messages : reprenez l’UID et le dossier de system-mail-inbox.",
    attachmentNotFound:
      "Aucune pièce jointe avec cet ID de partie dans ce message",
    attachmentNotPdf:
      "La pièce jointe sélectionnée n’est pas un fichier PDF valide.",
    attachmentTooLarge: "La pièce jointe sélectionnée dépasse 2 Mo.",
    reportFailed: "Impossible de rédiger le rapport : {{error}}",
  },
};
