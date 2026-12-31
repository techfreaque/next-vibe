import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  figureNames: {
    registerTotals: "Predaje podľa mien",
  },
  category: "Predaj",
  tags: {
    sales: "predaj",
    register: "kniha predaja",
  },
  enums: {
    channel: {
      website: "Web",
      pos: "Pokladnica",
      invoice: "Faktúra",
    },
    kind: {
      sale: "Predaj",
      refund: "Vrátenie peňazí",
    },
  },
  list: {
    title: "Všetky predaje",
    titleShort: "Všetky predaje",
    description:
      "Každý predaj a každé vrátenie peňazí v jednom zozname: platby cez web, faktúry a pokladnica, s dátumom prijatia peňazí.",
    fields: {
      companyId: {
        label: "Firma",
        description: "Firma, ktorej predaje chcete vidieť.",
      },
      search: {
        label: "Hľadať",
        description: "Číslo alebo meno zákazníka.",
        placeholder: "Číslo alebo zákazník",
      },
      channel: {
        label: "Kanál",
        description: "Kde sa predaj uskutočnil.",
        placeholder: "Všetky kanály",
      },
      kind: {
        label: "Druh",
        description: "Predaje alebo vrátenia.",
        placeholder: "Predaje a vrátenia",
      },
      from: { label: "Od", description: "Prvý deň (dátum faktúry)." },
      to: { label: "Do", description: "Posledný deň (dátum faktúry)." },
      page: { label: "Strana", description: "Číslo strany." },
      pageSize: { label: "Na stranu", description: "Riadkov na stranu." },
    },
    response: {
      total: "Počet predajov",
      currentPage: "Strana",
      pageSizeApplied: "Na stranu",
      pageCount: "Strany",
      selectedCompanyId: "Firma",
      sales: "Predaje",
      id: "ID",
      source: "Doklad",
      day: "Dátum",
      number: "Číslo",
      customerName: "Zákazník",
      channel: "Kanál",
      provider: "Platobná brána",
      kind: "Druh",
      currency: "Mena",
      amount: "Suma",
      pageTotals: "Súčty na tejto stránke",
      totals: "Súčty podľa meny",
    },
    widget: {
      loading: "Načítavam predaje...",
      empty: "V tomto období nie sú žiadne predaje.",
      emptyHint:
        "Platby cez web, faktúry a predaje v pokladnici sa tu zobrazia v deň platby.",
      noMatch: "Filtrom nezodpovedá žiadny predaj.",
      count: "{{shown}} z {{total}} predajov",
      previous: "Späť",
      next: "Ďalej",
      pageOf: "Strana {{page}} z {{pages}}",
      noCustomer: "Bez zákazníka",
      presetThisYear: "Tento rok",
      presetRefunds: "Vrátenia",
      presetWebsite: "Web",
      all: "Všetko",
    },
    errors: {
      validation: {
        title: "Skontrolujte údaje",
        description: "Hodnota filtra nie je platná.",
      },
      unauthorized: {
        title: "Najprv sa prihláste",
        description: "Prihláste sa, aby ste videli svoje predaje.",
      },
      forbidden: {
        title: "Bez prístupu k tejto firme",
        description: "Nie ste členom tejto firmy.",
      },
      conflict: {
        title: "Údaje sa zmenili",
        description: "Počas načítania sa niečo zmenilo. Obnovte zoznam.",
      },
      server: {
        title: "Predaje sa nenačítali",
        description: "Server nenačítal predaje. Skúste to znova.",
      },
      unknown: {
        title: "Niečo sa pokazilo",
        description: "Predaje sa nepodarilo načítať. Skúste to znova.",
      },
      network: {
        title: "Bez pripojenia",
        description: "Skontrolujte pripojenie na internet a skúste to znova.",
      },
      notFound: {
        title: "Firma sa nenašla",
        description: "Táto firma neexistuje alebo bola odstránená.",
      },
      unsavedChanges: {
        title: "Neuložené zmeny",
        description: "Najprv uložte alebo zahoďte zmeny.",
      },
    },
    success: {
      title: "Predaje načítané",
      description: "Všetky predaje a vrátenia obdobia.",
    },
  },
};
