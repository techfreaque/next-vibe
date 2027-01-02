import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  catalogUnits: {
    piece: "pezzo",
    box: "scatola",
    hour: "ora",
    pack: "confezione",
    license: "licenza",
    month: "mese",
  },
  // Lines of orders and other documents
  documentLine: {
    positionNumber: "Posizione",
    section: "Sezione",
    unit: "Unità",
    noUnit: "Senza unità",
    shape: "Posizioni, unità e sezioni",
    units: {
      H87: "pz",
      HUR: "h",
      DAY: "giorno",
      MTR: "m",
      MTK: "m²",
      MTQ: "m³",
      KGM: "kg",
      TNE: "t",
      LTR: "l",
      KMT: "km",
      SET: "set",
      LS: "a corpo",
      C62: "unità",
    },
    counted: {
      DAY: { one: "giorno", few: "giorni", many: "giorni", other: "giorni" },
      HUR: { one: "h", few: "h", many: "h", other: "h" },
      SET: { one: "set", few: "set", many: "set", other: "set" },
      C62: { one: "unità", few: "unità", many: "unità", other: "unità" },
    },
    searchProduct: "Nome o codice articolo",
    noProduct: "Nessun prodotto trovato.",
    supplierPrice: "Prezzo fornitore",
    supplierPricesOnSave: "Al salvataggio si applicano i prezzi del fornitore",
    item: "Articolo o servizio",
    itemExample: "Di cosa si tratta?",
    quantity: "Quantità",
    unitPrice: "Prezzo per unità tasse escluse",
    discount: "Sconto %",
    taxRate: "IVA",
    otherRate: "Altra aliquota",
    total: "Totale",
    net: "Netto",
    add: "Aggiungi riga",
    remove: "Rimuovi riga",
    empty: "Ancora nessuna riga. Si possono aggiungere anche dopo.",
    invalid: {
      description: "Scrivi di cosa si tratta.",
      quantity: "La quantità deve essere maggiore di 0.",
      unitPrice: "Inserisci il prezzo.",
      discount: "Controlla lo sconto.",
      taxRate: "Controlla l’aliquota IVA.",
    },
    pick: "Scegli un prodotto",
    linked: "Dalla lista dei prodotti",
    unlink: "Scollega",
    listPrice: "Prezzo di listino",
    noListPrice: "Nessun prezzo di listino: scrivi un prezzo",
    pricesLoading: "Caricamento dei prezzi…",
    pricesOnSave: "Al salvataggio si applicano i prezzi di listino",
  },

  // Product category
  category: "Prodotti",

  // Enums
  enums: {
    productType: {
      service: "Servizio",
      physical: "Merce",
      digital: "Digitale",
    },
  },

  // Product summary (single source of truth)
  summary:
    "Puoi iniziare gratis. Hai {{freeCredits}} crediti al mese senza account, {{freeCreditsSignedIn}} con un account gratuito e {{freeCreditsMax}} se ti iscrivi anche alla newsletter. Ci sono quattro piani mensili: {{subCredits}} crediti a {{subPrice}}, {{plusCredits}} a {{plusPrice}}, {{proCredits}} a {{proPrice}} e {{ultraCredits}} a {{ultraPrice}}. Con un abbonamento puoi ricaricare quando vuoi con pacchetti senza scadenza da {{packCredits}} crediti a {{packPrice}}.",

  // Free tier product
  free: {
    name: "Piano gratuito",
    description: "Inizia con crediti gratuiti. Non serve una carta.",
  },

  // Subscription product
  subscription: {
    name: "Starter",
    description:
      "{{subCredits}} crediti al mese da usare con tutti i {{modelCount}} modelli di chat",
    longDescription:
      "Abbonamento mensile con {{subCredits}} crediti per tutti i {{modelCount}} modelli di chat",
    price: "Prezzo dell’abbonamento mensile",
    cta: "Abbonati",
    features: {
      credits: "{{subCredits}} crediti al mese",
      allModels: "Tutti i {{modelCount}} modelli di chat",
      allFeatures: "Tutte le funzioni incluse",
      cancel: "Disdici quando vuoi",
    },
  },

  // Higher subscription tiers (credits and prices come from config)
  subscriptionPlus: {
    name: "Plus",
  },
  subscriptionPro: {
    name: "Pro",
  },
  subscriptionUltra: {
    name: "Ultra",
  },

  // Credit pack product
  creditPack: {
    name: "Pacchetto di crediti",
    description:
      "Disponibile solo con un abbonamento attivo. I crediti dei pacchetti non scadono.",
    longDescription:
      "Ti restano pochi crediti prima del rinnovo? Aggiungi un pacchetto. I crediti si sommano a quelli mensili e non scadono mai.",
    features: {
      credits: "{{packCredits}} crediti per pacchetto",
      allModels: "Tutti i {{modelCount}} modelli di chat inclusi",
      allFeatures: "Tutte le funzioni incluse",
      multiple: "Acquista più pacchetti",
      permanent: "I crediti non scadono mai",
    },
  },

  // Large credit pack: retired, no longer sold. Shown only on past purchases.
  creditPackLarge: {
    name: "Pacchetto di crediti grande (ritirato)",
    description:
      "Non è più in vendita. I crediti già acquistati restano validi.",
  },
};
