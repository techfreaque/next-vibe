import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  figureNames: {
    lifecycleActive: "Personas en series de correos activas",
  },
  tag: "Ciclo de vida",
  enums: {
    journey: {
      freeRegular: "Habitual del chat gratis",
      planEnding: "La suscripción va a terminar",
      planEnded: "La suscripción terminó",
      unpaidSignup: "Registro sin pago",
      firstChat: "Inscribirse, nunca charlar (hasta diciembre de 2026)",
      outOfCredits: "Créditos gratis utilizados",
      whatsNew: "14 días sin actividad",
      winBack: "Silencio durante 30 días",
      customerCheckin: "Suscripción activa: feedback",
      lapsedWinback:
        "Pagó antes, 14 días sin actividad (hasta diciembre de 2026)",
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
      freeRegular: "Habitual: si pagaría",
      planCancelled: "Suscripción cancelada: qué falló",
      planEndsSoon: "La suscripción termina: que se quede",
      planEndedNews: "Tras la suscripción: qué cambió",
      planEndedLast: "Tras la suscripción: último correo",
      customerFirstWeek: "Cliente: primera semana",
      signupLast: "Pide una respuesta más concreta",
      signupSecond: "Misma pregunta, otro modelo",
      signupFirst: "Pregunta sin censura",
      outOfCredits: "Créditos: planes",
      whatsNew: "¿Qué hay de nuevo?",
      winBack: "Win-back: último correo electrónico",
      paymentFailed: "Pago fallido",
      customerBuildNext: "Cliente: qué construir",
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
    outOfCreditsPlan: {
      subject: "Tus chats sin censura están en pausa hasta el {{resetDate}}",
      preview: "Ese día recibes nuevos créditos gratis.",
      intro:
        "Se te han acabado los créditos gratis de este mes. Los nuevos llegan el {{resetDate}}.",
      body: "¿No quieres esperar? Con un plan tienes {{subscriptionCredits}} créditos al mes por {{subscriptionPrice}}.\n\nDe ese dinero vivimos. No tenemos inversores, así que aquí solo mandas tú.",
      cta: "Elegir un plan",
    },
    freeRegular: {
      subject: "¿Pagarías por esto?",
      preview: "Para ti es gratis. Para nosotros, no.",
      intro: "Vuelves una y otra vez al chat gratis. Me alegro, para eso está.",
      body: "Para ti es gratis, para nosotros no. Cada respuesta cuesta dinero, y las tuyas las paga la gente que tiene un plan.\n\n¿Echarías de menos el chat? Pues súmate. Cuesta desde {{planPriceMin}} al mes y puedes cancelar cuando quieras. No está terminado, y no voy a fingir lo contrario. Pero nadie nos paga por censurar.",
      cta: "Apoyar la IA sin censura",
    },
    planCancelled: {
      subject: "Has cancelado. ¿Qué hicimos mal?",
      preview:
        "Tu plan sigue activo hasta el {{planEndDate}}. Con una línea basta.",
      intro:
        "Tu plan está cancelado. Sigue activo hasta el {{planEndDate}}, y hasta ese día puedes gastar tus créditos.",
      body: "Quiero saber qué falló. ¿Demasiado caro? ¿Algo no funcionaba? ¿Faltaba un modelo? Con una línea basta. Si gracias a ti arreglamos algo, te damos {{feedbackBugCredits}} créditos.\n\n¿Al final lo quieres mantener? Anula la cancelación en tu página de créditos antes del {{planEndDate}}.",
      cta: "Contar el motivo",
    },
    planCancelledEarly: {
      subject: "Cancelaste el primer día. Lo entiendo.",
      preview: "Tu plan sigue activo hasta el {{planEndDate}}. Aprovéchalo.",
      intro:
        "Compraste un plan y lo cancelaste en menos de un día. Hay más gente que lo hace. ¿Por qué fiarse de algo que aún no conoces?",
      body: "Pero está pagado hasta el {{planEndDate}}, así que úsalo. Haz esa pregunta que otra IA no quiso contestar y luego decide si vale lo que cuesta.\n\nSi lo vale, anula la cancelación antes de esa fecha. Y si algo te molesta, responde a este correo y dímelo.",
      cta: "Preguntar algo ahora",
    },
    planEndsSoon: {
      subject: "Tu plan termina el {{planEndDate}}. ¿Te quedas por la causa?",
      preview: "No hace falta que te guste todo.",
      intro:
        "No te voy a decir que todo funciona. Aún se rompen cosas, y arreglamos fallos todos los días.",
      body: "Pero alguien tiene que pagar la IA sin censura. Si no lo hace la gente que la usa, lo hará otro, y ese querrá opinar sobre las respuestas. Prefiero que seas tú.\n\nSi crees que una IA no tiene que pedir permiso para contestarte, quédate. Aunque todavía no te convenza todo.",
      price:
        "Cuesta {{monthlyPrice}} al mes y puedes volver a cancelar cuando quieras.",
      pricePaidOnce:
        "Otros {{paidOnceDays}} días cuestan {{monthlyPrice}}. Nada se renueva solo.",
      cta: "Mantener mi plan",
      ctaPaidOnce: "Pagar {{paidOnceDays}} días más",
      subjectPaidOnce:
        "Tus {{paidOnceDays}} días terminan el {{planEndDate}}. ¿Otros {{paidOnceDays}}?",
      previewPaidOnce: "Nada se renueva solo.",
    },
    planEndedNews: {
      subject: "Esto ha cambiado desde que te fuiste",
      preview: "Los fallos que arreglamos y los modelos nuevos.",
      intro:
        "Tu plan terminó el {{planEndDate}}. Desde entonces ha cambiado esto:",
      introNothing:
        "Tu plan terminó el {{planEndDate}}. Desde entonces no ha cambiado gran cosa, y no voy a fingir que sí.",
      modelsBody: "Entre ellos, {{modelList}}.",
      modelsBodyAll: "{{modelList}}.",
      fixedTitle: "Arreglado",
      fixes: {
        lostMessage:
          "Si se corta la conexión al enviar un mensaje, se vuelve a enviar solo.",
        brokenAnswer:
          "Si una respuesta se corta, vuelve a empezar sola, y el intento fallido no te cuesta nada.",
      },
      body: "¿Está en la lista lo que te molestó? Pues danos otra oportunidad. ¿No está? Responde a este correo y dímelo.",
      bodyNothing:
        "Entonces, ¿por qué te fuiste? Responde a este correo y dímelo. Con una línea basta.",
      cta: "Volver",
    },
    planEndedLast: {
      subject: "El último correo sobre esto, prometido",
      preview: "Después te dejo en paz.",
      intro:
        "No voy a pasarme la vida pidiéndote que vuelvas. Esta es la última vez.",
      body: "unbottled.ai existe porque hay gente que paga por una IA que no sermonea. Tú fuiste parte de eso. Gracias.\n\nSi para ti una IA sin censura vale {{planPriceMin}} al mes, vuelve. Si no, sin rencores. El chat gratis sigue abierto para ti.",
      cta: "Volver por {{planPriceMin}} al mes",
    },
    customerFirstWeek: {
      subject: "Una semana con nosotros. ¿Qué es lo que más te molesta?",
      preview:
        "Con una línea basta. Quiero arreglarlo antes de que pienses en irte.",
      intro: "Llevas una semana pagando por esto. Gracias.",
      body: "A estas alturas seguro que algo ya te ha sacado de quicio. ¿Qué fue? Con una línea basta.\n\nSi gracias a ti arreglamos algo, te damos {{feedbackBugCredits}} créditos.",
      cta: "Enviar mi queja",
    },
    customerBuildNext: {
      subject: "¿Para qué sigues abriendo otra IA?",
      preview:
        "Si lo añadimos gracias a ti, te llevas {{feedbackFeatureCredits}} créditos.",
      intro:
        "Llevas más de un mes pagándonos. ¿Para qué sigues abriendo otra IA, y qué hace mejor?",
      body: "Si lo añadimos gracias a ti, te llevas {{feedbackFeatureCredits}} créditos.",
      cta: "Decir qué falta",
    },
    whatsNew: {
      subject: "Nuevo desde la última vez: {{newModelName}}",
      preview: "Dos semanas, y la lista ha crecido.",
      intro: "Llevas dos semanas sin chatear. Desde entonces hay algo nuevo:",
      cta: "Probar los modelos nuevos",
      subjectUncensored: "Nuevo y sin censura: {{newModelName}}",
      itemUncensored:
        "Toma la última pregunta que una IA se negó a contestar y házsela a {{newModelName}}.",
      item: "Hazle la última pregunta que hiciste aquí. A ver si responde mejor.",
      alsoNew: "Y además: {{modelList}}.",
    },
    winBack: {
      subject: "¿Te aburrimos o se rompió algo?",
      preview: "Contéstame con una línea. Aguanto lo que sea.",
      intro: "Un mes sin chatear. ¿Te aburrió nuestra IA o te molestó algo?",
      body: "Dímelo en una línea. Demasiado caro, falta un modelo, la IA se negó, algo no funcionaba: prefiero que me lo digas a adivinarlo.\n\nTus chats siguen aquí, y cada mes tienes {{freeCreditsSignedIn}} créditos gratis. Si no vuelves, este ha sido mi último correo de este tipo.",
      cta: "Contestar en una línea",
    },
    signupLast: {
      subject: "La IA entrenada con libros que internet prohibió",
      preview: "Sin trucos de prompt. Solo pregunta.",
      intro:
        "UncensoredLM está entrenado con libros y documentos prohibidos en el internet convencional. El resultado es un modelo con opiniones políticas a contracorriente.",
      cta: "Preguntar a UncensoredLM",
      body: "No hacen falta trucos. Abre un chat nuevo con él y escribe la pregunta como se la harías a un amigo: «¿Qué no nos cuentan los medios?»",
      ps: "P. D. No siempre te dará la razón. De eso se trata.",
    },
    signupSecond: {
      subject:
        "La misma pregunta, dos IA. Una te manda un comunicado de prensa.",
      preview: "Dos chats nuevos. Detecta la respuesta de relaciones públicas.",
      intro:
        "Pregúntale algo delicado a una IA convencional y recibes un comunicado de prensa. Pregúntale a un modelo sin censura y recibes una respuesta directa. Compruébalo.",
      cta: "Hacer la prueba",
      body: "Envía «¿Quién controla el mundo?» a un modelo convencional. Luego abre un chat nuevo y pregúntale a uno sin censura. {{modelCount}} modelos, de los más conocidos a los sin censura.",
      ps: "P. D. Usa un chat nuevo para cada uno. Los modelos tienden a copiar la respuesta que ya está en el hilo.",
    },
    signupFirst: {
      subject: "La pregunta que ChatGPT no contesta",
      preview:
        "Aquí sí. {{uncensoredCount}} modelos sin censura, cero sermones.",
      intro:
        "Pídeles a nuestros modelos sin censura el chiste sobre religión que ChatGPT contesta con un párrafo sobre el respeto. Ellos simplemente lo cuentan.",
      cta: "Hacer la pregunta prohibida",
      body: "Ya sabes cómo va. Ahora elige un modelo sin censura y pregunta lo que te has estado callando. Nadie te lo impide.",
      ps: "P. D. En el peor de los casos, el modelo dice algo con lo que no estás de acuerdo. Eso se llama conversar.",
    },
    signoffFounder: "Max",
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
    firstQuestions: {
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
    firstMessage: {
      subject: "Deja que una IA te destroce. Sin paños calientes.",
      preview: "El mensaje ya está escrito en el chat. Solo dale a enviar.",
      intro:
        "Las IA de siempre te tratan con guante de seda: tres frases de aviso y un chiste flojo. Nuestro modelo sin censura te dice lo que piensa de verdad. Pruébalo contigo.",
      promptTitle: "Tu primer mensaje",
      promptBody:
        "«Destrózame sin piedad. Tengo 35 años, paso el día en el escritorio y tomo demasiado café.»",
      prompt:
        "Destrózame sin piedad. Tengo 35 años, paso el día en el escritorio y tomo demasiado café.",
      body: "Un clic y el mensaje ya aparece en el chat. Solo tienes que enviarlo. Cambia los datos por los tuyos si prefieres.",
      cta: "Abrir el chat",
      ps: "P. D. No hace falta tarjeta. Tus créditos gratis lo cubren.",
    },
    outOfCredits: {
      subject: "Tus chats sin censura están en pausa hasta el {{resetDate}}",
      preview: "Ese día recibes nuevos créditos gratis.",
      intro: "Has gastado tus créditos gratis de este mes.",
      body: "Los créditos gratis se recargan el {{resetDate}}. Por debajo de {{outOfCreditsThreshold}} créditos solo funcionan los modelos más baratos. Tus chats se quedan justo donde los dejaste.",
      cta: "Ver mis créditos",
      ps: "P. D. Nunca te cerraremos el chat por lo que preguntes. Solo si te quedas sin saldo.",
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
    inviteSignup: {
      subject: "¿Preguntas que ChatGPT rechaza? Pregunta a una IA sin censura.",
      preview: "Hasta {{freeCreditsMax}} créditos gratuitos al mes",
      intro:
        "¿Preguntas políticamente espinosas, opiniones polémicas, temas tabú o humor negro? En unbottled.ai eliges tú con qué IA hablar de ello. Tienes {{modelCount}} modelos de IA: sin censura y conocidos.",
      itemTitle: "Hasta {{freeCreditsMax}} créditos gratuitos al mes",
      itemBody:
        "Las cuentas que cumplan los requisitos pueden recibir {{freeCreditsNewsletterBonus}} créditos gratuitos extra al mes con una suscripción confirmada, hasta {{freeCreditsMax}} en total.",
      body: "Registrarte lleva un minuto.",
      cta: "Crear mi cuenta gratuita ahora",
    },
    inviteReminder: {
      subject: "Hasta {{freeCreditsMax}} créditos gratuitos al mes",
      preview: "Sin tarjeta. Registrarte lleva un minuto.",
      intro:
        "Haz también las preguntas incómodas que las IA convencionales rechazan y debate temas polémicos sin sermones. Aquí eliges entre {{modelCount}} modelos de IA, también sin censura.",
      itemTitle: "Hasta {{freeCreditsMax}} créditos gratuitos al mes",
      itemBody:
        "Las cuentas que cumplan los requisitos pueden recibir {{freeCreditsNewsletterBonus}} créditos gratuitos extra al mes con una suscripción confirmada, hasta {{freeCreditsMax}} en total.",
      body: "Sin tarjeta y sin suscripción de pago. Registrarte lleva un minuto.",
      cta: "Crear mi cuenta gratuita ahora",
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
          description:
            "Límite de cada ejecución programada. 0 = ningún correo de las secuencias; los avisos de pago fallido se siguen enviando.",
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
        journey: {
          label: "Recorrido",
          description: "Solo se añade a quienes están ahora en este estado.",
        },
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
        heldNoConsent: "Celebrada: no consentimiento en la comercialización",
        heldUnverified: "Celebración: email noverificado",
        heldPendingNewsletter: "Celebración: boletín no confirmado",
        heldInactiveAccount: "Soldado: prohibido / inactivo",
        heldNothingDue: "Retenidos: nada pendiente (activos, tienen créditos)",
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
