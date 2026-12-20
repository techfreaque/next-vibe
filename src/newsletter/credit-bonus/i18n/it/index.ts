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
      networkLimit: "Già usato sulla tua rete questo mese",
    },
  },
  response: {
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
    available: "+{{bonusCredits}} crediti gratis ogni mese",
    availableHint:
      "Iscrivi {{email}} alla newsletter. Prima ti invieremo un link di conferma.",
    claim: "Ricevi +{{bonusCredits}} crediti al mese",
    pending:
      "Controlla la posta di {{email}}. Apri il link di conferma per attivare +{{bonusCredits}} crediti al mese.",
    active: "Bonus newsletter attivo: +{{bonusCredits}} crediti al mese.",
    notEligible: "Bonus newsletter non disponibile per questo account.",
    networkLimit:
      "Newsletter confermata. Un altro account sulla tua rete ha già ricevuto il bonus di +{{bonusCredits}} questo mese, quindi il tuo parte il mese prossimo.",
    refill: "I crediti gratuiti si rinnovano il {{date}}.",
  },
};
