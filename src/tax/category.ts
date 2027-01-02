/**
 * Category definition for the Tax module.
 * Covers tax rate configuration and tax reporting.
 */

import type { CategoryDefinition } from "next-vibe/help-tool/category-types";
import { appMenuWords, menuLabel } from "next-vibe/help-tool/menu-label";
import { UserPermissionRole } from "next-vibe/identity/roles/enum";

import { USER_ME_ALIAS } from "@/user/private/me/constants";

import { EC_SALES_ALIAS } from "./ec-sales/constants";

export const category: CategoryDefinition = {
  toolCopy: {
    "tax-vat-return": {
      en: {
        title: "VAT return",
        description: "Prepare and validate the draft for a reporting period.",
      },
      de: {
        title: "Umsatzsteuer",
        description:
          "Sieh den Betrag fürs Finanzamt und die zugehörigen Rechnungen.",
      },
      pl: {
        title: "Deklaracja VAT",
        description: "Przygotuj i sprawdź projekt deklaracji za dany okres.",
      },
      es: {
        title: "Declaración de IVA",
        description: "Prepara y comprueba el borrador del período fiscal.",
      },
      fr: {
        title: "Déclaration de TVA",
        description:
          "Préparez et vérifiez le brouillon pour la période de déclaration.",
      },
      it: {
        title: "Dichiarazione IVA",
        description:
          "Prepara e verifica la bozza per il periodo di riferimento.",
      },
      sk: {
        title: "Priznanie k DPH",
        description:
          "Pripravte a skontrolujte návrh priznania za príslušné obdobie.",
      },
      hi: {
        title: "वैट रिटर्न",
        description: "रिपोर्टिंग अवधि के लिए मसौदा तैयार करें और जाँचें।",
      },
      pt: {
        title: "Declaração de IVA",
        description: "Prepare e confira o rascunho do período de declaração.",
      },
      id: {
        title: "SPT Masa PPN",
        description:
          "Siapkan dan periksa draf SPT untuk masa pajak yang dipilih.",
      },
    },
  },
  searchTerms: {
    "tax-vat-return": {
      en: ["vat return", "vat filing", "sales tax return", "vat declaration"],
      de: [
        "umsatzsteuervoranmeldung",
        "umsatzsteuererklärung",
        "ustva",
        "uva",
        "mehrwertsteuererklärung",
      ],
      pl: ["deklaracja vat", "rozliczenie vat", "jpk vat"],
      es: [
        "declaración de iva",
        "liquidación de iva",
        "autoliquidación del iva",
      ],
      fr: ["déclaration de tva", "déclaration tva", "liquidation de la tva"],
      it: ["dichiarazione iva", "liquidazione iva", "comunicazione iva"],
      sk: ["priznanie k dph", "daňové priznanie k dph", "výkaz dph"],
      hi: ["वैट रिटर्न", "वैट विवरणी", "वैट दाखिल करना"],
      pt: [
        "declaração de iva",
        "declaração periódica do iva",
        "apuração do iva",
      ],
      id: ["spt masa ppn", "pelaporan ppn", "lapor ppn"],
    },
  },
  key: "tax",
  job: "close-month",
  space: "tax",
  label: {
    "en-US": "Tax",
    "en-GLOBAL": "Tax",
    "de-DE": "Steuern",
    "pl-PL": "Podatki",
    "fr-FR": "Taxes",
    "it-IT": "Imposte",
    "es-ES": "Impuestos",
    "sk-SK": "Dane",
    "hi-IN": "टैक्स",
    "pt-BR": "Tributos",
    "id-ID": "Pajak",
  },
  description: {
    "en-US": "Review your tax regime, rates and VAT summary.",
    "de-DE":
      "Prüfe deine Steuerregelung, Steuersätze und Umsatzsteuerübersicht.",
    "pl-PL": "Sprawdź sposób rozliczania podatku, stawki i podsumowanie VAT.",
    "fr-FR":
      "Consultez votre régime fiscal, vos taux et votre synthèse de TVA.",
    "it-IT": "Controlla il tuo regime fiscale, le aliquote e il riepilogo IVA.",
    "es-ES":
      "Revisa tu régimen fiscal, los tipos impositivos y el resumen de IVA.",
    "sk-SK": "Skontrolujte daňový režim firmy, sadzby a prehľad DPH.",
    "hi-IN": "अपना टैक्स सिस्टम, दरें और VAT सारांश देखें।",
    "pt-BR": "Consulte seu regime tributário, as alíquotas e o resumo do IVA.",
    "id-ID": "Lihat skema perpajakan Anda, tarif pajak, dan ringkasan PPN.",
    "en-GLOBAL": "Review your tax regime, rates and VAT summary.",
  },
  group: "business",
  icon: "scale",
  order: 65,
  launcher: { group: "money", order: 5 },
  appHome: ["tax-vat-return", "tax-calendar"],
  createActions: ["tax_rate_create_POST"],
  landing: {
    destinations: [
      "tax-vat-return",
      "tax-calendar",
      EC_SALES_ALIAS,
      "company-tax-regime-view",
      "tax-records",
      "tax-income-return",
      "tax-filings",
      "tax-rate-list",
      "coa-tax-report",
      "tax_report_GET",
      "tax-compliance",
    ],
    actions: ["tax_rate_create_POST"],
    destinationDescriptions: {
      "company-tax-regime-view": {
        "en-US": "Choose how VAT applies to your documents.",
        "en-GLOBAL": "Choose how VAT applies to your documents.",
        "de-DE":
          "Lege fest, wie du die Umsatzsteuer auf deine Belege anwendest.",
        "pl-PL": "Wybierz, jak VAT ma działać na dokumentach.",
        "fr-FR": "Choisissez le régime de TVA appliqué à vos documents.",
        "it-IT": "Scegli come applicare l’IVA ai tuoi documenti.",
        "es-ES": "Elige cómo se aplica el IVA a tus documentos.",
        "sk-SK": "Vyberte, ako sa DPH uplatňuje na vaše doklady.",
        "hi-IN": "चुनें कि आपके दस्तावेज़ों पर VAT कैसे लागू हो।",
        "pt-BR": "Defina como o IVA incide sobre seus documentos.",
        "id-ID": "Tentukan cara menerapkan PPN pada dokumen Anda.",
      },
      "tax-rate-list": {
        "en-US": "The tax rates your documents can use.",
        "en-GLOBAL": "The tax rates your documents can use.",
        "de-DE": "Diese Steuersätze kannst du auf deinen Belegen verwenden.",
        "pl-PL": "Stawki podatku dostępne w dokumentach.",
        "fr-FR": "Les taux de taxe utilisables dans vos documents.",
        "it-IT": "Le aliquote disponibili per i documenti.",
        "es-ES":
          "Consulta los tipos impositivos que puedes aplicar en tus documentos.",
        "sk-SK": "Sadzby dane, ktoré môžu používať vaše doklady.",
        "hi-IN": "वे टैक्स दरें जो आपके दस्तावेज़ इस्तेमाल कर सकते हैं।",
        "pt-BR": "Alíquotas que você pode aplicar aos seus documentos.",
        "id-ID": "Tarif pajak yang bisa Anda gunakan pada dokumen.",
      },
      "coa-tax-report": {
        "en-US": "Booked VAT movements for the dates you pick.",
        "en-GLOBAL": "Booked VAT movements for the dates you pick.",
        "de-DE": "Gebuchte Umsatzsteuerbewegungen für den gewählten Zeitraum.",
        "pl-PL": "Zaksięgowane ruchy VAT w wybranym okresie.",
        "fr-FR": "Mouvements de TVA comptabilisés sur les dates choisies.",
        "it-IT": "Movimenti IVA registrati nelle date scelte.",
        "es-ES": "Movimientos de IVA contabilizados en las fechas elegidas.",
        "sk-SK": "Zaúčtované pohyby DPH za zvolené obdobie.",
        "hi-IN": "आपकी चुनी तारीखों के बुक किए VAT मूवमेंट।",
        "pt-BR": "Lançamentos de IVA nas datas que você escolher.",
        "id-ID": "Transaksi PPN yang tercatat pada tanggal pilihan Anda.",
      },
      tax_report_GET: {
        "en-US": "Tax on invoices, bills and till sales, by rate.",
        "en-GLOBAL": "Tax on invoices, bills and till sales, by rate.",
        "de-DE":
          "Steuer auf Rechnungen, Eingangsrechnungen und Kassenverkäufe, nach Satz.",
        "pl-PL":
          "Podatek z faktur, rachunków i sprzedaży kasowej według stawki.",
        "fr-FR": "Taxe sur factures, achats et ventes en caisse, par taux.",
        "it-IT":
          "Imposta su fatture, acquisti e vendite in cassa, per aliquota.",
        "es-ES": "Impuesto en facturas, compras y ventas en caja, por tipo.",
        "sk-SK": "Daň z faktúr, nákupov a predaja v pokladni podľa sadzby.",
        "hi-IN": "इनवॉइस, बिल और काउंटर बिक्री पर टैक्स, दर के हिसाब से।",
        "pt-BR":
          "Tributos sobre faturas, contas a pagar e vendas no caixa, por alíquota.",
        "id-ID":
          "Pajak atas faktur, tagihan, dan penjualan di kasir, dirinci per tarif.",
      },
      "tax-compliance": {
        "en-US":
          "Check company tax details, VAT regime, rates, and setup gaps for your country.",
        "en-GLOBAL":
          "Check company tax details, VAT regime, rates, and setup gaps for your country.",
        "de-DE":
          "Prüfe die Unternehmensdaten, die Umsatzsteuerregelung, die Steuersätze und was bei der Einrichtung für dein Land noch fehlt.",
        "pl-PL":
          "Sprawdź dane podatkowe firmy, status VAT, stawki i braki konfiguracji dla Twojego kraju.",
        "fr-FR":
          "Vérifiez les informations fiscales, le régime de TVA, les taux et les éléments à compléter pour votre pays.",
        "it-IT":
          "Verifica i dati fiscali dell’azienda, il regime IVA, le aliquote e le impostazioni mancanti per il tuo Paese.",
        "es-ES":
          "Comprueba los datos fiscales de la empresa, el régimen de IVA, los tipos y los ajustes pendientes para tu país.",
        "sk-SK":
          "Skontrolujte daňové údaje firmy, režim DPH, sadzby a chýbajúce nastavenia pre vašu krajinu.",
        "hi-IN":
          "अपने देश के लिए कंपनी के टैक्स विवरण, VAT नियम, दरें और अधूरी सेटिंग्स जांचें।",
        "pt-BR":
          "Confira os dados fiscais da empresa, o regime de IVA, as alíquotas e o que falta configurar para o seu país.",
        "id-ID":
          "Periksa data pajak perusahaan, skema PPN, tarif, dan pengaturan yang masih kurang untuk negara Anda.",
      },
      "tax-vat-return": {
        "en-US":
          "Draft VAT return and CSV/XML export for review before submitting through your tax portal or adviser.",
        "en-GLOBAL":
          "Draft VAT return and CSV/XML export for review before submitting through your tax portal or adviser.",
        "de-DE":
          "Sieh, wie viel Umsatzsteuer du voraussichtlich zahlst, aus welchen Rechnungen der Betrag kommt und was deine Steuerberatung braucht.",
        "pl-PL":
          "Robocza deklaracja VAT z eksportem CSV/XML do weryfikacji przed złożeniem w portalu podatkowym lub z księgowym.",
        "fr-FR":
          "Brouillon de déclaration de TVA et export CSV/XML à vérifier avant dépôt sur votre portail fiscal ou via votre comptable.",
        "it-IT":
          "Bozza della dichiarazione IVA ed export CSV/XML da verificare prima dell’invio tramite portale fiscale o commercialista.",
        "es-ES":
          "Borrador de declaración de IVA y exportación CSV/XML para revisar antes de presentarla en el portal tributario o con tu asesor.",
        "sk-SK":
          "Návrh daňového priznania k DPH a export CSV/XML na kontrolu pred podaním cez daňový portál alebo účtovníka.",
        "hi-IN":
          "अपने टैक्स पोर्टल या सलाहकार के ज़रिए जमा करने से पहले समीक्षा के लिए ड्राफ्ट VAT रिटर्न और CSV/XML एक्सपोर्ट।",
        "pt-BR":
          "Rascunho da declaração de IVA e exportação em CSV/XML para revisar antes de enviar pelo portal fiscal ou por meio de um consultor tributário.",
        "id-ID":
          "Draf laporan PPN dan ekspor CSV/XML untuk Anda tinjau sebelum melapor lewat portal pajak atau melalui konsultan pajak.",
      },
    },
  },
  defaultEntry: {
    [UserPermissionRole.ADMIN]: "tax-vat-return",
    [UserPermissionRole.CUSTOMER]: "tax-vat-return",
    [UserPermissionRole.PUBLIC]: USER_ME_ALIAS,
  },
  subcategories: {
    "Tax Rates": {
      icon: "receipt",
      order: 0,
      label: {
        "en-US": "Tax Rates",
        "en-GLOBAL": "Tax Rates",
        "de-DE": "Steuersätze",
        "pl-PL": "Stawki podatkowe",
        "fr-FR": "Taux de taxe",
        "it-IT": "Aliquote fiscali",
        "es-ES": "Tasas impositivas",
        "sk-SK": "Daňové sadzby",
        "hi-IN": "टैक्स दरें",
        "pt-BR": "Alíquotas",
        "id-ID": "Tarif pajak",
      },
    },
    "Tax Reports": {
      icon: "bar-chart-2",
      order: 1,
      label: {
        "en-US": "Reports",
        "en-GLOBAL": "Reports",
        "de-DE": "Berichte",
        "pl-PL": "Raporty",
        "fr-FR": "Rapports",
        "it-IT": "Report",
        "es-ES": "Informes",
        "sk-SK": "Daňové výkazy",
        "hi-IN": "रिपोर्ट",
        "pt-BR": "Relatórios",
        "id-ID": "Laporan",
      },
    },
    appMenuVatReturn: {
      icon: "receipt",
      order: 1,
      label: menuLabel({
        en: "VAT and sales tax",
        de: "Umsatzsteuer",
        pl: "VAT",
        fr: "TVA",
        it: "IVA",
        es: "IVA",
        sk: "DPH",
        hi: "वैट",
        pt: "IVA",
        id: "PPN",
      }),
      items: ["tax-vat-return", "tax-ec-sales"],
    },
    appMenuDeadlines: {
      icon: "calendar",
      order: 0,
      label: menuLabel({
        en: "Deadlines",
        de: "Fristen",
        pl: "Terminy",
        fr: "Échéances",
        it: "Scadenze",
        es: "Plazos",
        sk: "Termíny",
        hi: "डेडलाइन",
        pt: "Prazos",
        id: "Tenggat",
      }),
      items: [
        {
          alias: "tax-calendar",
          label: menuLabel({
            en: "Tax deadlines",
            de: "Steuertermine",
            pl: "Terminy podatkowe",
            fr: "Échéances fiscales",
            it: "Scadenze fiscali",
            es: "Plazos fiscales",
            sk: "Daňové termíny",
            hi: "टैक्स की तारीखें",
            pt: "Prazos fiscais",
            id: "Tenggat pajak",
          }),
        },
        {
          alias: "tax-filings",
          label: menuLabel({
            en: "Filed returns",
            de: "Abgegebene Erklärungen",
            pl: "Złożone deklaracje",
            fr: "Déclarations déposées",
            it: "Dichiarazioni inviate",
            es: "Declaraciones presentadas",
            sk: "Podané priznania",
            hi: "दाखिल रिटर्न",
            pt: "Declarações enviadas",
            id: "SPT yang dilaporkan",
          }),
        },
      ],
    },
    appMenuIncomeTax: {
      icon: "scale",
      order: 2,
      label: menuLabel({
        en: "Income tax",
        de: "Ertragsteuern",
        pl: "Podatek dochodowy",
        fr: "Impôt sur le revenu",
        it: "Imposte sui redditi",
        es: "Impuesto sobre la renta",
        sk: "Daň z príjmov",
        hi: "इनकम टैक्स",
        pt: "Imposto de renda",
        id: "Pajak penghasilan",
      }),
      items: ["tax-income-return"],
    },
    appMenuReports: {
      icon: "bar-chart-2",
      order: 3,
      label: appMenuWords.reports,
      items: [
        {
          alias: "tax_report_GET",
          label: menuLabel({
            en: "Tax by rate",
            de: "Steuern je Steuersatz",
            pl: "Podatek według stawek",
            fr: "Taxes par taux",
            it: "Imposte per aliquota",
            es: "Impuestos por tipo",
            sk: "Dane podľa sadzby",
            hi: "दर के हिसाब से टैक्स",
            pt: "Impostos por alíquota",
            id: "Pajak per tarif",
          }),
        },
        {
          alias: "coa-tax-report",
          label: menuLabel({
            en: "Tax by account",
            de: "Steuern je Konto",
            pl: "Podatek według kont",
            fr: "Taxes par compte",
            it: "Imposte per conto",
            es: "Impuestos por cuenta",
            sk: "Dane podľa účtov",
            hi: "खाते के हिसाब से टैक्स",
            pt: "Impostos por conta",
            id: "Pajak per akun",
          }),
        },
        {
          alias: "tax-compliance",
          label: menuLabel({
            en: "Tax check",
            de: "Steuerdaten prüfen",
            pl: "Kontrola podatkowa",
            fr: "Contrôle fiscal",
            it: "Controllo fiscale",
            es: "Revisión fiscal",
            sk: "Daňová kontrola",
            hi: "टैक्स जाँच",
            pt: "Verificação fiscal",
            id: "Pemeriksaan pajak",
          }),
        },
        "tax-records",
      ],
    },
    appMenuSettings: {
      icon: "settings",
      order: 4,
      label: appMenuWords.settings,
      items: [
        "tax-rate-list",
        {
          alias: "company-tax-regime-view",
          label: menuLabel({
            en: "VAT settings",
            de: "Umsatzsteuer-Einstellungen",
            pl: "Ustawienia VAT",
            fr: "Paramètres de TVA",
            it: "Impostazioni IVA",
            es: "Ajustes de IVA",
            sk: "Nastavenia DPH",
            hi: "GST/VAT सेटिंग्स",
            pt: "Configurações de IVA",
            id: "Pengaturan PPN",
          }),
        },
      ],
    },
  },
};
