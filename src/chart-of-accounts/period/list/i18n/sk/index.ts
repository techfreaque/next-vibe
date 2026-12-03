import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  get: {
    title: "Účtovné obdobia",
    titleShort: "Obdobia",
    description:
      "Skontrolujte otvorené a uzavreté účtovné obdobia pred mesačnou uzávierkou.",
    companyId: {
      label: "Firma",
      description: "Firma, ktorej účtovné obdobia chcete zobraziť",
      placeholder: "Vybrať firmu",
    },
    response: {
      periods: "Obdobia",
      id: "Identifikátor",
      name: "Názov",
      startDate: "Začiatok",
      endDate: "Koniec",
      status: "Stav",
      closedAt: "Dátum uzavretia",
    },
    errors: {
      unauthorized: {
        title: "Vyžaduje sa prihlásenie",
        description: "Vyžaduje sa prihlásenie",
      },
      validation: {
        title: "Neplatné údaje",
        description: "Identifikátor spoločnosti je neplatný.",
      },
      forbidden: {
        title: "Prístup zamietnutý",
        description: "Nedostatočné oprávnenia",
      },
      server: {
        title: "Chyba servera",
        description: "Obdobia sa nepodarilo načítať.",
      },
      unknown: {
        title: "Neznáma chyba",
        description: "Nastala neočakávaná chyba",
      },
      conflict: { title: "Konflikt", description: "Konflikt údajov" },
      network: {
        title: "Chyba siete",
        description: "Server sa nepodarilo kontaktovať",
      },
      notFound: {
        title: "Nenašlo sa",
        description: "Nenašli sa žiadne obdobia.",
      },
      unsavedChanges: {
        title: "Neuložené zmeny",
        description: "Máte neuložené zmeny",
      },
    },
    success: {
      title: "Obdobia sa načítali",
      description: "Prehľad období je pripravený.",
    },
    widget: {
      back: "Späť",
      loadFailed: "Účtovné obdobia sa nepodarilo načítať",
      retry: "Skúsiť znova",
      loading: "Načítavajú sa obdobia…",
      empty: "Zatiaľ nie sú vytvorené žiadne účtovné obdobia",
      emptyHint:
        "Pred zaúčtovaním zápisov alebo uzavretím mesiaca otvorte účtovné obdobie.",
      emptyFiltered: "Žiadne obdobia nezodpovedajú filtru",
      emptyFilteredHint:
        "Zrušte filter stavu alebo firmy, aby sa zobrazili všetky obdobia.",
      clearFilters: "Zobraziť všetky obdobia",
      allStatuses: "Všetky",
      createButton: "Vytvoriť obdobie",
    },
  },
  enums: {
    periodStatus: {
      OPEN: "Otvorené",
      CLOSED: "Uzavreté",
      LOCKED: "Zamknuté",
    },
  },
  title: "Zoznam období",
  description: "Zobrazte účtovné obdobia.",
  category: "Účtový rozvrh",
  tag: "Obdobie",
};
