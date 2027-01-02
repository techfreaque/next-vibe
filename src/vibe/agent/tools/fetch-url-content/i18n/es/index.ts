import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  category: "Information",
  get: {
    title: "Leer el contenido de una URL",
    titleShort: "Leer URL",
    description:
      "Lee una página web como texto limpio o guarda un archivo de internet en tus documentos.",
    aiDescription:
      "Lee el contenido en Markdown o descarga el archivo original mediante GET desde una dirección HTTP o HTTPS conocida (no acepta method, headers ni body). Si necesitas encontrar una página, usa primero web-search y pasa aquí la URL del resultado. El filtro opcional se aplica a esa página. Si has iniciado sesión, puedes descargar un archivo de datos (CSV, JSON, GeoJSON, XLSX, ZIP, PDF, hasta 50 MB). Pasa saveTo con una ruta del Cortex como /documents/data/ (conserva el nombre del archivo) o /documents/data/shops.csv: el archivo original se guarda sin cambios. Enlaces de descarga: muestra siempre cada uno como enlace markdown [nombre del archivo](url), nunca entre comillas invertidas ni en un bloque de código. El enlace funciona en el navegador con la sesión iniciada del usuario (cookie), al hacer clic o en una pestaña nueva; no sirve para herramientas fetch ni otras sesiones.",
    form: {
      title: "Parámetros de la URL",
      description: "Indica la URL del contenido",
    },
    fields: {
      url: {
        title: "URL",
        description:
          "La URL completa, que empieza por http:// o https://. El enlace de un archivo de este chat empieza por /api/: cópialo tal cual y no le añadas ningún dominio. Las direcciones privadas y locales (como localhost o IP de red local) no están disponibles. Para realizar una acción en esta aplicación, busca la herramienta con tool-help.",
        placeholder: "https://example.com",
      },
      query: {
        title: "Filtro de la página (opcional)",
        description:
          "Filtro regex aplicado tras obtener url (requiere url; para buscar en la web sin una URL, usa web-search). Devuelve solo los párrafos que coinciden con el patrón, ordenados por número de coincidencias hasta el límite de caracteres. Déjalo vacío para recibir la página completa (recortada por el centro si es larga). Sintaxis: cualquier regex JS - 'authentication', '(login|signup)', 'class\\s+\\w+'. Si el regex no es válido, se busca el texto literal.",
        placeholder: "autenticación",
      },
      saveTo: {
        title: "Guardar como archivo (opcional)",
        description:
          "Ruta del Cortex donde guardar el archivo original en lugar de leerlo como texto, p. ej. /documents/data/ o /documents/data/shops.csv. Hasta 50 MB. Para guardar archivos, inicia sesión. Si solo quieres leer una página sin iniciar sesión, omite saveTo.",
        placeholder: "/documents/data/",
      },
    },
    saveTo: {
      saved: "Guardado {{path}} ({{size}} bytes, {{mimeType}}).",
      savedToChat: "Archivo guardado ({{size}} bytes, {{mimeType}}): {{url}}.",
      processHint: "Procésalo con {{processor}}.",
      processUrlHint: "Pasa esta URL a {{processor}} en files.",
    },
    response: {
      message: {
        title: "Mensaje",
        description: "Mensaje de estado sobre la operación de embrague",
      },
      content: {
        title: "Contenido",
        description: "El contenido extraído en formato marcado",
      },
      truncated: {
        title: "Truncado",
        description: "Si el contenido fue truncado debido al tamaño",
      },
      truncatedNote: {
        title: "Nota de Truncación",
        description:
          "Detalles sobre la truncación y cómo obtener más contenido",
      },
      url: {
        title: "Original",
        description: "El URL que fue atrapado",
      },
      statusCode: {
        title: "Código de Estado",
        description: "Código de estado HTTP de la respuesta",
      },
      timeElapsed: {
        title: "Tiempo transcurrido (ms)",
        description: "Tiempo para buscar el contenido en milisegundos",
      },
      savedPath: {
        title: "Guardado en",
        description: "Ruta del Cortex del archivo guardado",
      },
      downloadUrl: {
        title: "Descargar archivo",
        description: "Enlace al archivo guardado",
      },
      savedBytes: {
        title: "Tamaño (bytes)",
        description: "Tamaño del archivo guardado",
      },
      savedMimeType: {
        title: "Tipo de archivo",
        description: "Tipo de contenido del archivo guardado",
      },
    },
    errors: {
      mediaTooLarge:
        "Esta dirección es un archivo ({{mimeType}}) de {{size}} MB, no una página. Aquí no se pueden abrir archivos de más de {{limit}} MB. Usa un fragmento más corto o una versión más ligera.",
      saveTo: {
        needsAccount:
          "Para guardar archivos necesitas una cuenta gratuita. Regístrate y vuelve a pedirlo.",
        notWritable:
          "Guarda los archivos en /documents/, por ejemplo /documents/data/ o /documents/data/shops.csv.",
        tooLargeMedia:
          "El archivo supera los {{limit}} MB, el máximo que se puede guardar aquí. El audio y el vídeo de hasta {{mediaLimit}} MB no hace falta guardarlos: pasa este enlace directamente a {{tools}}.",
        tooLarge:
          "El archivo ocupa más de {{limit}} MB, el máximo que se puede guardar aquí. La misma dirección volverá a fallar: usa un extracto más pequeño o un enlace de descarga filtrado, o descarga el archivo tú mismo desde su dirección.",
        notPublic: "Solo se pueden descargar direcciones http(s) públicas.",
        robots:
          "El archivo robots.txt del sitio bloquea la descarga automática de este archivo. Usa una fuente pública que permita el acceso automatizado o adjunta una copia que tengas permiso para compartir.",
        httpStatus:
          "El sitio respondió HTTP {{status}} para este archivo. Revisa el enlace o usa otra fuente.",
        empty:
          "El sitio devolvió un archivo vacío. Comprueba el enlace de descarga o usa otra fuente.",
        failed:
          "No se pudo descargar el archivo. Revisa el enlace o inténtalo más tarde.",
        storeFailed:
          "El archivo se descargó, pero no se pudo guardar. Inténtalo de nuevo.",
      },
      ownApiUrl:
        "Esta URL corresponde a un endpoint de la API de esta aplicación. Usa {{tool}} para encontrar la herramienta adecuada y llámala con los parámetros indicados.",
      ownInstanceUrl:
        "Esta página es de la propia app y muestra datos de la cuenta, así que no se puede obtener como una página web. Busca la herramienta adecuada con {{tool}} (cortex-read para archivos). Las páginas públicas de la app, como ayuda, documentación, precios y blog, sí se pueden leer con su URL sin parámetros.",
      privateCortexFile:
        "Este enlace abre un archivo privado de Cortex. Léelo con {{tool}} y la ruta {{path}}.",
      privateStorageFile:
        "En este enlace no hay ningún archivo tuyo, así que no se puede descargar. No construyas ni adivines enlaces: cópialo tal cual de este chat o del resultado de una herramienta. Para un documento de Cortex, indica su ruta de Cortex en {{reader}}.",
      privateStorageFileNoTools:
        "En este enlace no hay ningún archivo tuyo, así que no se puede descargar. No construyas ni adivines enlaces. Trabaja con lo que el usuario compartió en este chat.",
      ownStorageFileUnreadable:
        "El archivo está guardado, pero ahora mismo no se pudo leer. Vuelve a intentarlo en un momento.",
      privateThread:
        "Este enlace abre un chat. Usa {{tool}} con el ID del chat para leer los mensajes a los que tiene acceso tu cuenta.",
      validation: {
        title: "Error de validación",
        description: "El URL es inválido o desaparecido",
      },
      internal: {
        title: "Error de captura",
        description: "Se produjo un error al buscar el URL",
        // Dedicated key: `title` doubles as the generic errorTypes label, so the
        // detail placeholder lives here instead of leaking into those labels.
        detail: "Error de captura: {{message}}",
      },
      hostedRestricted:
        "La versión alojada solo abre páginas públicas. Si tienes permiso, abre la página con el navegador de [tu propia instancia]({{url}}).",
      hostedBrowserHint:
        "Prueba a abrir la página con el navegador de [tu propia instancia]({{url}}).",
      robotsDisallowed:
        "El archivo robots.txt de este sitio bloquea el acceso automatizado a esta URL. Usa una fuente pública que permita el acceso automatizado o adjunta una copia que tengas permiso para compartir.",
      robotsUnavailable:
        "No se pudo leer el archivo robots.txt del sitio, así que no se solicitó la página. Inténtalo más tarde o elige otra fuente pública.",
      robotsConnectionReset:
        "El sitio cortó la conexión antes de que se pudiera leer su robots.txt, así que no se solicitó la página. Así rechazan algunos sitios a los lectores automáticos y repetir la solicitud difícilmente servirá. Usa otra fuente pública.",
      directFileOverReadCap:
        "Esta dirección es un archivo de más de {{limit}} MB, demasiado grande para leerlo como página. Volver a leerlo fallará igual: usa saveTo con una ruta de Cortex para descargarlo (hasta {{saveLimit}} MB).",
      directUnsupportedContent:
        "Esta URL devuelve un archivo que el lector de páginas no puede procesar. Usa saveTo con una ruta de Cortex para descargarlo.",
      scraperUnavailable:
        "El servicio de consulta no pudo cargar esta página. Inténtalo más tarde o usa otra fuente.",
      target: {
        emptyBody:
          "Esta URL devolvió una respuesta vacía. Usa un enlace que abra directamente la página que quieres leer.",
        noContent:
          "Esta dirección no devuelve contenido (HTTP 204). Usa el enlace directo a la página que quieres consultar.",
        httpStatus:
          "El sitio respondió con HTTP {{status}}. Vuelve a intentarlo más tarde o usa otra fuente.",
        network: {
          timeout:
            "El sitio tardó demasiado en responder. Vuelve a intentarlo más tarde o usa otra fuente.",
          dns: "No se encontró ningún sitio en esta dirección. No adivines otra: busca el sitio o revisa cómo está escrito el enlace.",
          tls: "No se pudo establecer una conexión segura con el sitio. Revisa el enlace o usa otra fuente.",
          reset:
            "Se interrumpió la conexión con el sitio. Vuelve a intentarlo más tarde o usa otra fuente.",
        },
        badRequest:
          "El sitio rechazó la solicitud (HTTP 400). Comprueba el enlace y sus parámetros.",
        browserVerification:
          "El sitio bloquea a los lectores automáticos con una verificación, así que esta página no se puede leer. Repetir la petición no ayudará. Usa en su lugar un resultado de búsqueda u otra fuente pública.",
        authenticationRequired:
          "El sitio requiere iniciar sesión (HTTP 401). Repetir la petición no ayudará. Usa en su lugar un enlace público, un resultado de búsqueda u otra fuente.",
        accessDenied:
          "El sitio denegó el acceso (HTTP 403). Repetir la petición no ayudará. Usa en su lugar un resultado de búsqueda u otra fuente pública.",
        notFound:
          "El sitio no tiene ninguna página en esta dirección (HTTP 404). No adivines otra: busca la página o usa un enlace de los resultados de búsqueda.",
        methodNotAllowed:
          "El sitio rechazó la solicitud GET (HTTP 405). Usa un enlace que abra el contenido directamente en el navegador.",
      },
      notConfigured: {
        title:
          "La tecla {{label}} API no está configurada. Añadir {{envKey}} = <your-key> a tu archivo.env. Obtener su llave en {{url}}",
        description: "Configurar {{label}} para buscar páginas web",
      },
      timeout: {
        title: "Trae tiempo de salida.",
        description: "El lote URL se acabó.",
        detail:
          "Traer a {{url}} se dio un tiempo. La página puede ser demasiado lenta o indisponible.",
      },
    },
    success: {
      title: "Trae éxito",
      description: "El contenido de URL fue conseguido con éxito",
      detail: "Vestido {{url}}",
      mediaFile:
        "Esta dirección es un archivo ({{mimeType}}), no una página. Pásala a {{tool}} para ver u oír lo que contiene.",
    },
  },
  tags: {
    scraping: "Scraping",
    web: "Web",
    content: "Contenido",
  },
  cleanup: {
    post: {
      title: "URL Cache Cleanup",
      titleShort: "URL Cache Cleanup",
      description: "Eliminar archivos de caché URL más de 7 días",
      container: {
        title: "Resultados de limpieza",
        description: "Resumen de los archivos de caché eliminados",
      },
      response: {
        deletedCount: "Archivos suprimidos",
        totalScanned: "Total escaneado",
        retentionDays: "Días de retención",
      },
      success: {
        title: "Cache Cleaned",
        description: "Los archivos de caché Stale URL han sido eliminados",
      },
    },
    errors: {
      server: {
        title: "Error de limpieza",
        description: "Se produjo un error al limpiar el caché URL",
      },
    },
    name: "Limpieza de la caché de URL",
    description:
      "Elimina cada semana los archivos obsoletos de la caché de URL.",
  },
};
