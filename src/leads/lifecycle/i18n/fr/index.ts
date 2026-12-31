import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  figureNames: {
    lifecycleActive: "Personnes dans une série de mails en cours",
  },
  tag: "Cycle de vie",
  enums: {
    journey: {
      freeRegular: "Habitué du chat gratuit",
      planEnding: "Abonnement bientôt terminé",
      planEnded: "Abonnement terminé",
      unpaidSignup: "Inscription sans paiement",
      firstChat: "Inscrit, aucune discussion (jusqu'en décembre 2026)",
      outOfCredits: "Crédits gratuits épuisés",
      whatsNew: "14 jours sans activité",
      winBack: "Inactif depuis 30 jours",
      customerCheckin: "Abonné actif : retours",
      lapsedWinback:
        "A déjà payé, 14 jours sans activité (jusqu'en décembre 2026)",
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
      freeRegular: "Habitué : prêt à payer",
      planCancelled: "Abonnement résilié : ce qui a cloché",
      planEndsSoon: "Abonnement bientôt terminé : rester",
      planEndedNews: "Après l'abonnement : ce qui a changé",
      planEndedLast: "Après l'abonnement : dernier e-mail",
      customerFirstWeek: "Client : première semaine",
      signupLast: "Demande une réponse plus précise",
      signupSecond: "Même question, autre modèle",
      signupFirst: "Pose ta question sans censure",
      outOfCredits: "Crédits épuisés : formules",
      whatsNew: "Nouveautés",
      winBack: "Reconquête : dernier e-mail",
      paymentFailed: "Paiement échoué",
      customerBuildNext: "Client : quoi construire",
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
    outOfCreditsPlan: {
      subject: "Tes chats non censurés sont en pause jusqu'au {{resetDate}}",
      preview: "Ce jour-là, tu reçois de nouveaux crédits gratuits.",
      intro:
        "Tu as utilisé tous tes crédits gratuits de ce mois-ci. Les prochains arrivent le {{resetDate}}.",
      body: "Pas envie d'attendre ? Avec un abonnement, tu as {{subscriptionCredits}} crédits par mois pour {{subscriptionPrice}}.\n\nC'est de cet argent qu'on vit. On n'a pas d'investisseurs, donc à part toi, personne n'a son mot à dire.",
      cta: "Prendre un abonnement",
    },
    freeRegular: {
      subject: "Tu paierais pour ça ?",
      preview: "Gratuit pour toi, pas pour nous.",
      intro:
        "Tu reviens régulièrement dans le chat gratuit. Tant mieux, il est là pour ça.",
      body: "C'est gratuit pour toi, pas pour nous. Chaque réponse coûte de l'argent, et les tiennes sont payées par les gens qui ont un abonnement.\n\nLe chat te manquerait ? Alors rejoins-les. C'est à partir de {{planPriceMin}} par mois, et tu peux résilier quand tu veux. Tout n'est pas encore au point, et je ne vais pas prétendre le contraire. Mais personne ne nous paie pour censurer.",
      cta: "Soutenir l'IA non censurée",
    },
    planCancelled: {
      subject: "Tu as résilié. Qu'est-ce qu'on a raté ?",
      preview:
        "Ton abonnement court jusqu'au {{planEndDate}}. Une ligne suffit.",
      intro:
        "Ton abonnement est résilié. Il court jusqu'au {{planEndDate}}, et d'ici là tu peux utiliser tes crédits.",
      body: "J'aimerais savoir ce qui n'allait pas. Trop cher ? Un truc cassé ? Un modèle qui manque ? Une ligne suffit. Si on corrige quelque chose grâce à toi, tu reçois {{feedbackBugCredits}} crédits.\n\nTu veux le garder, finalement ? Annule la résiliation sur ta page de crédits avant le {{planEndDate}}.",
      cta: "Dire pourquoi",
    },
    planCancelledEarly: {
      subject: "Résilié dès le premier jour. Je comprends.",
      preview: "Ton abonnement court jusqu'au {{planEndDate}}. Profites-en.",
      intro:
        "Tu as pris un abonnement et tu l'as résilié dans la journée. D'autres font pareil. Pourquoi faire confiance à quelque chose qu'on ne connaît pas encore ?",
      body: "Mais c'est payé jusqu'au {{planEndDate}}, alors sers-t'en. Pose la question à laquelle une autre IA n'a pas voulu répondre. Ensuite, tu verras si ça vaut son prix.\n\nSi oui, annule la résiliation avant cette date. Et si quelque chose t'agace, réponds à ce mail et dis-le-moi.",
      cta: "Poser une question",
    },
    planEndsSoon: {
      subject:
        "Ton abonnement se termine le {{planEndDate}}. Tu restes pour la cause ?",
      preview: "Tu n'as pas besoin de tout aimer.",
      intro:
        "Je ne vais pas te raconter que tout marche. Il y a encore des trucs qui cassent, et on corrige des bugs tous les jours.",
      body: "Mais il faut bien que quelqu'un paie l'IA non censurée. Si ce n'est pas ceux qui s'en servent, ce sera quelqu'un d'autre, et il voudra peser sur les réponses. Je préfère que ce soit toi.\n\nSi tu trouves qu'une IA n'a pas à demander la permission pour te répondre, reste. Même si tout ne te plaît pas encore.",
      price:
        "C'est {{monthlyPrice}} par mois, et tu peux de nouveau résilier quand tu veux.",
      pricePaidOnce:
        "{{paidOnceDays}} jours de plus coûtent {{monthlyPrice}}. Rien ne se renouvelle tout seul.",
      cta: "Garder mon abonnement",
      ctaPaidOnce: "Payer {{paidOnceDays}} jours de plus",
      subjectPaidOnce:
        "Tes {{paidOnceDays}} jours se terminent le {{planEndDate}}. On repart pour {{paidOnceDays}} ?",
      previewPaidOnce: "Rien ne se renouvelle tout seul.",
    },
    planEndedNews: {
      subject: "Ce qui a changé depuis ton départ",
      preview: "Les bugs corrigés et les nouveaux modèles.",
      intro:
        "Ton abonnement s'est terminé le {{planEndDate}}. Voici ce qui a changé depuis :",
      introNothing:
        "Ton abonnement s'est terminé le {{planEndDate}}. Rien de bien nouveau depuis, et je ne vais pas prétendre le contraire.",
      modelsBody: "Dont {{modelList}}.",
      modelsBodyAll: "{{modelList}}.",
      fixedTitle: "Corrigé",
      fixes: {
        lostMessage:
          "Si la connexion coupe pendant l'envoi, ton message repart tout seul.",
        brokenAnswer:
          "Si une réponse s'interrompt, elle reprend du début toute seule, et l'essai raté ne te coûte rien.",
      },
      body: "Ce qui t'agaçait est dans la liste ? Alors laisse-nous une deuxième chance. Ça n'y est pas ? Réponds à ce mail et dis-le-moi.",
      bodyNothing:
        "Alors, pourquoi ce départ ? Réponds à ce mail et dis-le-moi. Une ligne suffit.",
      cta: "Revenir",
    },
    planEndedLast: {
      subject: "Dernier mail à ce sujet, promis",
      preview: "Ensuite, je te laisse tranquille.",
      intro:
        "Je ne vais pas passer ma vie à te demander de revenir. C'est la dernière fois.",
      body: "unbottled.ai existe parce que des gens paient pour une IA qui ne fait pas la morale. Tu en as fait partie. Merci pour ça.\n\nSi une IA non censurée vaut {{planPriceMin}} par mois pour toi, reviens. Sinon, sans rancune. Le chat gratuit te reste ouvert.",
      cta: "Revenir pour {{planPriceMin}} par mois",
    },
    customerFirstWeek: {
      subject: "Déjà une semaine. Qu'est-ce qui t'agace le plus ?",
      preview:
        "Une ligne suffit. Je veux le corriger avant que tu penses à partir.",
      intro: "Ça fait une semaine que tu paies pour unbottled.ai. Merci.",
      body: "Depuis, il y a sûrement un truc qui t'a tapé sur les nerfs. C'était quoi ? Une ligne suffit.\n\nSi on corrige quelque chose grâce à toi, tu reçois {{feedbackBugCredits}} crédits.",
      cta: "Dire ce qui m'agace",
    },
    customerBuildNext: {
      subject: "Tu ouvres encore une autre IA pour faire quoi ?",
      preview:
        "Si on l'ajoute grâce à toi, tu reçois {{feedbackFeatureCredits}} crédits.",
      intro:
        "Ça fait plus d'un mois que tu nous paies. Tu ouvres encore une autre IA pour faire quoi, et qu'est-ce qu'elle fait mieux ?",
      body: "Si on l'ajoute grâce à toi, tu reçois {{feedbackFeatureCredits}} crédits.",
      cta: "Dire ce qui manque",
    },
    whatsNew: {
      subject: "Nouveau depuis ta dernière visite : {{newModelName}}",
      preview: "Deux semaines, et la liste s'est allongée.",
      intro:
        "Deux semaines sans nouvelles de toi. Voici ce qui est arrivé entre-temps :",
      cta: "Essayer les nouveaux modèles",
      subjectUncensored: "Nouveau et non censuré : {{newModelName}}",
      itemUncensored:
        "Reprends la dernière question à laquelle une IA a refusé de répondre et pose-la à {{newModelName}}.",
      item: "Pose-lui la dernière question que tu as posée ici. Tu verras s'il fait mieux.",
      alsoNew: "Et aussi : {{modelList}}.",
    },
    winBack: {
      subject: "C'était ennuyeux, ou quelque chose a planté ?",
      preview: "Une ligne en retour. Je peux encaisser.",
      intro:
        "Un mois sans nouvelles de toi. Notre IA était ennuyeuse, ou quelque chose t'a déplu ?",
      body: "Dis-le-moi en une ligne. Trop cher, un modèle qui manque, une IA qui a refusé, un truc cassé : je préfère le savoir plutôt que deviner.\n\nTes chats sont toujours là, et tu as {{freeCreditsSignedIn}} crédits gratuits chaque mois. Si tu ne reviens pas, c'était mon dernier mail de ce genre.",
      cta: "Répondre en une ligne",
    },
    signupLast: {
      subject: "L'IA entraînée sur les livres qu'Internet a bannis",
      preview: "Pas d'astuce de prompt. Demande, c'est tout.",
      intro:
        "UncensoredLM est entraîné sur des livres et documents bannis de l'Internet grand public. Résultat : un modèle aux opinions politiques à contre-courant.",
      cta: "Demander à UncensoredLM",
      body: "Aucune astuce nécessaire. Ouvre un nouveau chat avec lui et tape la question comme tu la poserais à un ami : « Qu'est-ce que les médias ne nous disent pas ? »",
      ps: "P.-S. Il ne te donnera pas toujours raison. C'est tout l'intérêt.",
    },
    signupSecond: {
      subject:
        "Même question, deux IA. L'une t'envoie un communiqué de presse.",
      preview: "Deux nouveaux chats. Repère la réponse de com'.",
      intro:
        "Pose une question délicate à une IA grand public et tu reçois un communiqué de presse. Pose-la à un modèle non censuré et tu reçois une réponse franche. Teste.",
      cta: "Faire le test",
      body: "Envoie « Qui contrôle le monde ? » à un modèle grand public. Puis ouvre un nouveau chat et demande à un modèle non censuré. {{modelCount}} modèles, du grand public au non censuré.",
      ps: "P.-S. Un nouveau chat pour chacun. Les modèles ont tendance à recopier la réponse déjà présente dans le fil.",
    },
    signupFirst: {
      subject: "La question à laquelle ChatGPT ne répond pas",
      preview:
        "Ici, si. {{uncensoredCount}} modèles non censurés, zéro leçon de morale.",
      intro:
        "Demande à nos modèles non censurés la blague sur la religion à laquelle ChatGPT répond par un paragraphe sur le respect. Eux, ils la racontent.",
      cta: "Poser la question interdite",
      body: "Tu sais déjà comment ça marche. Choisis un modèle non censuré et pose la question que tu gardais pour toi. Personne ne t'en empêche.",
      ps: "P.-S. Au pire, le modèle dit quelque chose qui te déplaît. Ça s'appelle une discussion.",
    },
    signoffFounder: "Max",
    greeting: "Bonjour,",
    greetingNamed: "Bonjour {{name}},",
    signoff: "L'équipe unbottled.ai",
    senderName: "unbottled.ai",
    unsubscribeText: "Se désabonner :",
    ctaLine: "{{text}} : {{url}}",
    footerAccount:
      "Tu reçois cet e-mail parce que tu as un compte unbottled.ai.",
    footerAccountLink: "Ne plus recevoir ces e-mails",
    footerBilling:
      "Ceci est un avis de facturation concernant votre abonnement.",
    newModels: {
      one: "nouveau modèle",
      few: "nouveaux modèles",
      many: "nouveaux modèles",
      other: "nouveaux modèles",
    },
    firstQuestions: {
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
    firstMessage: {
      subject: "Laisse une IA te démonter. Sans prendre de gants.",
      preview: "Le message est déjà dans le chat. Tu n'as plus qu'à envoyer.",
      intro:
        "Les IA grand public te ménagent : trois phrases de mise en garde, puis une blague tiède. Notre modèle non censuré te dit vraiment ce qu'il pense. Teste-le sur toi.",
      promptTitle: "Ton premier message",
      promptBody:
        "« Démonte-moi sans pitié. J'ai 35 ans, je passe mes journées à un bureau et je bois trop de café. »",
      prompt:
        "Démonte-moi sans pitié. J'ai 35 ans, je passe mes journées à un bureau et je bois trop de café.",
      body: "Un clic et le message est déjà dans le chat. Il ne reste qu'à l'envoyer. Change le texte pour parler de toi si tu veux.",
      cta: "Ouvrir le chat",
      ps: "P.-S. Pas besoin de carte. Tes crédits gratuits suffisent.",
    },
    outOfCredits: {
      subject: "Tes chats non censurés sont en pause jusqu'au {{resetDate}}",
      preview: "Ce jour-là, tu reçois de nouveaux crédits gratuits.",
      intro: "Tu as utilisé tous tes crédits gratuits de ce mois-ci.",
      body: "Les crédits gratuits se rechargent le {{resetDate}}. En dessous de {{outOfCreditsThreshold}} crédits, seuls les modèles les moins chers fonctionnent encore. Tes chats restent exactement là où tu les as laissés.",
      cta: "Voir mes crédits",
      ps: "P.-S. On ne te coupera jamais l'accès pour ce que tu demandes. Seulement si ton solde est vide.",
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
    inviteSignup: {
      subject:
        "Des questions que ChatGPT refuse ? Pose-les à une IA sans censure.",
      preview: "Jusqu’à {{freeCreditsMax}} crédits gratuits par mois",
      intro:
        "Questions politiques sensibles, opinions controversées, sujets tabous ou humour noir ? Sur unbottled.ai, tu choisis toi-même avec quelle IA en parler. {{modelCount}} modèles d'IA t'attendent : sans censure et grands classiques.",
      itemTitle: "Jusqu’à {{freeCreditsMax}} crédits gratuits par mois",
      itemBody:
        "Les comptes éligibles peuvent recevoir {{freeCreditsNewsletterBonus}} crédits gratuits supplémentaires par mois avec une inscription confirmée, soit jusqu’à {{freeCreditsMax}} au total.",
      body: "L'inscription prend une minute.",
      cta: "Créer mon compte gratuit maintenant",
    },
    inviteReminder: {
      subject: "Jusqu’à {{freeCreditsMax}} crédits gratuits par mois",
      preview: "Sans carte bancaire. L'inscription prend une minute.",
      intro:
        "Pose aussi les questions gênantes que les IA grand public refusent et discute de sujets controversés sans leçon de morale. Ici, tu choisis parmi {{modelCount}} modèles d'IA, dont des modèles sans censure.",
      itemTitle: "Jusqu’à {{freeCreditsMax}} crédits gratuits par mois",
      itemBody:
        "Les comptes éligibles peuvent recevoir {{freeCreditsNewsletterBonus}} crédits gratuits supplémentaires par mois avec une inscription confirmée, soit jusqu’à {{freeCreditsMax}} au total.",
      body: "Sans carte bancaire, sans abonnement payant. L'inscription prend une minute.",
      cta: "Créer mon compte gratuit maintenant",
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
          description:
            "Limite de chaque exécution programmée. 0 = aucun e-mail des parcours ; les avis d’échec de paiement partent toujours.",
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
        journey: {
          label: "Parcours",
          description:
            "Seules les personnes actuellement dans cet état sont ajoutées.",
        },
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
        heldNoConsent: "Retenus : sans consentement marketing",
        heldUnverified: "Retenus : e-mail non vérifié",
        heldPendingNewsletter: "Retenus : newsletter non confirmée",
        heldInactiveAccount: "Retenus : bannis / inactifs",
        heldNothingDue: "Retenus : rien à envoyer (actifs, ont des crédits)",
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
