/**
 * Category definition for the Projects app.
 * Projects per customer, task boards, timesheets and invoicing of hours.
 */

import type { CategoryDefinition } from "next-vibe/help-tool/category-types";
import { menuLabel } from "next-vibe/help-tool/menu-label";
import { UserPermissionRole } from "next-vibe/identity/roles/enum";

import { USER_ME_ALIAS } from "@/user/private/me/constants";

import { PROJECTS_LIST_ALIAS } from "./project/list/constants";
import { PROJECTS_TASKS_ALIAS } from "./task/list/constants";
import { PROJECTS_TIMESHEETS_ALIAS } from "./timesheet/list/constants";

export const category: CategoryDefinition = {
  key: "projects",
  job: "get-paid",
  space: "projects",
  label: {
    "en-US": "Projects",
    "en-GLOBAL": "Projects",
    "de-DE": "Projekte",
    "pl-PL": "Projekty",
    "fr-FR": "Projets",
    "it-IT": "Progetti",
    "es-ES": "Proyectos",
    "sk-SK": "Projekty",
    "hi-IN": "प्रोजेक्ट",
    "pt-BR": "Projetos",
    "id-ID": "Proyek",
  },
  description: {
    "en-US": "Projects, task boards, timesheets and invoicing of hours.",
    "en-GLOBAL": "Projects, task boards, timesheets and invoicing of hours.",
    "de-DE":
      "Plane Projekte, verteile Aufgaben und halte fest, wie lange du gearbeitet hast.",
    "pl-PL": "Projekty, tablice zadań, ewidencja czasu i fakturowanie godzin.",
    "fr-FR":
      "Projets, tableaux de tâches, feuilles de temps et facturation des heures.",
    "it-IT": "Progetti, bacheche attività, fogli ore e fatturazione delle ore.",
    "es-ES":
      "Proyectos, tableros de tareas, partes de horas y facturación de horas.",
    "sk-SK": "Projekty, nástenky úloh, výkazy práce a fakturácia hodín.",
    "hi-IN": "प्रोजेक्ट, टास्क बोर्ड, टाइमशीट और घंटों की बिलिंग।",
    "pt-BR":
      "Projetos, quadros de tarefas, apontamento de horas e faturamento de horas.",
    "id-ID": "Proyek, papan tugas, timesheet, dan penagihan jam kerja.",
  },
  group: "business",
  icon: "folder-tree",
  order: 10,
  appHome: ["projects"],
  launcher: { group: "operations", order: 4 },
  createActions: [
    "projects_project_create_POST",
    "projects_task_create_POST",
    "projects_timesheet_create_POST",
  ],
  landing: {
    destinations: [
      PROJECTS_LIST_ALIAS,
      PROJECTS_TASKS_ALIAS,
      PROJECTS_TIMESHEETS_ALIAS,
    ],
    actions: ["projects_timesheet_create_POST", "projects_project_create_POST"],
    destinationDescriptions: {
      [PROJECTS_LIST_ALIAS]: {
        "en-US":
          "Every customer project with hours, budget and what is left to bill.",
        "en-GLOBAL":
          "Every customer project with hours, budget and what is left to bill.",
        "de-DE":
          "Sieh geplante und erfasste Stunden und welche Beträge noch auf eine Rechnung gehören.",
        "pl-PL":
          "Wszystkie projekty klientów z godzinami, budżetem i kwotą do zafakturowania.",
        "fr-FR":
          "Tous les projets clients avec heures, budget et reste à facturer.",
        "it-IT":
          "Tutti i progetti cliente con ore, budget e importo da fatturare.",
        "es-ES":
          "Todos los proyectos de clientes con horas, presupuesto y lo pendiente de facturar.",
        "sk-SK":
          "Všetky zákaznícke projekty s hodinami, rozpočtom a sumou na fakturáciu.",
        "hi-IN": "हर ग्राहक प्रोजेक्ट, घंटे, बजट और बिल करने के लिए बची रकम के साथ।",
        "pt-BR":
          "Todos os projetos de clientes com horas, orçamento e o que falta faturar.",
        "id-ID":
          "Semua proyek pelanggan dengan jam, anggaran, dan sisa yang belum ditagih.",
      },
      [PROJECTS_TASKS_ALIAS]: {
        "en-US": "Tasks by stage on a board, or by deadline on a calendar.",
        "en-GLOBAL": "Tasks by stage on a board, or by deadline on a calendar.",
        "de-DE": "Sieh Aufgaben nach Phase oder nach Termin im Kalender.",
        "pl-PL":
          "Zadania według etapu na tablicy lub według terminu w kalendarzu.",
        "fr-FR":
          "Les tâches par étape sur un tableau, ou par échéance sur un calendrier.",
        "it-IT":
          "Attività per fase su una bacheca o per scadenza su un calendario.",
        "es-ES":
          "Tareas por etapa en un tablero o por fecha límite en un calendario.",
        "sk-SK":
          "Úlohy podľa fázy na nástenke alebo podľa termínu v kalendári.",
        "hi-IN": "टास्क बोर्ड पर स्टेज के हिसाब से, या कैलेंडर पर डेडलाइन के हिसाब से।",
        "pt-BR":
          "Tarefas por etapa em um quadro, ou por prazo em um calendário.",
        "id-ID": "Tugas per tahap di papan, atau per tenggat di kalender.",
      },
      [PROJECTS_TIMESHEETS_ALIAS]: {
        "en-US": "Hours logged this week, yours, or still to invoice.",
        "en-GLOBAL": "Hours logged this week, yours, or still to invoice.",
        "de-DE":
          "Erfasste Stunden dieser Woche, deine eigenen oder noch abzurechnende.",
        "pl-PL":
          "Godziny z tego tygodnia, twoje własne lub jeszcze do zafakturowania.",
        "fr-FR":
          "Les heures saisies cette semaine, les vôtres, ou celles à facturer.",
        "it-IT":
          "Consulta le ore registrate questa settimana, le tue o quelle ancora da fatturare.",
        "es-ES":
          "Consulta las horas de esta semana, tus horas o las que quedan por facturar.",
        "sk-SK":
          "Hodiny zapísané tento týždeň, vaše vlastné alebo ešte nevyfakturované.",
        "hi-IN": "इस हफ्ते के घंटे, आपके अपने, या जिनका बिल अभी बनना है।",
        "pt-BR":
          "Horas lançadas nesta semana, as suas ou as que faltam faturar.",
        "id-ID":
          "Jam yang dicatat minggu ini, milik Anda, atau yang belum ditagih.",
      },
    },
  },
  defaultEntry: {
    [UserPermissionRole.ADMIN]: PROJECTS_LIST_ALIAS,
    [UserPermissionRole.CUSTOMER]: USER_ME_ALIAS,
    [UserPermissionRole.PUBLIC]: USER_ME_ALIAS,
  },
  subcategories: {
    appMenuProjects: {
      icon: "folder-tree",
      order: 0,
      label: menuLabel({
        en: "Projects",
        de: "Projekte",
        pl: "Projekty",
        fr: "Projets",
        it: "Progetti",
        es: "Proyectos",
        sk: "Projekty",
        hi: "प्रोजेक्ट",
        pt: "Projetos",
        id: "Proyek",
      }),
      items: ["projects"],
    },
    appMenuTasks: {
      icon: "square-check",
      order: 1,
      label: menuLabel({
        en: "Tasks",
        de: "Aufgaben",
        pl: "Zadania",
        fr: "Tâches",
        it: "Attività",
        es: "Tareas",
        sk: "Úlohy",
        hi: "टास्क",
        pt: "Tarefas",
        id: "Tugas",
      }),
      items: ["projects-tasks"],
    },
    appMenuWeekPlan: {
      icon: "calendar",
      order: 2,
      label: menuLabel({
        en: "Weekly plan",
        de: "Wochenplan",
        pl: "Plan tygodnia",
        fr: "Planning hebdomadaire",
        it: "Piano settimanale",
        es: "Plan semanal",
        sk: "Týždenný plán",
        hi: "साप्ताहिक योजना",
        pt: "Plano semanal",
        id: "Rencana mingguan",
      }),
      items: ["week-plan"],
    },
    appMenuTimesheets: {
      icon: "clock",
      order: 3,
      label: menuLabel({
        en: "Timesheets",
        de: "Zeiterfassung",
        pl: "Karty czasu pracy",
        fr: "Feuilles de temps",
        it: "Fogli ore",
        es: "Partes de horas",
        sk: "Výkazy práce",
        hi: "टाइमशीट",
        pt: "Planilhas de horas",
        id: "Lembar waktu",
      }),
      items: ["timesheets"],
    },
    "Projects: Projects": {
      icon: "briefcase",
      order: 0,
      label: {
        "en-US": "Projects",
        "en-GLOBAL": "Projects",
        "de-DE": "Projekte",
        "pl-PL": "Projekty",
        "fr-FR": "Projets",
        "it-IT": "Progetti",
        "es-ES": "Proyectos",
        "sk-SK": "Projekty",
        "hi-IN": "प्रोजेक्ट",
        "pt-BR": "Projetos",
        "id-ID": "Proyek",
      },
    },
    "Projects: Tasks": {
      icon: "square-check",
      order: 1,
      label: {
        "en-US": "Tasks",
        "en-GLOBAL": "Tasks",
        "de-DE": "Aufgaben",
        "pl-PL": "Zadania",
        "fr-FR": "Tâches",
        "it-IT": "Attività",
        "es-ES": "Tareas",
        "sk-SK": "Úlohy",
        "hi-IN": "टास्क",
        "pt-BR": "Tarefas",
        "id-ID": "Tugas",
      },
    },
    "Projects: Timesheets": {
      icon: "clock",
      order: 2,
      label: {
        "en-US": "Timesheets",
        "en-GLOBAL": "Timesheets",
        "de-DE": "Zeiterfassung",
        "pl-PL": "Ewidencja czasu",
        "fr-FR": "Feuilles de temps",
        "it-IT": "Fogli ore",
        "es-ES": "Partes de horas",
        "sk-SK": "Výkazy práce",
        "hi-IN": "टाइमशीट",
        "pt-BR": "Apontamento de horas",
        "id-ID": "Timesheet",
      },
    },
  },
};
