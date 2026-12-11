import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  title: "Stornovať dodávateľskú faktúru",
  titleShort: "Stornovať faktúru",
  description:
    "Stiahnite faktúru, ktorá nebola schválená, napríklad zadanú dvakrát alebo k nesprávnej objednávke. Zostane v archíve ako stornovaná a už sa nepočíta ako vyfakturovaná.",
  billId: "Číslo faktúry",
  reason: "Dôvod",
  reasonPlaceholder: "Napríklad: zadaná dvakrát",
  status: "Stav",
  voidedAt: "Stornovaná dňa",
  cancel: "Späť",
  confirmTitle: "Stornovať túto faktúru?",
  confirm: "Stornovať faktúru",
  viewBill: "Späť na faktúru",
  notVoidable:
    "Stornovať sa dajú len koncepty a prijaté faktúry. Schválenú opravíte dobropisom od dodávateľa.",
  hasPayments:
    "K tejto faktúre už je priradená platba. Najprv zrušte toto priradenie.",
  success: {
    title: "Faktúra stornovaná",
    description: "Množstvá z objednávky sa dajú znova fakturovať.",
  },
  errors: {
    unauthorized: {
      title: "Neprihlásený",
      description: "Prihláste sa, ak chcete stornovať faktúry",
    },
    validation: {
      title: "Skontrolujte údaje",
      description: "Zadajte dôvod s najviac 500 znakmi",
    },
    server: {
      title: "Chyba servera",
      description: "Faktúra sa nestornovala. Nič sa nezmenilo.",
    },
    unknown: {
      title: "Neznáma chyba",
      description: "Niečo sa pokazilo. Nič sa nezmenilo.",
    },
    network: {
      title: "Chyba siete",
      description: "Server je nedostupný",
    },
    forbidden: {
      title: "Bez prístupu",
      description: "Na storno potrebujete rolu účtovníka",
    },
    notFound: {
      title: "Nenájdené",
      description: "Faktúra sa nenašla",
    },
    conflict: {
      title: "Storno nie je možné",
      description: "Faktúra je schválená, zaplatená alebo už stornovaná",
    },
    unsavedChanges: {
      title: "Neuložené zmeny",
      description: "Máte neuložené zmeny",
    },
  },
  tags: {
    payment: "platba",
    bill: "faktúra",
  },
  enums: {
    billStatus: {
      DRAFT: "Koncept",
      RECEIVED: "Prijatá",
      APPROVED: "Schválená",
      PAID: "Uhradená",
      DISPUTED: "Sporná",
      VOIDED: "Stornovaná",
    },
  },
};
