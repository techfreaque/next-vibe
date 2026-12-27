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
  requiredBy: "Usato da {{names}}.",
  requires: "Richiede {{names}}.",
  background:
    "Pagamenti, registrazioni contabili automatiche e operazioni obbligatorie proseguono in background.",
  changeOn: "Verranno attivati anche {{names}}.",
  changeOff: "Verranno disattivati anche {{names}}.",
  apply: "Applica modifica",
  cancel: "Annulla",
  reviewFirst: "Controlla i moduli interessati e conferma la modifica.",
  changed: "Le impostazioni dei moduli sono cambiate. Controllale e riprova.",
  unavailable: "Le impostazioni dei moduli non sono disponibili.",
  denied:
    "Il modulo {{module}} è disattivato. Un amministratore può attivarlo in Impostazioni > Moduli.",
  preview: "Controlla modifica",
  modules: {
    invoicing: {
      name: "Clienti e fatture",
      description:
        "Gestisci le anagrafiche dei clienti, invia fatture e controlla gli importi in sospeso.",
    },
    purchasing: {
      name: "Acquisti e spese",
      description:
        "Crea ordini di acquisto, registra le fatture dei fornitori e gestisci le spese.",
    },
    accounting: {
      name: "Contabilità e imposte",
      description:
        "Tieni la contabilità, consulta i bilanci e prepara le dichiarazioni fiscali.",
    },
    bank: {
      name: "Banca",
      description:
        "Importa i movimenti, riconcilia i conti bancari e gestisci la cassa.",
    },
    stock: {
      name: "Magazzino e prodotti",
      description:
        "Organizza i prodotti, controlla le scorte e registra i movimenti di magazzino.",
    },
    pointOfSale: {
      name: "Punto vendita",
      description: "Incassa i pagamenti e registra le vendite alla cassa.",
    },
    projects: {
      name: "Progetti",
      description:
        "Pianifica i progetti, assegna le attività e registra il tempo lavorato.",
    },
    people: {
      name: "Personale",
      description:
        "Gestisci le schede del personale, le assenze e gli orari di lavoro.",
    },
    assets: {
      name: "Cespiti",
      description: "Tieni il registro dei cespiti e verifica gli ammortamenti.",
    },
    sales: {
      name: "Vendite e contratti",
      description:
        "Segui le opportunità di vendita, i contratti con i clienti e le provvigioni.",
    },
    marketing: {
      name: "Newsletter e contatti commerciali",
      description:
        "Gestisci le liste di distribuzione, invia newsletter e ricontatta i clienti potenziali.",
    },
    support: {
      name: "Assistenza e posta",
      description:
        "Rispondi alle richieste di assistenza e gestisci le caselle condivise.",
    },
    documents: {
      name: "Documenti",
      description: "Archivia e ritrova i documenti aziendali.",
    },
    ai: {
      name: "Chat con IA",
      description:
        "Chatta con l’IA, configura gli assistenti e crea contenuti multimediali.",
    },
    reports: {
      name: "Report",
      description:
        "Consulta i risultati aziendali, i budget e l’andamento finanziario.",
    },
  },
};
