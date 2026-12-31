/**
 * The Support app in /tools: tickets and the support mailbox. It owns these
 * tools through its menus; their definitions stay in the contact and
 * messenger modules.
 */

import type { CategoryDefinition } from "next-vibe/help-tool/category-types";
import { menuLabel } from "next-vibe/help-tool/menu-label";
import { UserPermissionRole } from "next-vibe/identity/roles/enum";

import { USER_ME_ALIAS } from "@/user/private/me/constants";

export const category: CategoryDefinition = {
  key: "support",
  job: "help-customer",
  space: "support",
  label: menuLabel({
    en: "Support",
    de: "Kundenhilfe",
    pl: "Pomoc",
    fr: "Assistance",
    it: "Assistenza",
    es: "Soporte",
    sk: "Podpora",
    hi: "सपोर्ट",
    pt: "Suporte",
    id: "Dukungan",
  }),
  description: menuLabel({
    en: "Answer requests from customers and see which ones still wait.",
    de: "Beantworte Anfragen deiner Kunden und sieh, welche noch warten.",
    pl: "Odpowiadaj na zgłoszenia klientów i sprawdzaj, które jeszcze czekają.",
    fr: "Répondez aux demandes des clients et voyez lesquelles attendent encore.",
    it: "Rispondi alle richieste dei clienti e vedi quali aspettano ancora.",
    es: "Responde a las consultas de tus clientes y mira cuáles siguen esperando.",
    sk: "Odpovedajte na žiadosti zákazníkov a sledujte, ktoré ešte čakajú.",
    hi: "ग्राहकों के अनुरोधों का जवाब दें और देखें कि कौन से अभी बाकी हैं।",
    pt: "Responda aos pedidos dos clientes e veja quais ainda esperam.",
    id: "Jawab permintaan pelanggan dan lihat mana yang masih menunggu.",
  }),
  group: "comms",
  icon: "help-circle",
  order: 9,
  launcher: { group: "customers", order: 9 },
  appHome: ["support-tickets-admin", "support-tickets"],
  defaultEntry: {
    [UserPermissionRole.ADMIN]: "support-tickets-admin",
    [UserPermissionRole.CUSTOMER]: "support-tickets",
    [UserPermissionRole.PUBLIC]: USER_ME_ALIAS,
  },
  subcategories: {
    appMenuTickets: {
      icon: "help-circle",
      order: 0,
      label: menuLabel({
        en: "Tickets",
        de: "Anfragen",
        pl: "Zgłoszenia",
        fr: "Tickets",
        it: "Ticket",
        es: "Tickets",
        sk: "Tikety",
        hi: "टिकट",
        pt: "Chamados",
        id: "Tiket",
      }),
      items: [
        "support-tickets-admin",
        {
          alias: "support-tickets",
          label: menuLabel({
            en: "My support tickets",
            de: "Meine Anfragen",
            pl: "Moje zgłoszenia",
            fr: "Mes demandes d'assistance",
            it: "Le mie richieste di assistenza",
            es: "Mis solicitudes de soporte",
            sk: "Moje požiadavky na podporu",
            hi: "मेरे सपोर्ट टिकट",
            pt: "Meus chamados",
            id: "Tiket dukungan saya",
          }),
        },
      ],
    },
    appMenuMailbox: {
      icon: "mail",
      order: 1,
      label: menuLabel({
        en: "Mailbox",
        de: "Postfach",
        pl: "Skrzynka",
        fr: "Boîte mail",
        it: "Casella di posta",
        es: "Buzón",
        sk: "Schránka",
        hi: "मेलबॉक्स",
        pt: "Caixa de entrada",
        id: "Kotak surat",
      }),
      items: [
        {
          alias: "system-mail-inbox",
          label: menuLabel({
            en: "Platform inbox",
            de: "Plattform-Postfach",
            pl: "Skrzynka platformy",
            fr: "Boîte de la plateforme",
            it: "Casella della piattaforma",
            es: "Buzón de la plataforma",
            sk: "Schránka platformy",
            hi: "प्लेटफ़ॉर्म इनबॉक्स",
            pt: "Caixa da plataforma",
            id: "Kotak masuk platform",
          }),
        },
      ],
    },
  },
};
