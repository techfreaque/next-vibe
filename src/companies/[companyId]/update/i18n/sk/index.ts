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
    update: "Aktualizovať",
    management: "Správa",
  },
  patch: {
    logo: {
      label: "Logo",
      description:
        "Zobrazí sa na faktúrach, dobropisoch a ponukách. PNG, JPG, WebP alebo SVG.",
      remove: "Odstrániť logo",
      removed: "Logo sa odstráni pri uložení.",
      notReadable:
        "Tento súbor sa nedá prečítať ako obrázok. Vyberte PNG, JPG, WebP alebo SVG.",
    },
    title: "Aktualizovať spoločnosť",
    titleShort: "Aktualizovať spoločnosť",
    description:
      "Názov, adresa, daňové čísla a logo vašej firmy. Meniť ich môžu vlastníci a administrátori.",
    companyId: {
      label: "ID firmy",
      description: "Spoločnosť, ktorú treba aktualizovať",
    },
    name: {
      label: "Názov firmy",
      description: "Právny názov spoločnosti",
      placeholder: "Acme GmbH",
    },
    type: {
      label: "Komu predávaš?",
      description: "Obchodný model",
      placeholder: "Vybrať typ",
    },
    vatNumber: {
      label: "IČ DPH",
      description: "Identifikačné číslo pre DPH",
      placeholder: "DE123456789",
    },
    sections: {
      additional: "Ďalšie údaje o firme",
      identity: "Právne a daňové údaje",
      address: "Sídlo spoločnosti",
      contact: "Kontaktné údaje",
    },
    taxId: {
      label: "DIČ",
      description: "Daňové identifikačné číslo",
      placeholder: "2020273893",
    },
    registrationNumber: {
      label: "IČO",
      description: "Identifikačné číslo organizácie",
      placeholder: "36123456",
    },
    fiscalYearStart: {
      label: "Začiatok účtovného roka",
      description: "Prvý mesiac účtovného obdobia",
      placeholder: "Január",
    },
    addressLine1: {
      label: "Ulica a číslo",
      description: "Adresa sídla uvádzaná na faktúrach",
      placeholder: "",
    },
    addressLine2: {
      label: "Druhý riadok adresy",
      description: "Poschodie, kancelária alebo doplnenie",
      placeholder: "",
    },
    postalCode: {
      label: "PSČ",
      description: "Poštové smerovacie číslo",
      placeholder: "",
    },
    city: {
      label: "Mesto",
      description: "Mesto alebo obec",
      placeholder: "",
    },
    region: {
      label: "Kraj alebo región",
      description: "Voliteľný kraj alebo región",
      placeholder: "",
    },
    country: {
      label: "Krajina",
      description: "Krajina registrácie",
      placeholder: "Vyber krajinu",
    },
    currency: {
      label: "Predvolená mena",
      description: "Prvotná fakturačná mena",
      placeholder: "EUR",
    },
    email: {
      label: "E-mail spoločnosti",
      description: "Primárne obchodné e-maily",
      placeholder: "contact@company.com",
    },
    phone: {
      label: "Telefón spoločnosti",
      description: "Primárny obchodný telefón",
      placeholder: "+43 1 234 5678",
    },
    website: {
      label: "Webová stránka",
      description: "Adresa URL webu firmy",
      placeholder: "https://company.com",
    },
    errors: {
      validation: {
        title: "Neplatné údaje",
        description: "Skontrolujte formulár a skúste to znova",
      },
      unauthorized: {
        title: "Vyžaduje sa prihlásenie",
        description: "Na úpravu údajov firmy sa prihláste",
      },
      forbidden: {
        title: "Prístup zamietnutý",
        description: "Údaje o firme môže upraviť iba správca alebo vlastník",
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
      title: "Aktualizované",
      description: "Firemné detaily uložené úspešne",
    },
    response: {
      id: "ID firmy",
      name: "Názov firmy",
    },
    widget: {
      next: "Zmeny firmy {{name}} sú uložené. Môžeš si ich skontrolovať alebo vytvoriť faktúru.",
      back: "Späť",
      successLabel: "Spoločnosť aktualizovaná",
      viewCompany: "Zobraziť spoločnosť",
    },
  },
};
