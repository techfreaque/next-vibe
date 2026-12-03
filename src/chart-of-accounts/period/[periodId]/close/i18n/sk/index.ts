import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  post: {
    title: "Uzavrieť obdobie",
    titleShort: "Uzavrieť obdobie",
    description:
      "Uzavrie účtovné obdobie po zaúčtovaní alebo odstránení všetkých konceptov zápisov.",
    periodId: {
      label: "Účtovné obdobie",
      description: "Vyberte otvorené obdobie na uzavretie",
      placeholder: "Vybrať obdobie",
    },
    errors: {
      unauthorized: {
        title: "Vyžaduje sa prihlásenie",
        description: "Na pokračovanie sa prihláste",
      },
      validation: {
        title: "Chyba overenia",
        description: "Vyberte platné účtovné obdobie",
      },
      forbidden: {
        title: "Prístup zamietnutý",
        description: "Na uzatváranie období je potrebná rola účtovníka",
      },
      server: {
        title: "Chyba servera",
        description: "Obdobie sa nepodarilo uzavrieť",
      },
      unknown: {
        title: "Neznáma chyba",
        description: "Vyskytla sa neočakávaná chyba",
      },
      conflict: {
        title: "Existujú koncepty zápisov",
        description:
          "Pred uzavretím musia byť všetky zápisy v denníku zaúčtované",
      },
      network: {
        title: "Chyba siete",
        description: "Nepodarilo sa spojiť so serverom",
      },
      notFound: {
        title: "Nenájdené",
        description: "Účtovné obdobie sa nenašlo",
      },
      unsavedChanges: {
        title: "Neuložené zmeny",
        description: "Máte neuložené zmeny",
      },
    },
    success: {
      title: "Obdobie uzavreté",
      description: "Účtovné obdobie bolo uzavreté",
    },
    widget: {
      closeNamed: "Uzavrieť {{name}}",
      draftCount: "Koncepty v denníku",
      reviewDrafts: "Skontrolovať koncepty",
      checkingPeriod: "Kontrolujú sa údaje obdobia…",
      checkingDrafts: "Kontrolujú sa koncepty v denníku…",
      previewFailed: "Údaje obdobia sa nepodarilo načítať",
      draftCheckFailed: "Koncepty v denníku sa nepodarilo overiť",
      alreadyClosedTitle: "Obdobie je už uzavreté",
      alreadyClosedMessage:
        "Toto účtovné obdobie je už uzavreté. Nie je potrebný žiadny ďalší krok.",
      notOpenTitle: "Obdobie nie je možné uzavrieť",
      notOpenMessage:
        "Uzavrieť možno iba otvorené účtovné obdobie. Zamknuté obdobie nemožno znovu uzavrieť.",
      draftsBlocking:
        "V tomto období ostáva {{count}} konceptov v denníku. Pred uzavretím ich zaúčtujte alebo odstráňte.",
      unbalancedWarning:
        "Zaúčtované strany Má dať a Dal za toto obdobie nie sú vyrovnané. Pred uzavretím skontrolujte predvahu a kontrolu účtovania.",
      closedLabel: "Uzavreté",
      failedLabel: "Zlyhalo",
      confirmTitle: "Uzavrieť účtovné obdobie?",
      confirmDescription:
        "Uzavretie obdobia je trvalé. Do uzavretého obdobia už nebude možné pridávať nové účtovné zápisy.",
      confirmButton: "Áno, uzavrieť obdobie",
      cancelButton: "Zrušiť",
    },
  },
  title: "Uzavrieť obdobie",
  description: "Uzavrieť účtovné obdobie",
  category: "Účtová osnova",
  tag: "Obdobie",
};
