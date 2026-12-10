/**
 * Labels for /tools app menus in category.ts files: one plain word or phrase
 * per language, written for someone who never used accounting software.
 */
import type { CountryLanguage } from "../core/i18n/core/config";

export interface MenuWords {
  en: string;
  de: string;
  pl: string;
  fr: string;
  it: string;
  es: string;
  sk: string;
  hi: string;
  pt: string;
  id: string;
}

export function menuLabel(
  words: MenuWords,
): Partial<Record<CountryLanguage, string>> {
  return {
    "en-US": words.en,
    "en-GLOBAL": words.en,
    "de-DE": words.de,
    "pl-PL": words.pl,
    "fr-FR": words.fr,
    "it-IT": words.it,
    "es-ES": words.es,
    "sk-SK": words.sk,
    "hi-IN": words.hi,
    "pt-BR": words.pt,
    "id-ID": words.id,
  };
}

/** Menu names every app shares, so the same place has the same name. */
export const appMenuWords = {
  overview: menuLabel({
    en: "Overview",
    de: "Übersicht",
    pl: "Przegląd",
    fr: "Vue d'ensemble",
    it: "Panoramica",
    es: "Resumen",
    sk: "Prehľad",
    hi: "ओवरव्यू",
    pt: "Visão geral",
    id: "Ringkasan",
  }),
  reports: menuLabel({
    en: "Reports",
    de: "Auswertungen",
    pl: "Raporty",
    fr: "Rapports",
    it: "Report",
    es: "Informes",
    sk: "Prehľady",
    hi: "रिपोर्ट",
    pt: "Relatórios",
    id: "Laporan",
  }),
  settings: menuLabel({
    en: "Settings",
    de: "Einstellungen",
    pl: "Ustawienia",
    fr: "Paramètres",
    it: "Impostazioni",
    es: "Ajustes",
    sk: "Nastavenia",
    hi: "सेटिंग्स",
    pt: "Configurações",
    id: "Pengaturan",
  }),
  customers: menuLabel({
    en: "Customers",
    de: "Kunden",
    pl: "Klienci",
    fr: "Clients",
    it: "Clienti",
    es: "Clientes",
    sk: "Zákazníci",
    hi: "ग्राहक",
    pt: "Clientes",
    id: "Pelanggan",
  }),
  suppliers: menuLabel({
    en: "Suppliers",
    de: "Lieferanten",
    pl: "Dostawcy",
    fr: "Fournisseurs",
    it: "Fornitori",
    es: "Proveedores",
    sk: "Dodávatelia",
    hi: "सप्लायर",
    pt: "Fornecedores",
    id: "Pemasok",
  }),
  orders: menuLabel({
    en: "Orders",
    de: "Aufträge",
    pl: "Zamówienia",
    fr: "Commandes",
    it: "Ordini",
    es: "Pedidos",
    sk: "Objednávky",
    hi: "ऑर्डर",
    pt: "Pedidos",
    id: "Pesanan",
  }),
  products: menuLabel({
    en: "Products",
    de: "Produkte",
    pl: "Produkty",
    fr: "Produits",
    it: "Prodotti",
    es: "Productos",
    sk: "Produkty",
    hi: "प्रोडक्ट",
    pt: "Produtos",
    id: "Produk",
  }),
} as const;
