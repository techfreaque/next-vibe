import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  meta: {
    title: "Janitor AI ou SillyTavern : installation, coût, vie privée",
    description:
      "Janitor AI est un site de personnages hébergé. SillyTavern, une appli gratuite à faire tourner chez soi avec une API. Installation, coûts, export comparés.",
    category: "Comparatif",
    imageAlt:
      "Janitor AI ou SillyTavern : chat de personnages hébergé contre frontend auto-hébergé",
    keywords:
      "Janitor AI vs SillyTavern, SillyTavern vs Janitor AI, Janitor AI ou SillyTavern, proxy Janitor AI, coût SillyTavern, prix Janitor+, exporter chats Janitor AI, installer SillyTavern, jeu de rôle non censuré, {{appName}}",
  },
  hero: {
    backToBlog: "Retour au blog",
    category: "Comparatif",
    readTime: "8 min de lecture",
    title: "Janitor AI ou SillyTavern : louer ou construire sa maison",
    subtitle:
      "Une plateforme de personnages hébergée face à un frontend que vous faites tourner vous-même. Vérifié sur les pages des deux projets le {{date}}.",
  },
  intro: {
    lead: "Sur Janitor AI comme sur SillyTavern, vous discutez avec un personnage. La ressemblance s'arrête là. Hébergement, paiement du modèle, emplacement des conversations, conditions de départ : tout le reste diffère.",
    p2: "Janitor AI est un site avec appli, des millions de bots publics et ses propres modèles. SillyTavern est un logiciel libre (AGPL-3.0) qui tourne sur votre machine et se branche sur l'API de modèles de votre choix. Ce guide répond à une seule question : lequel colle à votre façon de jouer. Chaque fait vient des pages des projets eux-mêmes, lues le {{date}}.",
  },
  answer: {
    title: "En bref",
    a: "Janitor AI si vous voulez ouvrir le navigateur et jouer dès aujourd'hui. Les comptes gratuits discutent sans limite sur des modèles standard avec environ 9k tokens de contexte. Janitor+ coûte {{monthly}} par mois sur l'App Store.",
    b: "SillyTavern si vous voulez garder la main et vos conversations sur votre disque. Le logiciel est gratuit, mais vous payez le modèle au token chez un fournisseur ou vous le faites tourner sur votre propre matériel.",
    c: "Les deux acceptent votre propre clé API. Janitor AI parle de proxy, SillyTavern de connexion API. C'est cette clé qui décide quel modèle écrit et ce qu'il a le droit d'écrire.",
  },
  table: {
    title: "Face à face",
    intro:
      "Au {{date}}, d'après les pages d'aide, la documentation et la fiche de l'App Store.",
    colTopic: "Sujet",
    colA: "Janitor AI",
    colB: "SillyTavern",
    rows: {
      what: {
        label: "Ce que c'est",
        a: "Site hébergé et appli mobile avec une bibliothèque publique de personnages.",
        b: "Frontend open source (AGPL-3.0) à installer et faire tourner soi-même. Dernière version : 1.19.1.",
      },
      setup: {
        label: "Mise en route",
        a: "Créer un compte et discuter. Modèle perso : roue crantée, API Settings, nom du modèle, URL du proxy et clé.",
        b: "Installer Node.js et Git, cloner la branche release, lancer Start.bat ou start.sh, puis brancher une API de modèles.",
      },
      models: {
        label: "Modèles",
        a: "Les modèles standard de Janitor, des swipes sur ses meilleurs modèles avec Janitor+, ou votre clé via un proxy.",
        b: "Toute API branchée : OpenAI, Claude, Google, Mistral, OpenRouter, DeepSeek et d'autres, ou en local KoboldCpp, llama.cpp et Ollama.",
      },
      price: {
        label: "Prix",
        a: "Offre gratuite. Janitor+ à {{weekly}} par semaine, {{monthly}} par mois ou {{yearly}} par an (App Store).",
        b: "Logiciel gratuit. L'API du modèle se paie au token, rien de plus avec un modèle local.",
      },
      adult: {
        label: "Contenu adulte",
        a: "Les bots aux thèmes sexuels ou romantiques doivent être marqués Limitless. L'appli démarre en Safe Mode tant que vous n'activez pas le NSFW sur le site.",
        b: "Aucun filtre maison. Les règles sont celles du modèle et du fournisseur branchés.",
      },
      data: {
        label: "Où vivent les conversations",
        a: "Sur les serveurs de Janitor, liées à votre compte.",
        b: "Dans le dossier de données de votre installation (data/default-user par défaut).",
      },
      export: {
        label: "Export",
        a: "Aucun article d'aide trouvé sur l'export des conversations ou des personnages. Supprimer le compte efface définitivement personnages, personas et publications.",
        b: "Les conversations s'exportent en .jsonl (réimportable) ou en .txt. Les personnages s'importent depuis un fichier et s'exportent depuis la liste.",
      },
      phone: {
        label: "Mobile",
        a: "Appli officielle iOS et Android.",
        b: "Pas d'appli. Vous faites tourner un serveur et l'ouvrez dans le navigateur du téléphone, accès distant à configurer vous-même.",
      },
    },
  },
  cost: {
    title: "Ce que ça coûte vraiment",
    intro:
      "Aucun frais caché d'un côté comme de l'autre. Ce qui change, c'est qui vous envoie la facture.",
    a: "Janitor AI : gratuit, ou Janitor+ à {{monthly}} par mois pour 5 fois plus de contexte, des réponses prioritaires et des swipes mensuels sur ses meilleurs modèles. Avec votre propre proxy, vous payez aussi ce fournisseur.",
    b: "SillyTavern : l'appli ne coûte rien. Chaque réponse coûte ce que votre fournisseur facture pour les tokens envoyés et reçus. Tout l'historique gardé en contexte repart à chaque réponse.",
    math: "Calcul d'exemple, pas une mesure : une réponse qui envoie {{contextTokens}} tokens d'historique et en reçoit {{replyTokens}} coûte environ {{perReply}} au tarif public de Venice pour GLM 5.3 Flash Uncensored ({{inputPrice}} en entrée, {{outputPrice}} en sortie par million de tokens). Soit environ {{perThousand}} pour 1 000 réponses. Plus de contexte ou un modèle plus cher, et la facture grimpe.",
  },
  example: {
    title: "Exemple : un personnage, deux chemins",
    intro:
      "Disons que vous voulez une longue aventure au long cours avec un personnage récurrent. Voici le genre de mise en place que vous taperiez :",
    inputLabel:
      "Saisie d'utilisateur à titre d'illustration, pas une réponse du modèle",
    input:
      "Capitaine Mara Vell, contrebandière endettée auprès de la guilde du port. Humour pince-sans-rire, ne supplie jamais. Scénario : je suis le nouveau navigateur et je viens de découvrir que la cargaison est vivante.",
    aTitle: "Sur Janitor AI",
    aOne: "Créez le personnage sur le site et choisissez Limited ou Limitless selon les thèmes.",
    aTwo: "Discutez sur le modèle par défaut, ou ajoutez dans API Settings votre modèle, URL et clé.",
    aThree:
      "Le personnage et la conversation restent sur votre compte Janitor. Préparez la sortie avant que l'histoire ne grossisse : aucun export n'est documenté.",
    bTitle: "Sur SillyTavern",
    bOne: "Installez Node.js et Git, clonez la branche release, lancez le serveur.",
    bTwo: "Dans API Connections, ajoutez une clé de fournisseur ou un backend local.",
    bThree:
      "Créez le personnage ou importez un fichier de carte, puis discutez.",
    bFour:
      "Sauvegardez le dossier de données. Exportez la conversation en .jsonl pour la déplacer vers une autre installation.",
  },
  criteria: {
    title: "Comment choisir",
    aTitle: "Janitor AI vous va si",
    aOne: "vous voulez démarrer en une minute, sur mobile aussi, sans rien installer.",
    aTwo: "vous aimez fouiller une grande bibliothèque publique de personnages créés par d'autres.",
    aThree:
      "voir vos conversations sur le serveur de quelqu'un d'autre ne vous gêne pas.",
    bTitle: "SillyTavern vous va si",
    bOne: "vous voulez vos conversations et personnages en fichiers sur votre machine.",
    bTwo: "vous voulez choisir n'importe quel modèle, local ou cloud, et régler prompts et presets.",
    bThree:
      "faire tourner et mettre à jour un petit serveur ne vous fait pas peur.",
  },
  limits: {
    title: "Ce que ce comparatif ne dit pas",
    intro:
      "Nous ne citons que ce que les projets publient. Certaines choses manquent.",
    one: "La politique de confidentialité de Janitor AI ne s'est pas chargée le jour de la vérification : nous ne disons donc rien de la durée de conservation des conversations.",
    two: "Le guide proxy de Janitor AI prend OpenRouter comme exemple. D'autres fournisseurs compatibles OpenAI peuvent marcher, mais le guide ne les cite pas.",
    three:
      "La documentation de SillyTavern prévient elle-même que son serveur n'est pas assez sûr pour l'internet ouvert. L'accès distant est sous votre responsabilité.",
    four: "La qualité dépend du modèle choisi, pas du frontend. Aucun des deux outils ne rend meilleur un modèle faible.",
  },
  us: {
    title: "Où se place {{appName}}",
    intro:
      "Une troisième voie : hébergé comme Janitor AI, portable comme SillyTavern. {{modelCount}} modèles dans un seul chat, dont {{uncensored}} non censurés.",
    cards:
      "Cartes dans les deux sens : importez une Character Card V1, V2 ou V3 en .json ou .png comme personnage à vous, et exportez n'importe lequel de vos personnages en PNG et JSON V2 pour SillyTavern. Les lorebooks ne sont pas importés.",
    models:
      "Modèles : les mêmes modèles non censurés que branchent les utilisateurs de SillyTavern, sans clé à coller. {{veniceModels}} de nos modèles passent par Venice et {{nanoGptModels}} par NanoGPT. Les modèles non censurés demandent une confirmation unique de majorité.",
    privacy:
      "Vie privée : les conversations incognito restent dans le stockage local de votre navigateur, sans compte.",
    api: "API : endpoints compatibles OpenAI, donc SillyTavern peut utiliser nos modèles comme source personnalisée. Tout achat débloque l'accès à l'API.",
    weak: "Là où les autres gagnent : Janitor AI a une bibliothèque publique de personnages bien plus grande. SillyTavern offre extensions, presets et modèles 100 % locaux. Nous n'importons pas encore les lorebooks.",
    skillsLink: "Parcourir personnages et skills",
    buildLink: "Créer votre personnage",
    modelLink: "GLM 5.3 Flash Uncensored : prix et routes",
    versusLink: "{{appName}} vs Janitor AI : comparatif complet",
  },
  faq: {
    title: "FAQ",
    which: {
      q: "Janitor AI ou SillyTavern, lequel est meilleur pour le jeu de rôle ?",
      a: "Aucun des deux n'écrit les réponses : c'est le modèle. Janitor AI l'emporte si vous voulez zéro configuration et une bibliothèque publique de bots. SillyTavern l'emporte si vous voulez la main, n'importe quel modèle et vos conversations chez vous.",
    },
    free: {
      q: "SillyTavern est-il gratuit ?",
      a: "Oui, le logiciel est libre et open source sous AGPL-3.0. Le modèle ne l'est pas, sauf si vous le faites tourner en local sur votre matériel. Les API cloud facturent au token.",
    },
    move: {
      q: "Puis-je transférer mes personnages de Janitor AI vers SillyTavern ?",
      a: "Janitor AI ne documente aucun export de personnages ni de conversations. Vous pouvez recréer un personnage dans SillyTavern en copiant sa description publique dans une nouvelle carte. Les cartes déjà en fichier s'importent directement.",
    },
    private: {
      q: "Lequel protège le mieux la vie privée ?",
      a: "SillyTavern avec un modèle local : rien ne quitte votre machine. Avec une API cloud, ce fournisseur voit vos prompts. Janitor AI stocke les conversations sur ses serveurs, sous votre compte.",
    },
    phone: {
      q: "SillyTavern marche-t-il sur téléphone ?",
      a: "Il n'y a pas d'appli. Vous faites tourner SillyTavern sur un ordinateur ou un serveur et l'ouvrez dans le navigateur du téléphone, ce qui demande un accès distant sécurisé. Janitor AI a des applis officielles iOS et Android.",
    },
  },
  sources: {
    title: "Sources",
    intro: "Uniquement des sources primaires, toutes lues le {{date}}.",
    items: {
      janitorPlus:
        "Aide Janitor AI : contenu de Janitor+ et de l'offre gratuite.",
      janitorStore: "Fiche App Store américaine : prix de Janitor+.",
      janitorProxy: "Aide Janitor AI : démarrage rapide proxy.",
      janitorLimitless: "Aide Janitor AI : Limited ou Limitless.",
      janitorApp: "Aide Janitor AI : modération dans l'appli.",
      janitorDelete: "Aide Janitor AI : supprimer son compte.",
      stInstall: "Documentation SillyTavern : installation sous Windows.",
      stApis: "Documentation SillyTavern : connexions API.",
      stChats:
        "Documentation SillyTavern : fichiers de conversation et export.",
      stAdmin: "Documentation SillyTavern : administration et sécurité.",
      stReleases: "Versions de SillyTavern : 1.19.1.",
      veniceModels:
        "API des modèles Venice : prix de GLM 5.3 Flash Uncensored.",
    },
  },
  cta: {
    title: "Rien à installer. Vos cartes vous suivent.",
    subtitle:
      "{{guestCredits}} crédits gratuits par mois, sans compte ni clé API.",
    start: "Lancer un jeu de rôle",
    chat: "Ouvrir un chat incognito",
  },
};
