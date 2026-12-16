import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tags: {
    credits: "crediti",
    freeTier: "uso gratuito",
  },
  get: {
    title: "Avviso uso gratuito",
    titleShort: "Avviso uso gratuito",
    description:
      "Il tuo uso gratuito in questo momento: la fase di quest'ora, il tuo livello, il suo limite giornaliero e il prossimo passo che ti dà più crediti.",
    stage: "Fase di quest'ora",
    nextSlotAt: "Prossima fascia oraria",
    tier: "Il tuo livello gratuito",
    prompt: "Prossimo passo",
    promptReason: "Perché ora",
    freeAllowance: "Crediti gratuiti al mese",
    freeLeft: "Crediti gratuiti rimasti",
    dailyLimit: "Limite giornaliero nelle ore di punta",
    nextDailyLimit: "Limite giornaliero col prossimo passo",
    notifyAvailable: "Email quando torna disponibile",
    success: {
      title: "Stato dell'uso gratuito caricato",
      description: "Il tuo stato dell'uso gratuito è aggiornato.",
    },
  },
  post: {
    title: "Evento dell'avviso gratuito",
    titleShort: "Evento avviso",
    description:
      "Registra se un avviso dell'uso gratuito è stato mostrato, usato o chiuso, oppure prenota un'email per quando apre la prossima fascia oraria.",
    metric: {
      label: "Evento",
      description: "mostrato, cliccato, chiuso o avviso",
    },
    stage: {
      label: "Fase",
      description: "La fase oraria in cui è comparso l'avviso",
    },
    prompt: {
      label: "Avviso",
      description: "signup, newsletter, plan o slotFull",
    },
    clientEventId: "ID evento",
    recorded: "Registrato",
    notifyAt: "L'email parte alle",
    success: {
      title: "Registrato",
      description: "L'evento è stato registrato.",
    },
  },
  errors: {
    notifyUnavailable:
      "Gli avvisi via email richiedono un account con un indirizzo a cui possiamo consegnare.",
    validation: {
      title: "Richiesta non valida",
      description: "Controlla i valori di evento, fase e avviso.",
    },
    network: {
      title: "Errore di rete",
      description: "La connessione si è interrotta. Riprova.",
    },
    unauthorized: {
      title: "Accesso non effettuato",
      description: "Accedi per usare questa funzione.",
    },
    forbidden: {
      title: "Non consentito",
      description: "Il tuo account non può usare questa funzione.",
    },
    notFound: {
      title: "Non trovato",
      description: "Nessun risultato per questa richiesta.",
    },
    server: {
      title: "Errore del server",
      description:
        "Impossibile caricare o salvare lo stato del tuo uso gratuito. Riprova tra poco.",
    },
  },
  prompt: {
    dismiss: "Chiudi",
    used: "Questo mese hai usato {{used}} dei tuoi {{allowance}} crediti gratuiti.",
    busy: "Ora di punta sull'uso gratuito.",
    signup: {
      title: "Registrati gratis: +{{bonus}} crediti al mese e chat salvate",
      benefit:
        "Con un account ricevi {{bonus}} crediti in più ogni mese e ritrovi le tue chat su ogni dispositivo.",
      limited:
        "Ora di punta: da ospite hai {{limit}} crediti gratuiti al giorno. Con un account gratuito ne hai {{next}}.",
      cta: "Registrati gratis",
    },
    newsletter: {
      title: "Conferma la newsletter: +{{bonus}} crediti al mese",
      benefit:
        "La newsletter aggiunge {{bonus}} crediti al tuo account ogni mese.",
      limited:
        "Ora di punta: con un account hai {{limit}} crediti gratuiti al giorno. Con la newsletter ne hai {{next}}.",
      consent:
        "Iscrive {{email}}. Un clic nella mail conferma, un clic ti disiscrive.",
      cta: "Prendi +{{bonus}} crediti",
      claiming: "Iscrizione in corso...",
      pending: "Ci sei quasi: clicca il link che abbiamo mandato a {{email}}.",
    },
    plan: {
      title: "Starter: {{credits}} crediti al mese a {{price}}",
      benefit: "I crediti a pagamento non aspettano mai i limiti gratuiti.",
      limited:
        "Ora di punta: l'uso gratuito ha un tetto di {{limit}} crediti al giorno. I crediti a pagamento no.",
      cta: "Passa a Starter",
    },
  },
  widget: {
    stage: {
      normal: "Normale",
      prompt: "Molto traffico",
      limited: "Limiti giornalieri attivi",
      slotFull: "Quest'ora è piena",
      exhausted: "Per oggi è finito",
    },
    tier: {
      guest: "Ospite",
      account: "Account",
      accountNewsletter: "Account + newsletter",
    },
    nextSlot: "Prossima fascia {{time}}",
    none: "Niente da aggiungere per ora.",
  },
};
