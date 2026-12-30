import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tags: {
    sales: "Predaj",
    commission: "Provízie",
  },
  enums: {
    basis: {
      invoiced: "Pri fakturácii",
      paid: "Pri úhrade",
    },
    source: {
      opportunity: "Zodpovedná osoba príležitosti v CRM",
      salesOrder: "Autor objednávky",
      none: "Bez obchodníka",
    },
    action: {
      save: "Uložiť plán",
      remove: "Odstrániť plán",
    },
  },
  report: {
    title: "Provízie z predaja",
    titleShort: "Provízie",
    description:
      "Koľko zarobil každý obchodník za obdobie: čistý predaj z faktúr mínus dobropisy za vrátený tovar, krát jeho provízna sadzba.",
    submit: "Vypočítať provízie",
    success: "Provízie vypočítané",
    howItWorks:
      "Obchodník je zodpovedná osoba príležitosti v CRM, inak ten, kto vytvoril objednávku. Dobropisy znižujú províziu pôvodného obchodníka v mesiaci, keď boli vystavené. Sumy sú bez DPH.",
    ownOnly: "Vidíte len svoju vlastnú províziu.",
    unattributedNote:
      "{{count}} faktúr nemá obchodníka. Vytvorte ich z príležitosti v CRM alebo z objednávky, aby sa mu priradili.",
    withoutPlanNote:
      "{{count}} obchodníkov nemá provízny plán ani predvolenú sadzbu firmy. Ich provízia je 0.",
    noSales: "V tomto období nie sú žiadne faktúry ani dobropisy.",
    unattributed: "Bez obchodníka",
    noPlan: "Bez plánu",
    creditNote: "dobropis",
  },
  plan: {
    title: "Provízny plán",
    titleShort: "Plán",
    description:
      "Nastavte províznu sadzbu pre obchodníka alebo predvolenú sadzbu firmy pre všetkých bez vlastného plánu.",
    submit: "Uložiť",
    success: "Provízne plány aktualizované",
    companyDefault: "Predvolené pre firmu",
    noPlans: "Zatiaľ žiadne provízne plány.",
    everyone: "Všetci bez vlastnej sadzby",
  },
  fields: {
    currency: "Mena",
    invoiceCount: "Počet faktúr",
    creditNoteCount: "Počet dobropisov",
    plan: "Provízny plán",
    companyId: "Firma",
    from: "Od",
    fromHelp: "Prázdne: prvý deň tohto mesiaca.",
    to: "Do",
    reportCompanyName: "Firma",
    ownOnly: "Len vlastná provízia",
    salespeople: "Provízie podľa obchodníkov",
    totals: "Spolu",
    unattributedCount: "Faktúry bez obchodníka",
    withoutPlanCount: "Obchodníci bez plánu",
    documents: "Faktúry a dobropisy",
    salesperson: "Obchodník",
    salespersonUserId: "Obchodník (ID používateľa)",
    salespersonHelp:
      "Člen tejto firmy. Prázdne: predvolená sadzba firmy pre všetkých bez vlastného plánu.",
    action: "Akcia",
    ratePercent: "Sadzba",
    ratePercentHelp: "Percento z čistého predaja (bez DPH), 0 až 100.",
    basis: "Vzniká",
    basisHelp:
      "Pri fakturácii: počíta sa v mesiaci dátumu faktúry. Pri úhrade: počíta sa v mesiaci, keď je faktúra úplne uhradená.",
    plans: "Provízne plány",
    updatedAt: "Posledná zmena",
    invoicedNet: "Fakturované (bez DPH)",
    creditedNet: "Dobropisy (bez DPH)",
    commissionBase: "Základ provízie",
    commission: "Provízia",
    invoiceNumber: "Číslo",
    invoiceDate: "Dátum",
    paidDate: "Uhradené",
    source: "Priradené podľa",
    net: "Bez DPH",
  },
  errors: {
    validation: {
      title: "Skontrolujte údaje",
      description: "Niektoré hodnoty chýbajú alebo sú neplatné.",
    },
    network: {
      title: "Problém s pripojením",
      description: "Požiadavka sa nedostala na server. Skúste to znova.",
    },
    unauthorized: {
      title: "Vyžaduje sa prihlásenie",
      description: "Prihláste sa, aby ste videli provízie.",
    },
    forbidden: {
      title: "Bez prístupu",
      description: "Vaša rola v tejto firme to nepovoľuje.",
    },
    notFound: {
      title: "Nenájdené",
      description: "Firma tu neexistuje.",
    },
    server: {
      title: "Chyba servera",
      description: "Výpočet zlyhal. Skúste to neskôr.",
    },
    unknown: {
      title: "Neočakávaná chyba",
      description: "Niečo sa pokazilo. Skúste to znova.",
    },
    unsavedChanges: {
      title: "Neuložené zmeny",
      description: "Najprv uložte alebo zahoďte zmeny.",
    },
    conflict: {
      title: "Konflikt",
      description:
        "Niekto to zmenil v rovnakom čase. Obnovte stránku a skúste to znova.",
    },
    invalidRange: "Dátum konca je pred dátumom začiatku.",
    rateRequired: "Zadajte sadzbu, aby ste mohli plán uložiť.",
    notMember: "Táto osoba nie je aktívnym členom firmy.",
  },
};
