import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  title: "Opravná faktúra prišla",
  description:
    "Zadajte opravnú faktúru od dodávateľa. Odpočítaná DPH sa potom vráti v správnom mesiaci.",
  billId: "Faktúra",
  documentNumber: "Číslo opravnej faktúry",
  documentNumberPlaceholder: "Tak ako na doklade",
  receivedOn: "Doručená dňa",
  amount: "DPH na vrátenie",
  bookedOn: "Zaúčtované dňa",
  submit: "Zaúčtovať opravu",
  back: "Späť",
  openBill: "Otvoriť faktúru",
  success: {
    title: "Oprava DPH zaúčtovaná",
    description: "Patrí do priznania k DPH za mesiac, v ktorom je zaúčtovaná.",
  },
  waiting: {
    title: "Opravná faktúra ešte chýba",
    text: "Zľava od dodávateľa znižuje DPH, ktorú ste si odpočítali. {{amount}} vrátite v mesiaci, v ktorom príde jeho opravná faktúra. Ak nepríde, zaúčtuje sa k {{date}}.",
  },
  booked: {
    withDocument:
      "DPH {{amount}} vrátená {{date}} podľa opravnej faktúry {{number}}.",
    withoutDocument:
      "DPH {{amount}} vrátená {{date}}. Opravná faktúra dovtedy neprišla.",
  },
  nothingWaiting: "Pri tejto faktúre nečaká žiadna oprava DPH.",
  invalidDay: "Vyberte deň od úhrady {{date}} do dnes.",
  closedPeriod:
    "Táto DPH patrí k {{date}}, ale obdobie je uzavreté. Otvorte ho a opravu zaúčtujte znova.",
  overdue: {
    title: "Zaúčtovať opravy DPH po lehote",
    description:
      "Zaúčtuje DPH zo skont a odpisov, ku ktorým opravná faktúra neprišla včas.",
    booked: "Zaúčtované opravy",
    blocked: "Čaká na otvorenie obdobia",
  },
  errors: {
    unauthorized: {
      title: "Neautorizované",
      description: "Vyžaduje sa prihlásenie",
    },
    validation: {
      title: "Chyba overenia",
      description: "Zadajte číslo a deň, keď doklad prišiel",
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
      description: "Na opravu DPH potrebujete rolu účtovníka",
    },
    notFound: {
      title: "Nenájdené",
      description: "Faktúra sa nenašla",
    },
    conflict: {
      title: "Konflikt",
      description: "Pri tejto faktúre nečaká žiadna oprava DPH",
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
