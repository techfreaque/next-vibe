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
      firstChatSkills: "Primer chat: empieza un skill",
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
      subject: "Pide una respuesta más concreta",
      preview: "Vuelve a un chat y cuestiona la respuesta.",
      intro:
        "Abre un chat que hayas empezado y pregunta: «¿Qué has dejado fuera? ¿Qué te haría cambiar de respuesta?». Pruébalo con un modelo sin censura.",
      cta: "Abrir mis chats",
    },
    signupDay3: {
      subject: "Misma pregunta, otro modelo",
      preview: "Compara dos respuestas en un chat.",
      intro:
        "Pregúntale a un modelo sin censura: «¿Cuál es el mejor argumento contra mi idea?». Cambia de modelo en el mismo chat y repite la pregunta. Fíjate en lo que detecta cada uno.",
      cta: "Comparar modelos",
    },
    signupDay1: {
      subject: "Pregunta sin censura",
      preview: "Haz esa pregunta que sueles guardar para ti.",
      intro:
        "Elige un modelo sin censura en el selector y haz esa pregunta que sueles guardar para ti. Ya tienes créditos gratis en tu cuenta.",
      cta: "Abrir el chat",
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
      subject: "Pregunta lo que otras IA no se atreven a tocar",
      preview: "Tres primeros mensajes. Copia, pega, envía. Sin tarjeta.",
      intro:
        "Tu cuenta ya funciona y tu chat sigue vacío. Elige uno de estos, pégalo y dale a enviar.",
      uncensoredTitle: "1. Pregunta lo que las grandes IA esquivan",
      uncensoredPrompt:
        "«Defiende la postura que jamás te atreverías a defender. A tope, sin advertencias.» Elige uno de los {{uncensoredCount}} modelos sin censura. Confirma una vez que tienes 18 años o más y a partir de ahí decides tú.",
      mainstreamTitle: "2. Pon a pelear a los grandes",
      mainstreamPrompt:
        "«Planea un fin de semana barato en Lisboa. Dónde comer, qué evitar.» Pregúntale a GPT y luego cambia a Claude o Gemini en el mismo hilo. Compara.",
      mediaTitle: "3. Crea una imagen",
      mediaPrompt:
        "«Un zorro con bufanda roja en una calle nevada de Tokio de noche, foto analógica.» Un prompt, una imagen.",
      body: "Tus créditos gratis ya están en tu cuenta y se recargan cada mes. Sin tarjeta.",
      cta: "Empezar mi primer chat",
      ps: "P. D. ¿Atascado? Responde a este correo. Cada respuesta la lee una persona.",
    },
    firstChatSkills: {
      subject: "¿Chat en blanco? Deja que una habilidad empiece.",
      preview: "Personajes y especialistas listos antes de que escribas nada.",
      intro:
        "La caja vacía es lo más difícil. Una habilidad le da al chat una tarea, una voz y un modelo antes de que escribas nada.",
      characterTitle: "Personajes",
      characterBody:
        "Acompañantes, compañeros de rol, críticos sin pelos en la lengua. Cada uno tiene su propia voz y ninguno te sermonea.",
      specialistTitle: "Especialistas",
      specialistBody:
        "Un programador, un editor, un investigador. Cada uno trae sus propias instrucciones, su modelo y sus herramientas.",
      body: "Elige uno. Salúdalo. A ver adónde te lleva.",
      cta: "Elegir una habilidad",
    },
    outOfCredits: {
      subject: "Casi sin créditos. Los gratis vuelven el {{resetDate}}.",
      preview:
        "No se pierde nada. Tus hilos te esperan justo donde los dejaste.",
      intro:
        "Has gastado casi todos tus créditos. Tus créditos gratis del mes se recargan el {{resetDate}}. Hilos, habilidades y ajustes se quedan tal cual.",
      body: "Hasta entonces, puede que los modelos más baratos aún funcionen con lo que te queda.",
      cta: "Ver mis créditos",
      plansLink: "Ver los planes",
    },
    paymentFailed: {
      subject: "Tu pago ha fallado. Tu plan sigue hasta el {{graceDate}}.",
      preview:
        "Se arregla en un minuto: aprueba el cobro, usa otra tarjeta o paga con cripto.",
      intro:
        "El último pago de tu suscripción no se ha completado. Tu plan sigue activo hasta el {{graceDate}}.",
      body: "Arréglalo antes y no cambia nada. En la página de tu cuenta puedes aprobar el cobro si tu banco lo retuvo, pagar con otra tarjeta o pasarte a cripto. ¿Necesitas créditos ya? Durante el periodo de gracia puedes comprar un paquete único.",
      cta: "Arreglar mi pago",
      ps: "P. D. ¿Ya está solucionado? Ignora este correo.",
    },
    customerLikes: {
      subject: "Una semana dentro. ¿Qué mola y qué falla?",
      preview:
        "Dos preguntas. Una línea de respuesta. El feedback útil te da {{feedbackCredits}} créditos.",
      intro:
        "Llevas una semana con tu plan. Gracias por apoyar una IA que no se acobarda. Dos preguntas:",
      likeTitle: "¿Qué te gusta?",
      likeBody:
        "El modelo, la función, el momento en que todo encajó. Dinos qué no tocar.",
      missingTitle: "¿Qué falla o qué falta?",
      missingBody:
        "Un error, una negativa que no esperabas, un ajuste sin sentido. Nada de cortesías.",
      body: "Dale a responder, basta con una línea. El feedback útil te da {{feedbackCredits}} créditos.",
      cta: "Responder con feedback",
    },
    customerBuildNext: {
      subject: "Tú lo financias. Tú eliges qué construimos.",
      preview:
        "Una pregunta, una línea de respuesta. Las ideas útiles te dan {{feedbackCredits}} créditos.",
      intro:
        "Llevas más de un mes apoyándonos. Tu plan mantiene las respuestas sin censura, así que te toca opinar sobre lo que viene.",
      body: "Si construyéramos una sola cosa para ti, ¿cuál sería? Un modelo, una función, un arreglo. Responde en una línea. Las ideas útiles te dan {{feedbackCredits}} créditos.",
      cta: "Enviar mi idea",
    },
    lapsedWinback: {
      subject: "Te fuiste. Dinos por qué, lo aguantamos.",
      preview:
        "Una línea basta. El feedback útil te da {{feedbackCredits}} créditos.",
      intro:
        "Pagaste por unbottled.ai y luego desapareciste. Si te fallamos, queremos oírlo sin rodeos.",
      body: "Dale a responder: el precio, un modelo que falta, un error, una negativa, lo que sea. Basta con una línea. El feedback útil te da {{feedbackCredits}} créditos.",
      cta: "Decirnos por qué",
      newsPs:
        "P. D. Desde que te fuiste hemos añadido {{newModelCount}} {{newModelsPhrase}}, entre ellos {{modelList}}.",
      newsPsAll: "P. D. Desde que te fuiste hemos añadido {{modelList}}.",
    },
    whatsNew: {
      subject: "{{newModelCount}} {{newModelsPhrase}} mientras no estabas",
      subjectOne: "Novedad mientras no estabas: {{newModelName}}",
      preview:
        "Ya están en tu selector de modelos. Cambia a mitad de chat sin perder el historial.",
      intro:
        "Mientras no estabas hemos añadido {{newModelCount}} {{newModelsPhrase}}. Los más recientes:",
      introOne: "Mientras no estabas hemos añadido un modelo:",
      body: "Abre cualquier hilo y cambia de modelo. Tu historial se queda.",
      bodyMore:
        "Y {{moreCount}} más. Cambia de modelo a mitad de conversación, tu historial se queda.",
      cta: "Probar las novedades",
      introAll:
        "Mientras no estabas hemos añadido {{newModelCount}} {{newModelsPhrase}}:",
    },
    whatsNewQuiet: {
      subject: "Haz la misma pregunta a dos IA. Mira cuál se raja.",
      preview: "Cambia de modelo en el mismo chat y compara las respuestas.",
      intro:
        "Experimento rápido: pregúntale algo espinoso a un modelo mainstream y luego cambia a uno sin censura en el mismo hilo.",
      compareTitle: "Mismo hilo, otro modelo",
      compareBody:
        "Pregunta una vez, cambia de modelo, compara. Verás quién se escaquea y quién responde.",
      body: "Tus hilos están donde los dejaste.",
      cta: "Hacer el experimento",
    },
    winBack: {
      subject: "Un mes de silencio. ¿Qué te faltó?",
      preview:
        "Con una línea basta. El feedback útil te da {{feedbackCredits}} créditos.",
      intro:
        "Tu último chat fue hace más de un mes. Pregunta directa: ¿qué te faltó? Dale a responder, basta con una línea. Leemos cada respuesta y el feedback útil te da {{feedbackCredits}} créditos.",
      body: "Tu cuenta y tus hilos siguen ahí, tus créditos gratis se recargan cada mes y aquí nadie te va a sermonear cuando vuelvas.",
      cta: "Contarnos qué faltó",
      newsPs:
        "P. D. Desde tu última visita hemos añadido {{newModelCount}} {{newModelsPhrase}}, entre ellos {{modelList}}.",
      newsPsAll: "P. D. Desde tu última visita hemos añadido {{modelList}}.",
    },
    inviteSignup: {
      subject: "Lees sobre IA sin censura. Ahora úsala.",
      preview:
        "Cuenta gratis, hasta {{freeCreditsMax}} créditos al mes. Sin tarjeta.",
      intro:
        "Recibes nuestro boletín. La app está a un paso: {{modelCount}} modelos de chat, de mainstream a sin censura, y el filtro lo decides tú.",
      guestTitle: "Sin cuenta: {{freeCreditsGuest}} créditos al mes",
      guestBody: "Suficiente para trastear con unos cuantos modelos.",
      accountTitle: "Cuenta gratis: {{freeCreditsSignedIn}} créditos al mes",
      accountBody: "Tus hilos guardados, en todos tus dispositivos.",
      newsletterTitle: "Cuenta + boletín: {{freeCreditsMax}} créditos al mes",
      newsletterBody:
        "Deja el boletín activado en tu cuenta y el extra es tuyo.",
      body: "Sin tarjeta. Los créditos gratis se activan en cuanto confirmas tu correo.",
      cta: "Crear mi cuenta gratis",
    },
    inviteReminder: {
      subject:
        "Último aviso: {{freeCreditsMax}} créditos gratis al mes te esperan",
      preview:
        "{{freeCreditsMax}} créditos al mes en lugar de {{freeCreditsGuest}}. Sin tarjeta.",
      intro:
        "Último recordatorio. Una cuenta gratis con el boletín activado recibe {{freeCreditsMax}} créditos cada mes. Sin cuenta: {{freeCreditsGuest}}.",
      body: "Un minuto. Sin tarjeta. Sin sermones.",
      cta: "Crear mi cuenta gratis",
      ps: "P. D. Después de este no habrá más recordatorios. El boletín sigue llegando como siempre.",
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
      name: "Lifecycle: primer chat, skills",
      description:
        "Servicio. Día 5, aún sin chat. Los skills le dan una tarea al chat.",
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
