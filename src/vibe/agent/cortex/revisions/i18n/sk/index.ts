import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tags: {
    cortex: "Cortex",
  },
  enums: {
    source: {
      ai: "AI",
      user: "Používateľ",
      background: "Beh na pozadí",
      sync: "Synchronizácia",
    },
    operation: {
      edit: "Úprava",
      write: "Zápis",
      revert: "Vrátenie",
      restore: "Obnovenie",
      create: "Vytvorenie",
      delete: "Zmazanie",
      move: "Presun",
      protect: "Ochrana",
      pin: "Pripnutie",
      unpin: "Odopnutie",
    },
  },
  fields: {
    path: {
      label: "Súbor",
      description: "Cesta k súboru v Cortexe, napr. /memories/identity/name.md",
      placeholder: "/memories/identity/name.md",
    },
    revisionId: {
      label: "Verzia",
      description: "revisionId jedného záznamu z cortex-history",
    },
    beforeChange: {
      label: "Verzia pred touto zmenou",
      description:
        "Obnoví obsah tesne pred touto zmenou namiesto obsahu tesne po nej",
    },
  },
  response: {
    path: { content: "Súbor" },
    fileExists: { text: "Súbor existuje" },
    total: { text: "Verzie" },
    revisions: { content: "Verzie" },
    revisionId: { content: "Verzia" },
    createdAt: { content: "Zmenené" },
    source: { content: "Zmenil" },
    operation: { content: "Nástroj" },
    added: { content: "Pridané riadky" },
    removed: { content: "Odstránené riadky" },
    size: { content: "Veľkosť" },
    isCurrent: { text: "Aktuálna verzia" },
    content: { content: "Obsah tejto verzie" },
    changeDiff: { content: "Čo urobila táto zmena" },
    currentDiff: { content: "Čo by obnovenie zmenilo" },
    changed: { text: "Obnovené" },
    newRevisionId: { content: "Verzia na vrátenie" },
    updatedAt: { content: "Aktualizované" },
  },
  errors: {
    validation: {
      title: "Neplatný vstup",
      description:
        "Zadaj cestu k súboru v Cortexe alebo revisionId z cortex-history",
    },
    network: { title: "Offline", description: "Server je nedostupný" },
    unauthorized: { title: "Neprihlásený", description: "Najprv sa prihlás" },
    forbidden: {
      title: "Bez prístupu",
      description: "Tento súbor nemôžeš meniť",
    },
    notFound: {
      title: "Verzia sa nenašla",
      description: "Táto verzia už nie je uložená",
    },
    revisionNotFound:
      "Táto verzia už nie je uložená. Pre každý súbor držíme len posledných {{perFile}} zmien. V cortex-history uvidíš, čo zostalo.",
    server: {
      title: "Chyba servera",
      description: "Históriu sa nepodarilo načítať",
    },
    unknown: { title: "Chyba", description: "Niečo sa pokazilo" },
    unsavedChanges: {
      title: "Neuložené zmeny",
      description: "Najprv ulož alebo zahoď",
    },
    conflict: {
      title: "Konflikt",
      description: "Súbor sa počas obnovy zmenil. Skús to znova.",
    },
  },
  list: {
    title: "História súboru",
    titleShort: "História",
    description:
      "Zobrazí uložené verzie jedného súboru v Cortexe, od najnovšej. Každý záznam je jedna zmena: kedy nastala, kto ju urobil (AI alebo používateľ), akým nástrojom (edit, write, revert, restore), koľko riadkov pridala a odstránila a či zodpovedá aktuálnemu súboru. cortex-revision ukáže jednu verziu a jej rozdiel oproti aktuálnemu súboru, cortex-restore ju vráti späť. Pre každý súbor držíme posledných 20 zmien.",
    dynamicTitle: "História {{path}}",
    status: {
      loading: "Načítava sa história...",
      done: "História",
    },
    submitButton: {
      label: "Zobraziť históriu",
      loadingText: "Načítava sa...",
    },
    success: {
      title: "História načítaná",
      description: "Uložené verzie súboru",
    },
  },
  view: {
    title: "Verzia súboru",
    titleShort: "Verzia",
    description:
      "Zobrazí jednu uloženú verziu súboru v Cortexe: celý obsah, čo urobila táto zmena (rozdiel pred a po) a čím sa líši od aktuálneho súboru (currentDiff je presne to, čo by použil cortex-restore). revisionId získaš z cortex-history.",
    dynamicTitle: "Verzia {{path}}",
    status: {
      loading: "Načítava sa verzia...",
      done: "Verzia",
    },
    submitButton: {
      label: "Zobraziť verziu",
      loadingText: "Načítava sa...",
    },
    success: {
      title: "Verzia načítaná",
      description: "Uložená verzia s rozdielmi",
    },
  },
  restore: {
    title: "Obnoviť verziu súboru",
    titleShort: "Obnoviť verziu",
    description:
      "Vráti uloženú verziu súboru v Cortexe: obsah tesne po tejto zmene sa stane aktuálnym obsahom. S beforeChange: true sa namiesto toho vráti obsah tesne pred touto zmenou, čím sa zruší táto zmena aj všetko po nej. Zmazaný súbor sa vytvorí znova. Obnovenie sa uloží ako nová verzia, takže sa dá vrátiť: zavolaj znova s vráteným newRevisionId a beforeChange: true. revisionId získaš z cortex-history.",
    dynamicTitle: "{{path}} obnovený",
    status: {
      loading: "Obnovuje sa...",
      done: "Obnovené",
    },
    submitButton: {
      label: "Obnoviť",
      loadingText: "Obnovuje sa...",
    },
    success: {
      title: "Verzia obnovená",
      description: "Súbor má obnovený obsah",
    },
  },
  widget: {
    versionTitle: "Verzia z {{date}}",
    emptyTitle: "Zatiaľ žiadne uložené verzie",
    emptyMessage:
      "Tu vidíš každú zmenu tohto súboru. Uchováva sa posledných {{perFile}} zmien na súbor.",
    fileGone: "Tento súbor už neexistuje. Obnovením verzie sa vytvorí znova.",
    current: "Aktuálna",
    byAi: "Zmenila AI",
    byUser: "Zmenil si ty",
    byBackground: "Zmenené behom na pozadí",
    bySync: "Synchronizované z iného zariadenia",
    view: "Zobraziť",
    restore: "Obnoviť",
    restoreBefore: "Obnoviť verziu pred touto zmenou",
    restoring: "Obnovuje sa...",
    restored: "Obnovené. Predchádzajúci obsah je uložený ako nová verzia.",
    alreadyCurrent: "Nie je čo obnoviť. Súbor už má presne tento obsah.",
    undo: "Vrátiť obnovenie",
    undone: "Obnovenie vrátené.",
    sameAsCurrent: "Táto verzia je rovnaká ako aktuálny súbor.",
    showContent: "Zobraziť obsah",
    hideContent: "Skryť obsah",
    emptyContent: "Prázdny súbor",
    confirmTitle: "Obnoviť túto verziu?",
    confirmDescription:
      "{{path}} dostane obsah z {{date}}. Aktuálny obsah zostane uložený ako verzia, takže to môžeš vrátiť.",
    confirmBeforeTitle: "Obnoviť verziu pred touto zmenou?",
    confirmBeforeDescription:
      "{{path}} sa vráti do stavu tesne pred zmenou z {{date}}. Aktuálny obsah zostane uložený ako verzia, takže to môžeš vrátiť.",
    confirmCancel: "Ponechať aktuálny súbor",
    confirmProceed: "Obnoviť",
  },
};
