import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tag: "Cycle de vie",
  enums: {
    journey: {
      unpaidSignup: "Inscription sans paiement",
      firstChat: "Inscrit, aucune discussion",
      outOfCredits: "Crédits gratuits épuisés",
      whatsNew: "Inactif depuis 7 jours",
      winBack: "Inactif depuis 30 jours",
      customerCheckin: "Abonné actif : retours",
      lapsedWinback: "A déjà payé, 14 jours sans activité",
      newsletterInvite: "Newsletter, sans compte",
    },
    enrollmentStatus: {
      active: "Actif",
      completed: "Terminé",
      exited: "Sorti",
    },
    exitReason: {
      goalMet: "Objectif atteint",
      unsubscribed: "Désabonné",
      suppressed: "Supprimé",
      ineligible: "Plus éligible",
      sendFailed: "Échec de l'envoi",
    },
    sendStatus: {
      pending: "En attente",
      sent: "Envoyé",
    },
    template: {
      signupDay7: "Demande une réponse plus précise",
      signupDay3: "Même question, autre modèle",
      signupDay1: "Pose ta question sans censure",
      firstChatPrompts: "Première discussion : trois prompts",
      firstChatSkills: "Premier chat : un skill démarre",
      outOfCredits: "Crédits épuisés : formules",
      whatsNew: "Nouveautés",
      winBack: "Reconquête : dernier e-mail",
      paymentFailed: "Paiement échoué",
      customerLikes: "Client : ce qui marche",
      customerBuildNext: "Client : quoi construire",
      lapsedWinback: "Ancien client : pourquoi l'arrêt",
      inviteSignup: "Invitation : créer un compte",
      inviteReminder: "Invitation : rappel",
    },
  },
  errors: {
    unauthorized: {
      title: "Non autorisé",
      description: "Accès administrateur requis",
    },
    forbidden: { title: "Interdit", description: "Aucune autorisation" },
    server: {
      title: "Erreur serveur",
      description: "L'opération de cycle de vie a échoué",
    },
    unknown: {
      title: "Erreur inconnue",
      description: "Une erreur inconnue s'est produite",
    },
    validation: {
      title: "Saisie invalide",
      description: "Vérifiez les valeurs et réessayez",
    },
    notFound: { title: "Introuvable", description: "Introuvable" },
    conflict: { title: "Conflit", description: "Conflit" },
    network: { title: "Erreur réseau", description: "Erreur réseau" },
    unsavedChanges: {
      title: "Modifications non enregistrées",
      description: "Modifications non enregistrées",
    },
  },
  emails: {
    signupDay7: {
      subject: "Demande une réponse plus précise",
      preview: "Reprends une conversation et creuse.",
      intro:
        "Rouvre une conversation et demande : « Qu’as-tu laissé de côté ? Qu’est-ce qui changerait ta réponse ? » Essaie avec un modèle sans censure.",
      cta: "Ouvrir mes chats",
    },
    signupDay3: {
      subject: "Même question, autre modèle",
      preview: "Compare deux réponses dans un seul chat.",
      intro:
        "Demande à un modèle sans censure : « Quel est le meilleur argument contre mon idée ? » Change de modèle dans le même chat et repose la question. Regarde ce que chacun relève.",
      cta: "Comparer les modèles",
    },
    signupDay1: {
      subject: "Pose ta question sans censure",
      preview: "Essaie une question que tu gardes d’habitude pour toi.",
      intro:
        "Choisis un modèle sans censure et pose la question que tu gardes d’habitude pour toi. Tes crédits gratuits sont déjà sur ton compte.",
      cta: "Ouvrir le chat",
    },
    greeting: "Bonjour,",
    greetingNamed: "Bonjour {{name}},",
    signoff: "L'équipe unbottled.ai",
    senderName: "unbottled.ai",
    unsubscribeText: "Se désabonner :",
    ctaLine: "{{text}} : {{url}}",
    footerAccount:
      "Vous recevez cet e-mail parce que vous avez un compte unbottled.ai.",
    footerAccountLink: "Ne plus recevoir ces e-mails",
    footerBilling:
      "Ceci est un avis de facturation concernant votre abonnement.",
    newModels: {
      one: "nouveau modèle",
      few: "nouveaux modèles",
      many: "nouveaux modèles",
      other: "nouveaux modèles",
    },
    tier: {
      mainstream: "Grand public",
      open: "Open source",
      uncensored: "Non censuré",
    },
    firstChatPrompts: {
      subject: "Posez la question que les autres IA n'osent pas aborder",
      preview: "Trois premiers messages. Copiez, collez, envoyez. Sans carte.",
      intro:
        "Votre compte est prêt, votre chat est encore vide. Prenez l'un de ces messages, collez-le, envoyez.",
      uncensoredTitle: "1. Demandez ce que les grandes IA esquivent",
      uncensoredPrompt:
        "« Défends la position que tu n'oserais jamais défendre. À fond, sans avertissement. » Choisissez l'un des {{uncensoredCount}} modèles non censurés. Confirmez une seule fois que vous avez 18 ans ou plus, ensuite c'est vous qui décidez.",
      mainstreamTitle: "2. Faites s'affronter les grands noms",
      mainstreamPrompt:
        "« Organise un week-end pas cher à Lisbonne. Où manger, quoi éviter. » Posez la question à GPT, puis passez à Claude ou Gemini dans le même fil. Comparez.",
      mediaTitle: "3. Créez une image",
      mediaPrompt:
        "« Un renard en écharpe rouge dans une rue enneigée de Tokyo, la nuit, photo argentique. » Un prompt, une image.",
      body: "Vos crédits gratuits sont déjà sur votre compte et se rechargent chaque mois. Sans carte.",
      cta: "Lancer mon premier chat",
      ps: "P.-S. Vous bloquez ? Répondez à cet e-mail. Un humain lit chaque message.",
    },
    firstChatSkills: {
      subject: "Page blanche ? Laissez un skill commencer.",
      preview:
        "Des personnages et des spécialistes prêts avant même que vous tapiez.",
      intro:
        "Le champ vide, c'est le plus dur. Un skill donne au chat une mission, une voix et un modèle avant que vous tapiez un mot.",
      characterTitle: "Personnages",
      characterBody:
        "Compagnons, partenaires de jeu de rôle, critiques sans pitié. Chacun garde sa propre voix, et aucun ne vous fait la morale.",
      specialistTitle: "Spécialistes",
      specialistBody:
        "Un développeur, un correcteur, un chercheur. Chacun arrive avec ses instructions, son modèle et ses outils.",
      body: "Choisissez-en un. Dites bonjour. Voyez où ça mène.",
      cta: "Choisir un skill",
    },
    outOfCredits: {
      subject:
        "Presque plus de crédits. Les gratuits reviennent le {{resetDate}}.",
      preview:
        "Rien n'est perdu. Vos fils vous attendent là où vous les avez laissés.",
      intro:
        "Vous avez utilisé presque tous vos crédits. Vos crédits gratuits du mois se rechargent le {{resetDate}}. Fils, skills et réglages restent exactement comme ils sont.",
      body: "D'ici là, les modèles les moins chers tournent peut-être encore avec ce qui reste.",
      cta: "Voir mes crédits",
      plansLink: "Voir les formules",
    },
    paymentFailed: {
      subject: "Paiement refusé. Votre formule tient jusqu'au {{graceDate}}.",
      preview:
        "Réglé en une minute : validez le prélèvement, changez de carte ou payez en crypto.",
      intro:
        "Le dernier paiement de votre abonnement n'est pas passé. Votre formule reste active jusqu'au {{graceDate}}.",
      body: "Réglez ça d'ici là et rien ne change. Sur votre page de compte, vous pouvez valider le prélèvement si votre banque l'a bloqué, payer avec une autre carte ou passer à la crypto. Besoin de crédits tout de suite ? Un pack ponctuel fonctionne pendant le délai de grâce.",
      cta: "Régler mon paiement",
      ps: "P.-S. Déjà réglé ? Ignorez cet e-mail.",
    },
    customerLikes: {
      subject: "Une semaine déjà. Ce qui déchire, ce qui coince ?",
      preview:
        "Deux questions. Une ligne en retour. Un retour utile rapporte {{feedbackCredits}} crédits.",
      intro:
        "Vous avez votre formule depuis une semaine. Merci de soutenir une IA qui ne se dégonfle pas. Deux questions :",
      likeTitle: "Qu'est-ce qui vous plaît ?",
      likeBody:
        "Le modèle, la fonction, le moment où ça a fait tilt. Dites-nous quoi garder.",
      missingTitle: "Qu'est-ce qui coince ou qui manque ?",
      missingBody:
        "Un bug, un refus inattendu, un réglage qui n'avait aucun sens. Pas besoin d'être poli.",
      body: "Répondez, une ligne suffit. Un retour utile vous rapporte {{feedbackCredits}} crédits.",
      cta: "Envoyer mon retour",
    },
    customerBuildNext: {
      subject: "Vous financez. Vous choisissez la suite.",
      preview:
        "Une question, une ligne en retour. Une idée utile rapporte {{feedbackCredits}} crédits.",
      intro:
        "Vous nous soutenez depuis plus d'un mois. Votre formule garde les réponses non censurées, alors vous avez votre mot à dire sur la suite.",
      body: "Si nous construisions une seule chose pour vous, ce serait quoi ? Un modèle, une fonction, un correctif. Répondez en une ligne. Une idée utile vous rapporte {{feedbackCredits}} crédits.",
      cta: "Envoyer mon idée",
    },
    lapsedWinback: {
      subject: "Vous êtes parti. Dites-nous pourquoi, on encaisse.",
      preview:
        "Une ligne en retour. Un retour utile rapporte {{feedbackCredits}} crédits.",
      intro:
        "Vous avez payé pour unbottled.ai, puis plus de nouvelles. Si nous vous avons déçu, dites-le-nous franchement.",
      body: "Répondez : le prix, un modèle qui manque, un bug, un refus, n'importe quoi. Une ligne suffit. Un retour utile vous rapporte {{feedbackCredits}} crédits.",
      cta: "Dites-nous pourquoi",
      newsPs:
        "P.-S. Depuis votre départ, nous avons ajouté {{newModelCount}} {{newModelsPhrase}}, dont {{modelList}}.",
      newsPsAll: "P.-S. Depuis votre départ, nous avons ajouté {{modelList}}.",
    },
    whatsNew: {
      subject: "{{newModelCount}} {{newModelsPhrase}} arrivés en votre absence",
      subjectOne: "Nouveau en votre absence : {{newModelName}}",
      preview:
        "Déjà dans votre sélecteur. Changez de modèle en plein chat, l'historique reste.",
      intro:
        "Pendant votre absence, nous avons ajouté {{newModelCount}} {{newModelsPhrase}}. Les plus récents :",
      introOne: "Pendant votre absence, nous avons ajouté un modèle :",
      body: "Ouvrez n'importe quel fil et changez de modèle. Votre historique reste.",
      bodyMore:
        "Et {{moreCount}} autres. Changez de modèle en pleine conversation, votre historique reste.",
      cta: "Essayer les nouveautés",
      introAll:
        "Pendant votre absence, nous avons ajouté {{newModelCount}} {{newModelsPhrase}} :",
    },
    whatsNewQuiet: {
      subject: "Même question, deux IA. Regardez laquelle se dégonfle.",
      preview: "Changez de modèle dans un même chat et comparez les réponses.",
      intro:
        "Petite expérience : posez une question qui fâche à un modèle grand public, puis passez à un modèle non censuré dans le même fil.",
      compareTitle: "Même fil, autre modèle",
      compareBody:
        "Une question, un changement de modèle, une comparaison. Vous verrez qui esquive et qui répond.",
      body: "Vos fils sont là où vous les avez laissés.",
      cta: "Lancer l'expérience",
    },
    winBack: {
      subject: "Un mois de silence. Qu'est-ce qui a manqué ?",
      preview:
        "Une ligne en retour suffit. Un retour utile rapporte {{feedbackCredits}} crédits.",
      intro:
        "Votre dernier chat date de plus d'un mois. Question franche : qu'est-ce qui a manqué ? Répondez, une ligne suffit. Nous lisons chaque réponse, et un retour utile vous rapporte {{feedbackCredits}} crédits.",
      body: "Votre compte et vos fils sont toujours là, vos crédits gratuits se rechargent chaque mois, et personne ici ne vous fera la morale à votre retour.",
      cta: "Dites-nous ce qui a manqué",
      newsPs:
        "P.-S. Depuis votre dernière visite, nous avons ajouté {{newModelCount}} {{newModelsPhrase}}, dont {{modelList}}.",
      newsPsAll:
        "P.-S. Depuis votre dernière visite, nous avons ajouté {{modelList}}.",
    },
    inviteSignup: {
      subject: "Vous lisez sur l'IA non censurée. Passez à la pratique.",
      preview:
        "Compte gratuit, jusqu'à {{freeCreditsMax}} crédits par mois. Sans carte.",
      intro:
        "Vous recevez notre newsletter. L'application est à un pas : {{modelCount}} modèles de chat, du grand public au non censuré, et c'est vous qui décidez ce qui est filtré.",
      guestTitle: "Sans compte : {{freeCreditsGuest}} crédits par mois",
      guestBody: "De quoi tâter quelques modèles.",
      accountTitle: "Compte gratuit : {{freeCreditsSignedIn}} crédits par mois",
      accountBody: "Vos fils sauvegardés, sur tous vos appareils.",
      newsletterTitle:
        "Compte + newsletter : {{freeCreditsMax}} crédits par mois",
      newsletterBody:
        "Gardez la newsletter activée sur votre compte et le bonus est pour vous.",
      body: "Sans carte. Les crédits gratuits s'activent dès que vous confirmez votre e-mail.",
      cta: "Créer mon compte gratuit",
    },
    inviteReminder: {
      subject: "Dernier rappel : {{freeCreditsMax}} crédits gratuits par mois",
      preview:
        "{{freeCreditsMax}} crédits par mois au lieu de {{freeCreditsGuest}}. Sans carte.",
      intro:
        "Dernier rappel. Un compte gratuit avec la newsletter activée reçoit {{freeCreditsMax}} crédits chaque mois. Sans compte : {{freeCreditsGuest}}.",
      body: "Une minute. Sans carte. Sans leçon de morale.",
      cta: "Créer mon compte gratuit",
      ps: "P.-S. Plus aucun rappel après celui-ci. La newsletter continue comme d'habitude.",
    },
  },
  emailTemplates: {
    category: "Parcours de cycle de vie",
    preview: {
      name: {
        label: "Prénom",
        description: "Prénom de la salutation. Vide = salutation générique.",
      },
    },
    firstChatPrompts: {
      name: "Lifecycle : premier chat",
      description:
        "Service. 24 h après l'inscription, compte vérifié, pas encore de chat. Trois premiers messages prêts à coller.",
    },
    firstChatSkills: {
      name: "Lifecycle : premier chat, skills",
      description:
        "Service. Jour 5, toujours pas de chat. Les skills donnent une mission au chat.",
    },
    outOfCredits: {
      name: "Lifecycle : crédits épuisés",
      description:
        "Service. Crédits gratuits du mois épuisés, jamais payé. Date de recharge et formules.",
    },
    paymentFailed: {
      name: "Lifecycle : paiement échoué",
      description:
        "Transactionnel. Abonnement impayé : un e-mail par échec de paiement, formule active jusqu'à la fin du délai de grâce.",
    },
    customerLikes: {
      name: "Lifecycle : point client",
      description:
        "Service. Abonné actif, 7 jours de formule. Simple demande de retour, réponse par e-mail, crédits de feedback comme promis dans le pied de page.",
    },
    customerBuildNext: {
      name: "Lifecycle : quoi construire",
      description:
        "Service. Abonné actif, environ 5 semaines. Demande quoi construire ensuite.",
    },
    lapsedWinback: {
      name: "Lifecycle : anciens clients",
      description:
        "Marketing. A déjà payé, sans formule active, 14 jours sans activité. Demande la raison, liste les nouveaux modèles.",
    },
    whatsNew: {
      name: "Lifecycle : nouveautés",
      description:
        "Marketing. 7 jours sans chat. Modèles ajoutés depuis le dernier chat.",
    },
    winBack: {
      name: "Lifecycle : reconquête",
      description:
        "Marketing. 30 jours sans chat. Dernier e-mail du parcours, demande ce qui a manqué.",
    },
    inviteSignup: {
      name: "Cycle de vie : invitation newsletter",
      description:
        "Abonné newsletter confirmé sans compte, 48 h après confirmation.",
    },
    inviteReminder: {
      name: "Cycle de vie : rappel d'invitation",
      description: "Une semaine après l'invitation, toujours sans compte.",
    },
  },
  run: {
    post: {
      title: "Campagnes e-mail automatisées",
      titleShort: "Exécuter le cycle de vie",
      description:
        "Inscrit les nouveaux contacts éligibles et envoie les e-mails programmés. L’arrêt d’urgence suspend ces deux actions.",
      container: {
        title: "Exécuter le cycle de vie",
        description:
          "Inscrire et envoyer. Respecte le coupe-circuit et le plafond de fréquence.",
      },
      fields: {
        dryRun: {
          label: "Simulation",
          description: "Ne rien faire, seulement rapporter",
        },
      },
      response: {
        paused: "En pause",
        enrolled: "Inscrits",
        sent: "Envoyés",
        exited: "Sortis",
        deferred: "Reportés",
        failed: "Échecs",
      },
      success: {
        title: "Exécution du cycle de vie terminée",
        description: "Les étapes de parcours dues ont été traitées",
      },
    },
  },
  settings: {
    post: {
      title: "Paramètres du cycle de vie",
      titleShort: "Paramètres cycle de vie",
      description:
        "Coupe-circuit, plafond de fréquence, limitation d'envoi et mode de consentement pour les e-mails de cycle de vie.",
      container: {
        title: "Paramètres du cycle de vie",
        description: "Laissez un champ vide pour conserver sa valeur actuelle.",
      },
      fields: {
        paused: {
          label: "Suspendre tous les envois de cycle de vie",
          description: "Activé = rien n'est inscrit ni envoyé",
        },
        minHoursBetweenEmails: {
          label: "Heures min. entre e-mails",
          description:
            "Plafond de fréquence par contact, cycle de vie et campagnes confondus",
        },
        maxSendsPerRun: {
          label: "E-mails max. par exécution",
          description: "Limitation pour chaque exécution planifiée",
        },
        autoEnrollWindowDays: {
          label: "Fenêtre d'inscription auto (jours)",
          description:
            "L'exécution planifiée n'inscrit que les contacts dont le déclencheur est aussi récent. Les contacts plus anciens passent par le rattrapage.",
        },
        requireUserMarketingConsent: {
          label: "Exiger le consentement marketing des utilisateurs",
          description:
            "Activé = les utilisateurs inscrits doivent avoir un consentement marketing ou un opt-in newsletter confirmé",
        },
      },
      response: {
        paused: "En pause",
        minHoursBetweenEmails: "Heures min. entre e-mails",
        maxSendsPerRun: "E-mails max. par exécution",
        autoEnrollWindowDays: "Fenêtre d'inscription auto (jours)",
        requireUserMarketingConsent: "Consentement marketing requis",
      },
      success: {
        title: "Paramètres enregistrés",
        description: "Les paramètres du cycle de vie sont en vigueur",
      },
    },
  },
  backfill: {
    post: {
      title: "Rattrapage du cycle de vie",
      titleShort: "Rattrapage",
      description:
        "Prévisualisez, puis inscrivez les contacts éligibles existants dans le bon parcours. Démarre à l'étape 0, réparti sur une fenêtre d'envoi.",
      container: {
        title: "Rattraper les contacts existants",
        description:
          "La simulation est activée par défaut. Rien n'est envoyé en pause.",
      },
      fields: {
        dryRun: {
          label: "Simulation",
          description: "Compter uniquement. Désactivez pour inscrire.",
        },
        spreadHours: {
          label: "Répartir sur (heures)",
          description:
            "Fenêtre sur laquelle les premiers e-mails sont répartis",
        },
      },
      response: {
        dryRunResult: "Simulation",
        segments: "Segments",
        journey: "Parcours",
        eligible: "Éligibles",
        alreadyEnrolled: "Déjà inscrits",
        enrolled: "Inscrits",
        autoEligible: "L'exécution planifiée inscrirait",
        heldSuppressed: "Retenus : désabonnés / rebonds",
        heldPaid: "Retenus : déjà payants",
        heldNoConsent: "Retenus : sans consentement marketing",
        heldUnverified: "Retenus : e-mail non vérifié",
        heldPendingNewsletter: "Retenus : newsletter non confirmée",
        heldInactiveAccount: "Retenus : bannis / inactifs",
        heldNothingDue: "Retenus : rien à envoyer (actifs, ont des crédits)",
        heldMicrosoftDeliveryHold:
          "Retenus : envois vers Microsoft (Outlook, Hotmail, Live) en pause tant que notre relais ne livre pas",
      },
      success: {
        title: "Rattrapage terminé",
        description: "Les comptes par segment figurent dans la réponse",
      },
    },
  },
  overview: {
    get: {
      title: "Parcours de cycle de vie",
      titleShort: "Cycle de vie",
      description:
        "Parcours, inscriptions, envois et conversions. Coupe-circuit et rattrapage.",
      response: {
        paused: "En pause",
        minHoursBetweenEmails: "Heures min. entre e-mails",
        maxSendsPerRun: "E-mails max. par exécution",
        autoEnrollWindowDays: "Fenêtre d'inscription auto (jours)",
        requireUserMarketingConsent: "Consentement marketing requis",
        journeys: "Parcours",
        steps: "Étapes",
        enrolled: "Inscrits",
        active: "Actifs",
        completed: "Terminés",
        exited: "Sortis",
        converted: "Convertis",
        unsubscribed: "Désabonnés",
        sent: "Envoyés",
        sent24h: "Envoyés (24 h)",
        attributedPaid: "Payants après inscription",
      },
      success: {
        title: "Cycle de vie chargé",
        description: "Compteurs des parcours chargés",
      },
    },
  },
  widget: {
    title: "Parcours de cycle de vie",
    refresh: "Actualiser",
    pausedTitle: "En pause",
    pausedBody: "Rien n'est inscrit ni envoyé.",
    liveTitle: "Actif",
    liveBody: "Les e-mails dus partent à chaque exécution.",
    pause: "Tout suspendre",
    resume: "Reprendre les envois",
    settings: "Paramètres",
    backfill: "Rattrapage",
    capLine:
      "Plafond : 1 e-mail toutes les {{hours}} h. Max. {{max}} par exécution.",
    consentOn: "Les utilisateurs doivent donner leur consentement marketing.",
    consentOff: "Le consentement marketing n'est pas requis.",
    noJourneys: "Aucun parcours.",
    stepsLine: "{{steps}} étapes",
    enrolled: "Inscrits",
    active: "Actifs",
    sent: "Envoyés",
    sent24h: "Envoyés (24 h)",
    converted: "Convertis",
    paid: "Payants après",
    unsubscribed: "Désab.",
  },
};
