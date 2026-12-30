import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  emailTemplate: {
    name: "Aviso de facturación",
    description:
      "Correos de pago que enviamos nosotros: recibo con factura, reembolso con factura rectificativa, renovación fallida, cancelación, plan terminado",
    category: "Pagos",
    preview: {
      kind: {
        planChangeScheduled: "Cambio de plan programado",
        planChangeReminder: "Tu cambio de plan se acerca",
        partialCryptoCredit: "Pago en criptomonedas abonado",
        label: "Tipo",
        description: "De qué evento de pago trata el correo",
        receipt: "Recibo",
        refund: "Reembolso",
        delayedPaymentFailed: "El pago pendiente no se completó",
        paymentFailed: "Pago de renovación fallido",
        cancelScheduled: "Plan cancelado, activo hasta fin de periodo",
        planEndsSoon: "El plan de pago único termina pronto",
        renewalReminder: "Aviso de renovación",
        planEnded: "Plan terminado",
      },
      privateName: {
        label: "Nombre",
        description: "Nombre de pila del cliente",
      },
      itemName: {
        label: "Plan o paquete",
        description: "Lo que pagó el cliente",
      },
      amount: {
        label: "Importe",
        description: "Importe con formato (recibo y reembolso)",
      },
      date: {
        label: "Fecha",
        description:
          "Día del pago, día del reembolso, fin del plazo de gracia o fin del acceso",
      },
      processorName: {
        label: "Procesador de pagos",
        description: "Nombre en el extracto de la tarjeta",
      },
      documentUrl: {
        label: "Enlace al documento",
        description: "Enlace a la factura o al abono",
      },
      accountUrl: {
        label: "Enlace a la cuenta",
        description: "Enlace a la página de suscripción del cliente",
      },
    },
  },

  email: {
    planChangeScheduled: {
      internalTitle: "Cambio de suscripción previsto",
      subject: "Cambio de plan programado",
      headline: "Cambio de plan programado",
      previewText:
        "Tu plan cambiará a {{itemName}} el {{date}}. Ese día se cobrarán {{amount}}.",
      body: "Tu plan cambiará a {{itemName}} el {{date}}. Ese día se cobrarán {{amount}}.",
      next: "Hoy no se realiza ningún cobro. Hasta el cambio conservas tu plan y tus créditos actuales. Puedes cancelar el cambio en la página de tu suscripción antes de que entre en vigor.",
      cta: "Gestionar mi suscripción",
    },
    planChangeReminder: {
      subject: "Tu cambio de plan se acerca",
      headline: "Tu cambio de plan se acerca",
      previewText:
        "Tu plan cambiará a {{itemName}} el {{date}}. Ese día se cobrarán {{amount}}.",
      body: "Tu plan cambiará a {{itemName}} el {{date}}. Ese día se cobrarán {{amount}}.",
      next: "Puedes cancelar el cambio en la página de tu suscripción antes de que entre en vigor.",
      cta: "Gestionar mi suscripción",
    },
    partialCryptoCredit: {
      reference: "Referencia de NOWPayments {{itemName}}.",
      details:
        "Recibimos {{received}} de {{expected}} {{currency}}. Faltan {{shortfall}} {{currency}}. Aplicamos {{amount}} de {{fullCredits}} créditos a esta compra.",
      active:
        "Tu plan se activó por su periodo de facturación habitual. La próxima renovación será al precio completo.",
      remainderHelp: "Contactar con soporte para pagar el importe restante",
      subject: "Tu pago en criptomonedas se convirtió en créditos",
      previewText: "Se añadieron {{amount}} créditos a tu saldo.",
      headline: "Pago en criptomonedas abonado",
      body: "Recibimos menos del importe indicado al pagar. Disculpa las molestias. Añadimos {{amount}} créditos por el importe recibido.",
      next: "La compra original sigue incompleta. Puedes usar los créditos de tu saldo. Referencia de NOWPayments {{itemName}}.",
      cta: "Ver tus créditos",
    },
    greeting: "Hola, {{privateName}}:",
    greetingNoName: "Hola:",
    processor:
      "{{processorName}} procesa nuestros pagos con tarjeta, así que en tu extracto verás el cargo a nombre de {{processorName}}.",
    help: "¿Dudas? Responde a este correo.",
    signoff: "El equipo de {{appName}}",
    receipt: {
      subject: "Tu recibo de {{appName}}",
      previewText: "Hemos recibido {{amount}} por {{itemName}}.",
      headline: "Pago recibido",
      body: "El {{date}} recibimos {{amount}} por {{itemName}}. ¡Gracias!",
      next: "Tu factura ya está lista. Tu plan y tus créditos te esperan en tu cuenta.",
      documentCta: "Ver factura",
      cta: "Ir a mi cuenta",
    },
    refund: {
      subject: "Tu reembolso de {{appName}}",
      previewText: "Te hemos devuelto {{amount}} por {{itemName}}.",
      headline: "Reembolso emitido",
      body: "El {{date}} te devolvimos {{amount}} por {{itemName}}.",
      next: "El dinero vuelve a la tarjeta con la que pagaste. Tu banco puede tardar de 5 a 10 días hábiles en mostrarlo.",
      documentCta: "Ver factura rectificativa",
      cta: "Ir a mi cuenta",
    },
    delayedPaymentFailed: {
      subject: "Tu pago de {{appName}} no se completó",
      previewText: "El pago no se completó. Puedes probar con otro método.",
      headline: "Tu pago no se completó",
      body: "El proveedor no pudo completar el pago que estaba en proceso.",
      next: "Entra en tu cuenta para revisar tu plan o tus créditos y elegir otro método de pago.",
      cta: "Consultar mi cuenta",
    },
    paymentFailed: {
      subject: "No pudimos cobrar la renovación de {{appName}}",
      previewText: "Actualiza tu tarjeta para no perder {{itemName}}.",
      headline: "El pago de la renovación no se completó",
      body: "No pudimos cobrar {{itemName}} en tu tarjeta. Tu plan sigue activo hasta el {{date}}.",
      next: "Actualiza tu método de pago en tu cuenta antes de esa fecha para conservar tu plan y tus créditos mensuales.",
      cta: "Actualizar método de pago",
    },
    planCreditExpiry:
      "Los créditos del plan caducan al terminar el periodo para el que se asignaron. En los planes anuales, los créditos de cada mes caducan al final de ese mes del plan. Los créditos del plan que no uses no pasan al siguiente periodo. Los créditos permanentes, incluidos los de paquetes comprados por separado, se quedan en tu cuenta y nunca caducan.",
    cancelScheduled: {
      subject: "Tu plan de {{appName}} no se renovará",
      previewText: "{{itemName}} sigue activo hasta el {{date}}.",
      headline: "Tu plan está cancelado",
      body: "{{itemName}} no se renovará y no te cobraremos nada más. Tu plan sigue activo hasta el {{date}}.",
      next: "Puedes volver a elegir un plan cuando quieras con la misma cuenta.",
      cta: "Ir a mi cuenta",
    },
    renewalReminder: {
      subject: "Tu plan de {{appName}} se renueva el {{date}}",
      previewText:
        "{{itemName}} se renueva el {{date}}. Si quieres conservarlo, no tienes que hacer nada.",
      headline: "Tu plan se renueva pronto",
      body: "{{itemName}} se renueva el {{date}}. Ese día volvemos a cobrar en tu tarjeta y se recargan tus créditos mensuales.",
      bodyWithAmount:
        "{{itemName}} se renueva el {{date}}. Ese día cobramos {{amount}} en tu tarjeta y se recargan tus créditos mensuales.",
      next: "¿Te quedas? No tienes que hacer nada. Para detener la renovación, abre tu página de suscripción antes del {{date}}.",
      cta: "Abrir mi suscripción",
    },
    planEndsSoon: {
      subject: "Tu plan de {{appName}} termina el {{date}}",
      previewText:
        "{{itemName}} está activo hasta el {{date}}. Sigue con un solo pago.",
      headline: "Tu plan termina pronto",
      body: "{{itemName}} está activo hasta el {{date}}. Lo pagaste una sola vez, así que no cobramos nada automáticamente.",
      next: "¿Quieres seguir? Paga ahora los próximos 30 días: empiezan cuando se acaben los actuales. Si no, déjalo terminar.",
      cta: "Seguir con mi plan",
    },
    planEnded: {
      subject: "Tu plan de {{appName}} ha terminado",
      previewText: "{{itemName}} ha terminado.",
      headline: "Tu plan ha terminado",
      body: "{{itemName}} terminó el {{date}} y no te lo volveremos a cobrar.",
      next: "Puedes volver a elegir un plan cuando quieras con la misma cuenta.",
      cta: "Ver planes",
    },
  },
};
