/**
 * Category definition for the Companies module.
 * Covers company profiles, onboarding, and member management.
 */

import type { CategoryDefinition } from "next-vibe/help-tool/category-types";
import { UserPermissionRole } from "next-vibe/identity/roles/enum";

import { COMPANIES_LIST_ALIAS } from "@/companies/list/constants";
import { USER_ME_ALIAS } from "@/user/private/me/constants";

export const category: CategoryDefinition = {
  key: "companies",
  searchTerms: {
    companies_companyId_get_GET: {
      en: [
        "company profile",
        "company address",
        "company details",
        "business address",
        "legal name",
        "vat number",
        "tax number",
      ],
      de: [
        "unternehmensprofil",
        "firmenprofil",
        "firmenadresse",
        "unternehmensadresse",
        "firmendaten",
        "stammdaten",
        "steuernummer",
        "ust-idnr",
      ],
      pl: ["profil firmy", "adres firmy", "dane firmy", "nip"],
      es: [
        "perfil de la empresa",
        "dirección de la empresa",
        "datos de la empresa",
        "nif",
      ],
      fr: [
        "profil de l'entreprise",
        "adresse de l'entreprise",
        "données de l'entreprise",
        "numéro de tva",
      ],
      it: [
        "profilo aziendale",
        "indirizzo dell'azienda",
        "dati aziendali",
        "partita iva",
      ],
      sk: ["profil firmy", "adresa firmy", "údaje o firme", "ičo", "dič"],
      hi: ["कंपनी प्रोफ़ाइल", "कंपनी का पता", "कंपनी का ब्योरा", "टैक्स नंबर"],
      pt: [
        "perfil da empresa",
        "endereço da empresa",
        "dados da empresa",
        "cnpj",
      ],
      id: ["profil perusahaan", "alamat perusahaan", "data perusahaan", "npwp"],
    },
    "company-members-list": {
      en: ["team", "permissions", "roles", "invite a colleague", "access"],
      de: [
        "team",
        "berechtigungen",
        "rollen",
        "kollegen einladen",
        "zugriffsrechte",
        "benutzer",
      ],
      pl: ["zespół", "uprawnienia", "role", "zaproś współpracownika"],
      es: ["equipo", "permisos", "roles", "invitar a un compañero"],
      fr: ["équipe", "autorisations", "rôles", "inviter un collègue"],
      it: ["team", "autorizzazioni", "ruoli", "invita un collega"],
      sk: ["tím", "oprávnenia", "roly", "pozvať kolegu"],
      hi: ["टीम", "अनुमतियाँ", "रोल", "सहकर्मी को बुलाएँ"],
      pt: ["equipe", "permissões", "funções", "convidar um colega"],
      id: ["tim", "izin", "peran", "undang rekan kerja"],
    },
  },
  mergeInto: "accountSettings",
  job: "operations",
  space: "companies",
  label: {
    "en-US": "Companies",
    "en-GLOBAL": "Companies",
    "de-DE": "Unternehmen",
    "pl-PL": "Firmy",
    "fr-FR": "Entreprises",
    "it-IT": "Aziende",
    "es-ES": "Empresas",
    "sk-SK": "Firmy",
    "hi-IN": "कंपनियाँ",
    "pt-BR": "Empresas",
    "id-ID": "Perusahaan",
  },
  description: {
    "en-US": "Manage legal entities, company settings and team access.",
    "de-DE": "Verwalte Rechtsträger, Firmeneinstellungen und Zugriffsrechte.",
    "pl-PL": "Zarządzaj firmami, ich ustawieniami i dostępem zespołu.",
    "fr-FR": "Gérez les sociétés, leurs paramètres et les accès des équipes.",
    "it-IT":
      "Gestisci le aziende, le loro impostazioni e gli accessi del team.",
    "es-ES": "Gestiona las empresas, su configuración y el acceso del equipo.",
    "sk-SK": "Spravujte firmy, ich nastavenia a prístupy členov tímu.",
    "hi-IN": "कानूनी इकाइयाँ, कंपनी सेटिंग्स और टीम एक्सेस मैनेज करें।",
    "pt-BR":
      "Gerencie pessoas jurídicas, configurações das empresas e permissões da equipe.",
    "id-ID": "Kelola badan hukum, pengaturan perusahaan, dan hak akses tim.",
    "en-GLOBAL": "Manage legal entities, company settings and team access.",
  },
  group: "people",
  icon: "building",
  order: 35,
  createActions: ["companies_create_POST"],
  landing: {
    summary: {
      alias: "platform-summary",
      scope: "platform",
      args: { section: "companies" },
      progressive: true,
    },
    destinations: ["companies-list"],
    actions: ["companies_create_POST"],
    destinationDescriptions: {
      "companies-list": {
        "en-US": "Switch between companies and edit their details.",
        "en-GLOBAL": "Switch between companies and edit their details.",
        "de-DE": "Zwischen Unternehmen wechseln und Stammdaten bearbeiten.",
        "pl-PL": "Przełączaj firmy i edytuj ich dane.",
        "fr-FR": "Passez d’une entreprise à l’autre et modifiez leurs données.",
        "it-IT": "Passa da un’azienda all’altra e modificane i dati.",
        "es-ES": "Cambia de empresa y edita los datos de cada una.",
        "sk-SK": "Prepínajte medzi spoločnosťami a upravujte ich údaje.",
        "hi-IN": "कंपनियों के बीच स्विच करें और उनकी जानकारी बदलें।",
        "pt-BR": "Alterne entre empresas e edite os dados de cada uma.",
        "id-ID": "Beralih antarperusahaan dan edit detailnya.",
      },
    },
  },
  defaultEntry: {
    [UserPermissionRole.ADMIN]: COMPANIES_LIST_ALIAS,
    [UserPermissionRole.CUSTOMER]: COMPANIES_LIST_ALIAS,
    [UserPermissionRole.PUBLIC]: USER_ME_ALIAS,
  },
  subcategories: {
    "Company Management": {
      icon: "building",
      order: 0,
      label: {
        "en-US": "Companies",
        "en-GLOBAL": "Companies",
        "de-DE": "Unternehmen",
        "pl-PL": "Firmy",
        "fr-FR": "Entreprises",
        "it-IT": "Aziende",
        "es-ES": "Empresas",
        "sk-SK": "Firmy",
        "hi-IN": "कंपनियाँ",
        "pt-BR": "Empresas",
        "id-ID": "Perusahaan",
      },
      // inherits parent defaultEntry (companies-list)
    },
    "Company Members": {
      icon: "user-plus",
      order: 1,
      label: {
        "en-US": "Members",
        "en-GLOBAL": "Members",
        "de-DE": "Mitglieder",
        "pl-PL": "Członkowie",
        "fr-FR": "Membres",
        "it-IT": "Membri",
        "es-ES": "Miembros",
        "sk-SK": "Členovia",
        "hi-IN": "मेंबर",
        "pt-BR": "Membros",
        "id-ID": "Anggota",
      },
    },
  },
};
