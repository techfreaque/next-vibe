import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tags: {
    clients: "Klienti",
  },
  get: {
    title: "Prehľad klientov",
    titleShort: "Klienti",
    description:
      "Všetky firmy, ktorým vediete účtovníctvo: otvorené položky, splatné daňové priznania a stav uzávierky. Otvorte riadok a uvidíte úlohy firmy.",
    success: "Klienti načítaní",
    show: "Obnoviť",
    empty: "Nenašli sa žiadne firmy",
    emptyHint:
      "Vidíte firmy, v ktorých ste členom. Požiadajte klienta, aby vás pozval ako účtovníka.",
  },
  fields: {
    search: "Hľadať",
    searchPlaceholder: "Názov firmy",
    onlyOpen: "Len s otvorenými položkami",
    onlyOpenHint: "Skryje firmy bez úloh.",
    clients: "Otvorená práca podľa klientov",
    totals: "Súčty",
  },
  totals: {
    companies: "Klientske firmy",
    withOpenItems: "S otvorenými položkami: {{count}}",
    taxFilingsDue: "Splatné priznania",
    documentsToBook: "Doklady a bankové pohyby na zaúčtovanie",
    periodsToClose: "Mesiace na uzavretie",
  },
  columns: {
    company: "Firma",
    role: "Vaša rola",
    openItems: "Otvorené položky",
    overdueInvoices: "Faktúry po splatnosti",
    billsToPay: "Faktúry na úhradu",
    toBook: "Na zaúčtovanie",
    tax: "Priznania",
    close: "Uzávierka",
  },
  tax: {
    none: "Nič splatné",
    due: "Splatné: {{count}}, najbližšie {{date}}",
    count: "Splatné: {{count}}",
  },
  close: {
    open: "Otvorené minulé mesiace: {{count}}",
    closedThrough: "Uzavreté do {{period}}",
    none: "Zatiaľ žiadny uzavretý mesiac",
  },
  roles: {
    owner: "Vlastník",
    admin: "Admin",
    accountant: "Účtovník",
    member: "Člen",
    viewer: "Len na čítanie",
  },
  errors: {
    validation: {
      title: "Skontrolujte údaje",
      description: "Niektoré polia sú neplatné.",
    },
    network: {
      title: "Problém s pripojením",
      description: "Požiadavka sa nedostala na server. Skúste to znova.",
    },
    unauthorized: {
      title: "Potrebné prihlásenie",
      description: "Prihláste sa, aby ste videli klientov.",
    },
    forbidden: {
      title: "Nepovolené",
      description: "Tento prehľad nemôžete otvoriť.",
    },
    notFound: {
      title: "Nenašlo sa",
      description: "Nič sa nenašlo.",
    },
    server: {
      title: "Prehľad zlyhal",
      description: "Prehľad klientov sa nepodarilo načítať. Skúste to znova.",
    },
    unknown: {
      title: "Niečo sa pokazilo",
      description: "Nastala neočakávaná chyba. Skúste to znova.",
    },
    unsavedChanges: {
      title: "Neuložené zmeny",
      description: "Najprv zmeny uložte alebo zahoďte.",
    },
    conflict: {
      title: "Medzitým zmenené",
      description: "Údaje sa zmenili. Obnovte stránku a skúste znova.",
    },
  },
};
