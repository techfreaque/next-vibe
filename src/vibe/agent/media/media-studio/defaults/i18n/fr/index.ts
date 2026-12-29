import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tags: {
    studio: "Media Studio",
    defaults: "Réglages par défaut",
  },

  get: {
    title: "Réglages par défaut du Studio",
    titleShort: "Défauts du Studio",
    description:
      "Le modèle et le format avec lesquels démarrent les Studios image et vidéo. Ils s'appliquent aussi quand un appel à generate_image ou generate_video omet un champ. Une valeur passée dans l'appel l'emporte toujours.",
    response: {
      image: "Image",
      video: "Vidéo",
      model: "Modèle",
      aspectRatio: "Format",
      size: "Taille",
      quality: "Qualité",
      duration: "Durée en secondes",
      resolution: "Résolution",
    },
    success: {
      title: "Réglages chargés",
      description: "Vos réglages par défaut du Studio.",
    },
  },

  post: {
    title: "Enregistrer les réglages par défaut",
    titleShort: "Enregistrer les défauts",
    description:
      "Enregistre le modèle et le format avec lesquels démarre un outil du Studio. Envoyez le jeu complet pour cet outil : un champ omis n'a pas de valeur par défaut. Ce que le modèle choisi ne prend pas en charge est ignoré, jamais imposé.",
    fields: {
      kind: {
        label: "Outil",
        description: "image ou video.",
        image: "Image",
        video: "Vidéo",
      },
      model: {
        label: "Modèle",
        description:
          "ID du modèle dans le catalogue image ou vidéo, par ex. qwen-edit. Vide = le choix habituel.",
      },
      aspectRatio: {
        label: "Format",
        description:
          "Format par défaut, par ex. 9:16. « auto » = aucun format envoyé, le modèle décide (les modèles d'édition gardent la forme de l'image source).",
        auto: "Non défini (le modèle décide)",
        r1x1: "1:1",
        r16x9: "16:9",
        r9x16: "9:16",
        r4x3: "4:3",
        r3x4: "3:4",
        r3x2: "3:2",
        r2x3: "2:3",
        r21x9: "21:9",
        r9x21: "9:21 (vidéo)",
      },
      size: {
        label: "Taille",
        description: "Image uniquement. Pour les modèles à tailles fixes.",
        square: "Carré 1024",
        landscape: "Paysage 1792",
        portrait: "Portrait 1792",
      },
      quality: {
        label: "Qualité",
        description:
          "Image uniquement. Pour les modèles avec réglage de qualité.",
        standard: "Standard",
        hd: "HD",
      },
      duration: {
        label: "Durée en secondes",
        description: "Vidéo uniquement, par ex. 5 ou 10.",
      },
      resolution: {
        label: "Résolution",
        description: "Vidéo uniquement, par ex. 720p ou 1080p.",
      },
    },
    submit: "Enregistrer",
    success: {
      title: "Réglages enregistrés",
      description: "Le Studio démarre désormais avec ces réglages.",
    },
    errors: {
      wrongKind: "{{field}} ne s'applique pas aux réglages {{kind}}.",
      unknownModel: "{{model}} n'est pas un modèle {{kind}}.",
      ratio: "Le format {{ratio}} n'existe pas pour les images.",
    },
  },

  widget: {
    empty:
      "Aucun réglage enregistré. Le Studio démarre avec son choix habituel.",
    notSet: "Non défini",
    usual: "Choix habituel",
    secondsValue: "{{seconds}} s",
    openStudio: "Ouvrir le Studio {{kind}}",
    loading: "Chargement des réglages…",
  },

  errors: {
    validation: {
      title: "Réglages invalides",
      description: "Vérifiez l'outil, le modèle et le format, puis réessayez.",
    },
    unauthorized: {
      title: "Non connecté",
      description: "Connectez-vous pour enregistrer des réglages par défaut.",
    },
    forbidden: {
      title: "Accès refusé",
      description: "Vous ne pouvez modifier que vos propres réglages.",
    },
    notFound: {
      title: "Rien d'enregistré",
      description: "Aucun réglage par défaut n'est encore enregistré.",
    },
    server: {
      title: "Échec de l'enregistrement",
      description: "Vos réglages n'ont pas pu être enregistrés. Réessayez.",
    },
    network: {
      title: "Connexion perdue",
      description: "Vérifiez votre connexion et réessayez.",
    },
    unknown: {
      title: "Une erreur est survenue",
      description: "Réessayez.",
    },
    conflict: {
      title: "Modifié ailleurs",
      description:
        "Vos réglages ont changé dans un autre onglet. Rechargez et réessayez.",
    },
    unsavedChanges: {
      title: "Modifications non enregistrées",
      description: "Enregistrez ou annulez d'abord vos modifications.",
    },
  },
};
