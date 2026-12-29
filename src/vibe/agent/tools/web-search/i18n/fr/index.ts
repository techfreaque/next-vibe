import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  category: "Information",
  enums: {
    provider: {
      AUTO: "Auto (recommandé)",
      BRAVE: "Brave Search",
      MOJEEK: "Mojeek",
      YEP: "Yep",
      KAGI: "Kagi FastGPT",
    },
  },
  get: {
    title: "Rechercher sur le web",
    titleShort: "Recherche web",
    dynamicTitle: "Recherche : {{query}}",
    description:
      "Cherche sur internet des informations à jour, des actualités, des faits ou des événements récents. Les indications sur les moteurs sont dans le paramètre provider ; sans choix, Auto bascule sur le moteur suivant en cas de panne. Pour les questions controversées ou politiquement chargées, mets diverse à true afin de fusionner deux index indépendants (Brave et Mojeek).",
    form: {
      title: "Recherche web",
      description: "Cherchez sur le web avec votre fournisseur préféré",
    },
    submitButton: {
      label: "Rechercher",
      loadingText: "Recherche...",
    },
    backButton: {
      label: "Retour",
    },
    fields: {
      query: {
        title: "Requête",
        description:
          "Requête claire et précise. Utilisez des mots-clés plutôt que des questions.",
        placeholder: "Saisissez votre recherche...",
      },
      provider: {
        title: "Fournisseur de recherche",
        description:
          "Moteur de recherche. Laisse vide pour Auto, sauf si la question appelle un moteur précis. Brave : large et frais, idéal pour l'actualité et les médias grand public. Mojeek : index britannique entièrement indépendant, sans personnalisation, moins de spam SEO, utile pour les sources de niche ou à contre-courant. Yep : grand crawl indépendant d'Ahrefs, fort sur des sites précis, des produits et la longue traîne. Kagi : une réponse rapide déjà résumée. Le moteur enregistré par l'utilisateur dans ses réglages l'emporte toujours sur ton choix.",
        options: {
          auto: "Auto (recommandé)",
          brave: "Brave Search",
          mojeek: "Mojeek",
          yep: "Yep",
          kagi: "Kagi FastGPT",
        },
      },
      diverse: {
        title: "Sources diversifiées",
        description:
          "Interroge deux index indépendants en parallèle (Brave et Mojeek, Yep en secours), fusionne les résultats et retire les doublons. Pour les questions controversées ou politiquement chargées. Coûte une recherche par moteur.",
      },
      maxResults: {
        title: "Résultats max",
        description: "Nombre de résultats à renvoyer (1 à 10). Pas pour Kagi.",
      },
      includeNews: {
        title: "Inclure l'actualité",
        description:
          "Inclure des résultats d'actualité pour les événements récents. Brave uniquement.",
      },
      freshness: {
        title: "Fraîcheur",
        description:
          "Filtrer les résultats selon leur ancienneté. Pas pour Kagi.",
        options: {
          day: "Dernières 24 heures",
          week: "Semaine dernière",
          month: "Mois dernier",
          year: "Année dernière",
        },
      },
    },
    response: {
      provider: {
        title: "Fournisseur",
        description: "Fournisseur de recherche utilisé",
      },
      output: {
        title: "Réponse de l'IA",
        description: "Résumé généré par l'IA (Kagi uniquement)",
        merged: "Résultats réunis de {{engines}}.",
        notWaitedFor:
          "{{engines}} n'a pas encore répondu, ses résultats manquent ici.",
      },
      results: {
        title: "Résultats",
        description: "Résultats de la recherche web",
        result: "Résultat",
        item: {
          title: "Résultat de recherche",
          description: "Résultat de recherche individuel",
          url: "URL",
          snippet: "Extrait",
          age: "Ancienneté",
          source: "Source",
        },
      },
    },
    widget: {
      aiDefaultLabel: "Défaut de l'IA :",
      switchTo: "Passer à",
      separatorDot: "·",
      via: "via {{provider}}",
      braveBanner: "Votre IA cherche avec un autre moteur",
      kagiBanner: "Votre IA cherche avec un autre moteur",
      useBrave: "Utiliser Brave",
      mojeekBanner: "Votre IA cherche avec un autre moteur",
      yepBanner: "Votre IA cherche avec un autre moteur",
      useMojeek: "Utiliser Mojeek",
      useYep: "Utiliser Yep",
      useKagi: "Utiliser Kagi",
    },
    errors: {
      queryEmpty: {
        title: "Requête de recherche obligatoire",
        description: "Saisissez une requête de recherche",
      },
      queryTooLong: {
        title: "Requête trop longue ({{maxLength}} caractères max)",
        description: "La requête doit faire 400 caractères au maximum",
      },
      noProvider: {
        title: "Aucun fournisseur de recherche disponible",
        description:
          "Aucune clé API de recherche n'est configurée. Configurez Brave Search ou Kagi dans votre fichier .env.",
      },
      noProviderAdmin: {
        title:
          "Aucun fournisseur de recherche configuré. Ajoutez BRAVE_SEARCH_API_KEY, MOJEEK_API_KEY, YEP_API_KEY ou KAGI_API_KEY à votre fichier .env.",
        description:
          "Brave Search : https://api.search.brave.com/app/keys | Kagi : https://kagi.com/settings?p=api",
      },
      noProviderUser: {
        title: "La recherche web n'est pas disponible pour le moment.",
        description:
          "L'administrateur n'a pas encore configuré de fournisseur de recherche.",
      },
      providerUnavailable: {
        title: "Fournisseur de recherche indisponible",
        description:
          "Le fournisseur choisi n'est pas configuré. Choisissez-en un autre ou utilisez auto.",
      },
      timeout: {
        title: "Délai de recherche dépassé",
        description: "La recherche a pris trop de temps",
      },
      searchFailed: {
        title: "Échec de la recherche",
        description: "Une erreur s'est produite pendant la recherche",
      },
      validation: {
        title: "Recherche invalide",
        description: "Vérifiez vos paramètres de recherche et réessayez",
      },
      internal: {
        title: "Une erreur s'est produite",
        description: "Impossible de terminer votre recherche. Réessayez",
      },
    },
    success: {
      title: "Recherche réussie",
      description: "La recherche web s'est bien terminée",
    },
  },
  tags: {
    search: "Recherche",
    web: "Web",
    internet: "Internet",
  },
};
