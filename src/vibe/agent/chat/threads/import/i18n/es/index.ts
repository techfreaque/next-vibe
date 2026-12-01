import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  category: "Chat",
  tags: {
    threads: "Hilos",
    import: "Importar",
  },
  enums: {
    source: {
      chatgpt: "ChatGPT",
      claude: "Claude",
    },
  },
  post: {
    title: "Importar historial de chats",
    titleShort: "Importar chats",
    description:
      "Importa tu historial de ChatGPT o Claude desde su archivo de exportación (conversations.json). Cada conversación se convierte en un hilo privado dentro de una carpeta, con sus fechas originales. Si importas el mismo archivo otra vez, se omite lo que ya está. Gratis, sin llamadas a la IA.",
    intro:
      "Trae tu historial de ChatGPT y Claude. Y sigue hablando sin censura.",
    supported:
      "Sube conversations.json de tu exportación. Los ZIP no se leen: descomprime primero.",
    howTo: {
      title: "Cómo conseguir tu exportación",
      chatgpt:
        "ChatGPT: Configuración, Controles de datos, Exportar datos. Abre el enlace del correo, descomprime y elige conversations.json.",
      claude:
        "Claude: Configuración, Privacidad, Exportar datos. Abre el enlace del correo, descomprime y elige conversations.json.",
      privacy:
        "Todo va a tu carpeta privada. Las imágenes y archivos aparecen como una nota breve, no se descarga nada.",
    },
    conversations: {
      label: "Archivo de exportación (conversations.json)",
      description:
        "conversations.json de ChatGPT o Claude. El formato se detecta solo. Hasta 50 MB.",
      validation: {
        required: "Elige tu archivo conversations.json",
        tooLarge: "Archivo demasiado grande. El límite es 50 MB.",
      },
    },
    picker: {
      prompt: "Suelta aquí conversations.json o elige un archivo",
      choose: "Elegir archivo",
      change: "Cambiar archivo",
      clear: "Quitar archivo",
    },
    response: {
      source: { content: "Origen" },
      folderId: { content: "ID de carpeta" },
      folderUrl: { content: "Abrir carpeta" },
      imported: { content: "Conversaciones importadas" },
      duplicates: { content: "Ya importadas" },
      messages: { content: "Mensajes importados" },
      failed: { content: "Omitidas (vacías o con error)" },
      remaining: { content: "Pendientes para la próxima vez" },
    },
    folderName: "Importado de {{source}}",
    untitled: "Chat importado",
    placeholders: {
      image: "[Imagen no importada]",
      attachment: "[Adjunto no importado: {{name}}]",
      attachmentUnnamed: "[Adjunto no importado]",
      truncated: "[Mensaje recortado al importar]",
    },
    result: {
      imported: "Importadas de {{source}}: {{count}}. Ya son tuyas.",
      nothingNew:
        "Nada nuevo. Todo lo de este archivo de {{source}} ya está aquí.",
      stats:
        "Mensajes importados: {{messages}}. Conversaciones que ya estaban: {{duplicates}}. Conversaciones omitidas: {{failed}}.",
      remaining:
        "Conversaciones pendientes: {{remaining}}. Sube el mismo archivo otra vez para importar el resto.",
      openFolder: "Abrir chats importados",
      importAnother: "Importar otro archivo",
    },
    backButton: { label: "Atrás" },
    submitButton: {
      label: "Importar",
      loadingText: "Importando...",
    },
    success: {
      title: "Importación lista",
      description: "Tu historial de chats está en tu carpeta privada",
    },
    errors: {
      validation: {
        title: "Archivo no válido",
        description: "Revisa el archivo e inténtalo de nuevo",
      },
      tooLarge: "Archivo demasiado grande. El límite es 50 MB.",
      zip: "Eso es el archivo ZIP. Descomprímelo y sube conversations.json.",
      invalidJson: "Este archivo no es JSON válido. Sube conversations.json.",
      unknownFormat:
        "No hay conversaciones de ChatGPT ni de Claude. Sube conversations.json de la exportación.",
      network: {
        title: "Error de red",
        description: "No se pudo conectar con el servidor. Inténtalo de nuevo.",
      },
      unauthorized: {
        title: "Inicia sesión",
        description: "Inicia sesión para importar tu historial de chats",
      },
      forbidden: {
        title: "No permitido",
        description: "No puedes importar chats aquí",
      },
      notFound: {
        title: "No encontrado",
        description: "Destino de importación no encontrado",
      },
      server: {
        title: "La importación falló",
        description: "No pudimos importar tus chats. Inténtalo más tarde.",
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
        title: "Importación en curso",
        description:
          "Ya hay una importación en marcha para tu cuenta. Espera a que termine.",
      },
    },
  },
};
