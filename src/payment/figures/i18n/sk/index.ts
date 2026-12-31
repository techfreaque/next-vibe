import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tags: {
    payment: "platba",
  },
  get: {
    title: "Čísla fakturácie",
    titleShort: "Čísla",
    description:
      "Otvorené faktúry a faktúry po splatnosti, neuhradené prijaté faktúry, koncepty a odoslané ponuky ako čísla pre prehľady.",
    fields: {
      recurringSearch: "Hľadať opakované faktúry",
      companyId: {
        label: "Firma",
        description: "Firma, ktorej údaje sa zobrazia v prehľade",
      },
      range: "Obdobie",
      figures: "Len tieto čísla",
    },
    figures: {
      recurringMonthly: {
        label: "Opakované: suma za mesiac",
        description:
          "Koľko prinesú bežiace faktúry za mesiac. Štvrťroky a roky sú rozdelené rovnomerne.",
      },
      recurringRunning: "Opakované: prebiehajú",
      recurringDueSoon: "Opakované: splatné do 7 dní",
      recurringOverdue: "Opakované: platba po splatnosti",
      openInvoices: {
        label: "Otvorené faktúry",
      },
      overdueInvoices: {
        label: "Po splatnosti od zákazníkov",
      },
      unpaidBills: {
        label: "Neuhradené prijaté faktúry",
      },
      billsToPay: {
        label: "Faktúry na úhradu",
        description: "Schválené dodávateľské faktúry mínus už uhradené sumy",
      },
      draftInvoices: {
        label: "Koncepty faktúr",
        note: "Zatiaľ nevystavené",
      },
      sentQuotes: {
        label: "Odoslané cenové ponuky",
      },
      recentInvoices: {
        label: "Nedávne faktúry",
      },
      recentQuotes: {
        label: "Nedávne cenové ponuky",
      },
      billsReceived: {
        label: "Prijaté faktúry",
      },
      billsSettled: {
        label: "Uhradené faktúry",
      },
      recentBills: {
        label: "Najnovšie prijaté faktúry",
      },
      customersOverLimit: {
        label: "Zákazníci nad limitom",
        description: "Dlhujú viac, ako dovoľuje nastavený limit",
      },
      lateInstalments: {
        label: "Splátky po splatnosti",
        description: "Splátky z prebiehajúcich plánov po termíne",
      },
      lateFeesApproved: "Schválené poplatky z omeškania",
      lateFeesWaived: "Neúčtované poplatky z omeškania",
      lateFeeOverdueInvoices: "Faktúry po splatnosti",
      lateFeesToApprove: {
        label: "Poplatky za omeškanie na schválenie",
        description: "Vypočítané k faktúram po splatnosti, bez rozhodnutia",
      },
    },
    documents: {
      one: "1 doklad",
      many: "Doklady: {{count}}",
    },
    drafts: {
      one: "1 koncept",
      many: "Počet konceptov: {{count}}",
    },
    columns: {
      supplier: "Dodávateľ",
      date: "Dátum",
      customer: "Zákazník",
      number: "Číslo",
      due: "Splatné",
      validUntil: "Platí do",
      status: "Stav",
      total: "Spolu",
      open: "Otvorené",
    },
    noCustomer: "Bez zákazníka",
    unnumbered: "Koncept",
    actions: {
      send: "Poslať",
      makeInvoice: "Vytvoriť faktúru",
    },
    links: {
      recurring: "Opakované faktúry",
      invoices: "Všetky faktúry",
      quotes: "Cenové ponuky",
      bills: "Dodávateľské faktúry",
    },
    errors: {
      validation: {
        title: "Neplatné údaje",
        description: "Neplatné parametre požiadavky",
      },
      network: {
        title: "Chyba siete",
        description: "Chyba sieťového pripojenia",
      },
      unauthorized: {
        title: "Vyžaduje sa prihlásenie",
        description: "Prihláste sa.",
      },
      forbidden: {
        title: "Prístup zamietnutý",
        description: "Musíte byť členom tejto firmy.",
      },
      notFound: {
        title: "Nenašlo sa",
        description: "Firma sa nenašla",
      },
      server: {
        title: "Chyba servera",
        description: "Nastala interná chyba servera.",
      },
      unknown: {
        title: "Neznáma chyba",
        description: "Nastala neznáma chyba.",
      },
      unsavedChanges: {
        title: "Neuložené zmeny",
        description: "Máte neuložené zmeny.",
      },
      conflict: {
        title: "Konflikt",
        description: "Údaje sa medzičasom zmenili.",
      },
    },
    success: {
      title: "Úspech",
      description: "Údaje prehľadu boli načítané.",
    },
  },
};
