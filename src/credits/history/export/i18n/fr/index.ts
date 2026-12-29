import { translations as creditsTranslations } from "@/credits/i18n/fr";

import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  history: {
    get: {
      direction: creditsTranslations.history.get.direction,
      usageKind: creditsTranslations.history.get.usageKind,
      source: creditsTranslations.history.get.source,
      packId: creditsTranslations.history.get.packId,
    },
  },
  enums: {
    historyDirection: creditsTranslations.enums.historyDirection,
    historyUsageKind: creditsTranslations.enums.historyUsageKind,
    historySource: creditsTranslations.enums.historySource,
  },
  category: "Crédits",
  tags: {
    credits: "crédits",
    export: "export",
  },
  get: {
    title: "Exporter l'historique des crédits (CSV)",
    titleShort: "Exporter en CSV",
    description:
      "Téléchargez votre historique de crédits en fichier CSV : chaque débit, achat, crédit offert et remboursement avec la date, le type, le modèle ou la fonction, le montant et le solde après opération. S'ouvre dans Excel, Google Sheets ou tout logiciel de comptabilité. Plage de jours et filtre par type en option. Jusqu'à 10 000 lignes par fichier.",
    from: {
      label: "Du",
      description: "Premier jour inclus, AAAA-MM-JJ. Vide pour tout.",
    },
    to: {
      label: "Au",
      description: "Dernier jour inclus, AAAA-MM-JJ. Vide pour aujourd'hui.",
    },
    timeZone: {
      label: "Fuseau horaire",
      description:
        "Fuseau horaire IANA des jours et des heures du fichier, par exemple Europe/Paris. UTC par défaut.",
    },
    typeFilter: {
      label: "Type",
      description: "Uniquement les opérations de ce type.",
    },
    targetUserId: {
      label: "ID du compte (admin)",
    },
    targetLeadId: {
      label: "ID du lead (admin)",
    },
    response: {
      fileName: { content: "Nom du fichier" },
      csv: { content: "CSV" },
      rowCount: { content: "Lignes" },
      truncated: { content: "Coupé à la limite de lignes" },
    },
    csv: {
      date: "Date ({{zone}})",
      type: "Type",
      detail: "Modèle ou fonction",
      amount: "Montant (crédits)",
      balanceAfter: "Solde après",
      messageId: "ID du message",
    },
    widget: {
      intro:
        "Chaque mouvement de crédits dans un seul fichier. Prêt pour Excel, Google Sheets ou votre comptabilité.",
      button: "Exporter en CSV",
      exporting: "Export en cours…",
      download: "Télécharger le CSV",
      rows: "{{count}} lignes",
      truncated:
        "Coupé à {{max}} lignes. Choisissez une plage plus courte pour le reste.",
      empty: "Aucun mouvement de crédits sur cette période.",
      failed: "L'export a échoué. Réessayez.",
      saved: "{{fileName}} enregistré dans votre dossier Téléchargements.",
    },
    errors: {
      validation: {
        title: "Plage invalide",
        description: "Indiquez les jours au format AAAA-MM-JJ, Du avant Au.",
      },
      network: {
        title: "Erreur réseau",
        description: "Impossible de joindre le serveur.",
      },
      unauthorized: {
        title: "Connexion requise",
        description:
          "Connectez-vous pour exporter votre historique de crédits.",
      },
      forbidden: {
        title: "Non autorisé",
        description: "Vous ne pouvez pas exporter cet historique.",
      },
      notFound: {
        title: "Introuvable",
        description: "Ce compte n'a pas d'historique de crédits.",
      },
      server: {
        title: "Échec de l'export",
        description: "L'historique des crédits n'a pas pu être exporté.",
      },
      unknown: {
        title: "Erreur inattendue",
        description: "Un problème est survenu pendant l'export.",
      },
      unsavedChanges: {
        title: "Modifications non enregistrées",
        description: "Enregistrez ou annulez d'abord vos modifications.",
      },
      conflict: {
        title: "Conflit",
        description: "L'export est entré en conflit avec une autre requête.",
      },
      rangeInverted: "Du ({{from}}) est après Au ({{to}}).",
    },
    success: {
      title: "Export prêt",
      description: "Votre CSV d'historique de crédits est prêt.",
    },
  },
};
