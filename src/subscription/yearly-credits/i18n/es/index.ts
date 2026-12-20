import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  category: "Suscripciones",
  tags: {
    subscription: "suscripción",
    admin: "admin",
  },
  post: {
    title: "Planes anuales: créditos mensuales",
    titleShort: "Créditos anuales",
    description:
      "Asigna los créditos de este mes a todos los planes anuales. Se ejecuta a diario. Los créditos se asignan una sola vez y vencen al terminar el mes.",
    response: {
      scanned: "Planes anuales revisados",
      granted: "Meses concedidos ahora",
      credits: "Créditos concedidos",
    },
    widget: {
      hint: "Se ejecuta a diario de forma automática. Puedes lanzarlo a mano sin riesgo: un mes nunca se concede dos veces.",
      submit: "Conceder este mes",
      summary:
        "{{scanned}} planes anuales revisados, {{granted}} meses concedidos, {{credits}} créditos",
    },
  },
  task: {
    description: "Asigna los créditos mensuales a los planes anuales",
    periodStartDescription:
      "Arranca a tiempo los planes trasladados: sus créditos llegan cuando empieza el período trasladado",
  },
  backfill: {
    title: "Planes anuales: completar meses pendientes",
    titleShort: "Completar anuales",
    description:
      "Lista los meses del período anual actual en los que faltó asignar créditos. Desactiva la simulación para asignarlos una sola vez en un paquete que vence al final del período.",
    fields: {
      dryRun: {
        label: "Simulación",
        description: "Lista lo que se concedería sin aplicarlo",
      },
    },
    response: {
      dryRun: "Simulación",
      subscriptions: "Suscripciones",
      months: "Meses pendientes",
      credits: "Créditos",
      rows: "Suscripciones",
      subscriptionId: "Suscripción",
      userEmail: "Usuario",
      plan: "Plan",
      periodStart: "Inicio del período",
      periodEnd: "Fin del período",
      currentMonth: "Mes actual",
      missedMonths: "Meses pendientes",
      status: "Estado",
    },
    widget: {
      hint: "Revisa primero la simulación. La asignación se ejecuta una vez por suscripción y período; repetirla no añade nada.",
      submit: "Ejecutar relleno",
      preview:
        "Simulación: {{subscriptions}} suscripciones, {{months}} meses pendientes, se concederían {{credits}} créditos.",
      done: "Concedido: {{subscriptions}} suscripciones, {{months}} meses, {{credits}} créditos.",
    },
  },
  errors: {
    validation: {
      title: "Entrada no válida",
      description: "Revisa la solicitud",
    },
    unauthorized: {
      title: "Sesión no iniciada",
      description: "Inicia sesión como administrador",
    },
    forbidden: {
      title: "Solo administradores",
      description: "Solo los administradores pueden otorgar créditos de planes",
    },
    notFound: {
      title: "No encontrado",
      description: "No se encontró el recurso",
    },
    conflict: {
      title: "Conflicto",
      description: "Los datos cambiaron mientras tanto, vuelve a ejecutarlo",
    },
    server: {
      title: "Error del servidor",
      description: "No se pudieron conceder los créditos anuales",
      detail: "Error al conceder créditos anuales: {{error}}",
    },
    network: {
      title: "Error de red",
      description: "La solicitud no llegó al servidor",
    },
    unknown: {
      title: "Error desconocido",
      description: "Ocurrió un error inesperado",
    },
    unsavedChanges: {
      title: "Cambios sin guardar",
      description: "Guarda o descarta primero tus cambios",
    },
  },
  success: {
    title: "Listo",
    description: "Créditos anuales procesados",
  },
};
