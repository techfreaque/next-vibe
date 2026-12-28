import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  title: "Stornovať platbu dodávateľovi",
  description:
    "Uveďte, prečo platbu opravujete. Pôvodný zápis zostane v denníku.",
  billId: "Číslo faktúry",
  entryId: "Číslo zápisu platby",
  date: "Dátum storna",
  reason: "Dôvod storna",
  reasonPlaceholder: "Napríklad banka vrátila prevod",
  datePlaceholder: "Dnes",
  viewBill: "Zobraziť faktúru",
  reversal: "Stornovací zápis",
  originalDate: "Dátum platby",
  paymentAmount: "Suma platby",
  postingStatus: "Stav zaúčtovania",
  viewReversal: "Zobraziť stornovací zápis",
  cancel: "Zrušiť",
  confirmTitle: "Zaúčtovať storno tejto platby?",
  confirm: "Zaúčtovať storno",
  success: {
    title: "Platba stornovaná",
    description: "Zostatok faktúry už zohľadňuje storno.",
  },
  noPayments:
    "K tomuto dokladu nie sú zaúčtované žiadne platby, ktoré by ste mohli stornovať.",
  invalidDate: "Zadajte dátum od dňa platby do dneška.",
  noPeriod: "Pre tento dátum nie je otvorené účtovné obdobie.",
  invalidPayment: "Túto platbu nemožno pre túto faktúru stornovať.",
  advanceUsed:
    "Časť preplatku z tejto platby už bola zúčtovaná s inou faktúrou. Najprv stornujte toto zúčtovanie.",
  invalidLines:
    "Uložené riadky platby sú neúplné alebo patria inej mene či firme.",
  errors: {
    unauthorized: {
      title: "Neautorizované",
      description: "Vyžaduje sa prihlásenie",
    },
    validation: {
      title: "Chyba overenia",
      description: "Neplatné údaje storna",
    },
    server: {
      title: "Chyba servera",
      description: "Nastala interná chyba servera",
    },
    unknown: {
      title: "Neznáma chyba",
      description: "Nastala neznáma chyba",
    },
    network: {
      title: "Chyba siete",
      description: "Nastala chyba siete",
    },
    forbidden: {
      title: "Prístup zamietnutý",
      description: "Na stornovanie platieb potrebujete rolu účtovníka",
    },
    notFound: {
      title: "Nenájdené",
      description: "Faktúra sa nenašla",
    },
    conflict: {
      title: "Konflikt",
      description: "Platba už je stornovaná alebo sa nedá stornovať",
    },
    unsavedChanges: {
      title: "Neuložené zmeny",
      description: "Máte neuložené zmeny",
    },
  },
  tags: {
    payment: "platba",
    bill: "dodávateľská faktúra",
  },
};
