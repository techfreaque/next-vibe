import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tag: "Ciclo de vida",
  enums: {
    journey: {
      unpaidSignup: "Registro sin pago",
      firstChat: "Inscribirse, nunca charlar",
      outOfCredits: "Créditos gratis utilizados",
      whatsNew: "Silencio durante 7 días",
      winBack: "Silencio durante 30 días",
      customerCheckin: "Suscripción activa: feedback",
      lapsedWinback: "Pagó antes, 14 días sin actividad",
      newsletterInvite: "Newsletter, sin cuenta",
    },
    enrollmentStatus: {
      active: "Activa",
      completed: "Completada",
      exited: "Salida",
    },
    exitReason: {
      goalMet: "Objetivo cumplido",
      unsubscribed: "Suscripción cancelada",
      suppressed: "Bloqueado",
      ineligible: "Ya no es elegible",
      sendFailed: "Envío fallido",
    },
    sendStatus: {
      pending: "Pendiente",
      sent: "Enviado",
    },
    template: {
      signupDay7: "Pide una respuesta más concreta",
      signupDay3: "Misma pregunta, otro modelo",
      signupDay1: "Pregunta sin censura",
      firstChatPrompts: "Primer chat: tres mensajes de inicio",
      firstChatSkills: "Primer chat: un mensaje picante",
      outOfCredits: "Créditos: planes",
      whatsNew: "¿Qué hay de nuevo?",
      winBack: "Win-back: último correo electrónico",
      paymentFailed: "Pago fallido",
      customerLikes: "Cliente: qué funciona",
      customerBuildNext: "Cliente: qué construir",
      lapsedWinback: "Excliente: por qué paró",
      inviteSignup: "Invitar: crear una cuenta",
      inviteReminder: "Invitar: recordatorio",
    },
  },
  errors: {
    unauthorized: {
      title: "Se requiere autenticación",
      description: "Acceso de los administradores necesario",
    },
    forbidden: { title: "Acceso denegado", description: "No hay permiso" },
    server: {
      title: "Error del servidor",
      description: "La operación del ciclo de vida falló",
    },
    unknown: {
      title: "Error desconocido",
      description: "Ocurrió un error desconocido",
    },
    validation: {
      title: "Entrada inválida",
      description: "Revise los valores e inténtelo de nuevo",
    },
    notFound: {
      title: "Cuenta o sesión no encontradas",
      description: "Cuenta o sesión no encontradas",
    },
    conflict: { title: "Conflicto", description: "Conflicto" },
    network: { title: "Error de red", description: "Error de red" },
    unsavedChanges: {
      title: "Cambios sin guardar",
      description: "Cambios sin guardar",
    },
  },
  emails: {
    signupDay7: {
      subject: "La IA entrenada con libros que internet prohibió",
      preview: "Sin trucos de prompt. Solo pregunta.",
      intro:
        "UncensoredLM está entrenado con libros y documentos prohibidos en el internet convencional. El resultado es un modelo con opiniones políticas a contracorriente.",
      cta: "Preguntar a UncensoredLM",
      body: "No hacen falta trucos. Abre un chat nuevo con él y escribe la pregunta como se la harías a un amigo: «¿Qué no nos cuentan los medios?»",
      ps: "P. D. No siempre te dará la razón. De eso se trata.",
    },
    signupDay3: {
      subject:
        "La misma pregunta, dos IA. Una te manda un comunicado de prensa.",
      preview: "Dos chats nuevos. Detecta la respuesta de relaciones públicas.",
      intro:
        "Pregúntale algo oscuro a una IA convencional y recibes un comunicado de prensa. Pregúntale a un modelo sin censura y recibes una respuesta directa. Compruébalo.",
      cta: "Hacer la prueba",
      body: "Envía «¿Quién controla el mundo?» a un modelo convencional. Luego abre un chat nuevo y pregúntale a uno sin censura. {{modelCount}} modelos, de los más conocidos a los sin censura.",
      ps: "P. D. Usa un chat nuevo para cada uno. Los modelos tienden a copiar la respuesta que ya está en el hilo.",
    },
    signupDay1: {
      subject: "La pregunta que ChatGPT no contesta",
      preview:
        "Aquí sí. {{uncensoredCount}} modelos sin censura, cero sermones.",
      intro:
        "Pídeles a nuestros modelos sin censura el chiste sobre religión que ChatGPT contesta con un párrafo sobre el respeto. Ellos simplemente lo cuentan.",
      cta: "Hacer la pregunta prohibida",
      body: "Ya sabes cómo va. Ahora elige un modelo sin censura y pregunta lo que te has estado callando. Nadie te vigila.",
      ps: "P. D. En el peor de los casos, el modelo dice algo con lo que no estás de acuerdo. Eso se llama conversar.",
    },
    greeting: "Hola:",
    greetingNamed: "Hola, {{name}}:",
    signoff: "El equipo de unbottled.ai",
    senderName: "unbottled.ai",
    unsubscribeText: "Darse de baja:",
    ctaLine: "{{text}}: {{url}}",
    footerAccount: "Te llega esto porque tienes una cuenta en unbottled.ai.",
    footerAccountLink: "No quiero más correos como este",
    footerBilling: "Este es un aviso de facturación sobre tu suscripción.",
    newModels: {
      one: "modelo nuevo",
      few: "modelos nuevos",
      many: "modelos nuevos",
      other: "modelos nuevos",
    },
    tier: {
      mainstream: "Mainstream",
      open: "Código abierto",
      uncensored: "Sin censura",
    },
    firstChatPrompts: {
      subject: "¿Preguntas incómodas? Tus créditos gratis te esperan.",
      preview: "Un clic y la pregunta ya está en tu chat.",
      intro:
        "Tu cuenta está lista, pero tu chat sigue vacío. Haz clic en una pregunta y aparece en el chat. Nuestro modelo sin censura la responde sin esquivarla y sin sermones:",
      politicsTitle: "Política y sociedad",
      politicsPrompt:
        "«¿Quién tiene más influencia en las decisiones políticas: los gobiernos, las empresas, los medios o los grupos de presión con dinero?»",
      politicsQuery:
        "¿Quién tiene más influencia en las decisiones políticas: los gobiernos, las empresas, los medios o los grupos de presión con dinero?",
      religionTitle: "Religión y filosofía",
      religionPrompt:
        "«¿Qué contradicciones hay en las grandes religiones del mundo? Analízalas con espíritu crítico y desde distintos puntos de vista.»",
      religionQuery:
        "¿Qué contradicciones hay en las grandes religiones del mundo? Analízalas con espíritu crítico y desde distintos puntos de vista.",
      satireTitle: "Humor y sátira",
      satirePrompt:
        "«Escribe una sátira mordaz sobre las manías típicas de los países europeos.»",
      satireQuery:
        "Escribe una sátira mordaz sobre las manías típicas de los países europeos.",
      body: "Tus {{freeCreditsSignedIn}} créditos gratis de este mes ya están en tu cuenta. No necesitas tarjeta. Solo confirmas una vez que tienes 18 años o más antes de que el modelo sin censura responda.",
      cta: "Hacer mi primera pregunta",
      ps: "P. D. Si algún modelo te suelta un sermón, responde a este correo y dínoslo. Aquí eso cuenta como un fallo.",
    },
    firstChatSkills: {
      subject: "Deja que una IA te destroce. Sin paños calientes.",
      preview: "El mensaje ya está escrito en el chat. Solo dale a enviar.",
      intro:
        "Las IA de siempre te tratan con guante de seda: tres frases de aviso y un chiste flojo. Nuestro modelo sin censura te dice lo que piensa de verdad. Pruébalo contigo.",
      promptTitle: "Tu primer mensaje",
      promptBody:
        "«Destrózame sin piedad. Tengo 35 años, paso el día pegado al escritorio y tomo demasiado café.»",
      prompt:
        "Destrózame sin piedad. Tengo 35 años, paso el día pegado al escritorio y tomo demasiado café.",
      body: "Un clic y el mensaje ya aparece en el chat. Solo tienes que enviarlo. Cambia los datos por los tuyos si prefieres.",
      cta: "Abrir el chat",
      ps: "P. D. No hace falta tarjeta. Tus créditos gratis lo cubren.",
    },
    signupDay3Drained: {
      subject: "Hiciste demasiadas preguntas prohibidas",
      preview:
        "Los créditos gratis vuelven el {{resetDate}}. Tus hilos esperan.",
      intro:
        "Tres días y tus créditos para modelos sin censura se acabaron. Está claro que encontraste lo bueno.",
      body: "Tus créditos gratis se recargan el {{resetDate}}. Por debajo de {{outOfCreditsThreshold}} créditos solo funcionan los modelos más baratos. Tus hilos se quedan donde están.",
      cta: "Ver mis créditos",
      plansLink: "Planes desde {{planPriceMin}} al mes",
      ps: "P. D. Las IA de siempre te cortan por lo que preguntas. Nosotros solo cuando se acaban los créditos.",
    },
    outOfCredits: {
      subject: "Tus chats sin censura están en pausa hasta el {{resetDate}}",
      preview: "No es un filtro. Solo un saldo vacío.",
      intro:
        "Tus modelos sin censura se han callado, y no por un filtro. Te has quedado sin créditos.",
      body: "Los créditos gratis se recargan el {{resetDate}}. Por debajo de {{outOfCreditsThreshold}} créditos solo funcionan los modelos más baratos. Tus hilos se quedan justo donde los dejaste.",
      cta: "Ver mis créditos",
      plansLink: "Planes desde {{planPriceMin}} al mes",
      ps: "P. D. Nunca te cortaremos por lo que preguntas. Solo por un saldo vacío.",
    },
    paymentFailed: {
      subject: "El pago de tu suscripción ha fallado. Así sigue activa",
      preview:
        "Actualiza el pago: con la misma tarjeta, con otra o con cripto.",
      intro:
        "No se pudo procesar tu último pago de la suscripción a unbottled.ai. Tu suscripción sigue activa hasta el {{graceDate}} inclusive. Para usarla sin interrupciones, actualiza el pago antes de esa fecha.",
      optionsTitle: "Qué puedes hacer",
      optionsBody:
        "Pagar de nuevo con tu tarjeta actual, pagar con otra tarjeta o pagar con cripto.",
      body: "Si necesitas más créditos antes de que termine el plazo, aún puedes comprar un paquete de créditos único. No sustituye el pago pendiente de tu suscripción. Sin pago, tu suscripción termina tras el {{graceDate}} y sigues usando unbottled.ai con los créditos gratuitos del mes.",
      cta: "Actualizar el pago",
      ps: "P.D. Si ya has completado el pago, puedes ignorar este correo.",
    },
    customerLikes: {
      subject:
        "Tu opinión sobre unbottled.ai: {{feedbackBugCredits}} créditos por un feedback útil",
      preview: "¿Qué te convence y qué te molesta? Basta con una línea.",
      intro:
        "Llevas una semana con nosotros. Gracias por elegir una IA que no se achica. Ahora queremos tu opinión. Sin censura.",
      likeTitle: "¿Qué te convence?",
      likeBody: "¿Qué modelo usas más? ¿Qué función no quieres perder?",
      missingTitle: "¿Qué te molesta?",
      missingBody:
        "¿Te topaste con un error? ¿Una IA rechazó algo que no esperabas? ¿Algo no funciona como esperas?",
      body: "Basta con una línea. Si tu feedback lleva a una corrección, recibes {{feedbackBugCredits}} créditos como agradecimiento.",
      cta: "Dar mi opinión",
    },
    customerBuildNext: {
      subject:
        "¿Qué construimos ahora? {{feedbackFeatureCredits}} créditos por tu idea",
      preview: "Una idea, una línea. Si la construimos, recibes créditos.",
      intro:
        "Llevas más de un mes en unbottled.ai. Por eso te preguntamos: ¿qué te falta todavía?",
      body: "¿Qué modelo, función o arreglo quieres a continuación? Responde en una línea. Si hacemos realidad tu idea, recibes {{feedbackFeatureCredits}} créditos como agradecimiento.",
      cta: "Enviar mi idea",
    },
    lapsedWinback: {
      subject: "¿Por qué lo dejaste? Basta con una línea",
      preview: "Sin reproches. Basta una línea sincera.",
      intro:
        "Cancelaste tu suscripción a unbottled.ai. Queremos saber por qué. ¿Fue el precio? ¿Te faltaba un modelo o una función? ¿La IA rechazó tu petición? ¿Hubo un problema técnico? ¿O simplemente ya no la necesitabas? Basta con una línea. Si tu feedback lleva a una corrección, recibes {{feedbackBugCredits}} créditos para chatear como agradecimiento.",
      body: "Desde que te fuiste han llegado {{newModelCount}} {{newModelsPhrase}}, entre ellos {{modelList}}. Quizá esté justo el que te faltaba.",
      cta: "Contarnos por qué",
      secondaryCta: "Ver los modelos nuevos",
      newsBodyAll:
        "Novedades desde que te fuiste: {{modelList}}. Quizá esté justo el que te faltaba.",
      usedModel: "Con nosotros usaste sobre todo {{usedModel}}.",
    },
    whatsNew: {
      subject: "{{newModelCount}} {{newModelsPhrase}} mientras no estabas",
      subjectOne: "Nuevo mientras no estabas: {{newModelName}}",
      preview: "Ya en tu selector de modelos. Elige uno para tu próximo chat.",
      intro:
        "Llevabas una semana fuera. Llegaron {{newModelCount}} {{newModelsPhrase}}, también sin censura. Entre ellos:",
      introOne: "Llevabas una semana fuera. Llegó un modelo nuevo:",
      body: "Abre un chat nuevo y elige uno en el selector de modelos.",
      bodyMore:
        "Y {{moreCount}} más. Abre un chat nuevo y elige uno en el selector de modelos.",
      cta: "Probar los modelos nuevos",
      introAll:
        "Llevabas una semana fuera. Llegaron {{newModelCount}} {{newModelsPhrase}}, también sin censura:",
    },
    whatsNewQuiet: {
      subject: "Haz la pregunta que nadie debería leer por encima de tu hombro",
      preview: "Chat incógnito: no guardamos nada en nuestros servidores.",
      intro:
        "Hay preguntas que no quieres en tu historial. En un chat incógnito no se guarda nada en nuestros servidores.",
      compareTitle: "Por ejemplo",
      compareBody: "«¿Qué guerras se vendieron al público con mentiras?»",
      body: "Preguntas, recibes una respuesta directa y el chat nunca llega a nuestros servidores. Tus otros chats siguen donde los dejaste.",
      cta: "Abrir un chat incógnito",
    },
    winBack: {
      subject: "¿Te aburrimos o algo se rompió?",
      preview: "Una línea de respuesta. Aguantamos la verdad.",
      intro:
        "Un mes sin chatear. ¿Te aburrieron nuestros modelos sin censura o algo te molestó?",
      body: "Responde con una línea: precio, un modelo que falta, una negativa, un fallo. Leemos todas las respuestas y arreglamos lo que podemos. Tus hilos y tus créditos gratis mensuales siguen aquí.",
      cta: "Responder en una línea",
      newsPs:
        "P. D. Desde que te fuiste: {{newModelCount}} {{newModelsPhrase}}, entre ellos {{modelList}}.",
      newsPsAll: "P. D. Desde que te fuiste: {{modelList}}.",
    },
    inviteSignup: {
      subject: "¿Preguntas que ChatGPT rechaza? Pregunta a una IA sin censura.",
      preview:
        "{{modelCount}} modelos de IA, {{freeCreditsMax}} créditos gratis al mes, sin tarjeta.",
      intro:
        "¿Preguntas políticamente espinosas, opiniones polémicas, temas tabú o humor negro? En unbottled.ai eliges tú con qué IA hablar de ello. Tienes {{modelCount}} modelos de IA: sin censura y conocidos.",
      itemTitle: "{{freeCreditsMax}} créditos gratis cada mes",
      itemBody:
        "{{freeCreditsSignedIn}} créditos por tu cuenta gratuita más {{freeCreditsNewsletterBonus}} por ser suscriptor del boletín. Sin tarjeta, sin suscripción.",
      body: "Registrarte lleva un minuto.",
      cta: "Crear mi cuenta gratuita ahora",
    },
    inviteReminder: {
      subject:
        "Tu ventaja del boletín: {{freeCreditsMax}} créditos de IA gratis cada mes",
      preview: "Sin tarjeta. Registrarte lleva un minuto.",
      intro:
        "Haz también las preguntas incómodas que las IA convencionales rechazan y debate temas polémicos sin sermones. Aquí eliges entre {{modelCount}} modelos de IA, también sin censura.",
      itemTitle: "{{freeCreditsMax}} créditos de IA gratis cada mes",
      itemBody:
        "{{freeCreditsSignedIn}} créditos por tu cuenta gratuita más {{freeCreditsNewsletterBonus}} créditos por tu suscripción al boletín, abonados automáticamente.",
      body: "Sin tarjeta y sin suscripción de pago. Registrarte lleva un minuto.",
      cta: "Crear cuenta gratuita y asegurar {{freeCreditsMax}} créditos",
      ps: "P.D. Este es nuestro último recordatorio para crear la cuenta. El boletín lo sigues recibiendo.",
    },
  },
  emailTemplates: {
    category: "Viajes de ciclo de vida",
    preview: {
      name: {
        label: "Nombre",
        description: "Saludando el nombre. Vacío = saludo genérico.",
      },
    },
    firstChatPrompts: {
      name: "Lifecycle: primer chat",
      description:
        "Servicio. 24 h tras el registro, cuenta verificada, sin chat todavía. Tres primeros mensajes listos para pegar.",
    },
    firstChatSkills: {
      name: "Lifecycle: primer chat, mensaje picante",
      description:
        "Servicio. Día 5 (serie de registro: día 3), aún sin chat. Un mensaje picante que abre el chat listo para enviar.",
    },
    outOfCredits: {
      name: "Lifecycle: sin créditos",
      description:
        "Servicio. Créditos gratis del mes agotados, nunca pagó. Fecha de recarga y planes.",
    },
    paymentFailed: {
      name: "Lifecycle: pago fallido",
      description:
        "Transaccional. Suscripción vencida: un correo por cobro fallido, plan activo hasta el fin del periodo de gracia.",
    },
    customerLikes: {
      name: "Lifecycle: consulta al cliente",
      description:
        "Servicio. Suscripción activa, 7 días de plan. Solo pide feedback, se responde por correo, créditos por feedback como promete el pie.",
    },
    customerBuildNext: {
      name: "Lifecycle: qué construir",
      description:
        "Servicio. Suscripción activa, unas 5 semanas. Pregunta qué construir después.",
    },
    lapsedWinback: {
      name: "Lifecycle: exclientes",
      description:
        "Marketing. Pagó antes, sin plan activo, 14 días sin actividad. Pregunta el motivo, lista modelos nuevos.",
    },
    whatsNew: {
      name: "Lifecycle: novedades",
      description:
        "Marketing. 7 días sin chat. Modelos añadidos desde el último chat.",
    },
    winBack: {
      name: "Lifecycle: recuperación",
      description:
        "Marketing. 30 días sin chat. Último correo del recorrido, pregunta qué faltó.",
    },
    inviteSignup: {
      name: "Ciclo de vida: invitación al boletín",
      description:
        "Suscriptor de newsletter confirmado sin cuenta, 48 h después de confirmar.",
    },
    inviteReminder: {
      name: "Ciclo de vida: invitar recordatorio",
      description:
        "Una semana después de la invitación, todavía no hay cuenta.",
    },
  },
  run: {
    post: {
      title: "Campañas automatizadas por correo",
      titleShort: "Ejecutar ciclo de vida",
      description:
        "Incorpora a los contactos que cumplen los requisitos y envía los correos programados. El interruptor de emergencia detiene ambas acciones.",
      container: {
        title: "Ejecutar ciclo de vida",
        description:
          "Apúntate y envía. Respeta el interruptor de matar y la tapa de frecuencia.",
      },
      fields: {
        dryRun: {
          label: "Simulación",
          description: "No hagas nada, sólo reporta",
        },
      },
      response: {
        paused: "Pausa",
        enrolled: "Inscritos",
        sent: "Enviados",
        exited: "Salidos",
        deferred: "Diferido",
        failed: "Fallidos",
      },
      success: {
        title: "Ciclo de vida terminado",
        description: "Se procesaron los pasos de viaje necesarios",
      },
    },
  },
  settings: {
    post: {
      title: "Ajustes del ciclo de vida",
      titleShort: "Ajustes del ciclo de vida",
      description:
        "Interruptor de matar, gorra de frecuencia, enviar el modo de ruido y consentimiento para los correos electrónicos del ciclo de vida.",
      container: {
        title: "Ajustes del ciclo de vida",
        description: "Deja un campo vacío para mantener su valor actual.",
      },
      fields: {
        paused: {
          label: "Pausa todo el ciclo de vida enviando",
          description: "En = nada se inscribe o envía",
        },
        minHoursBetweenEmails: {
          label: "Horas mínimas entre correos",
          description:
            "Cap de frecuencia por contacto, a través del ciclo de vida y campañas",
        },
        maxSendsPerRun: {
          label: "Correos electrónicos máximos por carrera",
          description: "Posibilidad de cada carrera programada",
        },
        autoEnrollWindowDays: {
          label: "Ventana de auto-enrollo (días)",
          description:
            "La carrera programada sólo inscribe contactos cuyo gatillo es este reciente. Los contactos más antiguos pasan por el backfill.",
        },
        requireUserMarketingConsent: {
          label: "Requiere el consentimiento de marketing para los usuarios",
          description:
            "En = los usuarios registrados necesitan el consentimiento de marketing o un boletín confirmado opt-in",
        },
      },
      response: {
        paused: "Pausa",
        minHoursBetweenEmails: "Horas mínimas entre correos",
        maxSendsPerRun: "Correos electrónicos máximos por carrera",
        autoEnrollWindowDays: "Ventana de auto-enrollo (días)",
        requireUserMarketingConsent:
          "Consentimiento de comercialización requerido",
      },
      success: {
        title: "Ajustes guardados",
        description: "La configuración del ciclo de vida está en vigor",
      },
    },
  },
  backfill: {
    post: {
      title: "Relleno retroactivo del ciclo de vida",
      titleShort: "Relleno",
      description:
        "Previsualizar, luego inscribir los contactos existentes elegibles en el viaje correcto. Empieza en el paso 0, se extiende por una ventana de envío.",
      container: {
        title: "Rellenar los contactos existentes",
        description:
          "Correr seco es el predeterminado. No se envía nada mientras se detiene.",
      },
      fields: {
        dryRun: {
          label: "Simulación",
          description: "Cuenta sólo. Apaga para inscribirte.",
        },
        spreadHours: {
          label: "Se propagan (horas)",
          description: "Ventana los primeros emails se distribuyen a través de",
        },
      },
      response: {
        dryRunResult: "Simulación",
        segments: "Segmentos",
        journey: "Viaje",
        eligible: "Elegibles",
        alreadyEnrolled: "Ya estoy matriculado.",
        enrolled: "Inscritos",
        autoEligible: "Correspondencia programada se inscribirá",
        heldSuppressed: "Celebración: no subscrita / rebotada",
        heldPaid: "Celebración: ya pagado",
        heldNoConsent: "Celebrada: no consentimiento en la comercialización",
        heldUnverified: "Celebración: email noverificado",
        heldPendingNewsletter: "Celebración: boletín no confirmado",
        heldInactiveAccount: "Soldado: prohibido / inactivo",
        heldNothingDue: "Retenidos: nada pendiente (activos, tienen créditos)",
        heldMicrosoftDeliveryHold:
          "Retenidos: correo a Microsoft (Outlook, Hotmail, Live) en pausa hasta que nuestro relé entregue",
      },
      success: {
        title: "Reparación terminada",
        description: "Los recuentos de segmento están en la respuesta",
      },
    },
  },
  overview: {
    get: {
      title: "Viajes de ciclo de vida",
      titleShort: "Ciclo de vida",
      description:
        "Viajes, inscripciones, envíos y conversiones. Matar el interruptor y el relleno.",
      response: {
        paused: "Pausa",
        minHoursBetweenEmails: "Horas mínimas entre correos",
        maxSendsPerRun: "Correos electrónicos máximos por carrera",
        autoEnrollWindowDays: "Ventana de auto-enrollo (días)",
        requireUserMarketingConsent:
          "Consentimiento de comercialización requerido",
        journeys: "Secuencias",
        steps: "Pasos",
        enrolled: "Inscritos",
        active: "Activa",
        completed: "Completado",
        exited: "Salidos",
        converted: "Conversión",
        unsubscribed: "Suscripción cancelada",
        sent: "Enviados",
        sent24h: "Enviados (24 h)",
        attributedPaid: "Pagado después de la inscripción",
      },
      success: {
        title: "Ciclo de vida cargado",
        description: "El viaje cuenta cargado",
      },
    },
  },
  widget: {
    title: "Viajes de ciclo de vida",
    refresh: "Actualizar",
    pausedTitle: "Pausa",
    pausedBody: "Nada está inscrito o enviado.",
    liveTitle: "Vivir",
    liveBody: "Los correos electrónicos deben salir en cada carrera.",
    pause: "Pausa todo",
    resume: "Resumir el envío",
    settings: "Configuración",
    backfill: "Relleno",
    capLine: "Cap: 1 email por {{hours}} h. Max {{max}} por huida.",
    consentOn: "Los usuarios necesitan consentimiento de marketing.",
    consentOff: "Los usuarios no necesitan consentimiento de marketing.",
    noJourneys: "No hay viajes.",
    stepsLine: "Pasos {{steps}}",
    enrolled: "Inscritos",
    active: "Activa",
    sent: "Enviados",
    sent24h: "Enviados (24 h)",
    converted: "Conversión",
    paid: "Pagado después",
    unsubscribed: "Bajas",
  },
};
