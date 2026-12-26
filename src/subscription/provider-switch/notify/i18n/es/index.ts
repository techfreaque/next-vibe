import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  category: "Pagos",
  tag: "Aviso de cambio de plan",

  post: {
    title: "Aviso de cambio de plan",
    titleShort: "Aviso de cambio",
    description:
      "Correo único a cada suscriptor con tarjeta: mover el plan al nuevo proveedor de pagos. La prueba lista los destinatarios y genera una vista previa. Un envío real escribe a cada usuario una sola vez y se bloquea hasta que el nuevo proveedor esté activo.",
    container: {
      title: "Aviso de cambio de plan",
      description:
        "Suscriptores con tarjeta (activos, en prueba, con pago pendiente, que terminan al final del período) que aún no recibieron el correo",
    },
    fields: {
      dryRun: {
        label: "Prueba",
        description:
          "Lista destinatarios y genera una vista previa. No envía nada.",
      },
      reminder: {
        label: "Recordatorio de renovación",
        description:
          "Envía un recordatorio en las 72 horas previas a la renovación o durante el periodo de gracia.",
      },
      batchSize: {
        label: "Tamaño del lote",
        description:
          "Máximo de correos en este envío (también limitado por el cupo por hora)",
      },
      hourlyCap: {
        label: "Límite por hora",
        description:
          "Máximo de correos de la plataforma por hora, contando todos (el buzón permite 500)",
      },
      previewLocale: {
        label: "Idioma de la vista previa",
        description: "Genera el correo en este idioma",
      },
      testRecipient: {
        label: "Destinatario de prueba",
        description:
          "Envía el correo real solo a esta dirección. Sin comprobar si el proveedor está activo y sin marcar a nadie como avisado.",
      },
    },
    response: {
      providerLive: "Nuevo proveedor activo",
      targetProvider: "Nuevo proveedor",
      totalRecipients: "Suscriptores con tarjeta",
      alreadyNotified: "Ya avisados",
      pending: "Por avisar",
      planNotSupported: "Plan no disponible con el nuevo proveedor (omitido)",
      hourlyBudget: "Cupo por hora restante",
      sent: "Enviados",
      failed: "Fallidos",
      byLocale: "Por idioma",
      locale: "Idioma",
      count: "Cantidad",
      recipients: "Destinatarios de este envío",
      userId: "Usuario",
      email: "Correo",
      status: "Estado",
      deadline: "Fecha límite",
      testSentTo: "Prueba enviada a",
      previewSubject: "Asunto de vista previa",
      previewHtml: "HTML de vista previa",
    },
    widget: {
      dryRunBadge: "Prueba",
      liveBadge: "Envío real",
      notLive:
        "El nuevo proveedor aún no está activo. Un envío real se rechaza.",
      run: "Ejecutar",
      noRecipients: "No queda nadie por avisar.",
    },
    errors: {
      reminderDisabled:
        "Activa SUBSCRIPTION_SWITCH_REMINDER_EMAIL_ENABLED tras revisar el correo de prueba.",
      notLive: {
        title: "Nuevo proveedor no activo",
        description:
          "Configura SUBSCRIPTION_SWITCH_PROVIDER y SUBSCRIPTION_SWITCH_ENABLED=true y comprueba que el proveedor acepta pagos antes de enviar.",
      },
      validation: {
        title: "Solicitud no válida",
        description: "Revisa los campos y vuelve a intentarlo.",
      },
      unauthorized: {
        title: "Inicia sesión",
        description: "Solo para administradores.",
      },
      forbidden: {
        title: "No permitido",
        description: "Solo para administradores.",
      },
      server: {
        title: "El envío falló",
        description: "El envío de avisos falló. Revisa los logs.",
      },
      unknown: {
        title: "Error inesperado",
        description: "Pasó algo inesperado.",
      },
    },
    success: {
      title: "Envío terminado",
      description: "Mira las cifras abajo.",
    },
  },

  emailTemplate: {
    name: "Aviso de cambio de plan",
    description:
      "Correo único que pide a los suscriptores con tarjeta mover su plan al nuevo proveedor de pagos",
    category: "Suscripciones",
    preview: {
      privateName: {
        label: "Nombre",
        description: "Nombre del suscriptor",
      },
      planName: {
        label: "Plan",
        description: "Nombre del plan",
      },
      deadline: {
        label: "Fecha límite",
        description: "Último día del período pagado",
      },
    },
  },

  email: {
    subject:
      "Importante sobre tu plan {{planName}}: cambia de proveedor de pago",
    subjectPastDue:
      "Importante sobre tu plan {{planName}}: la renovación falló, cambia de proveedor de pago",
    subjectNoDate:
      "Importante sobre tu plan {{planName}}: cambia de proveedor de pago",
    previewText:
      "Tu plan {{planName}} sigue si cambias de proveedor de pago. Tus créditos se quedan en tu cuenta.",
    previewTextPastDue:
      "Paga con el nuevo proveedor y recupera tu plan {{planName}} al momento.",
    headline: "Cambia de proveedor de pago y conserva tu plan",
    greeting: "Hola, {{privateName}}:",
    intro:
      "Nuestro proveedor de pagos con tarjeta ya no procesa pagos de {{appName}}. Para conservar tu plan {{planName}}, cambia al nuevo proveedor antes del {{deadline}}. Hasta entonces, el periodo que ya pagaste sigue normal. Sin el cambio, el plan termina el {{deadline}}. Tus créditos se quedan en tu cuenta.",
    introPastDue:
      "Nuestro proveedor de pagos con tarjeta ya no procesa pagos de {{appName}}, por eso falló tu última renovación. Cambia ahora de proveedor para conservar tu plan {{planName}}. Si no, termina.",
    introNoDate:
      "Nuestro proveedor de pagos con tarjeta ya no procesa pagos de {{appName}}. Cambia al nuevo proveedor para conservar tu plan {{planName}}. Sin el cambio, termina con el periodo pagado. Tus créditos se quedan en tu cuenta.",
    carry:
      "Al cambiar se añade un mes más de tu plan por {{amount}}, que se cobra cuando confirmas el pago. Se suma después del periodo ya pagado, así que tu plan dura hasta el {{newEnd}}. Nunca pagas dos veces por el mismo periodo.",
    carryYear:
      "Al cambiar se añade un año más de tu plan por {{amount}}, que se cobra cuando confirmas el pago. Se suma después del periodo ya pagado, así que tu plan dura hasta el {{newEnd}}. Nunca pagas dos veces por el mismo periodo.",
    carryNoDate:
      "Al cambiar se añade un mes más de tu plan por {{amount}}, que se cobra cuando confirmas el pago. Se suma después del periodo ya pagado. Nunca pagas dos veces por el mismo periodo.",
    carryNoDateYear:
      "Al cambiar se añade un año más de tu plan por {{amount}}, que se cobra cuando confirmas el pago. Se suma después del periodo ya pagado. Nunca pagas dos veces por el mismo periodo.",
    carryPastDue:
      "Al cambiar se cobran {{amount}} por un mes, y tu plan dura un mes completo desde ese día.",
    carryPastDueYear:
      "Al cambiar se cobran {{amount}} por un año, y tu plan dura un año completo desde ese día.",
    cta: "Cambiar de proveedor y conservar mi plan",
    methods: "Puedes elegir entre tarjeta y criptomonedas.",
    reassurance:
      "Mismo plan, mismo precio. Los días que ya pagaste se mantienen por completo. Tus créditos se quedan en tu cuenta.",
    reassurancePastDue:
      "Mismo plan, mismo precio. Recibes los créditos del nuevo mes en cuanto se confirme el pago.",
    help: "¿Preguntas? Responde a este correo. Nuestro equipo de soporte te ayuda personalmente.",
    signoff:
      "Sentimos las molestias y te damos las gracias por tu comprensión.\nEl equipo de {{appName}}",
  },
};
