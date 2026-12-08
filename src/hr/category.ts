/**
 * Category definition for the Employees (HR) module.
 * Employee directory, departments and time off with balances and approval.
 */

import type { CategoryDefinition } from "next-vibe/help-tool/category-types";
import { UserPermissionRole } from "next-vibe/identity/roles/enum";

import { USER_ME_ALIAS } from "@/user/private/me/constants";

import { HR_DEPARTMENTS_ALIAS } from "./department/list/constants";
import { HR_EMPLOYEES_ALIAS } from "./employee/list/constants";
import { HR_TIME_OFF_ALIAS } from "./time-off/request/list/constants";

export const category: CategoryDefinition = {
  key: "hr",
  job: "operations",
  space: "hr",
  label: {
    "en-US": "Employees",
    "en-GLOBAL": "Employees",
    "de-DE": "Mitarbeiter",
    "pl-PL": "Pracownicy",
    "fr-FR": "Employés",
    "it-IT": "Dipendenti",
    "es-ES": "Empleados",
    "sk-SK": "Zamestnanci",
    "hi-IN": "कर्मचारी",
    "pt-BR": "Funcionários",
    "id-ID": "Karyawan",
  },
  description: {
    "en-US": "Employees, departments and time off with approval.",
    "en-GLOBAL": "Employees, departments and time off with approval.",
    "de-DE": "Mitarbeiter, Abteilungen und Urlaub mit Freigabe.",
    "pl-PL": "Pracownicy, działy i urlopy z akceptacją.",
    "fr-FR": "Salariés, services et congés avec validation.",
    "it-IT": "Dipendenti, reparti e ferie con approvazione.",
    "es-ES": "Empleados, departamentos y ausencias con aprobación.",
    "sk-SK": "Zamestnanci, oddelenia a dovolenky so schvaľovaním.",
    "hi-IN": "कर्मचारी, विभाग और छुट्टी, मंज़ूरी के साथ।",
    "pt-BR": "Funcionários, departamentos e férias com aprovação.",
    "id-ID": "Karyawan, departemen, dan cuti dengan persetujuan.",
  },
  group: "business",
  icon: "user-check",
  order: 38,
  createActions: [
    "hr_employee_create_POST",
    "hr_time-off_request_create_POST",
    "hr_department_create_POST",
  ],
  landing: {
    destinations: [
      HR_EMPLOYEES_ALIAS,
      HR_TIME_OFF_ALIAS,
      HR_DEPARTMENTS_ALIAS,
      "hr-time-off-balance",
    ],
    actions: ["hr_employee_create_POST", "hr_time-off_request_create_POST"],
    destinationDescriptions: {
      [HR_EMPLOYEES_ALIAS]: {
        "en-US": "Everyone who works for you, by department.",
        "en-GLOBAL": "Everyone who works for you, by department.",
        "de-DE": "Alle, die für Sie arbeiten, nach Abteilung.",
        "pl-PL": "Wszyscy, którzy dla ciebie pracują, według działów.",
        "fr-FR": "Toutes les personnes qui travaillent pour vous, par service.",
        "it-IT": "Tutte le persone che lavorano per lei, per reparto.",
        "es-ES":
          "Todas las personas que trabajan para usted, por departamento.",
        "sk-SK": "Všetci, ktorí pre vás pracujú, podľa oddelení.",
        "hi-IN": "आपके लिए काम करने वाले सभी लोग, विभाग के हिसाब से।",
        "pt-BR": "Todos que trabalham para você, por departamento.",
        "id-ID": "Semua orang yang bekerja untuk Anda, per departemen.",
      },
      [HR_TIME_OFF_ALIAS]: {
        "en-US": "Requests to approve, on a list or a calendar.",
        "en-GLOBAL": "Requests to approve, on a list or a calendar.",
        "de-DE": "Urlaubsanträge zum Freigeben, als Liste oder Kalender.",
        "pl-PL": "Wnioski urlopowe do akceptacji, na liście lub w kalendarzu.",
        "fr-FR": "Demandes de congé à valider, en liste ou en calendrier.",
        "it-IT": "Richieste di ferie da approvare, in elenco o a calendario.",
        "es-ES": "Solicitudes por aprobar, en lista o en calendario.",
        "sk-SK":
          "Žiadosti o dovolenku na schválenie, v zozname alebo kalendári.",
        "hi-IN": "मंज़ूरी के लिए छुट्टी की रिक्वेस्ट, लिस्ट या कैलेंडर में।",
        "pt-BR": "Pedidos para aprovar, em lista ou calendário.",
        "id-ID": "Pengajuan cuti untuk disetujui, dalam daftar atau kalender.",
      },
      [HR_DEPARTMENTS_ALIAS]: {
        "en-US": "How the company is organised, with heads and headcount.",
        "en-GLOBAL": "How the company is organised, with heads and headcount.",
        "de-DE": "Wie das Unternehmen aufgebaut ist, mit Leitung und Köpfen.",
        "pl-PL": "Struktura firmy z kierownikami i liczbą osób.",
        "fr-FR":
          "L'organisation de l'entreprise, avec responsables et effectifs.",
        "it-IT": "L'organizzazione dell'azienda, con responsabili e organico.",
        "es-ES": "Cómo se organiza la empresa, con responsables y plantilla.",
        "sk-SK": "Štruktúra firmy s vedúcimi a počtom ľudí.",
        "hi-IN": "कंपनी का ढांचा, हेड और लोगों की संख्या के साथ।",
        "pt-BR": "Como a empresa se organiza, com gestores e equipe.",
        "id-ID": "Struktur perusahaan, dengan kepala dan jumlah orang.",
      },
      "hr-time-off-balance": {
        "en-US": "Days off left per employee for the year.",
        "en-GLOBAL": "Days off left per employee for the year.",
        "de-DE": "Resturlaub je Mitarbeiter für das Jahr.",
        "pl-PL": "Pozostały urlop każdego pracownika w tym roku.",
        "fr-FR": "Solde de congés de chaque salarié pour l'année.",
        "it-IT": "Ferie residue di ogni dipendente per l'anno.",
        "es-ES": "Días libres que le quedan a cada empleado este año.",
        "sk-SK": "Zostávajúca dovolenka každého zamestnanca na rok.",
        "hi-IN": "हर कर्मचारी की इस साल बची छुट्टियाँ।",
        "pt-BR": "Saldo de férias de cada funcionário no ano.",
        "id-ID": "Sisa cuti tiap karyawan untuk tahun ini.",
      },
    },
  },
  defaultEntry: {
    [UserPermissionRole.ADMIN]: HR_EMPLOYEES_ALIAS,
    [UserPermissionRole.CUSTOMER]: USER_ME_ALIAS,
    [UserPermissionRole.PUBLIC]: USER_ME_ALIAS,
  },
  subcategories: {
    "HR: Employees": {
      icon: "users",
      order: 0,
      label: {
        "en-US": "Employees",
        "en-GLOBAL": "Employees",
        "de-DE": "Mitarbeiter",
        "pl-PL": "Pracownicy",
        "fr-FR": "Salariés",
        "it-IT": "Dipendenti",
        "es-ES": "Empleados",
        "sk-SK": "Zamestnanci",
        "hi-IN": "कर्मचारी",
        "pt-BR": "Funcionários",
        "id-ID": "Karyawan",
      },
    },
    "HR: Time off": {
      icon: "calendar",
      order: 1,
      label: {
        "en-US": "Time off",
        "en-GLOBAL": "Time off",
        "de-DE": "Abwesenheiten",
        "pl-PL": "Urlopy",
        "fr-FR": "Congés",
        "it-IT": "Ferie e permessi",
        "es-ES": "Ausencias",
        "sk-SK": "Dovolenky",
        "hi-IN": "छुट्टी",
        "pt-BR": "Férias e ausências",
        "id-ID": "Cuti",
      },
    },
    "HR: Departments": {
      icon: "network",
      order: 2,
      label: {
        "en-US": "Departments",
        "en-GLOBAL": "Departments",
        "de-DE": "Abteilungen",
        "pl-PL": "Działy",
        "fr-FR": "Services",
        "it-IT": "Reparti",
        "es-ES": "Departamentos",
        "sk-SK": "Oddelenia",
        "hi-IN": "विभाग",
        "pt-BR": "Departamentos",
        "id-ID": "Departemen",
      },
    },
    "HR: Configuration": {
      icon: "list",
      order: 3,
      label: {
        "en-US": "Configuration",
        "en-GLOBAL": "Configuration",
        "de-DE": "Einstellungen",
        "pl-PL": "Konfiguracja",
        "fr-FR": "Configuration",
        "it-IT": "Configurazione",
        "es-ES": "Configuración",
        "sk-SK": "Nastavenia",
        "hi-IN": "सेटिंग",
        "pt-BR": "Configuração",
        "id-ID": "Pengaturan",
      },
    },
  },
};
