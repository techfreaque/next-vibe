import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  category: "Firmy",
  tags: {
    companies: "Firmy",
    create: "Vytvoriť",
    list: "Zoznam",
    get: "Načítať",
    update: "Aktualizovať",
    members: "Členovia",
    invite: "Pozvať",
    management: "Správa",
  },
  endpointCategories: {
    companies: "Firmy",
    companyManagement: "Správa spoločností",
    companyMembers: "Členovia spoločnosti",
  },
  roleHelp: {
    compare: "Porovnať všetky roly",
    owner: "Môže všetko, mení roly a určuje ďalších vlastníkov.",
    admin:
      "Vedie firmu s vami: nastavenia, prístupy a schvaľovanie, a k tomu všetko, čo môžu roly nižšie.",
    accountant:
      "Vedie účtovníctvo: faktúry, prijaté faktúry, banku a účtovanie, a k tomu bežnú prácu člena.",
    member:
      "Robí bežnú prácu: kontakty, predaj, nákup, sklad a pokladňu. Môže si pozrieť aj účtovníctvo.",
    viewer:
      "Pozerá si účtovníctvo, nákup, sklad a obchodné príležitosti a otvorí profil firmy. Nič nemení.",
    booksViewer:
      "Pozerá si účtovníctvo a výkazy, napríklad výkaz ziskov a strát a súvahu. Profil firmy neotvorí a nič nezmení.",
  },
  enums: {
    companyType: {
      b2b: "Predaj firmám",
      b2c: "Predaj spotrebiteľom",
      individual: "Jednotlivec",
    },
    companyMemberRole: {
      booksViewer: "Len nahliadanie do účtovných kníh",
      owner: "Vlastník",
      admin: "Správca",
      member: "Člen",
      accountant: "Účtovník",
      viewer: "Prezeranie účtovníctva a chodu firmy",
    },
  },

  // Shared auth/repository error messages
  auth: {
    errors: {
      noAccess: {
        title:
          "K tejto firme nemáte prístup alebo to vaša rola v nej nedovoľuje. Vyberte si niektorú zo svojich firiem v zozname firiem.",
      },
      forbidden: {
        title: "Prístup zamietnutý",
        description: "Nemáte oprávnenie na túto akciu",
      },
      notFound: {
        title: "Spoločnosť sa nenašla",
        description: "Táto spoločnosť neexistuje",
      },
      server: {
        title: "Chyba servera",
        description: "Niečo sa pokazilo. Skúste znova.",
      },
      patchNotFound: {
        title: "Spoločnosť sa nenašla",
        description: "Firma na úpravu sa nenašla",
      },
      patchServer: {
        title: "Chyba servera",
        description: "Nepodarilo sa aktualizovať spoločnosť",
      },
    },
  },

  // update-role endpoint translations
  updateRole: {
    patch: {
      title: "Zmeniť rolu člena",
      titleShort: "Zmeniť prístup",
      description:
        "Zmení rolu člena. Túto akciu môže vykonať iba vlastník firmy.",
      companyId: { label: "ID firmy", description: "Firma" },
      memberId: {
        label: "ID člena",
        description: "Člen, ktorého rolu chcete upraviť",
      },
      role: {
        label: "Nová rola",
        description: "Rola, ktorú chcete členovi prideliť",
        placeholder: "Vyberte rolu",
      },
      errors: {
        validation: { title: "Neplatné údaje", description: "Neplatný vstup" },
        unauthorized: {
          title: "Vyžaduje sa prihlásenie",
          description: "Na zmenu rolí členov sa prihláste",
        },
        forbidden: {
          title: "Iba vlastník",
          description: "Roly členov môže meniť iba vlastník firmy",
        },
        conflict: { title: "Konflikt", description: "Konflikt údajov" },
        server: {
          title: "Chyba servera",
          description: "Niečo sa pokazilo. Skúste znova.",
        },
        unknown: {
          title: "Neznáma chyba",
          description: "Nastala neočakávaná chyba",
        },
        network: {
          title: "Chyba siete",
          description: "Skontrolujte pripojenie a skúste to znova",
        },
        notFound: {
          title: "Člen sa nenašiel",
          description: "Tento člen nie je členom firmy",
        },
        unsavedChanges: {
          title: "Neuložené zmeny",
          description: "Máte neuložené zmeny",
        },
      },
      success: {
        title: "Rola aktualizovaná",
        description: "Rola člena sa zmenila",
      },
      response: {
        memberId: "ID člena",
        role: "Nová rola",
      },
      widget: {
        back: "Späť k členom",
        successLabel: "Aktualizovaná úloha",
        title: "Zmeniť rolu člena",
      },
    },
  },

  // remove endpoint translations
  removeMember: {
    post: {
      title: "Odobrať prístup",
      titleShort: "Odobrať prístup",
      description:
        "Odstráni člena z firmy. Posledného vlastníka nemožno odstrániť.",
      companyId: { label: "ID firmy", description: "Firma" },
      memberId: { label: "ID člena", description: "Člen na odstránenie" },
      errors: {
        validation: { title: "Neplatné údaje", description: "Neplatný vstup" },
        unauthorized: {
          title: "Vyžaduje sa prihlásenie",
          description: "Na odstránenie členov sa prihláste",
        },
        forbidden: {
          title: "Prístup zamietnutý",
          description:
            "Na odstránenie člena potrebujete rolu vlastníka alebo správcu. Posledného vlastníka nemožno odstrániť.",
        },
        conflict: {
          title: "Posledný vlastník",
          description: "Posledného vlastníka firmy nemožno odstrániť",
        },
        server: {
          title: "Chyba servera",
          description: "Niečo sa pokazilo. Skúste znova.",
        },
        unknown: {
          title: "Neznáma chyba",
          description: "Nastala neočakávaná chyba",
        },
        network: {
          title: "Chyba siete",
          description: "Skontrolujte pripojenie a skúste to znova",
        },
        notFound: {
          title: "Člen sa nenašiel",
          description: "Tento člen nie je členom firmy",
        },
        unsavedChanges: {
          title: "Neuložené zmeny",
          description: "Máte neuložené zmeny",
        },
      },
      success: {
        title: "Člen odstránený",
        description:
          "Táto osoba už nemá prístup do firmy. Ostatné prístupy nájdeš v zozname tímu.",
      },
      response: {
        removedMemberId: "ID odstráneného člena",
      },
      widget: {
        currentAccess: "Doterajší prístup",
        revokedHint:
          "{{person}} už nemá vo firme prístup „{{role}}“. Pozri si zoznam tímu a zisti, kto má stále prístup.",
        back: "Späť k členom",
        successLabel: "Prístup odobratý",
        confirmTitle: "Odobrať prístup?",
        confirmDescription:
          "Po potvrdení osoba hneď stratí prístup do firmy. Neskôr jej ho môžeš opäť udeliť.",
        confirmButton: "Odobrať prístup",
        cancelButton: "Zrušiť",
      },
    },
  },
};
