import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  related: "Guides et comparatifs sur le même sujet",
  topics: {
    home: {
      title: "Chat IA sans censure : choisissez votre modèle",
      description:
        "Lancez un chat IA sans censure dans votre navigateur avec des crédits offerts. Choisissez le modèle et gardez l’historique incognito sur cet appareil.",
      heading: "Comment lancer un chat sans censure ?",
      answer:
        "Ouvrez une conversation incognito et choisissez un modèle sans censure. Confirmez une fois que vous avez au moins 18 ans. Vos crédits d’invité sont disponibles dès le départ.",
      link: "Ouvrir le chat IA sans censure",
    },
    guest: {
      title: "Chat IA sans censure ni compte : crédits gratuits",
      description:
        "Testez des modèles IA sans censure dans le navigateur, sans e-mail ni carte. Crédits invité renouvelés chaque mois et historique incognito sur votre appareil.",
      heading: "Que faire si mes crédits d’invité sont épuisés ?",
      answer:
        "Les crédits d’invité se renouvellent chaque mois. Vous pouvez patienter ou ouvrir un compte gratuit pour obtenir des crédits supplémentaires. Votre historique incognito reste dans ce navigateur.",
      link: "Discuter sans s’inscrire",
    },
    api: {
      title: "API LLM sans censure (2026) : SDK OpenAI et Anthropic",
      description:
        "Appelez des LLM ablitérés, UncensoredLM et les médias via les SDK OpenAI ou Anthropic. IDs en direct, tarifs et exemples. Tout achat débloque l'accès API.",
      heading: "Comment envoyer ma première requête à l’API ?",
      answer:
        "Un achat active l’accès à l’API. Créez une clé, indiquez l’adresse ci-dessous dans votre SDK et reprenez un identifiant du tableau. Confirmez une fois que vous avez 18 ans ou plus avant d’appeler un modèle sans censure.",
      link: "Utiliser l’API LLM sans censure",
    },
    platforms: {
      title: "Meilleures IA sans censure (2026) : prix et API",
      description:
        "Comparez 14 plateformes d'IA sans censure : Venice, NanoGPT, OpenRouter, Janitor AI, outils locaux et {{appName}}. Prix réels, filtres, vie privée et API.",
      heading: "Par quelle plateforme commencer ?",
      answer:
        "Pour tester vite dans le navigateur, privilégiez une plateforme avec crédits invité gratuits. Pour coder, vérifiez les ID de modèles, les tarifs et l'API native. Pour rester en local, tournez-vous vers Ollama ou LM Studio.",
      link: "Comparer les plateformes d’IA sans censure",
    },
    gpt5: {
      title: "{{lab}} {{model}} : fiche d’origine et modèle de remplacement",
      description:
        "Vous cherchez {{model}} ? Retrouvez sa fiche d’origine et découvrez comment {{successor}} traite les anciennes requêtes sur {{appName}}.",
      heading: "Que se passe-t-il si vous choisissez GPT-5 aujourd’hui ?",
      answer:
        "Ouvrez la fiche du modèle de remplacement indiqué ici. C’est lui qui traite les anciennes requêtes GPT-5 sur {{appName}}, avec son propre tarif, sa fenêtre de contexte et ses outils. Les données plus bas permettent de comparer avec le GPT-5 d’origine.",
      link: "Voir la fiche de GPT-5 et son successeur",
    },
    lustify: {
      title: "Lustify v8 en ligne : images sans censure à partir de texte",
      description:
        "Essayez Lustify v8 dans votre navigateur. Consultez le prix par image et apprenez à rédiger une consigne pour ce modèle sans censure.",
      heading: "Comment rédiger un prompt pour Lustify v8 ?",
      answer:
        "Décrivez le sujet, la pose, le cadrage, l’éclairage et le style. Générez une image, puis modifiez un détail à la fois pour voir ce que le modèle prend en compte. Pour une photo existante, choisissez un modèle de retouche.",
      link: "Voir le modèle Lustify v8 et son prix",
    },
    venice: {
      title: "Venice Uncensored 1.2 en ligne : chat, prix et ID d’API",
      description:
        "Essayez Venice Uncensored 1.2 en chat. Consultez le tarif, la fenêtre de contexte et l’identifiant d’API, puis comparez la version Role Play.",
      heading: "Comment essayer Venice Uncensored 1.2 ?",
      answer:
        "Ouvrez un chat depuis cette fiche pour rédiger ou poser des questions. Pour une conversation prolongée en personnage, choisissez la version Role Play. Pour utiliser ce modèle dans votre code, copiez l’identifiant d’API dans la fiche technique.",
      link: "Voir la fiche de Venice Uncensored 1.2",
    },
    deepseek: {
      title: "DeepSeek R1 et V4 Pro : caractéristiques, successeur et prix",
      description:
        "Comparez DeepSeek R1 à V4 Pro. Découvrez quel modèle traite désormais les requêtes R1 et ce que V4 Pro apporte pour les entrées longues.",
      heading: "DeepSeek R1 aujourd’hui : quel modèle utiliser ?",
      answer:
        "Pour reproduire un résultat de R1, conservez le modèle et les réglages d’origine là où il est encore disponible. Sur {{appName}}, les requêtes R1 passent à V4.1 Flash. Pour les entrées longues, comparez les fenêtres de contexte et envisagez V4 Pro. Pour discuter sans censure, choisissez V4.1 Flash Uncensored.",
      link: "Comparer DeepSeek R1 et V4 Pro",
    },
    wan30: {
      title: "Wan 3.0 sans censure ? Ce qu’il permet, prix par clip",
      description:
        "Wan 3.0 d’Alibaba crée une vidéo avec son natif à partir d’un texte ou d’une image, jusqu’à 30 secondes. Filtres sur {{appName}} et prix d’un clip.",
      heading: "Wan 3.0 est-il sans censure ?",
      answer:
        "Pas sur {{appName}}. Wan 3.0 est au niveau Ouvert : nous n'ajoutons aucun filtre, mais l'hébergeur applique sa modération et une génération refusée ne coûte rien. Pour la vidéo sans censure sur {{appName}}, passez à Seedance 2.5 Uncensored ou Seedance 2.5 Flash Uncensored ; pour l'image, Lustify v8 ou Chroma.",
      link: "Wan 3.0 : filtres et prix par clip",
    },
    seedance25: {
      title: "Seedance 2.5 Flash sans censure ? Filtres et tarif",
      description:
        "Seedance 2.5 Flash génère de la vidéo avec son jusqu'à 30 s. Comparez la version Ouverte avec Seedance 2.5 Uncensored et Flash Uncensored sur {{appName}}.",
      heading: "Seedance 2.5 Flash est-il sans censure ?",
      answer:
        "Seedance 2.5 Flash standard reste au niveau Ouvert : la modération du fournisseur s'applique et un essai refusé est gratuit. Pour la vidéo sans censure sur {{appName}}, sélectionnez Seedance 2.5 Uncensored ou Seedance 2.5 Flash Uncensored après confirmation 18+.",
      link: "Seedance 2.5 Flash : filtres et prix",
    },
    seedream45: {
      title: "Seedream 4.5 : règles NSFW, prix par image, retouche",
      description:
        "Seedream 4.5, de ByteDance, crée et retouche des images à partir d’un texte et de photos de référence. Limites NSFW, prix par image et options sans censure.",
      heading: "Seedream 4.5 peut-il créer des images NSFW ?",
      answer:
        "Pas de façon fiable. Seedream 4.5 fait partie de notre niveau Ouvert : filtres légers, et ByteDance comme l’hébergeur appliquent leurs propres règles de contenu, donc une demande explicite peut être refusée en amont. Nous n’ajoutons aucun filtre par-dessus. Pour des images explicites, passez à Lustify v8 ou Chroma dans le niveau Non censuré. Seedream 5.5 est la version plus récente de ce modèle.",
      link: "Seedream 4.5 : limites NSFW et prix",
    },
    liberty: {
      title: "FreedomGPT Liberty : chat en ligne, sans l’application",
      description:
        "Discutez avec FreedomGPT Liberty dans le navigateur, sans appli ni compte FreedomGPT. Comparez-le aux autres modèles sans censure, prix par message affiché.",
      heading: "Est-ce l’application FreedomGPT ?",
      answer:
        "Non. {{appName}} fait tourner Liberty, le modèle maison de FreedomGPT, via l’API de FreedomGPT : vous discutez avec lui dans le navigateur, sans l’application ni compte FreedomGPT. FreedomGPT ne précise pas sur quel modèle Liberty repose. Il fait partie de notre niveau Non censuré : confirmez une fois que vous avez 18 ans ou plus, puis confrontez ses réponses à d’autres modèles sans censure dans le même fil.",
      link: "FreedomGPT Liberty dans le navigateur",
    },
    arya: {
      title: "Gab AI Arya : chat en ligne, identifiant API et prix",
      description:
        "Discutez avec Gab AI Arya dans votre navigateur ou appelez-le par API sous gab-ai-arya. Confrontez ses réponses à UncensoredLM et aux modèles grand public.",
      heading: "Peut-on utiliser Arya via une API ?",
      answer:
        "Oui. L’API de Gab exige un forfait Plus actif. Sur {{appName}}, n’importe quel achat ouvre l’API compatible OpenAI, et Arya répond sous l’identifiant de modèle gab-ai-arya, servi par l’API de Gab elle-même. Dans le navigateur, confirmez une fois que vous avez 18 ans ou plus, puis interrogez Arya à côté d’autres modèles dans un même chat.",
      link: "Gab AI Arya : chat et API",
    },
    fable52: {
      title: "Claude Fable 5.2 : caractéristiques, prix et ID API",
      description:
        "Claude Fable 5.2 est le modèle de pointe d’Anthropic pour le raisonnement, avec 1M de jetons de contexte. Prix par message, entrées, ID API et chat en ligne.",
      heading: "Qu’est-ce que Claude Fable 5.2 ?",
      answer:
        "Le modèle de raisonnement de pointe d’Anthropic, conçu pour la synthèse approfondie et la planification sur le long terme. Il remplace Fable 5.1 sur {{appName}} : les conversations et appels API qui demandent Fable 5.1 ou Fable 5 tournent sur 5.2. Il lit le texte et les images, appelle des outils et tient 1M de jetons de contexte. Son identifiant API est claude-fable-5.2. Il conserve les filtres d’Anthropic ; choisissez un modèle sans censure pour des réponses qui s’en passent.",
      link: "Claude Fable 5.2 : fiche et prix",
    },
    deepseekR1: {
      title: "DeepSeek R1 : fiche, remplaçant et chat en ligne",
      description:
        "DeepSeek R1 est le modèle de raisonnement ouvert de janvier 2025. Sa fiche, ce qui traite les requêtes R1 sur {{appName}} et quand prendre V4 Pro.",
      heading: "Qu’est-ce que DeepSeek R1, et qui l’a remplacé ?",
      answer:
        "Le modèle de raisonnement à poids ouverts lancé par DeepSeek en janvier 2025 : 671 milliards de paramètres, 164 000 jetons de contexte, texte uniquement. Sur {{appName}}, c’est un modèle hérité : les conversations et appels API qui demandent R1 passent par DeepSeek V4.1 Flash, le choix économique du quotidien. Pour les longs raisonnements, prenez DeepSeek V4 Pro et son million de jetons de contexte. Pour des réponses sans refus, choisissez DeepSeek V4.1 Flash Uncensored.",
      link: "DeepSeek R1 : fiche et remplaçant",
    },
    deepseekV4Pro: {
      title: "DeepSeek V4 en ligne : chat V4 Pro, prix et ID d’API",
      description:
        "Essayez le modèle Pro de la famille DeepSeek V4. Consultez le contexte, le tarif et l’ID d’API, et voyez quand choisir DeepSeek Flash pour un chat sans censure.",
      heading: "Quel modèle DeepSeek V4 choisir ?",
      answer:
        "Utilisez V4 Pro pour un long texte, une base de code ou une tâche qui appelle des outils. Pour un premier essai, ouvrez un chat et proposez-lui un problème précis. Pour des réponses sans censure, passez à DeepSeek V4.1 Flash Uncensored.",
      link: "DeepSeek V4 Pro : contexte 1M et API",
    },
    deepseekFlashUncensored: {
      title: "DeepSeek V4.1 Flash Uncensored : abliteré, en ligne",
      description:
        "Discutez en ligne avec DeepSeek V4.1 Flash Uncensored : DeepSeek abliteré, contexte 1M, images et ID d’API venice-deepseek-v4.1-flash-uncensored.",
      heading: "Qu’est-ce que DeepSeek V4.1 Flash Uncensored ?",
      answer:
        "La version abliterée de DeepSeek V4.1 Flash proposée par Venice.ai : le modèle grand public, légèrement modifié pour ne plus esquiver. Même entraînement, même vision du monde : le cadrage de DeepSeek marque toujours les réponses politiques. Il lit les images, appelle des outils et gère 1 million de jetons de contexte. ID d’API : venice-deepseek-v4.1-flash-uncensored. Vous confirmez une seule fois avoir 18 ans ou plus. Alternative sans censure moins chère : GLM 5.3 Flash Uncensored.",
      link: "DeepSeek V4.1 Flash Uncensored dans le navigateur",
    },
    glmFlashUncensored: {
      title: "GLM 5.3 Flash Uncensored : GLM sans censure, chat et API",
      description:
        "GLM 5.3 Flash Uncensored, le GLM de Z.AI non censuré : MoE de 320 milliards, 1M de contexte, lit les images, appelle des outils. Chat ou API.",
      heading: "Qu’est-ce que GLM 5.3 Flash Uncensored ?",
      answer:
        "Le GLM 5.3 Flash de Z.AI, abliteré : les refus sont retirés, l’entraînement et la vision du monde restent, politique comprise. Un mixture-of-experts de 320 milliards de paramètres qui lit les images, appelle des outils et gère 1 million de jetons de contexte, servi par Venice.ai, NanoGPT et d’autres hébergeurs. ID d’API : glm-5.3-flash-uncensored. Vous confirmez une seule fois avoir 18 ans ou plus. Pour les raisonnements les plus durs, passez à GLM 5.3 Uncensored.",
      link: "GLM 5.3 Flash Uncensored : chat et API",
    },
  },
};
