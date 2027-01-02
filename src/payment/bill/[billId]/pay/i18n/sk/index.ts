import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tags: { payment: "platba", bill: "prijatá faktúra", ap: "záväzky" },
  post: {
    title: "Zaznamenať úhradu",
    titleShort: "Zaznamenať úhradu",
    description:
      "Uhraďte schválenú prijatú faktúru celú alebo čiastočne. Odpíšte malý rozdiel alebo ponechajte preplatok ako preddavok.",
    billId: {
      label: "Prijatá faktúra",
      description: "Faktúra, ktorú chcete označiť ako uhradenú.",
    },
    errors: {
      requestKeyConflict: "Tento kľúč už patrí inej požiadavke.",
      missingRate:
        "Chýba kurz {{from}}/{{to}} k {{date}}. Doplňte ho v kurzoch mien alebo zadajte kurz pri platbe.",
      fxIncomplete:
        "Pri platbe v cudzej mene zadajte menu a uhradenú sumu. Kurz je nepovinný.",
      amountMismatch:
        "Suma nesedí s platbou pri tomto kurze. Platba uhrádza {{amount}} {{currency}}.",
      bankCurrency:
        "Tento bankový účet je vedený v {{bankCurrency}}, nie v {{paymentCurrency}}. Vyberte správny účet alebo menu.",
      amountPrecision:
        "Zadajte kladnú sumu s najviac štyrmi desatinnými miestami.",
      changedMeanwhile:
        "Otvorená suma tejto faktúry sa práve zmenila. Načítajte dávku znova a skontrolujte ju.",
      alreadySettled: "Táto faktúra už nemá otvorenú sumu.",
      overpayment: "Platba presahuje otvorenú sumu faktúry.",
      writeOffIncomplete: "Vyberte účet na odpis a zadajte dôvod.",
      writeOffWithAdvance:
        "Platba môže odpísať rozdiel alebo ponechať preplatok, nie oboje.",
      writeOffNothingLeft: "Nie je čo odpísať: platba pokrýva otvorenú sumu.",
      writeOffLimit:
        "Rozdiel presahuje 5 % sumy dokladu. Zaznamenajte radšej čiastočnú úhradu.",
      discountAccount:
        "Účet {{code}} pre prijaté skontá je vypnutý. Zapnite ho v účtovom rozvrhu a platbu zaznamenajte znova.",
      writeOffAccount:
        "Vyberte aktívny analytický účet tejto firmy na odpis. Bankové, pokladničné, odberateľské, dodávateľské a preddavkové účty nie sú povolené.",
      advanceAccount:
        "Táto firma nemá aktívny účet poskytnutých preddavkov. Pridajte účet typu Poskytnuté preddavky.",
      approvalPosting:
        "Pred úhradou musí byť účtovný zápis o schválení faktúry zaúčtovaný.",
      paymentAccount:
        "Vyberte aktívny bankový alebo pokladničný účet tejto firmy, alebo jej účet pre súkromné vklady podnikateľa.",
      paymentPosting:
        "Skontrolujte dátum platby, menu firmy a účty na zaúčtovanie.",
      validation: {
        title: "Neplatné údaje",
        description: "Neplatné vstupné údaje",
      },
      unauthorized: {
        title: "Vyžaduje sa prihlásenie",
        description: "Prihláste sa a uhraďte faktúry.",
      },
      forbidden: {
        title: "Prístup zamietnutý",
        description: "Vyžaduje sa rola účtovníka alebo správcu.",
      },
      conflict: {
        title: "Faktúru nemožno uhradiť",
        description: "Uhradiť sa dajú len schválené faktúry s otvorenou sumou.",
      },
      server: {
        title: "Chyba servera",
        description: "Úhradu sa nepodarilo zaevidovať.",
      },
      unknown: {
        title: "Neznáma chyba",
        description: "Nastala neočakávaná chyba",
      },
      network: {
        title: "Chyba siete",
        description: "Skontrolujte pripojenie.",
      },
      notFound: {
        title: "Faktúra sa nenašla",
        description: "Faktúra neexistuje.",
      },
      unsavedChanges: {
        title: "Neuložené zmeny",
        description: "Máte neuložené zmeny",
      },
    },
    success: {
      title: "Faktúra je uhradená",
      description: "Na tejto faktúre už nie je čo doplatiť.",
    },
    response: {
      amountPaid: "Doteraz uhradené",
      openAmount: "Zostáva uhradiť",
      discount: "Skonto využité",
      discountMissed: "Skonto nevyužité",
      discountUntil: "Skonto do",
      writtenOff: "Odpísané",
      advance: "Preddavok dodávateľovi",
      status: "Stav",
      paidAt: "Dátum úhrady",
    },
    widget: {
      openBill: "Otvoriť túto faktúru",
      pickAccount: "Vyberte účet",
      special: "Iná suma alebo iná mena?",
      reviewPayment: "Zaznamenať úhradu",
      bookingSummary:
        "K dokladu {{bill}} sa zaúčtuje platba vo výške {{amount}}.",
      fxSection: "Iná mena",
      fxHint: "Len ak ste platili v inej mene ako faktúra.",
      convertedAmount: "Uhrádza {{amount}} faktúry",
      rateHint: "1 {{from}} = {{rate}} {{to}}",
      rateMissing: "Na tento deň nie je uložený kurz. Zadajte kurz.",
      discountTaken: "Odpočítané skonto {{amount}}.",
      discountOffer: "Uhradiť {{amount}} do {{date}}",
      partialRecorded: "Čiastočná úhrada zaznamenaná. Zostáva {{amount}}.",
      openAmount: "{{amount}} otvorené",
      difference: "Rozdiel",
      back: "Späť",
      details: "Údaje o úhrade",
      loadingBill: "Načítava sa faktúra…",
      retry: "Skúsiť znova",
      submit: "Zaznamenať úhradu",
      paid: "Zaevidovaná platba {{amount}}: {{supplier}}.",
      paymentRecorded: "Úhrada bola zaevidovaná",
    },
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
  accountNodeId: {
    label: "Zaplatené z",
    description:
      "Bankový alebo pokladničný účet firmy, alebo súkromné peniaze podnikateľa, ak platil sám. Ak pole necháte prázdne, použije sa predvolený účet na úhrady.",
  },
  paidAt: {
    label: "Dátum platby",
    description: "Dátum vykonania úhrady",
    placeholder: "2024-01-31",
  },
  amount: {
    label: "Uhradená suma",
    description: "Nechajte prázdne pre úhradu celej otvorenej sumy.",
    placeholder: "0,00",
  },
  writeOffAccountId: {
    label: "Účet na odpis rozdielu",
    description:
      "Účet, na ktorý ide rozdiel, napríklad bankové poplatky alebo poskytnuté skonto. Nechajte prázdne, ak má zvyšok ostať otvorený.",
  },
  reference: {
    label: "Správa k prevodu",
    description:
      "Text z prevodu. Zostane v účtovnom zápise, aby ste platbu ľahko našli.",
    placeholder: "Nepovinné",
  },
  writeOffReason: {
    label: "Dôvod odpisu",
    description:
      "Zobrazí sa v účtovnom zápise, napríklad bankový poplatok alebo 2 % skonto.",
    placeholder: "Bankový poplatok",
  },
  overpaymentAsAdvance: {
    label: "Preplatok ponechať ako preddavok dodávateľovi",
    description:
      "Suma nad otvoreným zostatkom sa zaúčtuje ako poskytnutý preddavok, ktorý sa započíta s ďalšou faktúrou tohto dodávateľa.",
  },
  paymentCurrency: {
    label: "Mena platby",
    description:
      "Mena, v ktorej ste platili, ak sa líši od meny faktúry. Nechajte prázdne pre menu faktúry.",
    placeholder: "EUR",
  },
  paymentAmount: {
    label: "Suma v mene platby",
    description: "Suma odpísaná z vášho účtu v mene platby.",
    placeholder: "0.00",
  },
  exchangeRate: {
    label: "Výmenný kurz",
    description:
      "Hodnota 1 jednotky meny platby v mene faktúry. Nechajte prázdne pre uložený kurz ku dňu platby.",
    placeholder: "1,10",
  },
  requestKey: {
    label: "Kľúč požiadavky",
    description:
      "Rovnakým kľúčom požiadavku zopakujete bez dvojitého zaúčtovania. Na ďalšiu použite nový kľúč.",
  },
};
