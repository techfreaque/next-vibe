import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tags: {
    studio: "Media Studio",
    defaults: "Predeterminados",
  },

  get: {
    title: "Predeterminados del Studio",
    titleShort: "Predeterminados",
    description:
      "El modelo y el formato con los que arranca el Studio de imagen y vídeo. También se aplican cuando una llamada a generate_image o generate_video omite un campo. Un valor indicado en la llamada siempre gana.",
    response: {
      image: "Imagen",
      video: "Vídeo",
      model: "Modelo",
      aspectRatio: "Proporción",
      size: "Tamaño",
      quality: "Calidad",
      duration: "Duración en segundos",
      resolution: "Resolución",
    },
    success: {
      title: "Predeterminados cargados",
      description: "Tus predeterminados guardados del Studio.",
    },
  },

  post: {
    title: "Guardar predeterminados del Studio",
    titleShort: "Guardar predeterminados",
    description:
      "Guarda el modelo y el formato con los que arranca una herramienta del Studio. Envía el conjunto completo de esa herramienta: un campo que omitas queda sin predeterminado. Lo que el modelo elegido no admita se omite, nunca se fuerza.",
    fields: {
      kind: {
        label: "Herramienta",
        description: "image o video.",
        image: "Imagen",
        video: "Vídeo",
      },
      model: {
        label: "Modelo",
        description:
          "ID del modelo del catálogo de imagen o vídeo, p. ej. qwen-edit. Vacío = la elección habitual.",
      },
      aspectRatio: {
        label: "Proporción",
        description:
          'Proporción predeterminada, p. ej. 9:16. "auto" = no se envía proporción y decide el modelo (los modelos de edición mantienen la forma de la imagen original).',
        auto: "Sin fijar (decide el modelo)",
        r1x1: "1:1",
        r16x9: "16:9",
        r9x16: "9:16",
        r4x3: "4:3",
        r3x4: "3:4",
        r3x2: "3:2",
        r2x3: "2:3",
        r21x9: "21:9",
        r9x21: "9:21 (vídeo)",
      },
      size: {
        label: "Tamaño",
        description: "Solo imagen. Para modelos con tamaños fijos.",
        square: "Cuadrado 1024",
        landscape: "Horizontal 1792",
        portrait: "Vertical 1792",
      },
      quality: {
        label: "Calidad",
        description: "Solo imagen. Para modelos con ajuste de calidad.",
        standard: "Estándar",
        hd: "HD",
      },
      duration: {
        label: "Duración en segundos",
        description: "Solo vídeo, p. ej. 5 o 10.",
      },
      resolution: {
        label: "Resolución",
        description: "Solo vídeo, p. ej. 720p o 1080p.",
      },
    },
    submit: "Guardar predeterminados",
    success: {
      title: "Predeterminados guardados",
      description: "El Studio arranca con ellos a partir de ahora.",
    },
    errors: {
      wrongKind: "{{field}} no se aplica a los predeterminados de {{kind}}.",
      unknownModel: "{{model}} no es un modelo de {{kind}}.",
      ratio: "{{ratio}} no está disponible para imágenes.",
    },
  },

  widget: {
    empty:
      "No hay predeterminados guardados. El Studio arranca con su elección habitual.",
    notSet: "Sin fijar",
    usual: "Elección habitual",
    secondsValue: "{{seconds}} s",
    openStudio: "Abrir el Studio de {{kind}}",
    loading: "Cargando predeterminados…",
  },

  errors: {
    validation: {
      title: "Predeterminados no válidos",
      description:
        "Revisa la herramienta, el modelo y el formato, y vuelve a intentarlo.",
    },
    unauthorized: {
      title: "Sin sesión",
      description: "Inicia sesión para guardar predeterminados del Studio.",
    },
    forbidden: {
      title: "Sin acceso",
      description: "Solo puedes cambiar tus propios predeterminados.",
    },
    notFound: {
      title: "Nada guardado",
      description: "Aún no hay predeterminados del Studio guardados.",
    },
    server: {
      title: "No se pudo guardar",
      description:
        "No se pudieron guardar tus predeterminados. Inténtalo de nuevo.",
    },
    network: {
      title: "Sin conexión",
      description: "Revisa tu conexión y vuelve a intentarlo.",
    },
    unknown: {
      title: "Algo salió mal",
      description: "Inténtalo de nuevo.",
    },
    conflict: {
      title: "Cambiado en otra pestaña",
      description:
        "Tus predeterminados cambiaron en otra pestaña. Recarga y vuelve a intentarlo.",
    },
    unsavedChanges: {
      title: "Cambios sin guardar",
      description: "Guarda o descarta tus cambios primero.",
    },
  },
};
