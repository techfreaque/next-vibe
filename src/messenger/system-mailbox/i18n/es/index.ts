import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  attachments: {
    label: "Archivos adjuntos",
    hint: "Elige o arrastra hasta {{count}} documentos o imágenes, con un máximo de {{size}} en total.",
    description:
      "En las herramientas, indica las rutas o las referencias de los archivos guardados (@path).",
    invalid: "Elige un documento o una imagen en un formato compatible.",
    tooLarge: "Los archivos adjuntos pueden ocupar hasta {{size}} en total.",
    unreadable: "No se pudo leer el archivo adjunto.",
    tooMany: "Elige hasta {{count}} archivos.",
    remove: "Quitar archivos adjuntos",
  },
  dailyMail: {
    previous: "Comparación con el período anterior",
    action:
      "Revisa los errores nuevos y los avisos financieros antes de actuar sobre las cifras.",
    subject: "Estado diario",
    window: "Estado de la plataforma en las últimas {{hours}} h",
    generated: "Generado",
    skipped: "Omitido",
    failed: "falló",
    missing: "Falta la tabla {{table}}",
    finance: "Finanzas",
    signups: "Registros",
    subscriptions: "Suscripciones",
    credits: "Créditos",
    funnel: "Embudo de conversión",
    incidents: "Incidentes de tareas",
    tasks: "Ejecuciones de cron",
    errors: "Errores en producción",
    newUsers: "Usuarios nuevos",
    totalUsers: "Total de usuarios",
    automated:
      "Registros automáticos: {{count}} (incluidos en los usuarios nuevos)",
    wave: "Una oleada de registros comparte ahora créditos gratuitos: {{count}} cuentas, {{wave}}. Deshacer: {{command}}",
    activeSubs: "Suscripciones activas",
    newSubs: "Nuevas",
    canceled: "Canceladas",
    spent: "Créditos usados: {{credits}} ({{events}} eventos de uso)",
    purchased: "Créditos comprados",
    visits: "Visitas",
    chats: "Chats",
    signup: "Registros",
    paid: "Pagos",
    retained: "Retenidos",
    opened: "Abiertos durante el periodo",
    open: "Abiertos ahora",
    runs: "Ejecuciones",
    failedRuns: "Fallidas o agotaron el tiempo",
    distinct: "Errores distintos: {{count}} ({{total}} apariciones)",
    occurrences: "{{count}} apariciones",
  },
  category: "Buzón de la plataforma",
  tag: "Buzón de la plataforma",

  task: {
    description:
      "Redacta el informe diario de estado interno y lo envía desde el buzón de la plataforma",
  },

  send: {
    title: "Enviar correo de la plataforma",
    titleShort: "Enviar correo",
    description:
      "Envía un correo transaccional desde el buzón de la plataforma y lo archiva en Enviados",
    container: {
      title: "Enviar correo de la plataforma",
      description:
        "Un destinatario, un mensaje. Se guarda en la carpeta Enviados tras la entrega.",
    },
    fields: {
      to: {
        label: "Destinatario",
        description: "Una única dirección de correo",
        placeholder: "nombre@example.com",
      },
      subject: {
        label: "Asunto",
        description: "Línea de asunto",
        placeholder: "¿De qué trata?",
      },
      body: {
        label: "Mensaje",
        description: "Cuerpo en texto plano",
        placeholder: "Escribe el mensaje...",
      },
      html: {
        label: "Cuerpo HTML",
        description: "Versión HTML sencilla opcional",
        placeholder: "<p>HTML opcional</p>",
      },
    },
    response: {
      messageId: "ID del mensaje",
      from: "De",
      to: "Para",
      storedInSent: "Archivado en Enviados",
      sentFolder: "Carpeta Enviados",
      sentLastHour: "Enviados en la última hora",
      rateLimitPerHour: "Límite por hora",
      waiting: "En espera de envío",
    },
    widget: {
      submit: "Enviar correo",
      submitting: "Enviando...",
      sent: "Correo enviado",
      filed: "Archivado en Enviados",
      waiting:
        "Aún sin enviar: límite por hora alcanzado. El correo saldrá solo.",
      notFiled: "Entregado, pero no archivado en Enviados",
      yes: "Sí",
      no: "No",
    },
    success: {
      title: "Correo enviado",
      description: "El mensaje se ha entregado al servidor de correo",
    },
  },

  inbox: {
    folders: {
      inbox: "Bandeja de entrada",
      sent: "Enviados",
    },
    title: "Bandeja de la plataforma",
    titleShort: "Bandeja",
    description:
      "Lista los mensajes recientes de INBOX del buzón de la plataforma",
    container: {
      title: "Bandeja de la plataforma",
      description:
        "Más recientes primero. Leer un mensaje nunca lo marca como leído.",
    },
    fields: {
      limit: {
        label: "Límite",
        description: "Cuántos mensajes devolver (1-200)",
        placeholder: "20",
      },
      beforeUid: {
        label: "Antes del UID",
        description:
          "Muestra los mensajes anteriores a este UID. Déjalo vacío para ver los más recientes.",
      },
      unreadOnly: {
        label: "Solo no leídos",
        description: "Devolver únicamente mensajes sin leer",
      },
      folder: {
        label: "Carpeta",
        description:
          "Carpeta de correo a listar (Bandeja de entrada o Enviados)",
      },
    },
    response: {
      nextBeforeUid: "UID límite para la página siguiente",
      address: "Buzón",
      messages: {
        forwardedFrom: "Reenviado desde {{sender}}",
        forwardedFromLabel: "Remitente original",
        title: "Mensajes",
        uid: "UID",
        from: "De",
        subject: "Asunto",
        date: "Fecha",
        snippet: "Extracto",
        unread: "Sin leer",
      },
    },
    widget: {
      clearFilters: "Quitar filtros",
      search: "Buscar en el correo",
      previousPage: "Mensajes más recientes",
      nextPage: "Mensajes anteriores",
      submit: "Actualizar bandeja",
      submitting: "Cargando...",
      empty: "Sin mensajes",
      emptyDescription: "Nada coincide con estos filtros.",
      unread: "Sin leer",
      noSubject: "(sin asunto)",
      open: "Abrir",
    },
    success: {
      title: "Bandeja cargada",
      description: "Mensajes obtenidos del buzón de la plataforma",
    },
  },

  message: {
    attachmentExport: {
      title: "Guardar un archivo adjunto",
      description:
        "Ejecuta mail-read-attachment en la CLI con el UID del mensaje, la validez de UID de la bandeja y el ID de la parte que muestra mail-read.",
      done: "Archivo adjunto guardado",
    },
    title: "Leer correo de la plataforma",
    titleShort: "Leer correo",
    description:
      "Obtiene un mensaje de INBOX del buzón de la plataforma por UID",
    container: {
      title: "Leer correo de la plataforma",
      description: "Cuerpo completo de un mensaje. No lo marca como leído.",
    },
    fields: {
      uid: {
        label: "UID",
        description: "UID del mensaje obtenido de la bandeja de entrada",
        placeholder: "42",
      },
    },
    response: {
      uid: "UID",
      from: "De",
      to: "Para",
      subject: "Asunto",
      date: "Fecha",
      messageId: "ID del mensaje",
      unread: "Sin leer",
      bodyText: "Cuerpo",
      attachments: {
        title: "Adjuntos",
        partId: "ID de parte",
        filename: "Nombre de archivo",
        mimeType: "Tipo MIME",
        size: "Tamaño",
      },
    },
    widget: {
      submit: "Leer mensaje",
      submitting: "Cargando...",
      unread: "Sin leer",
      noSubject: "(sin asunto)",
      unnamedAttachment: "(adjunto sin nombre)",
    },
    success: {
      title: "Mensaje cargado",
      description: "Mensaje obtenido del buzón de la plataforma",
    },
  },

  report: {
    title: "Informe diario de estado",
    titleShort: "Informe diario",
    description:
      "Redacta el informe de la plataforma de las últimas 24 h y lo envía desde el buzón de la plataforma",
    container: {
      title: "Informe diario de estado",
      description:
        "Registros, suscripciones, consumo de créditos, embudo, incidencias de tareas y errores. Texto plano.",
    },
    fields: {
      to: {
        label: "Destinatario",
        description:
          "Déjalo vacío para usar la dirección de informes configurada",
        placeholder: "nombre@example.com",
      },
      dryRun: {
        label: "Solo vista previa",
        description: "Redacta el informe sin enviarlo",
      },
    },
    response: {
      subject: "Asunto",
      body: "Informe",
      recipient: "Destinatario",
      sent: "Enviado",
      sections: "Secciones incluidas",
      skippedSections: "Secciones omitidas",
    },
    widget: {
      submit: "Enviar informe",
      submitting: "Redactando...",
      sent: "Informe enviado",
      preview: "Vista previa",
    },
    success: {
      title: "Informe listo",
      description: "El informe diario de estado se ha redactado",
    },
  },

  replyProtection: {
    allowSecondReply: "Permitir una segunda respuesta",
    secondReplyReason: "Motivo de la segunda respuesta",
    answered: "Respondido",
    inReplyTo: "ID del mensaje en In-Reply-To",
    references: "References",
    referencesDescription:
      "Escribe los ID de los mensajes separados por espacios, del más antiguo al más reciente. Si In-Reply-To está vacío, el último ID indica a qué mensaje respondes.",
  },
  ops: {
    readEInvoice: "Leer como factura electrónica",
    replyDraft: {
      title: "Guardar borrador de respuesta",
      description:
        "Guarda una respuesta en la carpeta Borradores del buzón para revisión.",
      folder: "Carpeta Borradores",
      done: "Borrador guardado",
      submit: "Guardar borrador",
      submitting: "Guardando borrador…",
    },
    unreadCount: "Sin leer",
    matchingCount: "Mensajes coincidentes",
    uidValidity: {
      label: "Validez de UID de la bandeja",
      description:
        "Copia el valor de validez de UID de la lista de la bandeja.",
    },
    body: {
      label: "Mensaje en Markdown",
      description:
        "Usa encabezados, listas y tablas. El correo incluye también una copia en texto plano.",
    },
    tagLinks: {
      label: "Etiquetar enlaces de prospección",
      description:
        "Añade parámetros UTM a los enlaces de unbottled.ai. Déjalo desactivado para backlinks y artículos.",
    },
    utmCampaign: "Campaña UTM (opcional)",
    utmContent: "Contenido UTM (opcional)",
    markSeen: {
      title: "Marcar correos como leídos",
      description:
        "Marca mensajes concretos de la bandeja como leídos usando sus UID de IMAP.",
      uids: "UIDs de mensajes",
      uidDescription: "Copia cada UID de la lista de la bandeja.",
      marked: "Marcados como leídos",
      missing: "UIDs no encontrados en la bandeja",
      none: "Ninguno",
      submit: "Marcar como leídos",
      submitting: "Actualizando…",
      done: "Indicadores actualizados",
      doneDescription: "Revisa qué UIDs se marcaron y cuáles faltan.",
    },
    suppression: {
      title: "Importar reglas de exclusión",
      description:
        "Añade reglas de direcciones y dominios a la lista compartida de exclusión.",
      digests: "Huellas de las reglas",
      digestDescription:
        "Introduce huellas SHA-256 en minúsculas de las reglas normalizadas.",
      accepted: "Reglas aceptadas",
      added: "Nuevas reglas añadidas",
      submit: "Importar reglas",
      importing: "Importando…",
      done: "Reglas de exclusión importadas",
      doneDescription:
        "Las reglas aceptadas están activas para respuestas del buzón y envíos en Markdown.",
    },
    ticketRef: {
      label: "Guardado en ticket",
      description:
        "Ticket en el que se guardó este correo como respuesta de soporte. Vacío si el asunto no indica ningún ticket.",
    },
    reply: {
      title: "Responder al correo",
      description:
        "Envía una respuesta en Markdown dentro de la conversación del mensaje seleccionado. Si el asunto incluye un número de ticket como [#T-42] y la respuesta va al cliente de ese ticket, también se guarda en el ticket como respuesta de soporte.",
      submit: "Enviar respuesta",
    },
    send: {
      title: "Enviar correo en Markdown",
      description:
        "Envía un mensaje desde el buzón de Thea a un destinatario. Incluye un número de ticket como [#T-42] en el asunto para guardarlo también en ese ticket como respuesta de soporte.",
      recipient: "Introduce la dirección de correo del destinatario.",
    },
    fileInvoice: {
      title: "Archivar adjunto como factura de proveedor",
      titleShort: "Archivar factura adjunta",
      description:
        "Obtiene un PDF adjunto de un mensaje de la bandeja y lo procesa mediante el flujo de subida de facturas de proveedor (lectura, deduplicación SHA-256, conciliación bancaria y borrador).",
      fields: {
        partId: {
          label: "ID de parte del adjunto",
          description: "ID de parte del PDF adjunto obtenido de mail-read.",
          placeholder: "2",
        },
        companyId: {
          label: "Empresa",
          description: "La empresa que recibió la factura.",
        },
        vendorId: {
          label: "Proveedor",
          description: "El proveedor que envió la factura.",
        },
        filename: {
          label: "Nombre de archivo",
          description:
            "Nombre alternativo opcional para el archivo guardado. Por defecto se usa el nombre del adjunto.",
        },
        debitAccountId: {
          label: "Contabilizar en cuenta",
          description:
            "Cuenta de gasto para esta factura, o la cuenta de saldo prepago para recargas.",
        },
        reference: {
          label: "Número de factura",
          description: "Corrígelo si la lectura fue incorrecta.",
        },
        date: {
          label: "Fecha de factura",
          description: "Fecha impresa en la factura.",
        },
        currency: {
          label: "Moneda",
          description: "Moneda de la factura.",
        },
        grossAmount: {
          label: "Total con impuestos",
          description:
            "Importe facturado por el proveedor con impuestos incluidos, con punto decimal, p. ej. 119.00.",
        },
        taxAmount: {
          label: "Impuesto",
          description:
            "Impuesto indicado en la factura. 0 si no aparece ninguno.",
        },
        bankDraftBillId: {
          label: "Pago ya contabilizado",
          description:
            "Factura creada a partir del pago bancario que sigue esperando este justificante.",
        },
        dryRun: {
          label: "Solo leer, sin guardar",
          description:
            "Muestra lo leído y el pago coincidente sin guardar ninguna factura.",
        },
      },
      response: {
        documentSha256: "SHA-256 del documento",
        outcome: "Resultado",
        extracted: "Leído del PDF",
        issue: "Problema de lectura",
        missing: "Aún falta",
        billId: "Factura",
        archivedOriginalId: "Original archivado",
        bankMatches: "Pagos bancarios coincidentes",
      },
      widget: {
        actionButton: "Archivar como factura de proveedor",
        attachmentSummary: "Adjunto",
      },
      success: {
        title: "Factura adjunta procesada",
        description:
          "El PDF adjunto se procesó mediante el flujo de facturas de proveedor.",
      },
    },
  },

  errors: {
    replyAlreadySent:
      "Ya se envió una respuesta a las {{time}} con el asunto «{{subject}}».",
    replyReserved:
      "A las {{time}} se reservó el envío de una respuesta con el asunto «{{subject}}». El envío está pendiente o no se pudo confirmar.",
    secondReplyReasonRequired: "Indica el motivo de la segunda respuesta.",
    invalidReplyHeaders:
      "Usa ID de mensaje válidos en In-Reply-To y References.",
    replyCheckFailed:
      "No se pudo comprobar ni reservar la respuesta. No se envió ningún correo.",
    mailDeliveryFailed: "El servidor de correo no pudo aceptar el mensaje.",
    mailConnectionFailed: "No se pudo conectar al buzón.",
    cannotReply: "Este mensaje debe tener una sola dirección de respuesta.",
    replyInvalidMessageId: "El Message-ID de este mensaje no es válido.",
    replySelfAddress: "La dirección de respuesta pertenece a este buzón.",
    replyOriginalUnresolved:
      "No se pudo identificar el mensaje original del reenvío.",
    staleInbox:
      "Los IDs de la bandeja han cambiado. Actualiza la bandeja y usa los IDs actuales.",
    suppressionUnavailable:
      "La lista compartida de exclusión no está disponible.",
    suppressedRecipient: "El destinatario está en la lista de exclusión.",
    neverContactRecipient:
      "Esta dirección está en la lista de no contactar nunca. No se envió nada.",
    unauthorized: {
      title: "No autorizado",
      description: "Se requiere autenticación",
    },
    forbidden: {
      title: "Prohibido",
      description:
        "Solo los administradores pueden usar el buzón de la plataforma",
    },
    server: {
      title: "Error del servidor",
      description: "Error en la solicitud al buzón de la plataforma",
    },
    unknown: {
      title: "Error desconocido",
      description: "Ha ocurrido un error desconocido",
    },
    validation: {
      title: "Error de validación",
      description: "Parámetros de solicitud no válidos",
    },
    notConfigured:
      "El buzón de la plataforma no está configurado. Define THEA_MAIL_ADDRESS, THEA_MAIL_HOST y THEA_MAIL_PASSWORD.",
    invalidRecipient:
      "El destinatario debe ser una única dirección de correo válida",
    noRecipient:
      "Falta destinatario. Indica uno o configura THEA_MAIL_REPORT_TO.",
    smtpFailed: "El servidor de correo rechazó el mensaje: {{error}}",
    imapFailed: "No se pudo acceder al buzón: {{error}}",
    messageNotFound:
      "No hay ningún mensaje con ese UID en esta carpeta. Cada carpeta numera sus propios mensajes: tome el UID y la carpeta de system-mail-inbox.",
    attachmentNotFound:
      "No hay ningún adjunto con ese ID de parte en este mensaje",
    attachmentNotPdf: "El adjunto seleccionado no es un archivo PDF válido.",
    attachmentTooLarge: "El adjunto seleccionado supera los 2 MB.",
    reportFailed: "No se pudo redactar el informe: {{error}}",
  },
};
