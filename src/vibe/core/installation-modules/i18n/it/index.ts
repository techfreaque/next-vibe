import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  title: "Moduli",
  change: "Modifica modulo",
  description:
    "Scegli quali moduli rendere disponibili in questa installazione.",
  loading: "Caricamento dei moduli…",
  enabled: "Attivo",
  disabled: "Disattivato",
  locked: "Tutti i moduli sono disponibili in questa installazione.",
  requiredBy: "Usato da {{names}}",
  requires: "Richiede {{names}}",
  background:
    "Pagamenti, registrazioni contabili automatiche e attività essenziali proseguono anche se disattivi i moduli.",
  changeOn: "Verranno attivati anche {{names}}.",
  changeOff: "Verranno disattivati anche {{names}}.",
  apply: "Applica modifica",
  cancel: "Annulla",
  reviewFirst: "Controlla i moduli interessati e conferma la modifica.",
  changed: "Le impostazioni dei moduli sono cambiate. Controllale e riprova.",
  unavailable: "Le impostazioni dei moduli non sono disponibili.",
  denied:
    "Il modulo {{module}} è disattivato. Un amministratore può attivarlo in Impostazioni > Moduli.",
  signInRequired: "Accedi per usare questa funzione.",
  preview: "Controlla modifica",
  back: "Indietro",
  continue: "Avanti",
  skip: "Salta per ora",
  retry: "Riprova",
  modules: {
    website: {
      name: "Sito web",
      description:
        "Pagine pubbliche, registrazione e uso senza account. Se è disattivato, ogni indirizzo porta all’accesso e gli utenti li crei tu.",
    },
    creditSales: {
      name: "Vendita di crediti",
      description:
        "Tutti vedono prezzi e piani e comprano crediti. Se è disattivata, ognuno usa i limiti che imposti e ne chiede altri a te.",
    },
    invoicing: {
      name: "Clienti e fatture",
      description:
        "La fatturazione ricorrente e i solleciti di pagamento proseguono.",
    },
    purchasing: {
      name: "Acquisti e spese",
      description: "Registra acquisti, fatture dei fornitori e spese.",
    },
    accounting: {
      name: "Contabilità e imposte",
      description: "Tieni la contabilità e prepara le dichiarazioni fiscali.",
    },
    bank: {
      name: "Banca",
      description: "Importa e riconcilia i movimenti bancari.",
    },
    stock: {
      name: "Magazzino e prodotti",
      description: "Gestisci i prodotti e controlla le scorte.",
    },
    pointOfSale: {
      name: "Punto vendita",
      description: "Incassa e registra le vendite alla cassa.",
    },
    projects: {
      name: "Progetti",
      description: "Pianifica i progetti e registra le ore lavorate.",
    },
    people: {
      name: "Personale",
      description: "Gestisci personale, assenze e turni.",
    },
    assets: {
      name: "Cespiti",
      description: "Tieni traccia dei cespiti e degli ammortamenti.",
    },
    sales: {
      name: "Vendite e contratti",
      description: "Segui le opportunità di vendita e i contratti.",
    },
    marketing: {
      name: "Contatti commerciali e inviti",
      description: "Ricontatta i potenziali clienti e premia chi ti consiglia.",
    },
    newsletter: {
      name: "Newsletter",
      description:
        "Newsletter e serie di email, con iscrizione e disiscrizione.",
    },
    support: {
      name: "Assistenza e posta",
      description: "Gestisci le richieste di assistenza e la posta condivisa.",
    },
    documents: {
      name: "Documenti",
      description: "Archivia e ritrova i documenti aziendali.",
    },
    ai: {
      name: "Chat con IA",
      description: "Chatta con l’IA e crea contenuti multimediali.",
    },
    reports: {
      name: "Report",
      description: "Controlla i budget e i risultati aziendali.",
    },
    browser: {
      name: "Controllo del browser",
      description:
        "L'IA apre pagine in un vero browser, clicca e compila moduli.",
      danger:
        "Agisce con tutti gli accessi salvati in quel browser. Possono usarlo solo gli amministratori.",
    },
    desktop: {
      name: "Controllo del computer",
      description:
        "L'IA vede lo schermo di questo computer e ne usa mouse e tastiera.",
      danger:
        "Può aprire, leggere e modificare tutto su questo computer, che deve avere uno schermo. Possono usarlo solo gli amministratori.",
    },
    vibewerkCloud: {
      name: "Vibewerk Cloud",
      description:
        "Ordini e installazioni di Vibewerk Cloud. Solo sul sito Vibewerk.",
    },
  },
};
