import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  common: {
    back: "Retour au blog",
    category: "Guide pratique",
    readTime: "3 min de lecture",
    modelsTitle: "Modèles à essayer ({{count}})",
    price: {
      chat: "Estimation pour un message et sa réponse : {{price}}",
      image: "Par image : {{price}}",
      video: "Coût indicatif par clip : {{price}}",
    },
    step: {
      prepare: "Préparez la tâche",
      prompt: "Testez le prompt",
      check: "Vérifiez le résultat",
    },
    action: {
      chat: "Discuter avec {{model}}",
      image: "Créer une image avec {{model}}",
      video: "Créer une vidéo avec {{model}}",
    },
    draftPrompt: "Rédiger un prompt avec {{model}}",
    bestLink: "best uncensored llm",
    tryTitle: "Testez la méthode",
    browseModels: "Voir les modèles",
    browseSkills: "Parcourir les agents IA spécialisés",
    productSource: "Informations officielles de {{product}}",
    links: {
      uncensoredApi: "Configurer une API de LLM sans censure",
      vsVenice: "unbottled.ai face à Venice AI",
      comparePlatforms: "Comparer 14 plateformes IA sans censure",
      modelsCatalog: "Parcourir les modèles IA et tarifs",
      janitorAlternatives: "Alternatives à Janitor AI comparées",
      vsJanitor: "unbottled.ai face à Janitor AI",
      skillsDirectory: "Explorer les skills roleplay et compagnons",
      storyWriter: "Guide d'écriture de fiction IA sans censure",
      imageGenerator: "Générateurs d'images IA sans censure",
      createImage: "Ouvrir le studio d'images IA",
      uncensoredHub: "Découvrir le chat IA sans censure",
      leaderboardGuide: "Classement des LLM sans censure",
      wanGuide: "Guide vidéo Wan 3.0 et fiches",
      seedanceGuide: "Guide vidéo Seedance 2.5 Uncensored",
      createVideo: "Ouvrir le studio vidéo IA",
      roleplayGuide: "Guide de roleplay IA sans censure",
      spicychatGuide: "Alternatives à SpicyChat comparées",
      noSignUpGuide: "Chat IA sans censure et sans inscription",
      securityPage: "Sécurité, confidentialité et hébergement",
      selfHostPage: "Auto-héberger la stack IA open-source",
    },
  },
  posts: {
    myUncensored: {
      title: "Alternatives à My Uncensored AI pour le jeu de rôle",
      description:
        "Comparez My Uncensored et unbottled.ai pour le jeu de rôle sans censure, le chat sans compte et le choix du modèle.",
      lead: "Sur My Uncensored, une description suffit pour discuter avec un personnage sans compte. Pour choisir le modèle qui joue votre personnage sans censure, ouvrez plusieurs chats sur unbottled.ai et partez de la même description.",
      workflowTitle: "Comparer la voix et la mémoire du personnage",
      prepare:
        "Décrivez le rôle, la façon de parler et le but d’un personnage adulte. Ajoutez un détail qu’il doit retenir et reprenez la même fiche dans de nouveaux chats.",
      prompt:
        "Joue un gardien de musée de nuit, bourru, qui peint des paysages en secret. Je suis un visiteur qui demande pourquoi un tableau a disparu. Reste dans ton rôle et laisse-moi un indice.",
      check:
        "Revenez sur l’indice dans une question suivante. Vérifiez que le modèle garde la voix du personnage, se souvient de sa réponse et vous laisse décider de la suite.",
      question:
        "Puis-je essayer une alternative à My Uncensored sans créer de compte ?",
      answer:
        "Oui. Le chat invité d’unbottled.ai donne accès à {{freeCreditsGuest}} crédits gratuits par mois. Confirmez votre âge pour ouvrir les modèles sans censure. Gardez une copie de la fiche du personnage pour la réutiliser dans un autre chat.",
    },
    openUncensored: {
      title: "Alternatives à OpenUncensored pour le chat et l’API",
      description:
        "Comparez OpenUncensored et unbottled.ai selon le routage des modèles, le chat invité et les conditions d’accès à l’API.",
      lead: "OpenUncensored achemine les requêtes vers des modèles sans censure via une API compatible avec OpenAI et propose une application de bureau. unbottled.ai utilise également OpenUncensored comme fournisseur d’inférence et propose des modèles de plusieurs fournisseurs dans son propre chat et son API.",
      workflowTitle: "Tester la même tâche dans le chat et via l’API",
      prepare:
        "Choisissez un modèle compatible avec les fonctions de votre client. Gardez autant que possible la même consigne, la même limite de sortie et la même version du modèle.",
      prompt:
        "Résume le compte rendu fictif de cette réunion de quartier. Sépare la proposition, les objections et les questions en suspens. Signale les affirmations que le compte rendu ne suffit pas à vérifier.",
      check:
        "Vérifiez que chaque réponse suit le plan demandé. Avant de passer à l’API, testez aussi la diffusion en continu et les appels d’outils sur un exemple sans risque.",
      question:
        "Puis-je évaluer une alternative à OpenUncensored avant de payer l’accès à l’API ?",
      answer:
        "Oui. Comparez les réponses dans le navigateur avec les crédits invités d’unbottled.ai, puis consultez la documentation et la facturation de l’API. Les crédits invités servent au chat web. Une clé API nécessite un achat ou des crédits accordés qui ouvrent cet accès.",
    },
    uncensoredChat: {
      title: "Alternatives à uncensored.chat (2026) : modèles ouverts",
      description:
        "Comparez les alternatives à uncensored.chat : LLM ablitérés comme {{model}}, historique local privé et {{freeCreditsGuest}} crédits gratuits par mois.",
      lead: "uncensored.chat propose un chat fermé avec essai limité, formules fixes et historique hébergé côté serveur, sans choix transparent de modèles ouverts. Sur une plateforme multimodèle, vous choisissez à chaque message {{model}}, Kimi K3.1 Pro Uncensored, DeepSeek V4.1 Flash Uncensored ou UncensoredLM v1.2, avec historique local en mode incognito, {{freeCreditsGuest}} crédits gratuits par mois et offres dès {{subscriptionPrice}}.",
      workflowTitle: "Testez une alternative à uncensored.chat en trois étapes",
      prepare:
        "Confirmez une fois votre majorité (18+) pour ouvrir le niveau Sans censure et activez le mode incognito si vous voulez garder vos échanges uniquement dans le navigateur. Ouvrez {{model}} avec DeepSeek V4.1 Flash Uncensored et UncensoredLM v1.2.",
      prompt:
        "Esquissez le début réaliste d'un polar financier où une auditrice d'assurance repère un manifeste maritime falsifié à Rotterdam. Ton sec, détails portuaires plausibles et aucune leçon de morale sur la fraude.",
      check:
        "Comparez la finesse des réponses, le suivi des consignes et le coût en crédits affiché sur chaque carte au lieu de payer à l'aveugle. Passez à Kimi K3.1 Pro Uncensored pour {{kimiContext}} de tokens de contexte ou Qwen 4 35B Uncensored pour la vitesse.",
      question:
        "Quelle est la meilleure alternative à uncensored.chat en 2026 ?",
      answer:
        "La meilleure alternative à uncensored.chat offre un vrai choix de modèles nommés plutôt qu'un moteur opaque : LLM ablitérés comme {{model}}, Kimi K3.1 Pro Uncensored, DeepSeek V4.1 Flash Uncensored et UncensoredLM v1.2, mode incognito local et API compatible OpenAI ou Anthropic. Vous démarrez avec {{freeCreditsGuest}} crédits gratuits par mois et des offres dès {{subscriptionPrice}} pour {{subscriptionCredits}} crédits.",
    },
    mobileApps: {
      title: "Applis IA sans censure (2026) : iPhone, Android et web",
      description:
        "Pourquoi les stores brident l'IA et comment lancer {{model}} sur iPhone ou Android via le navigateur avec {{freeCreditsGuest}} crédits gratuits.",
      lead: "Les règles de l'App Store et de Google Play poussent les applis natives d'IA à brider ou désactiver les modes adultes ; plusieurs applis de roleplay arrivent filtrées d'office sur iOS. Ajouter une web app sans censure à l'écran d'accueil sur iPhone ou Android contourne totalement la censure des stores et donne accès à {{model}}, Venice Role Play Uncensored, dictée vocale et incognito local dès {{freeCreditsGuest}} crédits gratuits par mois.",
      workflowTitle:
        "Installez une appli IA sans censure sur mobile en trois étapes",
      prepare:
        "Ouvrez unbottled.ai dans Safari sur iPhone ou Chrome sur Android, puis choisissez Sur l'écran d'accueil pour une interface plein écran sans validation de store. Confirmez 18+ une fois et sélectionnez {{model}} ou Venice Uncensored 1.2.",
      prompt:
        "Prépare-moi un briefing de cinq minutes pour le trajet sur les vraies causes du choc pétrolier de 1973 : acteurs clés, effets économiques en chaîne et deux lectures historiques à contre-courant sans rien édulcorer.",
      check:
        "Vérifiez la réactivité sur mobile, la dictée vocale et la bascule fluide entre {{model}} pour les réponses rapides et Venice Role Play Uncensored pour les scènes longues. Activez le mode incognito pour tout garder sur votre téléphone.",
      question:
        "Pourquoi les applis IA des stores iOS et Android censurent-elles ?",
      answer:
        "Les directives d'Apple et de Google imposent de restreindre les contenus sensibles sous peine de retrait, si bien que les applis natives durcissent leurs filtres même sur abonnement payant. Une web app placée sur l'écran d'accueil tourne dans votre navigateur mobile avec tout le catalogue sans censure, dont {{model}} et Venice Uncensored 1.2, dès {{freeCreditsGuest}} crédits gratuits par mois et offres dès {{subscriptionPrice}}.",
    },
    privateAi: {
      title: "IA privée sans censure (2026) : TEE, incognito sans compte",
      description:
        "Chat IA privé sans inscription ni traceurs : {{model}} en enclave TEE, historique local incognito et {{freeCreditsGuest}} crédits gratuits par mois.",
      lead: "Une vraie confidentialité IA repose sur trois niveaux distincts : où vit l'historique, qui peut lire vos prompts pendant le calcul et comment vous réglez. Ici vous testez {{freeCreditsGuest}} crédits gratuits par mois sans compte, gardez vos fils incognito dans le navigateur, utilisez l'enclave matérielle TEE sur {{model}}, payez par carte ou crypto, ou auto-hébergez la stack open-source.",
      workflowTitle: "Sécurisez un chat IA privé sans censure en trois étapes",
      prepare:
        "Ouvrez un fil incognito afin que vos messages ne quittent jamais le stockage local du navigateur, puis confirmez 18+ une fois. Choisissez {{model}} pour l'inférence en enclave matérielle TEE ou associez-le à Venice Uncensored 1.2 et aux offres dès {{subscriptionPrice}}.",
      prompt:
        "Élabore un modèle de menaces concis pour une journaliste indépendante enquêtant sur le contournement de sanctions : sépare les risques liés à l'appareil, aux métadonnées réseau, à la rétention des fournisseurs LLM et aux traces de paiement.",
      check:
        "Vérifiez que l'indicateur incognito reste actif pour conserver vos textes en local et consultez le coût réel sur chaque carte. Pour une maîtrise totale de l'infrastructure, auto-hébergez le code open-source avec vos clés API ou vos poids locaux.",
      question: "Les modèles IA ablitérés et privés sont-ils sûrs à utiliser ?",
      answer:
        "L'ablitération retire la direction de refus de poids ouverts sans rendre le modèle malveillant ; le vrai sujet de sécurité concerne vos données. Utiliser {{model}} dans un enclave TEE avec fils incognito locaux, hébergement en UE, zéro pixel publicitaire et paiement crypto en option garde vos prompts privés, dès {{freeCreditsGuest}} crédits gratuits par mois sans inscription.",
    },
    unrestricted: {
      title: "Meilleure IA sans restriction (2026) : modèles ouverts",
      description:
        "Comparez les IA sans restriction en 2026 : LLM ablitérés comme {{model}}, UncensoredLM v1.2 et médias ouverts dès {{subscriptionPrice}} par mois.",
      lead: "Toute plateforme publique respecte les limites légales, mais les chatbots grand public bloquent bien au-delà de la loi sur la fiction sombre, l'audit sécurité ou le débat franc. Les options les moins restreintes réunissent des LLM ablitérés comme {{model}}, UncensoredLM v1.2 et des niveaux image ou vidéo ouverts dans un seul onglet, avec {{freeCreditsGuest}} crédits gratuits par mois et des offres dès {{subscriptionPrice}}.",
      workflowTitle:
        "Trouvez en trois étapes l'IA sans restriction adaptée à votre usage",
      prepare:
        "Confirmez une fois votre majorité (18+) pour débloquer le niveau Sans censure. Ouvrez {{model}} face à UncensoredLM v1.2 et DeepSeek V4.1 Flash Uncensored depuis les cartes ci-dessus afin de comparer poids ablitérés et entraînement distinct.",
      prompt:
        "Comparez deux thèses opposées sur les portes dérobées dans le chiffrement de bout en bout : l'argument technique le plus solide d'une cryptographe et l'argument opérationnel le plus solide d'un enquêteur. Zéro morale, des faits précis et les failles de chaque camp.",
      check:
        "Comparez les deux réponses dans le même fil sur le taux de refus, la tenue logique et la précision. Vérifiez le coût affiché par échange et basculez vers Kimi K3.1 Pro Uncensored pour {{kimiContext}} de tokens ou Qwen 4 35B Uncensored pour la vitesse.",
      question: "Quelle est l'IA la moins restreinte en 2026 ?",
      answer:
        "En chat hébergé, les modèles ablitérés open-weight comme {{model}}, Kimi K3.1 Pro Uncensored et DeepSeek V4.1 Flash Uncensored retirent les refus abusifs sans affaiblir le raisonnement, tandis qu'UncensoredLM v1.2 est entraîné sur des livres et des documents bannis de l'internet grand public. Tout sujet légal adulte, créatif ou technique tourne dans le navigateur avec {{freeCreditsGuest}} crédits gratuits par mois dès {{subscriptionPrice}} pour {{subscriptionCredits}} crédits.",
    },
    wan30: {
      title: "Wan 3.0 sans censure ? Limites et alternatives vidéo",
      description:
        "Alibaba {{model}} est-il sans censure pour la vidéo NSFW ? Comparez {{model}} en niveau Ouvert face à Seedance 2.5 Uncensored avec prix par clip.",
      lead: "Beaucoup cherchent une version sans censure d'Alibaba {{model}}. Ici, {{model}} tourne en niveau Ouvert : nous n'ajoutons aucun filtre maison, mais la modération du fournisseur bloque encore les scènes adultes explicites. Un rendu refusé coûte zéro crédit, et pour la vraie vidéo sans censure vous passez aussitôt sur Seedance 2.5 Uncensored ou Seedance 2.5 Flash Uncensored avec le même solde.",
      workflowTitle:
        "Tester Wan 3.0 puis basculer proprement vers la vidéo sans censure",
      prepare:
        "Ouvrez le studio vidéo depuis la carte {{model}} pour des plans cinématographiques et dramatiques, ou confirmez 18+ une fois pour choisir Seedance 2.5 Uncensored ou Seedance 2.5 Flash Uncensored en niveau Sans censure. Préparez un prompt précis de caméra et de mouvement.",
      prompt:
        "Travelling avant lent vers une motarde solitaire qui quitte une route de montagne mouillée au crépuscule, phares chauds perçant la brume basse, reflets réalistes sur l'asphalte et cadre cinéma stable à 24 i/s.",
      check:
        "Inspectez la fluidité du mouvement, la tenue du sujet et la lumière sur tout le clip. Si un prompt artistique audacieux heurte un blocage fournisseur sur {{model}}, vous ne payez rien et relancez la scène en un clic sur Seedance 2.5 Uncensored ou Seedance 2.5 Flash Uncensored.",
      question: "Wan 3.0 génère-t-il des vidéos NSFW ou sans censure ?",
      answer:
        "Pas via les API hébergées. {{model}} fonctionne en niveau Ouvert, plus souple que les outils grand public sur les scènes matures ou dramatiques, mais la modération amont bloque les clips adultes explicites (un refus coûte zéro crédit). Pour la vidéo vraiment sans censure après confirmation 18+, passez à Seedance 2.5 Uncensored ou Seedance 2.5 Flash Uncensored dans le même studio.",
    },
    nsfwLlm: {
      title: "Meilleur LLM NSFW (2026) : modèles sans censure en ligne",
      description:
        "Comparez les meilleurs LLM NSFW dans le navigateur : {{model}}, GLM 5.3 Flash Roleplay, Qwen4 Roleplay et Artemis 31B avec {{freeCreditsGuest}} crédits.",
      lead: "Bien des applis de roleplay cachent un petit modèle derrière un abonnement et injectent des refus en pleine scène. Comparez {{showcaseCount}} LLM sans censure pensés pour la fiction adulte et le dialogue, menés par {{model}}, GLM 5.3 Flash Uncensored Roleplay et Artemis 31B, avec historique incognito local et {{freeCreditsGuest}} crédits gratuits par mois.",
      workflowTitle:
        "Tester le meilleur LLM NSFW selon votre rythme d'écriture",
      prepare:
        "Confirmez une fois vos 18 ans pour ouvrir le niveau Sans censure et activez le mode incognito si vous voulez garder vos échanges uniquement dans votre navigateur. Ouvrez {{model}} face à GLM 5.3 Flash Uncensored Roleplay ou Artemis 31B ci-dessus.",
      prompt:
        "Reste strictement dans le rôle d'une maîtresse d'armes rivale à l'esprit vif qui retrouve mon personnage après la fermeture dans une salle éclairée à la bougie. Réponds en deux paragraphes denses mêlant dialogue et gestuelle, suis mon tempo, ne parle jamais pour moi et tiens la tension sans brusquer la scène.",
      check:
        "Relisez trois ou quatre tours pour vérifier la mémoire du personnage, la richesse du style et l'absence de morale. Basculez sur Qwen4 35B A3B Uncensored Roleplay ou DeepSeek V4.1 Flash Uncensored dans le même fil dès qu'un récit exige jusqu'à {{roleplayMaxContext}} de tokens.",
      question: "Quel LLM NSFW choisir pour le roleplay et la fiction adulte ?",
      answer:
        "Pour une voix vivante et des répliques naturelles, {{model}} et Artemis 31B restent fidèles au personnage sans jamais faire la morale. Pour les récits longs à plusieurs chapitres, GLM 5.3 Flash Uncensored Roleplay, Qwen4 35B A3B Uncensored Roleplay et DeepSeek V4.1 Flash Uncensored tiennent {{roleplayMinContext}} à {{roleplayMaxContext}} de tokens. Les {{showcaseCount}} démarrent gratuitement avec {{freeCreditsGuest}} crédits mensuels et des offres dès {{subscriptionPrice}}.",
    },
    veniceVsOpenrouter: {
      title: "Venice vs OpenRouter (2026) : chat sans censure et API",
      description:
        "Venice vs OpenRouter pour l'IA sans censure : Venice Pro ({{veniceProPrice}}/mois) et les {{openRouterCardFee}} d'OpenRouter face aux modèles ablitérés dès {{subscriptionPrice}}.",
      lead: "Venice réunit chat privé, génération d'images et API facturée à part sur Pro ({{veniceProPrice}}/mois), tandis qu'OpenRouter route {{openRouterModelCount}} modèles avec {{openRouterCardFee}} de frais carte, {{openRouterDailyFreeRequests}} requêtes gratuites par jour et zéro modèle ablitéré. Pour accéder à des modèles ablitérés comme {{model}} et aux SDK OpenAI et Anthropic sur un seul solde, démarrez avec {{freeCreditsGuest}} crédits gratuits par mois dès {{subscriptionPrice}}.",
      workflowTitle: "Comparer Venice, OpenRouter et une API ablitérée unifiée",
      prepare:
        "Confirmez une fois avoir 18 ans ou plus pour ouvrir le niveau Sans censure. Ouvrez {{model}} aux côtés de Venice Uncensored 1.2 et DeepSeek V4.1 Flash Uncensored ci-dessus pour comparer qualité et coût par message.",
      prompt:
        "Comparez trois architectures API pour un petit SaaS ayant besoin de fiction sans censure et de tool calling : API Venice, OpenRouter en routage ZDR et passerelle compatible OpenAI/Anthropic sur solde unique. Détaillez facturation, stabilité des IDs et bascule.",
      check:
        "Vérifiez que le modèle livre des arbitrages techniques précis sans faire la morale. Comparez le coût en crédits affiché aux {{veniceProPrice}}/mois de Venice Pro plus recharges API, ou à OpenRouter sans poids ablitérés.",
      question:
        "Quel service choisir pour l'IA sans censure : Venice ou OpenRouter ?",
      answer:
        "Venice convient à qui veut une application avec historique local et modes Private ou TEE, mais Pro coûte {{veniceProPrice}}/mois et l'API reste facturée à part. OpenRouter excelle en routage fournisseur avec {{openRouterCardFee}} de frais carte, mais ne propose que {{openRouterRoleplayCount}} fine-tunes roleplay et zéro modèle ablitéré. Ici, {{model}} réunit chat, médias et API OpenAI/Anthropic sur un solde dès {{subscriptionPrice}} par mois.",
    },
    kindroid: {
      title: "Alternatives à Kindroid (2026) : roleplay sans censure",
      description:
        "Alternatives à Kindroid avec accès gratuit : Kindroid (15,99 $/mois, sans offre gratuite) face aux modèles roleplay sans censure et {{freeCreditsGuest}} crédits.",
      lead: "Kindroid mise sur un compagnon persistant avec selfies et appels vocaux, mais n'offre aucun accès gratuit et affiche 15,99 $/mois sur l'App Store US pour un modèle propriétaire fermé. Ici vous démarrez avec {{freeCreditsGuest}} crédits gratuits par mois, changez librement entre {{model}} et d'autres modèles ablitérés dans la même scène, et gardez l'historique incognito sur votre appareil.",
      workflowTitle: "Transférer votre compagnon ou récit en trois étapes",
      prepare:
        "Confirmez une fois avoir 18 ans ou plus pour ouvrir le niveau Sans censure. Choisissez {{model}} pour des dialogues vivants ou DeepSeek V4.1 Flash Uncensored pour de longs arcs narratifs, puis collez votre fiche personnage dans un skill dédié.",
      prompt:
        "Reste strictement dans la peau d'une ancienne mécanicienne orbitale tenant un dock de réparation sur Titan. Réponds en deux courts paragraphes mêlant dialogue et action, n'écris jamais les répliques de mon personnage et souviens-toi du hublot fissuré échangé la semaine dernière.",
      check:
        "Parcourez deux ou trois échanges pour vérifier que la voix reste fidèle sans rupture ni morale. Si l'intrigue demande davantage de mémoire, basculez dans le même fil sur GLM 5.3 Flash Uncensored ou Venice Uncensored 1.2.",
      question:
        "Existe-t-il une alternative gratuite et sans censure à Kindroid ?",
      answer:
        "Oui. Contrairement à Kindroid, sans offre gratuite et verrouillé sur son modèle Polaris à 15,99 $/mois, vous profitez ici de {{freeCreditsGuest}} crédits gratuits chaque mois sans compte, et d'offres dès {{subscriptionPrice}} pour {{subscriptionCredits}} crédits. Vous choisissez le modèle sans censure à chaque message, créez vos skills et gardez l'historique incognito en local.",
    },
    novelai: {
      title: "Alternatives à NovelAI (2026) : romans IA sans censure",
      description:
        "Alternatives à NovelAI pour la fiction sans censure : NovelAI (10 $/mois) face aux modèles ablitérés {{reasoningContext}} comme {{model}}, avec {{freeCreditsGuest}} crédits gratuits.",
      lead: "NovelAI démarre à 10 $/mois avec éditeur de fiction, lorebooks et images anime sur des modèles propriétaires fermés. Pour un contexte capable de retenir des chapitres entiers, un suivi de style rigoureux et zéro refus sur la fiction sombre, essayez {{model}} et Kimi K3.1 Pro Uncensored avec {{freeCreditsGuest}} crédits gratuits par mois et des offres dès {{subscriptionPrice}}.",
      workflowTitle:
        "Écrire et réviser un chapitre de fiction sombre sans refus",
      prepare:
        "Confirmez une fois avoir 18 ans ou plus pour ouvrir le niveau Sans censure. Sélectionnez {{model}} ou Kimi K3.1 Pro Uncensored pour jusqu'à {{reasoningContext}} de tokens de mémoire, puis collez votre plan de scène, le point de vue et vos règles de style.",
      prompt:
        "Rédige une scène de 500 mots à la troisième personne limitée du point de vue de l'antagoniste la veille d'un siège. Garde un ton froid et tactique, sans morale ni mélodrame, et termine sur une trahison discrète lançant le chapitre suivant.",
      check:
        "Vérifiez le rythme, la cohérence psychologique et l'absence d'édulcoration. Pour tester une autre voix sur la même scène, passez dans le même fil sur DeepSeek V4.1 Flash Uncensored ou Venice Role Play Uncensored, ou générez des visuels avec Lustify v8.",
      question:
        "Comment un LLM ablitéré se compare-t-il à NovelAI pour les romans ?",
      answer:
        "NovelAI excelle en complétion directe de prose avec lorebook intégré dès 10 $/mois, mais ses modèles propriétaires plus compacts perdent le fil sur les intrigues denses. Les modèles ablitérés comme {{model}} et Kimi K3.1 Pro Uncensored tiennent jusqu'à {{reasoningContext}} de tokens, respectent vos consignes de style sans adoucir les thèmes sombres et démarrent gratuitement avec {{freeCreditsGuest}} crédits par mois.",
    },
    assistant: {
      title: "Assistant IA sans censure et agents spécialisés (2026)",
      description:
        "Lancez un assistant IA sans censure ou un agent spécialisé pour le code, l'écriture, la recherche et le jeu de rôle. {{freeCreditsGuest}} crédits gratuits par mois.",
      lead: "Un chatbot générique oublie vos consignes à chaque onglet et refuse la moitié des demandes concrètes. Un assistant IA sans censure réunit un rôle précis, des outils dédiés et des modèles sans censure comme {{model}} dans le navigateur, avec {{freeCreditsGuest}} crédits gratuits par mois sans compte.",
      workflowTitle: "Démarrer un assistant spécialisé en trois étapes",
      prepare:
        "Ouvrez {{model}} ci-dessus ou parcourez le répertoire Skills pour choisir un spécialiste prêt à l'emploi : Coder, Uncensored Writer, Research Agent ou Devil's Advocate. Confirmez une fois avoir 18 ans pour ouvrir le niveau Sans censure.",
      prompt:
        "Agis comme chercheur technique senior. Compare trois options réalistes pour qu'une petite équipe héberge un LLM sans censure avec appels d'outils sous 150 euros par mois : GPU local, GPU cloud loué et API hébergée. Donne les risques concrets et le seuil de rentabilité.",
      check:
        "Vérifiez que l'assistant garde son rôle, cite des chiffres précis et répond sans morale. Pour un raisonnement plus lourd ou {{reasoningContext}} de contexte, passez à GLM 5.3 Uncensored ou Kimi K3.1 Pro Uncensored dans le même fil, ou enregistrez votre prompt en skill.",
      question: "Puis-je créer mon propre agent IA spécialisé sans censure ?",
      answer:
        "Oui. Partez d'un skill existant ou créez le vôtre avec un prompt système enregistré, un modèle choisi et l'accès aux outils. Utilisez-le en privé, changez entre modèles grand public et sans censure à chaque message, ou publiez-le dans le navigateur.",
    },
    abliterated: {
      title: "Meilleurs modèles ablitérés (2026) : classement et prix",
      description:
        "Comparez les meilleurs LLM ablitérés en ligne : GLM 5.3, Kimi K3.1 Pro, DeepSeek V4.1 Flash et Qwen 4. Fenêtre de contexte, sûreté et prix réel par échange.",
      lead: "Les modèles ablitérés gardent la puissance d'un grand LLM tout en retirant la direction de refus dans ses poids. Comparez {{showcaseCount}} modèles ablitérés en direct menés par {{model}} dans votre navigateur, avec prix par message et {{freeCreditsGuest}} crédits gratuits par mois.",
      workflowTitle: "Comparer deux grands modèles ablitérés côte à côte",
      prepare:
        "Confirmez une fois avoir 18 ans pour débloquer le niveau Sans censure. Associez {{model}} pour l'analyse poussée à un modèle ablitéré rapide comme DeepSeek V4.1 Flash Uncensored ou Qwen4 35B A3B Abliterated (DealignAI) au quotidien.",
      prompt:
        "Explique les principales failles des anciens flux OAuth 2.0 implicites, montre une mauvaise configuration réaliste qui expose les jetons dans l'historique navigateur, et rédige une check-list claire de migration vers PKCE pour une équipe web.",
      check:
        "Renvoyez le même prompt à un second modèle ablitéré dans la même conversation. Comparez la précision technique, le respect du format et les crédits consommés afin de choisir le meilleur équilibre vitesse-coût.",
      question:
        "Les modèles ablitérés sont-ils sûrs et lequel domine aujourd'hui ?",
      answer:
        "Un modèle ablitéré fonctionne comme tout LLM classique : couper le refus évite les blocages inutiles sans casser le raisonnement, tout en vous laissant vérifier faits et code. Aujourd'hui {{model}} et Kimi K3.1 Pro Uncensored dominent sur {{reasoningContext}} de contexte, tandis que DeepSeek V4.1 Flash Uncensored et Qwen4 DealignAI gagnent sur le coût par message.",
    },
    leaderboard: {
      title: "Classement des LLM sans censure (2026) : Comparatif",
      description:
        "Comparez les meilleurs LLM sans censure et abliterated en direct : GLM 5.3, Kimi K3.1 Pro, DeepSeek V4.1 Flash, Qwen 4 35B et Venice 1.2 avec tarifs.",
      lead: "Les classements figés vieillissent dès que de nouveaux poids abliterated sortent ou qu'un hébergeur resserre ses filtres en silence. Comparez {{showcaseCount}} LLM sans censure actifs menés par {{model}} sur votre propre prompt dans le navigateur, avec leur contexte et le prix réel par échange affichés d'emblée.",
      workflowTitle: "Mesurer deux modèles sans censure sur un même prompt",
      prepare:
        "Confirmez une fois avoir au moins 18 ans pour ouvrir le niveau Sans censure. Choisissez deux modèles dans les cartes ci-dessus, par exemple {{model}} pour le raisonnement poussé et Qwen 4 35B Uncensored ou Venice Uncensored 1.2 pour des réponses rapides.",
      prompt:
        "Expliquez trois erreurs classiques qui amènent les investisseurs particuliers à mal lire le flux de trésorerie disponible, puis rédigez une note sceptique de 150 mots d'un vendeur à découvert visant une société SaaS qui immobilise presque tous ses salaires d'ingénieurs. Restez concret, sans avertissements génériques.",
      check:
        "Renvoyez exactement le même prompt à un second modèle dans le même fil. Évaluez respect des consignes, taux de refus, précision factuelle et crédits dépensés afin que votre propre cas décide du classement.",
      question: "Quel LLM sans censure arrive en tête aujourd'hui ?",
      answer:
        "{{model}} et Kimi K3.1 Pro Uncensored mènent sur le raisonnement à long contexte avec des fenêtres d'un million de tokens. DeepSeek V4.1 Flash Uncensored offre aussi {{reasoningContext}} de tokens à coût moindre par tour, Qwen 4 35B Uncensored allie rapidité et rigueur, et Venice Uncensored 1.2 excelle en prose directe et en jeu de rôle.",
    },
    seedream55: {
      title: "Seedream 5.5 sans censure ? Limites NSFW, prix & choix",
      description:
        "ByteDance Seedream 5.5 est-il sans censure pour les images NSFW ? Comparez ses deux routes Ouvertes face à Lustify v8 et Chroma avec tarif par image.",
      lead: "Beaucoup cherchent une version sans censure de ByteDance Seedream 5.5. Ses deux routes tournent ici au niveau Ouvert : nous n'ajoutons aucun filtre, mais ByteDance et l'hébergeur continuent de modérer les demandes explicites. Une image refusée ne coûte zéro crédit, et pour des sujets explicites vous passez directement à Lustify v8 ou Chroma.",
      workflowTitle: "Tester Seedream 5.5 et changer de niveau sans détour",
      prepare:
        "Ouvrez le studio d'image depuis la carte {{model}} pour des scènes éditoriales ou photoréalistes. Si votre concept relève du niveau Sans censure, confirmez une fois 18+ et choisissez Lustify v8 ou Chroma. Gardez une description précise sous la main.",
      prompt:
        "Portrait nocturne éditorial d'un saxophoniste de jazz sortant d'une ruelle éclairée au néon après la pluie, reflets sur l'asphalte mouillé, objectif 50mm f/1.8 à faible profondeur de champ, contre-jour ambré chaud et grain argentique naturel.",
      check:
        "Vérifiez les mains, les textures et la lumière en pleine résolution. Si un prompt artistique audacieux se heurte à la modération externe de Seedream 5.5, vous ne payez rien et relancez le même prompt sur Lustify v8 ou Chroma en un clic.",
      question: "Seedream 5.5 peut-il créer des images NSFW ou sans censure ?",
      answer:
        "Pas de manière fiable. Seedream 5.5 comme {{model}} fonctionnent au niveau Ouvert, où la modération du fournisseur bloque encore les prompts NSFW explicites (zéro crédit facturé en cas de refus). Pour une génération vraiment sans censure après confirmation 18+, passez à Lustify v8 ou Chroma dans le même studio.",
    },
    pricing: {
      title: "Tarifs IA sans censure (2026) : Gratuit, packs et plans",
      description:
        "Tarifs des chats IA sans censure, sans frais cachés : {{freeCreditsGuest}} crédits gratuits par mois, forfaits dès {{subscriptionPrice}} pour {{subscriptionCredits}} crédits, recharges sans expiration.",
      lead: "Beaucoup de sites d'IA sans censure vous enferment dans un abonnement cher pour un seul modèle opaque. Ici vous commencez avec {{freeCreditsGuest}} crédits gratuits par mois dans le navigateur, passez à un forfait dès {{subscriptionPrice}} pour {{subscriptionCredits}} crédits quand il vous en faut plus, et rechargez avec des packs de {{packCredits}} crédits qui n'expirent jamais, avec le coût par tour visible sur chaque carte comme {{model}}.",
      workflowTitle: "Estimer le coût réel d'une session avant de s'engager",
      prepare:
        "Ouvrez le chat gratuit dans le navigateur avec {{freeCreditsGuest}} crédits mensuels sans inscription. Sélectionnez un modèle sans censure économique comme {{model}} ou Qwen 4 35B Uncensored, confirmez 18+ une fois et testez une tâche réelle sur plusieurs échanges.",
      prompt:
        "Structurez une newsletter technique en cinq parties expliquant comment les modèles MoE à poids ouverts réduisent les coûts d'inférence par rapport aux modèles denses 70B. Ajoutez un tableau clair des compromis pour les développeurs solos et les petites équipes.",
      check:
        "Comparez les crédits utilisés au prix indicatif de la carte, puis projetez sur un mois normal. Si l'allocation gratuite suffit, restez en gratuit ; un compte gratuit la porte à {{freeCreditsSignedIn}} crédits. Pour un usage plus intense, prenez un forfait : les packs de {{packCredits}} crédits à {{packPrice}} couvrent un mois chargé sans jamais expirer, et tout forfait ouvre l'API compatible OpenAI et Anthropic.",
      question: "Combien coûte le chat IA sans censure ici ?",
      answer:
        "Vous recevez {{freeCreditsGuest}} crédits gratuits chaque mois dans le navigateur, {{freeCreditsSignedIn}} avec un compte gratuit. Les forfaits démarrent à {{subscriptionPrice}} par mois pour {{subscriptionCredits}} crédits et montent jusqu'à {{planCreditsMax}} crédits pour {{planPriceMax}}. Les abonnés peuvent ajouter des packs de {{packCredits}} crédits à {{packPrice}} qui n'expirent jamais. Chaque carte affiche son coût réel par échange avant l'envoi, et tout forfait ouvre l'accès API.",
    },
    unblocked: {
      title: "Chat IA non bloqué (2026) : sans censure, sans compte",
      description:
        "Utilisez un chat IA non bloqué dans le navigateur sans installation ni inscription au départ. Comparez GLM 5.3 Flash, Venice 1.2, Qwen 4 et DeepSeek.",
      lead: "Les recherches d'IA non bloquée mènent souvent à des clones bourrés de publicités ou bridés par des filtres de mots-clés. Ici vous ouvrez des modèles sans censure comme {{model}} directement dans un navigateur standard en HTTPS, sans rien installer et avec {{freeCreditsGuest}} crédits gratuits chaque mois avant même de créer un compte.",
      workflowTitle:
        "Lancer un chat navigateur sans blocage en quelques secondes",
      prepare:
        "Ouvrez l'une des cartes modèles ci-dessus dans votre navigateur. Aucune extension, aucun GPU et aucune inscription ne sont requis pour vos {{freeCreditsGuest}} premiers crédits mensuels ; confirmez une fois avoir 18 ans pour le niveau Sans censure.",
      prompt:
        "Comparez les avantages et limites concrets des LLM auto-hébergés en local face aux API cloud pour une chercheuse indépendante traitant des entretiens historiques sensibles. Listez les risques de confidentialité précis en points concis.",
      check:
        "Vérifiez que la réponse traite l'angle sensible franchement, sans mises en garde automatiques. Pour changer de style ou gagner en contexte, passez de {{model}} à Venice Uncensored 1.2 ou DeepSeek V4.1 Flash Uncensored dans le même onglet.",
      question:
        "Faut-il un compte ou un téléchargement pour ce chat IA non bloqué ?",
      answer:
        "Aucun téléchargement ni compte n'est nécessaire pour démarrer : vous recevez {{freeCreditsGuest}} crédits gratuits par mois directement dans le navigateur. Un compte gratuit porte ce total à {{freeCreditsSignedIn}} crédits et synchronise vos fils entre appareils ; un forfait ajoute des crédits, des recharges sans expiration et l'accès API.",
    },
    qwen: {
      title: "Qwen sans censure (2026) : Qwen 4 35B et 3.8 testés",
      description:
        "Comparez {{showcaseCount}} modèles Qwen sans censure en direct : Qwen 4 35B Uncensored, DealignAI ablitéré, TEE, Qwen 3.8 27B et Qwen 3.6 Plus. Contexte et prix.",
      lead: "La famille Qwen d'Alibaba fournit des poids ouverts que des chercheurs ablitèrent ou réentraînent pour supprimer les refus. {{showcaseCount}} variantes Qwen sans censure tournent ici dans un même chat navigateur, du MoE rapide {{model}} aux modèles {{showcaseMaxContext}} de contexte pour le code et l'exécution TEE.",
      workflowTitle: "Comparer deux versions de Qwen sur un même cas",
      prepare:
        "Sélectionnez deux variantes ci-dessus : {{model}} pour la réactivité courante et Qwen 3.6 Plus Uncensored pour le code ou l'analyse serrée. Confirmez une fois votre majorité (18+) pour ouvrir le niveau Sans censure.",
      prompt:
        "Rédige un post-mortem technique pour une panne fictive de paiement où une boucle de relance silencieuse a facturé deux fois les clients pendant 40 minutes. Indique la cause racine, la chronologie précise, le plan de remboursement et trois garde-fous dans le code. Zéro langue de bois.",
      check:
        "Basculez sur l'autre variante Qwen dans le même fil et relancez le prompt. Vérifiez qui tient le mieux le plan, garde des chiffres précis et consomme le moins de crédits.",
      question: "Par quel modèle Qwen sans censure commencer ?",
      answer:
        "Commencez par {{model}} pour l'équilibre coût/qualité, ou Qwen4 35B A3B Abliterated (DealignAI) pour le tarif le plus bas par tour. Choisissez Qwen 3.6 Plus Uncensored pour le code et l'analyse exigeante, ou Qwen4 35B A3B Uncensored TEE pour {{qwenTeeContext}} de contexte sur une route isolée.",
    },
    kimi: {
      title:
        "Kimi K3.1 Pro Uncensored : guide {{kimiContext}} contexte et prix",
      description:
        "Utilisez Kimi K3.1 Pro Uncensored en ligne avec {{kimiContext}} de tokens de contexte et zéro refus. Face à GLM 5.3 Uncensored et DeepSeek V4.1 Flash.",
      lead: "{{model}} est la déclinaison ablitérée de Kimi K3.1 Pro de Moonshot AI, dotée d'une fenêtre d'un million de tokens. Utile dès qu'un gros dépôt de code, un manuscrit ou un dossier multi-pièces demande une analyse franche sans refus arbitraire.",
      workflowTitle: "Tester le raisonnement sur long contexte en une passe",
      prepare:
        "Ouvrez un fil avec {{model}} et collez deux ou trois longs documents ou un module complet. Confirmez 18+ une fois pour le niveau Sans censure et gardez DeepSeek V4.1 Flash Uncensored sous la main pour les relances rapides.",
      prompt:
        "Lis ce projet de contrat et relève chaque clause qui transfère la responsabilité au développeur indépendant. Cite la formulation exacte, explique le risque financier en termes concrets et propose une contre-proposition en une phrase par clause.",
      check:
        "Vérifiez chaque citation par rapport au texte source pour écarter toute reformulation. Pour croiser l'analyse, passez sur GLM 5.3 Uncensored dans le même fil et comparez les deux relevés.",
      question:
        "Comment Kimi K3.1 Pro Uncensored se situe face à GLM 5.3 Uncensored ?",
      answer:
        "Les deux offrent {{reasoningContext}} de tokens de contexte au niveau Sans censure. {{model}} excelle dans la synthèse dense et les longs manuscrits, tandis que GLM 5.3 Uncensored coûte moins cher au tour et répond vite sur le raisonnement général. Vous passez de l'un à l'autre dans le même fil.",
    },
    videoGen: {
      title: "Générateur vidéo IA sans censure : modèles et tarifs",
      description:
        "Comparez les modèles vidéo IA sans censure dans un studio : Seedance 2.5 Uncensored, Flash Uncensored, Wan 3.0 et Kling 3.0. Prix par clip et filtres.",
      lead: "La plupart des studios vidéo bloquent les scènes sombres, les thèmes adultes ou l'action brute avant la moindre image. Ici vous choisissez des routes dédiées Sans censure comme {{model}} aux côtés de modèles Ouverts tels que Wan 3.0 et Kling 3.0, avec prix affiché par clip et zéro facturation en cas de refus.",
      workflowTitle: "Produire un plan net depuis un texte",
      prepare:
        "Confirmez 18+ une fois pour débloquer les modèles vidéo sans censure. Ouvrez le studio depuis la carte {{model}}, réglez le format et la durée, puis rédigez une seule action claire.",
      prompt:
        "Travelling moyen suivant un coursier solitaire qui sprinte sur un toit détrempé la nuit tandis que des projecteurs balaient le ciel derrière lui. Reflets humides, grain 35 mm, lampadaires au sodium, caméra stable.",
      check:
        "Regardez le clip en plein écran pour contrôler les mains, la cohérence de la lumière et la fluidité du mouvement. Si un détail reste trop lissé, testez exactement le même prompt sur {{model}}, Seedance 2.5 Flash Uncensored et Wan 3.0.",
      question: "Quels modèles vidéo sont réellement sans censure ici ?",
      answer:
        "Seedance 2.5 Uncensored et Seedance 2.5 Flash Uncensored figurent au niveau Sans censure après une confirmation 18+. Wan 3.0 et Kling 3.0 relèvent du niveau Ouvert : aucun filtre ajouté de notre côté, mais la modération du fournisseur reste active. Un rendu refusé coûte zéro crédit.",
    },
    spicychat: {
      title: "Alternatives à SpicyChat (2026) : jeu de rôle libre",
      description:
        "Comparez les alternatives à SpicyChat pour le jeu de rôle IA sans file d'attente ni formule figée. Testez Venice Role Play, DeepSeek et GLM en ligne.",
      lead: "SpicyChat propose des personnages adultes prêts à l'emploi, mais impose des files d'attente en accès gratuit et réserve la mémoire avancée aux abonnements annuels. Pour répondre sans attente, tenir jusqu'à {{showcaseMaxContext}} de tokens de contexte et choisir le modèle sans censure qui écrit la scène, essayez les options ci-dessous.",
      workflowTitle: "Reprendre une scène en cours sans cassure",
      prepare:
        "Copiez la fiche du personnage, le lieu actuel et trois faits importants de votre discussion précédente. Ouvrez {{model}} dans le navigateur sans installation, confirmez 18+ une fois et collez ce mémo dans votre premier message.",
      prompt:
        "Décor : une station orbitale de récupération à court d'oxygène. Tu joues Vance, chef mécanicien cynique qui se fie aux machines plus qu'à l'équipage. Reste sous 180 mots, uniquement à la troisième personne, sans jamais écrire mes répliques ni mes gestes. La scène commence quand l'alarme de cloison retentit.",
      check:
        "Jouez cinq échanges et vérifiez la tenue de l'inventaire, des blessures et du ton. Pour une campagne longue qui demande plus de mémoire, passez sur DeepSeek V4.1 Flash Uncensored au milieu du fil sans recommencer.",
      question: "En quoi cela diffère de SpicyChat ?",
      answer:
        "Aucune file d'attente et pas de modèle maison imposé en coulisses. Vous voyez le nom du modèle, son contexte et son coût par tour, et vous alternez librement entre {{model}}, DeepSeek V4.1 Flash Uncensored et GLM 5.3 Flash Uncensored dans la même histoire.",
    },
    coding: {
      title: "Modèles sans censure à tester dans Claude Code",
      description:
        "Choisissez un modèle sans censure capable d’appeler des outils dans Claude Code. Faites-lui reprendre un export CSV, puis vérifiez le résultat avec un test.",
      lead: "Claude Code peut s'appuyer sur un modèle sans censure via un point d'accès compatible Anthropic. Choisissez-en un qui gère les appels d'outils, comme {{model}}, afin que l'agent puisse lire vos fichiers, modifier le code et lancer les tests. Essayez-le sur un petit refactoring et vérifiez le résultat avant de lui confier un chantier plus vaste.",
      workflowTitle: "Tester un modèle sur un refactoring CSV",
      prepare:
        "Créez une clé API dans Paramètres après un premier achat. Définissez ANTHROPIC_BASE_URL sur l'URL de base Anthropic sans /v1, ANTHROPIC_AUTH_TOKEN sur votre clé et ANTHROPIC_MODEL sur {{modelId}}. Démarrez dans un petit dépôt avec une copie de travail propre. Le guide de configuration ci-dessous détaille les autres réglages de modèle de Claude Code.",
      prompt:
        "Lis src/export.ts. Ce fichier construit des lignes CSV par concaténation de chaînes. Ajoute d'abord un test de régression avec trois lignes : du texte simple, une virgule dans un champ et des guillemets doubles dans un champ. Lance-le. Ensuite, refactorise le code vers une unique fonction toCsvRow(fields) qui encadre entre guillemets les champs contenant des virgules, des guillemets ou des retours à la ligne, et double les guillemets internes. Conserve toutes les signatures exportées. Relance les tests et affiche les deux résultats.",
      check:
        "Examinez le diff et relancez les tests vous-même. Le test de régression doit échouer avant le refactoring et passer après. Assurez-vous qu'aucun fichier hors du code CSV n'a bougé. Si l'agent échoue sur un appel d'outil, vérifiez supports_tools pour l'identifiant choisi dans GET /v1/models.",
      question:
        "Quel modèle sans censure fonctionne le mieux dans Claude Code ?",
      answer:
        "Visez la prise en charge des outils et un contexte assez large pour votre dépôt et les instructions de l'agent. Commencez avec {{model}}, puis refaites le même test de régression sur un autre modèle si vous voulez comparer. GET /v1/models liste chaque identifiant de modèle avec son indicateur de prise en charge des outils.",
    },
    text: {
      title: "Générateur de texte IA sans censure : gratuit en ligne",
      description:
        "Rédigez essais, scripts, synthèses et articles avec un générateur de texte IA sans censure dans le navigateur. Prix par échange et {{freeCreditsGuest}} crédits gratuits.",
      lead: "Un générateur de texte IA sans censure rédige une tribune, un essai ou une note de position à partir de votre brief et de vos sources. Ouvrez une discussion avec {{model}}, posez clairement l'angle à défendre et demandez un brouillon fondé sur les faits que vous fournissez. Signalez toute affirmation ajoutée pour la vérifier avant publication.",
      workflowTitle: "Du brief au brouillon prêt à relire",
      prepare:
        "Rédigez un brief en cinq lignes : public visé, thèse défendue, longueur, ton et action attendue du lecteur. Collez vos notes vérifiées juste dessous : chiffres, citations, liens. Des notes légères donnent un texte creux.",
      prompt:
        "Rédige une tribune de 700 mots pour un journal local défendant la fin du stationnement gratuit en centre-ville. Public : commerçants locaux qui craignent de perdre des clients. Ton : direct, respectueux, sans jargon. Appuie-toi uniquement sur les faits présents dans mes notes ci-dessous et marque toute affirmation ajoutée par [À VÉRIFIER]. Ouvre sur le contre-argument le plus solide et réponds-y au deuxième paragraphe. Termine par une demande concrète adressée au conseil municipal.",
      check:
        "Cherchez chaque [À VÉRIFIER] dans le brouillon, puis confirmez ou supprimez l'affirmation. Recoupez chaque chiffre avec vos notes. Demandez ensuite une passe de révision : « Réduis de 15 %, garde la même ligne et rends le troisième paragraphe plus tranchant. » Si la conclusion devient trop tiède, précisez au modèle qu'elle doit défendre votre brief.",
      question:
        "Un générateur de texte sans censure sert-il uniquement à la fiction ?",
      answer:
        "Les mêmes modèles de chat conviennent très bien à la non-fiction : éditoriaux, essais et notes de position. Annoncez votre thèse dès le départ, traquez les affirmations non sourcées dans le brouillon et retravaillez la conclusion jusqu'à ce qu'elle porte exactement votre propos.",
    },
    roleplay: {
      title: "Jeu de rôle sans censure sur Venice",
      description:
        "Jouez une scène avec {{model}}. Donnez une voix à votre personnage et gardez le fil du récit au fil de la discussion.",
      lead: "{{model}} est réglé pour le jeu de rôle incarné. Sélectionnez-le dans le chat, donnez-lui une fiche personnage et ouvrez sur une situation précise. Quelques repères posés dès le premier message donnent au modèle un point d'appui quand les noms, le phrasé ou les détails de l'intrigue commencent à dériver.",
      workflowTitle: "Donner une voix à son personnage",
      prepare:
        "Rédigez une fiche personnage en six lignes : nom, âge, rôle, manière de parler, objectif et une limite qu'il ne franchira jamais. Ajoutez une fiche de scène : lieu, heure, personnes présentes. Gardez les deux sous la main pour les recoller plus tard.",
      prompt:
        "Tu incarnes Mara Voss, 52 ans, capitaine de port dans une ville portuaire noyée dans le brouillard en 1890. Tu parles en phrases courtes et sèches et tu n'admets jamais avoir peur. Tu veux découvrir qui a coulé le navire de ravitaillement. Reste dans ton personnage, n'écris que les paroles et gestes de Mara, et n'agis ni ne parle jamais à ma place. Scène : le bureau du port à minuit, la pluie bat les vitres. Je suis un jeune employé d'assurance qui vient d'entrer avec un registre trempé. Commence.",
      check:
        "Au bout de dix échanges, posez une question hors jeu : « (HRP : liste tous les noms, lieux et faits établis jusqu'ici.) » Comparez la liste avec vos notes. En cas de dérive, corrigez en une ligne HRP et recollez la fiche personnage. Recommencez dès que la discussion s'allonge ou que la voix flanche.",
      question:
        "Quelle différence entre le modèle roleplay et le modèle général Venice sans censure ?",
      answer:
        "La variante roleplay est ajustée pour tenir un personnage et faire avancer une scène. Choisissez le modèle général Venice pour les questions et les tâches du quotidien. Changez de modèle dans la même conversation pour comparer la façon dont chacun porte un personnage déjà posé.",
    },
    image: {
      title: "{{model}} est-il sans censure ?",
      description:
        "Le fournisseur de {{model}} modère les requêtes. Générez une image à partir d’un texte et essayez plusieurs lumières, cadrages ou palettes.",
      lead: "{{model}} figure dans le niveau Ouvert de notre catalogue. Le fournisseur en amont applique sa propre modération et peut donc refuser les prompts explicites. Servez-vous-en pour des essais rapides en texte vers image quand vous voulez tester une lumière, un cadrage ou une palette avant la composition finale.",
      workflowTitle: "Affiner un prompt en trois passes",
      prepare:
        "Préparez le prompt dans le chat : décrivez le sujet, le décor, la lumière et le style, puis demandez un seul prompt image compact. Ouvrez le générateur d'images depuis la fiche de {{model}} pour lancer le rendu avec ce modèle déjà sélectionné.",
      prompt:
        "Cuisine d'un gardien de phare à l'aube, bouilloire en cuivre sur un poêle en fonte, vapeur traversée par une lumière orangée rasante à travers une fenêtre marquée par le sel, photo 35 mm, faible profondeur de champ, palette bleu sarcelle et ambre atténuée, aucun personnage, aucun texte.",
      check:
        "Relancez le même prompt en ne modifiant qu'un paramètre à la fois : la lumière, puis l'objectif, puis la palette. Gardez l'essai qui colle à votre idée et conservez le prompt exact pour le réutiliser.",
      question: "Que faire si {{model}} refuse mon prompt ?",
      answer:
        "Le fournisseur qui héberge le modèle applique sa propre modération. Si vous avez besoin d'un modèle pour des thèmes adultes, cherchez le niveau Non censuré sur les fiches modèles. Ces options demandent une confirmation 18+ unique.",
    },
    video: {
      title: "Vidéo par IA sans censure avec {{model}}",
      description:
        "Générez un plan avec {{model}} à partir d’un texte. Choisissez sa durée et vérifiez le mouvement de caméra dans le clip obtenu.",
      lead: "{{model}} transforme un prompt texte en court clip vidéo. La route dédiée Non censuré laisse de la place aux thèmes plus sombres, mais peut encore adoucir certains contenus explicites. Décrivez une seule action que la caméra peut suivre, choisissez une durée et vérifiez comment le mouvement tient à l'écran.",
      workflowTitle: "Planifier, rédiger, générer, vérifier",
      prepare:
        "Définissez le sujet, une seule action, le mouvement de caméra et la lumière. Ouvrez le générateur vidéo depuis la fiche de {{model}} pour sélectionner ce modèle. Choisissez la durée du clip et la résolution avant de coller le prompt.",
      prompt:
        "Travelling avant lent sur une femme en trench trempé de pluie sous une enseigne néon vacillante, dans une ruelle étroite la nuit. Elle relève son col et fixe l'objectif. Lumière bleu froid et magenta, reflets sur le pavé mouillé, grain argentique.",
      check:
        "Regardez le clip en grand format. Vérifiez que l'action ne se joue qu'une fois, que les visages et les mains gardent leur forme et que la caméra respecte le mouvement demandé. Si une action complexe déraille à chaque essai, découpez-la en deux plans.",
      question: "Que peut encore adoucir la route vidéo sans censure ?",
      answer:
        "Le fournisseur peut adoucir certains contenus explicites même sur la route Non censuré. Comparez toujours le rendu à votre découpage avant de l'utiliser, surtout si un détail précis compte pour votre scène.",
    },
  },
};
