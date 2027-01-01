import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  title: "Facture rectificative reçue",
  description:
    "Saisissez la facture rectificative du fournisseur. La TVA est alors reversée le bon mois.",
  billId: "Facture",
  documentNumber: "Numéro de la facture rectificative",
  documentNumberPlaceholder: "Comme sur le document",
  receivedOn: "Reçue le",
  amount: "TVA à reverser",
  bookedOn: "Comptabilisé le",
  submit: "Comptabiliser la correction",
  back: "Retour",
  openBill: "Ouvrir la facture",
  success: {
    title: "Correction de TVA comptabilisée",
    description:
      "Elle compte dans la déclaration de TVA du mois où elle est comptabilisée.",
  },
  waiting: {
    title: "Facture rectificative manquante",
    text: "La remise du fournisseur réduit la TVA que vous avez déduite. {{amount}} sont reversés le mois où sa facture rectificative arrive. Si elle n'arrive pas, ils sont comptabilisés au {{date}}.",
  },
  booked: {
    withDocument:
      "{{amount}} de TVA reversés le {{date}}, avec la facture rectificative {{number}}.",
    withoutDocument:
      "{{amount}} de TVA reversés le {{date}}. Aucune facture rectificative n'était arrivée à cette date.",
  },
  nothingWaiting:
    "Aucune correction de TVA n'est en attente sur cette facture.",
  invalidDay:
    "Choisissez un jour entre le paiement du {{date}} et aujourd'hui.",
  closedPeriod:
    "Cette TVA relève du {{date}}, mais cette période est clôturée. Rouvrez-la, puis comptabilisez à nouveau la correction.",
  overdue: {
    title: "Comptabiliser les corrections de TVA en retard",
    description:
      "Comptabilise la TVA des escomptes et des écarts dont la facture rectificative n'est pas arrivée à temps.",
    booked: "Corrections comptabilisées",
    blocked: "Bloquées par une période clôturée",
  },
  errors: {
    unauthorized: {
      title: "Non autorisé",
      description: "Connexion requise",
    },
    validation: {
      title: "Erreur de validation",
      description: "Indiquez le numéro et le jour d'arrivée du document",
    },
    server: {
      title: "Erreur serveur",
      description: "Une erreur interne s'est produite",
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
      description: "Le rôle comptable est nécessaire pour corriger la TVA",
    },
    notFound: {
      title: "Introuvable",
      description: "Facture introuvable",
    },
    conflict: {
      title: "Conflit",
      description:
        "Aucune correction de TVA n'est en attente sur cette facture",
    },
    unsavedChanges: {
      title: "Modifications non enregistrées",
      description: "Des modifications ne sont pas enregistrées",
    },
  },
  tags: {
    payment: "paiement",
    bill: "facture fournisseur",
  },
};
