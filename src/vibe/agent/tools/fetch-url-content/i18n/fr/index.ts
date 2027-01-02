import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  category: "Information",
  get: {
    title: "Récupérer le contenu d'une URL",
    titleShort: "Récupérer une URL",
    description:
      "Lisez une page web en texte simple, ou enregistrez un fichier du web dans vos documents.",
    aiDescription:
      "Lisez le contenu en Markdown ou téléchargez le fichier original en GET depuis une adresse HTTP ou HTTPS connue (n'accepte pas method, headers ni body). Pour trouver une page, utilisez d’abord web-search, puis indiquez ici l’URL du résultat. Le filtre facultatif s’applique à cette page. Pour télécharger un fichier de données après vous être connecté (CSV, JSON, GeoJSON, XLSX, ZIP, PDF, jusqu'à 50 Mo), passez saveTo avec un chemin Cortex comme /documents/data/ (garde le nom du fichier) ou /documents/data/shops.csv : le fichier brut est enregistré tel quel. Liens de téléchargement : présente toujours chaque lien comme un lien markdown [nom du fichier](url), jamais entre accents graves ni dans un bloc de code. Le lien fonctionne dans le navigateur connecté de l'utilisateur (cookie), au clic ou dans un nouvel onglet ; il n'est pas prévu pour les outils fetch ni d'autres sessions.",
    form: {
      title: "Paramètres de récupération",
      description: "Configurer l'URL dont récupérer le contenu",
    },
    fields: {
      url: {
        title: "URL",
        description:
          "L'URL complète, qui commence par http:// ou https://. Le lien d'un fichier de ce chat commence par /api/ : copie-le tel quel, sans ajouter de domaine. Les adresses privées et locales (comme localhost ou une IP locale) ne sont pas accessibles. Pour effectuer une action dans cette application, cherchez l’outil adapté avec tool-help.",
        placeholder: "https://example.com",
      },
      query: {
        title: "Filtre de la page (facultatif)",
        description:
          "Filtre regex appliqué après la récupération de url (nécessite url ; pour chercher sur le web sans URL, utilisez web-search). Seuls les paragraphes correspondant au motif sont renvoyés, classés par nombre de correspondances, dans la limite de caractères. Laissez vide pour obtenir la page entière (tronquée au milieu si elle est longue). Syntaxe : n'importe quelle regex JS, 'authentication', '(login|signup)', 'class\\s+\\w+'. Une regex invalide bascule sur une correspondance littérale.",
        placeholder: "authentication",
      },
      saveTo: {
        title: "Enregistrer comme fichier (facultatif)",
        description:
          "Chemin Cortex où enregistrer le fichier brut au lieu de le lire comme texte, par ex. /documents/data/ ou /documents/data/shops.csv. Jusqu'à 50 Mo. Connectez-vous pour enregistrer des fichiers. Pour lire une page sans vous connecter, laissez saveTo vide.",
        placeholder: "/documents/data/",
      },
    },
    saveTo: {
      saved: "{{path}} enregistré ({{size}} octets, {{mimeType}}).",
      savedToChat:
        "Fichier enregistré ({{size}} octets, {{mimeType}}) : {{url}}.",
      processHint: "Traitez-le avec {{processor}}.",
      processUrlHint: "Passez cette URL à {{processor}} dans files.",
    },
    response: {
      message: {
        title: "Message",
        description: "Message d'état de la récupération",
      },
      content: {
        title: "Contenu",
        description: "Le contenu extrait au format markdown",
      },
      truncated: {
        title: "Tronqué",
        description: "Indique si le contenu a été tronqué à cause de sa taille",
      },
      truncatedNote: {
        title: "Note de troncature",
        description:
          "Détails sur la troncature et comment obtenir plus de contenu",
      },
      url: {
        title: "Voir l'original",
        description: "L'URL récupérée",
      },
      statusCode: {
        title: "Code de statut",
        description: "Code de statut HTTP de la réponse",
      },
      timeElapsed: {
        title: "Durée (ms)",
        description: "Temps de récupération du contenu en millisecondes",
      },
      savedPath: {
        title: "Enregistré dans",
        description: "Chemin Cortex du fichier enregistré",
      },
      downloadUrl: {
        title: "Télécharger le fichier",
        description: "Lien vers le fichier enregistré",
      },
      savedBytes: {
        title: "Taille (octets)",
        description: "Taille du fichier enregistré",
      },
      savedMimeType: {
        title: "Type de fichier",
        description: "Type de contenu du fichier enregistré",
      },
    },
    errors: {
      mediaTooLarge:
        "Cette adresse est un fichier ({{mimeType}}) de {{size}} Mo, pas une page. Les fichiers de plus de {{limit}} Mo ne s'ouvrent pas ici. Prenez un extrait plus court ou une version plus légère.",
      saveTo: {
        needsAccount:
          "Pour enregistrer des fichiers, il faut un compte gratuit. Inscrivez-vous, puis redemandez.",
        notWritable:
          "Enregistrez les fichiers sous /documents/, par exemple /documents/data/ ou /documents/data/shops.csv.",
        tooLargeMedia:
          "Le fichier dépasse {{limit}} Mo, le maximum enregistrable ici. L’audio et la vidéo jusqu’à {{mediaLimit}} Mo n’ont pas besoin d’être enregistrés : passez ce lien directement à {{tools}}.",
        tooLarge:
          "Le fichier dépasse {{limit}} Mo, le maximum enregistrable ici. La même adresse échouera encore : prenez un extrait plus petit ou un lien de téléchargement filtré, ou téléchargez vous-même le fichier depuis son adresse.",
        notPublic:
          "Seules les adresses http(s) publiques peuvent être téléchargées.",
        robots:
          "Le fichier robots.txt du site bloque le téléchargement automatisé de ce fichier. Utilisez une source publique qui autorise l’accès automatisé ou joignez une copie que vous avez le droit de partager.",
        httpStatus:
          "Le site a répondu HTTP {{status}} pour ce fichier. Vérifiez le lien ou utilisez une autre source.",
        empty:
          "Le site a renvoyé un fichier vide. Vérifiez le lien de téléchargement ou utilisez une autre source.",
        failed:
          "Impossible de télécharger le fichier. Vérifiez le lien ou réessayez plus tard.",
        storeFailed:
          "Le fichier a été téléchargé mais n'a pas pu être enregistré. Réessayez.",
      },
      ownApiUrl:
        "Cette URL correspond à un point d’accès de l’API de cette application. Utilisez {{tool}} pour trouver l’outil adapté à l’action souhaitée et appelez-le avec les paramètres indiqués.",
      ownInstanceUrl:
        "Cette page appartient à l'application et affiche des données du compte : impossible de la récupérer comme une page web. Trouve l'outil adapté avec {{tool}} (cortex-read pour les fichiers). Les pages publiques de l'application (aide, documentation, tarifs, blog) se lisent avec leur URL sans paramètres.",
      privateCortexFile:
        "Ce lien ouvre un fichier privé de Cortex. Pour le lire, utilise {{tool}} avec le chemin {{path}}.",
      privateStorageFile:
        "Aucun de tes fichiers ne se trouve à ce lien, impossible de le récupérer. Ne fabrique et ne devine jamais un lien : copie-le tel quel depuis ce chat ou un résultat d'outil. Pour un document Cortex, indique son chemin dans {{reader}}.",
      privateStorageFileNoTools:
        "Aucun de tes fichiers ne se trouve à ce lien, impossible de le récupérer. Ne fabrique et ne devine jamais un lien. Travaille avec ce que l'utilisateur a partagé dans ce chat.",
      ownStorageFileUnreadable:
        "Le fichier est bien enregistré, mais sa lecture a échoué pour l'instant. Réessaie dans un instant.",
      privateThread:
        "Ce lien ouvre une conversation. Utilise {{tool}} avec son identifiant pour lire les messages auxquels ton compte a accès.",
      validation: {
        title: "Erreur de validation",
        description: "L'URL est invalide ou manquante",
      },
      internal: {
        title: "Erreur de récupération",
        description:
          "Une erreur s'est produite lors de la récupération de l'URL",
        detail: "Erreur de récupération : {{message}}",
      },
      hostedRestricted:
        "La version hébergée se limite aux pages publiques. Si vous avez les droits nécessaires, ouvrez la page dans le navigateur de [votre propre instance]({{url}}).",
      hostedBrowserHint:
        "Essayez d’ouvrir la page dans le navigateur de [votre propre instance]({{url}}).",
      robotsDisallowed:
        "Le fichier robots.txt de ce site bloque l’accès automatisé à cette URL. Utilisez une source publique qui autorise l’accès automatisé ou joignez une copie que vous avez le droit de partager.",
      robotsUnavailable:
        "Le fichier robots.txt du site n’a pas pu être lu. La page n’a donc pas été demandée. Réessaie plus tard ou choisis une autre source publique.",
      robotsConnectionReset:
        "Le site a coupé la connexion avant que son fichier robots.txt ait pu être lu. La page n’a donc pas été demandée. C’est ainsi que des sites refusent les lecteurs automatiques, et réessayer n’aidera sans doute pas. Utilise une autre source publique.",
      directFileOverReadCap:
        "Cette adresse mène à un fichier de plus de {{limit}} Mo, trop volumineux pour être lu comme une page. Le relire échouera de la même façon : utilise saveTo avec un chemin Cortex pour le télécharger (jusqu’à {{saveLimit}} Mo).",
      directUnsupportedContent:
        "Cette URL renvoie un fichier que le lecteur de pages ne peut pas traiter. Indiquez un chemin Cortex dans saveTo pour le télécharger.",
      scraperUnavailable:
        "Le service n’a pas pu charger cette page. Réessayez plus tard ou utilisez une autre source.",
      target: {
        emptyBody:
          "Cette URL a renvoyé une réponse vide. Utilisez un lien qui ouvre directement la page que vous souhaitez lire.",
        noContent:
          "Cette adresse ne renvoie aucun contenu (HTTP 204). Utilisez le lien direct vers la page à consulter.",
        httpStatus:
          "Le site a renvoyé le code HTTP {{status}}. Réessaie plus tard ou utilise une autre source.",
        network: {
          timeout:
            "Le site a mis trop de temps à répondre. Réessaie plus tard ou utilise une autre source.",
          dns: "Aucun site n’a été trouvé à cette adresse. N’en devine pas une autre : cherche le site ou vérifie l’orthographe du lien.",
          tls: "Impossible d’établir une connexion sécurisée au site. Vérifie le lien ou utilise une autre source.",
          reset:
            "La connexion au site a été coupée. Réessaie plus tard ou utilise une autre source.",
        },
        badRequest:
          "Le site a rejeté la requête (HTTP 400). Vérifiez le lien et ses paramètres.",
        browserVerification:
          "Le site bloque les lecteurs automatiques par une vérification, cette page ne peut donc pas être lue. Répéter la requête n’y changera rien. Utilise plutôt un résultat de recherche ou une autre source publique.",
        authenticationRequired:
          "Le site exige une connexion (HTTP 401). Répéter la requête n’y changera rien. Utilise plutôt un lien public, un résultat de recherche ou une autre source.",
        accessDenied:
          "Le site refuse l’accès (HTTP 403). Répéter la requête n’y changera rien. Utilise plutôt un résultat de recherche ou une autre source publique.",
        notFound:
          "Aucune page n’existe à cette adresse (HTTP 404). N’en devine pas une autre : cherche la page ou utilise un lien issu des résultats de recherche.",
        methodNotAllowed:
          "Le site a refusé la requête GET (HTTP 405). Utilisez un lien qui ouvre le contenu directement dans le navigateur.",
      },
      notConfigured: {
        title:
          "Clé API {{label}} non configurée. Ajoutez {{envKey}}=<your-key> à votre fichier .env. Obtenez votre clé sur {{url}}",
        description: "Configurez {{label}} pour récupérer des pages web",
      },
      timeout: {
        title: "Délai de récupération dépassé",
        description: "La récupération de l'URL a expiré",
        detail:
          "La récupération de {{url}} a expiré. La page est peut-être trop lente ou indisponible.",
      },
    },
    success: {
      title: "Récupération réussie",
      description: "Le contenu de l'URL a bien été récupéré",
      detail: "{{url}} récupérée",
      mediaFile:
        "Cette adresse est un fichier ({{mimeType}}), pas une page. Passez-la à {{tool}} pour voir ou entendre son contenu.",
    },
  },
  tags: {
    scraping: "Scraping",
    web: "Web",
    content: "Contenu",
  },
  cleanup: {
    post: {
      title: "Nettoyage du cache d'URL",
      titleShort: "Nettoyage du cache d'URL",
      description: "Supprime les fichiers de cache d'URL de plus de 7 jours",
      container: {
        title: "Résultats du nettoyage",
        description: "Récapitulatif des fichiers de cache supprimés",
      },
      response: {
        deletedCount: "Fichiers supprimés",
        totalScanned: "Total analysé",
        retentionDays: "Jours de conservation",
      },
      success: {
        title: "Cache nettoyé",
        description: "Les fichiers de cache d'URL périmés ont été supprimés",
      },
    },
    errors: {
      server: {
        title: "Erreur de nettoyage",
        description:
          "Une erreur s'est produite lors du nettoyage du cache d'URL",
      },
    },
    name: "Nettoyage du cache d'URL",
    description:
      "Nettoyage hebdomadaire des fichiers de cache de récupération d'URL périmés",
  },
};
