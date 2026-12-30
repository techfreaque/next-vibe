import { translations as companyTranslations } from "@/companies/i18n/sk";

import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  enums: {
    companyType: companyTranslations.enums.companyType,
    companyMemberRole: companyTranslations.enums.companyMemberRole,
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
  personAccess: {
    title: "Oprávnenia",
    books: "Nahliadať do účtovných kníh",
    booksHint: "Môže si pozrieť záznamy o príjmoch a výdavkoch firmy.",
    otherAreas: "Ostatné oblasti firmy",
    noAccess: "Bez prístupu",
    grant: "Udeliť prístup",
    revoke: "Odobrať prístup",
    granted: "{{email}} má teraz prístup k účtovným knihám.",
    revoked: "{{email}} už nemá prístup k účtovným knihám.",
    failed:
      "Zmenu pre {{email}} sa nepodarilo potvrdiť. Skontroluj prístup a skús to znova.",
    check: "Skontrolovať prístup",
    team: "Otvoriť zoznam tímu",
    more: "Spravovať všetky prístupy",
    loading: "Načítava sa prístup…",
    loadFailed: "Prístup sa nepodarilo načítať.",
    retry: "Skúsiť znova",
  },
};
