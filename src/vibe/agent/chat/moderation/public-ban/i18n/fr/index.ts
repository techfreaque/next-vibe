import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  historyTitle: "Historique de modération",
  title: "Accès aux dossiers publics",
  ban: "Bloquer l’accès aux dossiers publics",
  lift: "Lever le blocage des dossiers publics",
  historyDescription: "Consultez l’historique des blocages de ce compte.",
  banDescription:
    "Bloquez l’accès de ce compte aux dossiers publics et aux discussions partagées d’autres personnes.",
  liftDescription: "Levez ce blocage pour tous les comptes concernés.",
  accountId: "Identifiant du compte",
  reason: "Motif du blocage",
  note: "Note de modération",
  until: "Expire le",
  linked: "Inclure les comptes liés",
  banId: "Identifiant du blocage",
  active: "Actif",
  expired: "Expiré",
  lifted: "Levé",
  empty: "Aucun blocage des dossiers publics enregistré.",
  notice:
    "Vous ne pouvez plus utiliser les dossiers publics en raison d’une infraction aux règles.",
  denied: "{{notice}} {{label}} · {{reason}}",
  noticeDetail: "{{label}} · {{reason}}",
  noticeReason: "Motif",
  privateChats: "Accéder aux discussions privées",
  enums: {
    reason: {
      csam: "Contenus d’abus sexuels sur mineurs (CSAM)",
      illegalContent: "Contenu illégal",
      harassment: "Harcèlement",
      spam: "Spam",
      other: "Autre",
    },
    actor: {
      admin: "Administration",
      aiModerator: "Modération par IA",
    },
  },
  historyLoaded: "Historique de modération chargé.",
  banRecorded: "Blocage des dossiers publics enregistré.",
  banLifted: "Blocage des dossiers publics levé.",
  errors: {
    validation: "Demande de modération invalide.",
    unauthorized: "Connectez-vous pour continuer.",
    forbidden:
      "Vous n’avez pas l’autorisation de gérer les blocages des dossiers publics.",
    notFound: "Le compte ou le blocage est introuvable.",
    server: "La demande de modération a échoué.",
    conflict: "Le blocage a déjà été levé.",
  },
  accounts: "Comptes concernés",
  bannedBy: "Blocage effectué par",
  liftedBy: "Blocage levé par",
  bannedAt: "Date du blocage",
};
