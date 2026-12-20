import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  title: "Importované príbehy",
  description:
    "Sledujte indexovanie, vyhľadávajte úryvky a prezerajte návrhy pre kánon z importovaných príbehov.",
  uploadDescription:
    "Vyberte súbor Markdown alebo obyčajný text UTF-8 do 1 MiB. Zadajte názov s príponou.",
  indexDescription:
    "Indexujte ďalšiu dávku úryvkov. Pokračovať môžete zo súborov znalostí tohto projektu.",
  fields: {
    folder: "Priečinok projektu",
    file: "Súbor príbehu",
    name: "Názov súboru s príponou",
    page: "Strana",
    query: "Hľadať úryvky príbehu",
    indexed: "Už indexované úryvky",
  },
  errors: {
    invalid:
      "Vyberte neprázdny súbor UTF-8 .md, .markdown alebo .txt do 1 MiB a zadajte platný názov.",
    denied: "Na správu tohto projektu potrebujete oprávnenie.",
    missing: "Projekt alebo importovaný zdroj nie je dostupný.",
    changed:
      "Rozdelenie úryvkov sa zmenilo. Odstráňte a znova importujte zdroj, aby sa index obnovil.",
    failed: "Import príbehu sa nepodarilo aktualizovať.",
  },
  ui: {
    saved: "Import príbehu bol aktualizovaný.",
    back: "Späť",
    upload: "Importovať príbeh",
    saving: "Ukladá sa príbeh…",
    duplicate:
      "Projekt už obsahuje tieto bajty. Indexované úryvky sa použili znova.",
    progress: "Indexovaných {{indexed}} z {{total}} úryvkov",
    estimate: "Odhadovaná cena indexovania: {{credits}} kreditov",
    open: "Zobraziť zdroj",
    continue: "Indexovať ďalšiu dávku",
    indexing: "Indexujú sa úryvky…",
    download: "Stiahnuť originál",
    passages: "Indexované úryvky",
    suggestions: "Návrhy pre kánon",
    noSuggestions:
      "Na tejto strane nie sú nové anotácie pre kánon. Fakty navrhnite riadkom ako Character: Iona: Stará sa o maják.",
    lines: "Riadky {{first}}–{{last}}",
    current: "Aktuálne: {{value}}",
    proposed: "Návrh: {{value}}",
    empty: "Zatiaľ neboli importované žiadne príbehy.",
    search: "Hľadať",
    noMatches: "Nenašli sa zodpovedajúce úryvky.",
    previous: "Predchádzajúca",
    next: "Ďalšia",
  },
};
