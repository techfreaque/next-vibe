import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tags: { payment: "platba", invoice: "faktúra" },
  title: "Vyrovnať preplatok zákazníka",
  description:
    "Vráťte zákazníkovi, čo zaplatil nad rámec faktúry, napríklad po dobropise, alebo si to nechajte na jeho ďalšiu faktúru.",
  invoiceId: {
    label: "Faktúra",
    description: "Uhradená faktúra, na ktorej má zákazník preplatok",
  },
  use: {
    label: "Čo s peniazmi?",
    description: "Vrátiť ich alebo nechať na ďalšiu faktúru zákazníka",
  },
  enums: {
    use: { payBack: "Vrátiť peniaze", nextInvoice: "Nechať na ďalšiu faktúru" },
  },
  amount: { label: "Suma", description: "Nechajte prázdne pre celý preplatok" },
  date: {
    label: "Vrátené dňa",
    description: "Deň, keď peniaze odídu z vášho účtu",
  },
  accountNodeId: {
    label: "Z účtu",
    description: "Nechajte prázdne pre váš hlavný bankový účet",
  },
  response: {
    settledAmount: "Vyrovnaná suma",
    remainingCredit: "Zostávajúci preplatok",
    currency: "Mena",
  },
  success: {
    title: "Preplatok vyrovnaný",
    description: "Preplatok zákazníka je v účtovníctve vyrovnaný.",
  },
  widget: {
    owed: "Zákazník zaplatil o {{amount}} viac.",
    back: "Späť na faktúru",
    payBack: "Zaúčtovať vrátenie",
    keep: "Nechať preplatok",
    paidBack:
      "Vrátenie {{amount}} je zaúčtované. Ak peniaze ešte neodišli, pošlite ich zo svojho bankového účtu.",
    kept: "Zostáva {{amount}}. Môžete ich započítať s ďalšou otvorenou faktúrou zákazníka.",
  },
  problems: {
    amount: "Zadajte sumu od jedného centa po výšku preplatku.",
    date: "Deň vrátenia nemôže byť v budúcnosti.",
    bankAccount: "Vyberte aktívny bankový alebo pokladničný účet tejto firmy.",
    advanceAccount:
      "Táto firma nemá účet prijatých preddavkov. Vytvorte ho v účtovom rozvrhu alebo peniaze vráťte.",
    noCustomer:
      "Na faktúre chýba zákazník, preplatok teda nemôže čakať na ďalšiu. Vráťte ho.",
    missingRate:
      "Pre tento deň chýba výmenný kurz. Doplňte ho vo výmenných kurzoch.",
    posting: "Skontrolujte deň, otvorené účtovné obdobie a účty faktúry.",
  },
  errors: {
    validation: {
      title: "Skontrolujte údaje",
      description: "Niektoré polia nie sú platné",
    },
    network: { title: "Chyba siete", description: "Skontrolujte pripojenie" },
    unauthorized: {
      title: "Nie ste prihlásení",
      description: "Prihláste sa a spravujte faktúry",
    },
    forbidden: {
      title: "Bez prístupu",
      description: "Potrebujete oprávnenie spravovať túto faktúru",
    },
    notFound: {
      title: "Faktúra sa nenašla",
      description: "Táto faktúra neexistuje",
    },
    server: {
      title: "Chyba servera",
      description: "Preplatok sa nepodarilo vyrovnať",
    },
    unknown: {
      title: "Neznáma chyba",
      description: "Stalo sa niečo neočakávané",
    },
    unsavedChanges: {
      title: "Neuložené zmeny",
      description: "Zmeny ešte nie sú uložené",
    },
    conflict: {
      title: "Na tejto faktúre nemá zákazník preplatok",
      description: "Vyrovnať sa dá len to, čo bolo zaplatené nad faktúru",
    },
  },
};
