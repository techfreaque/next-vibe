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

  approve_to_draft: "Schváliť do konceptu faktúry",
  reject: "Zamietnuť doklad",
  save_corrections: "Uložiť opravy",

  tags: {
    finance: "Financie",
    suppliers: "Dodávatelia",
    review: "Kontrola dokladov",
    ubl: "UBL e-faktúra",
  },

  provenance: {
    ubl_xml: "UBL XML",
    vendor_directory_match: "Adresár dodávateľov",
    manual_correction: "Manuálna oprava",
    extracted_unverified: "Neoverená extrakcia",
    missing: "Chýba",
  },

  reasons: {
    missing_supplier_name: "Chýba názov dodávateľa",
    missing_document_number: "Chýba číslo dokladu",
    missing_issue_date: "Chýba dátum vystavenia",
    missing_total_amount: "Chýba celková suma",
    missing_currency: "Chýba mena",
    missing_lines: "Chýbajú položky dokladu",
    line_sum_mismatch: "Súčet položiek nesedí so základom dane",
    tax_total_mismatch: "Základ + DPH nesedí s celkovou sumou",
    payable_total_mismatch: "Nesúlad sumy na úhradu",
    tax_subtotal_mismatch: "Nesúlad medzisúčtov DPH",
    line_price_mismatch: "Nesúlad množstvo × jednotková cena",
    buyer_vat_mismatch: "IČ DPH odberateľa nezodpovedá spoločnosti",
    unresolved_supplier: "Dodávateľ nebol nájdený v adresári",
    possible_duplicate: "Zistená možná duplicita faktúry",
    low_extraction_confidence: "Nízka spoľahlivosť extrakcie",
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
    ublXml: "Obsah UBL 2.1 XML",
    ublXmlPlaceholder:
      "Vložte UBL 2.1 Invoice alebo CreditNote XML alebo nahrajte .xml súbor...",
    supplierName: "Názov dodávateľa",
    supplierVatNumber: "IČ DPH dodávateľa",
    supplierRegistrationNumber: "IČO dodávateľa",
    supplierIban: "IBAN dodávateľa",
    matchedVendorId: "Priradený dodávateľ",
    documentNumber: "Číslo dokladu",
    issueDate: "Dátum vystavenia",
    dueDate: "Dátum splatnosti",
    currency: "Mena",
    subtotal: "Základ (bez DPH)",
    taxAmount: "Suma DPH",
    totalAmount: "Celková suma (s DPH)",
    extractedLines: "Položky (JSON)",
    rawConfidenceHints: "Údaje spoľahlivosti (JSON)",
    forceDuplicate: "Povoliť duplicitný záznam",
    reviewId: "Položka kontroly",
    action: "Akcia kontroly",
    expectedRevision: "Očakávaná revízia",
    correctionReason: "Dôvod opravy",
    resolutionNote: "Poznámka k rozhodnutiu",
    search: "Hľadať",
    limit: "Limit",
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
    intakeAction: "Pridať doklad",
    reviewAction: "Skontrolovať",
    openBill: "Otvoriť koncept faktúry",
    refresh: "Použiť filtre",
    selectCompany: "Vyberte firmu, aby ste videli jej doklady na kontrolu.",
    emptyTitle: "Nič na kontrolu",
    emptyDescription:
      "Sem prichádzajú nové doklady od dodávateľov. Skontrolujte ich a jedným klikom z nich spravte faktúru.",
    loading: "Načítava sa schránka kontroly...",
    confidenceLabel: "Spoľahlivosť: {{percent}}%",
    duplicateAlert: "Možná duplicita {{count}} existujúcich faktúr",
    revisionLabel: "Rev {{revision}}",
    sha256Label: "SHA-256: {{digest}}",
    stats: {
      pending: "Na kontrolu",
      clarification: "Otvorená otázka",
      approved: "Faktúra vytvorená",
      rejected: "Zamietnuté",
    },
    success: {
      title: "Schránka načítaná",
      description: "Položky kontroly dodávateľských dokladov boli načítané.",
    },
  },

  intake: {
    title: "Pridať doklad od dodávateľa",
    titleShort: "Pridať doklad",
    description:
      "Nahrajte prichádzajúcu UBL 2.1 XML e-faktúru alebo neistý extrahovaný doklad do schránky účtovníka.",
    uploadXml: "Nahrať UBL .xml súbor",
    uploadReady: "Načítané {{filename}} ({{bytes}} bajtov)",
    submit: "Zaradiť na kontrolu",
    submitting: "Analyzuje sa doklad...",
    back: "Späť do schránky",
    openReview: "Otvoriť položku kontroly",
    reusedNotice:
      "Identický doklad (rovnaký SHA-256) je už zaradený — vracia sa existujúci záznam.",
    success: {
      title: "Doklad zaradený na kontrolu",
      description:
        "Doklad bol spracovaný, ohodnotený a pridaný do schránky kontroly.",
    },
  },

  resolve: {
    title: "Skontrolovať a rozhodnúť o doklade",
    titleShort: "Rozhodnúť",
    description:
      "Skontrolujte spoľahlivosť polí, pôvod, upozornenia a pôvodné XML pred uložením opráv, zamietnutím alebo schválením do konceptu.",
    back: "Späť do schránky",
    fieldConfidenceSection: "Spoľahlivosť a pôvod polí",
    uncertaintySection: "Upozornenia na neistotu",
    duplicateSection: "Kandidáti na duplicitu",
    originalPayloadSection: "Pôvodný doklad",
    linesSection: "Extrahované položky",
    correctionsSection: "Auditná stopa opráv",
    editFieldsSection: "Overiť alebo opraviť polia",
    approveButton: "Schváliť do konceptu faktúry",
    saveCorrectionsButton: "Uložiť opravy",
    rejectButton: "Zamietnuť doklad",
    openCreatedBill: "Otvoriť koncept faktúry",
    noLines: "Neboli extrahované žiadne položky.",
    noCorrections: "Zatiaľ neboli zaznamenané žiadne opravy.",
    alreadyResolved: "Táto položka je už vyriešená ({{status}}).",
    draftCreatedBanner:
      "Koncept dodávateľskej faktúry bol vytvorený (nikdy sa nezaúčtuje automaticky).",
    rejectedBanner:
      "Doklad zamietnutý. Nebola vytvorená žiadna faktúra ani účtovný zápis.",
    correctionsSavedBanner: "Opravy uložené (revízia {{revision}}).",
    success: {
      title: "Kontrola aktualizovaná",
      description: "Rozhodnutie bolo zaznamenané.",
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
      description:
        "Nemáte oprávnenie na prístup do schránky kontroly tejto spoločnosti.",
    },
    notFound: {
      title: "Nenájdené",
      description: "Požadovaná položka kontroly nebola nájdená.",
    },
    server: {
      title: "Chyba servera",
      description: "Pri spracovaní kontroly dokladu nastala neočakávaná chyba.",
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
      description: "Položka bola upravená súbežne alebo je už uzavretá.",
    },
    invalidXml: "Neplatné alebo nebezpečné UBL XML: {{detail}}",
    missingPayload: "Zadajte UBL XML alebo štruktúrované polia dokladu.",
    missingResolutionNote:
      "Pri zamietnutí dokladu je povinná poznámka s dôvodom.",
    missingApprovalFields:
      "Na schválenie do konceptu faktúry sú povinné názov dodávateľa, dátum vystavenia, mena a aspoň jedna platná položka alebo kladná suma.",
    invalidCurrency: "Nepodporovaný kód meny: {{currency}}",
    revisionMismatch:
      "Položka bola zmenená (očakávaná revízia {{expected}}, aktuálna {{current}}). Obnovte a skúste znova.",
    alreadyResolved:
      "Táto položka kontroly je už uzavretá a nedá sa ďalej meniť.",
  },
};
