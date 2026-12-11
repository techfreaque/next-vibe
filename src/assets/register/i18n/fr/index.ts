import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tags: {
    assets: "immobilisations",
    lowValue: "biens de faible valeur",
    transfers: "transferts d'immobilisations",
    counts: "inventaire des immobilisations",
  },
  enums: {
    countStatus: {
      open: "Inventaire en cours",
      approved: "Validé",
    },
    countResult: {
      pending: "Pas encore compté",
      found: "En place",
      moved: "Ailleurs",
      damaged: "Endommagé",
      missing: "Manquant",
      unregistered: "Hors registre",
    },
    transferSource: {
      transfer: "Transfert",
      count: "Inventaire",
      edit: "Modification de la fiche",
    },
    lowValueState: {
      candidate: "Pas encore comptabilisé",
      expensed: "Passé en charges",
      capitalized: "Immobilisé",
    },
  },
  fields: {
    companyId: "Entreprise",
    assetId: "Immobilisation",
    inventoryNumber: "N° d'inventaire",
    name: "Immobilisation",
    acquisitionCost: "Coût d'acquisition",
    currency: "Devise",
    acquiredOn: "Acquis le",
    location: "Emplacement",
    responsiblePerson: "Responsable",
    department: "Service",
    custodian: "Détenteur",
    state: "État",
    expensedOn: "Comptabilisé le",
    journalEntry: "Écriture",
    threshold: "Seuil de faible valeur",
    thresholdHelp:
      "Les biens jusqu'à ce montant passent directement en charges et restent suivis hors bilan.",
    thresholdSource: "Seuil fixé par",
    legalBasis: "Base légale",
    eventDate: "Date de comptabilisation",
    expenseAccountId: "Compte de charges",
    clearingAccountId: "Compte où figure l'achat",
    clearingAccountHelp:
      "En général le compte d'attente des acquisitions sur lequel la facture fournisseur a été passée.",
    notes: "Notes",
    transferDate: "Date du transfert",
    toLocation: "Nouvel emplacement",
    toResponsible: "Nouveau responsable",
    toResponsibleHelp:
      "Laissez vide pour reprendre le nom du nouveau détenteur.",
    toDepartmentId: "Nouveau service",
    toEmployeeId: "Nouveau détenteur",
    reason: "Motif",
    source: "Origine",
    from: "De",
    to: "Vers",
    countDate: "Date de l'inventaire",
    countNumber: "Inventaire",
    scopeLocation: "Uniquement cet emplacement",
    scopeDepartmentId: "Uniquement ce service",
    status: "Statut",
    lineId: "Ligne",
    result: "Résultat",
    observedLocation: "Trouvé où",
    note: "Remarque",
    description: "Description de l'objet",
    expected: "Attendu",
    found: "Trouvé",
    moved: "Déplacé",
    damaged: "Endommagé",
    missing: "Manquant",
    unregistered: "Hors registre",
    pending: "À compter",
    missingCost: "Coût des biens manquants",
    total: "Total",
    items: "Immobilisations",
    transfers: "Transferts",
    counts: "Inventaires",
    lines: "Lignes",
    approvalNote: "Note de validation",
    approvedBy: "Validé",
  },
  lowValue: {
    list: {
      title: "Biens de faible valeur",
      titleShort: "Faible valeur",
      description:
        "Les biens sous votre seuil : en charges tout de suite, et toujours suivis pour l'inventaire et la responsabilité.",
      success: "Biens de faible valeur chargés",
      show: "Afficher",
      empty: "Aucun bien de faible valeur",
      emptyMessage:
        "Aucun bien dans cette devise ne passe sous le seuil. Enregistrez un nouveau bien ou relevez le seuil.",
      sourceCompany: "Votre politique comptable",
      sourceProfile:
        "Valeur du pays (brouillon, à valider avec votre comptable)",
      sourceNone: "Non défini",
      noThreshold:
        "Cette entreprise n'a pas encore de seuil de faible valeur. Fixez-en un pour classer les biens.",
      otherCurrency:
        "Biens dans une autre devise, non comparés au seuil : {{count}}",
      expense: "Passer en charges",
      setPolicy: "Fixer le seuil",
    },
    policy: {
      title: "Seuil de faible valeur",
      titleShort: "Fixer le seuil",
      description:
        "Votre politique comptable : les biens jusqu'à ce montant passent en charges à l'achat et restent suivis hors bilan.",
      success: "Seuil enregistré",
      submit: "Enregistrer le seuil",
    },
    expense: {
      title: "Passer un bien de faible valeur en charges",
      titleShort: "Passer en charges",
      description:
        "Comptabilise tout le coût en une écriture sur un compte de charges. Le bien reste suivi pour l'inventaire et la responsabilité, sans amortissement.",
      success: "Bien passé en charges",
      submit: "Comptabiliser la charge",
      replay: "Déjà comptabilisé",
    },
  },
  transfers: {
    list: {
      title: "Transferts d'immobilisations",
      titleShort: "Transferts",
      description:
        "Qui avait quel bien, où et depuis quand : chaque mouvement entre emplacements, personnes et services.",
      success: "Transferts chargés",
      show: "Afficher",
      empty: "Aucun transfert",
      emptyMessage: "Transférez un bien pour démarrer son historique.",
      newTransfer: "Transférer un bien",
    },
    create: {
      title: "Transférer un bien",
      titleShort: "Transférer",
      description:
        "Confie un bien à un autre emplacement, une autre personne ou un autre service. L'ancienne et la nouvelle affectation restent dans l'historique.",
      success: "Bien transféré",
      submit: "Transférer",
    },
  },
  counts: {
    list: {
      title: "Inventaire des immobilisations",
      titleShort: "Inventaires",
      description:
        "Inventaire physique de vos immobilisations : ce qui a été trouvé, ce qui a bougé, ce qui manque.",
      success: "Inventaires chargés",
      show: "Afficher",
      empty: "Aucun inventaire",
      emptyMessage:
        "Lancez un inventaire pour comparer le registre avec ce qui est sur place.",
      newCount: "Lancer un inventaire",
      open: "Ouvrir",
    },
    create: {
      title: "Lancer un inventaire",
      titleShort: "Lancer l'inventaire",
      description:
        "Liste tous les biens du registre à la date de l'inventaire (ou un seul emplacement ou service) pour les cocher sur place.",
      success: "Inventaire lancé",
      submit: "Lancer l'inventaire",
    },
    detail: {
      title: "Inventaire",
      titleShort: "Inventaire",
      description:
        "Cochez chaque bien puis validez l'inventaire quand toutes les lignes sont faites.",
      success: "Inventaire chargé",
      record: "Saisir",
      addFind: "Ajouter un objet hors registre",
      approve: "Valider l'inventaire",
      retire: "Sortir du registre",
      allCounted:
        "Toutes les lignes sont comptées. Validez l'inventaire pour appliquer les déplacements.",
      pendingLeft: "Lignes restant à compter : {{count}}",
      missingHint:
        "Les biens manquants restent au registre jusqu'à leur sortie avec un motif.",
      approvedOn: "Validé le {{date}}",
    },
    record: {
      title: "Saisir un résultat d'inventaire",
      titleShort: "Saisir",
      description:
        "Qu'avez-vous constaté pour ce bien ? Pour un objet hors registre, laissez la ligne vide et décrivez-le.",
      success: "Résultat enregistré",
      submit: "Enregistrer",
    },
    approve: {
      title: "Valider l'inventaire",
      titleShort: "Valider",
      description:
        "Clôt l'inventaire. Les biens trouvés ailleurs passent à l'emplacement saisi, les manquants sont listés pour sortie.",
      success: "Inventaire validé",
      submit: "Valider",
      moved: "Biens déplacés vers leur nouvel emplacement : {{count}}",
      skipped:
        "Déplacements ignorés, le bien ayant été transféré après le début de l'inventaire : {{count}}",
    },
  },
  errors: {
    validation: {
      title: "Vérifiez la saisie",
      description: "Certains champs manquent ou sont invalides.",
    },
    network: {
      title: "Erreur réseau",
      description: "Le serveur est injoignable. Réessayez.",
    },
    unauthorized: {
      title: "Connexion requise",
      description:
        "Connectez-vous pour travailler sur le registre des immobilisations.",
    },
    forbidden: {
      title: "Accès refusé",
      description:
        "Il faut le rôle comptable, administrateur ou propriétaire dans cette entreprise.",
    },
    notFound: {
      title: "Introuvable",
      description:
        "Ce bien ou cet inventaire n'existe pas dans cette entreprise.",
    },
    server: {
      title: "Un problème est survenu",
      description: "Le registre n'a pas pu être mis à jour. Réessayez.",
    },
    unknown: {
      title: "Erreur inattendue",
      description: "Un incident inattendu s'est produit. Réessayez.",
    },
    unsavedChanges: {
      title: "Modifications non enregistrées",
      description: "Vous avez des modifications non enregistrées.",
    },
    conflict: {
      title: "Impossible pour l'instant",
      description:
        "L'enregistrement a changé ou n'est pas dans le bon état. Rechargez et réessayez.",
    },
    noThreshold:
      "Fixez d'abord un seuil de faible valeur pour cette entreprise.",
    aboveThreshold: "Ce bien coûte plus que le seuil de faible valeur.",
    currencyMismatch: "Le bien est dans une autre devise que le seuil.",
    notAcquired:
      "Seuls les biens pas encore mis en service peuvent passer en charges comme biens de faible valeur.",
    alreadyPosted: "Ce bien a déjà une immobilisation ou une autre écriture.",
    periodClosed:
      "La date de comptabilisation tombe dans une période clôturée.",
    accountsInvalid:
      "Choisissez deux comptes différents, actifs et mouvementables de cette entreprise.",
    journalPostFailed: "L'écriture n'a pas pu être passée.",
    retired: "Un bien sorti du registre ne peut pas être transféré.",
    nothingChanged:
      "Modifiez au moins l'emplacement, la personne ou le service.",
    dateBeforeAcquired: "La date précède l'acquisition du bien.",
    dateBeforeLastTransfer: "La date précède le dernier transfert du bien.",
    dateInFuture: "La date ne peut pas être dans le futur.",
    departmentInvalid: "Choisissez un service actif de cette entreprise.",
    employeeInvalid: "Choisissez un salarié actif de cette entreprise.",
    countClosed: "Cet inventaire est déjà validé.",
    pendingLines: "Comptez toutes les lignes avant de valider.",
    lineInvalid: "Choisissez une ligne de cet inventaire.",
    descriptionRequired: "Décrivez l'objet trouvé.",
    observedLocationRequired: "Indiquez où le bien a été trouvé.",
    unregisteredNoLine:
      "Un objet hors registre n'a pas de ligne : laissez la ligne vide.",
    noAssetsInScope: "Aucun bien du registre ne correspond à cet inventaire.",
  },
};
