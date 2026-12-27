import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  title: "Nahrať faktúru dodávateľa",
  titleShort: "Nahrať faktúru v PDF",
  description:
    "Nahrajte PDF faktúru dodávateľa. Prečíta sa, uloží ako koncept a spáruje s bankovou platbou, ktorou bola uhradená.",
  tags: {
    finance: "financie",
    suppliers: "dodávatelia",
  },
  success: {
    title: "Faktúra prečítaná",
    description: "Skontrolujte polia a zodpovedajúcu platbu.",
  },
  fields: {
    companyId: {
      label: "Firma",
      description: "Firma, ktorá faktúru dostala.",
    },
    vendorId: {
      label: "Dodávateľ",
      description: "Dodávateľ, ktorý faktúru vystavil.",
    },
    file: {
      label: "Faktúra v PDF",
      description: "Faktúra dodávateľa v PDF, najviac 2 MB.",
    },
    filename: {
      label: "Názov súboru",
      description: "Pod týmto názvom sa uloží originál.",
    },
    debitAccountId: {
      label: "Účtovať na účet",
      description:
        "Nákladový účet tejto faktúry, pri dobitiach účet predplateného zostatku. Prázdne použije účet z odosielateľa pošty dodávateľa.",
    },
    dryRun: {
      label: "Len prečítať, neukladať",
      description:
        "Ukáže prečítané údaje a zodpovedajúcu platbu bez uloženia faktúry.",
    },
    reference: {
      label: "Číslo faktúry",
      description: "Opravte ho, ak sa prečítalo zle.",
    },
    date: {
      label: "Dátum faktúry",
      description: "Dátum vytlačený na faktúre.",
    },
    currency: {
      label: "Mena",
      description: "Mena faktúry.",
    },
    grossAmount: {
      label: "Suma s DPH",
      description:
        "Fakturovaná suma vrátane dane, s bodkou ako desatinným oddeľovačom, napr. 123.00.",
    },
    taxAmount: {
      label: "Daň",
      description: "Daň uvedená na faktúre. 0, ak tam nie je.",
    },
    bankDraftBillId: {
      label: "Platba už zaúčtovaná",
      description:
        "Faktúra vytvorená z bankovej platby, ktorá ešte čaká na tento doklad.",
    },
  },
  response: {
    extracted: "Prečítané z PDF",
    outcome: "Výsledok",
    issue: "Problém s čítaním",
    missing: "Ešte chýba",
    billId: "Faktúra",
    archivedOriginalId: "Uložený originál",
    bankMatches: "Zodpovedajúce bankové platby",
  },
  enums: {
    outcome: {
      preview: "Náhľad",
      created: "Koncept faktúry uložený",
      linked: "Prepojené s platbou",
      existing: "Už zaevidované",
      needsFields: "Chýbajú údaje",
    },
    issue: {
      missingFields: "Nie všetko sa dalo prečítať. Doplňte zvyšok.",
      conflictingDocuments:
        "PDF obsahuje protichodné sumy alebo viac dokladov.",
      unreadable: "Súbor nie je čitateľné PDF.",
      incomplete: "PDF má viac ako päť strán. Skontrolujte sumy.",
    },
    missing: {
      reference: "Číslo faktúry",
      date: "Dátum faktúry",
      currency: "Mena",
      grossAmount: "Suma s DPH",
      taxAmount: "Daň",
      debitAccountId: "Účet",
    },
    matchKind: {
      exact: "Rovnaká suma",
      fx: "Rovnaká suma po prepočte meny",
      bankDraft: "Zaúčtované z banky, čaká na túto faktúru",
    },
  },
  widget: {
    submitPreview: "Prečítať faktúru",
    submitSave: "Uložiť koncept",
    noMatches:
      "Zatiaľ sa k sume a dátumu nehodí žiadna otvorená platba tomuto dodávateľovi.",
    openBill: "Otvoriť faktúru",
    openBankLine: "Spárovať platbu",
    daysAfter: "{{days}} dní po faktúre",
    daysBefore: "{{days}} dní pred faktúrou",
    sameDay: "V deň faktúry",
    back: "Späť",
    missingHint: "Doplňte chýbajúce polia a prečítajte znova.",
    readTitle: "Čo je na faktúre",
    paymentTitle: "Banková platba",
  },
  errors: {
    validation: {
      title: "Skontrolujte faktúru",
      description: "Niektoré pole chýba alebo je neplatné.",
    },
    network: {
      title: "Problém s pripojením",
      description: "Server je nedostupný. Skúste to znova.",
    },
    unauthorized: {
      title: "Treba sa prihlásiť",
      description: "Prihláste sa, aby ste mohli nahrávať faktúry dodávateľov.",
    },
    forbidden: {
      title: "Bez prístupu",
      description: "Musíte mať právo spravovať doklady tejto firmy.",
    },
    notFound: {
      title: "Nenašlo sa",
      description: "Dodávateľ, účet alebo faktúra v tejto firme neexistuje.",
    },
    server: {
      title: "Chyba servera",
      description: "Faktúru sa nepodarilo spracovať. Skúste to znova.",
    },
    unknown: {
      title: "Neočakávaná chyba",
      description: "Niečo sa pokazilo. Skúste to znova.",
    },
    unsavedChanges: {
      title: "Neuložené zmeny",
      description: "Najprv zmeny uložte alebo zahoďte.",
    },
    conflict: {
      title: "Koliduje s faktúrou",
      description:
        "Faktúra s týmto číslom už existuje s inými sumami, alebo na ňu čaká banková platba. Vyberte túto platbu.",
    },
    notPdf: "Nahrajte faktúru ako PDF.",
    tooLarge: "PDF má viac ako 2 MB.",
    vendorNotFound: "Tento dodávateľ neexistuje alebo patrí inej firme.",
    accountUnusable:
      "Vyberte aktívny nákladový účet alebo pri dobitiach účet predplateného zostatku.",
  },
  billDescription: "Faktúra dodávateľa nahraná ako PDF",
};
