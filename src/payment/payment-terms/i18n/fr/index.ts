import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  category: "Paiements",
  subCategory: "Conditions de paiement",
  tags: {
    paymentTerms: "conditions de paiement",
  },
  defaults: {
    immediate: "Paiement comptant",
    days14: "14 jours net",
    days30: "30 jours net",
    days30Discount2: "30 jours net, escompte de 2 % à 10 jours",
    half30: "50 % comptant, 50 % à 30 jours",
  },
  describe: {
    now: "{{percent}} % immédiatement",
    days: "{{percent}} % à {{days}} jours",
    endOfMonth: "{{percent}} % à {{days}} jours fin de mois",
    discount: "Escompte de {{discount}} % pour paiement sous {{days}} jours",
  },
  schedule: {
    heading: "Conditions de paiement : {{name}}",
    instalment: "{{amount}} à régler le {{date}}",
    discount:
      "Réglez {{amount}} avant le {{date}} (escompte de {{percent}} % pour paiement anticipé)",
  },
  fields: {
    companyId: {
      label: "Société",
      description:
        "La société à laquelle appartiennent ces conditions de paiement.",
      placeholder: "Choisissez une société",
    },
    termId: {
      label: "Conditions de paiement",
      description: "Les conditions de paiement à modifier.",
    },
    name: {
      label: "Libellé",
      description:
        "Affiché sur les factures et dans les listes de choix, par exemple 30 jours net.",
      placeholder: "30 jours net",
    },
    note: {
      label: "Mention sur les documents",
      description:
        "Imprimée sur les factures. Laissez vide pour imprimer les échéances.",
      placeholder: "Payable à 30 jours, sans escompte.",
    },
    lines: {
      label: "Échéances",
      description:
        "Chaque échéance représente une part du total, exigible après un nombre de jours donné. Le total des parts doit faire 100 %.",
    },
    percent: { label: "Part (%)" },
    days: { label: "Jours" },
    endOfMonth: { label: "Fin de mois" },
    discountPercent: { label: "Escompte (%)" },
    discountDays: { label: "Délai d'escompte (jours)" },
  },
  response: {
    id: "ID",
    name: "Libellé",
    summary: "Échéances",
    note: "Mention sur les documents",
    isActive: "Actives",
    isDefault: "Par défaut",
    canWrite: "Modifiable",
    lineCount: "Échéances",
  },
  list: {
    title: "Conditions de paiement",
    titleShort: "Conditions de paiement",
    description: "Délais, échéances et escomptes utilisés par vos factures.",
    success: {
      title: "Conditions de paiement chargées",
      description: "Les conditions de paiement de la société sont affichées.",
    },
    widget: {
      add: "Nouvelles conditions de paiement",
      edit: "Modifier",
      archive: "Archiver",
      empty: "Aucune condition de paiement pour le moment.",
      standardBadge: "Par défaut",
    },
  },
  create: {
    title: "Nouvelles conditions de paiement",
    titleShort: "Nouvelles conditions",
    description: "Définissez les échéances et, si besoin, un escompte.",
    success: {
      title: "Conditions de paiement créées",
      description: "Vous pouvez les choisir sur un contact ou une facture.",
    },
  },
  update: {
    title: "Modifier les conditions de paiement",
    titleShort: "Modifier",
    description:
      "Les modifications s'appliquent aux nouvelles factures. Les factures émises conservent leur échéancier.",
    success: {
      title: "Conditions de paiement enregistrées",
      description:
        "Les nouvelles factures utiliseront les conditions modifiées.",
    },
  },
  archive: {
    title: "Archiver les conditions de paiement",
    titleShort: "Archiver",
    description: "Masque ces conditions dans les listes de choix.",
    success: {
      title: "Conditions de paiement archivées",
      description: "Elles n'apparaissent plus dans les listes de choix.",
    },
    widget: {
      consequence:
        "Les contacts qui utilisent ces conditions les conservent jusqu'à ce que vous en choisissiez d'autres. Les factures émises ne changent pas.",
    },
  },
  lineEditor: {
    add: "Ajouter une échéance",
    remove: "Supprimer",
    total: "Total : {{percent}} %",
  },
  widget: {
    back: "Retour",
    cancel: "Annuler",
    create: "Créer",
    save: "Enregistrer",
  },
  errors: {
    sumNot100: "La somme des parts des échéances doit faire exactement 100 %.",
    discountDays:
      "Le délai d'escompte ne peut pas dépasser le délai de l'échéance.",
    termNotFound:
      "Ces conditions de paiement n'existent pas dans cette société.",
    noCompany: "Vous n'êtes encore membre d'aucune société.",
    validation: {
      title: "Vérifiez votre saisie",
      description: "Certaines valeurs manquent ou sont hors limites.",
    },
    network: {
      title: "Erreur réseau",
      description: "Le serveur est injoignable. Réessayez.",
    },
    unauthorized: {
      title: "Connexion requise",
      description: "Connectez-vous pour gérer les conditions de paiement.",
    },
    forbidden: {
      title: "Accès refusé",
      description:
        "Votre rôle dans cette société ne permet pas de modifier les conditions de paiement.",
    },
    notFound: {
      title: "Introuvable",
      description:
        "Ces conditions de paiement n'existent pas dans cette société.",
    },
    server: {
      title: "Erreur serveur",
      description: "Les conditions de paiement n'ont pas pu être traitées.",
    },
    unknown: {
      title: "Erreur inattendue",
      description: "Une erreur s'est produite. Réessayez.",
    },
    unsavedChanges: {
      title: "Modifications non enregistrées",
      description: "Enregistrez ou annulez d'abord vos modifications.",
    },
    conflict: {
      title: "Conflit",
      description:
        "Les conditions de paiement ont été modifiées entre-temps. Rechargez la page et réessayez.",
    },
  },
  missedDiscount: {
    late: "L'escompte a pris fin le {{date}} et le paiement est arrivé plus tard. Le reste est encore dû.",
    short:
      "Le montant payé ne suffit pas pour l'escompte. Le reste est encore dû.",
  },
};
