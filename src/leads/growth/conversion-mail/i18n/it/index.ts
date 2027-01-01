import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  mailNext: {
    review: "Verifica il rischio del pagamento",
    reason:
      "Apri lo storico dei pagamenti e controlla il comportamento segnalato.",
    none: "Non serve intervenire.",
  },
  category: "Notifiche ops",
  template: {
    subscription: {
      name: "Nuovo abbonamento (ops)",
      description:
        "Mail ops per piani nuovi, di ritorno, migrati e modificati con fonte e ricavi.",
    },
    pack: {
      name: "Acquisto pacchetto crediti (ops)",
      description:
        "Mail ops per ogni vendita di pacchetti con fonte e ricavi totali.",
    },
  },
  title: {
    subscriptionNew: "Nuovo abbonamento",
    subscriptionReturning: "Abbonato di ritorno",
    subscriptionRenewal: "Abbonamento rinnovato",
    subscriptionRefused: "Rinnovo rifiutato",
    subscriptionRecovered: "Rinnovo pagato alla fine",
    subscriptionLost: "Rinnovo perso",
    subscriptionSwitch: "Piano migrato a un nuovo provider",
    subscriptionChange: "Cambio piano",
    pack: "Pacchetto crediti venduto",
  },
  subject: {
    purchaseCluster:
      "Possibile serie di frodi: {{payments}} pagamenti, {{names}} nomi",
    subscriptionNew:
      "Nuovo abbo: {{offer}} {{amount}} via {{provider}} | {{source}} -> {{landing}} | {{country}}",
    subscriptionReturning:
      "Ritorno abbo: {{offer}} {{amount}} via {{provider}} | {{source}} -> {{landing}} | {{country}}",
    subscriptionRenewal:
      "Rinnovo: {{offer}} {{amount}}, {{period}} | {{account}}",
    subscriptionRefused:
      "Rinnovo rifiutato: {{offer}} {{amount}}, {{period}} | {{account}}",
    subscriptionRecovered:
      "Rinnovo pagato alla fine: {{offer}} {{amount}}, {{period}} | {{account}}",
    subscriptionLost:
      "Rinnovo perso: {{offer}} {{amount}}, {{period}} | {{account}}",
    subscriptionSwitch:
      "Migrazione: {{offer}} {{previous}} -> {{provider}} {{amount}} | {{country}}",
    subscriptionChange:
      "Cambio piano: {{previous}} -> {{offer}} via {{provider}} | {{country}}",
    pack: "Pacchetto: {{offer}} {{amount}} via {{provider}} | {{source}} -> {{landing}} | {{country}}",
  },
  refusal: {
    subscriptionRefused:
      "Non serve fare nulla. Si può pagare fino al {{date}}.",
    subscriptionRecovered: "Pagato alla fine. La scadenza era il {{date}}.",
    subscriptionLost: "Perso. La scadenza era il {{date}}.",
    text: "Primo rifiuto il {{date}}. Motivo della banca: {{reason}}",
  },
  reason: {
    funds: "fondi insufficienti o limite della carta superato",
    bankDeclined: "la banca ha rifiutato senza dire perché",
    notAllowed: "la carta non consente questo pagamento",
    security: "bloccato per rischio di sicurezza",
    cardDetails: "dati della carta errati o scaduti",
    verificationFailed: "la conferma della banca non è riuscita",
    verificationExpired: "la conferma della banca è scaduta",
    reviewVoided: "fermato da un controllo del rischio, nostro o del fornitore",
    other: "altro motivo",
    none: "nessuno indicato",
  },
  preview: "{{source}} -> {{landing}}",
  cardholderAttempts: {
    heading: "Titolari per tentativo di pagamento",
    failed: "Rifiutato",
    open: "Aperto",
    paid: "Pagato",
    refunded: "Rimborsato",
  },
  section: {
    who: "Chi",
    source: "Da dove arriva",
    value: "Valore",
    risk: "Rischio",
  },
  row: {
    user: "Utente",
    offer: "Acquistato",
    payment: "Pagamento",
    previous: "Prima",
    firstSource: "Primo contatto",
    landing: "Pagina di arrivo",
    referrer: "Referrer",
    lastCampaign: "Ultimo contatto da campagna",
    lastPage: "Ultima pagina prima del pagamento",
    signupPath: "Registrazione",
    localeCountry: "Lingua / paese",
    device: "Dispositivo",
    timeline: "Cronologia",
    purchases: "Acquisti precedenti",
    revenue: "Ricavi totali",
    usedLastMonth: "Crediti usati nell'ultimo mese",
    nextRenewal: "Prossimo rinnovo",
    usedSinceRefusal: "Crediti usati dal rifiuto",
    balance: "Saldo crediti",
    balanceAfterPurchase: "Saldo crediti dopo l’acquisto",
    firstModel: "Primo modello",
    topModel: "Modello più usato",
    abuse: "Segnali",
    admin: "Admin",
  },
  value: {
    month: "mese {{number}}",
    year: "anno {{number}}",
    endsOn: "termina il {{date}}",
    partialPayment: "pagamento parziale",
    signupAt: "registrazione {{date}}",
    paymentVia: "{{amount}} tramite {{provider}}",
    none: "nessuno",
    unknown: "sconosciuto",
    noLanding: {
      api: "registrazione via API o script, nessuna visita da browser",
      noVisit: "nessuna visita da browser registrata",
      noLead: "nessun lead collegato",
    },
    direct: "Diretto",
    firstVisit: "prima visita {{date}}",
    signup: "registrazione +{{duration}}",
    payment: "pagamento +{{duration}}",
    purchases: "{{count}} prima di questo",
    topModel: "{{model}} ({{credits}} crediti)",
    openUser: "Apri utente",
    openBilling: "Fatturazione",
  },
  sourceKind: {
    search: "motore di ricerca",
    ai: "assistente IA",
    referral: "codice referral",
    campaign: "campagna",
    website: "sito web",
    direct: "diretto",
  },
  abuse: {
    disposable: "dominio email usa e getta",
    sharedNetwork: "condivide la rete con altri {{count}} account",
    hosting: "rete hosting / VPN (ASN {{asn}})",
  },
  footer: "Mail ops interna. Nessun indirizzo IP, email mascherata.",
};
