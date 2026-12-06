import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  title: "Znovu otvoriť obdobie",
  titleShort: "Znovu otvoriť obdobie",
  description:
    "Zrušte interné uzamknutie účtovného obdobia, aby ste v ňom mohli opäť účtovať. Najprv overte stav ročnej účtovnej závierky.",
  tag: "Účtovné obdobie",
  periodId: {
    label: "Účtovné obdobie",
    description: "Vyberte uzavreté účtovné obdobie.",
    placeholder: "Vyberte obdobie",
  },
  closedAt: "Čas uzavretia",
  reason: {
    label: "Dôvod opätovného otvorenia",
    description: "Uveďte, prečo potrebujete obdobie znovu otvoriť.",
  },
  confirm: {
    label:
      "Overil som, že ide o interné uzamknutie a že účtovné knihy možno meniť vo všetkých dotknutých účtovných rokoch.",
    description:
      "Pred potvrdením skontrolujte doklady o schválení a uložení účtovnej závierky.",
  },
  success: {
    title: "Obdobie je znovu otvorené",
    description:
      "V období môžete opäť účtovať. Dôvod je zaznamenaný v histórii obdobia.",
  },
  widget: {
    back: "Späť",
    loading: "Overuje sa stav obdobia…",
  },
  history: {
    title: "Posledné opätovné otvorenia",
    event: "{{reopenedAt}} UTC · Používateľ {{actor}}",
  },
  errors: {
    unauthorized: {
      title: "Vyžaduje sa prihlásenie",
      description: "Na opätovné otvorenie obdobia sa prihláste.",
    },
    validation: {
      title: "Chýba potvrdenie",
      description: "Uveďte dôvod a potvrďte, že obdobie možno znovu otvoriť.",
    },
    forbidden: {
      title: "Prístup zamietnutý",
      description: "Obdobie môže znovu otvoriť správca alebo vlastník firmy.",
    },
    server: {
      title: "Obdobie sa nepodarilo otvoriť",
      description: "Skúste to znova alebo kontaktujte podporu.",
    },
    unknown: {
      title: "Neočakávaná chyba",
      description: "Skúste obdobie znovu otvoriť.",
    },
    conflict: {
      title: "Obdobie nemožno znovu otvoriť",
      description:
        "Uzávierka sa zmenila, existuje záznam o zákonnom uzavretí alebo interné uzamknutie nemožno overiť. Načítajte obdobie znova.",
    },
    network: {
      title: "Spojenie sa prerušilo",
      description: "Skontrolujte pripojenie a skúste to znova.",
    },
    notFound: {
      title: "Obdobie nie je dostupné",
      description: "Účtovné obdobie sa nepodarilo načítať.",
    },
    unsavedChanges: {
      title: "Neuložené zmeny",
      description: "Dôvod zatiaľ nie je uložený.",
    },
  },
};
