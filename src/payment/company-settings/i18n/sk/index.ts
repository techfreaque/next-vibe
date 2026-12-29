import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tags: {
    payment: "platby",
    settings: "nastavenia",
  },
  settings: {
    stripeAccountLabelHint: "Poznámka pre Vás. Zákazníci ju nevidia.",
    invalidBic: "BIC {{value}} nie je správny. Má 8 alebo 11 znakov.",
    invalidIban:
      "IBAN {{value}} nie je správny. Porovnajte ho s výpisom z účtu.",
    noBankHint:
      "Zákazníci nevidia, kam majú peniaze poslať. Doplňte majiteľa účtu a IBAN.",
    noBankTitle: "Na Vašich faktúrach nie je bankový účet",
    title: "Platobné nastavenia",
    titleShort: "Nastavenia",
    description: "Kam zákazníci posielajú peniaze a či môžu platiť online.",
    saveTitle: "Zmeniť platobné nastavenia",
    saveSuccess: "Uložené",
    loadSuccess: "Platobné nastavenia načítané",
    bankSection: "Bankový prevod",
    bankAccountHolder: "Majiteľ účtu",
    bankIban: "IBAN",
    bankBic: "BIC / SWIFT",
    stripeSection: "Platba online",
    stripeEnabled: "Dať na každú faktúru odkaz na platbu",
    stripeAccountLabel: "Názov platobného účtu",
    stripeClearingAccountId: "Účtovný účet pre online platby",
    autoBookStripePayments: "Online platby účtovať samostatne",
    onlinePaymentProvider: "Poskytovateľ platieb",
    onlinePaymentsPaused:
      "Nie je pripojený poskytovateľ platieb, preto faktúry nemajú odkaz. Zákazníci platia prevodom.",
    recurringSection: "Opakované faktúry",
    recurringInvoicesEnabled: "Opakované faktúry vytvárať v termíne samostatne",
    saveAction: "Uložiť",
    editAction: "Zmeniť",
    notConfigured: "Neuvedené",
    enabledLabel: "Áno",
    disabledLabel: "Nie",
    back: "Späť",
    openRecurring: "Zobraziť všetky",
    pickCompany: "Vyberte firmu a zobrazia sa jej nastavenia",
    retry: "Skúsiť znova",
    noBankAction: "Pridať bankový účet",
  },
  fields: {
    companyId: "Firma",
  },
  errors: {
    validation: {
      title: "Skontrolujte zadanie",
      description: "Skontrolujte dátumy, sumy a povinné polia.",
    },
    network: {
      title: "Chyba siete",
      description: "Skontrolujte pripojenie a skúste znova.",
    },
    unauthorized: {
      title: "Vyžaduje sa prihlásenie",
      description: "Prihláste sa pre správu opakovaných faktúr.",
    },
    forbidden: {
      title: "Prístup zamietnutý",
      description: "Vaša rola vo firme nepovoľuje túto akciu.",
    },
    notFound: {
      title: "Záznam sa nenašiel",
      description: "Firma, faktúra alebo plán neexistuje.",
    },
    server: {
      title: "Operácia zlyhala",
      description: "Skúste znova.",
    },
    unknown: {
      title: "Neočakávaná chyba",
      description: "Skúste znova.",
    },
    unsavedChanges: {
      title: "Neuložené zmeny",
      description: "Vaše zmeny sú stále vo formulári.",
    },
    conflict: {
      title: "Akcia zablokovaná",
      description: "Skontrolujte stav faktúry alebo nastavení firmy.",
    },
  },
};
