import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  area: {
    client: "Navigateur",
    server: "Serveur",
    named: "{{area}} : {{name}}",
  },
  cases: {
    errors: {
      subject: "{{count}} erreurs ouvertes, {{fresh}} nouvelles depuis hier",
      summary:
        "{{count}} erreurs différentes sont ouvertes, vues {{hits}} fois. {{fresh}} sont apparues ces dernières 24 heures, contre {{before}} la veille.",
      cause: "La plus fréquente en représente {{share}} : {{name}}.",
      ifNothing:
        "Les gens continuent de tomber sur ces erreurs, et les nouvelles se perdent dans la liste.",
    },
    recovery: {
      subject:
        "{{count}} réparations automatiques en une heure, {{average}} en moyenne la veille",
      summary:
        "Dans l'heure à partir de {{time}}, {{count}} pages ou requêtes ont eu besoin d'un deuxième essai. Chacun a eu son résultat, mais plus tard.",
      ifNothing:
        "Rien ne tombe en panne. Si cela reste aussi haut, les gens remarqueront des pages lentes.",
    },
    connections: {
      subject:
        "{{ours}} connexions en direct coupées de notre côté en une heure",
      summary:
        "À partir de {{time}}, les pages ont ouvert {{opened}} connexions en direct en une heure. {{lost}} ont été coupées ({{share}}) sur {{pages}} pages, dont {{ours}} de notre côté. Ces pages sont reconnectées et ont récupéré ce qui leur manquait.",
      ifNothing:
        "Tant que leur page n'est pas reconnectée, ces personnes attendent leurs réponses plus longtemps.",
    },
    connectionsOutside: {
      subject:
        "{{share}} des connexions en direct coupées en une heure, aucune faute trouvée de notre côté",
      ifNothing:
        "Tant que leur ligne ne tient pas, ces personnes attendent leurs réponses plus longtemps.",
    },
    scheduler: {
      subject: "Les tâches planifiées sont à l'arrêt depuis {{time}}",
      summary:
        "Le serveur principal n'a lancé aucune tâche planifiée depuis {{lasts}}. {{standby}}",
      ifNothing:
        "Mails, écritures, rappels et agents attendent que le planificateur reparte.",
    },
    covered: {
      subject:
        "Le serveur principal ne lance plus de tâches depuis {{time}}, le second s'en charge",
      ifNothing:
        "Tant que le second serveur lance les tâches, rien n'attend. S'il s'arrête aussi, mails, écritures, rappels et agents sont à l'arrêt.",
    },
    missed: {
      subject: "Tâches planifiées qui n'ont pas tourné le {{day}} : {{count}}",
      summary:
        "Ces tâches étaient prévues et n'ont jamais démarré, ni sur le serveur principal ni sur le second.",
      cause: "Aucun des deux serveurs n'a noté de démarrage à ces heures.",
      ifNothing:
        "Le travail de ces exécutions manque tant que personne ne le rattrape.",
    },
    mail: {
      subject: "{{provider}} nous renvoie nos mails",
      summary:
        "{{provider}} refuse depuis {{since}} nos mails à {{count}} personnes.",
      ifNothing:
        "Quiconque a son adresse là-bas ne reçoit ni code d'inscription ni reçu.",
    },
  },
  standby: {
    runs: "Le second serveur a pris le relais à {{time}}, les tâches tournent donc encore.",
    silent: "Le second serveur n'en a lancé aucune non plus.",
  },
  cause: {
    restart:
      "L'application a redémarré à {{restart}}. Les pages ouvertes avaient encore l'ancienne version.",
    noRestart:
      "L'application tourne depuis {{restart}}, ce n'est donc pas une nouvelle version. La cause n'est pas encore connue.",
    connectionsOurs: "Le plus fréquent de notre côté : {{name}} ({{count}}).",
    connectionsOutside:
      "Rien n'indique que nos serveurs en aient fermé ou refusé une.",
    schedulerRestart:
      "L'application a redémarré à {{restart}} et le planificateur n'est pas reparti depuis.",
    schedulerHangs:
      "L'application tourne depuis {{restart}}, ce n'est donc pas un redémarrage. Le planificateur est bloqué.",
    blocked:
      "Notre adresse d'envoi est sur la liste de blocage de {{provider}} : {{code}}",
    refused: "{{provider}} l'a refusé selon ses propres règles : {{code}}",
  },
  repairs: {
    chunkReload: "Pages rechargées pour avoir la nouvelle version",
    fetchRequest: "Pages web récupérées par la deuxième méthode",
    fetchBrowser: "Pages web récupérées avec un navigateur complet",
    fetchStatusless: "Pages web livrées sans statut",
    live: "Connexions en direct rétablies",
  },
  connections: {
    closed: "Notre serveur l'a fermée",
    refused: "Notre serveur a refusé la connexion",
    unanswered: "Notre serveur n'a pas répondu à la page",
    together: "Plusieurs visiteurs coupés à la même seconde",
    release: "Passée sur l'autre serveur pour une nouvelle version",
    visitor: "Appareil en veille, hors ligne ou sur un autre réseau",
    line: "Ligne coupée entre le visiteur et nous, nos serveurs n'ont rien fermé",
    unknown: "Cause inconnue",
    visits: "Visites pendant cette heure",
  },
  steps: {
    topError: {
      title: "Regarder l'erreur la plus fréquente",
      effect:
        "Montre le message, l'endroit dans le code et les personnes. Ne change rien.",
      link: "Ouvrir l'erreur",
    },
    newest: {
      title: "Regarder d'abord les nouvelles erreurs",
      effect:
        "Une nouvelle vient souvent de la dernière version. Ne change rien.",
      link: "Ouvrir la liste des erreurs",
    },
    close: {
      title: "La fermer quand la correction est en ligne",
      effect:
        "Retire l'erreur de la liste. Si elle se reproduit, elle revient d'elle-même.",
      undo: "Lancer la même commande avec --resolved=false.",
      link: "Fermer l'erreur",
      note: "La correction est en ligne.",
    },
    pulse: {
      title: "Lancer à la main les tâches en attente",
      effect:
        "Lance une fois chaque tâche en attente. Si cela marche, seul le minuteur est bloqué et un redémarrage de l'application suffit.",
      link: "Ouvrir le planificateur",
    },
    status: {
      title: "Regarder le planificateur",
      effect:
        "Montre les derniers démarrages et ce qui attend. Ne change rien.",
      link: "Ouvrir l'état du planificateur",
    },
    runTask: {
      title: "Lancer {{task}} maintenant",
      effect: "Lance la tâche une fois avec ses réglages habituels.",
      link: "Ouvrir la tâche",
    },
    bounces: {
      title: "Lire les mails renvoyés",
      effect:
        "Montre ce que {{provider}} a répondu et à qui nous avons écrit. Ne change rien.",
      link: "Ouvrir les mails renvoyés",
    },
    delist: {
      title: "Demander à {{provider}} de nous retirer de la liste",
      effect:
        "Indiquer dans le formulaire notre adresse d'envoi et le texte d'un mail renvoyé.",
      link: "Ouvrir le formulaire",
    },
  },
  figures: {
    open: "Erreurs ouvertes",
    fresh: "Nouvelles en 24 heures",
    hits: "Fois vues",
    repaired: "Réparations en une heure",
    lastStart: "Dernier démarrage",
    missed: "Tâches non lancées",
    affected: "Personnes sans notre mail",
  },
  tables: {
    errors: "Erreurs les plus fréquentes",
    hits: "Nombre",
    firstSeen: "Première fois",
    lastSeen: "Dernière fois",
    id: "ID",
    tasks: "Tâches non lancées",
    due: "Prévue",
  },
  over: {
    subject: "Résolu : {{subject}}",
    errors: "Il ne reste que {{count}} erreurs ouvertes",
    summary: "C'est terminé. Il n'y a plus rien à faire.",
  },
};
