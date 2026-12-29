import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tags: {
    dashboard: "prehľad",
  },
  view: {
    period: "Obdobie",
    periodOwn: "Predvolené obdobia",
    periods: {
      today: "Dnes",
      "this-month": "Tento mesiac",
      "last-month": "Minulý mesiac",
      "this-quarter": "Tento štvrťrok",
      "this-year": "Tento rok",
      "last-year": "Minulý rok",
      "last-30-days": "Posledných 30 dní",
      "last-12-months": "Posledných 12 mesiacov",
    },
    readAt: "Stav k: {{time}}",
    empty: "Zatiaľ tu nič nie je",
    failed: "Tieto čísla sa nepodarilo načítať.",
    target: "z {{target}}",
    size: "Začiatok",
    states: {
      ok: "V poriadku",
      warning: "Pozrite sa na to",
      critical: "Konajte hneď",
      unknown: "Neznáme",
    },
    noBlocks: "Tento prehľad je prázdny",
    noBlocksHint: "Pridajte čísla, ktoré chcete vidieť každý deň.",
  },
  edit: {
    start: "Prispôsobiť",
    done: "Hotovo",
    add: "Pridať blok",
    addTitle: "Ktoré číslo chcete vidieť?",
    search: "Hľadať čísla",
    noFigures: "Vášmu hľadaniu nezodpovedá žiadne číslo.",
    undo: "Späť",
    reset: "Obnoviť",
    resetHint: "Vrátiť zobrazenie pred vašimi zmenami",
    resetCompany: "Štandard pre celú firmu",
    share: "Použiť pre celú firmu",
    shared: "Celá firma teraz vidí toto zobrazenie.",
    companyLayout: "Vidíte zobrazenie svojej firmy.",
    defaultLayout: "Vidíte štandardné zobrazenie.",
    ownLayout: "Vidíte svoje vlastné zobrazenie.",
    drag: "Potiahnutím presuniete",
    earlier: "Posunúť dopredu: {{name}}",
    later: "Posunúť dozadu: {{name}}",
    remove: "Odstrániť: {{name}}",
    settings: "Nastavenia: {{name}}",
    display: "Zobraziť ako",
    width: "Šírka",
    heading: "Nadpis",
    period: "Obdobie",
    dashboardPeriod: "Obdobie prehľadu",
    topRows: "Riadky",
    allRows: "Všetky riadky",
    limit: "Upozorniť ma, keď je hodnota",
    noLimit: "Nikdy",
    above: "nad",
    below: "pod",
    limitValue: "Hranica",
    smooth: "Vypočítať",
    smoothNone: "Bez zmeny",
    indicators: {
      average: "Priemer posledných 3",
      sum: "Súčet posledných 3",
      trend: "Trend posledných 3",
    },
    widths: {
      "3": "Štvrtina",
      "4": "Tretina",
      "6": "Polovica",
      "8": "Dve tretiny",
      "12": "Celá šírka",
    },
    displays: {
      tile: "Číslo",
      progress: "Ukazovateľ priebehu",
      alert: "Upozornenie",
      bar: "Stĺpce",
      line: "Čiara",
      area: "Plocha",
      stacked: "Skladané stĺpce",
      ranking: "Rebríček",
      share: "Podiely",
      funnel: "Lievik",
      heatmap: "Teplotná mapa",
      list: "Zoznam",
      table: "Tabuľka",
    },
  },
  save: {
    title: "Uložiť zobrazenie prehľadu",
    titleShort: "Uložiť zobrazenie",
    description:
      "Vyberte, ktoré čísla prehľad ukazuje, v akom poradí a veľkosti. Pre seba alebo pre celú firmu.",
    fields: {
      dashboard: {
        label: "Prehľad",
        description: "Názov nástroja prehľadu, napríklad sales-dashboard.",
      },
      companyId: {
        label: "Firma",
        description: "Firma, ktorej zobrazenie patrí.",
      },
      forCompany: {
        label: "Pre celú firmu",
        description: "Vidia ho všetci bez vlastného zobrazenia.",
      },
      blocks: {
        label: "Bloky",
        description:
          "Bloky v poradí: zdroj, zobrazenie a šírka. Nechajte prázdne a vráti sa predošlé zobrazenie.",
      },
      origin: {
        label: "Použité zobrazenie",
      },
    },
    errors: {
      validation: {
        title: "Tento blok sa nehodí",
        description:
          "Blok uvádza číslo, ktoré tu neexistuje, alebo zobrazenie, ktoré sa k nemu nehodí.",
      },
      unauthorized: {
        title: "Najprv sa prihláste",
        description: "Prihláste sa a zmeňte svoj prehľad.",
      },
      forbidden: {
        title: "Len pre správcov firmy",
        description:
          "Zobrazenie pre všetkých mení len majiteľ alebo správca firmy.",
      },
      notFound: {
        title: "Prehľad sa nenašiel",
        description: "Neexistuje prehľad s týmto názvom, ktorý môžete zmeniť.",
      },
      conflict: {
        title: "Zobrazenie sa zmenilo",
        description: "Zobrazenie sa medzitým zmenilo. Obnovte stránku.",
      },
      network: {
        title: "Žiadne pripojenie",
        description: "Skontrolujte pripojenie k internetu a skúste to znova.",
      },
      server: {
        title: "Zobrazenie sa neuložilo",
        description: "Server nedokázal uložiť zobrazenie. Skúste to znova.",
      },
      unknown: {
        title: "Niečo sa pokazilo",
        description: "Vaše zobrazenie sa neuložilo. Skúste to znova.",
      },
      unsavedChanges: {
        title: "Neuložené zmeny",
        description: "Najprv uložte alebo zahoďte svoje zmeny.",
      },
    },
    success: {
      title: "Zobrazenie uložené",
      description: "Prehľad ukazuje vaše bloky.",
    },
  },
};
