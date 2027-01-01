import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  UBL_XML: "Súbor e-faktúry",
  EMAIL_ATTACHMENT: "E-mailová príloha",
  PDF_UPLOAD: "Nahratie PDF",
  PHOTO_UPLOAD: "Nahratie fotografie",
  MANUAL_INTAKE: "Zadané ručne",

  PENDING_REVIEW: "Na kontrolu",
  NEEDS_CLARIFICATION: "Otvorená otázka",
  APPROVED_TO_DRAFT: "Faktúra vytvorená",
  REJECTED: "Zamietnuté",

  INVOICE: "Faktúra",
  CREDIT_NOTE: "Dobropis",
  RECEIPT: "Pokladničný doklad",

  approve_to_draft: "Vytvoriť koncept faktúry",
  reject: "Zamietnuť",
  save_corrections: "Uložiť zmeny",

  tags: {
    finance: "Financie",
    suppliers: "Dodávatelia",
    review: "Kontrola dokladov",
    ubl: "UBL e-faktúra",
  },

  provenance: {
    ubl_xml: "Z e-faktúry",
    vendor_directory_match: "Z vašich kontaktov",
    manual_correction: "Opravené ručne",
    extracted_unverified: "Prečítané automaticky",
    missing: "Chýba",
  },

  reasons: {
    missing_supplier_name: "Chýba názov dodávateľa",
    missing_document_number: "Chýba číslo dokladu",
    missing_issue_date: "Chýba dátum vystavenia",
    missing_total_amount: "Chýba celková suma",
    missing_currency: "Chýba mena",
    missing_lines: "Chýbajú položky dokladu",
    line_sum_mismatch: "Položky nedávajú sumu bez DPH",
    tax_total_mismatch: "Základ plus DPH nedáva celkovú sumu",
    payable_total_mismatch: "Suma na úhradu nie je celková suma",
    tax_subtotal_mismatch: "Sumy DPH nesedia",
    line_price_mismatch: "Množstvo × cena nesedí s položkou",
    buyer_vat_mismatch: "IČ DPH na doklade nie je vaše",
    unresolved_supplier: "Dodávateľ ešte nie je vo vašich kontaktoch",
    possible_duplicate: "Túto faktúru už možno máte",
    low_extraction_confidence: "Niektoré polia sa čítali ťažko",
    invalid_date: "Neplatný dátum dokladu",
    invalid_amount: "Neplatná peňažná suma",
  },

  fields: {
    companyId: "Spoločnosť",
    status: "Stav",
    sourceChannel: "Prijaté cez",
    documentType: "Typ dokladu",
    sourceFilename: "Názov súboru",
    sourceMimeType: "MIME typ",
    ublXml: "Obsah súboru XML",
    ublXmlPlaceholder: "Sem vložte XML",
    supplierName: "Názov dodávateľa",
    supplierVatNumber: "IČ DPH dodávateľa",
    supplierRegistrationNumber: "IČO dodávateľa",
    supplierIban: "IBAN dodávateľa",
    matchedVendorId: "Priradený dodávateľ",
    documentNumber: "Číslo dokladu",
    issueDate: "Dátum vystavenia",
    dueDate: "Dátum splatnosti",
    currency: "Mena",
    subtotal: "Suma bez DPH",
    taxAmount: "DPH",
    totalAmount: "Spolu",
    extractedLines: "Položky",
    rawConfidenceHints: "Istota pri každom poli",
    forceDuplicate: "Pridať, aj keď tu už je",
    reviewId: "Doklad",
    action: "Rozhodnutie",
    expectedRevision: "Verzia",
    correctionReason: "Dôvod zmeny",
    resolutionNote: "Poznámka",
    search: "Hľadať",
    limit: "Limit",
    problems: "Čo skontrolovať",
    datePlaceholder: "2026-12-31",
    lineDescription: "Položka",
    quantity: "Množstvo",
    unitPrice: "Jednotková cena",
  },

  list: {
    page: "Strana",
    title: "Doklady od dodávateľov na kontrolu",
    titleShort: "Na kontrolu",
    anyStatus: "Akýkoľvek stav",
    anyChannel: "Akýkoľvek zdroj",
    searchPlaceholder: "Dodávateľ, číslo, súbor alebo suma",
    description:
      "Faktúry a bločky od dodávateľov, ktoré treba rýchlo skontrolovať, kým z nich bude prijatá faktúra.",
    emptyTitle: "Nič na kontrolu",
    emptyDescription:
      "Sem prichádzajú nové doklady od dodávateľov. Skontrolujte ich a jedným klikom z nich spravte faktúru.",
    success: {
      title: "Schránka načítaná",
      description: "Položky kontroly dodávateľských dokladov boli načítané.",
    },
  },

  intake: {
    fromMail: "Z prílohy e-mailu",
    title: "Pridať e-faktúru",
    titleShort: "Pridať e-faktúru",
    description:
      "Vyberte e-faktúru od dodávateľa. Skontrolujete ju skôr, než sa z nej stane prijatá faktúra.",
    chooseFile: "Vybrať e-faktúru",
    replaceFile: "Vybrať iný súbor",
    fileHint:
      "XML (XRechnung, Peppol) alebo PDF ZUGFeRD. Súbor môžete aj pretiahnuť sem.",
    more: "Nemáte súbor? Napíšte údaje",
    submit: "Načítať doklad",
    submitting: "Doklad sa načítava...",
    back: "Späť na zoznam",
    openReview: "Skontrolovať teraz",
    reusedNotice: "Tento súbor ste už pridali. Tu je.",
    success: {
      title: "Doklad pridaný",
      description: "Skontrolujte ho teraz alebo neskôr v časti „Na kontrolu“.",
    },
  },

  resolve: {
    documentTitle: "Doklad od dodávateľa",
    documentTitleShort: "Doklad",
    documentDescription:
      "Faktúra alebo blok od dodávateľa tak, ako sme ho prečítali.",
    title: "Skontrolovať doklad",
    titleShort: "Skontrolovať",
    description: "Opravte, čo nesedí, a vytvorte koncept faktúry.",
    back: "Späť na zoznam",
    problems: "Skontrolujte",
    duplicate: "Túto faktúru už možno máte.",
    openDuplicate: "Otvoriť druhú faktúru",
    creditNoteTitle: "Toto je dobropis, nie faktúra na úhradu.",
    creditNoteHint:
      "Zaevidujte ho ako dobropis a potom ho tu zamietnite s krátkou poznámkou.",
    recordCreditNote: "Zaevidovať dobropis",
    linesSection: "Položky",
    noLines:
      "Nenačítali sa žiadne položky. Faktúra dostane jednu položku s celou sumou.",
    more: "Viac o dodávateľovi",
    noteHint: "Potrebná pri zamietnutí.",
    approveButton: "Vytvoriť koncept faktúry",
    saveCorrectionsButton: "Uložiť zmeny",
    rejectButton: "Zamietnuť",
    openCreatedBill: "Otvoriť faktúru",
    draftCreatedBanner:
      "Koncept faktúry je pripravený. Zaúčtuje sa až po vašom schválení.",
    rejectedBanner: "Zamietnuté. Faktúra nevznikla.",
    correctionsSavedBanner: "Zmeny uložené.",
    fieldConfidenceSection: "Ako sa doklad prečítal",
    confidenceLabel: "Istota {{percent}} %",
    originalPayloadSection: "Pôvodný súbor",
    correctionsSection: "Zmeny",
    success: {
      title: "Hotovo",
      description: "Doklad je aktuálny.",
    },
  },

  errors: {
    validation: {
      title: "Overenie zlyhalo",
      description: "Skontrolujte zadané údaje dokladu a skúste to znova.",
    },
    network: {
      title: "Chyba siete",
      description: "Nepodarilo sa spojiť so serverom.",
    },
    unauthorized: {
      title: "Vyžaduje sa prihlásenie",
      description: "Pre pokračovanie sa prosím prihláste.",
    },
    forbidden: {
      title: "Prístup zamietnutý",
      description: "Doklady tejto firmy nemôžete vidieť.",
    },
    notFound: {
      title: "Nenájdené",
      description: "Tento doklad už neexistuje.",
    },
    server: {
      title: "Chyba servera",
      description: "Doklad sa nepodarilo spracovať. Skúste to znova.",
    },
    unknown: {
      title: "Neočakávaná chyba",
      description: "Niečo sa pokazilo.",
    },
    unsavedChanges: {
      title: "Neuložené zmeny",
      description: "Máte neuložené zmeny kontroly.",
    },
    conflict: {
      title: "Konflikt",
      description: "Doklad medzitým niekto zmenil. Otvorte ho znova.",
    },
    invalidXml:
      "Toto nie je čitateľná e-faktúra. Požiadajte dodávateľa, aby ju poslal znova. ({{detail}})",
    unreadableFile:
      "Tento súbor sa nedá prečítať. Vyberte XML alebo PDF do 2 MB.",
    noInvoiceData:
      "Tento súbor neobsahuje údaje e-faktúry, iba obrázok alebo text. Požiadajte dodávateľa o XRechnung alebo ZUGFeRD, alebo ho pridajte medzi prijaté faktúry.",
    missingPayload: "Vyberte súbor alebo napíšte údaje.",
    missingResolutionNote: "Napíšte krátko, prečo zamietate.",
    missingApprovalFields:
      "Na faktúru treba dodávateľa, dátum vystavenia, menu a sumu vyššiu ako nula.",
    invalidCurrency: "Menu {{currency}} nepodporujeme.",
    revisionMismatch: "Doklad medzitým niekto zmenil. Otvorte ho znova.",
    alreadyResolved: "Tento doklad je už vybavený.",
  },
};
