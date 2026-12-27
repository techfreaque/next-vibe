import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  checklist: {
    title: "Kontrolný zoznam uzávierky",
    bank: "Nespárované bankové pohyby",
    bills: "Dodávateľské faktúry na kontrolu",
    drafts: "Rozpracované účtovné zápisy",
    vat: "Nesprávne sadzby DPH",
    vatUnavailable: "Chýbajú podklady na kontrolu sadzieb",
    vatScope:
      "Účtovníctvo · Sadzby na zaúčtovaných odberateľských faktúrach s evidovaným dátumom dodania.",
    accountant: "Zodpovedá · Účtovníctvo",
    openRecord: "Otvoriť {{reference}}",
    more: "Zostáva {{count}} položiek. Vybavte zobrazené položky a zoznam obnovte.",
    backToChecklist: "Späť na kontrolný zoznam uzávierky",
    refresh: "Obnoviť kontroly",
    accruals: "Skontrolovať časové rozlíšenie",
    accrualEvidence: "Doklad o kontrole časového rozlíšenia",
    accrualHelp:
      "Uveďte odkaz na pracovný podklad alebo účtovný zápis. Ak časové rozlíšenie nie je potrebné, zaznamenajte dôvod.",
    statutory: "Zákonné schválenia",
    statutoryHelp:
      "Účtovník kontroluje a schvaľuje výkazy samostatne. Uzamknutie zaznamená kontrolu účtovného obdobia.",
    receipt: "Záznam o uzamknutí obdobia",
    actor: "Uzamkol",
    time: "Uzamknuté (UTC)",
    lockButton: "Uzamknúť obdobie",
    lockHelp:
      "Uzamknutie znemožní pridávanie a úpravu účtovných zápisov s dátumom v tomto období. Bežné uzamknutie môže zrušiť správca alebo vlastník firmy.",
    adminOnly:
      "Kontrolu musí potvrdiť a obdobie uzamknúť správca alebo vlastník firmy.",
    reviewAccess:
      "Zoznam môže skontrolovať účtovník, správca alebo vlastník firmy.",
    conflict: "Obdobie sa nedá uzamknúť",
    blocked: "Pred uzamknutím vybavte otvorené položky a obnovte zoznam.",
    stale: "Obdobie sa zmenilo. Obnovte zoznam a vykonajte kontrolu znova.",
  },
  post: {
    title: "Uzavrieť obdobie",
    titleShort: "Uzavrieť obdobie",
    description: "Skontrolujte zoznam uzávierky a uzamknite účtovné obdobie.",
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
        description: "Obdobie môže uzamknúť správca alebo vlastník firmy.",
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
        "Po uzavretí nemožno pridávať nové účtovné zápisy, kým obdobie znovu neotvorí oprávnený správca.",
      confirmButton: "Áno, uzavrieť obdobie",
      cancelButton: "Zrušiť",
    },
  },
  title: "Uzavrieť obdobie",
  description: "Uzavrieť účtovné obdobie",
  category: "Účtová osnova",
  tag: "Obdobie",
};
