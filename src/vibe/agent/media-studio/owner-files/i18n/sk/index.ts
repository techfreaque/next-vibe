import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tags: {
    support: "Podpora",
  },
  fields: {
    owner: {
      label: "Vlastník",
      description: "ID používateľa alebo leadu, ktorému súbor patrí.",
    },
    file: {
      label: "Súbor",
      description: "Označenie súboru zo zoznamu: priečinok/názov.",
    },
  },
  get: {
    title: "Nájsť vygenerované súbory používateľa",
    titleShort: "Súbory používateľa",
    description:
      "Zobrazí uložené obrázky, videá a zvuky používateľa alebo hosťa: čas, model, veľkosť a cenu. Bez promptov a náhľadov. Pre ľudí, ktorí zaplatili a nevedia sa dostať k súboru.",
    fields: {
      owner: {
        label: "Používateľ, hosť alebo odpočet kreditov",
        description:
          "ID používateľa, e-mail, ID leadu, ID generovania alebo ID odpočtu kreditov.",
      },
      page: "Strana",
      lookup: "Nájdené cez",
      userId: "ID používateľa",
      leadId: "ID leadu",
      sharedLeads: "Zdieľané prehliadače",
      createdAt: "Vytvorené",
      kind: "Typ",
      size: "Veľkosť",
      model: "Model",
      credits: "Kredity",
      hidden: "Nezobrazené",
    },
    success: {
      title: "Súbory nájdené",
      description: "Uložené súbory vlastníka sú nižšie.",
    },
  },
  post: {
    title: "Vytvoriť odkaz na súbor používateľa",
    titleShort: "Odkaz na súbor",
    description:
      "Vytvorí odkaz na stiahnutie jedného uloženého súboru, platný 7 dní, ktorý pošleš vlastníkovi. Každý odkaz sa zapíše s adminom, vlastníkom a súborom.",
    fields: {
      url: "Odkaz na stiahnutie",
      expiresAt: "Platí do",
    },
    success: {
      title: "Odkaz je hotový",
      description:
        "Pošli ho len vlastníkovi. Súbor otvorí každý, kto má odkaz.",
    },
  },
  widget: {
    search: "Hľadať súbory",
    previous: "Späť",
    next: "Ďalej",
    pageOf: "Strana {{page}} z {{count}}",
    empty: {
      title: "Žiadne vygenerované súbory",
      message:
        "K tomuto vlastníkovi ani odpočtu nie je nič uložené. Staršie súbory sa cez odpočet nemusia nájsť: hľadaj podľa ID používateľa alebo leadu.",
    },
    sharedHint:
      "V týchto prehliadačoch sa prihlásilo viac účtov, preto tu ich súbory nie sú. Vyhľadaj ID leadu alebo samotný odpočet:",
    hidden:
      "Nahrané alebo zmazané súbory, ktoré na tejto strane nevidíš: {{count}}.",
    createLink: "Vytvoriť odkaz na 7 dní",
    copy: "Kopírovať odkaz",
    copied: "Skopírované",
    copyFailed: "Kopírovanie zlyhalo. Označ odkaz a skopíruj ho ručne.",
    validUntil: "Platí do {{date}}",
    byTime: "priradené podľa času",
    credits: "Kredity: {{credits}}",
    unknownModel: "Neznámy model",
    privacy: "Len metadáta. Tvorba používateľov zostáva súkromná.",
    allFiles: "Všetky súbory tohto vlastníka",
    lookup: {
      user: "Používateľ",
      lead: "Hosť alebo prehliadač",
      generation: "Generovanie",
      charge: "Odpočet",
    },
    kind: {
      image: "Obrázok",
      video: "Video",
      audio: "Zvuk",
      other: "Iné",
    },
  },
  errors: {
    unauthorized: {
      title: "Treba sa prihlásiť",
      description: "Prihlás sa administrátorským účtom.",
    },
    forbidden: {
      title: "Len pre adminov",
      description: "Hľadať súbory a vytvárať odkazy môžu len administrátori.",
    },
    server: {
      title: "Hľadanie zlyhalo",
      description: "Príčinu nájdeš v logoch servera.",
    },
    unknown: {
      title: "Niečo sa pokazilo",
      description: "Príčinu nájdeš v logoch servera.",
    },
    validation: {
      title: "Skontroluj zadanie",
      description:
        "Zadaj ID používateľa, leadu, generovania alebo odpočtu, prípadne e-mail.",
    },
    notFound: {
      title: "Vlastník sa nenašiel",
      description:
        "Nezodpovedá tomu žiadny používateľ, lead, generovanie ani odpočet.",
    },
    conflict: {
      title: "Súbor sa zmenil",
      description: "Vyhľadaj znova a uvidíš aktuálne súbory.",
    },
    network: {
      title: "Chyba siete",
      description: "Požiadavka sa nedostala na server. Skús to znova.",
    },
    unsaved: {
      title: "Neuložené zmeny",
      description: "Najprv formulár odošli alebo zahoď.",
    },
    fileNotFound:
      "Tento vygenerovaný súbor nie je v úložisku. Možno ho niekto zmazal.",
    ownerMismatch: "Tento súbor nepatrí tomuto vlastníkovi. Odkaz nevznikol.",
  },
};
