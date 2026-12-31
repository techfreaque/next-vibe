import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  category: "Cuenta",
  get: {
    title: "Exportar mis datos",
    titleShort: "Datos de exportación",
    description:
      "Descargue todo lo que tenemos sobre usted: perfil, chats, recuerdos, habilidades, créditos, referencias, newsletter, direcciones. JSON más un resumen legible.",
    tags: { export: "Exportación de datos" },
    response: {
      json: { title: "Datos completos (JSON)" },
      jsonFilename: { title: "JSON nombre de archivo" },
      jsonUrl: { title: "Enlace al archivo JSON" },
      markdown: { title: "Resumen (detallado)" },
      markdownFilename: { title: "Nombre del archivo resumido" },
      markdownUrl: { title: "Enlace al resumen" },
    },
    success: {
      title: "Exportación lista",
      description: "Su archivo de datos fue generado",
    },
    md: {
      heading: "Exportación de sus datos",
      generated: "Generado",
      account: "Cuenta",
      email: "Correo electrónico",
      name: "Nombre",
      memberSince: "Miembro desde",
      contents: "Índice",
      records: "registros",
      note: "Los detalles completos están en el archivo JSON. Esta exportación sólo contiene datos vinculados a su cuenta.",
      files: "Archivos",
      filesNone: "No hay archivos guardados.",
      filesCount: "{{count}} archivos (subidas y contenido generado).",
      filesLinks:
        "Los enlaces de descarga funcionan mientras tenga la sesión iniciada en esta cuenta. No caducan y no se pueden compartir: el servidor comprueba su sesión en cada descarga.",
      filesTruncated:
        "Solo aparecen los {{max}} archivos más recientes. Escriba a soporte para recibir un archivo completo.",
      filesIncomplete:
        "Algunas lecturas del almacenamiento fallaron, así que pueden faltar archivos. Vuelva a exportar más tarde.",
      filesMore: "Otros {{count}} archivos están en el archivo JSON.",
    },
    widget: {
      intro:
        "Obtenga una copia de sus datos. Recibe un archivo JSON completo y un resumen legible en Markdown. Solo se incluyen sus propios datos.",
      downloadJson: "Descargar JSON",
      downloadMarkdown: "Descargar resumen",
      generate: "Preparar exportación",
      preparing: "Preparando...",
    },
    errors: {
      validation: {
        title: "Error de validación",
        description: "Solicitud inválida",
      },
      unauthorized: {
        title: "Se requiere autenticación",
        description: "Inicie sesión para exportar sus datos",
      },
      forbidden: {
        title: "Acceso denegado",
        description: "Usted no puede exportar estos datos",
      },
      notFound: {
        title: "No encontrado",
        description: "Cuenta no encontrada",
      },
      network: {
        title: "Error de red",
        description: "Ocurrió un error de red",
      },
      server: {
        title: "La exportación falló",
        description:
          "No podíamos generar su exportación. Inténtalo de nuevo más tarde.",
      },
      unknown: {
        title: "Error desconocido",
        description: "Ocurrió un error inesperado",
      },
      unsavedChanges: {
        title: "Cambios sin guardar",
        description: "Tienes cambios sin guardar",
      },
      conflict: {
        title: "Conflicto",
        description: "Se produjo un conflicto",
      },
    },
  },
};
