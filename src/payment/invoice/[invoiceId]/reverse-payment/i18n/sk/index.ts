import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  title: "Zrušiť platbu",
  description:
    "Keď sa peniaze vrátili alebo bola platba zadaná omylom. Faktúra bude opäť neuhradená. V účtovníctve zostanú oba zápisy.",
  invoiceId: "Referencia faktúry",
  entryId: "Zápis",
  date: "Zrušiť k dátumu",
  reason: "Prečo?",
  reasonPlaceholder: "Napríklad banka vrátila platbu",
  datePlaceholder: "Dnes",
  viewInvoice: "Zobraziť faktúru",
  reversal: "Protizápis",
  originalDate: "Zaplatené",
  receiptAmount: "Suma",
  postingStatus: "Stav zaúčtovania",
  viewReversal: "Zobraziť protizápis",
  cancel: "Zrušiť",
  confirmTitle: "Zrušiť túto platbu?",
  confirm: "Zrušiť platbu",
  success: {
    title: "Platba zrušená",
    description: "Faktúra je opäť neuhradená.",
  },
  noPayments:
    "K tomuto dokladu nie sú zaúčtované žiadne platby, ktoré by ste mohli stornovať.",
  invalidDate: "Zadajte dátum od pôvodnej úhrady do dnešného dňa vrátane.",
  noPeriod: "Pre tento dátum nie je otvorené účtovné obdobie.",
  invalidReceipt: "Túto úhradu nemožno pri danej faktúre stornovať.",
  advanceUsed:
    "Časť preplatku z tejto úhrady už bola započítaná na inú faktúru. Najprv zrušte toto započítanie.",
  invalidLines:
    "Položky úhrady sú neúplné alebo patria inej spoločnosti či mene.",
  errors: {
    unauthorized: {
      title: "Vyžaduje sa prihlásenie",
      description: "Prihláste sa.",
    },
    validation: {
      title: "Neplatné údaje",
      description: "Skontrolujte údaje o úhrade.",
    },
    server: {
      title: "Chyba servera",
      description: "Na serveri sa vyskytla chyba.",
    },
    unknown: {
      title: "Neznáma chyba",
      description: "Vyskytla sa neznáma chyba.",
    },
    network: {
      title: "Chyba siete",
      description: "Skontrolujte pripojenie a skúste to znova.",
    },
    forbidden: {
      title: "Prístup zamietnutý",
      description: "Nemáte potrebné oprávnenie.",
    },
    notFound: {
      title: "Nenašlo sa",
      description: "Faktúra sa nenašla.",
    },
    conflict: {
      title: "Konflikt",
      description: "Faktúra je už uhradená alebo stornovaná",
    },
    unsavedChanges: {
      title: "Neuložené zmeny",
      description: "Máte neuložené zmeny.",
    },
  },
  tags: { payment: "úhrada", invoice: "faktúra" },
};
