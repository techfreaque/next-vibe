import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  post: {
    title: "Envío a IndexNow",
    titleShort: "IndexNow",
    description:
      "Avisa a Bing, Yandex, Seznam, Naver y Yep de cada URL nueva o cambiada del sitemap. Solo en producción, omite las URL ya enviadas.",
    tag: "SEO",
    fields: {
      force: {
        label: "Reenviar todo",
        description:
          "Enviar de nuevo todas las URL del sitemap, no solo las nuevas o cambiadas.",
      },
      dryRun: {
        label: "Simulación",
        description: "Contar las URL pendientes sin enviarlas.",
      },
    },
    response: {
      status: "Estado",
      host: "Host",
      totalUrls: "URL del sitemap",
      pendingUrls: "URL pendientes",
      submittedUrls: "URL enviadas",
      requests: "Solicitudes enviadas",
    },
    errors: {
      unauthorized: {
        title: "Sin sesión",
        description: "Inicia sesión como admin para enviar URL.",
      },
      forbidden: {
        title: "Solo admins",
        description: "Solo los admins pueden enviar URL a IndexNow.",
      },
      server: {
        title: "Envío fallido",
        description:
          "IndexNow rechazó el envío o no se pudo generar el sitemap. Revisa el log del servidor.",
      },
      unknown: {
        title: "Error inesperado",
        description: "Algo salió mal al enviar las URL.",
      },
      validation: {
        title: "Datos no válidos",
        description: "Revisa las opciones.",
      },
      keyUnreachable: {
        title: "Archivo de clave inaccesible",
        description:
          "El archivo de clave de IndexNow en la raíz del sitio no respondió 200 con la clave, así que no se envió nada. Revisa el log del servidor.",
      },
      network: {
        title: "IndexNow no responde",
        description:
          "La API de IndexNow no respondió. La próxima ejecución reenvía las URL pendientes.",
      },
    },
    success: {
      title: "Listo",
      description: "Ejecución de IndexNow terminada.",
    },
  },
  widget: {
    intro:
      "Consulta qué páginas del mapa del sitio quedan por enviar a IndexNow.",
    url: "URL de la página",
    urlHelp:
      "Deja el campo vacío para revisar todo el mapa del sitio o introduce una URL completa o una ruta como /en-GLOBAL/story.",
    checkUrl: "Revisar esta página",
    checkSitemap: "Revisar las URL pendientes",
    working: "Revisando el mapa del sitio…",
    submissionOptions: "Opciones de envío",
    clearUrl:
      "Borra la URL de la página para enviar las actualizaciones del mapa del sitio.",
    submitHelp: "Solo el sitio en producción puede avisar a los buscadores.",
    submit: "Enviar las URL nuevas y modificadas",
    cancel: "Cancelar",
    indexingNote:
      "IndexNow indica que se ha enviado una URL. Cada buscador decide si la indexa.",
    checkedUrl: "Página revisada",
    inSitemap: "En el mapa del sitio, pendiente de envío",
    alreadySent: "Esta versión se envió a IndexNow",
    outsideSitemap: "Esta página no figura en el mapa del sitio",
  },
  enums: {
    status: {
      submitted: "Enviado",
      unchanged: "Nada nuevo",
      dryRun: "Mapa del sitio revisado",
      notProduction: "Omitido (no es producción)",
    },
  },
  task: {
    description:
      "Cada 15 minutos: envía a IndexNow las URL nuevas o cambiadas del sitemap (Bing, Yandex y socios).",
  },
};
