/**
 * Category definition for the Expenses module.
 * Employee expense reports: receipts, approval, posting and reimbursement.
 */

import type { CategoryDefinition } from "next-vibe/help-tool/category-types";
import { menuLabel } from "next-vibe/help-tool/menu-label";
import { UserPermissionRole } from "next-vibe/identity/roles/enum";

import { USER_ME_ALIAS } from "@/user/private/me/constants";

import { EXPENSE_REPORTS_ALIAS } from "./report/list/constants";
import {
  TRAVEL_ORDERS_ALIAS,
  VEHICLE_LOGBOOK_ALIAS,
} from "./travel/shared/endpoint-basics";

export const category: CategoryDefinition = {
  key: "expenses",
  job: "operations",
  space: "expenses",
  label: {
    "en-US": "Expenses and travel",
    "en-GLOBAL": "Expenses and travel",
    "de-DE": "Auslagen und Reisen",
    "pl-PL": "Wydatki i podróże",
    "fr-FR": "Frais et déplacements",
    "it-IT": "Spese e trasferte",
    "es-ES": "Gastos y viajes",
    "sk-SK": "Výdavky a cesty",
    "hi-IN": "खर्च और यात्रा",
    "pt-BR": "Despesas e viagens",
    "id-ID": "Pengeluaran dan perjalanan",
  },
  description: {
    "en-US": "Employee receipts, approval by the manager, posting and payback.",
    "en-GLOBAL":
      "Employee receipts, approval by the manager, posting and payback.",
    "de-DE":
      "Reiche Belege für privat bezahlte Ausgaben ein und sieh, wem die Firma noch Geld schuldet.",
    "pl-PL":
      "Paragony pracowników, akceptacja przełożonego, księgowanie i zwrot.",
    "fr-FR":
      "Justificatifs des salariés, validation du manager, comptabilisation et remboursement.",
    "it-IT":
      "Scontrini dei dipendenti, approvazione del responsabile, registrazione e rimborso.",
    "es-ES":
      "Tickets de los empleados, aprobación del responsable, contabilización y reembolso.",
    "sk-SK":
      "Doklady zamestnancov, schválenie nadriadeným, zaúčtovanie a preplatenie.",
    "hi-IN": "कर्मचारियों की रसीदें, मैनेजर की मंज़ूरी, बुकिंग और भुगतान वापसी।",
    "pt-BR":
      "Recibos dos funcionários, aprovação do gestor, lançamento e reembolso.",
    "id-ID":
      "Struk karyawan, persetujuan atasan, pembukuan, dan penggantian biaya.",
  },
  group: "business",
  icon: "banknote",
  order: 9,
  appHome: ["expense-reports"],
  launcher: { group: "money", order: 6 },
  landing: {
    destinations: [EXPENSE_REPORTS_ALIAS],
    destinationDescriptions: {
      [EXPENSE_REPORTS_ALIAS]: {
        "en-US": "Your reports, those to approve, to post and to pay back.",
        "en-GLOBAL": "Your reports, those to approve, to post and to pay back.",
        "de-DE":
          "Sieh, was auf deine Genehmigung wartet und wem die Firma noch Geld zurückzahlen muss.",
        "pl-PL":
          "Twoje rozliczenia oraz te do akceptacji, zaksięgowania i zwrotu.",
        "fr-FR":
          "Vos notes de frais et celles à valider, à comptabiliser ou à rembourser.",
        "it-IT":
          "Le tue note spese e quelle da approvare, registrare o rimborsare.",
        "es-ES":
          "Tus informes y los que quedan por aprobar, contabilizar o reembolsar.",
        "sk-SK":
          "Vaše vyúčtovania a tie, ktoré čakajú na schválenie, zaúčtovanie alebo preplatenie.",
        "hi-IN": "आपकी रिपोर्ट और वे जो मंज़ूरी, बुकिंग या भुगतान का इंतज़ार कर रही हैं।",
        "pt-BR":
          "Seus relatórios e os que aguardam aprovação, lançamento ou reembolso.",
        "id-ID":
          "Laporan Anda dan yang menunggu persetujuan, pembukuan, atau penggantian.",
      },
    },
  },
  defaultEntry: {
    [UserPermissionRole.ADMIN]: EXPENSE_REPORTS_ALIAS,
    [UserPermissionRole.CUSTOMER]: USER_ME_ALIAS,
    [UserPermissionRole.PUBLIC]: USER_ME_ALIAS,
  },
  subcategories: {
    appMenuExpenseReports: {
      icon: "banknote",
      order: 0,
      label: menuLabel({
        en: "Expense reports",
        de: "Auslagen",
        pl: "Rozliczenia wydatków",
        fr: "Notes de frais",
        it: "Note spese",
        es: "Informes de gastos",
        sk: "Výkazy výdavkov",
        hi: "खर्च रिपोर्ट",
        pt: "Relatórios de despesas",
        id: "Laporan pengeluaran",
      }),
      items: ["expense-reports"],
    },
    appMenuTravel: {
      icon: "map",
      order: 1,
      label: menuLabel({
        en: "Business trips",
        de: "Dienstreisen",
        pl: "Podróże służbowe",
        fr: "Déplacements",
        it: "Trasferte",
        es: "Viajes de trabajo",
        sk: "Pracovné cesty",
        hi: "व्यावसायिक यात्राएँ",
        pt: "Viagens a trabalho",
        id: "Perjalanan dinas",
      }),
      items: [TRAVEL_ORDERS_ALIAS],
    },
    appMenuLogbook: {
      icon: "navigation",
      order: 2,
      label: menuLabel({
        en: "Vehicle logbook",
        de: "Fahrtenbuch",
        pl: "Ewidencja przebiegu",
        fr: "Carnet de bord",
        it: "Libro di bordo",
        es: "Libro de ruta",
        sk: "Kniha jázd",
        hi: "गाड़ी की लॉगबुक",
        pt: "Diário de bordo",
        id: "Buku catatan kendaraan",
      }),
      items: [VEHICLE_LOGBOOK_ALIAS],
    },
    "Expenses: Travel": {
      icon: "map",
      order: 1,
      label: {
        "en-US": "Business trips and company cars",
        "en-GLOBAL": "Business trips and company cars",
        "de-DE": "Dienstreisen und Firmenwagen",
        "pl-PL": "Podróże służbowe i auta firmowe",
        "fr-FR": "Déplacements et véhicules de société",
        "it-IT": "Trasferte e auto aziendali",
        "es-ES": "Viajes de trabajo y coches de empresa",
        "sk-SK": "Pracovné cesty a služobné autá",
        "hi-IN": "व्यावसायिक यात्राएँ और कंपनी की कारें",
        "pt-BR": "Viagens a trabalho e carros da empresa",
        "id-ID": "Perjalanan dinas dan mobil perusahaan",
      },
    },
    "Expenses: Reports": {
      icon: "receipt",
      order: 0,
      label: {
        "en-US": "Expense reports",
        "en-GLOBAL": "Expense reports",
        "de-DE": "Auslagen",
        "pl-PL": "Rozliczenia wydatków",
        "fr-FR": "Notes de frais",
        "it-IT": "Note spese",
        "es-ES": "Informes de gastos",
        "sk-SK": "Vyúčtovania výdavkov",
        "hi-IN": "खर्च रिपोर्ट",
        "pt-BR": "Relatórios de despesas",
        "id-ID": "Laporan pengeluaran",
      },
    },
  },
};
