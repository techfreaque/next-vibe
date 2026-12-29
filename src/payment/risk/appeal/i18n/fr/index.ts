import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tag: "Contestations de remboursements de sécurité",
  customer: {
    title: "Contestations de paiements",
    refundedTitle: "Nous vous avons remboursé {{amount}}",
    voidedTitle: "Nous avons annulé un paiement de {{amount}}",
    paidOn: "Paiement par carte du {{date}}",
    description:
      "Retrouvez les paiements par carte que nous avons remboursés ou annulés par mesure de sécurité et suivez vos contestations.",
    appeal: "Demander un réexamen avec une pièce d’identité",
    decidedOn: "Décision rendue le {{date}}",
    reason:
      "Nous avons remboursé le paiement car nous n’avons pas pu confirmer qu’il venait du titulaire de la carte.",
    reasonVoided:
      "Nous avons annulé ce paiement avant de débiter votre carte, car nous n’avons pas pu confirmer qu’il venait du titulaire.",
    notStarted: "Aucune demande envoyée",
    approved: "Vous pouvez de nouveau payer par carte.",
    denied:
      "Vous pouvez toujours payer en cryptomonnaie et utiliser l’offre gratuite.",
  },
  submit: {
    title: "Contester une décision de paiement",
    description:
      "Indiquez les données de la carte utilisée pour ce paiement. Envoyez une pièce d’identité au nom du titulaire et un selfie où vous tenez la pièce et le code écrit à la main. Vous pouvez masquer tout ce qui figure sur la pièce sauf votre nom et votre photo.",
    cardLast4: "Quatre derniers chiffres de la carte",
    issuerCountry: "Pays d’émission de la carte",
    countryHelp: "Saisissez le code pays à deux lettres, par exemple FR ou BE.",
    documentType: "Type de pièce d’identité",
    document: "Photo de votre pièce d’identité",
    selfie: "Selfie avec la pièce et le code",
    privacy:
      "Une personne examine votre demande et compare les photos. Nous les conservons dans notre base de données jusqu’à la décision, puis nous les supprimons. Aucun fournisseur d’IA ne les reçoit.",
    consent:
      "Je consens à ce qu’une personne compare mon visage sur le selfie à la photo de ma pièce pour examiner cette contestation.",
    message: "Que s’est-il passé ?",
    send: "Envoyer la contestation",
    done: "Votre contestation a bien été reçue.",
  },
  review: {
    title: "Contestations de remboursements de sécurité",
    description:
      "Examinez les contestations des clients après un remboursement par mesure de sécurité.",
    allStatuses: "Tous les statuts",
    clearFilters: "Effacer les filtres",
    empty: "Aucune contestation ne correspond à ces filtres.",
    customer: "Identifiant du compte",
    identity: "Vérification d’identité pour ce remboursement",
    openProof: "Voir les justificatifs",
    proofInstructions:
      "Vérifiez le nom du titulaire sur la pièce, comparez les photos et contrôlez le code manuscrit avant de décider.",
    cardMatched:
      "Les chiffres et le pays d’émission de la carte correspondent.",
    cardUnverified: "Les données de la carte n’ont pas pu être vérifiées.",
    noIdentity: "Aucune vérification enregistrée",
    submittedAt: "Reçue le",
    decidedAt: "Décision rendue le",
    reviewer: "Identifiant de la personne chargée de l’examen",
    deletedReviewer: "Compte supprimé",
    decide: "Statuer sur la contestation",
    decideDescription: "Consignez la décision et les motifs qui la justifient.",
    note: "Note interne",
    noteHint:
      "Indiquez sur quels éléments repose la décision. Cette note reste interne.",
    save: "Enregistrer la décision",
    saved: "Décision enregistrée.",
  },
  fields: {
    transaction: "Identifiant du paiement",
    status: "Statut",
    page: "Page",
    more: "Autres résultats",
    appealId: "Identifiant de la contestation",
    decision: "Décision",
  },
  status: {
    pending: "En attente d’examen",
    approved: "Acceptée",
    rejected: "Rejetée",
  },
  decision: {
    approve: "Accepter la contestation",
    reject: "Rejeter la contestation",
  },
  paging: {
    previous: "Page précédente",
    next: "Page suivante",
  },
  errors: {
    webOnly: "Ouvrez la demande dans l’application pour continuer.",
    cardUnavailable:
      "Nous n’avons pas pu retrouver les données de la carte utilisée.",
    proofRequired:
      "Pour approuver la demande, il faut une pièce d’identité, un selfie et des données de carte concordantes.",
    validation: "Vérifiez les champs et réessayez.",
    network: "Connexion interrompue. Réessayez.",
    unauthorized: "Connectez-vous pour continuer.",
    forbidden: "L’examen des contestations est réservé aux administrateurs.",
    notFound: "Cette contestation est introuvable.",
    ineligible: "Vous ne pouvez pas contester le remboursement de ce paiement.",
    selfReview: "Un autre administrateur doit examiner votre contestation.",
    conflict: "Cette contestation a déjà fait l’objet d’une décision.",
    server: "La demande n’a pas abouti. Réessayez.",
    unsaved: "Vous avez des modifications non enregistrées.",
  },
};
