import type { CategoryDefinition } from "next-vibe/help-tool/category-types";
import { menuLabel } from "next-vibe/help-tool/menu-label";
import { UserPermissionRole } from "next-vibe/identity/roles/enum";

const label = menuLabel({
  en: "Contracts",
  de: "Verträge",
  pl: "Umowy",
  fr: "Contrats",
  it: "Contratti",
  es: "Contratos",
  sk: "Zmluvy",
  hi: "अनुबंध",
  pt: "Contratos",
  id: "Kontrak",
});

export const category: CategoryDefinition = {
  key: "contracts",
  job: "pay-bills",
  space: "contracts",
  label,
  description: menuLabel({
    en: "Record contracts, see notice deadlines and check monthly costs.",
    de: "Erfasse deine Verträge und sieh, bis wann du kündigen kannst und was du im Monat zahlst.",
    pl: "Zapisuj umowy, sprawdzaj terminy wypowiedzenia i miesięczne koszty.",
    fr: "Enregistre tes contrats et consulte les délais de résiliation et les coûts mensuels.",
    it: "Registra i contratti e consulta le scadenze di disdetta e i costi mensili.",
    es: "Registra tus contratos y consulta los plazos de cancelación y los costes mensuales.",
    sk: "Zapíš si zmluvy a pozri si termíny výpovede a mesačné náklady.",
    hi: "अनुबंध दर्ज करें और सूचना देने की आखिरी तारीख व हर महीने का खर्च देखें।",
    pt: "Regista os contratos e consulta os prazos de rescisão e os custos mensais.",
    id: "Catat kontrak, lihat batas pemberitahuan pengakhiran dan biaya bulanan.",
  }),
  group: "business",
  icon: "handshake",
  order: 8,
  appHome: ["contracts"],
  defaultEntry: {
    [UserPermissionRole.ADMIN]: "contracts",
    [UserPermissionRole.CUSTOMER]: "contracts",
    [UserPermissionRole.PUBLIC]: "user-me",
  },
  launcher: { group: "operations", order: 1.5 },
  createActions: ["contracts_create_POST"],
  subcategories: {
    appMenuContracts: {
      icon: "handshake",
      order: 0,
      label,
      items: ["contracts"],
    },
  },
};
