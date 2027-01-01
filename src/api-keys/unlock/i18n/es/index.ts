import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  reviewMail: {
    appealCooldown:
      "La cuenta seguirá limitada. Se podrá presentar otra apelación después de {{days}} días.",
    appeal: "Apelación para desbloquear la API {{id}}",
    check: "Verificación de identidad para desbloquear la API {{id}}",
    person: "Verificación humana de identidad para desbloquear la API {{id}}",
    refund: "Apelación de reembolso preventivo {{id}}",
    instructions:
      "Para evitar compras con tarjetas robadas, compara el nombre del documento con el del titular, comprueba el rostro y el código manuscrito y lee cualquier apelación antes de decidir.",
    personInstructions:
      "Una persona debe comprobar el nombre, los datos de la tarjeta, el rostro de la autofoto y el código antes de decidir. La revisión no se puede delegar a una IA.",
    rejectReason: "Motivo del rechazo anterior",
    message: "Mensaje del usuario",
    document: "Documento de identidad",
    absent: "Sin adjunto",
    selfie: "Se adjuntó una autofoto con el documento y el código",
    noSelfie: "Falta la autofoto",
    code: "Código manuscrito esperado: {{code}}. Rechaza si falta el rostro, el documento o el código exacto.",
    duplicates:
      "Otras cuentas que enviaron el mismo archivo: {{count}}. Comprueba si se reutilizó.",
    unique: "Ninguna otra cuenta ha enviado el mismo archivo.",
    cards: "Pagos con tarjeta, del más reciente al más antiguo",
    noCards: "No se encontraron pagos",
    holder: "Titular de la tarjeta",
    approve: "Aprobar",
    reject: "Rechazar",
    keep: "Mantén los adjuntos en el buzón de revisión hasta terminar.",
    cleanup:
      "La decisión inicia la limpieza del buzón. Si falla, borra manualmente el mensaje y los adjuntos.",
    personTime: "Responde en el plazo prometido de {{hours}} h desde el envío.",
    open: "Abrir la revisión en la web",
    database:
      "Las fotos se guardan en la base de datos y se eliminan al tomar la decisión.",
    refundDetails:
      "Revisa la apelación {{id}} en la sección de riesgo de pagos. El documento y la autofoto estarán disponibles hasta que decidas.",
  },
  lockedCase: {
    refundSubject: "API bloqueada tras un reembolso o una disputa",
    capSubject: "Una cuenta bloqueada alcanzó el límite de la API",
    insufficientSubject:
      "La solicitud superó el cupo restante de una cuenta bloqueada",
    refundIntro:
      "Se rechazó una solicitud /v1 porque se reembolsó o impugnó el pago con tarjeta de esta cuenta.",
    capIntro:
      "Una cuenta financiada con tarjeta agotó el cupo de /v1 durante el periodo de espera.",
    insufficientIntro:
      "Esta solicitud /v1 requería más créditos de los que quedaban en la cuenta bloqueada.",
    lockedSince: "Bloqueada desde",
    user: "Usuario",
    unlockCondition:
      "Un nuevo pago con tarjeta inicia otro periodo de espera. Aprobar la verificación de identidad también desbloquea la API.",
    allowance: "Cupo restante",
    window: "Cupo durante el periodo de espera",
    unlockAt: "Desbloqueo automático",
    rejected:
      "Tras rechazarse la verificación de identidad, solo un recurso aprobado desbloquea la API.",
    waiting:
      "Tras un reembolso o una disputa, el siguiente pago con tarjeta inicia otro periodo de espera.",
    cause:
      "Los clientes nuevos con tarjeta tienen {{window}} créditos para la API hasta que termina la espera. El límite funciona como debe.",
    ifNothing:
      "No se rompe nada. La API rechaza esta cuenta hasta que se desbloquee y el chat sigue funcionando.",
    step: "Mira los pagos de esta cuenta",
    stepEffect: "Solo hace falta si la persona nos escribe. No cambia nada.",
    stepLink: "Abrir los pagos",
    over: "Terminado: {{subject}}",
  },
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
    verificationKind: {
      idCheck: "Verificación de identidad",
      appeal: "Solicitud de revisión",
      refundAppeal: "Revisión de reembolso",
    },
    unlockHold: {
      cardVerification: "Verificación de pagos con tarjeta",
      paymentRisk: "Pago con tarjeta pendiente de verificación de identidad",
      rejectedCheck: "Verificación rechazada",
      awaitingCardPayment:
        "Tras un reembolso: a la espera de un nuevo pago con tarjeta",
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
    reviewer: {
      ai: "Que revise mi documento nuestra asistente de IA Thea",
      person: "Que revise mi documento una persona en lugar de la IA",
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
      "Por qué tu uso de la API está limitado, cuándo se desbloquea solo y cómo adelantarlo con una verificación de identidad opcional.",
    response: {
      status: "Estado del desbloqueo",
    },
    success: {
      title: "Estado cargado",
      description: "Tu estado de desbloqueo de la API está al día.",
    },
    widget: {
      paymentRiskTitle: "Verifica tu identidad para usar la API",
      cardVerificationError:
        "Tu banco no pudo confirmar la dirección de facturación de tus dos primeros pagos con tarjeta. Esta solicitud supera los {{remaining}} créditos que te quedan para usar la API. El límite termina el {{date}} (UTC). Un pago verificado con 3D Secure o una verificación de identidad aprobada pueden levantarlo antes. Consulta los detalles en {{url}}.",
      cardVerificationWhy:
        "Tu banco no pudo confirmar la dirección de facturación de tus dos primeros pagos con tarjeta. El límite de créditos de la API se mantiene hasta la fecha indicada. Puede levantarse antes si tu banco verifica un pago con 3D Secure o si se aprueba tu verificación de identidad.",
      paymentRiskWhy:
        "Así evitamos el fraude con tarjetas robadas. Mientras se revisa tu identidad, la API solo puede usar los créditos pagados con criptomonedas. Puedes seguir usando los demás créditos en el chat.",
      paymentRiskError:
        "Tus créditos pagados con criptomonedas no cubren esta solicitud a la API. Paga con criptomonedas o verifica tu identidad en {{url}} para usar los créditos pagados con tarjeta.",
      cryptoCredits:
        "{{credits}} créditos pagados con criptomonedas disponibles para la API.",
      paymentRiskVerify: "Iniciar la verificación de identidad",
      paymentRiskSupport: "Pedir ayuda con la verificación",
      lockedTitle: "Por ahora tu uso de la API está limitado",
      why: "Un pago con tarjeta puede venir de una tarjeta robada, y ese fraude suele descubrirse días después. Por eso el acceso completo a la API se habilita por sí solo {{days}} días después de tu primer pago con tarjeta. Los créditos que pagas con cripto sirven en la API al instante. La verificación de identidad opcional abre antes el acceso completo.",
      meanwhile:
        "Mientras esperas, la API y las instancias conectadas comparten un límite de {{cap}} créditos. Aquí puedes seguir usando tus créditos en el chat.",
      usedInWindow:
        "{{spent}} de {{cap}} créditos usados entre la API y las instancias conectadas",
      trusted:
        "Además, {{credits}} créditos de pagos en cripto o regalos que la API puede usar sin límite.",
      unlocksAt: "Se desbloquea solo el {{date}} (quedan {{remaining}}).",
      remainingDays: "{{count}} días",
      remainingHours: "{{count}} h",
      whyNoId:
        "Un pago con tarjeta puede venir de una tarjeta robada, y ese fraude suele descubrirse días después. Por eso el acceso completo a la API se habilita {{days}} días después de tu primer pago con tarjeta. Los pagos en cripto funcionan en la API al instante.",
      afterRefund:
        "Un pago de esta cuenta se reembolsó o se disputó. La API completa se desbloquea {{days}} días después de tu próximo pago con tarjeta. Los pagos en cripto funcionan en la API al instante.",
      rejectedHold:
        "Como tu verificación fue rechazada, esta cuenta no se desbloquea sola. Puedes pedirnos que revisemos esa decisión.",
      appealPending:
        "Pediste una revisión el {{date}}. Una persona de nuestro equipo leerá tu solicitud y te enviará el resultado por correo electrónico.",
      appealRejected: "Revisamos tu solicitud y no podemos desbloquear la API.",
      appealHint:
        "¿Se nos pasó algo? Cuéntanos qué debemos tener en cuenta y alguien de nuestro equipo revisará tu caso.",
      appealCta: "Pedir una revisión",
      appealLater: "Puedes pedir otra revisión a partir del {{date}}.",
      idCheckSoon: "La verificación de identidad llegará pronto.",
      code: "Tu código para el selfie:",
      codeHow:
        "Escribe este código a mano en un papel. Luego hazte un selfie sosteniendo tu documento y el papel, con tu cara, el documento y el código legibles. Ejemplo: un papel que dice {{example}} junto a tu pasaporte.",
      codeExpires: "Válido hasta el {{date}}. Después recibes un código nuevo.",
      pending:
        "Enviaste tu verificación el {{date}}. Nuestra asistente de IA Thea la revisará y te enviaremos el resultado por correo electrónico.",
      pendingPerson:
        "Enviaste tu verificación el {{date}}. Una persona de nuestro equipo la revisará, lo que puede tardar hasta {{hours}} horas. Te enviaremos el resultado por correo electrónico.",
      rejected: "No pudimos confirmar la identidad del titular de la tarjeta.",
      verifyCta: "Desbloquear antes con verificación opcional",
      waitingTitle: "Acceso completo a la API desde el {{date}}",
      idCheckOptional:
        "La verificación de identidad es opcional. Sin ella, la API se desbloquea sola en esa fecha.",
      unlockedTitle: "Acceso completo a la API",
      source: {
        noCardPayment:
          "Esta cuenta no tiene pagos con tarjeta, así que no hay nada que desbloquear.",
        waitingPeriod:
          "Desbloqueado: tu primer pago con tarjeta tiene más de {{days}} días.",
        verified:
          "Desbloqueado gracias a tu verificación de identidad aprobada.",
        appeal: "Desbloqueado tras revisar tu solicitud.",
        admin: "Cuenta de administrador: sin límites.",
      },
      loading: "Cargando tu estado de la API…",
      remoteRiskError:
        "Tus créditos pagados con criptomonedas no cubren esta solicitud a la API. Paga con criptomonedas o verifica tu identidad en {{url}} para usar los créditos pagados con tarjeta.",
      remoteAllowanceError:
        "El proveedor conectado limita el uso de créditos para evitar compras con tarjetas robadas, y los {{remaining}} créditos que te quedan no alcanzan para esta solicitud ({{url}}).",
      remoteWaitingError:
        "El proveedor conectado limita el uso de créditos durante {{days}} días tras un pago con tarjeta, porque el fraude con tarjetas robadas suele descubrirse días después. Los {{remaining}} créditos que te quedan no alcanzan para esta solicitud. El acceso completo se abre solo el {{date}} UTC. Los créditos pagados con cripto sirven al instante, y la verificación de identidad opcional abre antes el acceso completo: {{url}}",
      remoteVerify: "Verificar mi identidad",
      remoteReviewPrivacy:
        "La asistente de IA Thea comprueba tu documento y tu selfi con los datos del pago y el código, y la decisión inicia el borrado de las fotos del buzón de revisión.",
      reviewPrivacy:
        "Nuestra asistente de IA Thea comprueba tu documento y tu selfi con los datos del pago y el código de un solo uso. La decisión inicia el borrado de las fotos de nuestro buzón de revisión, y puedes pedir que una persona revise el resultado.",
      remoteErrorWithPrivacy: "{{reason}} {{privacy}}",
    },
  },
  submit: {
    title: "Desbloquea la API verificando tu identidad",
    titleShort: "Verificación",
    description:
      "Verificamos la identidad porque se han usado tarjetas robadas para comprar créditos. Nuestra asistente de IA Thea comprueba el documento y el selfi con el pago y el código, y la decisión inicia el borrado de las fotos del buzón de revisión.",
    intro:
      "Verificamos la identidad porque se han usado tarjetas robadas para comprar créditos. Envía una foto de tu pasaporte, documento de identidad o licencia de conducir y un selfi con el documento y el código.",
    privacy: {
      title: "Qué pasa con tu foto",
      aiReview:
        "Nuestra asistente de IA Thea comprueba el nombre del documento con el del pago, compara tu cara con la foto del documento y verifica el código escrito a mano. Luego decide si aprueba la verificación.",
      provider:
        "Anthropic (EE. UU.) procesa las fotos y los datos necesarios para la revisión con IA, directamente o a través de OpenRouter.",
      human:
        "Si Thea rechaza la verificación, aquí puedes pedir que una persona revise la decisión.",
      noStorage:
        "Las fotos llegan a nuestro buzón de revisión. En la base de datos guardamos el registro de la verificación.",
      deletion:
        "La decisión activa el borrado del correo con las fotos de nuestro buzón de revisión. Conservamos el registro y una huella digital del archivo para detectar si distintas cuentas envían el mismo documento.",
      redact:
        "Puedes tapar el número del documento. Deja a la vista tu nombre, la foto, el tipo de documento y la fecha de vencimiento.",
      personReview:
        "Una persona de nuestro equipo, el operador del servicio, comprueba el nombre del documento con el del pago, compara tu cara con la foto del documento, verifica el código escrito a mano y luego decide.",
      personNoAi:
        "Tus fotos no llegan a ningún proveedor de IA. Se quedan en nuestra base de datos, en nuestros servidores en Alemania, y solo el operador las ve en nuestra área de administración.",
      personDeletion:
        "Con la decisión borramos tus fotos de nuestra base de datos. Conservamos el registro y una huella digital del archivo para detectar si distintas cuentas envían el mismo documento.",
      linkPrefix: "Todos los detalles:",
      link: "Política de privacidad, verificación de identidad para la API",
    },
    fields: {
      reviewer: {
        label: "Quién revisa tu documento",
        description:
          "Por defecto lo revisa nuestra asistente de IA Thea. Si eliges a una persona, tus fotos no llegan a ningún proveedor de IA.",
      },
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
        label: "Selfie con tu documento y el código",
        description:
          "Tú, sosteniendo el documento junto a un papel con tu código de un solo uso de la página de claves API, escrito a mano. JPG, PNG, WebP o HEIC, hasta 8 MB.",
        validation: {
          required: "Añade el selfie con tu documento y el código.",
        },
      },
      consent: {
        label:
          "Acepto que la asistente de IA Thea compruebe la foto de mi documento y los datos del pago, y decida si habilita mi acceso a la API. Anthropic (EE. UU.) procesa las fotos y los datos de la revisión, y puedo pedir que una persona revise la decisión.",
        description:
          "Consentimiento obligatorio según los artículos 6.1.a y 22.2.c del RGPD. Puedes retirarlo en cualquier momento.",
        validation: {
          required:
            "Marca la casilla para que Thea pueda revisar tu documento.",
        },
      },
      biometricConsent: {
        label:
          "Acepto que Thea compare mi cara en el selfi con la foto de mi documento. La comparación puede implicar el uso de datos biométricos.",
        personLabel:
          "Acepto que una persona del equipo de unbottled.ai compare mi cara en el selfi con la foto de mi documento. La comparación puede implicar el uso de datos biométricos.",
        description:
          "Consentimiento aparte, obligatorio según el artículo 9.2.a del RGPD. La decisión activa el borrado del selfi del buzón de revisión.",
        validation: {
          required:
            "Marca la casilla para que Thea pueda comparar tu selfie con el documento.",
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
        "Nuestra asistente de IA Thea comprobará tus fotos con los datos del pago y el código. Te enviaremos el resultado por correo electrónico.",
    },
    done: "Gracias por enviarnos las fotos. Nuestra asistente de IA Thea las comprobará con los datos del pago y el código, y te enviaremos el resultado por correo electrónico.",
    donePerson:
      "Gracias por enviarnos las fotos. Una persona de nuestro equipo las comprobará con los datos del pago y el código. Puede tardar hasta {{hours}} horas y te enviaremos el resultado por correo electrónico.",
    personTiming:
      "Si la revisa una persona, puede tardar hasta {{hours}} horas.",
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
        "No pudimos enviar tus fotos al buzón de revisión. Vuelve a intentarlo en unos minutos.",
      disabled:
        "Ahora mismo no puedes subir un documento de identidad. Consulta qué hacer en «Claves de API».",
      useAppeal:
        "Tu verificación fue rechazada. En lugar de enviar otra, pide una revisión.",
      selfieRequired:
        "Añade el selfie con tu documento y el código escrito a mano. Necesitamos las dos fotos.",
      codeExpired:
        "Tu código caducó. Recarga la página para obtener uno nuevo y vuelve a hacerte el selfie.",
    },
  },
  appeal: {
    title: "Pide una revisión de tu verificación",
    titleShort: "Pedir revisión",
    description:
      "Verificamos la identidad porque se han usado tarjetas robadas para comprar créditos. Si rechazamos tu verificación, puedes pedir que una persona de nuestro equipo revise la decisión.",
    intro:
      "Verificamos la identidad porque se han usado tarjetas robadas para comprar créditos. Cuéntanos qué debemos tener en cuenta y alguien de nuestro equipo revisará tu solicitud.",
    privacy: {
      decision:
        "Una persona de nuestro equipo decide sobre tu solicitud. Si envías fotos nuevas, las usamos para comprobar el pago con tarjeta y nuestra asistente de IA Thea puede ayudar a cotejarlas.",
      deletion:
        "La decisión inicia el borrado de las fotos nuevas de nuestro buzón de revisión. Conservamos tu mensaje y el registro de la revisión, incluida la huella digital del archivo si envías otro documento.",
    },
    fields: {
      message: {
        label: "Tu mensaje",
        description: "De 10 a 1000 caracteres. ¿Qué deberíamos saber?",
        placeholder: "La tarjeta es de mi pareja, compartimos esta cuenta.",
        validation: {
          tooShort: "Escribe al menos 10 caracteres.",
          tooLong: "No pases de 1000 caracteres.",
        },
      },
      documentType: {
        label: "Documento (opcional)",
        description: "Qué documento aparece en la nueva foto.",
      },
      document: {
        label: "Nueva foto de un documento (opcional)",
        description:
          "JPG, PNG, WebP, HEIC o PDF, hasta 8 MB. Solo si una foto nueva ayuda.",
      },
      consent: {
        label:
          "Acepto que unbottled.ai compruebe mis nuevas fotos y los datos del pago para revisar mi caso. Una persona decide y la asistente de IA Thea puede ayudar con el cotejo mediante Anthropic (EE. UU.).",
        description: "Solo es necesario si añades una foto.",
      },
    },
    response: {
      verificationId: "Solicitud de revisión",
      status: "Estado",
    },
    backButton: "Atrás",
    submitButton: {
      label: "Enviar solicitud",
      loading: "Enviando...",
    },
    success: {
      title: "Solicitud enviada",
      description:
        "Una persona de nuestro equipo leerá tu solicitud y te enviará el resultado por correo electrónico.",
    },
    done: "Gracias por contarnos lo ocurrido. Una persona de nuestro equipo revisará tu solicitud y te enviará el resultado por correo electrónico.",
    errors: {
      notRejected:
        "Solo puedes pedir una revisión después de una verificación rechazada.",
      alreadyPending:
        "Ya tienes una solicitud pendiente. Espera el resultado antes de enviar otra.",
      cooldown: "Puedes pedir otra revisión a partir del {{date}}.",
      documentDisabled:
        "Todavía no se pueden subir fotos. Envía tu mensaje sin foto.",
      documentTypeRequired: "Elige qué documento aparece en la foto.",
      mailFailed:
        "No pudimos enviar tu solicitud al buzón de revisión. Vuelve a intentarlo en unos minutos.",
    },
  },
  review: {
    list: {
      title: "Verificaciones por revisar",
      titleShort: "Verificaciones",
      description:
        "Las verificaciones de identidad y las revisiones ayudan a evitar compras con tarjetas robadas. Las fotos de las verificaciones de Thea están en el buzón de revisión. Las de las verificaciones que el usuario envió a una persona se abren aquí.",
      response: {
        pending: "Esperando decisión",
      },
      success: {
        title: "Lista cargada",
        description: "Estas verificaciones esperan una decisión.",
      },
      widget: {
        cardHolderNames: "Titulares de las tarjetas: {{names}}",
        empty: "No hay verificaciones pendientes.",
        submitted: "Enviada: {{date}}",
        selfie: "selfie adjunto",
        sameDocument: "Mismo archivo desde otras cuentas: {{count}}",
        approve: "Aprobar",
        reject: "Rechazar",
        noDocument: "sin documento",
        message: "Mensaje: {{message}}",
        code: "código {{code}}",
        person: "revisión por una persona",
        viewPhotos: "Ver fotos",
      },
    },
    decide: {
      title: "Decidir una verificación",
      titleShort: "Decidir",
      description:
        "Aprueba o rechaza la verificación o la solicitud de revisión. Al guardar la decisión, el sistema intenta borrar del buzón de revisión el correo y sus archivos adjuntos.",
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
          description:
            "Obligatorio en una verificación, opcional en una solicitud de revisión. El usuario lo ve en el email con el resultado.",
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
        deleted:
          "Borramos el correo y sus archivos adjuntos del buzón de revisión.",
        notDeleted:
          "No pudimos confirmar que se borró el correo del buzón de revisión. Bórralo allí manualmente.",
      },
      errors: {
        reasonRequired: "Elige un motivo para el rechazo.",
        notPending: "Esta verificación no existe o ya está decidida.",
        personOnly:
          "El usuario pidió que una persona revise su documento. Registra la decisión en el panel de administración web.",
      },
    },
    files: {
      title: "Fotos de la verificación",
      titleShort: "Fotos",
      description:
        "Fotos y datos de pago de una verificación de identidad pendiente asignada a una persona.",
      fields: {
        verificationId: {
          label: "Verificación",
          description: "El id del correo de aviso o de la lista de revisión.",
        },
      },
      response: {
        accountName: "Nombre de la cuenta",
        selfieCode: "Código esperado en la selfie",
        cardHolderNames: "Nombres de los titulares de las tarjetas",
        document: "Documento",
        selfie: "Selfi",
        details: "Cuenta y pagos con tarjeta",
      },
      backButton: "Atrás",
      success: {
        title: "Fotos cargadas",
        description: "Compáralas y luego aprueba o rechaza.",
      },
      widget: {
        unavailable: "No disponible",
        personOnly:
          "El usuario pidió una persona en lugar de la IA. Decide tú y nunca pases estas fotos a una IA.",
        missing: "No hay foto guardada.",
        openFile: "Abrir el archivo",
      },
      errors: {
        viewerOnly: "Solo un administrador puede abrir estos archivos.",
        notFound:
          "No hay ninguna verificación pendiente para una persona con este id. Puede que ya esté decidida o que la revise Thea.",
      },
    },
  },
  waitOverride: {
    get: {
      title: "Espera de la API para una cuenta",
      titleShort: "Espera",
      description:
        "Muestra qué espera tras el pago con tarjeta se aplica a una cuenta: su propio valor o el global.",
      success: {
        title: "Espera cargada",
        description: "Esta es la espera que se aplica a esta cuenta.",
      },
    },
    post: {
      title: "Fijar la espera de la API para una cuenta",
      titleShort: "Fijar espera",
      description:
        "Da a una cuenta otra espera tras el pago con tarjeta, o quítala para que vuelva a aplicarse el valor global.",
      submitButton: {
        label: "Guardar",
        loading: "Guardando…",
      },
      success: {
        title: "Espera guardada",
        description: "La API de la cuenta ya sigue la nueva espera.",
      },
    },
    fields: {
      userId: {
        label: "ID de usuario",
        description: "La cuenta que quieres cambiar.",
      },
      days: {
        label: "Espera en días",
        description:
          "Días desde el primer pago con tarjeta hasta que se abre la API completa. 0 la abre al momento.",
      },
      clear: {
        label: "Usar la espera global",
        description: "Quita el valor propio de esta cuenta.",
      },
    },
    response: {
      overrideDays: "Valor propio de esta cuenta",
      globalDays: "Espera global",
      effectiveDays: "Espera que se aplica",
    },
    widget: {
      days: "{{count}} días",
      none: "ninguno",
      change: "Cambiar",
      explain:
        "El fraude con tarjeta suele descubrirse días después del pago. Una espera más corta para una cuenta significa que confías más en ella.",
    },
    errors: {
      daysRequired:
        "Escribe un número de días o marca la casilla para quitar el valor.",
    },
  },
  mail: {
    approved: {
      subject: "Tu acceso a la API está desbloqueado",
      body: "Tu verificación de identidad está aprobada. La API ya funciona con todos tus créditos: los mismos modelos sin censura que en el chat, con tu propia clave.",
    },
    rejected: {
      subject: "Verificación no superada. Tu chat sigue funcionando.",
      body: "No pudimos confirmar que la tarjeta sea tuya, así que la API sigue bloqueada por ahora. El chat y tus créditos no cambian: sigues chateando sin censura como siempre.",
      next: "Tienes dos caminos: presenta una apelación si la tarjeta era tuya, o usa la API ya mismo con créditos pagados en cripto.",
    },
    appealApproved: {
      subject: "Tu acceso a la API está desbloqueado",
      body: "Aprobamos tu solicitud de revisión. Ya puedes usar todos tus créditos en la API.",
    },
    appealRejected: {
      subject: "Tu solicitud de revisión no salió adelante",
      body: "Revisamos tu solicitud y no pudimos habilitar tu acceso a la API.",
      next: "Desde el {{date}} puedes enviar una nueva solicitud en tu página de claves API. Los créditos que pagas con cripto sirven en la API al instante. El chat y tus créditos siguen funcionando.",
    },
    deleted:
      "Después de la decisión, borramos de nuestro buzón de revisión la foto de tu documento y tu selfi.",
    cta: {
      keys: "Abrir tus claves API",
      appeal: "Apelar la decisión",
      crypto: "Pagar con cripto",
    },
    idReview:
      "Pedimos verificar la identidad porque se han usado tarjetas robadas para comprar créditos. Nuestra asistente de IA Thea comprobó tu documento y tu selfi con los datos del pago y el código de un solo uso.",
    appealReview:
      "Verificamos la identidad porque se han usado tarjetas robadas para comprar créditos. Una persona de nuestro equipo revisó tu solicitud.",
    appealPhotoReview:
      "Usamos las fotos nuevas que enviaste para comprobar el pago con tarjeta.",
    deletionUnconfirmed:
      "No pudimos confirmar que se borraron la foto de tu documento y tu selfi del buzón de revisión.",
    idReviewPerson:
      "Pedimos verificar la identidad porque se han usado tarjetas robadas para comprar créditos. Una persona de nuestro equipo comparó tu documento y tu selfi con los datos del pago y el código de un solo uso.",
    deletedPerson:
      "Después de la decisión, borramos de nuestra base de datos la foto de tu documento y tu selfi.",
    deletionUnconfirmedPerson:
      "No pudimos confirmar que se borraron la foto de tu documento y tu selfi de nuestra base de datos. Los borraremos a mano.",
  },
};
