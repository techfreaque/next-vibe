import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  lineShape: {
    positionNumber: "Position",
    section: "Lot",
    unit: "Unité",
  },
  category: "Paiements",
  tags: { payment: "paiement", invoice: "facture" },
  get: {
    title: "Voir la facture",
    titleShort: "Voir la facture",
    description: "Consultation publique de la facture via un lien sécurisé",
    form: {
      title: "Facture",
      description: "Consultez le détail de votre facture",
    },
    response: {
      id: "ID de facture",
      invoiceNumber: "Numéro de facture",
      currency: "Devise",
      status: "Statut",
      amount: "Montant",
      dueDate: "Échéance",
      notes: "Notes",
      createdAt: "Date d'émission",
      companyName: "Entreprise",
      companyEmail: "E-mail de l'entreprise",
      paymentUrl: "Lien de paiement en ligne",
      bankIban: "IBAN",
      bankBic: "BIC",
      qrKind: "Norme QR de paiement",
      qrSvg: "QR code de paiement",
      lineId: "ID de ligne",
      lineDescription: "Description",
      productId: "Produit",
      quantity: "Quantité",
      unitPrice: "Prix unitaire",
      taxRate: "Taux de TVA",
      taxAmount: "TVA",
      lineTotal: "Total de la ligne",
      sortOrder: "Ordre",
      lineCreatedAt: "Créée le",
      lineUpdatedAt: "Mise à jour le",
    },
    errors: {
      unauthorized: {
        title: "Non autorisé",
        description: "Authentification requise",
      },
      validation: {
        title: "Lien invalide",
        description: "Le lien de la facture est invalide ou mal formé",
      },
      server: {
        title: "Erreur serveur",
        description: "Erreur interne du serveur",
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
        title: "Accès refusé",
        description: "Lien de facture invalide ou expiré",
      },
      notFound: { title: "Introuvable", description: "Facture introuvable" },
      conflict: {
        title: "Conflit",
        description: "Conflit sur l'état de la facture",
      },
      unsavedChanges: {
        title: "Modifications non enregistrées",
        description: "Des modifications ne sont pas enregistrées",
      },
    },
    success: { title: "Facture", description: "Le détail de votre facture" },
  },
  invoiceId: { label: "ID de facture", description: "La facture à consulter" },
  token: {
    label: "Jeton d'accès",
    description: "Jeton d'accès sécurisé reçu dans l'e-mail de votre facture",
  },
  widget: {
    submit: "Voir la facture",
    payOnline: "Payer en ligne",
    noLongerValid: "Cette facture n’est plus valable",
    noLongerValidHint:
      "L’émetteur l’a annulée. Ne la payez pas. Une question ? Contactez l’entreprise qui l’a envoyée.",
    bankTransfer: "Virement bancaire",
    scanToPay: "Scanner avec votre application bancaire",
    epcQr: "SEPA GiroCode (EPC)",
    payBySquareQr: "PAY by square",
  },
};
