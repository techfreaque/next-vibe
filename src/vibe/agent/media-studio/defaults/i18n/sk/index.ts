import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tags: {
    studio: "Media Studio",
    defaults: "Predvolené",
  },

  get: {
    title: "Predvolené nastavenia Studia",
    titleShort: "Predvolené Studio",
    description:
      "Model a formát, s ktorými sa otvorí Studio pre obrázky a videá. Platia aj vtedy, keď volanie generate_image alebo generate_video nejaké pole vynechá. Hodnota zadaná vo volaní má vždy prednosť.",
    response: {
      image: "Obrázok",
      video: "Video",
      model: "Model",
      aspectRatio: "Pomer strán",
      size: "Veľkosť",
      quality: "Kvalita",
      duration: "Dĺžka v sekundách",
      resolution: "Rozlíšenie",
    },
    success: {
      title: "Nastavenia načítané",
      description: "Tvoje uložené predvolené nastavenia Studia.",
    },
  },

  post: {
    title: "Uložiť predvolené nastavenia Studia",
    titleShort: "Uložiť predvolené",
    description:
      "Uloží model a formát, s ktorými sa otvorí nástroj Studia. Pošli celú sadu pre daný nástroj: vynechané pole nemá predvolenú hodnotu. Čo zvolený model nepodporuje, sa preskočí, nikdy sa nevynúti.",
    fields: {
      kind: {
        label: "Nástroj",
        description: "image alebo video.",
        image: "Obrázok",
        video: "Video",
      },
      model: {
        label: "Model",
        description:
          "ID modelu z katalógu obrázkov alebo videí, napr. qwen-edit. Prázdne = bežná voľba.",
      },
      aspectRatio: {
        label: "Pomer strán",
        description:
          'Predvolený pomer, napr. 9:16. "auto" = žiadny pomer, rozhodne model (modely na úpravu zachovajú tvar predlohy).',
        auto: "Nenastavené (rozhodne model)",
        r1x1: "1:1",
        r16x9: "16:9",
        r9x16: "9:16",
        r4x3: "4:3",
        r3x4: "3:4",
        r3x2: "3:2",
        r2x3: "2:3",
        r21x9: "21:9",
        r9x21: "9:21 (video)",
      },
      size: {
        label: "Veľkosť",
        description: "Len obrázky. Pre modely s pevnými veľkosťami.",
        square: "Štvorec 1024",
        landscape: "Na šírku 1792",
        portrait: "Na výšku 1792",
      },
      quality: {
        label: "Kvalita",
        description: "Len obrázky. Pre modely s nastavením kvality.",
        standard: "Štandard",
        hd: "HD",
      },
      duration: {
        label: "Dĺžka v sekundách",
        description: "Len video, napr. 5 alebo 10.",
      },
      resolution: {
        label: "Rozlíšenie",
        description: "Len video, napr. 720p alebo 1080p.",
      },
    },
    submit: "Uložiť predvolené",
    success: {
      title: "Uložené",
      description: "Studio sa odteraz otvára s týmito nastaveniami.",
    },
    errors: {
      wrongKind: "{{field}} neplatí pre predvolené nastavenia typu {{kind}}.",
      unknownModel: "{{model}} nie je model typu {{kind}}.",
      ratio: "Pomer {{ratio}} pre obrázky nie je k dispozícii.",
    },
  },

  widget: {
    empty: "Nič nie je uložené. Studio sa otvára s bežnou voľbou.",
    notSet: "Nenastavené",
    usual: "Bežná voľba",
    secondsValue: "{{seconds}} s",
    openStudio: "Otvoriť Studio: {{kind}}",
    loading: "Načítavam…",
  },

  errors: {
    validation: {
      title: "Neplatné nastavenia",
      description: "Skontroluj nástroj, model a formát a skús to znova.",
    },
    unauthorized: {
      title: "Nie si prihlásený",
      description: "Prihlás sa, aby si mohol uložiť nastavenia Studia.",
    },
    forbidden: {
      title: "Bez prístupu",
      description: "Meniť môžeš len svoje vlastné nastavenia.",
    },
    notFound: {
      title: "Nič uložené",
      description: "Zatiaľ nie sú uložené žiadne nastavenia Studia.",
    },
    server: {
      title: "Uloženie zlyhalo",
      description: "Nastavenia sa nepodarilo uložiť. Skús to znova.",
    },
    network: {
      title: "Spojenie prerušené",
      description: "Skontroluj pripojenie a skús to znova.",
    },
    unknown: {
      title: "Niečo sa pokazilo",
      description: "Skús to znova.",
    },
    conflict: {
      title: "Zmenené inde",
      description:
        "Nastavenia sa zmenili v inej karte. Obnov stránku a skús to znova.",
    },
    unsavedChanges: {
      title: "Neuložené zmeny",
      description: "Najprv ulož alebo zahoď zmeny.",
    },
  },
};
