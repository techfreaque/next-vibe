import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tags: {
    dashboard: "tableau de bord",
  },
  view: {
    period: "Période",
    periodOwn: "Périodes par défaut",
    periods: {
      today: "Aujourd’hui",
      "this-month": "Ce mois-ci",
      "last-month": "Le mois dernier",
      "this-quarter": "Ce trimestre",
      "last-quarter": "Trimestre dernier",
      "this-year": "Cette année",
      "last-year": "L'année dernière",
      "last-7-days": "7 derniers jours",
      "last-30-days": "30 derniers jours",
      "last-12-months": "12 derniers mois",
    },
    readAt: "Mis à jour : {{time}}",
    allRows: "Tout afficher ({{count}})",
    firstRows: "Afficher les {{count}} premiers",
    fewerRows: "Afficher moins",
    sortBy: "Trier par {{column}}",
    more: "Afficher plus de chiffres",
    less: "Afficher moins de chiffres",
    empty: "Rien pour le moment",
    comparedWith: {
      previous: "Par rapport à la période précédente",
      "last-year": "Par rapport à l'an dernier",
    },
    target: "sur {{target}}",
    size: "Départ",
    states: {
      ok: "Tout va bien",
      warning: "À vérifier",
      critical: "Agir maintenant",
      unknown: "Inconnu",
    },
    noBlocks: "Ce tableau de bord est vide",
    noBlocksHint: "Ajoutez les chiffres que vous voulez voir chaque jour.",
  },
  edit: {
    start: "Personnaliser",
    done: "Terminé",
    add: "Ajouter un bloc",
    addTitle: "Quel chiffre voulez-vous voir ?",
    search: "Rechercher un chiffre",
    noFigures: "Aucun chiffre ne correspond à votre recherche.",
    undo: "Annuler",
    reset: "Réinitialiser",
    resetHint: "Revenir à la vue d'avant vos modifications",
    resetCompany: "Vue standard pour toute l’entreprise",
    share: "Utiliser pour toute l'entreprise",
    shared: "Toute l'entreprise voit maintenant cette vue.",
    companyLayout: "Vous voyez la vue de votre entreprise.",
    defaultLayout: "Vous voyez la vue standard.",
    ownLayout: "Vous voyez votre propre vue.",
    drag: "Faire glisser pour déplacer",
    earlier: "Avancer {{name}}",
    later: "Reculer {{name}}",
    remove: "Retirer {{name}}",
    settings: "Réglages de {{name}}",
    place: "Emplacement",
    placeFirst: "Toujours visible",
    placeMore: "Sous « Afficher plus de chiffres »",
    display: "Afficher en",
    width: "Largeur",
    heading: "Titre",
    period: "Période",
    dashboardPeriod: "Période du tableau de bord",
    topRows: "Lignes",
    allRows: "Toutes les lignes",
    compare: "Comparer avec",
    compareNone: "Rien",
    comparisons: {
      previous: "La période précédente",
      "last-year": "La même période l'an dernier",
    },
    windowSize: "Nombre de valeurs",
    limitColumn: "Marquer les lignes selon",
    noColumn: "Aucune colonne",
    limit: "M'avertir quand la valeur est",
    noLimit: "Jamais",
    above: "au-dessus de",
    below: "en dessous de",
    limitValue: "Seuil",
    smooth: "Calculer",
    smoothNone: "Tel quel",
    indicators: {
      average: "Moyenne des {{count}} derniers",
      sum: "Somme des {{count}} derniers",
      trend: "Tendance des {{count}} derniers",
    },
    widths: {
      "3": "Un quart",
      "4": "Un tiers",
      "6": "La moitié",
      "8": "Deux tiers",
      "12": "Toute la largeur",
    },
    displays: {
      tile: "Nombre",
      progress: "Barre de progression",
      alert: "Avis",
      bar: "Barres",
      line: "Courbe",
      area: "Aire",
      stacked: "Barres empilées",
      ranking: "Classement",
      share: "Parts",
      funnel: "Entonnoir",
      heatmap: "Carte de chaleur",
      list: "Liste",
      table: "Tableau",
    },
  },
  save: {
    title: "Enregistrer la vue du tableau de bord",
    titleShort: "Enregistrer la vue",
    description:
      "Choisissez les chiffres d'un tableau de bord, leur ordre et leur taille. Pour vous ou pour toute l'entreprise.",
    fields: {
      dashboard: {
        label: "Tableau de bord",
        description:
          "Nom d'outil du tableau de bord, par exemple sales-dashboard.",
      },
      companyId: {
        label: "Entreprise",
        description: "L'entreprise à laquelle la vue appartient.",
      },
      forCompany: {
        label: "Pour toute l'entreprise",
        description: "Vue par tous ceux qui n'ont pas leur propre vue.",
      },
      blocks: {
        label: "Blocs",
        description:
          "Les blocs dans l'ordre : source, affichage et largeur. Laissez vide pour revenir à la vue précédente.",
      },
      origin: {
        label: "Vue utilisée",
      },
    },
    errors: {
      validation: {
        title: "Ce bloc ne convient pas",
        description:
          "Un bloc cite un chiffre qui n'existe pas ici ou un affichage qui ne lui convient pas.",
      },
      unauthorized: {
        title: "Connectez-vous d'abord",
        description: "Connectez-vous pour modifier votre tableau de bord.",
      },
      forbidden: {
        title: "Réservé aux administrateurs",
        description:
          "Seul un propriétaire ou un administrateur de l'entreprise change la vue de tous.",
      },
      notFound: {
        title: "Tableau de bord introuvable",
        description:
          "Aucun tableau de bord de ce nom que vous puissiez modifier.",
      },
      conflict: {
        title: "La vue a changé",
        description: "La vue a changé entre-temps. Rechargez la page.",
      },
      network: {
        title: "Pas de connexion",
        description: "Vérifiez votre connexion internet et réessayez.",
      },
      server: {
        title: "Vue non enregistrée",
        description: "Le serveur n'a pas pu enregistrer votre vue. Réessayez.",
      },
      unknown: {
        title: "Un problème est survenu",
        description: "Votre vue n'a pas été enregistrée. Réessayez.",
      },
      unsavedChanges: {
        title: "Modifications non enregistrées",
        description: "Enregistrez ou abandonnez d'abord vos modifications.",
      },
    },
    success: {
      title: "Vue enregistrée",
      description: "Le tableau de bord affiche vos blocs.",
    },
  },
};
