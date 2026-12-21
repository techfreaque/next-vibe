import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tags: { credits: "Crédits", admin: "Administration" },
  title: "Annuler un débit invité",
  description: "Restitue un débit invité à son quota mensuel d’origine.",
  fields: {
    debitId: "Identifiant du débit",
    spendingLeadId: "Identifiant du visiteur débité",
    caseReference: "Référence du dossier",
  },
  submit: "Annuler le débit",
  result: {
    restored: "Crédits gratuits restitués",
    periodId: "Mois du quota",
    replayed: "Débit déjà annulé",
  },
  errors: {
    validation: {
      title: "Saisie invalide",
      description: "Vérifiez les identifiants du débit et du visiteur.",
    },
    unauthorized: {
      title: "Non connecté",
      description: "Restitue un débit invité à son quota mensuel d’origine.",
    },
    forbidden: {
      title: "Réservé aux admins",
      description: "Restitue un débit invité à son quota mensuel d’origine.",
    },
    notFound: {
      title: "Débit introuvable",
      description: "Vérifiez les identifiants du débit et du visiteur.",
    },
    conflict: {
      title: "Ce débit ne peut pas être annulé",
      description:
        "Impossible de vérifier le portefeuille invité, le quota partagé ou le mois en cours d’origine.",
    },
    server: {
      title: "Erreur serveur",
      description: "Impossible d’annuler le débit.",
    },
    network: {
      title: "Erreur réseau",
      description: "La requête n'a pas atteint le serveur",
    },
    unknown: {
      title: "Erreur inconnue",
      description: "Un problème inattendu est survenu",
    },
    unsavedChanges: {
      title: "Modifications non enregistrées",
      description: "Enregistrez ou annulez d'abord vos modifications",
    },
  },
  success: {
    title: "Débit annulé",
    description: "L’annulation a été enregistrée dans le journal d’audit.",
  },
};
