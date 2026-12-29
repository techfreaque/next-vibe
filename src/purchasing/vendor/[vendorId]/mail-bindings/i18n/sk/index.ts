import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tags: {
    purchasing: "nákup",
    mailBindings: "faktúry e-mailom",
  },
  list: {
    title: "Odosielatelia faktúr",
    titleShort: "Odosielatelia",
    description:
      "Ktorí odosielatelia posielajú faktúry tohto dodávateľa a na aký účet sa účtujú.",
    success: {
      title: "Odosielatelia načítaní",
      description: "Zoznam je aktuálny.",
    },
  },
  add: {
    title: "Pridať odosielateľa",
    titleShort: "Nový odosielateľ",
    description:
      "Určte, ktoré faktúry z e-mailu patria tomuto dodávateľovi a kam sa majú účtovať.",
    success: {
      title: "Odosielateľ uložený",
      description:
        "Pri ďalšom čítaní schránky sa načítajú faktúry od tohto odosielateľa.",
    },
  },
  edit: {
    title: "Upraviť odosielateľa",
    titleShort: "Upraviť",
    description: "Zmeňte odosielateľa, účet alebo spôsob tvorby konceptov.",
    success: {
      title: "Odosielateľ aktualizovaný",
      description: "Ďalšie čítanie schránky použije nové nastavenia.",
    },
  },
  remove: {
    title: "Odstrániť odosielateľa",
    titleShort: "Odstrániť",
    description:
      "Prestať čítať faktúry od tohto odosielateľa pre tohto dodávateľa.",
    consequence:
      "Už vytvorené koncepty zostanú. Nové e-maily od tohto odosielateľa sa pre tohto dodávateľa už nečítajú.",
    success: {
      title: "Odosielateľ odstránený",
      description:
        "Nové e-maily od tohto odosielateľa sa pre tohto dodávateľa ignorujú.",
    },
  },
  fields: {
    vendorId: {
      label: "Dodávateľ",
      description: "Dodávateľ, ktorého faktúry chodia e-mailom.",
    },
    bindingId: {
      label: "Odosielateľ",
      description: "Odosielateľ, ktorého meníte.",
    },
    sender: {
      label: "Adresa odosielateľa",
      description:
        "Adresa, z ktorej chodia e-maily s faktúrami. Pri preposielaní vaša vlastná adresa na preposielanie.",
      placeholder: "faktury@dodavatel.example",
    },
    recipient: {
      label: "Prichádza na",
      description:
        "Počítajú sa len e-maily na túto adresu. Prázdne znamená ľubovoľnú adresu schránky.",
      placeholder: "faktury@vasafirma.example",
    },
    debitAccountId: {
      label: "Účtovať na účet",
      description:
        "Nákladový účet pre tieto faktúry, pri dobitiach účet predplateného zostatku.",
      placeholder: "Vyberte účet",
    },
    nativeCurrency: {
      label: "Mena faktúry",
      description:
        "Mena dodávateľa, ak ju doklad neuvádza. Prázdne znamená čítať ju z dokladu.",
      placeholder: "Z dokladu",
    },
    costDocument: {
      label: "Typ dokladu",
      description:
        "Doklady o dobití zvyšujú predplatený zostatok, výdavky dodávateľa idú do nákladov. Potrebné pre výpočet nákladov dodávateľov.",
      placeholder: "Nenastavené",
    },
    autoDraft: {
      label: "Automaticky vytvárať koncepty",
      description:
        "Plánované behy uložia úplné faktúry ako koncept. Treba adresu príjmu, pôvodného odosielateľa a začiatok predmetu.",
    },
    providerSender: {
      label: "Pôvodný odosielateľ",
      description:
        "Pri preposlaných e-mailoch: adresa dodávateľa v preposlanej správe.",
      placeholder: "potvrdenia@dodavatel.example",
    },
    providerSubjectPrefix: {
      label: "Predmet začína na",
      description:
        "Automatické koncepty vznikajú len z e-mailov, ktorých pôvodný predmet takto začína.",
      placeholder: "Vaše potvrdenie od",
    },
    allowAiReview: {
      label: "Povoliť asistovanú kontrolu",
      description:
        "Neúplné doklady môžu ísť na asistovanú kontrolu namiesto čakania na vás.",
    },
    isActive: {
      label: "Aktívny",
      description: "Neaktívni odosielatelia zostanú uložení, ale nečítajú sa.",
    },
    bindings: {
      label: "Odosielatelia",
    },
    binding: {
      label: "Odosielateľ",
    },
    vendorName: {
      label: "Dodávateľ",
    },
    companyId: {
      label: "Firma",
    },
    canWrite: {
      label: "Môže upravovať",
    },
    accounts: {
      label: "Účty na zaúčtovanie",
    },
  },
  enums: {
    costDocument: {
      prepaidFunding: "Dobitie predplatného",
      supplierExpense: "Náklad dodávateľa",
    },
  },
  widget: {
    matchingSection: "Priradenie e-mailov",
    bookingSection: "Účtovanie",
    chooseAccount: "Vyberte účet",
    panelTitle: "Faktúry e-mailom",
    panelHint:
      "E-maily od týchto odosielateľov sa čítajú zo schránky faktúr a ukladajú ako koncept pre tohto dodávateľa.",
    empty:
      "Zatiaľ žiadny odosielateľ. Pridajte adresu, z ktorej tento dodávateľ posiela faktúry.",
    add: "Pridať odosielateľa",
    edit: "Upraviť",
    remove: "Odstrániť",
    active: "Aktívny",
    inactive: "Neaktívny",
    anyRecipient: "Ľubovoľná adresa",
    automatic: "Automatický koncept",
    reviewFirst: "Najprv kontrola",
    back: "Späť",
    cancel: "Zrušiť",
    save: "Uložiť odosielateľa",
    saveChanges: "Uložiť zmeny",
    loading: "Načítavajú sa odosielatelia",
    loadFailed: "Odosielateľov sa nepodarilo načítať",
    retry: "Skúsiť znova",
    account: "Účet",
    arrivesAt: "Prichádza na",
    mode: "Koncepty",
  },
  errors: {
    validation: {
      title: "Skontrolujte odosielateľa",
      description: "Niektoré pole chýba alebo je neplatné.",
    },
    network: {
      title: "Problém s pripojením",
      description: "Server je nedostupný. Skúste to znova.",
    },
    unauthorized: {
      title: "Treba sa prihlásiť",
      description: "Prihláste sa, aby ste mohli spravovať odosielateľov.",
    },
    forbidden: {
      title: "Bez prístupu",
      description: "Musíte mať právo spravovať doklady tejto firmy.",
    },
    notFound: {
      title: "Odosielateľ sa nenašiel",
      description: "Tento odosielateľ neexistuje alebo patrí inej firme.",
    },
    server: {
      title: "Chyba servera",
      description: "Odosielateľa sa nepodarilo uložiť. Skúste to znova.",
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
      title: "Už nastavené",
      description:
        "Tento dodávateľ už má tohto odosielateľa s rovnakými nastaveniami.",
    },
    autoDraftIncomplete:
      "Automatické koncepty potrebujú adresu príjmu, pôvodného odosielateľa a začiatok predmetu.",
    accountUnusable:
      "Vyberte aktívny nákladový účet alebo pri dobitiach účet predplateného zostatku.",
    vendorNotFound: "Tento dodávateľ neexistuje alebo patrí inej firme.",
  },
};
