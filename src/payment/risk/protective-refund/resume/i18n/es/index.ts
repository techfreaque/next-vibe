import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  post: {
    title: "Reembolsos de protección automáticos",
    titleShort: "Reembolsos auto",
    description:
      "Revisa los paquetes de créditos comprados con un plan nuevo 24 h después de la compra: si se usó menos del 10 % de los créditos del plan y del paquete, abre un reembolso de protección. También reenvía los reembolsos rechazados por saldo insuficiente y termina los que se interrumpieron. Los créditos se mantienen hasta confirmar el reembolso; el cliente recibe el aviso cuando todo está reembolsado.",
    tag: "Pagos",
    submit: "Ejecutar ahora",
    fields: {
      limit: {
        label: "Casos máx.",
        description: "Límite de casos por ejecución",
      },
    },
    response: {
      packsChecked: "Paquetes revisados",
      packsRefunded: "Paquetes reembolsados",
      packsDropped: "Paquetes descartados",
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
    name: "Reembolsos de protección automáticos",
    description:
      "Cada 30 minutos: decide sobre paquetes con plan sin usar 24 h después de la compra y reenvía reembolsos interrumpidos o rechazados por saldo insuficiente",
  },
};
