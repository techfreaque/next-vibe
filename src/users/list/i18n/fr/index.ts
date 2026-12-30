import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tag: "Utilisateurs",
  get: {
    title: "Rechercher un client",
    titleShort: "Utilisateurs",
    description:
      "Recherchez par nom, e-mail ou début d’identifiant. Ouvrez le compte pour voir les paiements, les abonnements et les crédits.",
    fields: {
      hasSpentCredits: "Crédits utilisés",
      requiredState: {
        label: "État requis",
        description: "Le compte doit aussi avoir cet état",
      },
      accountLocale: {
        label: "Langue du compte",
        description: "Paramètre régional exact, par exemple fr-FR",
      },
      attributedRefCode: {
        label: "Code de parrainage attribué",
        description: "Code de parrainage crédité ou code de la première visite",
      },
      search: {
        label: "Rechercher des comptes",
        description: "E-mail, nom ou début d'un ID utilisateur",
        placeholder: "Nom, e-mail ou identifiant du compte",
      },
      roles: {
        label: "Rôles",
        description: "Utilisateurs ayant au moins un de ces rôles",
        placeholder: "Tous les rôles",
      },
      accountState: {
        label: "État du compte",
        description: "Actif, inactif, banni, vérifié ou non vérifié",
        placeholder: "Tous les états",
      },
      payer: {
        label: "Payant ou gratuit",
        description: "Payant = au moins un paiement réussi",
        placeholder: "Payant ou gratuit",
      },
      subscription: {
        label: "Abonnement",
        description: "Abonnement actif, déjà abonné ou jamais abonné",
        placeholder: "Tous les abonnements",
      },
      lastActive: {
        label: "Dernière activité",
        description: "Activité = crédits dépensés, connexion ou paiement",
        placeholder: "Toute période",
      },
      signupFrom: {
        label: "Inscrit depuis",
        description: "Premier jour d'inscription inclus",
      },
      signupTo: {
        label: "Inscrit jusqu'au",
        description: "Dernier jour d'inscription inclus",
      },
      creditsMin: {
        label: "Crédits minimum",
        description: "Solde minimum du portefeuille",
      },
      creditsMax: {
        label: "Crédits maximum",
        description: "Solde maximum du portefeuille",
      },
      source: {
        label: "Source",
        description:
          "Canal de premier contact, source/medium/campagne UTM, domaine référent ou code de parrainage",
        placeholder: "google, ref:, newsletter...",
      },
      referralActivity: {
        label: "En tant que parrain",
        description:
          "Utilisateurs qui partagent un lien de parrainage et ce qu'il a rapporté",
        placeholder: "Tous",
      },
      audience: {
        label: "Public",
        description:
          "Humains seulement exclut les admins et les adresses de test (example.com, .invalid, fixtures .test)",
        placeholder: "Tout le monde",
      },
      channel: {
        label: "Canal",
        description:
          "Canal du premier contact, exact (google, youtube, direct). none = comptes sans parcours",
        placeholder: "youtube",
      },
      channelType: {
        label: "Type de canal",
        description: "Comment le premier contact est arrivé",
        placeholder: "Tous types",
      },
      refCode: {
        label: "Code de parrainage",
        description:
          "Code de la première visite ou du parrainage crédité, exact",
        placeholder: "FRIEND2024",
      },
      plan: {
        label: "Formule",
        description: "Abonnement actif ou en essai sur cette formule",
        placeholder: "Toute formule",
      },
      activeFrom: {
        label: "Crédits utilisés depuis",
        description: "Consommation de crédits ce jour ou après",
      },
      activeTo: {
        label: "Crédits utilisés jusqu'au",
        description: "Consommation de crédits ce jour ou avant",
      },
      spentMin: {
        label: "Dépensé au moins",
        description:
          "Crédits dépensés au total. Avec Jamais payé, repère les gros consommateurs gratuits",
      },
      paidFrom: {
        label: "Payé depuis",
        description: "Paiement réussi ce jour ou après",
      },
      paidTo: {
        label: "Payé jusqu'au",
        description: "Paiement réussi ce jour ou avant",
      },
      sortBy: {
        label: "Trier par",
        description: "Colonne de tri",
      },
      sortOrder: {
        label: "Ordre",
        description: "Croissant ou décroissant",
      },
      page: {
        label: "Page",
        description: "Numéro de page, commence à 1",
      },
      limit: {
        label: "Par page",
        description: "Utilisateurs par page (200 max.)",
      },
    },
    response: {
      users: "Utilisateurs",
      summary: "Résumé",
    },
    errors: {
      unauthorized: {
        title: "Non autorisé",
        description: "Connectez-vous pour voir les utilisateurs",
      },
      validation: {
        title: "Filtres invalides",
        description: "Vérifiez les valeurs des filtres et réessayez",
      },
      forbidden: {
        title: "Réservé aux admins",
        description: "Le rôle admin est requis pour voir les utilisateurs",
      },
      server: {
        title: "Impossible de charger les utilisateurs",
        description: "Le serveur n'a pas pu charger la liste des utilisateurs",
      },
      unknown: {
        title: "Erreur inattendue",
        description: "Un problème est survenu au chargement des utilisateurs",
      },
      conflict: {
        title: "Conflit",
        description: "La requête est en conflit avec les données actuelles",
      },
      network: {
        title: "Erreur réseau",
        description: "Impossible de joindre le serveur",
      },
      notFound: {
        title: "Aucun utilisateur",
        description: "Aucun utilisateur ne correspond à ces filtres",
      },
      unsavedChanges: {
        title: "Modifications non enregistrées",
        description: "Vous avez des modifications non enregistrées",
      },
    },
    success: {
      title: "Utilisateurs chargés",
      description: "Liste des utilisateurs chargée",
    },
  },
  enums: {
    audience: {
      directory: "Annuaire",
      all: "Tout le monde",
      humans: "Sans comptes de test ni d’administration",
    },
    channelType: {
      campaign: "Campagne",
      referral: "Parrainage",
      organic: "Organique",
      aiAssistant: "Assistant IA",
      direct: "Direct",
    },
    plan: {
      subscription: "Starter",
      plus: "Plus",
      pro: "Pro",
      ultra: "Ultra",
    },
    sortOrder: {
      asc: "Croissant",
      desc: "Décroissant",
    },
    role: {
      admin: "Admin",
      customer: "Client",
      partnerAdmin: "Admin partenaire",
      partnerEmployee: "Employé partenaire",
      public: "Public",
    },
    subscription: {
      any: "Tous",
      hasActive: "Actif maintenant",
      hadAny: "Déjà abonné",
      never: "Jamais abonné",
    },
    referrer: {
      any: "Tous",
      hasCode: "A un lien de parrainage",
      hasClicks: "Lien cliqué",
      hasSignups: "Lien avec inscriptions",
      hasSubscribers: "Lien avec abonnés payants",
    },
    sortField: {
      createdAt: "Date d'inscription",
      lastActive: "Dernière activité",
      credits: "Solde de crédits",
      totalPaid: "Total payé",
      creditsSpent: "Crédits dépensés",
      email: "E-mail",
      name: "Nom",
    },
    accountState: {
      active: "Actif",
      inactive: "Inactif",
      banned: "Banni",
      verified: "E-mail vérifié",
      unverified: "Adresse e-mail non confirmée",
    },
    payer: {
      any: "Payant ou gratuit",
      paid: "Payant",
      free: "Jamais payé",
    },
    lastActive: {
      any: "Toute période",
      day: "Dernières 24 heures",
      week: "7 derniers jours",
      month: "30 derniers jours",
      dormant: "Inactif depuis 30 j+",
      never: "Jamais actif",
    },
  },
  widget: {
    directoryHint:
      "Recherchez par nom ou e-mail pour ouvrir le compte du client.",
    accountActive: "Actif",
    accountInactive: "Inactif",
    creditAmount: "{{count}} crédits",
    spent30d: "{{count}} sur 30 j",
    notTracked: "non suivi",
    oneOff: "Crédits seuls",
    refCode: "ref:{{code}}",
    never: "Jamais",
    referredBy: "via {{email}}",
    actions: {
      exportMatches: "Exporter les comptes correspondants",
      stats: "Rapport inscriptions",
      refresh: "Actualiser",
      newUser: "Nouvel utilisateur",
    },
    kpi: {
      verified: "E-mail vérifié",
      active: "Actif ces 30 derniers jours",
      revenueHint: "Montant payé, converti en dollars américains",
    },
    quick: {
      freeBurn: "Dès {{min}} crédits utilisés sans payer ({{count}})",
      banned: "Bannis ({{count}})",
      paying: "Payants ({{count}})",
      free: "Jamais payé",
    },
    columns: {
      flags: "Signaux",
      user: "Utilisateur",
      joined: "Inscrit",
      lastActive: "Dernière activité",
      credits: "Solde",
      spent: "Dépensé (total)",
      paid: "Payé",
      subscription: "Formule",
      source: "Source",
      id: "ID",
    },
    compact: {
      joined: "inscrit le {{date}}",
      active: "actif {{when}}",
    },
    flags: {
      freeBurn: "Crédits gratuits utilisés",
      admin: "admin",
      banned: "Banni",
      unverified: "Adresse e-mail non confirmée",
    },
    empty: {
      none: "Aucun utilisateur pour l'instant",
      filtered: "Aucun utilisateur ne correspond à ces filtres",
      filteredHint: "Vérifiez le nom ou l’e-mail, ou effacez les filtres.",
    },
    text: {
      subheader:
        "{{verified}} vérifiés | {{active}} actifs 30 j | {{banned}} bannis | inscriptions/semaine (12 sem.) : {{weekly}}",
      header:
        "{{total}} utilisateurs | {{paying}} payants | {{paid}} de revenu cumulé",
      pageHint: "Page {{page}}/{{pages}}. Suivante : --page={{next}}",
      detailHint: "Détails : vibe users-view --userId=<ID>",
    },
    planFree: "Gratuit",
  },
};
