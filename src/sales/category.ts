/**
 * Category definition for the Sales module.
 * Sales orders, deliveries and invoicing from orders.
 */

import type { CategoryDefinition } from "next-vibe/help-tool/category-types";
import { appMenuWords, menuLabel } from "next-vibe/help-tool/menu-label";
import { UserPermissionRole } from "next-vibe/identity/roles/enum";

import { ContractKind } from "@/contracts/enum";
import { SALES_ORDERS_ALIAS } from "@/sales/order/list/constants";
import { SALES_REGISTER_ALIAS } from "@/sales/sale/list/constants";
import { USER_ME_ALIAS } from "@/user/private/me/constants";

export const category: CategoryDefinition = {
  key: "sales",
  job: "get-paid",
  space: "sales",
  label: {
    "en-US": "Sales",
    "en-GLOBAL": "Sales",
    "de-DE": "Verkauf",
    "pl-PL": "Sprzedaż",
    "fr-FR": "Ventes",
    "it-IT": "Vendite",
    "es-ES": "Ventas",
    "sk-SK": "Predaj",
    "hi-IN": "बिक्री",
    "pt-BR": "Vendas",
    "id-ID": "Penjualan",
  },
  description: {
    "en-US":
      "Turn quotes into orders, ship goods and invoice what you delivered.",
    "en-GLOBAL":
      "Turn quotes into orders, ship goods and invoice what you delivered.",
    "de-DE":
      "Mach aus Angeboten Aufträge, liefere die Ware und rechne ab, was du geliefert hast.",
    "pl-PL":
      "Zamieniaj oferty w zamówienia, wysyłaj towar i fakturuj to, co dostarczono.",
    "fr-FR":
      "Transformez vos devis en commandes, livrez et facturez ce qui est livré.",
    "it-IT":
      "Trasforma i preventivi in ordini, spedisci la merce e fattura ciò che hai consegnato.",
    "es-ES":
      "Convierte presupuestos en pedidos, entrega la mercancía y factura lo que hayas entregado.",
    "sk-SK": "Z ponúk robte objednávky, expedujte tovar a fakturujte dodané.",
    "hi-IN": "कोटेशन को ऑर्डर बनाएं, माल भेजें और जो डिलीवर हुआ उसका इनवॉइस बनाएं।",
    "pt-BR":
      "Transforme orçamentos em pedidos, entregue a mercadoria e fature o que foi entregue.",
    "id-ID":
      "Ubah penawaran menjadi pesanan, kirim barang, dan tagih yang sudah dikirim.",
  },
  group: "business",
  icon: "trending-up",
  order: 3,
  appHome: ["sales-dashboard", SALES_REGISTER_ALIAS, "sales-orders"],
  launcher: { group: "customers", order: 1 },
  createActions: ["sales-order-create"],
  landing: {
    destinations: [
      SALES_REGISTER_ALIAS,
      SALES_ORDERS_ALIAS,
      "payment-invoice-list",
    ],
    actions: ["sales-order-create"],
    destinationDescriptions: {
      [SALES_REGISTER_ALIAS]: {
        "en-US": "Every sale and refund: website, invoices and shop counter.",
        "en-GLOBAL":
          "Every sale and refund: website, invoices and shop counter.",
        "de-DE":
          "Sieh alle Verkäufe und Erstattungen aus Website, Rechnungen und Ladenkasse.",
        "pl-PL":
          "Każda sprzedaż i każdy zwrot: strona, faktury i kasa w sklepie.",
        "fr-FR":
          "Chaque vente et chaque remboursement : site, factures et caisse.",
        "it-IT":
          "Consulta tutte le vendite e tutti i rimborsi da sito, fatture e cassa.",
        "es-ES":
          "Consulta todas las ventas y reembolsos de la web, las facturas y la caja de la tienda.",
        "sk-SK": "Každý predaj a vrátenie peňazí: web, faktúry a pokladnica.",
        "hi-IN": "हर बिक्री और रिफंड: वेबसाइट, इनवॉइस और दुकान का काउंटर।",
        "pt-BR": "Cada venda e reembolso: site, faturas e caixa da loja.",
        "id-ID":
          "Setiap penjualan dan pengembalian dana: situs, faktur, dan kasir toko.",
      },
      [SALES_ORDERS_ALIAS]: {
        "en-US": "Orders by customer, delivery and invoicing status.",
        "en-GLOBAL": "Orders by customer, delivery and invoicing status.",
        "de-DE":
          "Sieh dir Aufträge nach Kunde, Lieferstand und Abrechnungsstand an.",
        "pl-PL": "Zamówienia według klienta, stanu dostawy i fakturowania.",
        "fr-FR": "Commandes par client, état de livraison et de facturation.",
        "it-IT":
          "Consulta gli ordini per cliente, stato di consegna e stato di fatturazione.",
        "es-ES":
          "Consulta los pedidos por cliente, estado de entrega y estado de facturación.",
        "sk-SK": "Objednávky podľa zákazníka, stavu dodania a fakturácie.",
        "hi-IN": "ग्राहक, डिलीवरी और इनवॉइस स्टेटस के हिसाब से ऑर्डर।",
        "pt-BR": "Pedidos por cliente, status de entrega e de faturamento.",
        "id-ID": "Pesanan menurut pelanggan, status pengiriman dan penagihan.",
      },
      "payment-invoice-list": {
        "en-US": "Customer invoices, including those raised from orders.",
        "en-GLOBAL": "Customer invoices, including those raised from orders.",
        "de-DE": "Sieh deine Ausgangsrechnungen, auch die aus Aufträgen.",
        "pl-PL": "Faktury sprzedaży, także te wystawione z zamówień.",
        "fr-FR": "Factures clients, y compris celles issues des commandes.",
        "it-IT":
          "Consulta le fatture ai clienti, comprese quelle generate dagli ordini.",
        "es-ES":
          "Consulta las facturas a clientes, incluidas las emitidas a partir de pedidos.",
        "sk-SK": "Vydané faktúry vrátane faktúr z objednávok.",
        "hi-IN": "ग्राहक इनवॉइस, ऑर्डर से बने इनवॉइस भी।",
        "pt-BR":
          "Faturas de clientes, inclusive as geradas a partir de pedidos.",
        "id-ID": "Faktur pelanggan, termasuk yang dibuat dari pesanan.",
      },
    },
  },
  defaultEntry: {
    [UserPermissionRole.ADMIN]: SALES_ORDERS_ALIAS,
    [UserPermissionRole.CUSTOMER]: SALES_ORDERS_ALIAS,
    [UserPermissionRole.PUBLIC]: USER_ME_ALIAS,
  },
  subcategories: {
    appMenuOverview: {
      icon: "home",
      order: -1,
      label: appMenuWords.overview,
      items: ["sales-dashboard"],
    },
    appMenuCustomers: {
      icon: "users",
      order: 0,
      label: appMenuWords.customers,
      items: [{ alias: "contacts-partners", label: appMenuWords.customers }],
    },
    appMenuOrders: {
      icon: "file-text",
      order: 0,
      label: appMenuWords.orders,
      items: [
        {
          alias: SALES_REGISTER_ALIAS,
          label: menuLabel({
            en: "All sales",
            de: "Alle Verkäufe",
            pl: "Cała sprzedaż",
            fr: "Toutes les ventes",
            it: "Tutte le vendite",
            es: "Todas las ventas",
            sk: "Všetky predaje",
            hi: "सारी बिक्री",
            pt: "Todas as vendas",
            id: "Semua penjualan",
          }),
        },
        {
          alias: "payment-estimate-list",
          label: menuLabel({
            en: "Quotes",
            de: "Angebote",
            pl: "Oferty",
            fr: "Devis",
            it: "Preventivi",
            es: "Presupuestos",
            sk: "Cenové ponuky",
            hi: "कोटेशन",
            pt: "Orçamentos",
            id: "Penawaran",
          }),
        },
        {
          alias: "sales-orders",
          label: menuLabel({
            en: "Sales orders",
            de: "Aufträge",
            pl: "Zamówienia sprzedaży",
            fr: "Bons de commande",
            it: "Ordini di vendita",
            es: "Pedidos de venta",
            sk: "Predajné objednávky",
            hi: "सेल्स ऑर्डर",
            pt: "Pedidos de venda",
            id: "Pesanan penjualan",
          }),
        },
      ],
    },
    appMenuContracts: {
      icon: "handshake",
      order: 1,
      label: menuLabel({
        en: "Contracts",
        de: "Verträge",
        pl: "Umowy",
        fr: "Contrats",
        it: "Contratti",
        es: "Contratos",
        sk: "Zmluvy",
        hi: "कॉन्ट्रैक्ट",
        pt: "Contratos",
        id: "Kontrak",
      }),
      items: [
        {
          alias: "contracts",
          label: menuLabel({
            en: "Customer contracts",
            de: "Kundenverträge",
            pl: "Umowy z klientami",
            fr: "Contrats clients",
            it: "Contratti clienti",
            es: "Contratos de clientes",
            sk: "Zmluvy so zákazníkmi",
            hi: "ग्राहक कॉन्ट्रैक्ट",
            pt: "Contratos de clientes",
            id: "Kontrak pelanggan",
          }),
          args: { kind: ContractKind.CUSTOMER },
        },
        {
          alias: "contracts-profitability",
          label: menuLabel({
            en: "Contract profitability",
            de: "Vertragsrentabilität",
            pl: "Rentowność umów",
            fr: "Rentabilité des contrats",
            it: "Redditività dei contratti",
            es: "Rentabilidad de contratos",
            sk: "Ziskovosť zmlúv",
            hi: "कॉन्ट्रैक्ट मुनाफ़ा",
            pt: "Rentabilidade dos contratos",
            id: "Profitabilitas kontrak",
          }),
        },
        {
          alias: "contracts-price-check",
          label: menuLabel({
            en: "Contract price check",
            de: "Preisabgleich mit Vertrag",
            pl: "Kontrola cen z umową",
            fr: "Contrôle des prix contractuels",
            it: "Verifica prezzi da contratto",
            es: "Control de precios del contrato",
            sk: "Kontrola cien podľa zmluvy",
            hi: "कॉन्ट्रैक्ट प्राइस जांच",
            pt: "Conferência de preços do contrato",
            id: "Cek harga kontrak",
          }),
          args: { kind: ContractKind.CUSTOMER },
        },
      ],
    },
    "Sales: Orders": {
      icon: "file-text",
      order: 0,
      label: {
        "en-US": "Orders",
        "en-GLOBAL": "Orders",
        "de-DE": "Aufträge",
        "pl-PL": "Zamówienia",
        "fr-FR": "Commandes",
        "it-IT": "Ordini",
        "es-ES": "Pedidos",
        "sk-SK": "Objednávky",
        "hi-IN": "ऑर्डर",
        "pt-BR": "Pedidos",
        "id-ID": "Pesanan",
      },
    },
    "Sales: Pricelists": {
      icon: "tag",
      order: 1,
      label: {
        "en-US": "Price lists",
        "en-GLOBAL": "Price lists",
        "de-DE": "Preislisten",
        "pl-PL": "Cenniki",
        "fr-FR": "Listes de prix",
        "it-IT": "Listini prezzi",
        "es-ES": "Tarifas",
        "sk-SK": "Cenníky",
        "hi-IN": "प्राइस लिस्ट",
        "pt-BR": "Tabelas de preços",
        "id-ID": "Daftar harga",
      },
    },
    "Sales: Commissions": {
      icon: "coins",
      order: 2,
      label: {
        "en-US": "Commissions",
        "en-GLOBAL": "Commissions",
        "de-DE": "Provisionen",
        "pl-PL": "Prowizje",
        "fr-FR": "Commissions",
        "it-IT": "Provvigioni",
        "es-ES": "Comisiones",
        "sk-SK": "Provízie",
        "hi-IN": "कमीशन",
        "pt-BR": "Comissões",
        "id-ID": "Komisi",
      },
    },
  },
};
