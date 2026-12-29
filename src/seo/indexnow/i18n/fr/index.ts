import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  post: {
    title: "Soumission IndexNow",
    titleShort: "IndexNow",
    description:
      "Signale à Bing, Yandex, Seznam, Naver et Yep chaque URL nouvelle ou modifiée du sitemap. Production uniquement, les URL déjà envoyées sont ignorées.",
    tag: "SEO",
    fields: {
      force: {
        label: "Tout renvoyer",
        description:
          "Renvoyer toutes les URL du sitemap, pas seulement les nouvelles ou modifiées.",
      },
      dryRun: {
        label: "Simulation",
        description: "Compter les URL en attente sans les envoyer.",
      },
    },
    response: {
      status: "Statut",
      host: "Hôte",
      totalUrls: "URL du sitemap",
      pendingUrls: "URL en attente",
      submittedUrls: "URL envoyées",
      requests: "Requêtes envoyées",
    },
    errors: {
      unauthorized: {
        title: "Non connecté",
        description: "Connectez-vous en admin pour envoyer des URL.",
      },
      forbidden: {
        title: "Réservé aux admins",
        description: "Seuls les admins peuvent envoyer des URL à IndexNow.",
      },
      server: {
        title: "Échec de l'envoi",
        description:
          "IndexNow a refusé l'envoi ou le sitemap n'a pas pu être généré. Consultez le journal serveur.",
      },
      unknown: {
        title: "Erreur inattendue",
        description: "Un problème est survenu pendant l'envoi des URL.",
      },
      validation: {
        title: "Saisie invalide",
        description: "Vérifiez les options.",
      },
      keyUnreachable: {
        title: "Fichier de clé inaccessible",
        description:
          "Le fichier de clé IndexNow à la racine du site n'a pas répondu 200 avec la clé, rien n'a été envoyé. Vérifie le log du serveur.",
      },
      network: {
        title: "IndexNow injoignable",
        description:
          "L'API IndexNow n'a pas répondu. La prochaine exécution renverra les URL en attente.",
      },
    },
    success: { title: "Terminé", description: "Exécution IndexNow terminée." },
  },
  widget: {
    intro: "Vérifiez quelles pages du sitemap restent à envoyer à IndexNow.",
    url: "URL de la page",
    urlHelp:
      "Laissez ce champ vide pour vérifier tout le sitemap, ou saisissez une URL complète ou un chemin comme /en-GLOBAL/story.",
    checkUrl: "Vérifier cette page",
    checkSitemap: "Vérifier les URL en attente",
    working: "Vérification du sitemap…",
    submissionOptions: "Options d’envoi",
    clearUrl:
      "Effacez l’URL de la page pour envoyer les mises à jour du sitemap.",
    submitHelp: "Seul le site en ligne peut avertir les moteurs de recherche.",
    submit: "Envoyer les URL nouvelles et modifiées",
    cancel: "Annuler",
    indexingNote:
      "IndexNow indique qu’une URL a été envoyée. Chaque moteur de recherche décide de l’indexer ou non.",
    checkedUrl: "Page vérifiée",
    inSitemap: "Dans le sitemap, en attente d’envoi",
    alreadySent: "Cette version a été envoyée à IndexNow",
    outsideSitemap: "Cette page ne figure pas dans le sitemap",
  },
  enums: {
    status: {
      submitted: "Envoyé",
      unchanged: "Rien de nouveau",
      dryRun: "Sitemap vérifié",
      notProduction: "Ignoré (hors production)",
    },
  },
  task: {
    description:
      "Toutes les 15 minutes : envoie à IndexNow les URL nouvelles ou modifiées du sitemap (Bing, Yandex et partenaires).",
  },
};
