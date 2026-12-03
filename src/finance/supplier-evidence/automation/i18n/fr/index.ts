import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  title: "Comptabilisation automatique des coûts fournisseurs",
  description:
    "Analyser les pièces et comptabiliser les factures réceptionnées dont le traitement fiscal a été vérifié.",
  company: "Entreprise",
  preview: "Aperçu uniquement",
  from: "Date de début (AAAA-MM-JJ)",
  through: "Date de fin (AAAA-MM-JJ)",
  scanMailbox: "Analyser la boîte de factures",
  mailLimit: "Nombre maximal de messages",
  reviewedBills: "Approbations de factures vérifiées",
  result: "Bilan de l’exécution",
  providerBindings: "Fournisseurs associés",
  monitoringReadings: "Relevés de suivi exclus",
  providerDocuments: "Pièces fournisseurs enregistrées",
  prepaidFunding: "Recharges de crédit enregistrées",
  processorFeeSources: "Frais de paiement vérifiés",
  processorFeesWithoutBill: "Frais de paiement sans justificatif",
  processorFeesWithAmbiguousOwner:
    "Frais de paiement dont l’entreprise reste à déterminer",
  mailbox: "Boîte de réception",
  scanned: "Messages analysés",
  newDrafts: "Nouveaux brouillons",
  existing: "Brouillons existants",
  review: "Pièces à vérifier",
  skipped: "Messages ignorés",
  limitReached: "Limite de messages atteinte",
  eligible: "Approbations prêtes à comptabiliser",
  posted: "Factures comptabilisées",
  replayed: "Déjà comptabilisées",
  blocked: "Bloqué",
  disabled: "Désactivé",
  errors: {
    fields:
      "Sélectionnez une entreprise et des dates valides. Pour comptabiliser une période passée, indiquez les factures vérifiées et désactivez l’analyse de la boîte.",
    forbidden: "Seul le propriétaire de l’entreprise peut lancer cette tâche.",
    read: "Le traitement des coûts fournisseurs n’a pas pu aboutir.",
    conflict:
      "Le justificatif comptable est en conflit avec une pièce existante.",
  },
};
