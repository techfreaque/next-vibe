import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tags: {
    dashboard: "panel",
  },
  view: {
    period: "Periodo",
    periodOwn: "Periodos predeterminados",
    periods: {
      today: "Hoy",
      "this-month": "Este mes",
      "last-month": "Mes pasado",
      "this-quarter": "Este trimestre",
      "last-quarter": "Trimestre pasado",
      "this-year": "Este año",
      "last-year": "Año pasado",
      "last-7-days": "Últimos 7 días",
      "last-30-days": "Últimos 30 días",
      "last-12-months": "Últimos 12 meses",
    },
    readAt: "Actualizado: {{time}}",
    allRows: "Mostrar los {{count}}",
    firstRows: "Mostrar los primeros {{count}}",
    fewerRows: "Mostrar menos",
    sortBy: "Ordenar por {{column}}",
    more: "Mostrar más cifras",
    less: "Mostrar menos cifras",
    empty: "Todavía no hay nada",
    comparedWith: {
      previous: "Comparado con el periodo anterior",
      "last-year": "Comparado con el año pasado",
    },
    target: "de {{target}}",
    size: "Inicio",
    states: {
      ok: "Bien",
      warning: "Revíselo",
      critical: "Actúe ya",
      unknown: "Desconocido",
    },
    noBlocks: "Este panel está vacío",
    noBlocksHint: "Añada las cifras que quiere ver cada día.",
  },
  edit: {
    start: "Personalizar",
    done: "Listo",
    add: "Añadir un bloque",
    addTitle: "¿Qué cifra quiere ver?",
    search: "Buscar cifras",
    noFigures: "Ninguna cifra coincide con su búsqueda.",
    undo: "Deshacer",
    reset: "Restablecer",
    resetHint: "Volver a la vista anterior a sus cambios",
    resetCompany: "Vista estándar para toda la empresa",
    share: "Usar en toda la empresa",
    shared: "Toda la empresa ve ahora esta vista.",
    companyLayout: "Está viendo la vista de su empresa.",
    defaultLayout: "Está viendo la vista estándar.",
    ownLayout: "Está viendo su propia vista.",
    drag: "Arrastre para mover",
    earlier: "Adelantar {{name}}",
    later: "Retrasar {{name}}",
    remove: "Quitar {{name}}",
    settings: "Ajustes de {{name}}",
    place: "Lugar",
    placeFirst: "Siempre visible",
    placeMore: "En «Mostrar más cifras»",
    display: "Mostrar como",
    width: "Ancho",
    heading: "Título",
    period: "Periodo",
    dashboardPeriod: "Periodo del panel",
    topRows: "Filas",
    allRows: "Todas las filas",
    compare: "Comparar con",
    compareNone: "Nada",
    comparisons: {
      previous: "El periodo anterior",
      "last-year": "El mismo periodo del año pasado",
    },
    windowSize: "Cuántos valores",
    limitColumn: "Marcar filas según",
    noColumn: "Ninguna columna",
    limit: "Avisarme cuando el valor esté",
    noLimit: "Nunca",
    above: "por encima",
    below: "por debajo",
    limitValue: "Límite",
    smooth: "Calcular",
    smoothNone: "Tal cual",
    indicators: {
      average: "Media de los últimos {{count}}",
      sum: "Suma de los últimos {{count}}",
      trend: "Tendencia de los últimos {{count}}",
    },
    widths: {
      "3": "Un cuarto",
      "4": "Un tercio",
      "6": "Mitad",
      "8": "Dos tercios",
      "12": "Ancho completo",
    },
    displays: {
      tile: "Número",
      progress: "Barra de progreso",
      alert: "Aviso",
      bar: "Barras",
      line: "Línea",
      area: "Área",
      stacked: "Barras apiladas",
      ranking: "Clasificación",
      share: "Porcentajes",
      funnel: "Embudo",
      heatmap: "Mapa de calor",
      list: "Lista",
      table: "Tabla",
    },
  },
  save: {
    title: "Guardar la vista del panel",
    titleShort: "Guardar vista",
    description:
      "Elija qué cifras muestra un panel, en qué orden y tamaño. Para usted o para toda la empresa.",
    fields: {
      dashboard: {
        label: "Panel",
        description:
          "Nombre de herramienta del panel, por ejemplo sales-dashboard.",
      },
      companyId: {
        label: "Empresa",
        description: "La empresa a la que pertenece la vista.",
      },
      forCompany: {
        label: "Para toda la empresa",
        description: "La ven todos los que no tienen vista propia.",
      },
      blocks: {
        label: "Bloques",
        description:
          "Los bloques en orden: origen, forma de mostrarlo y ancho. Déjelo vacío para volver a la vista anterior.",
      },
      origin: {
        label: "Vista en uso",
      },
    },
    errors: {
      validation: {
        title: "Este bloque no encaja",
        description:
          "Un bloque nombra una cifra que aquí no existe o una forma de mostrarla que no encaja.",
      },
      unauthorized: {
        title: "Inicie sesión primero",
        description: "Inicie sesión para cambiar su panel.",
      },
      forbidden: {
        title: "Solo para administradores de la empresa",
        description:
          "Solo un propietario o administrador de la empresa cambia la vista de todos.",
      },
      notFound: {
        title: "Panel no encontrado",
        description: "No hay ningún panel con este nombre que pueda cambiar.",
      },
      conflict: {
        title: "La vista ha cambiado",
        description: "La vista ha cambiado mientras tanto. Recargue la página.",
      },
      network: {
        title: "Sin conexión",
        description: "Compruebe su conexión a internet e inténtelo de nuevo.",
      },
      server: {
        title: "Vista no guardada",
        description:
          "El servidor no ha podido guardar su vista. Inténtelo de nuevo.",
      },
      unknown: {
        title: "Algo ha fallado",
        description: "Su vista no se ha guardado. Inténtelo de nuevo.",
      },
      unsavedChanges: {
        title: "Cambios sin guardar",
        description: "Guarde o descarte primero sus cambios.",
      },
    },
    success: {
      title: "Vista guardada",
      description: "El panel muestra sus bloques.",
    },
  },
};
