import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  post: {
    title: "Reintentar asientos de pagos",
    titleShort: "Reintentar asientos",
    description:
      "Vuelve a contabilizar pagos cuyo webhook llegó antes de que el proveedor los mostrara en su registro. Whop, Stripe y NOWPayments, con pausas cada vez más largas entre intentos.",
    tag: "Pagos",
    submit: "Ejecutar ahora",
    yes: "Sí",
    no: "No",
    fields: {
      whopPaymentId: {
        label: "ID del pago de Whop",
        description:
          "Reintentar la contabilización de una venta verificada de Whop",
      },
      limit: {
        label: "Máximo de pagos",
        description: "Límite de pagos por ejecución",
      },
      dryRun: {
        label: "Simulación",
        description: "Solo cuenta lo pendiente, no contabiliza nada",
      },
    },
    response: {
      dueCount: "Pendientes ahora",
      postedCount: "Contabilizados",
      pendingCount: "Siguen esperando",
      abandonedCount: "Abandonados, contabilizar a mano",
      dryRun: "Simulación",
    },
    errors: {
      saleNotFound: {
        title: "ID del pago de Whop",
        description:
          "No se ha encontrado ninguna venta verificada de Whop que coincida",
      },
      unauthorized: {
        title: "Sin sesión",
        description: "Inicia sesión como admin para ejecutarlo",
      },
      forbidden: {
        title: "No permitido",
        description: "Solo los admins pueden reintentar asientos de pagos",
      },
      server: {
        title: "Error del servidor",
        description: "No se pudieron reintentar los asientos de pagos",
      },
      unknown: { title: "Error desconocido", description: "Algo salió mal" },
      validation: {
        title: "Datos no válidos",
        description: "Revisa el límite",
      },
    },
    success: {
      title: "Reintento terminado",
      description: "Los pagos pendientes se comprobaron con el proveedor",
    },
  },
  task: {
    name: "Reintentar asientos de pagos",
    description:
      "Cada 10 minutos: contabiliza pagos cuyo webhook llegó antes que el registro del proveedor",
  },
};
