import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  post: {
    title: "Skontrolovať všetky súbory",
    titleShort: "Kontrola súborov",
    description: "Skontroluje každý súbor v priečinku alebo v celom Cortexe. Server určí súbory, ku každému uloží výsledok a počíta. Prečítaj celý súbor, pošli výsledok a opakuj, kým nič nezostane.",
    tags: { cortex: "Cortex" },
    status: { loading: "Kontroluje sa...", done: "Skontrolované" },
    fields: {
      path: { label: "Priečinok", description: "Priečinok na kontrolu. / zahŕňa spomienky, dokumenty, zručnosti, obľúbené a úlohy." },
      findings: { label: "Výsledky", description: "Jeden záznam na každý celý prečítaný súbor: cesta a výsledok." },
      findingsFrom: { label: "Výsledky od čísla", description: "Prečítať uložené výsledky od tejto pozície." },
      restart: { label: "Začať odznova", description: "Zahodiť predošlé výsledky a skontrolovať všetko znova." },
    },
    state: { complete: "Všetky súbory sú skontrolované ({{total}}).", open: "Skontrolované súbory: {{done}} z {{total}}. Zostáva: {{open}}." },
    rejected: { partly: "Prečítaný len čiastočne. Najprv prečítaj zvyšok.", changed: "Súbor sa po prečítaní zmenil. Prečítaj ho znova.", unread: "V tomto chate ešte neprečítaný.", missing: "Taký súbor v tomto priečinku nie je." },
    response: {
      filesDone: { content: "Skontrolované" },
      filesTotal: { content: "Súbory" },
      complete: { text: "Všetko skontrolované" },
      note: { content: "Stav" },
      file: { content: "Súbor" },
      read: { text: "Prečítaný" },
      reason: { content: "Dôvod" },
      finding: { content: "Výsledok" },
    },
    errors: {
      onlyInChat: "Súbory sa dajú kontrolovať len v chate.",
      notCounted: "Tento priečinok sa nepočíta. Vyber /, /memories, /documents, /skills, /favorites alebo /tasks.",
      validation: { title: "Neplatná požiadavka", description: "Skontroluj priečinok a výsledky" },
      network: { title: "Bez pripojenia", description: "Výsledky sa neuložili. Skontroluj pripojenie." },
      unauthorized: { title: "Najprv sa prihlás", description: "Prihlás sa, aby si mohol skontrolovať svoje súbory" },
      forbidden: { title: "Nepovolené", description: "Tieto súbory nemôžeš kontrolovať" },
      notFound: { title: "Nenájdené", description: "Taký priečinok neexistuje" },
      server: { title: "Neuložené", description: "Server nedokázal uložiť výsledky" },
      unknown: { title: "Neuložené", description: "Stalo sa niečo nečakané" },
      unsavedChanges: { title: "Neuložené zmeny", description: "Najprv ulož alebo zahoď zmeny" },
      conflict: { title: "Konflikt", description: "Skús to znova" },
    },
    success: { title: "Uložené", description: "Výsledky zostávajú pri tomto chate" },
  },
};
