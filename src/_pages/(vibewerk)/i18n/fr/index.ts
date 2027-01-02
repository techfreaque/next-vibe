import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  meta: {
    title:
      "{{name}} : un seul logiciel pour toute l’entreprise. L’IA ajoute ce qui manque.",
    description:
      "{{count}} applis pour les factures, les achats, le stock, les chantiers et le personnel. Il vous en faut une autre ? Décrivez-la en une phrase, l’IA la construit. Un seul prix pour toute l’équipe.",
    category: "Logiciel pour les entreprises et les administrations",
  },
  nav: {
    label: "Menu principal",
    apps: "Applis",
    industries: "Métiers",
    prices: "Tarifs",
    contact: "Demander un devis",
    /** The same on a phone, where the whole menu shares one line: 9 letters at most. */
    contactShort: "Devis",
    home: "Accueil",
    toContent: "Aller au contenu",
    account: "Votre compte",
  },
  hero: {
    title: "Rentrez chez vous\nsans rien qui traîne.",
    text: "Vibewerk, c’est un seul logiciel pour toute la boîte : factures, heures, stock, personnel. Allez-y, prenez un pense-bête.",
    action: "Demander un devis",
    price: "Un prix pour toute l’équipe, pas par personne",
  },
  /** An evening at the sample company. Each note opens the real app. */
  desk: {
    left: "Encore {{count}} pense-bêtes.",
    lastOne: "Plus qu’un.",
    clear: "Tout est fait.",
    evening: "Bonne soirée.",
    again: "Remettre les pense-bêtes",
    back: "Reposer le pense-bête",
    /** The button that ends a finished job, and the note with it. */
    away: "Ranger le pense-bête",
    yours: "Et sur le vôtre, il y a quoi ?",
    write: "Écrivez-le ici.",
    send: "Un devis pour ça",
    /** What lies on the desk of each company, the easiest first. */
    companies: {
      /** The evening on the start page. It is the trade company too. */
      start: {
        sample:
          "Un soir chez Électricité Carvelle, 12 personnes. Données d’exemple.",
        notes: {
          reminder: {
            text: "Le cabinet du Dr Loiseau n’a toujours pas payé.",
            done: "La relance est partie.",
          },
          payment: {
            text: "L’Auberge Delorme-Vantier a payé. Quelle facture ?",
            done: "Le paiement est rapproché.",
          },
          cable: {
            text: "Il ne reste presque plus de câble.",
            done: "La commande est prête. Il n’y a plus qu’à l’envoyer.",
          },
          leave: {
            text: "Léna voudrait poser des congés.",
            done: "Léna a sa réponse.",
          },
        },
      },
      trade: {
        sample:
          "Un soir chez Électricité Carvelle, 12 personnes. Données d’exemple.",
        notes: {
          signOff: {
            text: "L’Hôtel Coronelle a réceptionné l’éclairage du couloir.",
            done: "La réception est cochée.",
          },
          extra: {
            text: "Mme Bernier veut une deuxième borne de recharge.",
            done: "Le devis complémentaire est parti.",
          },
          hours: {
            text: "15 heures ne figurent sur aucune facture.",
            done: "Le brouillon de facture est prêt.",
          },
          quoteToInvoice: {
            text: "Les bornes du Garage Lindret tournent. Pas de facture.",
            done: "La facture est partie.",
          },
        },
      },
      townHall: {
        sample:
          "Un soir à la mairie de Valombre, 12 personnes. Données d’exemple.",
        notes: {
          quoteToInvoice: {
            text: "L’harmonie a fait sa fête. Rien n’a été facturé.",
            done: "La facture est partie.",
          },
          payment: {
            text: "L’Auberge Delorme-Vantier a payé. Pour quoi ?",
            done: "Le paiement est rapproché.",
          },
          cable: {
            text: "Il ne reste presque plus de sel de déneigement.",
            done: "La commande est prête. Il n’y a plus qu’à l’envoyer.",
          },
          key: {
            text: "L’harmonie a toujours la clé de la salle.",
            done: "La clé est revenue à son crochet.",
          },
        },
      },
      office: {
        sample:
          "Un soir chez Fauconnet Études, 12 personnes. Données d’exemple.",
        notes: {
          reminder: {
            text: "Le cabinet du Dr Loiseau n’a toujours pas payé.",
            done: "La relance est partie.",
          },
          quoteToInvoice: {
            text: "Le levé est terminé. Rien n’a été facturé.",
            done: "La facture est partie.",
          },
          cable: {
            text: "Il ne reste presque plus de papier.",
            done: "La commande est prête. Il n’y a plus qu’à l’envoyer.",
          },
          cancel: {
            text: "Résilier le téléphone, ou payer un an de plus.",
            done: "Résiliation notée. Le courrier reste à envoyer.",
          },
        },
      },
      security: {
        sample:
          "Un soir chez Louvel Cybersécurité, 12 personnes. Données d’exemple.",
        notes: {
          quoteToInvoice: {
            text: "Le test au Garage Lindret est fini. Pas de facture.",
            done: "La facture est partie.",
          },
          payment: {
            text: "L’Auberge Delorme-Vantier a payé. Quelle facture ?",
            done: "Le paiement est rapproché.",
          },
          cable: {
            text: "Il ne reste presque plus de câble réseau.",
            done: "La commande est prête. Il n’y a plus qu’à l’envoyer.",
          },
          finding: {
            text: "Les vieux comptes admin ne sont pas désactivés.",
            done: "La relance à Emre Kaya est partie.",
          },
        },
      },
    },
  },
  wall: {
    title: "{{count}} applis déjà prêtes.\nLa prochaine, c’est la vôtre.",
    text: "Toutes sont comprises dans le prix. Désactivez celles qui ne vous servent pas.",
    yours: { name: "Votre appli", question: "Qu’est-ce qui vous manque ?" },
  },
  day: {
    letter: "Voici la relance :",
    approve: "C’est bon, envoyez",
    decline: "Non, ne pas envoyer",
  },
  jobs: {
    names: {
      money: "Argent",
      customers: "Clients",
      stock: "Stock et achats",
      people: "Équipe",
      projects: "Projets et bureau",
    },
    all: "Voir les {{count}} applis",
  },
  sample: {
    note: "Données d’exemple",
    scheduleQuestion:
      "Qu’est-ce que vous faites chaque jour sans qu’on demande ?",
    scheduleAnswer:
      "Chaque matin à 7 h, je passe en revue vos tâches en cours. La vérification de ce matin s’est bien passée.",
    schedule: "Les tâches en cours, le matin",
    contractQuestion:
      "Jusqu’à quand peut-on résilier le contrat de téléphone ?",
    contractAnswer: "Jusqu’au {{date}}. Passé ce jour, il est reconduit.",
    invoiceQuestion: "Quelles factures ne sont pas encore réglées ?",
    invoiceAnswer:
      "Une est en retard : {{invoice}}, {{customer}}, {{amount}}. Pour les autres, il reste du temps.",
  },
  yours: {
    get: "L’IA construit",
  },
  talk: {
    message: "{{customer}} n’a pas encore payé. Envoyez une relance aimable.",
    confirmed: "La relance à {{customer}} est partie, facture jointe.",
    again: "Recommencer",
    reminder:
      "Bonjour,\n\nnotre facture {{invoice}} d’un montant de {{amount}} était à régler le {{due}}. Elle vous a sans doute échappé. Pouvez-vous la régler avant le {{until}} ?\n\nBien cordialement\n{{company}}",
    denied: "Entendu, je n’ai rien envoyé.",
    finding: {
      message: "Relancez {{name}} au sujet des comptes administrateur.",
      letter:
        "Bonjour {{name}},\n\nil reste un point ouvert dans le rapport d’audit : {{task}}. C’est à faire pour le {{due}}. Tu pourras t’en occuper d’ici là ?",
      confirmed: "La relance à {{name}} est partie.",
    },
  },
  tools: {
    tag: "Exemple",
    save: "Enregistrer",
    note: "Essayez. Votre saisie disparaît quand vous rechargez la page.",
    added: "Enregistré. C’est maintenant dans la liste.",
    pickDay: "Choisir un jour",
    saved: "Enregistré.",
    failed: "Ça n’a pas marché.",
    keys: {
      list: "Clés sorties",
      until: "à rendre le {{date}}",
      paid: "{{amount}} de caution",
      entries: {
        first: { key: "Mairie, entrée latérale" },
        second: { key: "Salle des jeunes", holder: "Harmonie" },
      },
      title: "Remettre une clé",
      key: "Clé",
      holder: "Remise à",
      back: "À rendre le",
      deposit: "Caution",
      sample: { key: "Gymnase", holder: "Club sportif" },
    },
    siteReport: {
      list: "Comptes rendus de la semaine",
      worked: "{{hours}} heures",
      missing: "reste à faire : {{what}}",
      entries: {
        first: {
          site: "Auberge Delorme-Vantier",
          material: "6 prises",
          open: "deux plaques",
        },
        second: {
          site: "Garage Lindret",
          material: "8 luminaires LED",
          open: "la réception",
        },
      },
      title: "Compte rendu du jour",
      site: "Chantier",
      hours: "Heures",
      material: "Matériel posé",
      open: "Reste à faire",
      sample: {
        site: "Famille Bernier",
        material: "12 m de câble",
        open: "le cache",
      },
    },
    calls: {
      list: "Appels à rendre",
      returns: "{{name}} rappelle",
      until: "avant le {{date}}",
      entries: {
        first: { about: "Question sur une facture" },
        second: { about: "Veut déplacer un rendez-vous" },
      },
      title: "Noter un appel",
      caller: "Qui a appelé",
      about: "À quel sujet",
      who: "Qui rappelle",
      due: "À rappeler avant le",
      sample: { about: "Voudrait un devis" },
    },
    snags: {
      list: "Réserves avant réception",
      until: "avant le {{date}}",
      entries: {
        first: { room: "Cuisine", what: "Plaque d’interrupteur" },
        second: { room: "Sous-sol", what: "Repérage du tableau" },
      },
      title: "Ajouter une réserve",
      room: "Pièce",
      what: "Ce qui manque",
      who: "Qui s’en charge",
      due: "Pour le",
      sample: { room: "Couloir de l’étage", what: "Détecteur de fumée" },
    },
    weakness: {
      list: "Failles ouvertes",
      until: "à corriger avant le {{date}}",
      entries: {
        first: {
          system: "Annuaire",
          what: "Anciens comptes administrateur",
        },
        second: { system: "Serveur web", what: "Certificat bientôt expiré" },
      },
      title: "Déclarer une faille",
      system: "Système",
      severity: "Gravité",
      what: "Description",
      due: "À corriger avant le",
      levels: { high: "Élevée", medium: "Moyenne", low: "Faible" },
      sample: { system: "Serveur de messagerie", what: "Port ouvert" },
    },
  },
  /** For the one who runs the servers. */
  technology: {
    metaTitle: "La technique derrière {{name}}",
    title: "Pour votre informaticien.",
    text: "Ce qui tourne où, ce qui sort de chez vous, et comment nous quitter.",
    source: "Lire le code source sur GitHub",
    drawing: {
      server: "Votre serveur",
      stays: {
        database: "La base de données : chaque écriture, chaque client",
        files: "Tous les fichiers et justificatifs",
        access: "Les accès, les droits et les validations",
      },
      asks: "Seulement si vous utilisez l’IA",
      provider: "Fournisseur de l’IA",
      gets: "Pour répondre, il reçoit :",
      leaves: {
        question: "Votre question",
        read: "Ce que l’IA consulte dans vos applis",
      },
    },
    items: {
      server: {
        title: "Serveur",
        text: "Chaque entreprise a son propre serveur, avec sa propre base de données. Le logiciel y tourne dans Docker avec PostgreSQL. Nous l’hébergeons en Allemagne, ou vous utilisez le vôtre.",
      },
      models: {
        title: "Ce qui part vers l’IA",
        text: "Les modèles tournent chez leurs fournisseurs. Un fournisseur voit la question et ce que l’IA consulte pour y répondre. C’est vous qui choisissez les modèles autorisés.",
      },
      rights: {
        title: "Droits d’accès",
        text: "Vous décidez qui peut faire quoi. L’IA n’a jamais plus de droits que la personne qui l’interroge.",
      },
      ask: {
        title: "Validations",
        text: "Action par action, vous décidez si l’IA doit demander avant.",
      },
      budgets: {
        title: "Budgets",
        text: "Fixez un plafond par jour, semaine ou mois : le même pour tous, ou un par personne.",
      },
      export: {
        title: "Autres logiciels",
        text: "Tout ce que vous pouvez faire dans le logiciel, un autre peut le faire par son API. Votre boutique en ligne peut par exemple passer des commandes. Nous branchons ce lien pendant vos heures de mise en route.",
      },
      exit: {
        title: "Partir",
        text: "Vous récupérez la base de données et tous les fichiers. Le code source est ouvert (GPL-3.0 pour le noyau, MIT pour le reste) et s’appelle next-vibe. Avec les deux, vous faites tourner le système sans nous.",
      },
      contract: {
        title: "Traitement des données",
        text: "Avant de recevoir la moindre donnée, nous signons avec vous un contrat de sous-traitance au sens du RGPD.",
      },
    },
  },
  duties: {
    title: "{{country}} : ce qui marche, et ce qui ne marche pas encore.",
    general: "TVA, facture électronique\net reprise des données.",
    states: { full: "Ça marche", partly: "En partie" },
    /** Under the title: which country the answers are for. */
    country: {
      own: "Où on en est aujourd’hui. Pays : {{country}}.",
      general:
        "Les règles fiscales propres à votre pays ne sont pas encore intégrées. Voici ce qui marche déjà.",
      other:
        "{{country}} : vos règles fiscales ne sont pas encore intégrées. Ce que vous lisez ici vaut pour : {{shown}}.",
      open: "Choisissez votre pays en haut pour voir ce qui y marche.",
      list: "Règles intégrées à ce jour : {{countries}}.",
    },
    items: {
      eInvoice: {
        DE: {
          title: "Facture électronique",
          text: "Vous envoyez et importez des fichiers ZUGFeRD et XRechnung. Il manque seulement l’envoi par Peppol.",
        },
        AT: {
          title: "Facture électronique",
          text: "Vous créez et importez des fichiers ZUGFeRD et Peppol. Pour l’instant, vous les transmettez vous-même.",
        },
        SK: {
          title: "eFaktúra",
          text: "Elle devient obligatoire en Slovaquie le {{from}}. {{name}} écrit et lit le fichier. C’est un service certifié qui doit le transmettre.",
        },
        XX: {
          title: "Facture électronique",
          text: "Vous créez et importez des fichiers Factur-X et Peppol. Si votre pays a sa propre plateforme, vous y déclarez la facture vous-même.",
        },
        PL: {
          title: "Facture électronique",
          text: "Vous créez et importez des fichiers Factur-X et Peppol. {{name}} ne déclare pas encore à KSeF.",
        },
        IT: {
          title: "Facture électronique",
          text: "Vous créez et importez des fichiers Factur-X et Peppol. {{name}} n’envoie pas encore au SdI.",
        },
        GLOBAL: {
          title: "Facture électronique",
          text: "Vous créez et importez des fichiers Factur-X et Peppol. Pour l’instant, vous les transmettez vous-même.",
        },
      },
      books: {
        DE_HGB: {
          title: "DATEV",
          text: "Votre expert-comptable reçoit les écritures et les pièces au format DATEV, en SKR03 ou SKR04. Ses écritures de clôture reviennent sous forme de fichier.",
        },
        AT_UGB: {
          title: "Comptabilité",
          text: "Comptes, bilan et compte de résultat suivent l’UGB autrichien. Votre expert-comptable reçoit le journal en CSV, pas au format BMD.",
        },
        SK_MUJ: {
          title: "Comptabilité",
          text: "Le plan comptable slovaque et la clôture des petites entreprises sont intégrés. Faites la première avec votre expert-comptable.",
        },
        IFRS: {
          title: "Comptabilité",
          text: "Vous partez d’un plan comptable général et vous l’adaptez. Le plan officiel de votre pays n’est pas encore intégré.",
        },
        GLOBAL: {
          title: "Comptabilité",
          text: "Vous partez d’un plan comptable général et vous l’adaptez. Les plans nationaux sont intégrés pour : {{countries}}.",
        },
      },
      vat: {
        DE_USTVA: {
          title: "ELSTER",
          text: "{{name}} calcule votre déclaration de TVA allemande et vous donne le fichier pour Mein ELSTER. Vous l’y déposez vous-même.",
        },
        AT_UVA: {
          title: "Déclaration de TVA (UVA)",
          text: "{{name}} calcule chaque case du formulaire U30. Vous reportez vous-même les chiffres dans FinanzOnline.",
        },
        SK_DPH: {
          title: "Déclaration de TVA (DPH)",
          text: "{{name}} calcule votre déclaration de TVA ligne par ligne. L’état de contrôle sort en fichier. Vous déposez les deux vous-même.",
        },
        GENERIC: {
          title: "Déclaration de TVA",
          text: "Vous saisissez vos taux, {{name}} additionne la taxe. Vous reportez vous-même les chiffres sur votre déclaration.",
        },
      },
      audit: {
        GDPDU: {
          title: "GoBD",
          text: "Une facture émise ne se modifie plus. Pour un contrôle fiscal, vous exportez une année entière. Nous n’avons pas d’attestation d’audit.",
        },
        NONE: {
          title: "Contrôle fiscal",
          text: "Une facture émise ne se modifie plus. Pour un contrôle, vous remettez le journal en CSV, pas dans le format propre à votre administration fiscale.",
        },
      },
      people: {
        RATES: {
          title: "Salaires et déplacements",
          text: "Votre cabinet de paie calcule les salaires, vous les importez. {{name}} connaît l’indemnité journalière et le barème kilométrique de votre pays.",
        },
        NO_RATES: {
          title: "Salaires et déplacements",
          text: "Votre cabinet de paie calcule les salaires, vous les importez. Pour les déplacements, vous saisissez ce que vous avez réellement dépensé.",
        },
      },
      move: {
        DE: {
          title: "Reprise de vos données",
          text: "Clients, fournisseurs et articles arrivent depuis lexoffice, sevdesk ou Excel. Vous voyez chaque ligne avant tout enregistrement.",
        },
        AT: {
          title: "Reprise de vos données",
          text: "Clients, fournisseurs et articles arrivent depuis sevdesk ou Excel. Vous voyez chaque ligne avant tout enregistrement.",
        },
        SK: {
          title: "Reprise de vos données",
          text: "Clients et articles arrivent depuis Excel, les factures fournisseurs depuis POHODA. Vous voyez chaque ligne avant tout enregistrement.",
        },
        XX: {
          title: "Reprise de vos données",
          text: "Clients, fournisseurs et articles arrivent d’une liste Excel ou CSV. Vous voyez chaque ligne avant tout enregistrement.",
        },
      },
    },
    /** Goes on behind the text about wages and travel. */
    holidays: {
      KNOWN: "Les jours fériés sont déjà dedans.",
      NONE: "Vous saisissez vous-même les jours fériés.",
    },
  },
  wish: {
    /** What people ask for. Each part in brackets becomes a field, in this order. */
    examples: {
      siteReport: {
        sentence:
          "Chaque soir, je veux que mon équipe note [où elle était], [combien de temps] et [ce qu’ils ont posé].",
        question: "Faut-il aussi noter ce qui reste à faire ?",
      },
      snags: {
        sentence:
          "Avant la réception, je veux toutes les réserves sur une liste : [quelle pièce], [ce qui manque] et [qui s’en charge].",
        question: "Faut-il une date pour chacune ?",
      },
      keys: {
        sentence:
          "Je veux savoir [quelle clé] est sortie, [qui l’a] et [quand elle revient].",
        question: "Je note aussi la caution ?",
      },
      calls: {
        sentence:
          "À chaque appel, je veux savoir [qui c’était], [à quel sujet] et [qui rappelle].",
        question: "J’ajoute une date limite pour rappeler ?",
      },
      weakness: {
        sentence:
          "Pour chaque faille, je veux savoir [quel système], [à quel point c’est grave] et [ce qui cloche exactement].",
        question: "Je mets une échéance à chacune ?",
      },
    },
    title: "Une phrase.\nUne appli de plus.",
    text: "Écrivez ce qui vous manque. L’IA le construit. Vous l’essayez.",
    asks: "L’IA a une question",
    yes: "Oui",
    no: "Non",
    added: "C’est ajouté.",
    left: "Très bien, on s’en passe.",
    sample: "Exemple tout prêt",
    own: "Écrire le vôtre",
    how: "Votre mise en route comprend {{hours}} heures pour ça. Ensuite, c’est {{price}} de l’heure, et seulement si vous le demandez.",
  },
  job: {
    title: "Une seule saisie.",
    text: "Le Garage Lindret accepte le devis. Le devis devient commande, la commande devient facture. Quand l’argent arrive, vous importez le fichier de votre banque, et le logiciel sait à quoi il correspond.",
    label: "Une affaire, du devis à l’encaissement",
    steps: {
      quote: "Devis",
      order: "Commande",
      invoice: "Facture",
      bank: "Argent",
    },
    /** Where the sale stands, above each of the four screens. */
    state: {
      accepted: "Accepté",
      toInvoice: "Livré, pas encore facturé",
      invoiced: "Livré et facturé",
      noInvoice: "Personne ne l’a encore rédigée",
      sent: "{{number}} est partie",
      noMoney: "D’abord la facture",
      arrived: "L’argent est là. On rapproche ?",
      matched: "Payé et rapproché",
    },
    open: "Envoyez la facture vous-même",
    openBank: "Rapprochez l’argent vous-même",
    see: "Voir la facture",
    sent: "La facture est partie.",
    next: "Voir sur la page",
  },
  cost: {
    amount: "par mois.\nPour toute l’équipe.",
    text: "En plus, {{setup}} une seule fois pour la mise en route. L’IA se paie à l’usage : une équipe de {{people}} personnes peut dépenser de {{low}} à {{high}} par mois, jamais plus que votre budget. Prix hors TVA. Résiliable à tout moment, avec effet à la fin du mois.",
    ai: "En plus, l’IA à l’usage, jamais au-delà de votre budget. Une équipe de {{people}} personnes peut dépenser de {{low}} à {{high}} par mois.",
    term: "Résiliable à tout moment, pour la fin du mois",
    exit: {
      server: {
        title: "Votre serveur à vous",
        text: "Votre entreprise a son propre serveur et sa propre base de données. Les données sont à vous.",
      },
      word: {
        title: "Le dernier mot est à vous",
        text: "Vous décidez pour quoi l’IA doit d’abord vous demander. Et elle ne montre jamais à quelqu’un ce qu’il n’a pas le droit de voir.",
      },
      source: {
        title: "Le code source est ouvert",
        text: "Si nous fermons un jour, votre logiciel continue de tourner. N’importe quel prestataire informatique peut le reprendre.",
      },
    },
    includes: {
      install: {
        title: "Votre propre système",
        text: "Installé et prêt, sur notre serveur ou sur le vôtre.",
      },
      access: {
        title: "Des accès pour votre équipe",
        text: "Chacun a son identifiant et ne voit que ce qu’il doit voir.",
      },
      hours: {
        title: "{{hours}} heures de travail à nous",
        text: "Pour reprendre vos données, par exemple, ou construire votre première appli. Ensuite, c’est {{price}} HT de l’heure, et seulement si vous le demandez.",
      },
    },
    all: "Voir tous les tarifs",
  },
  prices: {
    metaTitle: "Tarifs de {{name}}",
    text: "Trois personnes ou trente, une appli ou les {{count}} : même prix.",
    start: "{{price}} pour démarrer.\nVoici ce que vous avez :",
    terms:
      "Hors TVA, sur notre serveur. Résiliable à tout moment, avec effet à la fin du mois.",
    perMonthNet: "par mois, HT",
    cloud: {
      name: "Sur notre serveur",
      text: "Un serveur rien que pour votre entreprise. Nous le mettons en route avec vous, personnellement. Hébergement, mises à jour et maintenance compris.",
    },
    server: {
      name: "Sur votre serveur",
      text: "Tout tourne dans vos locaux. Nous installons et nous entretenons. Seul ce que l’IA a besoin de lire pour répondre part chez le fournisseur du modèle.",
      cta: "Demander un devis",
      enquiry:
        "Nous aimerions faire tourner {{name}} sur notre propre serveur.",
    },
    self: {
      text: "Vous avez vos propres informaticiens ? Le logiciel derrière {{name}} est ouvert : vous pouvez aussi l’installer et le faire tourner vous-même, gratuitement.",
      cta: "En savoir plus sur la technique",
    },
    setup: "Mise en route, une fois",
    safety: {
      title: "Et si …",
      items: {
        backup: {
          title: "le serveur tombe en panne ?",
          text: "S’il est chez nous, nous le remettons en marche, sans supplément. Vos données reviennent de la sauvegarde. Votre devis indique à quelle fréquence nous en faisons et où nous la gardons. Avant que vous commenciez, nous en restaurons une pour prouver que ça marche.",
        },
        help: {
          title: "quelque chose ne marche pas ?",
          text: "Envoyez-nous un e-mail et nous réglons ça. Nous n’avons pas d’assistance téléphonique.",
        },
        leave: {
          title: "vous voulez arrêter ?",
          text: "Envoyez-nous un e-mail, et tout s’arrête à la fin du mois. Vous voulez vos données ? Vous les recevez toutes : la base de données et chaque fichier. Nous en gardons une copie 90 jours, puis nous la supprimons.",
        },
        gone: {
          title: "{{name}} ferme ses portes ?",
          text: "Le code source est ouvert et les données sont à vous. N’importe quel prestataire informatique peut continuer à faire tourner le logiciel pour vous.",
        },
      },
    },
    detailsTitle: "D’autres questions sur le prix ?",
    details: {
      usage: {
        title: "Combien coûte l’IA ?",
        text: "Disons que {{people}} personnes lui posent chacune {{questions}} questions par jour, {{days}} jours ouvrés par mois. Avec {{small}}, cela fait environ {{low}} par mois. Avec {{large}}, environ {{high}}. Les deux hors TVA, et jamais plus que le budget que vous fixez.",
      },
      pay: {
        title: "Comment je paie ?",
        text: "Nous vous envoyons une facture chaque mois. Vous réglez par virement ou par carte. Le premier mois commence le jour où votre système est prêt.",
      },
      who: {
        title: "Qui peut souscrire ?",
        text: "Les entreprises et les administrations. Nous ne vendons pas aux particuliers.",
      },
    },
  },
  contact: {
    /** What the page was about decides what it asks at the end. */
    about: {
      desk: {
        title: "Qu’est-ce qui reste sur votre bureau ?",
        text: "Une phrase suffit. Nous répondons au plus tard le jour ouvré suivant.",
      },
      prices: {
        title: "Il vous faut quoi ?",
        text: "Une phrase suffit. Nous répondons au plus tard le jour ouvré suivant.",
      },
      technology: {
        title: "Une dernière question ?",
        text: "Posez-la-nous, ou montrez d’abord cette page à votre informaticien. Nous répondons au plus tard le jour ouvré suivant.",
      },
    },
    direct: "Plutôt par e-mail ?",
    reads:
      "Votre demande est lue par le gérant et par Thea, notre assistante IA.",
    plain: "{{name}} m’intéresse. Merci de me recontacter.",
    fields: {
      message: "Votre phrase (facultatif)",
      name: "Votre nom",
      email: "Votre adresse e-mail",
    },
    problems: {
      message: "Le texte est trop long. Merci de le raccourcir.",
      name: "Merci d’indiquer votre nom.",
      email:
        "Merci de saisir une adresse e-mail valide pour que nous puissions répondre.",
    },
    send: "Envoyer la demande",
    failed:
      "Votre demande n’est pas arrivée. Réessayez, ou écrivez à l’adresse indiquée dans les mentions légales.",
    sent: {
      title: "Merci, c’est bien arrivé.",
      text: "Nous vous répondons par e-mail au plus tard le jour ouvré suivant.",
    },
  },
  footer: {
    imprint: "Mentions légales",
    privacy: "Confidentialité",
    technology: "Technique",
  },
  missing: {
    metaTitle: "Page introuvable",
    title: "Cette page\nn’existe pas.",
    text: "Elle a peut-être déménagé. Toutes les applis et nos tarifs sont ici :",
  },
  imprint: {
    title: "Mentions légales",
    description: "Qui exploite {{name}}, et comment nous joindre.",
    provider: "Éditeur",
    contact: "Contact",
    responsible: "Responsable du contenu",
  },
  privacy: {
    title: "Confidentialité",
    description: "Quelles données ce site traite, et pourquoi.",
    controller: {
      title: "Responsable du traitement",
    },
    visit: {
      title: "Quand vous visitez la page",
      text: "À votre première visite, notre serveur crée un enregistrement : un identifiant de navigateur aléatoire, votre adresse IP et le pays correspondant, votre navigateur, votre appareil et votre langue, ainsi que la page d’où vous venez. Nous nous en servons pour protéger le site contre les attaques et le formulaire contre les abus, et pour voir comment les visiteurs nous trouvent. C’est notre intérêt légitime (art. 6, par. 1, point f) du RGPD). Nous n’utilisons aucun outil d’analyse tiers.",
    },
    cookies: {
      title: "Cookies",
      text: "Deux cookies contiennent l’identifiant de navigateur et sont conservés jusqu’à dix ans. Un autre protège les formulaires contre les requêtes falsifiées et expire au bout d’un jour. D’autres retiennent votre langue et votre pays. Il n’y a pas de cookies publicitaires ici.",
    },
    form: {
      title: "Quand vous nous écrivez",
      text: "Nous enregistrons votre nom, votre adresse e-mail et votre message, l’heure, et la page depuis laquelle vous avez envoyé le formulaire. Nous en avons besoin pour vous répondre et préparer un devis (art. 6, par. 1, point b) du RGPD).",
    },
    readers: {
      title: "Qui lit votre demande",
      text: "Votre demande est enregistrée dans notre base de données et envoyée par e-mail à deux boîtes sur notre serveur de messagerie. L’une appartient à l’exploitant, l’autre à notre assistante IA Thea. Quand Thea la lit, le contenu est transmis au fournisseur de son modèle de langage aux États-Unis, Anthropic ou OpenAI.",
    },
    hosting: {
      title: "Où les données sont conservées",
      text: "Nous louons nos serveurs chez Hostinger, dans des centres de données en Allemagne. Notre serveur de messagerie se trouve chez hosttech en Suisse, pays couvert par une décision d’adéquation de l’UE. Les e-mails destinés à des adresses Microsoft et Deutsche Telekom partent via Amazon SES en Suède.",
    },
    storage: {
      title: "Combien de temps nous les gardons",
      text: "Nous supprimons les journaux d’erreurs au bout de 180 jours. Nous supprimons votre fiche de visiteur si vous ne nous avez jamais écrit et n’êtes pas revenu depuis douze mois. Votre demande n’est pas supprimée automatiquement, mais dès que vous nous le demandez.",
    },
    rights: {
      title: "Vos droits",
      text: "Vous pouvez demander l’accès à vos données, leur rectification, leur effacement, la limitation de leur traitement et leur portabilité, et vous opposer à leur traitement. Vous pouvez adresser une réclamation à l’autorité bavaroise de protection des données (BayLDA) à Ansbach.",
    },
  },
};
