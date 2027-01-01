import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  category: "Agente",
  tags: {
    models: "Modelos",
  },

  get: {
    title: "Catálogo modelo Scan",
    titleShort: "Escáner de catálogo",
    description:
      "Última exploración de la lista de modelos de cada proveedor: nuevos modelos de aguas arriba que no sirven todavía, precio deriva, borrado de los ids y cancelaciones anunciadas. Sólo lectura.",
    success: {
      title: "Escáner cargado",
      description: "Última exploración del catálogo del modelo cargada.",
    },
  },

  post: {
    title: "Escáner de catálogo modelo de ejecución",
    titleShort: "Corre Escáner",
    description:
      "Obtenga la lista de modelos de cada proveedor y los precios en vivo ahora, difundirlos contra nuestras definiciones, almacenar el informe y enviarlo a las buzones de operaciones. Nunca edita el código.",
    fields: {
      force: {
        label: "Escanear aunque haya un informe reciente",
        description:
          "Vuelve a escanear aunque ya haya un informe de hoy. Sin esta opción recibes el informe de hoy.",
      },
      sendEmail: {
        label: "Enviar informe por correo",
        description: "Enviar el informe a hi@ y thea@unbottled.ai.",
      },
    },
    success: {
      title: "Escáner acabado",
      description: "Catálogo modelo almacenado.",
    },
  },

  response: {
    scan: "Escaneo",
    report: "Informe",
    history: "Escaneos anteriores",
    skipped: "Salteado (escaneo de recreo)",
    reportText: "Informe",
  },

  widget: {
    model: "Modelo",
    providerModel: "Proveedor e ID del modelo",
    details: "Detalles",
    kind: "Tipo",
    publishedAt: "Publicado",
    expiresAt: "Fecha de retirada",
    back: "Atrás",
    runNow: "Ejecutar el escaneo ahora",
    running: "Escaneando...",
    empty: {
      title: "Todavía no hay escaneo",
      message:
        "El primer escaneo se ejecuta en su horario diario. Ejecute una ahora para ver qué cambió de corriente.",
    },
    skipped:
      "Ya hay un informe de hoy, así que no se ha consultado nada nuevo. Marca «Escanear aunque haya un informe reciente» para volver a escanear.",
    scannedAt: "Escaneada",
    newSince: "Nuevo desde",
    emailedTo: "Correo electrónico",
    notEmailed: "No emails",
    emailError: "Correo electrónico falló",
    metrics: {
      newModels: "Nuevos modelos",
      uncensored: "Posiblemente sin censura",
      priceChanges: "Cambios de precios",
      missing: "Retirados por los proveedores",
      deprecations: "Desplazamientos anunciados",
      sourceErrors: "Fuentes fallidas",
    },
    sections: {
      newModels: "Nuevos modelos de corriente",
      priceChanges: "Cambios de precio y contexto",
      missing: "Retirados por los proveedores",
      deprecations: "Cierres pronunciados",
      sources: "Fuentes",
      history: "Escaneos anteriores",
    },
    legacy: "legado",
    suspect: "Posible anomalía. Revisa el conector.",
    uncensored: "sin censura",
    ok: "ok",
    failed: "falló.",
    models: "modelos",
    perMillion: "por cada 1 M",
    context: "ctx",
  },

  reportEmail: {
    subject:
      "Revisión del catálogo de modelos del {{date}}: {{new}} nuevos, {{changes}} cambios de precio{{underPriced}}, {{gone}} retirados",
    since:
      "Nuevos modelos de los proveedores desde el {{date}}. La revisión no hizo cambios automáticos.",
    underPriced: "{{count}} con precio demasiado bajo",
    belowLive: "Precio publicado inferior al actual",
    rises: "Subidas de precio hasta la próxima versión",
    riseRates: "precio anterior → nuevo",
    riseUnits: {
      tokens: "entrada / salida / caché, USD por 1 M de tokens",
      imageTokens: "por 1 M de tokens de imagen",
      image: "por imagen",
      clip: "por canción",
      second: "por segundo",
      character: "por 1000 caracteres",
      request: "por solicitud",
    },
    riseCost: "con el uso actual nos cuesta unos {{cost}} al día",
    riseCostUnknown: "coste diario desconocido",
    observed: "Precio publicado inferior al coste observado",
    observedRow:
      "La mediana del coste por turno fue {{ratio}} veces el precio publicado ({{samples}} turnos, total publicado {{listed}}, coste estimado {{observed}})",
    additional: "{{count}} entradas más en el informe guardado",
    fullReport: "Informe completo: {{command}}",
    input: "entrada",
    output: "salida",
  },

  task: {
    name: "Revisión del catálogo de modelos",
    description:
      "Cada día compara los modelos y precios de los proveedores con el catálogo, guarda el informe y lo envía por correo si hay novedades.",
  },

  errors: {
    scanFailed: "El escaneo del catálogo modelo falló: {{error}}",
    loadFailed: "No se pudo cargar el escaneo del catálogo modelo: {{error}}",
    server: {
      title: "Error del servidor",
      description:
        "El escaneo no pudo completarse. Comprueba los registros del servidor.",
    },
    network: {
      title: "Error de red",
      description: "No podía llegar al servidor.",
    },
    unknown: {
      title: "Error desconocido",
      description: "Algo inesperado salió mal.",
    },
    validation: {
      title: "Entrada inválida",
      description: "Revisa las opciones de exploración.",
    },
    unauthorized: {
      title: "Sin iniciar sesión",
      description:
        "Inicia sesión como administrador para ver los escaneos del catálogo.",
    },
    forbidden: {
      title: "Solo administradores",
      description:
        "Sólo los administradores pueden ver o ejecutar escaneos de catálogo.",
    },
    notFound: {
      title: "Cuenta o sesión no encontradas",
      description: "No hay escaneo de catálogo encontrado.",
    },
    conflict: {
      title: "Conflicto",
      description: "Otro escaneo está corriendo. Inténtalo de nuevo en breve.",
    },
    unsavedChanges: {
      title: "Cambios sin guardar",
      description: "Guardar o descartar sus cambios primero.",
    },
  },
};
