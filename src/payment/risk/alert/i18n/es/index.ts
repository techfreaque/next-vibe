import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  event: {
    fraudRule: "Saltó una regla antifraude",
    flagged: "Se denunció un pago",
    manyMethods: "Varios métodos de pago probados",
    refunded: "Pago reembolsado",
    disputed: "Disputa de tarjeta",
    held: "Pago reservado sin decidir",
  },
  flaggedBy: {
    issuer: "El banco de la tarjeta",
    resolutionCenter: "El cliente, en el Resolution Center de Whop,",
  },
  trigger: {
    manual: "Un administrador inició el reembolso.",
    blockedCard:
      "La tarjeta es de una cuenta con los pagos con tarjeta bloqueados, así que la app devolvió el dinero.",
    riskRule: "Lo reembolsó una regla antifraude.",
    flagged:
      "El banco o el cliente denunció un pago de esta cuenta, así que la app devolvió el dinero.",
    issuerAlert:
      "El banco avisó de un fraude y el proveedor de pagos devolvió el dinero.",
    provider: "El proveedor de pagos lo reembolsó por su cuenta.",
    admin: "Lo reembolsó un administrador.",
    duplicate:
      "El cliente pagó dos veces al cambiar de tarjeta, así que la app devolvió uno de los pagos.",
    standard: "El proveedor de pagos comunicó el reembolso.",
  },
  deleted: "cuenta eliminada",
  noAmount: "importe desconocido",
  noDeadline: "sin plazo indicado",
  steps: {
    dossier: {
      title: "Ver todos los intentos con tarjeta de la cuenta",
      effect:
        "Muestra tarjetas, nombres, direcciones y cuentas vinculadas. No cambia nada.",
      link: "Abrir los pagos de la cuenta",
    },
    refund: {
      title: "Devolver {{amount}}",
      effect:
        "Elige esto si los intentos de abajo no parecen de una sola persona real. El dinero vuelve a la tarjeta, el plan termina, los créditos sin usar se retiran, la cuenta ya no puede pagar con tarjeta y el cliente recibe un correo. No se puede deshacer.",
      link: "Abrir el reembolso",
    },
    keep: {
      title: "Quedarnos con el dinero",
      effect:
        "Elige esto si parece una persona real. Cierra el caso y no cambia nada más.",
      link: "Cerrar el caso",
      note: "Revisado: es una persona real, los pagos se quedan.",
    },
    block: {
      undoReason: "Comprobado: es una persona real.",
      title: "Bloquear los pagos con tarjeta de esta cuenta",
      effect:
        "Elige esto si los intentos de abajo parecen de tarjetas robadas. La cuenta conserva sus créditos y puede seguir pagando con cripto.",
      link: "Abrir el bloqueo",
      reason:
        "Varios métodos de pago en pocos minutos, parecen tarjetas robadas.",
    },
    sweep: {
      title: "Decidir ahora el pago reservado",
      effect:
        "Vuelve a revisar todos los pagos reservados y los cobra o los libera. Un pago cobrado se puede reembolsar después.",
      link: "Abrir la revisión",
    },
    dispute: {
      title: "Responder a la disputa antes de: {{deadline}}",
      effect:
        "Muestra la disputa, el motivo y nuestras pruebas. La respuesta se da en el proveedor de pagos.",
      link: "Abrir la disputa",
    },
    told: {
      title: "Comprobar si el cliente recibió el correo",
      effect:
        "Muestra los correos que enviamos a {{email}}. Si ninguno habla del reembolso, escríbele. Un segundo correo no hace daño.",
      link: "Abrir correos enviados",
      close: "Cerrar el caso cuando el cliente lo sepa",
      closeEffect: "Cierra este caso y no cambia nada más.",
      closeNote: "El cliente ya sabe del reembolso.",
    },
  },
  figures: {
    attempts: "Intentos con tarjeta",
    amount: "Importe",
    paid: "Pagado hasta ahora por esta cuenta",
    score: "Puntuación de riesgo",
    fee: "Comisión que se queda el proveedor",
    told: "Cliente avisado",
    yes: "sí",
    no: "no",
    deadline: "Responder antes de",
    account: "Cuenta",
    payments: "Pagos",
  },
  cases: {
    decided: {
      subject: "Resuelto: cuenta {{account}}",
      summary: "No queda nada por decidir sobre la cuenta {{account}}.",
    },
    fraudRule: {
      subject:
        "Decidir sobre {{amount}}: regla antifraude en la cuenta {{account}}",
      summary:
        "Una regla antifraude saltó con un pago con tarjeta de la cuenta {{account}}. El dinero sigue con nosotros. ¿Lo devolvemos o no?",
      ifNothing:
        "Nos quedamos con el dinero. Si el titular denuncia el pago, el banco lo retira y nos cobra una comisión.",
    },
    flagged: {
      subject: "Decidir sobre {{amount}}: denunciaron la cuenta {{account}}",
      summary:
        "{{who}} denunció un pago de la cuenta {{account}}. Pagos que la app devuelve sola: {{returning}}. Pagos que esperan tu decisión: {{count}}.",
      ifNothing:
        "Nos quedamos con el dinero. Si el titular denuncia el pago, el banco lo retira y nos cobra una comisión.",
    },
    flaggedReturned: {
      subject: "Denunciaron la cuenta {{account}}, nada que decidir",
      summary:
        "{{who}} denunció un pago de la cuenta {{account}}. Ningún otro pago espera tu decisión. Pagos que la app devuelve sola: {{returning}}.",
      ifNothing: "Nada. Llega un correo por cada reembolso.",
    },
    methodsPaid: {
      subject:
        "Decidir sobre {{amount}}: la cuenta {{account}} probó varios métodos de pago",
      summary:
        "La cuenta {{account}} probó varios métodos de pago en pocos minutos y se cobraron {{amount}}. ¿Lo devolvemos o no?",
      ifNothing:
        "Nos quedamos con el dinero. Si el titular denuncia el pago, el banco lo retira y nos cobra una comisión.",
    },
    methodsUnpaid: {
      subject:
        "La cuenta {{account}} probó varios métodos de pago, no se cobró nada",
      summary:
        "La cuenta {{account}} probó varios métodos de pago en pocos minutos. Ningún intento salió adelante, así que no hay nada que devolver.",
      ifNothing:
        "La cuenta puede volver a intentarlo. Cada pago con tarjeta que se cobra recibe una puntuación de riesgo. El caso se cierra tras un día sin intentos nuevos.",
    },
    refunded: {
      subject: "{{amount}} devueltos a la cuenta {{account}}",
      summary:
        "{{amount}} volvieron a la cuenta {{account}}. No queda nada por hacer.",
      ifNothing: "Nada. El reembolso está registrado.",
    },
    refundedUntold: {
      subject:
        "{{amount}} devueltos a la cuenta {{account}}, quizá el cliente no lo sabe",
      summary:
        "{{amount}} volvieron a la cuenta {{account}}, pero no podemos confirmar que el cliente recibiera nuestro correo.",
      ifNothing: "El reembolso puede sorprender al cliente y nos escribirá.",
    },
    disputed: {
      subject: "Disputa de tarjeta por {{amount}}, cuenta {{account}}",
      summary:
        "El banco de la cuenta {{account}} disputa {{amount}}. Responder antes de: {{deadline}}.",
      ifNothing:
        "Sin respuesta, el banco suele dar la razón al titular y el dinero se pierde.",
    },
    disputeClosed: {
      subject: "Disputa por {{amount}} cerrada, cuenta {{account}}",
      summary:
        "La disputa por {{amount}} de la cuenta {{account}} está cerrada. No queda nada que responder.",
      ifNothing: "Nada.",
    },
    held: {
      subject:
        "{{amount}} reservados desde hace {{minutes}} minutos, sin decidir",
      summary:
        "Un pago con tarjeta de la cuenta {{account}} está reservado, pero ni cobrado ni liberado.",
      ifNothing:
        "La app lo vuelve a intentar sola. A las {{hours}} horas Whop cobra la tarjeta, haya decisión o no.",
    },
  },
};
