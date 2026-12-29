import { translations as analyticsTranslations } from "next-vibe/unified-ui/analytics/i18n/fr";

import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  ...analyticsTranslations,
  title: "Coûts fournisseurs à notre charge",
  titleShort: "À notre charge",
  description:
    "Ce que les fournisseurs ont facturé pour des tentatives de génération refacturées à aucun utilisateur, par jour UTC et par fournisseur.",
  tag: "Finance",
  fields: {
    days: {
      label: "Jours",
      description: "Jours UTC affichés, aujourd'hui compris (1 à 90)",
    },
  },
  response: {
    windowFrom: "Du (UTC)",
    windowTo: "Au (UTC)",
    totalAbsorbedUsd: "À notre charge",
    totalAttempts: "Tentatives non facturées",
    sharePct: "Part impayée des coûts d’utilisation",
    unsettledAttempts: "En attente du contrôle du registre",
    days: "Par jour et par fournisseur",
    waived: "Aucune réponse, non facturé",
    models: "Modèles concernés",
  },
  widget: {
    range: "{{days}} jours",
    loading: "Chargement des coûts à notre charge",
    window: "Du {{from}} au {{to}} (UTC)",
    shareHint:
      "Part des tentatives impayées dans leur coût plus celui de l’utilisation couverte par le registre des crédits. Les écarts de solde et les frais annulés sont comptés à part.",
    unsettledHint:
      "La tâche de règlement les contrôle environ 2 heures après leur fin",
    waivedTotal: "{{amount}} · Demandes: {{charges}}",
    waiver: {
      nothingDelivered: "Vide, en échec ou délai dépassé",
      providerRefusal: "Refus du fournisseur",
    },
    columns: {
      reason: "Motif",
      charges: "Demandes",
      day: "Jour (UTC)",
      provider: "Fournisseur",
      model: "Modèle",
      absorbed: "À notre charge",
      attempts: "Tentatives",
      share: "Part",
    },
    compactWaived: "{{provider}} · {{model}} · Demandes: {{charges}}",
    compactDay: "{{day}} · {{provider}}",
    compactAttempts: "Tentatives : {{attempts}} · part : {{share}}",
    empty: {
      title: "Aucun coût à notre charge sur la période",
      message:
        "Chaque tentative contrôlée figure dans le registre d'un utilisateur, ou aucune n'a encore été enregistrée.",
    },
    scope:
      "À notre charge : le fournisseur a facturé la tentative, mais aucune écriture du registre ne l'a refacturée. Cela couvre les arrêts avant le premier fragment, les renvois du guard, les tâches média échouées et les embeddings non facturés. Montants en USD fournisseur, avant notre marge. Les alertes finance et le contrôle de marge les comptent à côté du registre.",
  },
  success: {
    title: "Coûts à notre charge chargés",
    description: "Tentatives fournisseur non facturées par jour et fournisseur",
  },
  errors: {
    validation: {
      title: "Vérifiez la période",
      description: "Choisissez entre 1 et 90 jours.",
    },
    forbidden: {
      title: "Accès administrateur requis",
      description: "Seuls les administrateurs voient les coûts fournisseurs.",
    },
    server: {
      title: "Impossible de charger les coûts fournisseurs à notre charge",
      description: "Rechargez le rapport.",
    },
  },
  figures: {
    absorbed: "Coûts fournisseurs que personne n'a payés",
    share: "Part des coûts fournisseurs que personne n'a payés",
    overTime: "Coûts fournisseurs non payés dans le temps",
    byModel: "Coûts fournisseurs non payés par modèle",
  },
};
