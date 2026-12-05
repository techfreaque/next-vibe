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
      title: "Chat IA sans censure et sans compte",
      description:
        "Essayez l’IA sans censure, sans adresse e-mail ni carte. Découvrez comment fonctionnent les crédits d’invité et où reste l’historique de vos échanges.",
      heading: "Que faire si mes crédits d’invité sont épuisés ?",
      answer:
        "Les crédits d’invité se renouvellent chaque mois. Vous pouvez patienter ou ouvrir un compte gratuit pour obtenir des crédits supplémentaires. Votre historique incognito reste dans ce navigateur.",
      link: "Discuter sans s’inscrire",
    },
    api: {
      title: "API LLM sans censure pour les SDK OpenAI et Anthropic",
      description:
        "Appelez des modèles sans censure avec les SDK d’OpenAI ou d’Anthropic. Retrouvez leurs identifiants, les tarifs par jeton et un exemple de requête.",
      heading: "Comment envoyer ma première requête à l’API ?",
      answer:
        "Un achat active l’accès à l’API. Créez une clé, indiquez l’adresse ci-dessous dans votre SDK et reprenez un identifiant du tableau. Confirmez une fois que vous avez 18 ans ou plus avant d’appeler un modèle sans censure.",
      link: "Utiliser l’API LLM sans censure",
    },
    platforms: {
      title: "Comparatif des IA sans censure : chat, API et prix",
      description:
        "Comparez les plateformes d’IA sans censure selon le chat invité, le jeu de rôle et l’API. Vérifiez les prix, les modèles et les données conservées.",
      heading: "Par quelle plateforme commencer ?",
      answer:
        "Pour un essai dans le navigateur, repérez les services qui acceptent les invités. Si vous développez une application, vérifiez les identifiants, la facturation et l’accès à l’API. Pour un usage local, cherchez des poids téléchargeables.",
      link: "Comparer les plateformes d’IA sans censure",
    },
    gpt5: {
      title: "OpenAI GPT-5 : fiche du modèle et son successeur",
      description:
        "Retrouvez les caractéristiques du GPT-5 d’origine, son successeur sur {{appName}} et les différences de contexte, d’entrées et de prix.",
      heading: "Puis-je encore choisir le GPT-5 d’origine ?",
      answer:
        "Non. GPT-5 est retiré sur {{appName}} : les conversations et appels API qui le demandent passent par le successeur indiqué plus haut. Cette fiche garde ses caractéristiques d’origine. Pour discuter sans censure, choisissez un modèle sans censure dans le sélecteur.",
      link: "Voir la fiche de GPT-5 et son successeur",
    },
    lustify: {
      title: "Lustify v8 : images sans censure et prix par image",
      description:
        "Créez des images sans censure à partir d’un texte avec Lustify v8. Consultez le prix par image et les entrées acceptées, puis lancez un portrait en ligne.",
      heading: "Quelles entrées Lustify v8 accepte-t-il ?",
      answer:
        "Décrivez le sujet, la lumière et le cadrage dans votre texte. Lustify v8 produit une image à chaque requête. Si vous partez d’une photo, choisissez un modèle de retouche d’image.",
      link: "Voir le modèle Lustify v8 et son prix",
    },
    venice: {
      title: "Venice Uncensored 1.2 : chat, identifiant API et prix",
      description:
        "Essayez Venice Uncensored 1.2 en ligne. Consultez le prix, le contexte et l’identifiant API, puis voyez quand choisir la version Role Play.",
      heading: "Quelle version de Venice choisir ?",
      answer:
        "Venice Uncensored 1.2 convient à la conversation et aux brouillons. Pour de longs dialogues en restant dans le rôle d’un personnage, prenez la version Role Play. Pour un appel API, copiez l’identifiant de la fiche.",
      link: "Voir la fiche de Venice Uncensored 1.2",
    },
    deepseek: {
      title: "DeepSeek R1 ou V4 Pro ? Prix et contexte comparés",
      description:
        "Comparez DeepSeek R1 et V4 Pro sur le prix, le contexte et le raisonnement. Voyez ce qui remplace R1 sur {{appName}} et où trouver DeepSeek sans censure.",
      heading: "Peut-on encore utiliser DeepSeek R1 ?",
      answer:
        "R1 est retiré sur {{appName}} : les conversations et appels API qui le demandent passent désormais par DeepSeek V4.1 Flash. Pour les longues tâches de raisonnement, prenez V4 Pro, avec 1 million de jetons de contexte contre 164 000 pour R1. Pour des réponses sans censure, choisissez DeepSeek V4.1 Flash Uncensored.",
      link: "Comparer DeepSeek R1 et V4 Pro",
    },
  },
};
