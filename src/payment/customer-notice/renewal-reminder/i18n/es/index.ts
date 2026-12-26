import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tags: {
    payments: "pagos",
  },
  run: {
    title: "Avisos de renovación",
    titleShort: "Avisos de renovación",
    description:
      "Escribe a los suscriptores de Whop 3 días antes de la renovación, una vez por periodo. La prueba muestra a quién toca avisar y no envía nada.",
    taskDescription:
      "Cada hora: avisar a los suscriptores de Whop 3 días antes de la renovación",
    endingPlans: "Planes de pago único",
    endingPlansHint:
      "Avisar también a quienes tienen un plan que termina en vez de renovarse (UPI), con un enlace para volver a pagar",
    dryRun: "Prueba",
    dryRunHint: "Ver a quién toca avisar sin enviar nada",
    due: "Por avisar",
    sent: "Enviados",
    steps: "Suscripciones",
    submit: "Ejecutar avisos",
    success: "Avisos revisados",
    nothing: "Ninguna suscripción se renueva en los próximos 3 días",
    nothingHint:
      "Aquí aparecen las suscripciones que se renuevan solas en 3 días.",
    subscription: "Suscripción",
    renewsAt: "Se renueva el",
    outcomeLabel: "Resultado",
    outcome: {
      due: "Por avisar (prueba)",
      sent: "Enviado",
      alreadySent: "Ya enviado en este periodo",
      failed: "Envío fallido, se reintenta en la próxima pasada",
      noPayment: "No hay ningún pago cobrado",
    },
    errors: {
      validation: {
        title: "Solicitud no válida",
        description: "Revisa los datos e inténtalo de nuevo",
      },
      unauthorized: {
        title: "Inicio de sesión necesario",
        description: "Inicia sesión como admin",
      },
      forbidden: {
        title: "Acceso denegado",
        description: "Solo para admins",
      },
      notFound: {
        title: "No encontrado",
        description: "No hay nada que avisar",
      },
      server: {
        title: "Error del servidor",
        description: "La pasada de avisos falló",
      },
      network: {
        title: "Error de red",
        description: "No se puede contactar con el servidor",
      },
      unknown: {
        title: "Error desconocido",
        description: "Algo salió mal",
      },
      unsavedChanges: {
        title: "Cambios sin guardar",
        description: "Guarda primero los cambios",
      },
      conflict: {
        title: "Conflicto",
        description: "Ya hay otra pasada en curso",
      },
    },
  },
};
