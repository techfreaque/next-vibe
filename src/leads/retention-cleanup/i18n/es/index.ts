import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tags: {
    maintenance: "Mantenimiento",
  },
  post: {
    title: "Limpieza de prospectos inactivos",
    titleShort: "Limpiar prospectos",
    description:
      "Elimina los datos de visitantes (IP, agente de usuario, dispositivo) y sus sesiones cuando llevan 12 meses inactivos y nunca tuvieron cuenta. Suscriptores del boletín, créditos de pago, contactos de CRM y contenido publicado se conservan siempre.",
    container: {
      title: "Limpieza de prospectos inactivos",
      description: "Previsualiza la limpieza programada",
    },
    fields: {
      batchSize: {
        label: "Máx. eliminaciones",
        description:
          "Límite de prospectos eliminados por ejecución. El resto espera a la siguiente.",
      },
      dryRun: {
        label: "Simulación",
        description: "Cuenta los prospectos elegibles sin eliminar nada",
      },
    },
    response: {
      cutoff: "Fecha límite",
      leadsScanned: "Prospectos revisados",
      eligibleLeads: "Prospectos elegibles",
      leadsDeleted: "Prospectos eliminados",
      sessionsDeleted: "Sesiones eliminadas",
      relatedRowsDeleted: "Filas relacionadas eliminadas",
      skippedAccountLinked: "Conservado: vinculado a una cuenta",
      skippedNotGuest: "Conservado: no es un registro de visitante simple",
      skippedNewsletter: "Conservado: suscriptor del boletín",
      skippedPaidCredits: "Conservado: créditos de pago",
      skippedCrm: "Conservado: contacto de CRM",
      skippedPublished: "Conservado: contenido publicado",
      skippedRecentActivity: "Conservado: activo en los últimos 12 meses",
      skippedComponentTooLarge:
        "Conservado: grupo de prospectos demasiado grande",
      skippedChanged: "Conservado: cambió durante la ejecución",
      deferred: "Aplazado a la siguiente ejecución",
      failed: "Fallidos",
      scanComplete: "Revisión completa",
      executionTimeMs: "Tiempo de ejecución (ms)",
    },
    success: {
      title: "Limpieza terminada",
      description: "Revisión de prospectos terminada",
    },
  },
  errors: {
    scheduledOnly:
      "Solo la tarea programada de producción puede eliminar prospectos.",
    failed: "La limpieza de prospectos falló: {{error}}",
    server: {
      title: "Error de limpieza",
      description: "La limpieza de prospectos falló",
    },
  },
  task: {
    name: "Limpieza de prospectos inactivos",
    description:
      "Eliminación diaria de datos de visitantes inactivos durante 12 meses que nunca crearon una cuenta",
  },
};
