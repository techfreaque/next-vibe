import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  title: "Zobraziť doručenú poštu",
  titleShort: "Doručená pošta",
  description: "Zobraziť správy z doručenej pošty alebo vybraného priečinka",
  tag: "Doručená pošta",

  container: {
    title: "Správy v doručenej pošte",
    description: "Správy z vybraného účtu a priečinka",
  },

  accountId: {
    label: "Účet",
    description: "Účet, z ktorého sa má načítať doručená pošta",
    placeholder: "UUID účtu",
  },
  folderPath: {
    label: "Priečinok",
    description:
      "Cesta k priečinku, ktorého správy sa majú načítať. Predvolená hodnota je INBOX.",
    placeholder: "INBOX",
  },

  widget: {
    linkSuggested: "Priradiť {{name}}",
    findOtherCustomer: "Vyhľadať iného zákazníka",
    linkedCustomerName: "Priradený zákazník: {{name}}",
    allMessages: "Všetky správy",
    onlyUnread: "Len neprečítané",
    writeReply: "Napíš odpoveď",
    sendReply: "Odoslať odpoveď",
    shortReply: "Napíš aspoň dva znaky.",
    replyStored: "Odpoveď sa uložila tu. Žiadny e-mail sa neodoslal.",
    findAgain: "Rozhovor nájdeš podľa mena zákazníka alebo predmetu.",
    linkNext: "Vyber zákazníka, aby si rozhovor neskôr ľahko našiel.",
    linkCustomer: "Priradiť zákazníka",
    customerLinked: "Zákazník priradený",
    customerUnlinked: "Priradenie zákazníka odstránené",
    readSaved: "Označené ako prečítané",
    unreadSaved: "Označené ako neprečítané",
    moved: "Správa presunutá",
    noUnread: "Žiadne neprečítané správy",
    page: "Strana",
    allAccounts: "Všetky účty",
    search: "Hľadať v pošte",
    back: "Späť do doručenej pošty",
    previousMessage: "Predchádzajúca správa",
    nextMessage: "Nasledujúca správa",
    previousPage: "Novšie správy",
    nextPage: "Staršie správy",
    selectMessage: "Vyberte správu na čítanie",
    reply: "Odpovedať",
    replyPlaceholder: "Napíšte odpoveď",
    replySent: "Odpoveď bola odoslaná",
    download: "Stiahnuť",
    attachments: "Prílohy",
    noMatches: "Žiadne zodpovedajúce správy",
    allFolders: "Všetky priečinky",
    empty: "V tomto priečinku nie sú žiadne správy",
    noSubject: "Bez predmetu",
    unread: "Neprečítaná",
    markRead: "Označiť ako prečítanú",
    markUnread: "Označiť ako neprečítanú",
    moveTo: "Presunúť do priečinka",
  },

  messages: {
    label: "Správy",
    uid: { label: "UID" },
    messageId: { label: "ID správy" },
    subject: { label: "Predmet" },
    from: { label: "Od" },
    to: { label: "Komu" },
    date: { label: "Dátum" },
    isRead: { label: "Prečítané" },
    isFlagged: { label: "Označené príznakom" },
    folderPath: { label: "Priečinok" },
    bodyText: { label: "Obsah správy" },
  },

  errors: {
    validation: {
      title: "Neplatné údaje",
      description: "Skontrolujte zadané údaje",
    },
    unauthorized: {
      title: "Vyžaduje sa prihlásenie",
      description: "Vyžaduje sa prihlásenie",
    },
    server: {
      linkCustomer: "Zákazníka sa nepodarilo priradiť. Skús to znova.",
      title: "Chyba servera",
      description: "Interná chyba servera",
      detail: "Doručenú poštu sa nepodarilo načítať: {{error}}",
    },
    unknown: { title: "Neznáma chyba", description: "Neočakávaná chyba" },
    forbidden: {
      title: "Prístup zamietnutý",
      description: "Prístup zamietnutý",
    },
    network: { title: "Chyba siete", description: "Chyba siete" },
    notFound: {
      customer: "Tento zákazník už nie je dostupný. Vyber iného.",
      message:
        "Táto správa už nie je dostupná. Otvor ju znova v doručenej pošte.",
      title: "Účet sa nenašiel",
      description: "Účet na odosielanie správ sa nenašiel",
    },
    conflict: {
      title: "Konflikt údajov",
      description: "Požiadavka je v rozpore s existujúcimi údajmi",
    },
    unsavedChanges: {
      title: "Neuložené zmeny",
      description: "Máte neuložené zmeny",
    },
  },

  success: {
    title: "Doručená pošta načítaná",
    description: "Správy boli načítané",
  },
};
