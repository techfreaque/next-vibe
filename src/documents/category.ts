/**
 * Category definition for the Documents app.
 * Every file attached to the company's invoices, quotes, bills, orders,
 * journal entries, products, contacts and bank lines.
 */

import type { CategoryDefinition } from "next-vibe/help-tool/category-types";
import { menuLabel } from "next-vibe/help-tool/menu-label";
import { UserPermissionRole } from "next-vibe/identity/roles/enum";

import { ATTACHMENTS_ALIAS } from "@/documents/attachment/list/constants";
import { USER_ME_ALIAS } from "@/user/private/me/constants";

export const category: CategoryDefinition = {
  key: "documents",
  job: "close-month",
  space: "documents",
  label: {
    "en-US": "Documents",
    "en-GLOBAL": "Documents",
    "de-DE": "Dokumente",
    "pl-PL": "Dokumenty",
    "fr-FR": "Documents",
    "it-IT": "Documenti",
    "es-ES": "Documentos",
    "sk-SK": "Dokumenty",
    "hi-IN": "दस्तावेज़",
    "pt-BR": "Documentos",
    "id-ID": "Dokumen",
  },
  description: {
    "en-US":
      "Find every signed order, delivery note, contract and receipt attached to your records.",
    "en-GLOBAL":
      "Find every signed order, delivery note, contract and receipt attached to your records.",
    "de-DE":
      "Jeder unterschriebene Auftrag, Lieferschein, Vertrag und Beleg zu Ihren Vorgängen an einem Ort.",
    "pl-PL":
      "Wszystkie podpisane zamówienia, WZ-ki, umowy i dowody księgowe przypięte do Twoich dokumentów.",
    "fr-FR":
      "Retrouvez chaque bon de commande signé, bon de livraison, contrat et justificatif joint à vos pièces.",
    "it-IT":
      "Ritrovi ogni ordine firmato, DDT, contratto e giustificativo allegato ai suoi documenti.",
    "es-ES":
      "Encuentre cada pedido firmado, albarán, contrato y justificante adjunto a sus registros.",
    "sk-SK":
      "Každá podpísaná objednávka, dodací list, zmluva a doklad priložený k vašim záznamom.",
    "hi-IN":
      "आपके रिकॉर्ड से जुड़ा हर साइन किया ऑर्डर, डिलीवरी चालान, कॉन्ट्रैक्ट और रसीद एक जगह।",
    "pt-BR":
      "Encontre cada pedido assinado, nota de entrega, contrato e comprovante anexado aos seus registros.",
    "id-ID":
      "Temukan setiap pesanan bertanda tangan, surat jalan, kontrak, dan bukti yang dilampirkan ke catatan Anda.",
  },
  group: "business",
  icon: "folder-open",
  order: 12,
  appHome: ["attachments"],
  landing: {
    destinations: [ATTACHMENTS_ALIAS],
    destinationDescriptions: {
      [ATTACHMENTS_ALIAS]: {
        "en-US": "All files by record type, uploader and date.",
        "en-GLOBAL": "All files by record type, uploader and date.",
        "de-DE": "Alle Dateien nach Belegart, Hochlader und Datum.",
        "pl-PL": "Wszystkie pliki według rodzaju dokumentu, autora i daty.",
        "fr-FR": "Tous les fichiers par type de pièce, auteur et date.",
        "it-IT": "Tutti i file per tipo di documento, autore e data.",
        "es-ES": "Todos los archivos por tipo de registro, autor y fecha.",
        "sk-SK": "Všetky súbory podľa typu záznamu, autora a dátumu.",
        "hi-IN": "रिकॉर्ड टाइप, अपलोड करने वाले और तारीख के हिसाब से सभी फ़ाइलें।",
        "pt-BR": "Todos os arquivos por tipo de registro, autor e data.",
        "id-ID": "Semua file menurut jenis catatan, pengunggah, dan tanggal.",
      },
    },
  },
  defaultEntry: {
    [UserPermissionRole.ADMIN]: ATTACHMENTS_ALIAS,
    [UserPermissionRole.CUSTOMER]: ATTACHMENTS_ALIAS,
    [UserPermissionRole.PUBLIC]: USER_ME_ALIAS,
  },
  subcategories: {
    appMenuFiles: {
      icon: "folder-open",
      order: 0,
      label: menuLabel({
        en: "Files",
        de: "Dateien",
        pl: "Pliki",
        fr: "Fichiers",
        it: "File",
        es: "Archivos",
        sk: "Súbory",
        hi: "फ़ाइलें",
        pt: "Arquivos",
        id: "File",
      }),
      items: ["attachments"],
    },
    appMenuInbox: {
      icon: "inbox",
      order: 1,
      label: menuLabel({
        en: "To review",
        de: "Zu prüfen",
        pl: "Do sprawdzenia",
        fr: "À vérifier",
        it: "Da controllare",
        es: "Por revisar",
        sk: "Na kontrolu",
        hi: "जाँच के लिए",
        pt: "Para revisar",
        id: "Perlu ditinjau",
      }),
      items: [
        {
          alias: "supplier-document-review-inbox",
          label: menuLabel({
            en: "Uploaded receipts",
            de: "Hochgeladene Belege",
            pl: "Przesłane dokumenty",
            fr: "Justificatifs envoyés",
            it: "Documenti caricati",
            es: "Justificantes subidos",
            sk: "Nahrané doklady",
            hi: "अपलोड की गई रसीदें",
            pt: "Comprovantes enviados",
            id: "Bukti yang diunggah",
          }),
        },
        {
          alias: "mail-bill-reviews",
          label: menuLabel({
            en: "Bills from email",
            de: "Rechnungen aus E-Mails",
            pl: "Faktury z e-maili",
            fr: "Factures reçues par e-mail",
            it: "Fatture via e-mail",
            es: "Facturas por correo",
            sk: "Faktúry z e-mailov",
            hi: "ईमेल से आए बिल",
            pt: "Contas recebidas por e-mail",
            id: "Tagihan dari email",
          }),
        },
      ],
    },
    appMenuArchive: {
      icon: "archive",
      order: 2,
      label: menuLabel({
        en: "Archive",
        de: "Archiv",
        pl: "Archiwum",
        fr: "Archives",
        it: "Archivio",
        es: "Archivo",
        sk: "Archív",
        hi: "आर्काइव",
        pt: "Arquivo",
        id: "Arsip",
      }),
      items: [
        {
          alias: "document-archive",
          label: menuLabel({
            en: "Originals archive",
            de: "Belegarchiv",
            pl: "Archiwum oryginałów",
            fr: "Archive des originaux",
            it: "Archivio originali",
            es: "Archivo de originales",
            sk: "Archív originálov",
            hi: "मूल दस्तावेज़ आर्काइव",
            pt: "Arquivo de originais",
            id: "Arsip dokumen asli",
          }),
        },
      ],
    },
  },
};
