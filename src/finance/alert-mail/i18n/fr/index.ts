import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  metric: {
    balance: "Solde",
    threshold: "Seuil",
    elapsed: "Heures écoulées",
    runway: "Heures restantes estimées",
    spend: "Dépenses",
    cost: "Coût fournisseur",
    charged: "Montant encaissé",
    billed: "Crédits facturés",
    count: "Commandes sans paiement",
    rate: "Taux",
    average: "Moyenne quotidienne récente",
    disputes: "Litiges",
    refunds: "Remboursements",
    cancellations: "Abonnements payants terminés",
    cap: "Plafond de dépenses",
    margin: "Marge nette",
    ledger: "Coût comptabilisé",
    unexplained: "Écart inexpliqué",
    unavailable: "Impossible de lire le solde du fournisseur.",
    emptyHosts:
      "{{provider}} n’a plus de crédit chez ses propres hébergeurs : {{hosts}}. Prix actuel en entrée et en sortie par million de tokens : {{prices}}. Notre solde n’est pas en cause : écrivez à {{provider}}.",
    exhausted: "Le fournisseur refuse les appels, car son quota est épuisé.",
    topUp:
      "Vérifiez le solde et la limite de la clé API. Rechargez le solde ou relevez la limite au besoin.",
  },
  action: "Que faire",
  buyers: "Acheteurs",
  paid: "Achats payés",
  declined: "Refus bancaires",
  sincePaid: "Heures depuis le dernier paiement",
  margins:
    "Vérifiez les tarifs et les frais des fournisseurs les plus coûteux.",
  spend:
    "Comparez les dépenses récentes du fournisseur au registre d’utilisation.",
  refunds: "Cherchez une cause commune dans les motifs de remboursement.",
  disputes: "Ouvrez les paiements contestés et vérifiez les délais de réponse.",
  cancellations:
    "Vérifiez pourquoi les périodes payées ont pris fin, notamment après un échec de renouvellement ou à l’expiration d’une période prépayée.",
  billing: "Comparez la facture du fournisseur au registre d’utilisation.",
  checkout: "Vérifiez le parcours de paiement par carte et les webhooks.",
  checkoutDeclined:
    "Repérez les points communs aux paiements inachevés. Certaines tentatives sont arrivées jusqu’à la banque.",
};
