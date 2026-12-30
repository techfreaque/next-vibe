import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  category: "Fakturácia",
  tags: {
    payment: "platba",
    invoice: "faktúra",
    ar: "pohľadávky",
  },
  post: {
    title: "Nová faktúra",
    titleShort: "Nová faktúra",
    description: "Pripravte faktúru pre zákazníka.",
    form: {
      title: "Nová faktúra",
      description: "Vyplňte údaje faktúry.",
    },
    response: {
      success: "Faktúra bola vytvorená",
      message: "Stavová správa",
      invoice: {
        title: "Faktúra",
        subtitle: "Vytvorená faktúra",
        id: "ID faktúry",
        companyId: "ID firmy",
        customerId: "ID zákazníka",
        invoiceSequenceNumber: "Číslo faktúry",
        currency: "Mena",
        status: "Stav",
        dueDate: "Dátum splatnosti",
        notes: "Poznámky",
        amount: "Suma",
        createdAt: "Čas vytvorenia",
        updatedAt: "Čas aktualizácie",
      },
    },
    errors: {
      unauthorized: {
        title: "Vyžaduje sa prihlásenie",
        description: "Prihláste sa.",
      },
      validation: {
        title: "Neplatné údaje",
        description: "Skontrolujte údaje faktúry.",
      },
      server: {
        title: "Chyba servera",
        description: "Nastala interná chyba servera.",
      },
      unknown: {
        title: "Neznáma chyba",
        description: "Nastala neznáma chyba.",
      },
      network: {
        title: "Chyba siete",
        description: "Skontrolujte pripojenie.",
      },
      forbidden: {
        title: "Prístup zamietnutý",
        description:
          "Potrebujete oprávnenie správcu alebo účtovníka tejto firmy.",
      },
      notFound: {
        title: "Nenašlo sa",
        description: "Firma sa nenašla",
      },
      conflict: {
        title: "Konflikt",
        description: "Údaje sa medzičasom zmenili.",
      },
      unsavedChanges: {
        title: "Neuložené zmeny",
        description: "Máte neuložené zmeny.",
      },
    },
    success: {
      title: "Faktúra bola vytvorená",
      description: "Faktúra bola uložená ako koncept.",
    },
    widget: {
      issueOnly: "Vystaviť bez odoslania e-mailu",
      issuedNumber: "Faktúra {{number}} bola vystavená",
      issuedWithoutEmail: "Zostáva uhradiť {{amount}}. E-mail sa neodoslal.",
      taxHelp: "Zadaj ceny bez DPH. Celková suma už zahŕňa daň.",
      sendNow: "Vystaviť faktúru",
      customerMissing: "Vyberte, kto dostane túto faktúru.",
      closeDefaults: "Hotovo",
      changeDefaults: "Zmeniť",
      suppliedOn: "dodané {{date}}",
      suppliedToday: "dodané dnes",
      ownDate: "Vlastný dátum",
      termsCustomerNamed: "Dohodnuté so zákazníkom: {{name}}",
      termsCustomer: "Dohodnuté so zákazníkom: {{days}} dní",
      termsStandard: "{{days}} dní",
      draftNext:
        "Celková suma je {{amount}}. Faktúru si teraz môžeš skontrolovať, vystaviť alebo odoslať.",
      draftSaved: "Koncept faktúry bol uložený",
      draftSavedNumber: "Koncept faktúry č. {{number}} bol uložený",
      draftHint: "Uložte koncept a skontrolujte ho pred vystavením.",
      items: "Položky",
      itemsDescription:
        "Nepovinné položky konceptu. Sadzbu DPH zadajte ako desatinné číslo od 0 do 1.",
      itemsTotalError: "Celková suma prekračuje limit jednej faktúry.",
      customerSelected: "Zákazník je vybratý",
      clearCustomer: "Zrušiť výber zákazníka",
      back: "Späť",
      submit: "Uložiť koncept",
      saving: "Ukladá sa koncept…",
      retrySave: "Uložiť koncept znova",
      saveFailed: "Koncept faktúry sa nepodarilo uložiť",
      saveFailedHint:
        "Zadané údaje sú stále vo formulári. Skontrolujte ich a uložte koncept znova.",
      viewButton: "Zobraziť faktúru",
    },
  },
  update: {
    title: "Upraviť koncept",
    titleShort: "Upraviť",
    description:
      "Zmeňte zákazníka, dátumy, položky alebo poznámky, kým faktúru neodošlete.",
    submit: "Uložiť zmeny",
    notFound: "Táto faktúra neexistuje.",
    onlyDrafts:
      "Táto faktúra je už vystavená. Stornujte ju alebo vystavte dobropis.",
    invoiceId: {
      label: "Faktúra",
      description: "Koncept, ktorý chcete zmeniť",
    },
    linesDescription:
      "Úplný zoznam položiek. Položka s ID sa zmení, bez ID sa pridá a chýbajúca sa odstráni.",
    success: {
      title: "Koncept uložený",
      description: "Faktúra obsahuje vaše zmeny.",
    },
  },
  companyId: {
    label: "Firma",
    description: "Firma, ktorá faktúru vystavuje",
    placeholder: "Zadajte ID firmy",
  },
  partnerId: {
    label: "Odberateľ",
    description:
      "Vyberte odberateľa z kontaktov. Názov, e-mail a splatnosť sa prevezmú.",
  },
  paymentTermsId: {
    label: "Platobné podmienky",
    description:
      "Splátky a skonto. Nechajte prázdne a použijú sa podmienky odberateľa.",
  },
  customerId: {
    label: "Účet zákazníka (registrácia online)",
    description: "Vyhľadajte zákazníka podľa mena.",
    placeholder: "Zadajte ID zákazníka",
  },
  dueDate: {
    label: "Dátum splatnosti",
    description:
      "Nechajte prázdne a platia platobné podmienky zákazníka, inak 30 dní.",
    placeholder: "Vyberte dátum splatnosti",
  },
  currency: {
    code: "{{code}}",
    label: "Mena",
    description: "Mena faktúry",
    placeholder: "Mena firmy",
  },
  notes: {
    label: "Poznámky",
    description: "Nepovinné poznámky zobrazené na faktúre",
    placeholder: "Napr. splatnosť 30 dní",
  },
  supplyDate: {
    label: "Dátum dodania",
    description:
      "Deň dodania tovaru alebo služby. Predvolene dátum vyhotovenia.",
  },
  vatTreatment: {
    label: "Režim DPH",
    description:
      "Tuzemská DPH, prenesenie daňovej povinnosti alebo oslobodenie. Prenesenie a dodania do EÚ vyžadujú IČ DPH odberateľa.",
    options: {
      DOMESTIC: "Tuzemský predaj s DPH",
      REVERSE_CHARGE_DOMESTIC: "Tuzemské prenesenie daňovej povinnosti",
      EU_SERVICES_REVERSE_CHARGE: "Služby podnikateľovi z EÚ (prenesenie)",
      EU_GOODS_EXEMPT: "Tovar podnikateľovi z EÚ (oslobodené)",
      EU_TRIANGULAR: "Trojstranný obchod v EÚ (prvý odberateľ)",
      EXPORT_EXEMPT: "Vývoz mimo EÚ (oslobodené)",
      SERVICES_OUTSIDE_EU:
        "Služby zákazníkom mimo EÚ (nepodliehajú domácej DPH)",
      EXEMPT: "Oslobodené dodanie",
    },
  },
};
