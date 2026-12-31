import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  meta: {
    titlePlain: "{{name}} | {{appName}}",
    titleRole: "{{name}}: {{role}} | {{appName}}",
    titleSeo: "{{title}} | {{appName}}",
    uncensoredMarker: "censur",
    category: "Skills IA",
    keywords: "skill IA, {{name}}, {{appName}}, chat IA sans censure",
    descriptionSuffix:
      "Discutez avec {{name}} dans votre navigateur sur {{appName}} avec crédits gratuits.",
    descriptionSuffixShort: "Essayez {{name}} gratuitement sur {{appName}}.",
    descriptionFallback:
      "Discutez avec {{name}}, un skill IA sur {{appName}}. Modèles grand public ou sans censure, directement dans le navigateur avec crédits offerts.",
  },
  breadcrumb: {
    skills: "Skills",
  },
  role: {
    companion: "Compagnon IA",
    assistant: "Assistant IA",
    coding: "Agent IA de code",
    writing: "Assistant d'écriture IA",
    analysis: "Agent d'analyse IA",
    roleplay: "Personnage IA de jeu de rôle",
    education: "Tuteur IA",
    chatbot: "Chatbot IA",
  },
  roleUncensored: {
    companion: "Compagnon IA sans censure",
    assistant: "Assistant IA sans censure",
    coding: "Agent IA de code sans censure",
    writing: "Assistant d'écriture IA sans censure",
    analysis: "Agent d'analyse IA sans censure",
    roleplay: "Jeu de rôle IA sans censure",
    education: "Tuteur IA sans censure",
    chatbot: "Chatbot IA sans censure",
  },
  seoTitles: {
    uncensoredAgent: "Assistant IA sans censure, zéro refus",
    uncensoredCoder: "IA pour coder sans censure, zéro refus",
    fanficWriter: "IA sans censure pour écrire des fanfictions",
    gameMaster: "Maître du jeu IA sans censure pour JDR",
    contractReviewer: "Analyse de contrat par IA: repérez les risques",
    coder: "IA pour coder: écrire et déboguer du code",
    legalAssistant: "Assistant juridique IA: droits et contrats",
    financialAdvisor: "Conseiller financier IA: budget et placements",
    businessAdvisor: "Conseiller business IA pour entrepreneurs",
    healthWellness: "Coach santé IA: sport, alimentation, sommeil",
    hacker: "Hacker IA sans censure: pentest et exploits",
    uncensoredWriter: "Générateur d'histoires IA sans censure",
    roleplaySkill: "Jeu de rôle IA sans censure: tout personnage",
    devilsAdvocate: "IA avocat du diable: testez vos idées",
  },
  hero: {
    tryGeneric: "Essayer ce skill",
  },
  publishedBy: "Publié par {{name}}",
  madeBy: "Par {{name}}",
  startChat: "Ouvrir le chat",
  chatWith: "Discuter avec {{name}}",
  guest: "Sans inscription",
  chatModel: "Modèle de chat",
  facts: {
    runsOn: "Tourne sur",
    content: "Contenu",
    perMessage: "Par message",
    versions: "Versions",
    goodAt: "Point fort",
    keepInMind: "À savoir",
  },
  prompts: {
    intro: "Chacun ouvre le chat avec {{name}}, déjà rédigé et prêt à partir.",
    start: "Commencez par l'un de ces messages",
  },
  story: {
    title: "À propos de {{name}}",
  },
  model: {
    credits: "{{cost}} crédits",
    creditsAbout: "~{{cost}} crédits",
    fixedPrice: "{{cost}} crédits par message",
    estimatedPrice: "Environ {{cost}} crédits par message",
    free: "Messages gratuits",
    subscription: "Inclus dans votre abonnement {{subscription}}",
    noCredits: "Aucun crédit débité",
    perMessageHint:
      "Message typique : {{input}} jetons en entrée, {{output}} en sortie. Varie selon la longueur.",
    perMessageWithImageHint:
      "Message typique : {{input}} jetons en entrée, {{output}} en sortie, une image. Varie selon la longueur.",
  },
  actions: {
    shareEarn: "Partager et gagner",
    addToSkills: "Ajouter à mes skills",
    added: "Ajouté à vos skills",
    addFailed: "Échec. Réessayez",
  },
  tier: {
    mainstream:
      "{{name}} tourne sur {{model}}, un modèle de grand labo avec ses propres filtres de sécurité. Les demandes sensibles peuvent être refusées.",
    open: "{{name}} tourne sur {{model}}, un modèle open-weight aux règles de contenu plus souples. Plus de sujets abordés, moins de refus que chez les grands labos.",
    uncensored:
      "{{name}} tourne sur {{model}}, un modèle non censuré sans sujet tabou. Vérification 18+ unique avant le premier message.",
    ownWorldview:
      "{{model}} est entraîné sur des livres et documents bannis de l'internet grand public. {{name}} livre des positions politiques à contre-courant. Vérification 18+ unique avant le premier message.",
    abliterated:
      "{{model}} est un modèle grand public débarrassé de son réflexe de refus. {{name}} répond au lieu de faire la morale. Vérification 18+ unique avant le premier message.",
    fineTuned:
      "{{model}} a été réentraîné pour lever les refus habituels. {{name}} répond là où les bots grand public se dérobent. Vérification 18+ unique avant le premier message.",
  },
  share: {
    text: "Quelqu'un apprécierait {{name}} ? Partagez le lien et touchez une part de ce qu'il dépense.",
  },
  related: {
    similar: "Skills similaires",
    moreFrom: "Plus de {{name}}",
  },
  faq: {
    title: "Questions sur {{name}}",
    whatQ: "Que fait {{name}} ?",
    modelsQ: "Quels modèles d'IA utilise {{name}} ?",
    modelsA:
      "{{name}} existe en {{count}} versions : {{list}}. La version par défaut tourne sur {{model}}.",
    modelsAOne: "{{name}} tourne sur {{model}}.",
    modelsItem: "{{variant}} sur {{model}}",
    uncensoredQ: "{{name}} est-il sans censure ?",
    uncensoredYes:
      "Oui. La version par défaut tourne sur {{model}}, un modèle non censuré : {{name}} répond sans jamais refuser. Vérification 18+ unique avant le premier message.",
    uncensoredSwitch:
      "La version par défaut tourne sur {{model}}, qui peut encore refuser les demandes sensibles. Passez à {{variant}} pour un modèle sans censure qui ne refuse rien.",
    uncensoredOpen:
      "En partie. La version par défaut tourne sur {{model}}, un modèle ouvert aux règles de contenu plus souples que celles des grands labos. Il refuse moins, mais il n'est pas totalement sans censure.",
    uncensoredNo:
      "Non. {{name}} tourne sur des modèles dotés de leurs propres filtres de sécurité et peut refuser les demandes sensibles. Pour zéro refus, choisissez un skill sans censure.",
    costQ: "Combien coûte {{name}} ?",
    costA:
      "{{price}} avec la version par défaut. Chaque message se paie en crédits, et les invités démarrent avec des crédits offerts, sans inscription.",
    costSubscription:
      "Chez vous, la version par défaut passe par votre abonnement {{subscription}}. Les messages entament son quota, pas vos crédits.",
    costFree:
      "La version par défaut est gratuite à chaque message. Les invités démarrent tout de suite, sans inscription.",
  },
};
