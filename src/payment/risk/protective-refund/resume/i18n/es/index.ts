import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  post: {
    title: "Reintentar reembolsos a la espera de saldo",
    titleShort: "Reintentar reembolsos",
    description:
      "Vuelve a enviar los reembolsos de protección que el proveedor rechazó por saldo insuficiente del comercio. Los créditos se mantienen hasta que el reembolso se confirma; el cliente recibe el aviso cuando todo está reembolsado.",
    tag: "Pagos",
    submit: "Ejecutar ahora",
    fields: {
      limit: {
        label: "Casos máx.",
        description: "Límite de casos por ejecución",
      },
    },
    response: {
      waitingCount: "Casos en espera",
      completedCount: "Reembolsados por completo",
      stillWaitingCount: "Siguen en espera",
      noticesSent: "Avisos enviados",
    },
    errors: {
      unauthorized: {
        title: "Sin sesión",
        description: "Inicia sesión como admin",
      },
      forbidden: {
        title: "No permitido",
        description: "Solo los admins pueden reintentar reembolsos",
      },
      server: {
        title: "Error del servidor",
        description: "No se pudieron reintentar los reembolsos",
      },
      unknown: { title: "Error desconocido", description: "Algo salió mal" },
      validation: {
        title: "Datos no válidos",
        description: "Revisa el límite",
      },
    },
    success: {
      title: "Ejecución terminada",
      description: "Los reembolsos en espera se enviaron de nuevo al proveedor",
    },
  },
  task: {
    name: "Reintentar reembolsos a la espera de saldo",
    description:
      "Cada 30 minutos: reenvía reembolsos rechazados por saldo insuficiente",
  },
};
