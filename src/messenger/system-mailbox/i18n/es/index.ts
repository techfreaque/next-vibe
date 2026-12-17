import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  category: "Plataforma Mailbox",
  tag: "Plataforma Mailbox",

  task: {
    description:
      "Componer el informe de estado interno diario y enviarlo desde el buzón de la plataforma",
  },

  send: {
    title: "Enviar correo de plataforma",
    titleShort: "Enviar correo",
    description:
      "Enviar un correo electrónico transaccional desde el buzón de la plataforma y archivarlo en Sent",
    container: {
      title: "Enviar correo de plataforma",
      description:
        "Un destinatario, un mensaje. Almacenado en la carpeta Sent después de la entrega.",
    },
    fields: {
      to: {
        label: "Recipiente",
        description: "Una sola dirección de correo electrónico",
        placeholder: "name@example.com",
      },
      subject: {
        label: "Asunto",
        description: "Título",
        placeholder: "¿De qué se trata esto?",
      },
      body: {
        label: "Mensaje",
        description: "Cuerpo de texto simple",
        placeholder: "Escribe el mensaje...",
      },
      html: {
        label: "Cuerpo HTML",
        description: "Opcional versión HTML simple",
        placeholder: "<p> Opcional HTML </p>",
      },
    },
    response: {
      messageId: "Mensaje ID",
      from: "Desde",
      to: "A",
      storedInSent: "Almacenado en Sent",
      sentFolder: "Carpeta enviada",
      sentLastHour: "Enviado en la última hora",
      rateLimitPerHour: "Limitación horaria",
    },
    widget: {
      submit: "Enviar correo",
      submitting: "Enviando…",
      sent: "Correo enviado",
      filed: "Filed in Sent",
      notFiled: "Entregado, pero no archivado en sentencia",
      yes: "Sí.",
      no: "No.",
    },
    success: {
      title: "Correo enviado",
      description: "El mensaje fue entregado al servidor de correos",
    },
  },

  inbox: {
    title: "Plataforma Inbox",
    titleShort: "Buzón de la plataforma",
    description: "Lista de mensajes recientes INBOX del buzón de la plataforma",
    container: {
      title: "Plataforma Inbox",
      description:
        "Lo más nuevo primero. La lectura nunca marca un mensaje como leído.",
    },
    fields: {
      limit: {
        label: "Limitación",
        description: "¿Cuántos mensajes hay que devolver (1-200)",
        placeholder: "20",
      },
      unreadOnly: {
        label: "Sólo falta leer",
        description: "Sólo devuelve mensajes no leídos",
      },
    },
    response: {
      address: "Mailbox",
      messages: {
        forwardedFrom: "Reenviado de {{sender}}",
        forwardedFromLabel: "Remitente original",
        title: "Mensajes",
        uid: "UID",
        from: "Desde",
        subject: "Asunto",
        date: "Fecha",
        snippet: "Snippet",
        unread: "No.",
      },
    },
    widget: {
      submit: "Refresh inbox",
      submitting: "Cargando...",
      empty: "No hay mensajes",
      emptyDescription: "Nada coincide con estos filtros.",
      unread: "No.",
      noSubject: "(sin tema)",
      open: "Abierto",
    },
    success: {
      title: "Caja de entrada cargada",
      description: "Mensajes recogidos del buzón de plataforma",
    },
  },

  message: {
    title: "Lea la plataforma Mail",
    titleShort: "Lea Mail",
    description: "Buscar un mensaje INBOX del buzón de plataforma por UID",
    container: {
      title: "Lea la plataforma Mail",
      description: "Cuerpo completo de un mensaje. No lo marca como leído.",
    },
    fields: {
      uid: {
        label: "UID",
        description: "Mensaje UID desde la lista de la caja",
        placeholder: "42",
      },
    },
    response: {
      uid: "UID",
      from: "Desde",
      to: "A",
      subject: "Asunto",
      date: "Fecha",
      messageId: "Mensaje ID",
      unread: "No.",
      bodyText: "Cuerpo",
      attachments: {
        title: "Archivos adjuntos",
        partId: "ID de parte",
        filename: "Nombre del archivo",
        mimeType: "Tipo MIME",
        size: "Tamaño",
      },
    },
    widget: {
      submit: "Texto",
      submitting: "Cargando...",
      unread: "No.",
      noSubject: "(sin tema)",
      unnamedAttachment: "(adjunto sin nombre)",
    },
    success: {
      title: "Mensaje cargado",
      description: "Mensaje recogido del buzón de la plataforma",
    },
  },

  report: {
    title: "Informe diario de estado",
    titleShort: "Informe diario",
    description:
      "Componga el último informe de plataforma-24h y envíelo por correo desde el buzón de plataforma",
    container: {
      title: "Daily Status Report",
      description:
        "Suscripciones, suscripciones, gasto de crédito, embudo, incidentes de tarea y errores. Texto sencillo.",
    },
    fields: {
      to: {
        label: "Recipiente",
        description: "Deja vacío para usar la dirección de informe configurada",
        placeholder: "name@example.com",
      },
      dryRun: {
        label: "Vista previa solamente",
        description: "Componga el informe pero no lo envíe",
      },
    },
    response: {
      subject: "Asunto",
      body: "Informe",
      recipient: "Recipiente",
      sent: "Sent",
      sections: "Seccións incluidas",
      skippedSections: "Secciones saltadas",
    },
    widget: {
      submit: "Enviar informe",
      submitting: "Componiendo...",
      sent: "Informe enviado",
      preview: "Vista previa",
    },
    success: {
      title: "Informe listo",
      description: "El informe diario sobre la situación se compuso",
    },
  },

  ops: {
    replyDraft: {
      title: "Guardar borrador de respuesta",
      description:
        "Guarda una respuesta en la carpeta de borradores del correo para revisarla.",
      folder: "Carpeta de borradores",
      done: "Borrador guardado",
      submit: "Guardar borrador",
      submitting: "Guardando borrador…",
    },
    unreadCount: "Sin leer",
    matchingCount: "Mensajes encontrados",
    uidValidity: {
      label: "Validez de UID de la bandeja",
      description: "Copia el valor de la lista de mensajes.",
    },
    body: {
      label: "Mensaje en Markdown",
      description:
        "Puedes usar encabezados, listas y tablas. El correo también incluye una versión de texto plano.",
    },
    tagLinks: {
      label: "Etiquetar enlaces de contacto",
      description:
        "Añade parámetros UTM a los enlaces de unbottled.ai. Déjalo desactivado para artículos y enlaces entrantes.",
    },
    utmCampaign: "Campaña UTM (opcional)",
    utmContent: "Contenido UTM (opcional)",
    markSeen: {
      title: "Marcar correos como leídos",
      description:
        "Marca como leídos los mensajes indicados mediante sus UID de IMAP.",
      uids: "UID de los mensajes",
      uidDescription: "Copia cada UID de la lista de mensajes.",
      marked: "Marcados como leídos",
      missing: "UID que faltan en la bandeja",
      none: "Ninguno",
      submit: "Marcar como leído",
      submitting: "Actualizando…",
      done: "Estado de lectura actualizado",
      doneDescription:
        "Comprueba qué UID se han marcado como leídos y cuáles faltan.",
    },
    suppression: {
      title: "Importar reglas de exclusión",
      description:
        "Añade direcciones y dominios a la lista de exclusión compartida.",
      digests: "Huellas de las reglas",
      digestDescription:
        "Introduce las huellas SHA-256 de las reglas normalizadas en minúsculas.",
      accepted: "Reglas aceptadas",
      added: "Reglas nuevas",
      submit: "Importar reglas",
      importing: "Importando…",
      done: "Reglas de exclusión importadas",
      doneDescription:
        "Las reglas ya se aplican a las respuestas y a los envíos en Markdown.",
    },
    ticketRef: {
      label: "Guardado en el ticket",
      description:
        "Ticket donde quedó guardado este correo como respuesta del soporte. Vacío si el asunto no nombra ningún ticket.",
    },
    reply: {
      title: "Responder a un correo",
      description:
        "Envía una respuesta en Markdown en el hilo del mensaje seleccionado. Si el asunto lleva un número de ticket como [#T-42] y la respuesta va al cliente de ese ticket, también se guarda en el ticket como respuesta del soporte.",
      submit: "Enviar respuesta",
    },
    send: {
      title: "Enviar correo en Markdown",
      description:
        "Envía un mensaje desde el buzón de Thea a un destinatario. Pon un número de ticket como [#T-42] en el asunto y el correo también se guarda en ese ticket como respuesta del soporte.",
      recipient: "Indica el correo electrónico de la persona destinataria.",
    },
    fileInvoice: {
      title: "Registrar adjunto como factura de proveedor",
      titleShort: "Registrar factura adjunta",
      description:
        "Obtiene un PDF adjunto de un correo y lo procesa mediante la carga de facturas de proveedor (lectura, deduplicación por SHA-256, conciliación bancaria y borrador).",
      fields: {
        partId: {
          label: "ID de parte del adjunto",
          description: "ID de parte del PDF obtenido con mail-read.",
          placeholder: "2",
        },
        companyId: {
          label: "Empresa",
          description: "La empresa que recibió la factura.",
        },
        vendorId: {
          label: "Proveedor",
          description: "El proveedor que emitió la factura.",
        },
        filename: {
          label: "Nombre del archivo",
          description:
            "Nombre opcional para el archivo archivado. Por defecto se usa el nombre del adjunto.",
        },
        debitAccountId: {
          label: "Cuenta de cargo",
          description:
            "Cuenta de gastos para esta factura o cuenta de saldo prepago para recargas.",
        },
        reference: {
          label: "Número de factura",
          description: "Corrígelo si la lectura no fue correcta.",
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
            "Importe total facturado con punto decimal, p. ej. 119.00.",
        },
        taxAmount: {
          label: "Impuesto",
          description:
            "Impuesto indicado en la factura. 0 si no muestra ninguno.",
        },
        bankDraftBillId: {
          label: "Pago ya registrado",
          description:
            "Borrador creado desde el pago bancario que espera esta factura.",
        },
        dryRun: {
          label: "Solo leer, no guardar",
          description:
            "Muestra los datos leídos y los pagos coincidentes sin guardar ninguna factura.",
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
        actionButton: "Registrar como factura de proveedor",
        attachmentSummary: "Adjunto",
      },
      success: {
        title: "Factura adjunta procesada",
        description:
          "El archivo PDF adjunto se procesó mediante la carga de facturas de proveedor.",
      },
    },
  },

  errors: {
    mailDeliveryFailed: "El servidor de correo no ha aceptado el mensaje.",
    mailConnectionFailed: "No se ha podido conectar con el buzón.",
    cannotReply:
      "El mensaje necesita un Message-ID válido y una única dirección de respuesta.",
    staleInbox:
      "Los identificadores del buzón han cambiado. Actualiza la lista y usa los UID actuales.",
    suppressionUnavailable:
      "La lista de exclusión compartida no está disponible.",
    suppressedRecipient: "El destinatario está en la lista de exclusión.",
    unauthorized: {
      title: "Se requiere autenticación",
      description: "Inicia sesión para continuar",
    },
    forbidden: {
      title: "Acceso denegado",
      description:
        "Sólo los administradores pueden utilizar el buzón de la plataforma",
    },
    server: {
      title: "Error del servidor",
      description: "La solicitud de buzón de plataforma falló",
    },
    unknown: {
      title: "Error desconocido",
      description: "Ocurrió un error desconocido",
    },
    validation: {
      title: "Error de validación",
      description: "Parámetros de solicitud no válidos",
    },
    notConfigured:
      "El buzón de la plataforma no está configurado. Juego THEA_MAIL_ADDRESS, THEA_MAIL_HOST y THEA_MAIL_PASSWORD.",
    invalidRecipient:
      "El destinatario debe ser una dirección de correo electrónico válida",
    noRecipient: "Sin receptor. Pase uno o conjunto THEA_MAIL_REPORT_TO.",
    rateLimited:
      "Plazo de envío al día ({{sent}} de {{limit}}). Inténtalo de nuevo más tarde.",
    smtpFailed: "El servidor de correo rechazó el mensaje: {{error}}",
    imapFailed: "No podía llegar al buzón de correo: {{error}}",
    messageNotFound: "No hay mensaje con ese UID en la bandeja de entrada",
    attachmentNotFound:
      "No hay ningún adjunto con ese ID de parte en este mensaje",
    attachmentNotPdf: "El adjunto seleccionado no es un archivo PDF válido.",
    attachmentTooLarge: "El adjunto seleccionado supera los 2 MB.",
    reportFailed: "No pudo componer el informe: {{error}}",
  },
};
