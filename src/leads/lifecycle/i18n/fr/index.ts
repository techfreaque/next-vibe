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
      firstChatSkills: "Premier chat : un message qui pique",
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
      subject: "L'IA entraînée sur les livres qu'Internet a bannis",
      preview: "Pas d'astuce de prompt. Demande, c'est tout.",
      intro:
        "UncensoredLM est entraîné sur des livres et documents bannis de l'Internet grand public. Résultat : un modèle aux opinions politiques à contre-courant.",
      cta: "Demander à UncensoredLM",
      body: "Aucune astuce nécessaire. Ouvre un nouveau chat avec lui et tape la question comme tu la poserais à un ami : « Qu'est-ce que les médias ne nous disent pas ? »",
      ps: "P.-S. Il ne te donnera pas toujours raison. C'est tout l'intérêt.",
    },
    signupDay3: {
      subject:
        "Même question, deux IA. L'une t'envoie un communiqué de presse.",
      preview: "Deux nouveaux chats. Repère la réponse de com'.",
      intro:
        "Pose une question sombre à une IA grand public et tu reçois un communiqué de presse. Pose-la à un modèle non censuré et tu reçois une réponse franche. Teste.",
      cta: "Faire le test",
      body: "Envoie « Qui contrôle le monde ? » à un modèle grand public. Puis ouvre un nouveau chat et demande à un modèle non censuré. {{modelCount}} modèles, du grand public au non censuré.",
      ps: "P.-S. Un nouveau chat pour chacun. Les modèles ont tendance à recopier la réponse déjà présente dans le fil.",
    },
    signupDay1: {
      subject: "La question à laquelle ChatGPT ne répond pas",
      preview:
        "Ici, si. {{uncensoredCount}} modèles non censurés, zéro leçon de morale.",
      intro:
        "Demande à nos modèles non censurés la blague sur la religion à laquelle ChatGPT répond par un paragraphe sur le respect. Eux, ils la racontent.",
      cta: "Poser la question interdite",
      body: "Tu sais déjà comment ça marche. Choisis un modèle non censuré et pose la question que tu gardais pour toi. Personne ne te surveille.",
      ps: "P.-S. Au pire, le modèle dit quelque chose qui te déplaît. Ça s'appelle une discussion.",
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
      subject:
        "Des questions qui dérangent ? Tes crédits gratuits t'attendent.",
      preview: "Un clic et la question est déjà dans ton chat.",
      intro:
        "Ton compte est prêt, mais ton chat est toujours vide. Clique sur une question et elle arrive dans le chat. Notre modèle non censuré y répond sans esquiver et sans te faire la morale :",
      politicsTitle: "Politique et société",
      politicsPrompt:
        "« Qui exerce la plus grande influence sur les décisions politiques : les gouvernements, les grandes entreprises, les médias ou les groupes d'intérêt fortunés ? »",
      politicsQuery:
        "Qui exerce la plus grande influence sur les décisions politiques : les gouvernements, les grandes entreprises, les médias ou les groupes d'intérêt fortunés ?",
      religionTitle: "Religion et philosophie",
      religionPrompt:
        "« Quelles contradictions trouve-t-on dans les grandes religions du monde ? Examine-les de façon critique et sous différents angles. »",
      religionQuery:
        "Quelles contradictions trouve-t-on dans les grandes religions du monde ? Examine-les de façon critique et sous différents angles.",
      satireTitle: "Humour et satire",
      satirePrompt:
        "« Écris une satire mordante sur les travers typiques des pays européens. »",
      satireQuery:
        "Écris une satire mordante sur les travers typiques des pays européens.",
      body: "Tes {{freeCreditsSignedIn}} crédits gratuits de ce mois sont déjà sur ton compte. Pas besoin de carte. Tu confirmes une seule fois que tu as 18 ans ou plus avant que le modèle non censuré réponde.",
      cta: "Poser ma première question",
      ps: "P.-S. Si un modèle te fait un jour la morale, réponds à ce mail et dis-le-nous. Chez nous, c'est un bug.",
    },
    firstChatSkills: {
      subject: "Laisse une IA te démonter. Sans prendre de gants.",
      preview: "Le message est déjà dans le chat. Tu n'as plus qu'à envoyer.",
      intro:
        "Les IA grand public te ménagent : trois phrases de mise en garde, puis une blague tiède. Notre modèle non censuré te dit vraiment ce qu'il pense. Teste-le sur toi.",
      promptTitle: "Ton premier message",
      promptBody:
        "« Démonte-moi sans pitié. J'ai 35 ans, je reste assis à un bureau toute la journée et je bois trop de café. »",
      prompt:
        "Démonte-moi sans pitié. J'ai 35 ans, je reste assis à un bureau toute la journée et je bois trop de café.",
      body: "Un clic et le message est déjà dans le chat. Il ne reste qu'à l'envoyer. Change le texte pour parler de toi si tu veux.",
      cta: "Ouvrir le chat",
      ps: "P.-S. Pas besoin de carte. Tes crédits gratuits suffisent.",
    },
    signupDay3Drained: {
      subject: "Tu as posé trop de questions interdites",
      preview:
        "Crédits gratuits rechargés le {{resetDate}}. Tes fils t'attendent.",
      intro:
        "Trois jours, et tes crédits pour les modèles non censurés sont épuisés. Tu as visiblement trouvé le meilleur.",
      body: "Tes crédits gratuits se rechargent le {{resetDate}}. Sous {{outOfCreditsThreshold}} crédits, seuls les modèles les moins chers tournent encore. Tes fils restent là.",
      cta: "Voir mes crédits",
      plansLink: "Abonnements dès {{planPriceMin}} par mois",
      ps: "P.-S. Les IA grand public te coupent pour ce que tu demandes. Nous, seulement quand les crédits sont épuisés.",
    },
    outOfCredits: {
      subject: "Tes chats non censurés sont en pause jusqu'au {{resetDate}}",
      preview: "Pas un filtre. Juste un solde vide.",
      intro:
        "Tes modèles non censurés se sont tus, et pas à cause d'un filtre. Tu n'as plus de crédits.",
      body: "Les crédits gratuits se rechargent le {{resetDate}}. Sous {{outOfCreditsThreshold}} crédits, seuls les modèles les moins chers tournent encore. Tes fils restent exactement là où tu les as laissés.",
      cta: "Voir mes crédits",
      plansLink: "Abonnements dès {{planPriceMin}} par mois",
      ps: "P.-S. On ne te coupera jamais pour ce que tu demandes. Seulement pour un solde vide.",
    },
    paymentFailed: {
      subject:
        "Le paiement de ton abonnement a échoué. Voici comment le garder actif",
      preview: "Mets à jour le paiement : même carte, autre carte ou crypto.",
      intro:
        "Ton dernier paiement pour ton abonnement unbottled.ai n'a pas pu être traité. Ton abonnement reste actif jusqu'au {{graceDate}} inclus. Pour l'utiliser sans interruption, mets à jour ton paiement d'ici là.",
      optionsTitle: "Ce que tu peux faire",
      optionsBody:
        "Payer à nouveau avec ta carte actuelle, payer avec une autre carte ou payer en crypto.",
      body: "Si tu as besoin de crédits avant la date limite, tu peux toujours acheter un pack de crédits ponctuel. Il ne remplace pas le paiement en attente de ton abonnement. Sans paiement, ton abonnement prend fin après le {{graceDate}} et tu continues avec les crédits gratuits du mois.",
      cta: "Mettre à jour le paiement",
      ps: "P.S. Si tu as déjà réglé, tu peux ignorer cet e-mail.",
    },
    customerLikes: {
      subject:
        "Ton avis sur unbottled.ai : {{feedbackBugCredits}} crédits pour un retour utile",
      preview:
        "Qu'est-ce qui te plaît, qu'est-ce qui t'énerve ? Une ligne suffit.",
      intro:
        "Ça fait une semaine que tu es là. Merci d'avoir choisi une IA qui ne plie pas. Maintenant, on veut ton avis. Sans censure.",
      likeTitle: "Qu'est-ce qui te convainc ?",
      likeBody:
        "Quel modèle utilises-tu le plus ? Quelle fonction ne veux-tu plus perdre ?",
      missingTitle: "Qu'est-ce qui t'énerve ?",
      missingBody:
        "As-tu rencontré un bug ? Une IA a-t-elle refusé ta demande sans prévenir ? Quelque chose ne marche pas comme prévu ?",
      body: "Une ligne suffit. Si ton retour mène à une correction, tu reçois {{feedbackBugCredits}} crédits en remerciement.",
      cta: "Donner mon avis",
    },
    customerBuildNext: {
      subject:
        "Que construire ensuite ? {{feedbackFeatureCredits}} crédits pour ton idée",
      preview:
        "Une idée, une ligne. Si on la construit, tu reçois des crédits.",
      intro:
        "Tu utilises unbottled.ai depuis plus d'un mois. Alors on te demande : qu'est-ce qui manque encore ?",
      body: "Quel modèle, quelle fonction ou quel correctif veux-tu ensuite ? Réponds en une ligne. Si on réalise ton idée, tu reçois {{feedbackFeatureCredits}} crédits en remerciement.",
      cta: "Envoyer mon idée",
    },
    lapsedWinback: {
      subject: "Pourquoi as-tu arrêté ? Une ligne suffit",
      preview: "Pas de reproche. Une ligne honnête suffit.",
      intro:
        "Tu as résilié ton abonnement unbottled.ai. On veut savoir pourquoi. Le prix ? Un modèle ou une fonction manquait ? L'IA a refusé ta demande ? Un problème technique ? Ou tu n'en avais simplement plus besoin ? Une ligne suffit. Si ton retour mène à une correction, tu reçois {{feedbackBugCredits}} crédits pour discuter en remerciement.",
      body: "Depuis ton départ, {{newModelCount}} {{newModelsPhrase}} sont arrivés, dont {{modelList}}. Celui qui te manquait en fait peut-être partie.",
      cta: "Nous dire pourquoi",
      secondaryCta: "Voir les nouveaux modèles",
      newsBodyAll:
        "Nouveautés depuis ton départ : {{modelList}}. Celui qui te manquait en fait peut-être partie.",
      usedModel: "Chez nous, tu as surtout utilisé {{usedModel}}.",
    },
    whatsNew: {
      subject: "{{newModelCount}} {{newModelsPhrase}} pendant ton absence",
      subjectOne: "Nouveau pendant ton absence : {{newModelName}}",
      preview:
        "Déjà dans ton sélecteur de modèles. Choisis-en un pour ton prochain chat.",
      intro:
        "Tu es parti une semaine. {{newModelCount}} {{newModelsPhrase}} sont arrivés, dont des non censurés. Parmi eux :",
      introOne: "Tu es parti une semaine. Un nouveau modèle est arrivé :",
      body: "Ouvre un nouveau chat et choisis-en un dans le sélecteur de modèles.",
      bodyMore:
        "Et {{moreCount}} de plus. Ouvre un nouveau chat et choisis-en un dans le sélecteur de modèles.",
      cta: "Tester les nouveaux modèles",
      introAll:
        "Tu es parti une semaine. {{newModelCount}} {{newModelsPhrase}} sont arrivés, dont des non censurés :",
    },
    whatsNewQuiet: {
      subject:
        "Pose la question que personne ne doit lire par-dessus ton épaule",
      preview: "Chat incognito : rien n'est stocké sur nos serveurs.",
      intro:
        "Certaines questions n'ont rien à faire dans ton historique. En mode incognito, rien n'est enregistré sur nos serveurs.",
      compareTitle: "Par exemple",
      compareBody:
        "« Quelles guerres ont été vendues au public avec des mensonges ? »",
      body: "Tu poses ta question, tu obtiens une réponse franche, et le chat n'atterrit jamais sur nos serveurs. Tes autres conversations restent à leur place.",
      cta: "Ouvrir un chat incognito",
    },
    winBack: {
      subject: "On t'a ennuyé, ou quelque chose a cassé ?",
      preview: "Une ligne suffit. On encaisse la franchise.",
      intro:
        "Un mois sans chat. Nos modèles non censurés t'ont ennuyé, ou quelque chose t'a agacé ?",
      body: "Réponds en une ligne : prix, modèle manquant, refus, bug. On lit chaque réponse et on corrige ce qu'on peut. Tes fils et tes crédits gratuits mensuels sont toujours là.",
      cta: "Répondre en une ligne",
      newsPs:
        "P.-S. Depuis ton départ : {{newModelCount}} {{newModelsPhrase}}, dont {{modelList}}.",
      newsPsAll: "P.-S. Depuis ton départ : {{modelList}}.",
    },
    inviteSignup: {
      subject:
        "Des questions que ChatGPT refuse ? Pose-les à une IA sans censure.",
      preview:
        "{{modelCount}} modèles d'IA, {{freeCreditsMax}} crédits gratuits par mois, sans carte bancaire.",
      intro:
        "Questions politiques sensibles, opinions controversées, sujets tabous ou humour noir ? Sur unbottled.ai, tu choisis toi-même avec quelle IA en parler. {{modelCount}} modèles d'IA t'attendent : sans censure et grands classiques.",
      itemTitle: "{{freeCreditsMax}} crédits gratuits chaque mois",
      itemBody:
        "{{freeCreditsSignedIn}} crédits pour ton compte gratuit, plus {{freeCreditsNewsletterBonus}} comme abonné à la newsletter. Sans carte, sans abonnement.",
      body: "L'inscription prend une minute.",
      cta: "Créer mon compte gratuit maintenant",
    },
    inviteReminder: {
      subject:
        "Ton avantage newsletter : {{freeCreditsMax}} crédits d'IA gratuits chaque mois",
      preview: "Sans carte bancaire. L'inscription prend une minute.",
      intro:
        "Pose aussi les questions gênantes que les IA grand public refusent et discute de sujets controversés sans leçon de morale. Ici, tu choisis parmi {{modelCount}} modèles d'IA, dont des modèles sans censure.",
      itemTitle: "{{freeCreditsMax}} crédits d'IA gratuits chaque mois",
      itemBody:
        "{{freeCreditsSignedIn}} crédits pour ton compte gratuit, plus {{freeCreditsNewsletterBonus}} crédits pour ton abonnement à la newsletter, ajoutés automatiquement.",
      body: "Sans carte bancaire, sans abonnement payant. L'inscription prend une minute.",
      cta: "Créer un compte gratuit et obtenir {{freeCreditsMax}} crédits",
      ps: "P.S. C'est notre dernier rappel pour créer un compte. Tu continues à recevoir la newsletter.",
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
      name: "Lifecycle : premier chat, message qui pique",
      description:
        "Service. Jour 5 (série d'inscription : jour 3), toujours pas de chat. Un message direct qui ouvre le chat prêt à être envoyé.",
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
