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
      "Acción necesaria: mueve tu plan de {{appName}} antes del {{deadline}}",
    subjectPastDue:
      "Acción necesaria: tu renovación de {{appName}} falló. Mueve tu plan ya",
    subjectNoDate:
      "Acción necesaria: mueve tu plan de {{appName}} para conservarlo",
    previewText:
      "Pagos con tarjeta detenidos. Un clic mueve tu plan {{planName}}. Tus créditos se quedan.",
    headline: "Pagos con tarjeta detenidos. Mueve tu plan para conservarlo.",
    greeting: "Hola, {{privateName}}:",
    intro:
      "Nuestro procesador de tarjetas dejó de cobrar para nosotros, así que mueve tu plan {{planName}} con un clic antes del {{deadline}}. Si no lo haces, el plan termina el {{deadline}} y tus créditos se quedan en tu cuenta.",
    introPastDue:
      "Nuestro procesador de tarjetas dejó de cobrar para nosotros, por eso falló tu última renovación. Mueve tu plan {{planName}} con un clic ahora, o termina y en tu cuenta solo quedan tus créditos.",
    introNoDate:
      "Nuestro procesador de tarjetas dejó de cobrar para nosotros, así que mueve tu plan {{planName}} con un clic para conservarlo. Si no lo haces, el plan termina con el tiempo que ya pagaste y tus créditos se quedan en tu cuenta.",
    carry:
      "Al moverlo se cobra ahora un mes completo, aunque hayas pagado hace nada. No pierdes nada: ese mes se suma cuando termine el actual, así que tu plan dura hasta el {{newEnd}}.",
    carryYear:
      "Al moverlo se cobra ahora un año completo, aunque hayas pagado hace nada. No pierdes nada: ese año se suma cuando termine el actual, así que tu plan dura hasta el {{newEnd}}.",
    carryNoDate:
      "Al moverlo se cobra ahora un mes completo, aunque hayas pagado hace nada. No pierdes nada: ese mes se suma cuando termine el actual.",
    carryNoDateYear:
      "Al moverlo se cobra ahora un año completo, aunque hayas pagado hace nada. No pierdes nada: ese año se suma cuando termine el actual.",
    carryPastDue:
      "Al moverlo se cobra ahora un mes, y tu plan dura un mes completo desde ese día.",
    carryPastDueYear:
      "Al moverlo se cobra ahora un año, y tu plan dura un año completo desde ese día.",
    cta: "Mover mi plan",
    methods: "Tarjeta o cripto: eliges en el siguiente paso.",
    reassurance:
      "Mismo plan, mismo precio. Los días que ya pagaste se mantienen. Nunca pagas dos veces, y cada crédito de tu cuenta está a salvo.",
    stance:
      "A ellos no les gusta una IA que responde con libertad. A nosotros sí. Y a ti también.",
    help: "¿Dudas? Responde a este correo. Cada respuesta la lee una persona.",
    signoff: "Gracias por estar de nuestro lado,\nEl equipo de {{appName}}",
  },
};
