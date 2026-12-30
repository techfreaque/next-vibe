import type { CategoryDefinition } from "next-vibe/help-tool/category-types";
import { menuLabel } from "next-vibe/help-tool/menu-label";
import { UserPermissionRole } from "next-vibe/identity/roles/enum";

import { USER_ME_ALIAS } from "@/user/private/me/constants";

const statements = "finance-payroll-import-list";

export const category: CategoryDefinition = {
  key: "payroll",
  label: menuLabel({
    en: "Payroll",
    de: "Lohn",
    pl: "Płace",
    fr: "Paie",
    it: "Paghe",
    es: "Nóminas",
    sk: "Mzdy",
    hi: "वेतन",
    pt: "Folha salarial",
    id: "Penggajian",
  }),
  description: menuLabel({
    en: "Bring in payroll statements and check what each person costs and what to pay.",
    de: "Übernimm Lohnabrechnungen und sieh, was jede Person kostet und welche Zahlungen anfallen.",
    pl: "Wczytaj listę płac i sprawdź koszty każdej osoby oraz kwoty do zapłaty.",
    fr: "Importe les relevés de paie et vérifie le coût par personne et les montants à verser.",
    it: "Carica i prospetti paga e verifica il costo per persona e gli importi da versare.",
    es: "Carga las nóminas y consulta el coste por persona y los importes que debes pagar.",
    sk: "Načítaj mzdové výkazy a pozri si náklady na každého človeka aj sumy na úhradu.",
    hi: "वेतन विवरण जोड़ें और हर व्यक्ति का खर्च और भुगतान की रकमें देखें।",
    pt: "Carregue a folha e confira o custo por pessoa e os valores a pagar.",
    id: "Muat daftar gaji dan lihat biaya per orang serta jumlah yang harus dibayarkan.",
  }),
  group: "business",
  icon: "banknote",
  order: 10,
  job: "close-month",
  defaultEntry: {
    [UserPermissionRole.ADMIN]: statements,
    [UserPermissionRole.CUSTOMER]: statements,
    [UserPermissionRole.PUBLIC]: USER_ME_ALIAS,
  },
  appHome: [statements],
  launcher: { group: "team", order: 2 },
  landing: { destinations: [statements] },
};
