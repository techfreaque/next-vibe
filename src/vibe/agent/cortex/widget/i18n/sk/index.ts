import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  title: "Cortex",
  backToChat: "Späť na čet",
  description:
    "Prezeraj, upravuj alebo odstraňuj súbory, dokumenty, vlákna a zručnosti uložené v pamäti tvojej AI.",
  openFullPage: "Otvoriť celú stránku",
  signIn: {
    title: "Tvoja AI si ťa zapamätá, keď ťa spozná.",
    description:
      "Cortex je pamäť tvojej AI naprieč chatmi. Prihlás sa, pozri sa, čo o tebe vie, a uprav, čo si má pamätať.",
    logIn: "Prihlásiť sa",
    signUp: "Vytvoriť bezplatný účet",
  },
  modal: {
    title: "Cortex",
    description: "Prezeraj a spravuj dlhodobú pamäť svojej AI.",
  },
  workspace: {
    explorer: "Prieskumník",
    searchTab: "Hľadať",
    filterPlaceholder: "Filtrovať podľa názvu súboru",
    refresh: "Obnoviť",
    loading: "Načítava sa",
    emptyFolder: "Prázdny priečinok",
    loadFailed: "Priečinok sa nepodarilo načítať",
    retry: "Skúsiť znova",
    noFilterMatch:
      "Žiadny načítaný súbor nesedí. Otvor ďalšie priečinky alebo prehľadaj obsah.",
    showTree: "Zobraziť strom súborov",
    hideTree: "Skryť strom súborov",
    quickOpen: "Prejsť na súbor",
    quickOpenPlaceholder: "Napíš názov súboru",
    quickOpenEmpty: "Žiadny súbor sa nenašiel",
    quickOpenOpenFiles: "Otvorené súbory",
    quickOpenFiles: "Súbory",
    quickOpenSearch: 'Hľadať "{{query}}" v obsahu',
    emptyTitle: "Nie je otvorený žiadny súbor",
    emptyMessage:
      "Vyber súbor v strome alebo stlač {{shortcut}} a skoč priamo naň.",
    newFile: "Nový súbor",
    newFileTitle: "Cesta k novému súboru",
    newFileMessage:
      "Spomienky ({{memories}}) sú to, čo tvoja AI o tebe vie a používa v každom chate. Dokumenty ({{documents}}) sú tvoje poznámky a projektové súbory. Zadaj cestu v jednom z nich.",
    newFileInvalid:
      "Cesta musí viesť k súboru v {{memories}} alebo {{documents}}.",
    newFileFailed: "Súbor sa nepodarilo vytvoriť: {{message}}",
    newFileCreate: "Vytvoriť",
    cancel: "Zrušiť",
    delete: "Odstrániť",
    deleteTitle: "Odstrániť {{name}}?",
    deleteMessage:
      "Súbor pôjde do koša a tvoja AI ho už neuvidí. Odtiaľ ho môžeš vrátiť späť.",
    deleteFailed: "Odstránenie zlyhalo: {{message}}",
    emptyGuide:
      "Spomienky sú to, čo si tvoja AI o tebe pamätá v každom chate. Dokumenty sú tvoje poznámky a projektové súbory. Vlákna, skilly, nahrané súbory a ostatné priečinky vznikajú z tvojich chatov a sú tu len na čítanie. Vytvor súbor v {{memories}} alebo {{documents}} a pridaj vlastný obsah.",
    save: "Uložiť",
    saving: "Ukladá sa",
    saveFailed: "Neuložené: {{message}}",
    readOnly: "Iba na čítanie",
    readOnlyHint: "Vzniká z tvojich chatov, zručností alebo úloh. Zmeň ho tam.",
    unsaved: "Neuložené zmeny",
    closeTab: "Zavrieť {{name}}",
    discardTitle: "Zahodiť zmeny v {{name}}?",
    discardMessage: "Prídeš o všetko od posledného uloženia.",
    discard: "Zahodiť",
    keepEditing: "Upravovať ďalej",
    stats: "{{lines}} riadkov, {{size}}",
    history: "História",
    closeHistory: "Zavrieť históriu",
    restoreDiff: "Čo obnovenie zmení v aktuálnom súbore",
    changeDiff: "Čo urobila táto zmena",
    noDiff: "Bez rozdielu",
    diffTruncated: "Dlhý diff, skrátený.",
    unsavedBeforeRestore: "Pred obnovením verzie ulož alebo zahoď svoje zmeny.",
    searchPlaceholder: "Hľadať v názvoch a obsahu",
    searchHint:
      "Stlačením klávesu Enter vyhľadáte názvy súborov aj text v dokumentoch a v nahraných súboroch podporovaných formátov.",
    searchNoResults: "Žiadne výsledky",
    searchFailed: "Hľadanie zlyhalo: {{message}}",
    fileFailed: "Súbor sa nepodarilo otvoriť",
  },
};
