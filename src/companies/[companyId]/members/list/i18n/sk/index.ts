import { translations as companyTranslations } from "@/companies/i18n/sk";

import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  enums: {
    companyType: companyTranslations.enums.companyType,
    companyMemberRole: {
      owner: "Vlastník",
      admin: "Správca",
      member: "Člen",
      accountant: "Účtovník",
      viewer: "Čitateľ",
    },
  },
  tags: {
    companies: "Firmy",
    members: "Členovia",
    list: "Zoznam",
  },
  record: {
    title: "Člen tímu",
    description: "Pozri si rolu a prístup člena tímu.",
    notFound: "Člen tímu sa nenašiel",
  },
  get: {
    search: "Meno alebo časť e-mailovej adresy",
    title: "Prístup do firmy",
    titleShort: "Prístup do firmy",
    description: "Zoznam všetkých členov tejto spoločnosti",
    companyId: {
      label: "ID firmy",
      description: "Firma, ktorej členov chcete zobraziť",
    },
    errors: {
      validation: {
        title: "Neplatné údaje",
        description: "Neplatné ID spoločnosti",
      },
      unauthorized: {
        title: "Vyžaduje sa prihlásenie",
        description: "Prihláste sa na zobrazenie členov spoločnosti",
      },
      forbidden: {
        title: "Prístup zamietnutý",
        description: "Nie ste členom tejto firmy.",
      },
      conflict: {
        title: "Konflikt",
        description: "Konflikt údajov",
      },
      server: {
        title: "Chyba servera",
        description: "Niečo sa pokazilo. Skúste znova.",
      },
      unknown: {
        title: "Neznáma chyba",
        description: "Nastala neočakávaná chyba",
      },
      network: {
        title: "Chyba siete",
        description: "Skontrolujte pripojenie a skúste to znova",
      },
      notFound: {
        title: "Spoločnosť sa nenašla",
        description: "Táto spoločnosť neexistuje",
      },
      unsavedChanges: {
        title: "Neuložené zmeny",
        description: "Máte neuložené zmeny",
      },
    },
    success: {
      title: "Členovia načítaní",
      description: "Zoznam členov sa načítal",
    },
    response: {
      id: "ID člena",
      userId: "ID používateľa",
      email: "E-mail",
      name: "Meno",
      role: "Rola",
      isActive: "Aktívne",
      joinedAt: "Členstvo od",
    },
    widget: {
      title: "Prístup do firmy",
      invite: "Udeliť prístup",
      updateRole: "Zmeniť prístup",
      remove: "Odobrať prístup",
      active: "Aktívne",
      inactive: "Neaktívne",
      empty: {
        title: "Tím zatiaľ nemá žiadnych členov",
        hint: "Pozvite kolegov, aby spolupracovali na účtovníctve a prevádzke tejto spoločnosti.",
      },
    },
  },
};
