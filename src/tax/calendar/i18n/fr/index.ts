import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  title: "Calendrier des Obligations Fiscales",
  titleShort: "Calendrier Fiscal",
  description:
    "Échéances fiscales légales pilotées par le profil pays, recoupement avec les déclarations enregistrées et liens directs vers les brouillons.",
  companyId: {
    label: "Entreprise",
    description: "Entreprise pour laquelle établir le calendrier fiscal",
    placeholder: "Sélectionner une entreprise",
  },
  asOfDate: {
    label: "Date de référence",
    description: "Date de calcul du statut des échéances (UTC)",
    placeholder: "AAAA-MM-JJ",
  },
  horizonDays: {
    label: "Horizon (jours)",
    description: "Nombre de jours à venir à projeter (30–400)",
    placeholder: "120",
  },
  tags: {
    tax: "Fiscalité",
    calendar: "Calendrier Fiscal",
    compliance: "Conformité",
  },
  response: {
    company: "Entreprise",
    country: "Profil pays",
    genericProfile: "Profil fiscal général (échéances estimées)",
    taxRegime: "Régime fiscal",
    asOfDate: "Date de référence",
    horizonDays: "Horizon (jours)",
    windowFrom: "Début de fenêtre",
    windowTo: "Fin de fenêtre",
    disclaimer: "Avertissement légal",
    total: "Total obligations",
    overdueCount: "En retard",
    dueSoonCount: "Échéance proche",
    upcomingCount: "À venir",
    preparedCount: "Préparées",
    filedCount: "Déposées",
    id: "ID d'obligation",
    kind: "Obligation",
    periodLabel: "Période",
    periodFrom: "Début de période",
    periodTo: "Fin de période",
    statutoryDate: "Date légale",
    dueDate: "Date limite",
    shiftedFromWeekend: "Report week-end",
    daysUntilDue: "Jours restants",
    status: "Statut",
    filingId: "ID de déclaration",
    submittedAt: "Déposé le",
    receiptReference: "Référence de récépissé",
    toolAlias: "Outil cible",
    formCode: "Formulaire",
    ruleNote: "Règle légale",
  },
  disclaimer:
    "Calendrier prévisionnel basé sur les règles légales standard. Confirmez les reports, options trimestrielles et jours fériés avec votre expert-comptable.",
  kinds: {
    VAT_RETURN: "Déclaration de TVA",
    VAT_CONTROL_STATEMENT: "Relevé de contrôle TVA",
    EC_SALES_LIST: "Déclaration d'échanges UE",
    ANNUAL_INCOME_TAX: "Déclaration annuelle d'impôt",
    FINANCIAL_STATEMENTS: "États financiers annuels",
    QUARTERLY_TAX_ADVANCE: "Acompte fiscal trimestriel",
  },
  statuses: {
    OVERDUE: "En retard",
    DUE_SOON: "Bientôt dû",
    PREPARED: "Préparé",
    UPCOMING: "À venir",
    FILED: "Déposé",
  },
  widget: {
    back: "Retour",
    selectCompany:
      "Sélectionnez une entreprise pour consulter son calendrier fiscal.",
    selectCompanyHint:
      "Les échéances s'adaptent au profil pays et au régime fiscal actif.",
    windowRange: "Fenêtre : {{from}} – {{to}}",
    disclaimerTitle: "Note de planification",
    filterAll: "Toutes ({{count}})",
    filterAction: "Action requise ({{count}})",
    filterFiled: "Déposées ({{count}})",
    colObligation: "Obligation",
    colPeriod: "Période",
    colDueDate: "Échéance",
    colStatus: "Statut",
    colAction: "Action",
    weekendShifted: "Date reportée du {{statutory}}, qui tombe un week-end.",
    daysOverdue: "En retard de {{days}}",
    dueToday: "Échéance aujourd'hui",
    filedOn: "Déposé le {{date}}",
    emptyFiltered:
      "Aucune obligation fiscale ne correspond au filtre sélectionné.",
    openDraft: "Ouvrir le brouillon",
    openFilings: "Voir les déclarations",
    downloadCsv: "Télécharger CSV",
    copyCsv: "Copier CSV",
    copiedCsv: "Copié",
    copyFailed: "Échec de la copie",
    horizonPreset: "{{days}} jours",
  },
  errors: {
    unauthorized: {
      title: "Non autorisé",
      description: "Connectez-vous pour consulter le calendrier fiscal.",
    },
    forbidden: {
      title: "Accès refusé",
      description:
        "Vous n'avez pas l'autorisation de voir ce calendrier fiscal.",
    },
    validation: {
      title: "Paramètres invalides",
      description:
        "Indiquez une entreprise, une date et un horizon valides entre 30 et 400 jours.",
    },
    notFound: {
      title: "Entreprise introuvable",
      description: "L'entreprise demandée est introuvable.",
    },
    conflict: {
      title: "Conflit",
      description: "La demande de calendrier fiscal n'a pas pu aboutir.",
    },
    server: {
      title: "Erreur serveur",
      description: "Échec du calcul du calendrier des obligations fiscales.",
    },
    network: {
      title: "Erreur réseau",
      description: "Impossible de joindre le serveur.",
    },
    unknown: {
      title: "Erreur inattendue",
      description: "Une erreur inattendue est survenue lors du calcul.",
    },
    unsavedChanges: {
      title: "Modifications non enregistrées",
      description: "Des modifications ne sont pas enregistrées.",
    },
  },
  success: {
    title: "Calendrier fiscal chargé",
    description: "Obligations fiscales calculées avec succès.",
  },
};
