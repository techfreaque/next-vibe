import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  title: "Contabilizzazione automatica dei costi dei fornitori",
  description:
    "Esamina i documenti e contabilizza le fatture ricevute dopo la verifica fiscale.",
  company: "Azienda",
  preview: "Solo anteprima",
  from: "Data iniziale (AAAA-MM-GG)",
  through: "Data finale (AAAA-MM-GG)",
  scanMailbox: "Controlla la casella delle fatture",
  mailLimit: "Limite di messaggi",
  reviewedBills: "Approvazioni di fatture verificate",
  result: "Riepilogo dell’esecuzione",
  providerBindings: "Fornitori associati",
  monitoringReadings: "Letture di monitoraggio escluse",
  providerDocuments: "Documenti dei fornitori registrati",
  prepaidFunding: "Ricariche di credito registrate",
  processorFeeSources: "Commissioni di pagamento verificate",
  processorFeesWithoutBill: "Commissioni di pagamento senza giustificativo",
  processorFeesWithAmbiguousOwner:
    "Commissioni di pagamento senza un’azienda associata con certezza",
  mailbox: "Casella di posta",
  scanned: "Messaggi esaminati",
  newDrafts: "Nuove bozze",
  existing: "Bozze esistenti",
  review: "Documenti da verificare",
  skipped: "Messaggi ignorati",
  limitReached: "Limite di messaggi raggiunto",
  eligible: "Approvazioni pronte per la contabilizzazione",
  posted: "Fatture contabilizzate",
  replayed: "Già contabilizzate",
  blocked: "Bloccato",
  disabled: "Disattivato",
  errors: {
    fields:
      "Seleziona un’azienda e date valide. Per contabilizzare un periodo passato, indica le fatture verificate e disattiva il controllo della casella.",
    forbidden: "Solo il titolare dell’azienda può avviare questa attività.",
    read: "La contabilizzazione dei costi dei fornitori non è stata completata.",
    conflict:
      "Il giustificativo contabile è in conflitto con un documento esistente.",
  },
};
