/**
 * The Bank app in /tools: bank lines to book, connected accounts, the cash
 * book and offsetting. It owns these tools through its menus; their
 * definitions stay in the finance and payment modules.
 */

import type { CategoryDefinition } from "next-vibe/help-tool/category-types";
import { menuLabel } from "next-vibe/help-tool/menu-label";
import { UserPermissionRole } from "next-vibe/identity/roles/enum";

import { USER_ME_ALIAS } from "@/user/private/me/constants";

export const category: CategoryDefinition = {
  searchTerms: {
    "bank-statement-lines": {
      en: [
        "bank lines",
        "book bank line",
        "bank transactions",
        "reconcile bank",
        "bank statement",
      ],
      de: [
        "kontoumsätze",
        "bankumsätze",
        "bankbuchung",
        "umsätze buchen",
        "kontoauszug",
        "bank abgleichen",
      ],
      pl: [
        "operacje bankowe",
        "wyciąg bankowy",
        "księgowanie banku",
        "uzgodnienie banku",
      ],
      es: [
        "movimientos bancarios",
        "extracto bancario",
        "conciliación bancaria",
        "contabilizar banco",
      ],
      fr: [
        "opérations bancaires",
        "relevé bancaire",
        "rapprochement bancaire",
        "comptabiliser la banque",
      ],
      it: [
        "movimenti bancari",
        "estratto conto",
        "riconciliazione bancaria",
        "registrare la banca",
      ],
      sk: [
        "bankové pohyby",
        "bankový výpis",
        "párovanie banky",
        "zaúčtovať banku",
      ],
      hi: ["बैंक लेनदेन", "बैंक स्टेटमेंट", "बैंक मिलान", "बैंक एंट्री बुक करें"],
      pt: [
        "lançamentos bancários",
        "extrato bancário",
        "conciliação bancária",
        "contabilizar banco",
      ],
      id: [
        "mutasi rekening",
        "rekening koran",
        "rekonsiliasi bank",
        "catat transaksi bank",
      ],
    },
  },
  key: "bank",
  job: "close-month",
  space: "bank",
  description: menuLabel({
    en: "Bring in your bank lines and match them with invoices and bills.",
    de: "Übernimm deine Kontoumsätze und ordne sie Rechnungen zu.",
    pl: "Pobieraj operacje z konta i dopasowuj je do faktur.",
    fr: "Importez vos opérations bancaires et rapprochez-les de vos factures.",
    it: "Importa i movimenti del conto e abbinali alle fatture.",
    es: "Importa los movimientos del banco y asígnalos a tus facturas.",
    sk: "Načítajte pohyby na účte a priraďte ich k faktúram.",
    hi: "बैंक के लेन-देन लाएँ और उन्हें इनवॉइस और बिल से मिलाएँ।",
    pt: "Importe os lançamentos do banco e associe cada um às suas faturas.",
    id: "Ambil mutasi rekening dan cocokkan dengan faktur dan tagihan.",
  }),
  label: menuLabel({
    en: "Bank",
    de: "Bank",
    pl: "Bank",
    fr: "Banque",
    it: "Banca",
    es: "Banco",
    sk: "Banka",
    hi: "बैंक",
    pt: "Banco",
    id: "Bank",
  }),
  group: "business",
  icon: "wallet",
  order: 3,
  launcher: { group: "money", order: 3 },
  appHome: ["bank-statement-lines"],
  defaultEntry: {
    [UserPermissionRole.ADMIN]: "bank-statement-lines",
    [UserPermissionRole.CUSTOMER]: "bank-statement-lines",
    [UserPermissionRole.PUBLIC]: USER_ME_ALIAS,
  },
  subcategories: {
    appMenuBankLines: {
      icon: "list",
      order: 0,
      label: menuLabel({
        en: "Bank lines",
        de: "Kontoumsätze",
        pl: "Operacje bankowe",
        fr: "Opérations bancaires",
        it: "Movimenti bancari",
        es: "Movimientos bancarios",
        sk: "Bankové pohyby",
        hi: "बैंक लेनदेन",
        pt: "Lançamentos bancários",
        id: "Mutasi rekening",
      }),
      items: ["bank-statement-lines"],
    },
    appMenuBankAccounts: {
      icon: "credit-card",
      order: 1,
      label: menuLabel({
        en: "Bank accounts",
        de: "Bankkonten",
        pl: "Konta bankowe",
        fr: "Comptes bancaires",
        it: "Conti bancari",
        es: "Cuentas bancarias",
        sk: "Bankové účty",
        hi: "बैंक खाते",
        pt: "Contas bancárias",
        id: "Rekening bank",
      }),
      items: [
        "bank-connections",
        {
          alias: "bank-balance-check",
          label: menuLabel({
            en: "Balance check",
            de: "Kontostand-Abgleich",
            pl: "Kontrola salda",
            fr: "Contrôle du solde",
            it: "Verifica saldo",
            es: "Control de saldo",
            sk: "Kontrola zostatku",
            hi: "बैलेंस मिलान",
            pt: "Conferência de saldo",
            id: "Cek saldo",
          }),
        },
      ],
    },
    appMenuCashBook: {
      icon: "wallet",
      order: 2,
      label: menuLabel({
        en: "Cash book",
        de: "Kassenbuch",
        pl: "Księga kasowa",
        fr: "Livre de caisse",
        it: "Libro cassa",
        es: "Libro de caja",
        sk: "Pokladničná kniha",
        hi: "कैश बुक",
        pt: "Livro-caixa",
        id: "Buku kas",
      }),
      items: ["cash-book"],
    },
    appMenuOffsetting: {
      icon: "repeat",
      order: 3,
      label: menuLabel({
        en: "Offsetting",
        de: "Verrechnung",
        pl: "Kompensata",
        fr: "Compensation",
        it: "Compensazione",
        es: "Compensación",
        sk: "Zápočet",
        hi: "समायोजन",
        pt: "Compensação",
        id: "Kompensasi",
      }),
      items: ["payment-offsetting-list"],
    },
  },
};
