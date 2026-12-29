import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  list: {
    reason: "Problema de entrega",
    since: "Apertura del caso",
    title: "Avisos de reembolso con problemas",
    description:
      "Clientes a los que devolvimos el dinero para protegerlos del fraude y que siguen sin aviso: el correo rebotó, el envío se interrumpió o nunca salió.",
    empty: "Todos los clientes con reembolso están avisados.",
  },
  settle: {
    title: "Resolver aviso de reembolso",
    description:
      "Registra un correo que enviaste a mano o vuelve a enviar el aviso estándar. Un aviso que ya salió nunca se envía dos veces.",
    caseId: "Caso de reembolso",
    action: "Qué hacer",
    actionHelp:
      "Para registrar necesitas el ID del correo enviado. El reenvío usa el texto estándar en el idioma del cliente.",
    messageId: "ID del mensaje",
    messageIdHelp:
      "Aparece en la respuesta de la herramienta de correo. El mensaje debe haberse enviado a este cliente y no haber rebotado.",
    submit: "Resolver",
    done: "El aviso está resuelto.",
    queued:
      "Se alcanzó el límite del proveedor de correo. El aviso saldrá en la próxima ejecución, en menos de 30 minutos.",
  },
  problem: {
    bounced: "Correo rebotado",
    abandoned: "Envío interrumpido",
    notSent: "Nunca enviado",
    unfinished: "Reembolso sin terminar",
  },
  action: {
    record: "Registrar un correo enviado a mano",
    resend: "Volver a enviar el aviso estándar",
  },
  errors: {
    forbidden: "Se necesita acceso de administrador.",
    missing: "Este caso no tiene ningún aviso pendiente.",
    noMail: "No hay ningún correo entregado a este cliente con ese ID.",
    conflict: "Mientras tanto, este aviso ya se envió o se resolvió.",
    alreadySent: "Este correo ya consta como enviado. Regístralo con su ID.",
    ownText:
      "El texto estándar no encaja: no todos los pagos de este caso los devolvimos nosotros. Escribe al cliente y después registra ese correo.",
    unconfirmed:
      "El servidor de correo no confirmó el envío. Revisa el registro de errores antes de volver a intentarlo.",
    failed: "No se pudo procesar el aviso de reembolso.",
  },
};
