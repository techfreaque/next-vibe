import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  title: "Facture électronique",
  titleShort: "Facture électronique",
  description:
    "Exportez une facture ou un avoir émis au format Peppol BIS Billing 3.0 (UBL, EN 16931).",
  invoiceId: {
    label: "Facture",
    description: "La facture ou l'avoir émis à exporter",
  },
  buyerReference: {
    label: "Référence de l’acheteur",
    description:
      "Saisissez la référence fournie par l’acheteur. Pour une administration allemande, utilisez son Leitweg-ID.",
  },
  response: {
    invoiceNumber: "Numéro du document",
    isCreditNote: "Avoir",
    fileName: "Nom du fichier",
    ready: "Prêt à l'envoi",
    missingFields: "Informations manquantes",
    xml: "XML",
  },
  sandbox: {
    unavailable:
      "Le test Peppol est disponible pour les factures d’entreprise.",
    recipientUnavailable: "Le destinataire de test est introuvable.",
    rejected: "L’environnement de test a rejeté le document.",
    failed: "Le test Peppol a échoué.",
    run: "Lancer un test Peppol",
    description:
      "Le test reprend les contrôles de l’export. La recherche du destinataire et la livraison sont simulées localement. Un prestataire Peppol est nécessaire pour une transmission valable.",
    received: "Reçu dans l’environnement de test",
    validationFailed: "Le document a échoué à la validation de test",
    receipt: "Accusé de réception de test {{receiptId}}",
    recipient: "Destinataire de test local {{recipient}}",
    sha256: "Empreinte SHA-256 du XML reçu {{sha256}}",
  },
  widget: {
    suggested: {
      xrechnung:
        "Ce client est un organisme public avec une Leitweg-ID : envoyez la XRechnung.",
      zugferd:
        "Client allemand : envoyez la facture en PDF. La facture électronique est dedans (ZUGFeRD).",
      peppol:
        "Client à l'étranger ou sans adresse allemande : envoyez le fichier XML ci-dessous.",
    },
    xrechnungMore: "XRechnung pour les administrations allemandes exige aussi",
    editCustomer: "Modifier le client",
    editCompany: "Modifier l’entreprise",
    groupInvoice: "Facture",
    groupCustomer: "Client",
    groupCompany: "Votre entreprise",
    frozenHint:
      "Une facture émise ne change plus. Complétez ces informations pour les prochaines. Si le client a besoin de celle-ci au format électronique, annulez-la et émettez-la à nouveau.",
    missingFrozen: "Cette facture a été émise sans ces informations",
    peppol: "Télécharger le XML Peppol",
    slovak: "Télécharger le XML eFaktúra",
    xrechnung: "XML XRechnung",
    sendHint:
      "Envoyez le fichier XML téléchargé via votre prestataire de facturation électronique.",
    back: "Retour",
    submit: "Préparer la facture électronique",
    invoice: "Facture {{number}}",
    creditNote: "Avoir {{number}}",
    ready: "Prêt. Toutes les mentions obligatoires EN 16931 sont présentes.",
    missing: "Complétez ces informations avant d'envoyer le fichier :",
    download: "Télécharger le XML",
    copy: "Copier le XML",
    copied: "XML copié",
    copyFailed: "Impossible de copier le XML",
    preview: "Afficher le XML",
    disclaimer: "Nous fournissons des outils, pas de conseil fiscal.",
  },
  fields: {
    bt10: "Référence de l’acheteur",
    bt35: "Rue de l’émetteur",
    bt37: "Ville de l’émetteur",
    bt38: "Code postal de l’émetteur",
    bt42: "Téléphone de l’émetteur",
    bt43: "E-mail de l’émetteur",
    bt50: "Rue de l’acheteur",
    bt52: "Ville de l’acheteur",
    bt53: "Code postal de l’acheteur",
    bt1: "Numéro du document",
    bt2: "Date d'émission",
    bt5: "Devise",
    bt9: "Date d'échéance",
    bt27: "Nom de votre entreprise",
    bt31: "Votre numéro de TVA",
    bt34: "Votre adresse électronique (numéro de TVA, identifiant fiscal ou numéro d'immatriculation)",
    bt40: "Pays de votre entreprise",
    bt44: "Nom du client",
    bt48: "Numéro de TVA du client",
    bt49: "Adresse électronique du client (numéro de TVA, identifiant fiscal ou numéro d'immatriculation)",
    bt55: "Adresse du client avec le pays",
    bt153: "Une désignation sur chaque ligne",
    bg25: "Au moins une ligne",
  },
  errors: {
    validation: {
      title: "Requête invalide",
      description: "Vérifiez la référence de la facture.",
    },
    network: {
      title: "Erreur réseau",
      description: "La facture électronique n'a pas pu être chargée.",
    },
    unauthorized: {
      title: "Connexion requise",
      description:
        "Veuillez vous connecter pour exporter des factures électroniques.",
    },
    forbidden: {
      title: "Accès refusé",
      description: "Vous n'avez pas accès à ce document.",
    },
    notFound: {
      title: "Document introuvable",
      description: "Cette facture n'existe pas.",
    },
    server: {
      title: "Échec de l'export",
      description:
        "La facture électronique n'a pas pu être générée. Veuillez réessayer.",
    },
    unknown: {
      title: "Erreur inconnue",
      description: "Une erreur s'est produite.",
    },
    unsavedChanges: {
      title: "Modifications non enregistrées",
      description: "Enregistrez d'abord vos modifications.",
    },
    conflict: {
      title: "Pas encore émise",
      description:
        "Émettez la facture avant de l'exporter en facture électronique.",
    },
  },
  success: {
    title: "Facture électronique prête",
    description: "Le fichier Peppol est prêt.",
  },
  tags: {
    payment: "paiement",
    invoice: "facture",
    eInvoice: "facture électronique",
  },
};
