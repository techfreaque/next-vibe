import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  category: "Parrainage",
  tags: {
    referral: "parrainage",
    admin: "admin",
  },
  post: {
    title: "Rattacher les inscriptions d'une page à un code",
    titleShort: "Rattacher les inscriptions",
    description:
      "Rattache au code d'un partenaire toutes les personnes venues de sa page, avec la commission sur ce qu'elles ont déjà payé. Celles qui ont déjà un parrain le gardent. Simulation par défaut.",
    fields: {
      code: {
        label: "Code de parrainage",
        description: "Le code du partenaire, créé dans son propre compte.",
        placeholder: "PARTNER",
      },
      hosts: {
        label: "Adresses des pages",
        description:
          "Noms d'hôte des pages du partenaire, séparés par des virgules",
        placeholder: "my-ai-list.example.com",
      },
      from: {
        label: "Première visite à partir du",
        description:
          "Seulement les personnes venues pour la première fois ce jour-là ou après",
      },
      to: {
        label: "Première visite jusqu'au",
        description:
          "Seulement les personnes venues pour la première fois ce jour-là ou avant",
      },
      undoMovedAt: {
        label: "Annuler un rattachement",
        description:
          "L'heure affichée après le rattachement. Laissez alors les adresses vides.",
        placeholder: "2026-12-31T12:00:00.000Z",
      },
      dryRun: {
        label: "Simulation",
        description: "Affiche les totaux sans rien modifier",
      },
    },
    response: {
      dryRunApplied: "Simulation",
      undone: "Annulé",
      transferCode: "Code de parrainage",
      ownerEmail: "Titulaire du code",
      accounts: "Comptes venus de ces pages",
      alreadyReferred: "Ont déjà un parrain",
      ownAccounts: "Comptes du partenaire",
      moved: "Comptes pour le code",
      takenBack: "Comptes retirés",
      payers: "Clients payants",
      payments: "Paiements avec commission",
      paymentsLeftOut: "Paiements exclus",
      revenueUsdCents: "Payé",
      commissionUsdCents: "Commission",
      keptConfirmed: "Conservés, commission déjà confirmée",
      movedAt: "Heure du rattachement",
    },
    widget: {
      hint: "Vérifiez que les pages appartiennent bien au titulaire du code. Lancez d'abord une simulation, puis désactivez-la pour rattacher les comptes.",
      submit: "Rattacher les inscriptions",
      preview: "Simulation. Rien n'a changé.",
      nothing: "Aucun compte à rattacher. Rien n'a changé.",
      done: "Comptes rattachés.",
      undone: "Rattachement annulé.",
      movedAt: "Heure du rattachement : {{at}}",
    },
    note: "Comptes de {{hosts}} rattachés au code {{code}} : {{people}}. Paiements avec commission : {{payments}}. Heure : {{at}}.",
    noteUndo:
      "Rattachement du {{at}} au code {{code}} annulé. Comptes retirés : {{people}}. Commissions supprimées : {{payments}}.",
  },
  errors: {
    validation: {
      title: "Saisie invalide",
      description: "Vérifiez le code, les adresses et les dates",
    },
    unauthorized: {
      title: "Non connecté",
      description:
        "Connectez-vous en tant qu'admin pour rattacher des inscriptions",
    },
    forbidden: {
      title: "Réservé aux admins",
      description:
        "Seuls les admins peuvent rattacher des inscriptions à un code",
    },
    notFound: {
      title: "Introuvable",
      description: "Le code ou le rattachement n'existe pas",
    },
    conflict: {
      title: "Conflit",
      description:
        "Quelqu'un a reçu un parrain entre-temps. Rien n'a changé. Relancez l'opération.",
    },
    server: {
      title: "Erreur serveur",
      description: "Impossible de rattacher les inscriptions. Rien n'a changé.",
    },
    network: {
      title: "Erreur réseau",
      description: "La requête n'a pas atteint le serveur",
    },
    unknown: {
      title: "Erreur inconnue",
      description: "Une erreur inattendue s'est produite",
    },
    unsavedChanges: {
      title: "Modifications non enregistrées",
      description: "Enregistrez ou annulez d'abord vos modifications",
    },
    codeNotFound: "Le code de parrainage {{code}} n'existe pas",
    hostsOrUndo:
      "Indiquez soit les adresses des pages, soit l'heure du rattachement à annuler",
    transferNotFound: "Le code {{code}} n'a aucun rattachement à cette heure",
  },
  success: {
    title: "Terminé",
    description: "Terminé",
  },
};
