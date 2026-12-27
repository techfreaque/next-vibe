import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  category: "Newsletter",
  tags: {
    newsletter: "Newsletter",
    credits: "Crediti",
  },
  enum: {
    offer: {
      available: "Disponibile",
      pendingConfirmation: "In attesa di conferma email",
      active: "Bonus attivo",
      notEligible: "Non disponibile",
      networkLimit:
        "Questo mese il tuo account non può ricevere il bonus della newsletter.",
    },
  },
  response: {
    balance: "Saldo crediti disponibile",
    offer: "Stato del bonus",
    email: "Email dell'account",
    bonusCredits: "Crediti bonus al mese",
    freeRefillAt: "Prossima ricarica crediti gratis",
  },
  get: {
    title: "Bonus crediti newsletter",
    titleShort: "Bonus newsletter",
    description:
      "Verifica se il tuo account può ricevere il bonus mensile della newsletter. Solo per account registrati.",
  },
  post: {
    title: "Attiva bonus crediti newsletter",
    titleShort: "Attiva bonus newsletter",
    description:
      "Iscrivi l'email del tuo account alla newsletter per ricevere crediti extra gratis ogni mese. Una volta per account.",
  },
  errors: {
    validation: {
      title: "Richiesta non valida",
      description: "Impossibile elaborare la richiesta",
    },
    unauthorized: {
      title: "Account richiesto",
      description:
        "Per il bonus della newsletter serve un account. Registrati gratis o accedi.",
    },
    forbidden: {
      title: "Operazione non consentita",
      description: "Non puoi riscattare questo bonus",
    },
    notFound: {
      title: "Account non trovato",
      description: "Non abbiamo trovato il tuo account.",
    },
    internal: {
      title: "Qualcosa è andato storto",
      description: "Impossibile verificare il bonus newsletter. Riprova.",
    },
  },
  success: {
    title: "Fatto",
    description: "Stato del bonus newsletter caricato",
  },
  widget: {
    available:
      "Gli account idonei possono ricevere {{bonusCredits}} crediti gratuiti in più al mese",
    availableHint:
      "Iscrivi {{email}} alla newsletter. Prima ti invieremo un link di conferma.",
    claim: "Conferma l’iscrizione alla newsletter",
    pending:
      "Cerca il link di conferma in {{email}}. Dopo la conferma puoi controllare se il bonus è stato applicato.",
    notEligible: "Bonus newsletter non disponibile per questo account.",
    refill: "I crediti gratuiti si rinnovano il {{date}}.",
  },
};
