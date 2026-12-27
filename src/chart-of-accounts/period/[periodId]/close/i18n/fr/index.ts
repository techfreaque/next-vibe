import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  checklist: {
    title: "Liste de clôture",
    bank: "Mouvements bancaires à rapprocher",
    bills: "Factures fournisseurs à vérifier",
    drafts: "Écritures en brouillon",
    vat: "Taux de TVA à corriger",
    vatUnavailable: "Aucune donnée de taux à vérifier",
    vatScope:
      "Comptabilité · Taux des factures de vente comptabilisées dont la date de livraison ou de prestation est renseignée.",
    accountant: "Responsable · Comptabilité",
    openRecord: "Ouvrir {{reference}}",
    more: "Encore {{count}} pièces. Traitez les pièces affichées, puis actualisez la liste.",
    backToChecklist: "Revenir à la liste de contrôle de clôture",
    refresh: "Actualiser les contrôles",
    accruals: "Vérifier le rattachement des charges et produits",
    accrualEvidence: "Justificatif du contrôle de rattachement",
    accrualHelp:
      "Indiquez la référence de la feuille de travail ou de l’écriture. Si aucune régularisation n’est nécessaire, indiquez pourquoi.",
    statutory: "Validations réglementaires",
    statutoryHelp:
      "La comptabilité vérifie et valide les déclarations séparément. Le verrouillage consigne la revue des comptes.",
    receipt: "Trace du verrouillage",
    actor: "Verrouillé par",
    time: "Verrouillé le (UTC)",
    lockButton: "Verrouiller la période",
    lockHelp:
      "Le verrouillage empêche d’ajouter ou de modifier des écritures sur ces dates. Un administrateur ou le propriétaire de la société peut rouvrir une période verrouillée en cours d’exercice.",
    adminOnly:
      "Un administrateur ou le propriétaire de la société doit valider la revue et verrouiller la période.",
    reviewAccess:
      "La comptabilité, les administrateurs et le propriétaire de la société peuvent consulter cette liste.",
    conflict: "Impossible de verrouiller la période",
    blocked:
      "Traitez les points en suspens et actualisez la liste avant de verrouiller.",
    stale: "La période a changé. Actualisez la liste et reprenez le contrôle.",
  },
  post: {
    title: "Clôturer la période",
    titleShort: "Clôturer",
    description:
      "Vérifiez la liste de clôture et verrouillez la période comptable.",
    periodId: {
      label: "Période comptable",
      description: "Choisissez la période ouverte à clôturer",
      placeholder: "Choisir une période",
    },
    errors: {
      unauthorized: {
        title: "Connexion requise",
        description: "Veuillez vous connecter pour continuer",
      },
      validation: {
        title: "Erreur de saisie",
        description: "Choisissez une période comptable valide",
      },
      forbidden: {
        title: "Accès refusé",
        description:
          "Un administrateur ou le propriétaire de la société doit verrouiller la période.",
      },
      server: {
        title: "Erreur serveur",
        description: "Impossible de clôturer la période",
      },
      unknown: {
        title: "Erreur inattendue",
        description: "Une erreur imprévue est survenue",
      },
      conflict: {
        title: "Brouillons en attente",
        description:
          "Toutes les écritures doivent être validées avant la clôture",
      },
      network: {
        title: "Erreur réseau",
        description: "Impossible de joindre le serveur",
      },
      notFound: {
        title: "Introuvable",
        description: "Période comptable introuvable",
      },
      unsavedChanges: {
        title: "Modifications non enregistrées",
        description: "Vous avez des modifications non enregistrées",
      },
    },
    success: {
      title: "Période clôturée",
      description: "La période comptable a été clôturée",
    },
    widget: {
      closeNamed: "Clôturer {{name}}",
      draftCount: "Écritures en brouillon",
      reviewDrafts: "Vérifier les brouillons",
      checkingPeriod: "Vérification de la période…",
      checkingDrafts: "Vérification des écritures en brouillon…",
      previewFailed: "Impossible de charger les détails de la période",
      draftCheckFailed: "Impossible de vérifier les écritures en brouillon",
      alreadyClosedTitle: "Période déjà clôturée",
      alreadyClosedMessage:
        "Cette période comptable est déjà clôturée. Aucune autre action n’est nécessaire.",
      notOpenTitle: "Impossible de clôturer cette période",
      notOpenMessage:
        "Seule une période comptable ouverte peut être clôturée. Une période verrouillée ne peut pas être clôturée à nouveau.",
      draftsBlocking:
        "{{count}} écritures en brouillon restent ouvertes sur cette période. Validez-les ou supprimez-les avant de clôturer.",
      unbalancedWarning:
        "Les débits et crédits validés ne sont pas équilibrés pour cette période. Vérifiez la balance générale et le contrôle des écritures avant de clôturer.",
      closedLabel: "Clôturée",
      failedLabel: "Échec",
      confirmTitle: "Clôturer la période comptable ?",
      confirmDescription:
        "Une fois la période fermée, il faut qu’un administrateur habilité la rouvre pour passer de nouvelles écritures.",
      confirmButton: "Oui, clôturer la période",
      cancelButton: "Annuler",
    },
  },
  title: "Clôturer la période",
  description: "Clôturer une période comptable",
  category: "Plan comptable",
  tag: "Période",
};
