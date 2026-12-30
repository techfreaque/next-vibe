import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  category: "Facturation",
  tags: {
    payment: "paiement",
    invoice: "facture",
    ar: "créances-clients",
  },
  post: {
    title: "Nouvelle facture",
    titleShort: "Nouvelle facture",
    description: "Préparez une facture pour votre client.",
    form: {
      title: "Nouvelle facture",
      description: "Renseignez les détails de la facture",
    },
    response: {
      success: "Facture créée",
      message: "Message d'état",
      invoice: {
        title: "Facture",
        subtitle: "Facture créée",
        id: "ID de facture",
        companyId: "ID de l'entreprise",
        customerId: "ID client",
        invoiceSequenceNumber: "Numéro de facture",
        currency: "Devise",
        status: "Statut",
        dueDate: "Échéance",
        notes: "Notes",
        amount: "Montant",
        createdAt: "Créée le",
        updatedAt: "Mise à jour le",
      },
    },
    errors: {
      unauthorized: {
        title: "Non autorisé",
        description: "Authentification requise",
      },
      validation: {
        title: "Erreur de validation",
        description: "Paramètres de facture invalides",
      },
      server: {
        title: "Erreur serveur",
        description: "Une erreur interne du serveur s'est produite",
      },
      unknown: {
        title: "Erreur inconnue",
        description: "Une erreur inconnue s'est produite",
      },
      network: {
        title: "Erreur réseau",
        description: "Une erreur réseau s'est produite",
      },
      forbidden: {
        title: "Interdit",
        description:
          "Vous devez être administrateur ou comptable de cette entreprise",
      },
      notFound: {
        title: "Introuvable",
        description: "Entreprise introuvable",
      },
      conflict: {
        title: "Conflit",
        description: "Un conflit s'est produit",
      },
      unsavedChanges: {
        title: "Modifications non enregistrées",
        description: "Des modifications ne sont pas enregistrées",
      },
    },
    success: {
      title: "Facture créée",
      description: "Facture créée à l'état de brouillon",
    },
    widget: {
      issueOnly: "Émettre sans envoyer d’e-mail",
      issuedNumber: "Facture {{number}} émise",
      issuedWithoutEmail:
        "Il reste {{amount}} à payer. Aucun e-mail n’a été envoyé.",
      taxHelp: "Saisis les prix hors TVA. Le total inclut la taxe.",
      sendNow: "Émettre la facture",
      customerMissing: "Choisissez qui reçoit cette facture.",
      closeDefaults: "Terminé",
      changeDefaults: "Modifier",
      suppliedOn: "livré le {{date}}",
      suppliedToday: "livré aujourd'hui",
      ownDate: "Date libre",
      termsCustomerNamed: "Convenu avec le client : {{name}}",
      termsCustomer: "Convenu avec le client : {{days}} jours",
      termsStandard: "{{days}} jours",
      draftNext:
        "Le total est de {{amount}}. Tu peux maintenant vérifier, émettre ou envoyer la facture.",
      draftSaved: "Brouillon de facture enregistré",
      draftSavedNumber: "Brouillon de facture nº {{number}} enregistré",
      draftHint:
        "Enregistrez un brouillon pour le vérifier avant de l’émettre.",
      items: "Lignes",
      itemsDescription:
        "Lignes de brouillon facultatives. Utilisez un taux de TVA décimal entre 0 et 1.",
      itemsTotalError: "Le total est trop élevé pour une seule facture.",
      customerSelected: "Client sélectionné",
      clearCustomer: "Retirer le client",
      back: "Retour",
      submit: "Enregistrer le brouillon",
      saving: "Enregistrement du brouillon…",
      retrySave: "Réessayer d’enregistrer le brouillon",
      saveFailed: "Impossible d’enregistrer le brouillon de facture",
      saveFailedHint:
        "Vos saisies sont toujours dans le formulaire. Vérifiez-les, puis enregistrez de nouveau le brouillon.",
      viewButton: "Voir la facture",
    },
  },
  update: {
    title: "Modifier le brouillon",
    titleShort: "Modifier",
    description:
      "Changez le client, les dates, les lignes ou les notes avant l'envoi de la facture.",
    submit: "Enregistrer les modifications",
    notFound: "Cette facture n'existe pas.",
    onlyDrafts:
      "Cette facture est déjà émise. Annulez-la ou créez un avoir pour la corriger.",
    invoiceId: { label: "Facture", description: "Le brouillon à modifier" },
    linesDescription:
      "La liste complète des lignes. Une ligne avec identifiant est modifiée, sans identifiant elle est ajoutée, une ligne absente est supprimée.",
    success: {
      title: "Brouillon enregistré",
      description: "La facture affiche vos modifications.",
    },
  },
  companyId: {
    label: "Entreprise",
    description: "L'entreprise qui émet cette facture",
    placeholder: "Saisir l'ID de l'entreprise",
  },
  partnerId: {
    label: "Client",
    description:
      "Choisissez le client dans vos contacts. Nom, e-mail et délai de paiement sont repris.",
  },
  paymentTermsId: {
    label: "Conditions de paiement",
    description:
      "Échéances et escompte. Laissez vide pour reprendre les conditions du client.",
  },
  customerId: {
    label: "Compte client (inscrit en ligne)",
    description: "Recherchez le client par son nom.",
    placeholder: "Saisir l'ID client",
  },
  dueDate: {
    label: "Échéance",
    description:
      "Laissez vide pour appliquer les conditions du client, ou 30 jours s'il n'en a pas.",
    placeholder: "Choisir l'échéance",
  },
  currency: {
    code: "{{code}}",
    label: "Devise",
    description: "Devise de la facture",
    placeholder: "Devise de l’entreprise",
  },
  notes: {
    label: "Notes",
    description: "Notes facultatives affichées sur la facture",
    placeholder: "ex. Conditions de paiement : 30 jours",
  },
  supplyDate: {
    label: "Date de livraison",
    description:
      "Jour de la livraison des biens ou de la prestation. Par défaut, la date d’émission.",
  },
  vatTreatment: {
    label: "Traitement TVA",
    description:
      "TVA nationale, autoliquidation ou exonération. L’autoliquidation et les opérations UE exigent le numéro de TVA du client.",
    options: {
      DOMESTIC: "Vente nationale avec TVA",
      REVERSE_CHARGE_DOMESTIC: "Autoliquidation nationale",
      EU_SERVICES_REVERSE_CHARGE:
        "Services à une entreprise de l’UE (autoliquidation)",
      EU_GOODS_EXEMPT: "Biens à une entreprise de l’UE (exonéré)",
      EU_TRIANGULAR:
        "Opération triangulaire intracommunautaire (intermédiaire)",
      EXPORT_EXEMPT: "Export hors UE (exonéré)",
      SERVICES_OUTSIDE_EU:
        "Services à des clients hors UE (non soumis à la TVA du vendeur)",
      EXEMPT: "Opération exonérée de TVA",
    },
  },
};
