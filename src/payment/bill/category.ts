/**
 * The Bills app in /tools: supplier bills from upload or email to payment.
 * It owns these tools through its menus; their definitions stay in the
 * payment and documents modules.
 */

import type { CategoryDefinition } from "next-vibe/help-tool/category-types";
import { menuLabel } from "next-vibe/help-tool/menu-label";
import { UserPermissionRole } from "next-vibe/identity/roles/enum";

import { USER_ME_ALIAS } from "@/user/private/me/constants";

export const category: CategoryDefinition = {
  key: "bills",
  job: "pay-bills",
  space: "bills",
  label: menuLabel({
    en: "Bills",
    de: "Eingangsrechnungen",
    pl: "Faktury zakupu",
    fr: "Factures fournisseurs",
    it: "Fatture passive",
    es: "Facturas de proveedores",
    sk: "Prijaté faktúry",
    hi: "सप्लायर बिल",
    pt: "Contas a pagar",
    id: "Tagihan pemasok",
  }),
  description: menuLabel({
    en: "Enter what suppliers charge you, see what is due and mark it paid.",
    de: "Erfasse, was Lieferanten dir berechnen, und sieh, was wann fällig ist.",
    pl: "Wpisuj faktury od dostawców i sprawdzaj, co i kiedy trzeba zapłacić.",
    fr: "Saisissez les factures de vos fournisseurs et voyez ce qui est à payer.",
    it: "Registra le fatture dei fornitori e vedi cosa scade e quando.",
    es: "Registra las facturas de tus proveedores y mira qué toca pagar.",
    sk: "Zapisujte faktúry od dodávateľov a sledujte, čo treba kedy zaplatiť.",
    hi: "सप्लायर के बिल दर्ज करें और देखें कि किसका भुगतान कब करना है।",
    pt: "Lance as faturas dos fornecedores e veja o que vence e quando.",
    id: "Catat tagihan pemasok dan lihat apa yang jatuh tempo.",
  }),
  group: "business",
  icon: "receipt",
  order: 2,
  launcher: { group: "money", order: 2 },
  appHome: ["payment-bill-list"],
  defaultEntry: {
    [UserPermissionRole.ADMIN]: "payment-bill-list",
    [UserPermissionRole.CUSTOMER]: "payment-bill-list",
    [UserPermissionRole.PUBLIC]: USER_ME_ALIAS,
  },
  subcategories: {
    appMenuBills: {
      icon: "receipt",
      order: 0,
      label: menuLabel({
        en: "Bills",
        de: "Rechnungen",
        pl: "Faktury",
        fr: "Factures",
        it: "Fatture",
        es: "Facturas",
        sk: "Faktúry",
        hi: "बिल",
        pt: "Contas",
        id: "Tagihan",
      }),
      items: ["payment-bill-list"],
    },
    appMenuInbox: {
      icon: "inbox",
      order: 1,
      label: menuLabel({
        en: "To review",
        de: "Zu prüfen",
        pl: "Do sprawdzenia",
        fr: "À vérifier",
        it: "Da controllare",
        es: "Por revisar",
        sk: "Na kontrolu",
        hi: "जाँच के लिए",
        pt: "Para revisar",
        id: "Perlu ditinjau",
      }),
      items: [
        {
          alias: "supplier-document-review-inbox",
          label: menuLabel({
            en: "Uploaded receipts",
            de: "Hochgeladene Belege",
            pl: "Przesłane dokumenty",
            fr: "Justificatifs envoyés",
            it: "Documenti caricati",
            es: "Justificantes subidos",
            sk: "Nahrané doklady",
            hi: "अपलोड की गई रसीदें",
            pt: "Comprovantes enviados",
            id: "Bukti yang diunggah",
          }),
        },
        {
          alias: "mail-bill-reviews",
          label: menuLabel({
            en: "Bills from email",
            de: "Rechnungen aus E-Mails",
            pl: "Faktury z e-maili",
            fr: "Factures reçues par e-mail",
            it: "Fatture via e-mail",
            es: "Facturas por correo",
            sk: "Faktúry z e-mailov",
            hi: "ईमेल से आए बिल",
            pt: "Contas recebidas por e-mail",
            id: "Tagihan dari email",
          }),
        },
      ],
    },
    appMenuCreditNotes: {
      icon: "file-text",
      order: 2,
      label: menuLabel({
        en: "Credit notes",
        de: "Gutschriften",
        pl: "Korekty",
        fr: "Avoirs",
        it: "Note di credito",
        es: "Abonos",
        sk: "Dobropisy",
        hi: "क्रेडिट नोट",
        pt: "Notas de crédito",
        id: "Nota kredit",
      }),
      items: [
        {
          alias: "vendor-credit-notes",
          label: menuLabel({
            en: "Supplier credit notes",
            de: "Gutschriften von Lieferanten",
            pl: "Korekty od dostawców",
            fr: "Avoirs fournisseurs",
            it: "Note di credito fornitori",
            es: "Abonos de proveedores",
            sk: "Dobropisy od dodávateľov",
            hi: "सप्लायर क्रेडिट नोट",
            pt: "Notas de crédito de fornecedores",
            id: "Nota kredit pemasok",
          }),
        },
      ],
    },
    appMenuPaymentRuns: {
      icon: "send",
      order: 3,
      label: menuLabel({
        en: "Pay suppliers",
        de: "Lieferanten bezahlen",
        pl: "Płatności dla dostawców",
        fr: "Payer les fournisseurs",
        it: "Paga i fornitori",
        es: "Pagar a proveedores",
        sk: "Platby dodávateľom",
        hi: "सप्लायर को भुगतान",
        pt: "Pagar fornecedores",
        id: "Bayar pemasok",
      }),
      items: [
        {
          alias: "payment-plan",
          label: menuLabel({
            en: "Payment plan",
            de: "Zahlungsplan",
            pl: "Plan płatności",
            fr: "Échéancier de paiement",
            it: "Piano pagamenti",
            es: "Plan de pagos",
            sk: "Plán úhrad",
            hi: "पेमेंट प्लान",
            pt: "Plano de pagamentos",
            id: "Rencana pembayaran",
          }),
        },
        {
          alias: "payment-batch-list",
          label: menuLabel({
            en: "Payment runs",
            de: "Zahlungsläufe",
            pl: "Paczki przelewów",
            fr: "Lots de paiements",
            it: "Distinte di pagamento",
            es: "Remesas de pago",
            sk: "Hromadné platby",
            hi: "पेमेंट बैच",
            pt: "Lotes de pagamento",
            id: "Batch pembayaran",
          }),
        },
      ],
    },
  },
};
