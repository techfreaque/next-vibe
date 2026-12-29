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
      write: "Úprava",
      revert: "Vrátenie",
      restore: "Obnovenie",
      create: "Vytvorenie",
      delete: "Zmazanie",
      move: "Presun",
      protect: "Ochrana",
      pin: "Je pravidlom",
      unpin: "Už nie je pravidlom",
    },
  },
  fields: {
    onlyChange: {
      label: "Len jedna zmena",
      description:
        "changeId zmeny, ktorú chceš vidieť. Nechaj prázdne pre posledné zmeny",
    },
    changeId: {
      label: "Zmena",
      description:
        "Nechaj prázdne, ak chceš vrátiť poslednú zmenu z tohto četu. Pri ostatných zadaj changeId z cortex-changes",
    },
    limit: {
      label: "Koľko",
      description: "Koľko záznamov zobraziť, od najnovších",
    },
    everything: {
      label: "Všetko",
      description: "Natrvalo odstrániť všetko v koši",
    },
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
    title: { content: "Názov" },
    changeId: { content: "Zmena" },
    chatTitle: { content: "Čet" },
    taskName: { content: "Úloha" },
    fileCount: { content: "Súbory" },
    previousPath: { content: "Predtým" },
    reason: { content: "Dôvod" },
    undoId: { content: "Zrušiť toto vrátenie" },
    deletedAt: { content: "Odstránené" },
    deletedTotal: { text: "V koši" },
    erased: { text: "Natrvalo odstránené" },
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
    firstChange: { content: "Prvé zmenené slová" },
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
    changeNotFound:
      "Táto zmena už nie je uložená. cortex-changes ukáže, čo sa dá vrátiť späť.",
    notInTrash: "Tento súbor nie je v koši.",
    chooseTrash:
      "Uveď revisionId jedného odstráneného súboru alebo everything true, ak chceš kôš vyprázdniť.",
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
      "Zobrazí uložené verzie jedného súboru v Cortexe, od najnovšej. Každý záznam je jedna zmena: kedy nastala, kto ju urobil (AI alebo používateľ), akým nástrojom (edit, write, revert, restore), koľko riadkov pridala a odstránila a či zodpovedá aktuálnemu súboru. cortex-revision ukáže jednu verziu a jej rozdiel oproti aktuálnemu súboru, cortex-restore ju vráti späť. Pre každý súbor držíme posledných 100 zmien.",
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
  changes: {
    title: "Posledné zmeny",
    titleShort: "Zmeny",
    description:
      "Ukáže, čo sa naposledy zmenilo v súboroch používateľa, od najnovších, jeden záznam na požiadavku: všetko, čo asistent urobil pre jednu správu, spolu s četom a tým, čo sa stalo s každým súborom (vytvorený, upravený, presunutý, odstránený). Celú požiadavku vrátiš späť cez cortex-undo s jej changeId. Verzie jedného súboru ukáže cortex-history.",
    status: { loading: "Načítavam zmeny...", done: "Zmeny" },
    submitButton: { label: "Zobraziť zmeny", loadingText: "Načítavam..." },
    success: {
      title: "Zmeny sú načítané",
      description: "Čo sa naposledy zmenilo",
    },
  },
  undo: {
    title: "Vrátiť späť celú požiadavku",
    titleShort: "Vrátiť späť",
    description:
      "Vráti späť všetko, čo jedna požiadavka zmenila v súboroch používateľa: upravené súbory dostanú pôvodný text, odstránené sa vrátia, presunuté idú na svoje miesto a nové do koša. Súbor, ktorý sa odvtedy znova zmenil, ostane, ako je, a uvedie sa s dôvodom. Ochrana sa nemení. Aj toto vrátenie sa dá zrušiť pomocou vráteného undoId. Bez changeId vráti poslednú zmenu z tohto četu, changeId ostatných nájdeš v cortex-changes.",
    status: { loading: "Vraciam späť...", done: "Vrátené späť" },
    submitButton: {
      label: "Vrátiť zmeny späť",
      loadingText: "Vraciam späť...",
    },
    success: {
      title: "Vrátené späť",
      description: "Súbory sú zasa ako predtým",
    },
    changedSince:
      "Súbor sa odvtedy znova zmenil, preto ostáva, ako je. Jednu verziu obnovíš cez cortex-history.",
  },
  trash: {
    title: "Kôš",
    titleShort: "Kôš",
    description:
      "Ukáže odstránené súbory používateľa, od najnovších. Ich text tu ostane, kým ich používateľ neodstráni natrvalo. Súbor vrátiš cez cortex-restore s jeho revisionId a beforeChange true.",
    status: { loading: "Načítavam kôš...", done: "Kôš" },
    submitButton: { label: "Zobraziť kôš", loadingText: "Načítavam..." },
    success: { title: "Kôš je načítaný", description: "Odstránené súbory" },
  },
  trashDelete: {
    title: "Odstrániť natrvalo",
    titleShort: "Odstrániť natrvalo",
    description:
      "Natrvalo odstráni jeden súbor z koša alebo celý jeho obsah so všetkými uloženými verziami. Nedá sa to vrátiť späť.",
    status: { loading: "Odstraňujem...", done: "Natrvalo odstránené" },
    submitButton: {
      label: "Odstrániť natrvalo",
      loadingText: "Odstraňujem...",
    },
    success: {
      title: "Natrvalo odstránené",
      description: "Súbory a ich verzie sú preč",
    },
  },
  widget: {
    askedUndo: "Tieto súbory budú opäť také ako predtým.",
    noChangesTitle: "Zatiaľ žiadne zmeny",
    noChangesMessage: "Keď ty alebo asistent zmeníte súbor, uvidíš to tu.",
    oneChange: "Zmenené mimo četu",
    moreFiles: "a ďalšie: {{count}}",
    undoChange: "Vrátiť späť",
    undoFiles: "Vrátiť späť vo všetkých súboroch ({{count}})",
    undoUndo: "Predsa len ponechať zmeny",
    undoneFiles: "Zasa ako predtým",
    nothingToUndo: "Nie je čo vracať. Súbory sú už ako predtým.",
    leftFiles: "Ostali, ako sú",
    confirmUndoTitle: "Vrátiť späť všetko z tejto požiadavky?",
    confirmUndoDescription:
      "Všetky zmenené súbory budú zasa ako predtým. Tie, ktoré sa odvtedy znova zmenili, ostanú, ako sú. Aj toto môžeš vrátiť späť.",
    cancel: "Zrušiť",
    deleteForGood: "Odstrániť natrvalo",
    emptyTrash: "Vyprázdniť kôš",
    confirmEraseTitle: "Odstrániť tento súbor natrvalo?",
    confirmEraseDescription:
      "{{path}} a všetky jeho verzie budú preč. Cesta späť nie je.",
    confirmEmptyTitle: "Vyprázdniť kôš?",
    confirmEmptyDescription:
      "Všetky odstránené súbory a ich verzie budú preč. Cesta späť nie je.",
    trashEmptyTitle: "Kôš je prázdny",
    trashEmptyMessage:
      "Odstránené súbory ostanú tu, kým ich neodstrániš natrvalo.",
    versionTitle: "Verzia z {{date}}",
    emptyTitle: "Zatiaľ žiadne uložené verzie",
    emptyMessage:
      "Tu vidíš každú zmenu tohto súboru. Uchováva sa posledných {{perFile}} zmien na súbor.",
    fileGone: "Tento súbor už neexistuje. Obnovením verzie sa vytvorí znova.",
    current: "Aktuálna",
    renamed: "Premenovanie",
    byAi: "Zmenila AI",
    byUser: "Zmenil si ty",
    byBackground: "Zmenila vaša AI sama od seba",
    earlierChanges: "Staršie zmeny tohto súboru: {{count}}",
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
    failedTitle: "{{name}}: nepodarilo sa načítať",
    failedText: "Vašich súborov sa to netýka.",
    retry: "Skúsiť znova",
  },
};
