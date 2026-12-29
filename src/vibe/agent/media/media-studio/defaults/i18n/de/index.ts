import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tags: {
    studio: "Media Studio",
    defaults: "Standards",
  },

  get: {
    title: "Studio-Standards",
    titleShort: "Studio-Standards",
    description:
      "Modell und Format, mit denen das Bild- und Video-Studio startet. Sie greifen auch, wenn ein Aufruf von generate_image oder generate_video ein Feld weglässt. Ein Wert im Aufruf hat immer Vorrang.",
    response: {
      image: "Bild",
      video: "Video",
      model: "Modell",
      aspectRatio: "Seitenverhältnis",
      size: "Größe",
      quality: "Qualität",
      duration: "Länge in Sekunden",
      resolution: "Auflösung",
    },
    success: {
      title: "Standards geladen",
      description: "Deine gespeicherten Studio-Standards.",
    },
  },

  post: {
    title: "Studio-Standards speichern",
    titleShort: "Standards speichern",
    description:
      "Speichert Modell und Format, mit denen ein Studio-Werkzeug startet. Schick den kompletten Satz für dieses Werkzeug: Ein weggelassenes Feld hat keinen Standard. Was das gewählte Modell nicht kann, wird übersprungen, nie erzwungen.",
    fields: {
      kind: {
        label: "Werkzeug",
        description: "image oder video.",
        image: "Bild",
        video: "Video",
      },
      model: {
        label: "Modell",
        description:
          "Modell-ID aus dem Bild- oder Videokatalog, z. B. qwen-edit. Leer = die übliche Wahl.",
      },
      aspectRatio: {
        label: "Seitenverhältnis",
        description:
          'Standard-Format, z. B. 9:16. "auto" = kein Format senden, das Modell entscheidet (Bearbeitungsmodelle behalten das Format der Vorlage).',
        auto: "Nicht setzen (Modell entscheidet)",
        r1x1: "1:1",
        r16x9: "16:9",
        r9x16: "9:16",
        r4x3: "4:3",
        r3x4: "3:4",
        r3x2: "3:2",
        r2x3: "2:3",
        r21x9: "21:9",
        r9x21: "9:21 (Video)",
      },
      size: {
        label: "Größe",
        description: "Nur Bild. Für Modelle mit festen Größen.",
        square: "Quadratisch 1024",
        landscape: "Querformat 1792",
        portrait: "Hochformat 1792",
      },
      quality: {
        label: "Qualität",
        description: "Nur Bild. Für Modelle mit Qualitätsstufe.",
        standard: "Standard",
        hd: "HD",
      },
      duration: {
        label: "Länge in Sekunden",
        description: "Nur Video, z. B. 5 oder 10.",
      },
      resolution: {
        label: "Auflösung",
        description: "Nur Video, z. B. 720p oder 1080p.",
      },
    },
    submit: "Standards speichern",
    success: {
      title: "Standards gespeichert",
      description: "Das Studio startet ab jetzt damit.",
    },
    errors: {
      wrongKind: "{{field}} gilt nicht für {{kind}}-Standards.",
      unknownModel: "{{model}} ist kein {{kind}}-Modell.",
      ratio: "{{ratio}} gibt es für Bilder nicht.",
    },
  },

  widget: {
    empty:
      "Keine Standards gespeichert. Das Studio startet mit seiner üblichen Wahl.",
    notSet: "Nicht gesetzt",
    usual: "Übliche Wahl",
    secondsValue: "{{seconds}} s",
    openStudio: "{{kind}}-Studio öffnen",
    loading: "Standards werden geladen…",
  },

  errors: {
    validation: {
      title: "Ungültige Standards",
      description: "Prüfe Werkzeug, Modell und Format und versuch es noch mal.",
    },
    unauthorized: {
      title: "Nicht angemeldet",
      description: "Melde dich an, um Studio-Standards zu speichern.",
    },
    forbidden: {
      title: "Kein Zugriff",
      description: "Du kannst nur deine eigenen Standards ändern.",
    },
    notFound: {
      title: "Nichts gespeichert",
      description: "Es sind noch keine Studio-Standards gespeichert.",
    },
    server: {
      title: "Speichern fehlgeschlagen",
      description:
        "Deine Standards konnten nicht gespeichert werden. Versuch es noch mal.",
    },
    network: {
      title: "Verbindung weg",
      description: "Prüfe deine Verbindung und versuch es noch mal.",
    },
    unknown: {
      title: "Etwas ist schiefgelaufen",
      description: "Versuch es noch mal.",
    },
    conflict: {
      title: "Anderswo geändert",
      description:
        "Deine Standards wurden in einem anderen Tab geändert. Neu laden und noch mal versuchen.",
    },
    unsavedChanges: {
      title: "Ungespeicherte Änderungen",
      description: "Speichere oder verwirf zuerst deine Änderungen.",
    },
  },
};
