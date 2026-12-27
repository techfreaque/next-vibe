import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  post: {
    title: "Skontrolovať všetky súbory",
    titleShort: "Kontrola súborov",
    description:
      "Skontroluj každý súbor v priečinku alebo v celom Cortexe. Server odovzdáva text súborov po dávkach, ku každému uloží výsledok a počíta ich. Pošli výsledky späť a dostaneš ďalšiu dávku, kým nič nezostane.",
    tags: { cortex: "Cortex" },
    status: { loading: "Kontroluje sa...", done: "Skontrolované" },
    fields: {
      path: {
        label: "Priečinok",
        description:
          "Priečinok na kontrolu. / zahŕňa spomienky, dokumenty, skilly, obľúbené a úlohy. Nechaj prázdne, ak chceš pokračovať v otvorenej kontrole.",
      },
      findings: {
        label: "Výsledky",
        description:
          'Jeden záznam na každý skontrolovaný súbor. status: "finding" s tým, čo sa našlo, alebo "clean", keď niet čo hlásiť.',
      },
      findingsFrom: {
        label: "Výsledky od čísla",
        description: "Prečítať uložené výsledky od tejto pozície.",
      },
      restart: {
        label: "Začať odznova",
        description: "Zahodiť predošlé výsledky a skontrolovať všetko znova.",
      },
    },
    state: {
      complete: "Všetky súbory sú skontrolované ({{total}}).",
      open: "Skontrolované súbory: {{done}} z {{total}}. Zostáva: {{open}}.",
    },
    view: {
      complete: "Skontrolované sú všetky súbory: {{total}}",
      open: "Skontrolované súbory: {{done}} z {{total}}",
      findings: "Nálezy",
      findingsOfStep: "Nájdené v tomto kroku",
      noFindings: "Bez nálezu.",
      notChecked: "Neskontrolované",
      more: "a ešte {{count}}",
    },
    rejected: {
      empty: 'Nález potrebuje text. Ak niet čo hlásiť, pošli status "clean".',
      partly: "Prečítaný len čiastočne. Najprv prečítaj zvyšok.",
      changed: "Súbor sa po prečítaní zmenil. Prečítaj ho znova.",
      unread: "V tomto chate ešte neprečítaný.",
      missing: "Taký súbor v tomto priečinku nie je.",
      unreadable: "Súbor sa nepodarilo prečítať.",
    },
    next: {
      check:
        'Skontroluj súbory nižšie a potom zavolaj {{call}}: jeden záznam na každý súbor, status "finding" s tvojím textom alebo status "clean", keď niet čo hlásiť. V odpovedi prídu ďalšie súbory. Súbor s page.next pokračuje v ďalšom volaní; jeho výsledok pošli, až keď ho máš celý.',
      owed: 'Text týchto súborov už máš. Chýba len toto: {{call}}, jeden záznam na každý súbor, status "finding" s tvojím textom alebo status "clean", keď niet čo hlásiť. Ak už niektorý text nemáš pred sebou, prečítaj ho znova cez {{read}}.',
      complete:
        "Všetky súbory sú skontrolované. Teraz odpovedz používateľovi: čo sa našlo a čo z toho vyplýva. Používateľ si môže kontrolu v chate otvoriť a pozrieť každý nález.",
      unreadable:
        "Zvyšné súbory sa nedajú prečítať. Povedz používateľovi, ktoré to sú, a odpovedz s tým, čo máš.",
    },
    response: {
      filesDone: { content: "Skontrolované" },
      filesTotal: { content: "Súbory" },
      complete: { text: "Všetko skontrolované" },
      note: { content: "Stav" },
      next: { content: "Ďalší krok" },
      content: { content: "Text" },
      file: { content: "Súbor" },
      read: { text: "Prečítaný" },
      reason: { content: "Dôvod" },
      finding: { content: "Výsledok" },
    },
    errors: {
      onlyInChat: "Súbory sa dajú kontrolovať len v chate.",
      notCounted:
        "Tento priečinok sa nepočíta. Vyber /, /memories, /documents, /skills, /favorites alebo /tasks.",
      validation: {
        title: "Neplatná požiadavka",
        description: "Skontroluj priečinok a výsledky",
      },
      network: {
        title: "Bez pripojenia",
        description: "Výsledky sa neuložili. Skontroluj pripojenie.",
      },
      unauthorized: {
        title: "Najprv sa prihlás",
        description: "Prihlás sa, aby si mohol skontrolovať svoje súbory",
      },
      forbidden: {
        title: "Nepovolené",
        description: "Tieto súbory nemôžeš kontrolovať",
      },
      notFound: {
        title: "Nenájdené",
        description: "Taký priečinok neexistuje",
      },
      server: {
        title: "Neuložené",
        description: "Server nedokázal uložiť výsledky",
      },
      unknown: { title: "Neuložené", description: "Stalo sa niečo nečakané" },
      unsavedChanges: {
        title: "Neuložené zmeny",
        description: "Najprv ulož alebo zahoď zmeny",
      },
      conflict: { title: "Konflikt", description: "Skús to znova" },
    },
    success: {
      title: "Uložené",
      description: "Výsledky zostávajú pri tomto chate",
    },
  },
};
