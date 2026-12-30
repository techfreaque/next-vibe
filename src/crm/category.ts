/**
 * Category definition for the CRM app.
 * A company's own sales pipeline: opportunities by stage, planned
 * activities, quotes from deals and the pipeline analysis.
 */

import type { CategoryDefinition } from "next-vibe/help-tool/category-types";
import { appMenuWords, menuLabel } from "next-vibe/help-tool/menu-label";
import { UserPermissionRole } from "next-vibe/identity/roles/enum";

import { SUPPORT_TICKETS_ADMIN_ALIAS } from "@/contact/tickets/constants";
import { CRM_ACTIVITIES_ALIAS } from "@/crm/activity/list/constants";
import { CRM_PIPELINE_ALIAS } from "@/crm/opportunity/list/constants";
import { USER_ME_ALIAS } from "@/user/private/me/constants";

export const category: CategoryDefinition = {
  key: "crm",
  job: "get-paid",
  space: "crm",
  label: {
    "en-US": "Prospects",
    "en-GLOBAL": "Prospects",
    "de-DE": "Interessenten",
    "pl-PL": "Potencjalni klienci",
    "fr-FR": "Clients potentiels",
    "it-IT": "Potenziali clienti",
    "es-ES": "Posibles clientes",
    "sk-SK": "Záujemcovia",
    "hi-IN": "संभावित ग्राहक",
    "pt-BR": "Possíveis clientes",
    "id-ID": "Calon pelanggan",
  },
  description: {
    "en-US":
      "Track every deal from first contact to signed quote. See what is due today.",
    "en-GLOBAL":
      "Track every deal from first contact to signed quote. See what is due today.",
    "de-DE": "Halte Anfragen fest und sieh, wen du heute anrufen solltest.",
    "pl-PL":
      "Prowadź każdą szansę sprzedaży od pierwszego kontaktu do przyjętej oferty. Widzisz, co jest na dziś.",
    "fr-FR":
      "Suivez chaque affaire du premier contact au devis signé. Voyez ce qui est à faire aujourd'hui.",
    "it-IT":
      "Segua ogni trattativa dal primo contatto al preventivo firmato. Veda cosa c'è da fare oggi.",
    "es-ES":
      "Siga cada oportunidad desde el primer contacto hasta el presupuesto aceptado. Vea qué toca hoy.",
    "sk-SK":
      "Sledujte každý obchod od prvého kontaktu po prijatú ponuku. Vidíte, čo je na dnes.",
    "hi-IN": "हर डील को पहले संपर्क से मंज़ूर कोटेशन तक ट्रैक करें। देखें आज क्या करना है।",
    "pt-BR":
      "Acompanhe cada negócio do primeiro contato ao orçamento aceito. Veja o que vence hoje.",
    "id-ID":
      "Pantau setiap peluang dari kontak pertama sampai penawaran disetujui. Lihat tugas hari ini.",
  },
  group: "business",
  icon: "filter",
  order: 4,
  appHome: ["crm-pipeline-report"],
  launcher: { group: "customers", order: 2 },
  createActions: ["crm-opportunity-create"],
  landing: {
    destinations: [
      CRM_PIPELINE_ALIAS,
      CRM_ACTIVITIES_ALIAS,
      "crm-pipeline-report",
      SUPPORT_TICKETS_ADMIN_ALIAS,
    ],
    actions: ["crm-opportunity-create"],
    destinationDescriptions: {
      [CRM_PIPELINE_ALIAS]: {
        "en-US": "Open deals by stage with expected and weighted revenue.",
        "en-GLOBAL": "Open deals by stage with expected and weighted revenue.",
        "de-DE": "Offene Anfragen nach Phase und möglicher Auftragssumme.",
        "pl-PL":
          "Otwarte szanse według etapu z oczekiwanym i ważonym przychodem.",
        "fr-FR": "Affaires en cours par étape, avec revenu attendu et pondéré.",
        "it-IT": "Trattative aperte per fase con ricavo atteso e ponderato.",
        "es-ES":
          "Oportunidades abiertas por etapa con ingreso esperado y ponderado.",
        "sk-SK": "Otvorené obchody podľa fázy s očakávaným a váženým výnosom.",
        "hi-IN": "स्टेज के हिसाब से खुली डील, अनुमानित और वेटेड रेवेन्यू के साथ।",
        "pt-BR": "Negócios abertos por etapa com receita esperada e ponderada.",
        "id-ID":
          "Peluang terbuka per tahap dengan pendapatan perkiraan dan tertimbang.",
      },
      [CRM_ACTIVITIES_ALIAS]: {
        "en-US": "Calls, emails, meetings and to-dos, overdue first.",
        "en-GLOBAL": "Calls, emails, meetings and to-dos, overdue first.",
        "de-DE": "Anrufe, E-Mails, Termine und Aufgaben, Überfälliges zuerst.",
        "pl-PL": "Telefony, e-maile, spotkania i zadania, zaległe na górze.",
        "fr-FR":
          "Appels, e-mails, rendez-vous et tâches, les retards en premier.",
        "it-IT": "Chiamate, email, riunioni e attività, prima quelle scadute.",
        "es-ES": "Llamadas, correos, reuniones y tareas, primero las vencidas.",
        "sk-SK": "Hovory, e-maily, stretnutia a úlohy, najprv tie po termíne.",
        "hi-IN": "कॉल, ईमेल, मीटिंग और टू-डू, पहले वे जो लेट हैं।",
        "pt-BR": "Ligações, e-mails, reuniões e tarefas, atrasadas primeiro.",
        "id-ID":
          "Panggilan, email, rapat, dan tugas, yang terlambat lebih dulu.",
      },
      "crm-pipeline-report": {
        "en-US": "Win rate, days to win and pipeline per salesperson.",
        "en-GLOBAL": "Win rate, days to win and pipeline per salesperson.",
        "de-DE":
          "Sieh, wie viele Anfragen zu Aufträgen werden und wie lange das dauert.",
        "pl-PL": "Skuteczność, dni do wygranej i lejek dla każdego handlowca.",
        "fr-FR":
          "Taux de transformation, délai de signature et pipeline par commercial.",
        "it-IT":
          "Tasso di chiusura, giorni alla firma e pipeline per venditore.",
        "es-ES": "Tasa de cierre, días hasta ganar y embudo por comercial.",
        "sk-SK": "Úspešnosť, dni do uzavretia a lievik pre každého obchodníka.",
        "hi-IN": "विन रेट, डील जीतने में लगे दिन और हर सेल्सपर्सन की पाइपलाइन।",
        "pt-BR": "Taxa de conversão, dias até fechar e funil por vendedor.",
        "id-ID":
          "Tingkat menang, hari sampai menang, dan pipeline per tenaga penjual.",
      },
    },
  },
  defaultEntry: {
    [UserPermissionRole.ADMIN]: CRM_PIPELINE_ALIAS,
    [UserPermissionRole.CUSTOMER]: CRM_PIPELINE_ALIAS,
    [UserPermissionRole.PUBLIC]: USER_ME_ALIAS,
  },
  subcategories: {
    appMenuPipeline: {
      icon: "filter",
      order: 0,
      label: menuLabel({
        en: "Pipeline",
        de: "Anfragen",
        pl: "Lejek",
        fr: "Pipeline",
        it: "Pipeline",
        es: "Embudo",
        sk: "Obchodné príležitosti",
        hi: "पाइपलाइन",
        pt: "Funil",
        id: "Pipeline",
      }),
      items: ["crm-pipeline"],
    },
    appMenuActivities: {
      icon: "calendar",
      order: 1,
      label: menuLabel({
        en: "Activities",
        de: "Aufgaben",
        pl: "Działania",
        fr: "Activités",
        it: "Attività",
        es: "Actividades",
        sk: "Aktivity",
        hi: "गतिविधियाँ",
        pt: "Atividades",
        id: "Aktivitas",
      }),
      items: [CRM_ACTIVITIES_ALIAS],
    },
    appMenuReports: {
      icon: "bar-chart-2",
      order: 2,
      label: appMenuWords.reports,
      items: ["crm-pipeline-report"],
    },
    appMenuSettings: {
      icon: "settings",
      order: 3,
      label: appMenuWords.settings,
      items: [
        {
          alias: "crm-stages",
          label: menuLabel({
            en: "Pipeline stages",
            de: "Phasen",
            pl: "Etapy",
            fr: "Étapes",
            it: "Fasi",
            es: "Etapas",
            sk: "Fázy",
            hi: "पाइपलाइन स्टेज",
            pt: "Etapas",
            id: "Tahapan",
          }),
        },
      ],
    },
    "CRM: Pipeline": {
      icon: "target",
      order: 0,
      label: {
        "en-US": "Pipeline",
        "en-GLOBAL": "Pipeline",
        "de-DE": "Anfragen",
        "pl-PL": "Lejek sprzedaży",
        "fr-FR": "Pipeline",
        "it-IT": "Pipeline",
        "es-ES": "Embudo",
        "sk-SK": "Lievik predaja",
        "hi-IN": "पाइपलाइन",
        "pt-BR": "Funil",
        "id-ID": "Pipeline",
      },
    },
    "CRM: Activities": {
      icon: "calendar",
      order: 1,
      label: {
        "en-US": "Activities",
        "en-GLOBAL": "Activities",
        "de-DE": "Aufgaben",
        "pl-PL": "Działania",
        "fr-FR": "Activités",
        "it-IT": "Attività",
        "es-ES": "Actividades",
        "sk-SK": "Aktivity",
        "hi-IN": "एक्टिविटी",
        "pt-BR": "Atividades",
        "id-ID": "Aktivitas",
      },
    },
    "CRM: Reporting": {
      icon: "bar-chart-3",
      order: 2,
      label: {
        "en-US": "Reporting",
        "en-GLOBAL": "Reporting",
        "de-DE": "Auswertung",
        "pl-PL": "Raporty",
        "fr-FR": "Analyse",
        "it-IT": "Analisi",
        "es-ES": "Informes",
        "sk-SK": "Prehľady",
        "hi-IN": "रिपोर्ट",
        "pt-BR": "Relatórios",
        "id-ID": "Laporan",
      },
    },
    "CRM: Configuration": {
      icon: "settings",
      order: 3,
      label: {
        "en-US": "Configuration",
        "en-GLOBAL": "Configuration",
        "de-DE": "Einstellungen",
        "pl-PL": "Ustawienia",
        "fr-FR": "Configuration",
        "it-IT": "Configurazione",
        "es-ES": "Configuración",
        "sk-SK": "Nastavenia",
        "hi-IN": "सेटिंग्स",
        "pt-BR": "Configuração",
        "id-ID": "Pengaturan",
      },
    },
  },
};
