import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  category: "Prodotti",
  tags: {
    products: "prodotti",
    admin: "admin",
  },
  post: {
    title: "Riporta piani e pacchetti nel catalogo",
    titleShort: "Sincronizza piani",
    description:
      "Scrive ogni piano e pacchetto di crediti del listino nel catalogo prodotti, con un prezzo per valuta. Gli articoli ritirati vengono disattivati. Gira ogni giorno.",
    response: {
      companies: "Aziende",
      created: "Prodotti creati",
      updated: "Prodotti aggiornati",
      prices: "Prezzi scritti",
      deactivated: "Disattivati",
    },
    widget: {
      hint: "Gira da solo ogni giorno. Avvio manuale sicuro: le righe sono abbinate per SKU, mai duplicate.",
      submit: "Sincronizza ora",
      summary:
        "{{companies}} aziende, {{created}} creati, {{updated}} aggiornati, {{prices}} prezzi, {{deactivated}} disattivati",
    },
  },
  catalog: {
    monthly: "{{name}} (mensile)",
    yearly: "{{name}} (annuale)",
    oneTime: "{{name}}",
    descMonthly: "{{credits}} crediti al mese, addebito mensile.",
    descYearly: "{{credits}} crediti al mese, addebito annuale.",
    descOneTime: "{{credits}} crediti, ricarica una tantum per gli abbonati.",
  },
  task: {
    description:
      "Mantiene il catalogo prodotti allineato ai prezzi di piani e pacchetti",
  },
  errors: {
    validation: {
      title: "Dati non validi",
      description: "Controlla la richiesta",
    },
    unauthorized: {
      title: "Accesso non effettuato",
      description: "Accedi come amministratore",
    },
    forbidden: {
      title: "Solo admin",
      description: "Solo gli admin possono sincronizzare il catalogo",
    },
    notFound: {
      title: "Non trovato",
      description: "Risorsa non trovata",
    },
    conflict: {
      title: "Conflitto",
      description: "I dati sono cambiati. Riprova",
    },
    server: {
      title: "Errore del server",
      description: "Impossibile sincronizzare il catalogo dei piani",
    },
    network: {
      title: "Errore di rete",
      description: "La richiesta non ha raggiunto il server",
    },
    unknown: {
      title: "Errore sconosciuto",
      description: "Si è verificato un problema imprevisto",
    },
    unsavedChanges: {
      title: "Modifiche non salvate",
      description: "Prima salva o scarta le modifiche",
    },
  },
  success: {
    title: "Sincronizzato",
    description: "Il catalogo dei piani è aggiornato",
  },
};
