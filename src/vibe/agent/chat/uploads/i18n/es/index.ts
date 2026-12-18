import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  category: "IA",
  tags: {
    uploads: "Subidas",
  },
  start: {
    title: "Iniciar subida grande",
    description: "Sube un vídeo o audio demasiado grande para un solo mensaje.",
    container: {
      title: "Iniciar subida grande",
      description:
        "Sube un vídeo o audio demasiado grande para un solo mensaje.",
    },
    threadId: {
      label: "ID del chat",
      description: "Chat al que va el archivo.",
    },
    rootFolderId: {
      label: "Carpeta raíz",
      description:
        "Carpeta del chat. Lo que subes en incógnito pertenece a este navegador.",
    },
    filename: {
      label: "Nombre del archivo",
      description: "Nombre del archivo elegido.",
    },
    mimeType: {
      label: "Tipo de archivo",
      description: "Tipo MIME del archivo.",
      validation: "Solo los vídeos y audios usan la subida grande.",
    },
    size: {
      label: "Tamaño en bytes",
      description: "Tamaño exacto del archivo.",
      validation: "El archivo supera el límite de subida.",
    },
    response: {
      uploadToken: "Token de subida",
      partSize: "Bytes por parte",
      partCount: "Número de partes",
    },
    success: {
      title: "Subida iniciada",
      description: "Ahora se envían las partes.",
    },
    errors: {
      validation: {
        title: "Subida no válida",
        description: "Revisa el archivo e inténtalo de nuevo.",
      },
      network: {
        title: "Conexión perdida",
        description: "La subida se cortó. Inténtalo de nuevo.",
      },
      unauthorized: {
        title: "Sesión no iniciada",
        description: "Inicia sesión o recarga la página e inténtalo de nuevo.",
      },
      forbidden: {
        title: "No permitido",
        description: "Esta subida es de otra persona.",
      },
      notFound: {
        title: "Subida no encontrada",
        description: "Vuelve a empezar la subida.",
      },
      server: {
        title: "La subida falló",
        description:
          "El almacenamiento no aceptó el archivo. Inténtalo de nuevo.",
      },
      unknown: {
        title: "La subida falló",
        description: "Algo salió mal. Inténtalo de nuevo.",
      },
      unsavedChanges: {
        title: "Cambios sin guardar",
        description: "Termina o cancela la subida primero.",
      },
      conflict: {
        title: "Conflicto de subida",
        description: "Esta subida ya terminó. Empieza otra.",
      },
    },
  },
  part: {
    title: "Subir parte",
    description: "Guarda una parte de una subida grande.",
    container: {
      title: "Subir parte",
      description: "Guarda una parte de una subida grande.",
    },
    uploadToken: {
      label: "Token de subida",
      description: "Token firmado del paso inicial.",
    },
    partNumber: {
      label: "Número de parte",
      description: "Posición de esta parte, desde 1.",
    },
    chunk: {
      label: "Datos de la parte",
      description: "Los bytes de esta parte.",
      validation: "La parte está vacía o supera el tamaño permitido.",
    },
    response: {
      etag: "Suma de control de la parte",
    },
    success: {
      title: "Parte guardada",
      description: "Parte guardada.",
    },
    errors: {
      validation: {
        title: "Subida no válida",
        description: "Revisa el archivo e inténtalo de nuevo.",
      },
      network: {
        title: "Conexión perdida",
        description: "La subida se cortó. Inténtalo de nuevo.",
      },
      unauthorized: {
        title: "Sesión no iniciada",
        description: "Inicia sesión o recarga la página e inténtalo de nuevo.",
      },
      forbidden: {
        title: "No permitido",
        description: "Esta subida es de otra persona.",
      },
      notFound: {
        title: "Subida no encontrada",
        description: "Vuelve a empezar la subida.",
      },
      server: {
        title: "La subida falló",
        description:
          "El almacenamiento no aceptó el archivo. Inténtalo de nuevo.",
      },
      unknown: {
        title: "La subida falló",
        description: "Algo salió mal. Inténtalo de nuevo.",
      },
      unsavedChanges: {
        title: "Cambios sin guardar",
        description: "Termina o cancela la subida primero.",
      },
      conflict: {
        title: "Conflicto de subida",
        description: "Esta subida ya terminó. Empieza otra.",
      },
    },
  },
  complete: {
    title: "Terminar subida grande",
    description: "Une las partes en un solo archivo guardado.",
    container: {
      title: "Terminar subida grande",
      description: "Une las partes en un solo archivo guardado.",
    },
    uploadToken: {
      label: "Token de subida",
      description: "Token firmado del paso inicial.",
    },
    parts: {
      label: "Partes",
      description: "Cada número de parte con su suma de control.",
    },
    response: {
      fileUrl: "Enlace del archivo",
      fileId: "ID del archivo",
      filename: "Nombre del archivo",
      mimeType: "Tipo de archivo",
      size: "Tamaño en bytes",
    },
    success: {
      title: "Subida terminada",
      description: "El archivo ya se puede adjuntar.",
    },
    errors: {
      validation: {
        title: "Subida no válida",
        description: "Revisa el archivo e inténtalo de nuevo.",
      },
      network: {
        title: "Conexión perdida",
        description: "La subida se cortó. Inténtalo de nuevo.",
      },
      unauthorized: {
        title: "Sesión no iniciada",
        description: "Inicia sesión o recarga la página e inténtalo de nuevo.",
      },
      forbidden: {
        title: "No permitido",
        description: "Esta subida es de otra persona.",
      },
      notFound: {
        title: "Subida no encontrada",
        description: "Vuelve a empezar la subida.",
      },
      server: {
        title: "La subida falló",
        description:
          "El almacenamiento no aceptó el archivo. Inténtalo de nuevo.",
      },
      unknown: {
        title: "La subida falló",
        description: "Algo salió mal. Inténtalo de nuevo.",
      },
      unsavedChanges: {
        title: "Cambios sin guardar",
        description: "Termina o cancela la subida primero.",
      },
      conflict: {
        title: "Conflicto de subida",
        description: "Esta subida ya terminó. Empieza otra.",
      },
    },
  },
  errors: {
    fileTypeNotAllowed: "No se pueden adjuntar archivos de tipo {{fileType}}.",
    storageFailed:
      "El almacenamiento no aceptó el archivo. Inténtalo de nuevo.",
    partMismatch:
      "Una parte del archivo llegó con un tamaño incorrecto. Envía el archivo otra vez.",
    partsIncomplete:
      "No llegaron todas las partes del archivo. Envía el archivo otra vez.",
    sessionExpired: "Esta subida caducó. Envía el archivo otra vez.",
    sessionInvalid: "Esta subida no es válida. Envía el archivo otra vez.",
    uploadInterrupted:
      "La subida del archivo no terminó. Revisa tu conexión y vuelve a enviar.",
  },
};
