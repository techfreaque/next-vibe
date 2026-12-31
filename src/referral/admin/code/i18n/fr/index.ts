import { translations as analyticsTranslations } from "next-vibe/unified-ui/analytics/i18n/fr";

import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  ...analyticsTranslations,
  category: "Parrainage",
  tags: {
    referral: "referral",
    admin: "admin",
    analytics: "analytics",
  },
  get: {
    title: "Rapport de code de parrainage",
    titleShort: "Rapport du code",
    description:
      "Un code de parrainage de bout en bout : son titulaire, comment les clics deviennent leads, inscriptions et utilisateurs payants, le chiffre d'affaires généré, les commissions déclenchées et les versements au titulaire.",
    fields: {
      code: {
        label: "Code de parrainage",
        description:
          "Le code à analyser (majuscules et minuscules indifférentes)",
        placeholder: "Saisir un code de parrainage",
      },
    },
    response: {
      window: "Période",
      header: "Code",
      kpis: "Chiffres clés",
      funnel: "Entonnoir",
      trend: "Tendance",
      balance: "Solde du titulaire",
      earningsByLevel: "Commissions par niveau",
      referredUsers: "Filleuls",
      referredTotal: "Total des filleuls",
      payouts: "Versements au titulaire",
    },
    widget: {
      owner: "Titulaire",
      ownerEmail: "E-mail du titulaire",
      label: "Libellé",
      noLabel: "Aucun libellé",
      bonus: "Bonus d'inscription",
      bonusValue: "+{{credits}} crédits avec le premier forfait",
      noBonus: "Aucun",
      status: "Statut",
      active: "Actif",
      inactive: "Inactif",
      created: "Créé le",
      uses: "Inscriptions attribuées",
      editBonus: "Modifier le bonus",
      reassign: "Réattribuer le code",
      balance: {
        pending: "En attente (délai de remboursement)",
        available: "Disponible avant la file",
        overCommitted:
          "Les demandes ouvertes dépassent le solde confirmé. Ne les approuvez pas toutes.",
        low: "Il reste peu après les demandes en cours. Vérifiez-les avant de valider.",
        covered: "Le solde couvre les demandes en cours.",
      },
      levels: {
        subtitle: "Générées par les utilisateurs de ce code, sur cette période",
        dimension: "Niveau",
        direct: "Direct (titulaire du code)",
        upline: "Upline {{level}}",
        count: "Paiements",
        total: "Gagné",
        pending: "En attente",
        confirmed: "Confirmés",
        canceled: "Annulés",
      },
      users: {
        subtitle:
          "Depuis le début, plus gros payeurs en premier. {{shown}} sur {{total}}.",
        dimension: "Utilisateur",
        payments: "Paiements",
        revenue: "CA",
        commission: "Commission",
        signedUpAt: "Inscription",
      },
      payouts: {
        subtitle: "Toutes les demandes de ce partenaire",
        amount: "Montant",
        openAll: "Ouvrir dans les versements",
        requestedAt: "Demandé le",
        processedAt: "Traité le",
        paidIn: "Versé en",
      },
      pickCode:
        "Choisissez un code dans le tableau de la vue d'ensemble ou saisissez-le ci-dessus.",
      pickTitle: "Aucun code sélectionné",
      browseCodes: "Parcourir les codes",
      subtitle:
        "Clics, inscriptions, revenus, commissions et solde du partenaire pour un code.",
      loading: "Chargement du rapport du code",
    },
  },
  errors: {
    validation: {
      title: "Saisie invalide",
      description: "Vérifiez le code et la période",
    },
    unauthorized: {
      title: "Non connecté",
      description:
        "Connectez-vous en tant qu'admin pour voir les statistiques de parrainage",
    },
    forbidden: {
      title: "Réservé aux admins",
      description: "Seuls les admins voient les statistiques de parrainage",
    },
    notFound: {
      title: "Code introuvable",
      description: "Aucun code de parrainage ne correspond",
    },
    conflict: {
      title: "Conflit",
      description: "Les données ont changé pendant le chargement, réessayez",
    },
    server: {
      title: "Erreur serveur",
      description: "Impossible de générer le rapport du code",
    },
    network: {
      title: "Erreur réseau",
      description: "La requête n'a pas atteint le serveur",
    },
    unknown: {
      title: "Erreur inconnue",
      description: "Une erreur inattendue s'est produite",
    },
    unsavedChanges: {
      title: "Modifications non enregistrées",
      description: "Enregistrez ou annulez d'abord vos modifications",
    },
    codeNotFound: "Le code de parrainage {{code}} n'existe pas",
  },
  success: {
    title: "Chargé",
    description: "Rapport du code chargé",
  },
};
