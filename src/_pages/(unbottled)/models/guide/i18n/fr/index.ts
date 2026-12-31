import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  meta: {
    category: "Modèles IA",
    title: "Quel modèle IA pour quelle tâche ? Guide | {{appName}}",
    description:
      "Trouvez le bon modèle IA pour votre tâche sur {{appName}} : animer une photo, retoucher une image, écrire sans censure, faire du roleplay, coder ou créer de l'audio, avec les prix en crédits en direct.",
    imageAlt: "Guide des modèles IA par tâche sur {{appName}}",
    keywords:
      "quel modèle IA choisir, animer photo IA, image vers vidéo IA, écriture IA sans censure, modèle IA code, {{appName}}",
  },
  breadcrumb: {
    models: "Modèles",
    guide: "Quel modèle pour quoi",
  },
  hero: {
    title: "Quel modèle pour quoi",
    subtitle:
      "Partez de la tâche à accomplir plutôt que d'une liste de noms de modèles. Chaque suggestion vient de notre catalogue en direct avec son coût actuel en crédits et un lien direct.",
  },
  tip: {
    title: "Comment comparer les modèles",
    body: "Le chat hébergé et les installations autonomes reliées à un fournisseur distant utilisent la mémoire de ce fournisseur. Commencez par tester une tâche typique avec un modèle moins cher. En local, choisissez des versions qui laissent de la mémoire pour le contexte, puis comparez leur rapidité et la qualité de leurs réponses sur la même tâche.",
  },
  roles: {
    budget: "Le plus économique",
    flagship: "Qualité supérieure",
    uncensored: "Sans censure",
    open: "Poids ouverts",
    voice: "Voix",
  },
  actions: {
    tryModel: "Utiliser ce modèle",
    details: "Détails et prix",
    browseAll: "Voir les {{count}} modèles",
    compareModels: "Comparer les modèles côte à côte",
  },
  tasks: {
    animatePhoto: {
      title: "Animer une photo en vidéo",
      summary:
        "Importez une image fixe comme première image, décrivez le mouvement de la caméra ou du sujet et créez un court clip.",
      how: "Ouvrez le Studio Vidéo, ajoutez votre photo en image de départ et choisissez un modèle image-vers-vidéo ci-dessous, ou joignez la photo dans le chat et demandez à l'assistant de l'animer.",
      cta: "Ouvrir le Studio Vidéo",
    },
    editImage: {
      title: "Retoucher ou transformer une image",
      summary:
        "Modifiez l'éclairage, les vêtements, l'arrière-plan ou le style d'une photo tout en gardant le sujet reconnaissable.",
      how: "Ouvrez le Studio Image en mode Édition avec un modèle acceptant une image en entrée, ou joignez votre image dans le chat en décrivant la modification.",
      cta: "Ouvrir l'Éditeur d'images",
    },
    uncensoredWriting: {
      title: "Fiction sans censure et sujets sensibles",
      summary:
        "Récits, satire, débats politiques et thèmes adultes sans les blocages des modèles grand public.",
      how: "Choisissez ci-dessous un modèle de chat sans censure ou ablitéré (une confirmation 18+ unique est demandée pour les modèles sans censure).",
      cta: "Voir les skills d'écriture",
    },
    roleplay: {
      title: "Roleplay et personnages personnalisés",
      summary:
        "Gardez un personnage cohérent sur de longs fils avec un ton suivi, de la mémoire et des modèles sans censure au choix.",
      how: "Lancez directement un modèle de roleplay ci-dessous ou choisissez un personnage prêt à l'emploi sur la page Skills.",
      cta: "Explorer les skills personnages",
    },
    coding: {
      title: "Coder, déboguer et relire du code",
      summary:
        "Générer des correctifs, traquer des bugs, refactoriser des modules et comprendre une base de code.",
      how: "Utilisez un modèle rapide pour les retouches simples, puis passez à un modèle plus avancé pour le débogage multi-fichiers.",
      cta: "Voir tous les modèles de chat",
    },
    everydayResearch: {
      title: "Recherche, analyse et questions du quotidien",
      summary:
        "Résumer des documents, comparer des options, rédiger des e-mails et raisonner étape par étape.",
      how: "Prenez un modèle économique pour les questions courantes et un modèle de raisonnement quand la précision prime.",
      cta: "Voir tous les modèles de chat",
    },
    musicVoice: {
      title: "Générer de la musique et de la voix",
      summary:
        "Créez des pistes originales, des chansons ou des voix off naturelles à partir d'un texte.",
      how: "Ouvrez le Studio Musique ou le Studio Voix, vérifiez le coût en crédits par clip et lancez directement dans le navigateur.",
      cta: "Ouvrir le Studio Musique",
    },
  },
};
