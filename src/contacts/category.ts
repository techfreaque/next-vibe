/**
 * Category definition for the Contacts module.
 * One address book per company: customers and vendors (Odoo res.partner).
 */

import type { CategoryDefinition } from "next-vibe/help-tool/category-types";
import { menuLabel } from "next-vibe/help-tool/menu-label";
import { UserPermissionRole } from "next-vibe/identity/roles/enum";

import { USER_ME_ALIAS } from "@/user/private/me/constants";

import { PartnerRoleFilter } from "./enum";
import { CONTACTS_PARTNER_LIST_ALIAS } from "./partner/list/constants";

export const category: CategoryDefinition = {
  key: "contacts",
  job: "get-paid",
  space: "contacts",
  label: {
    "en-US": "Contacts",
    "en-GLOBAL": "Contacts",
    "de-DE": "Kontakte",
    "pl-PL": "Kontakty",
    "fr-FR": "Contacts",
    "it-IT": "Contatti",
    "es-ES": "Contactos",
    "sk-SK": "Kontakty",
    "hi-IN": "संपर्क",
    "pt-BR": "Contatos",
    "id-ID": "Kontak",
  },
  description: {
    "en-US": "Customers and vendors with addresses, tax IDs and bank details.",
    "en-GLOBAL":
      "Customers and vendors with addresses, tax IDs and bank details.",
    "de-DE":
      "Kunden und Lieferanten mit Adressen, Steuernummern und Bankverbindung.",
    "pl-PL": "Klienci i dostawcy z adresami, numerami NIP i kontami bankowymi.",
    "fr-FR":
      "Clients et fournisseurs avec adresses, numéros de TVA et coordonnées bancaires.",
    "it-IT":
      "Clienti e fornitori con indirizzi, partite IVA e coordinate bancarie.",
    "es-ES":
      "Clientes y proveedores con direcciones, NIF/IVA y datos bancarios.",
    "sk-SK":
      "Odberatelia a dodávatelia s adresami, IČ DPH a bankovým spojením.",
    "hi-IN": "ग्राहक और वेंडर, पते, टैक्स ID और बैंक डिटेल के साथ।",
    "pt-BR":
      "Clientes e fornecedores com endereços, CNPJ/IVA e dados bancários.",
    "id-ID": "Pelanggan dan pemasok dengan alamat, NPWP dan rekening bank.",
  },
  group: "business",
  icon: "users",
  order: 6,
  appHome: ["contacts-partners"],
  launcher: { group: "customers", order: 3 },
  createActions: ["contacts_partner_create_POST"],
  landing: {
    destinations: [CONTACTS_PARTNER_LIST_ALIAS],
    actions: ["contacts_partner_create_POST"],
    destinationDescriptions: {
      [CONTACTS_PARTNER_LIST_ALIAS]: {
        "en-US": "Everyone you sell to or buy from.",
        "en-GLOBAL": "Everyone you sell to or buy from.",
        "de-DE": "Alle, an die Sie verkaufen oder bei denen Sie einkaufen.",
        "pl-PL": "Wszyscy, którym sprzedajesz i od których kupujesz.",
        "fr-FR": "Tous ceux à qui vous vendez ou chez qui vous achetez.",
        "it-IT": "Tutti quelli a cui vende o da cui compra.",
        "es-ES": "Todos a quienes vende o a quienes compra.",
        "sk-SK": "Všetci, ktorým predávate alebo od ktorých nakupujete.",
        "hi-IN": "हर वह पार्टी जिसे आप बेचते हैं या जिससे खरीदते हैं।",
        "pt-BR": "Todos para quem você vende ou de quem compra.",
        "id-ID": "Semua pihak yang Anda jual atau beli.",
      },
    },
  },
  defaultEntry: {
    [UserPermissionRole.ADMIN]: CONTACTS_PARTNER_LIST_ALIAS,
    [UserPermissionRole.CUSTOMER]: USER_ME_ALIAS,
    [UserPermissionRole.PUBLIC]: USER_ME_ALIAS,
  },
  subcategories: {
    appMenuContacts: {
      icon: "users",
      order: 0,
      label: menuLabel({
        en: "Contacts",
        de: "Kontakte",
        pl: "Kontakty",
        fr: "Contacts",
        it: "Contatti",
        es: "Contactos",
        sk: "Kontakty",
        hi: "संपर्क",
        pt: "Contatos",
        id: "Kontak",
      }),
      items: [
        "contacts-partners",
        {
          alias: CONTACTS_PARTNER_LIST_ALIAS,
          label: menuLabel({
            en: "Customers",
            de: "Kunden",
            pl: "Klienci",
            fr: "Clients",
            it: "Clienti",
            es: "Clientes",
            sk: "Odberatelia",
            hi: "ग्राहक",
            pt: "Clientes",
            id: "Pelanggan",
          }),
          args: { role: PartnerRoleFilter.CUSTOMER },
        },
        {
          alias: CONTACTS_PARTNER_LIST_ALIAS,
          label: menuLabel({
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
          args: { role: PartnerRoleFilter.VENDOR },
        },
        {
          alias: CONTACTS_PARTNER_LIST_ALIAS,
          label: menuLabel({
            en: "Other contacts",
            de: "Weitere Kontakte",
            pl: "Pozostałe kontakty",
            es: "Otros contactos",
            fr: "Autres contacts",
            it: "Altri contatti",
            sk: "Ostatné kontakty",
            hi: "अन्य संपर्क",
            id: "Kontak lainnya",
            pt: "Outros contatos",
          }),
          args: { role: PartnerRoleFilter.USER },
        },
        "contacts-verifications",
      ],
    },
    "Contacts: Verification": {
      icon: "user-check",
      order: 1,
      label: menuLabel({
        en: "Register checks",
        de: "Registerprüfung",
        pl: "Weryfikacja w rejestrach",
        fr: "Vérification registres",
        it: "Verifica registri",
        es: "Verificación en registros",
        sk: "Overenie v registroch",
        hi: "रजिस्टर जांच",
        pt: "Verificação em registros",
        id: "Cek register",
      }),
    },
    "Contacts: Partners": {
      icon: "handshake",
      order: 0,
      label: {
        "en-US": "Address book",
        "en-GLOBAL": "Address book",
        "de-DE": "Adressbuch",
        "pl-PL": "Książka adresowa",
        "fr-FR": "Carnet d'adresses",
        "it-IT": "Rubrica",
        "es-ES": "Libreta de direcciones",
        "sk-SK": "Adresár",
        "hi-IN": "एड्रेस बुक",
        "pt-BR": "Agenda de contatos",
        "id-ID": "Buku alamat",
      },
    },
  },
};
