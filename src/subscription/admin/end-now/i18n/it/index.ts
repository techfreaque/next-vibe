import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  title: "Termina subito l’abbonamento",
  action: "Termina ora",
  description:
    "Termina un abbonamento dopo un rimborso integrale o una contestazione del pagamento.",
  confirm:
    "Il cliente perderà subito l’accesso. Gli addebiti ricorrenti per questo abbonamento si interromperanno.",
  subscriptionId: "ID abbonamento",
  paymentId: "ID pagamento",
  endedAt: "Data di termine",
  ended: "Abbonamento terminato",
  errors: {
    unauthorized: "Accedi per continuare.",
    forbidden: "Solo un amministratore può terminare questo abbonamento.",
    validation: "Inserisci ID validi per l’abbonamento e il pagamento.",
    notFound: "Abbonamento non trovato.",
    conflict:
      "Questo pagamento non consente più di terminare l’abbonamento. Aggiorna l’elenco e verifica l’ultimo pagamento.",
    server: "Impossibile terminare l’abbonamento.",
    provider: "Il gestore dei pagamenti non ha potuto confermare la disdetta.",
    unsaved: "Le modifiche non sono state salvate.",
  },
};
