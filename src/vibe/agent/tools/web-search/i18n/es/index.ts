import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  category: "Information",
  enums: {
    provider: {
      AUTO: "Auto (recomendado)",
      BRAVE: "Brave Search",
      MOJEEK: "Mojeek",
      YEP: "Yep",
      KAGI: "Kagi FastGPT",
    },
  },
  get: {
    title: "Buscar en la Web",
    titleShort: "Web Search",
    dynamicTitle: "Buscar: {{query}}",
    description:
      "Busca en internet información actual, noticias, hechos o eventos recientes. Las pistas sobre los buscadores están en el parámetro provider; sin indicarlo se usa Auto, que pasa al siguiente buscador si uno falla. En preguntas polémicas o con carga política pon diverse en true para combinar dos índices independientes (Brave y Mojeek).",
    form: {
      title: "Web Search",
      description: "Buscar en la web con su proveedor preferido",
    },
    submitButton: {
      label: "Buscar",
      loadingText: "Buscando...",
    },
    backButton: {
      label: "Atrás",
    },
    fields: {
      query: {
        title: "Búsqueda",
        description:
          "Consulta de búsqueda clara y específica. Usa palabras clave en lugar de preguntas.",
        placeholder: "Introduzca su consulta de búsqueda...",
      },
      provider: {
        title: "Proveedor de búsqueda",
        description:
          "Buscador. Si no lo indicas se usa Auto, salvo que la pregunta pida uno concreto. Brave: amplio y actual, ideal para noticias, actualidad y medios generalistas. Mojeek: índice británico totalmente independiente, sin personalización, menos spam SEO, bueno para fuentes de nicho o a contracorriente. Yep: gran rastreo independiente de Ahrefs, fuerte con sitios concretos, productos y temas de cola larga. Kagi: una respuesta rápida ya resumida. El buscador guardado por el usuario en los ajustes siempre manda sobre tu elección.",
        options: {
          auto: "Auto (recomendado)",
          brave: "Brave Search",
          mojeek: "Mojeek",
          yep: "Yep",
          kagi: "Kagi FastGPT",
        },
      },
      diverse: {
        title: "Fuentes diversas",
        description:
          "Consulta en paralelo dos índices independientes (Brave y Mojeek, Yep de reserva), une los resultados y elimina duplicados. Para preguntas polémicas o con carga política. Cuesta una búsqueda por buscador.",
      },
      maxResults: {
        title: "Resultados máximos",
        description: "Número de resultados a la vuelta (1-10). No en Kagi.",
      },
      includeNews: {
        title: "Incluir noticias",
        description:
          "Incluir los resultados de las noticias para eventos actuales. Brave sólo.",
      },
      freshness: {
        title: "Frescura",
        description: "Filtrar resultados por lo recientes que son. No en Kagi.",
        options: {
          day: "Día pasado",
          week: "Semana pasada",
          month: "Mes pasado",
          year: "Año pasado",
        },
      },
    },
    response: {
      provider: {
        title: "Proveedor",
        description: "Que proveedor de búsqueda se utilizó",
      },
      output: {
        title: "AI Respuesta",
        description: "AI -generated summary (Kagi only)",
        merged: "Resultados combinados de {{engines}}.",
        notWaitedFor:
          "{{engines}} aún no ha respondido; sus resultados no aparecen aquí.",
      },
      results: {
        title: "Resultados",
        description: "Resultados de búsqueda web",
        result: "Resultado",
        item: {
          title: "Resultado de la búsqueda",
          description: "Resultado de búsqueda individual",
          url: "URL",
          snippet: "Snippet",
          age: "Edad",
          source: "Fuente",
        },
      },
    },
    widget: {
      aiDefaultLabel: "AI default:",
      switchTo: "Cambiar a",
      separatorDot: "·",
      via: "via {{provider}}",
      braveBanner: "Tu IA busca con otro buscador",
      kagiBanner: "Tu IA busca con otro buscador",
      useBrave: "Use Brave",
      mojeekBanner: "Tu IA busca con otro buscador",
      yepBanner: "Tu IA busca con otro buscador",
      useMojeek: "Usar Mojeek",
      useYep: "Usar Yep",
      useKagi: "Use Kagi",
    },
    errors: {
      queryEmpty: {
        title: "Se requiere la consulta de búsqueda",
        description: "Proporcione una consulta de búsqueda",
      },
      queryTooLong: {
        title: "La búsqueda es demasiado larga (máx. caracteres {{maxLength}})",
        description: "La consulta debe ser de 400 caracteres o menos",
      },
      noProvider: {
        title: "No hay proveedor de búsqueda disponible",
        description:
          "No hay búsqueda Las teclas API están configuradas. Configurar Brave Search o Kagi en su archivo.env.",
      },
      noProviderAdmin: {
        title:
          "No se ha configurado ningún proveedor de búsqueda. Añadir BRAVE_SEARCH_API_KEY, MOJEEK_API_KEY, YEP_API_KEY o KAGI_API_KEY a tu archivo.env.",
        description:
          "Brave Buscar: https://api.search.brave.com/app/keys. Kagi : https://kagi.com/settings?p=api",
      },
      noProviderUser: {
        title: "La búsqueda web no está disponible en este momento.",
        description:
          "El administrador aún no ha configurado un proveedor de búsqueda.",
      },
      providerUnavailable: {
        title: "Proveedor de búsqueda no disponible",
        description:
          "El proveedor de búsqueda seleccionado no está configurado. Elija un proveedor diferente o use auto.",
      },
      timeout: {
        title: "Solicitud de búsqueda cronometrada",
        description: "La búsqueda tardó demasiado en completar",
      },
      searchFailed: {
        title: "Búsqueda fallada",
        description: "Se produjo un error mientras se buscaba",
      },
      validation: {
        title: "Búsqueda inválida",
        description:
          "Por favor, compruebe sus parámetros de búsqueda e inténtelo de nuevo",
      },
      internal: {
        title: "Algo que estaba mal.",
        description:
          "No podríamos completar tu búsqueda. Por favor, inténtelo de nuevo.",
      },
    },
    success: {
      title: "Búsqueda exitosa",
      description: "La búsqueda web se completó con éxito",
    },
  },
  tags: {
    search: "Buscar",
    web: "Web",
    internet: "Internet",
  },
};
