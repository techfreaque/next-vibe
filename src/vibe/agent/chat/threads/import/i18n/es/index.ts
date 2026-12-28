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
      "Trae tu historial de ChatGPT o Claude con un archivo ZIP o conversations.json. Las conversaciones conservan sus fechas y quedan en una carpeta privada. Puedes importar el mismo archivo otra vez sin crear duplicados.",
    intro:
      "Trae tu historial de ChatGPT y Claude. Y sigue hablando sin censura.",
    supported: "Puedes usar el archivo ZIP o conversations.json.",
    howTo: {
      title: "Cómo conseguir tu exportación",
      chatgpt:
        "ChatGPT: solicita la exportación en Controles de datos, dentro de Configuración. Descarga el archivo desde el enlace del correo.",
      claude:
        "Claude: solicita la exportación en los ajustes de privacidad. Descarga el archivo desde el enlace del correo.",
      privacy:
        "Tus conversaciones quedan en una carpeta privada. Las imágenes y los adjuntos se sustituyen por una nota. Borramos el archivo subido al terminar de procesarlo.",
    },
    conversations: {
      label: "Archivo de exportación de chats",
      description:
        "El archivo y las conversaciones extraídas del ZIP pueden ocupar hasta {{limit}} MiB cada uno.",
      validation: {
        required: "Elige un archivo ZIP o conversations.json.",
        tooLarge:
          "El archivo o las conversaciones extraídas superan los {{limit}} MiB.",
      },
    },
    picker: {
      prompt: "Arrastra aquí el archivo de exportación o selecciónalo",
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
    uploading: "Subiendo el archivo… {{percent}} %",
    result: {
      skippedNames: "Conversaciones omitidas",
      unnamed: "Conversación {{position}} sin título",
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
      invalidZip:
        "No se pudo abrir el ZIP. Vuelve a descargar la exportación o elige conversations.json.",
      missingConversations:
        "Este ZIP no contiene conversations.json. Elige un archivo de exportación de ChatGPT o Claude.",
      validation: {
        title: "Archivo no válido",
        description: "Revisa el archivo e inténtalo de nuevo",
      },
      tooLarge:
        "El archivo o las conversaciones extraídas superan los {{limit}} MiB.",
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
