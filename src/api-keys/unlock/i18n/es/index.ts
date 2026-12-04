import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tag: "Acceso a la API",
  enums: {
    unlockSource: {
      noCardPayment: "Sin pago con tarjeta",
      waitingPeriod: "Periodo de espera cumplido",
      verified: "Identidad verificada",
      admin: "Cuenta de administrador",
      locked: "Limitado",
    },
    verificationStatus: {
      pending: "Pendiente de revisión",
      approved: "Aprobada",
      rejected: "Rechazada",
    },
    documentType: {
      passport: "Pasaporte",
      idCard: "Documento de identidad",
      drivingLicence: "Permiso de conducir",
    },
    rejectReason: {
      nameMismatch: "el nombre no coincide con el del pago con tarjeta",
      unreadable: "la foto está demasiado borrosa o cortada para leerla",
      notAnId:
        "el archivo no es un pasaporte, un documento de identidad ni un permiso de conducir",
      expired: "el documento está caducado",
      other: "no pudimos confirmarlo con esta foto",
    },
    decision: {
      approve: "Aprobar",
      reject: "Rechazar",
    },
  },
  errors: {
    validation: {
      title: "Revisa los datos",
      description: "Faltan campos o alguno no es válido.",
    },
    unauthorized: {
      title: "Inicia sesión primero",
      description: "Inicia sesión para ver o desbloquear tu acceso a la API.",
    },
    server: {
      title: "Algo falló por nuestra parte",
      description: "No pudimos terminar. Inténtalo de nuevo en un minuto.",
    },
    unknown: {
      title: "Error inesperado",
      description: "Algo salió mal. Inténtalo de nuevo.",
    },
    network: {
      title: "Sin conexión",
      description: "Revisa tu conexión e inténtalo de nuevo.",
    },
    forbidden: {
      title: "No permitido",
      description: "Tu cuenta no puede hacer esto.",
    },
    notFound: {
      title: "No encontrado",
      description: "No encontramos esta cuenta ni esta verificación.",
    },
    conflict: {
      title: "Ahora no es posible",
      description:
        "Choca con el estado actual. Recarga la página e inténtalo de nuevo.",
    },
    unsaved: {
      title: "Cambios sin guardar",
      description: "Primero envía o descarta tus cambios.",
    },
  },
  status: {
    title: "Desbloqueo de la API",
    titleShort: "Desbloqueo de la API",
    description:
      "Por qué tu uso de la API está limitado, cuándo se desbloquea y cómo desbloquearlo ya con una verificación de identidad.",
    response: {
      status: "Estado del desbloqueo",
    },
    success: {
      title: "Estado cargado",
      description: "Tu estado de desbloqueo de la API está al día.",
    },
    widget: {
      lockedTitle: "Por ahora tu uso de la API está limitado",
      why: "Con tarjetas robadas se vacían créditos de IA a través de la API, y cada contracargo nos cuesta además una comisión. Por eso los créditos pagados con tarjeta desbloquean la API completa {{days}} días después de tu primer pago con tarjeta, o al instante en cuanto verifiquemos tu identidad.",
      meanwhile:
        "En el chat tus créditos funcionan como siempre. La API puede cobrar hasta {{cap}} créditos al día, suficiente para probar tu integración.",
      usedToday: "Créditos de API usados hoy: {{spent}} de {{cap}}",
      resets: "El cupo diario se renueva a medianoche UTC.",
      trusted:
        "Además, {{credits}} créditos de pagos en cripto o regalos que la API puede usar sin límite.",
      unlocksAt: "Se desbloquea solo el {{date}} (quedan {{remaining}}).",
      remainingDays: "{{count}} días",
      remainingHours: "{{count}} h",
      verifyOnly:
        "Por un reembolso, una disputa o una verificación rechazada, esta cuenta solo se desbloquea con una verificación de identidad aprobada.",
      pending:
        "Verificación enviada el {{date}}. La revisa una persona de nuestro equipo, normalmente en un día laborable. Te enviamos el resultado por email.",
      rejected:
        "Tu última verificación fue rechazada: {{reason}}. Puedes enviar otra.",
      verifyCta: "Desbloquear ya verificando tu identidad",
      unlockedTitle: "Acceso completo a la API",
      source: {
        noCardPayment:
          "Esta cuenta no tiene pagos con tarjeta, así que no hay nada que desbloquear.",
        waitingPeriod:
          "Desbloqueado: tu primer pago con tarjeta tiene más de {{days}} días.",
        verified:
          "Desbloqueado gracias a tu verificación de identidad aprobada.",
        admin: "Cuenta de administrador: sin límites.",
      },
      loading: "Cargando tu estado de la API…",
    },
  },
  submit: {
    title: "Desbloquea la API verificando tu identidad",
    titleShort: "Verificación",
    description:
      "Envía una foto de tu pasaporte, documento de identidad o permiso de conducir. Comparamos el nombre con el de tu pago con tarjeta y desbloqueamos la API.",
    intro:
      "Envía una foto de tu pasaporte, documento de identidad o permiso de conducir. Comparamos el nombre con el de tu pago con tarjeta. Si coinciden, la API completa se desbloquea al momento.",
    privacy: {
      title: "Qué pasa con tu foto",
      manual:
        "La revisa a mano una persona de nuestro equipo. Sin reconocimiento facial automático ni servicios de verificación externos.",
      noStorage:
        "La foto nunca se guarda en nuestra app ni en nuestra base de datos. Solo está en nuestro buzón de revisión hasta que decidimos.",
      deletion:
        "La borramos en cuanto decidimos, se apruebe o no. Solo guardamos la decisión y su fecha.",
      redact:
        "Puedes tapar el número del documento. Solo necesitamos que se lean tu nombre y tu foto.",
    },
    fields: {
      documentType: {
        label: "Documento",
        description: "Qué documento aparece en la foto.",
      },
      document: {
        label: "Foto del documento",
        description:
          "JPG, PNG, WebP, HEIC o PDF, hasta 8 MB. La cara con tu nombre y tu foto.",
        validation: {
          required: "Añade una foto de tu documento.",
          tooLarge: "El archivo pesa más de 8 MB.",
        },
      },
      selfie: {
        label: "Selfie sujetando el documento (opcional)",
        description:
          "Acelera la revisión. En el móvil puedes hacerlo aquí mismo con la cámara.",
      },
      consent: {
        label:
          "Acepto que unbottled.ai revise este documento para desbloquear mi acceso a la API y lo borre después de decidir.",
        description:
          "Obligatorio. Sin tu permiso no podemos mirar el documento.",
        validation: {
          required: "Marca la casilla para que podamos revisar el documento.",
        },
      },
    },
    response: {
      verificationId: "Verificación",
      status: "Estado",
    },
    backButton: "Atrás",
    submitButton: {
      label: "Enviar a revisión",
      loading: "Enviando…",
    },
    success: {
      title: "Verificación enviada",
      description:
        "La revisa una persona de nuestro equipo, normalmente en un día laborable. Te enviamos el resultado por email.",
    },
    done: "Recibido. La revisamos a mano, normalmente en un día laborable, y te enviamos el resultado por email. Tu foto se borra en cuanto decidimos.",
    errors: {
      alreadyUnlocked:
        "Tu acceso a la API ya está desbloqueado. No hace falta verificar nada.",
      alreadyPending:
        "Ya enviaste una verificación. Espera el resultado antes de mandar otra.",
      badDocument:
        "No podemos leer este archivo. Envía un JPG, PNG, WebP, HEIC o PDF de hasta 8 MB.",
      badSelfie:
        "No podemos leer el selfie. Envía un JPG, PNG, WebP o HEIC de hasta 8 MB.",
      mailFailed:
        "No pudimos pasar tu verificación a revisión. No se guardó nada. Inténtalo de nuevo en unos minutos.",
    },
  },
  review: {
    list: {
      title: "Verificaciones por revisar",
      titleShort: "Verificaciones",
      description:
        "Verificaciones de quienes pagaron con tarjeta y quieren la API completa antes de que acabe el periodo de espera. Las imágenes están en el correo de revisión.",
      response: {
        pending: "Esperando decisión",
      },
      success: {
        title: "Lista cargada",
        description: "Estas verificaciones esperan una decisión.",
      },
      widget: {
        empty: "No hay verificaciones pendientes.",
        submitted: "Enviada: {{date}}",
        selfie: "selfie adjunto",
        sameDocument: "Mismo archivo desde otras cuentas: {{count}}",
        approve: "Aprobar",
        reject: "Rechazar",
      },
    },
    decide: {
      title: "Decidir una verificación",
      titleShort: "Decidir",
      description:
        "Aprueba o rechaza una verificación. Justo después se borra el correo de revisión con las imágenes.",
      fields: {
        verificationId: {
          label: "Verificación",
          description: "El id del asunto del correo de revisión.",
        },
        decision: {
          label: "Decisión",
          description: "Aprobar desbloquea la API al instante.",
        },
        rejectReason: {
          label: "Motivo (si se rechaza)",
          description: "El usuario lo ve en el email con el resultado.",
        },
      },
      response: {
        status: "Estado",
        decidedAt: "Decidida el",
        documentDeleted: "Correo de revisión borrado",
      },
      backButton: "Atrás",
      submitButton: {
        label: "Guardar decisión",
        loading: "Guardando…",
      },
      success: {
        title: "Decisión guardada",
        description: "El usuario recibe un email con el resultado.",
      },
      widget: {
        deleted: "El correo de revisión con las imágenes está borrado.",
        notDeleted:
          "No se pudo borrar el correo de revisión. Bórralo a mano del buzón ahora mismo.",
      },
      errors: {
        reasonRequired: "Elige un motivo para el rechazo.",
        notPending: "Esta verificación no existe o ya está decidida.",
      },
    },
  },
  mail: {
    approved: {
      subject: "Tu acceso a la API está desbloqueado",
      greeting: "Hola, {{name}}:",
      body: "Hemos revisado tu documento. Tu acceso a la API está desbloqueado: sin límite diario, tus créditos funcionan en la API por completo.",
    },
    rejected: {
      subject: "Tu verificación no ha salido adelante",
      greeting: "Hola, {{name}}:",
      body: "No pudimos aprobar tu verificación de identidad: {{reason}}.",
      next: "Puedes enviar una foto nueva en tu página de claves de API. Tus créditos siguen funcionando en el chat y la API mantiene su cupo diario.",
    },
    deleted: "Tras esta decisión hemos borrado la foto de tu documento.",
    link: "Tus claves de API: {{url}}",
  },
};
