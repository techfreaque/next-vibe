import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  category: "Oznámenia",
  tags: {
    notifications: "oznámenia",
    list: "zoznam",
    unread: "neprečítané",
    read: "prečítané",
  },
  enums: {
    type: {
      paymentRunApproval: "Dávka na schválenie",
      taskComplete: "Úloha sa dokončila",
      taskFailed: "Úloha zlyhala",
      earning: "Odmena",
      dreamerResult: "Výsledok úlohy Dreamer",
      creditLow: "Nízky zostatok kreditov",
      system: "Systém",
      contractNotice: "Lehota na výpoveď",
      contractEnding: "Zmluva končí",
      waitsForApproval: "Čaká na schválenie",
      paymentRunReturned: "Dávka vrátená na opravu",
    },
  },
  // Copy per type. Rendered in the recipient's own locale when the
  // notification is created. {{params}} come from the event source.
  templates: {
    paymentRunApproval: {
      body: "Skontrolujte sumy a účty a potom ju schváľte alebo vráťte.",
      title: "Dávka {{name}} čaká na vás",
    },
    taskComplete: {
      title: "Úloha {{name}} je hotová",
      body: "Tvoja úloha na pozadí sa dokončila. Otvor si výsledok.",
    },
    taskFailed: {
      title: "Úloha {{name}} zlyhala",
      body: "Pri úlohe na pozadí sa vyskytla chyba. Otvor úlohu a pozri si podrobnosti.",
    },
    earning: {
      title: "Pripísané kredity: {{amount}}",
      body: "Provízia za platbu tvojho odporúčania zo dňa {{date}}. Kredity už môžeš použiť.",
    },
    dreamerResult: {
      title: "Úloha {{name}} má výsledok",
      body: "Tvoja úloha Dreamer sa dokončila.",
    },
    creditLow: {
      title: "Míňajú sa ti kredity",
      body: "Zostávajúce kredity: {{amount}}. Doplň si ich, aby sa ďalšia úloha nezastavila.",
    },
    system: {
      title: "{{name}}",
      body: "",
    },
    contractNotice: {
      title: "{{name}}: blíži sa lehota na výpoveď",
      body: "Zostáva {{amount}} dní na výpoveď, nové rokovanie alebo predĺženie.",
    },
    contractEnding: {
      title: "{{name}} čoskoro končí",
      body: "Lehota na výpoveď uplynula. Zmluva končí o {{amount}} dní.",
    },
    waitsForApproval: {
      title: "{{name}} čaká na váš súhlas",
      body: "Úloha na pozadí chce použiť nástroj. Otvorte chat a povoľte ho alebo odmietnite.",
    },
    fallbackTaskName: "Úloha na pozadí",
    paymentRunReturned: {
      title: "Dávka {{name}} sa vrátila",
      body: "Upravte, čo treba, a pošlite ju znova. {{note}}",
    },
  },
  list: {
    get: {
      title: "Oznámenia",
      titleShort: "Oznámenia",
      description:
        "Oznámenia o práci a účte. Najnovšie neprečítané sú navrchu.",
      emptyTitle: "Žiadne oznámenia",
      emptyHint: "Tu sa zobrazia nové oznámenia.",
      markAllRead: "Označiť všetky ako prečítané",
      unread: "Neprečítané",
      search: "Hľadať v oznámeniach",
      status: "Stav prečítania",
      inboxUnread: "Neprečítané v celej schránke",
      group: "Druh oznámenia",
      teamUnread: "Neprečítaná tímová práca",
      team: "Tímová práca",
      technical: "Technické oznámenia",
      markAllConfirm:
        "Chceš označiť všetky oznámenia v schránke ako prečítané, aj tie mimo tohto zobrazenia?",
      cancel: "Zrušiť",
      markedAll: "Všetky oznámenia sú označené ako prečítané",
      response: {
        notifications: {
          id: "ID",
          type: "Typ",
          title: "Názov",
          body: "Správa",
          link: "Odkaz",
          read: "Stav prečítania",
          readState: "Prečítané",
          createdAt: "Prijaté",
        },
        unreadCount: "Neprečítané",
      },
    },
  },
  record: {
    title: "Oznámenie",
    description: "Prečítaj si oznámenie a otvor prepojenú položku.",
    openResult: "Otvoriť prepojenú položku",
    openContract: "Otvoriť zmluvu",
  },
  unreadCount: {
    get: {
      title: "Počet neprečítaných oznámení",
      titleShort: "Počet neprečítaných",
      description: "Počet oznámení, ktoré ešte čakajú na otvorenie.",
      response: {
        unreadCount: "Neprečítané oznámenia",
      },
    },
  },
  read: {
    post: {
      title: "Označiť oznámenia ako prečítané",
      titleShort: "Označiť ako prečítané",
      description:
        "Označí jedno alebo všetky oznámenia ako prečítané. Zadaj id alebo all=true.",
      id: {
        label: "ID oznámenia",
        description: "Oznámenie, ktoré chceš označiť ako prečítané",
      },
      all: {
        label: "Označiť všetky ako prečítané",
        description: "Označí všetky neprečítané oznámenia ako prečítané",
      },
      response: {
        updatedCount: "Označené ako prečítané",
      },
      submit: {
        label: "Označiť ako prečítané",
        loading: "Aktualizuje sa…",
      },
    },
  },
  bell: {
    label: "Oznámenia",
    empty: "Všetky oznámenia máš prečítané.",
    markAllRead: "Označiť všetky ako prečítané",
    viewAll: "Zobraziť všetky",
    loading: "Načítava sa…",
    unreadBadge: "Neprečítané oznámenia: {{count}}",
  },
  errors: {
    validation: {
      title: "Neplatné údaje",
      description: "Zadaj ID oznámenia alebo all=true",
    },
    network: {
      title: "Chyba siete",
      description: "Spojenie so sieťou zlyhalo",
    },
    unauthorized: {
      title: "Vyžaduje sa prihlásenie",
      description: "Ak si chceš pozrieť oznámenia, prihlás sa",
    },
    forbidden: {
      title: "Prístup zamietnutý",
      description: "Nemáš potrebné oprávnenie",
    },
    notFound: {
      title: "Nenašlo sa",
      description: "Oznámenie sa nenašlo",
    },
    serverError: {
      title: "Chyba servera",
      description: "Vyskytla sa interná chyba servera",
      detail: "Na našej strane sa vyskytla chyba: {{error}}",
    },
    unknown: {
      title: "Neznáma chyba",
      description: "Vyskytla sa neznáma chyba",
    },
    unsavedChanges: {
      title: "Neuložené zmeny",
      description: "Máš neuložené zmeny",
    },
    conflict: {
      title: "Konflikt údajov",
      description: "Stav oznámenia sa medzitým zmenil",
    },
    idOrAllRequired: "Zadaj ID oznámenia alebo all=true.",
  },
  success: {
    title: "Hotovo",
    description: "Operácia sa dokončila",
  },
};
