import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  post: {
    title: "Conciliar suscripciones",
    titleShort: "Conciliar planes",
    description:
      "Vuelve a leer del proveedor las suscripciones de Stripe y Whop que siguen activas tras su fecha de fin y aplica la respuesta por la vía del webhook. También detiene los planes que ya terminamos y que el proveedor sigue renovando.",
    tag: "Pagos",
    container: {
      title: "Conciliar suscripciones",
      description:
        "Los planes pasada su fecha de cancelación o fin de periodo se comprueban en el proveedor",
    },
    fields: {
      graceHours: {
        label: "Margen (horas)",
        description: "Solo planes atrasados al menos este tiempo",
      },
      limit: {
        label: "Máx. planes",
        description: "Límite de planes por ejecución",
      },
      dryRun: {
        label: "Simulacro",
        description: "Solo consultar y contar, sin cambiar nada",
      },
    },
    response: {
      checkedCount: "Planes comprobados",
      endedCount: "Planes terminados",
      updatedCount: "Planes actualizados",
      failedCount: "Consultas fallidas",
      dryRun: "Simulacro",
    },
    errors: {
      unauthorized: {
        title: "No autorizado",
        description: "Inicia sesión como administrador para ejecutarlo",
      },
      forbidden: {
        title: "Prohibido",
        description: "Solo los administradores pueden conciliar suscripciones",
      },
      server: {
        title: "Error del servidor",
        description: "No se pudieron conciliar las suscripciones",
      },
      unknown: { title: "Error desconocido", description: "Algo salió mal" },
      validation: {
        title: "Datos no válidos",
        description: "Revisa los valores de horas y límite",
      },
    },
    success: {
      title: "Suscripciones conciliadas",
      description: "Los planes atrasados se comprobaron en Stripe y Whop",
    },
  },
  task: {
    name: "Conciliar suscripciones",
    description:
      "Cada hora: vuelve a leer los planes de Stripe y Whop aún activos tras su fecha de fin y detiene los que terminamos y se siguen renovando",
  },
};
