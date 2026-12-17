import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  historyTitle: "Cronologia di moderazione",
  title: "Accesso alle cartelle pubbliche",
  ban: "Blocca l’accesso alle cartelle pubbliche",
  lift: "Revoca il blocco delle cartelle pubbliche",
  historyDescription: "Consulta la cronologia dei blocchi per questo account.",
  banDescription:
    "Blocca l’accesso di questo account alle cartelle pubbliche e alle chat condivise di altre persone.",
  liftDescription: "Revoca il blocco per tutti gli account interessati.",
  accountId: "ID account",
  reason: "Motivo del blocco",
  note: "Nota di moderazione",
  until: "Scade il",
  linked: "Includi gli account collegati",
  banId: "ID blocco",
  active: "Attivo",
  expired: "Scaduto",
  lifted: "Revocato",
  empty: "Non ci sono blocchi delle cartelle pubbliche registrati.",
  notice:
    "Non puoi più usare le cartelle pubbliche perché hai violato le regole.",
  denied: "{{notice}} {{label}} · {{reason}}",
  noticeDetail: "{{label}} · {{reason}}",
  noticeReason: "Motivo",
  privateChats: "Vai alle chat private",
  enums: {
    reason: {
      csam: "Materiale di abuso sessuale su minori (CSAM)",
      illegalContent: "Contenuti illegali",
      harassment: "Molestie",
      spam: "Spam",
      other: "Altro",
    },
    actor: {
      admin: "Amministrazione",
      aiModerator: "Moderazione IA",
    },
  },
  historyLoaded: "Cronologia di moderazione caricata.",
  banRecorded: "Blocco delle cartelle pubbliche registrato.",
  banLifted: "Blocco delle cartelle pubbliche revocato.",
  errors: {
    validation: "Richiesta di moderazione non valida.",
    unauthorized: "Accedi per continuare.",
    forbidden:
      "Non hai i permessi per gestire i blocchi delle cartelle pubbliche.",
    notFound: "Account o blocco non trovato.",
    server: "Non è stato possibile elaborare la richiesta di moderazione.",
    conflict: "Il blocco è già stato revocato.",
  },
  accounts: "Account interessati",
  bannedBy: "Blocco disposto da",
  liftedBy: "Revocato da",
  bannedAt: "Data del blocco",
};
