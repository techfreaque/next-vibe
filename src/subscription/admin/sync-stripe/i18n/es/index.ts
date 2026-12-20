import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  post: {
    title: "Sincronizar suscripciones desde Stripe",
    titleShort: "Sincronizar Stripe",
    description:
      "Trae estado, período de facturación y campos de cancelación desde Stripe a nuestras filas de suscripción. Caduca filas heredadas sin ID de Stripe y con período vencido. Nunca concede ni revoca créditos. Simulación activada por defecto.",
    fields: {
      subscriptionId: {
        label: "Suscripción",
        description:
          "Nuestro ID de suscripción (UUID) o el ID de suscripción de Stripe (sub_...). Déjalo vacío si activas 'Todas'.",
        placeholder: "sub_... o UUID de suscripción",
      },
      all: {
        label: "Todas",
        description:
          "Revisa cada suscripción que no esté ya cancelada o caducada.",
      },
      dryRun: {
        label: "Simulación",
        description: "Previsualiza los cambios sin escribir nada.",
      },
    },
    response: {
      dryRun: "Simulación",
      scanned: "Revisadas",
      changed: "Cambiadas",
      failed: "Fallidas",
      items: "Suscripciones",
      item: {
        subscriptionId: "Suscripción",
        userEmail: "Usuario",
        providerSubscriptionId: "ID de Stripe",
        action: "Acción",
        statusBefore: "Estado anterior",
        statusAfter: "Estado posterior",
        periodEndBefore: "Fin del período antes",
        periodEndAfter: "Fin del período después",
        note: "Nota",
      },
    },
    errors: {
      unauthorized: {
        title: "Se requiere autenticación",
        description: "Inicio de sesión requerido",
      },
      validation: {
        title: "Falta el destino",
        description: "Indica un ID de suscripción, un ID de Stripe o all=true.",
      },
      forbidden: {
        title: "Acceso denegado",
        description: "Se requiere acceso de administrador",
      },
      server: {
        title: "Error de sincronización",
        description:
          "No se pudieron sincronizar las suscripciones desde Stripe",
        detail: "Falló la sincronización de la suscripción: {{error}}",
      },
      unknown: {
        title: "Error desconocido",
        description: "Error inesperado durante la sincronización",
      },
      conflict: {
        title: "Conflicto",
        description: "La suscripción cambió durante la sincronización",
      },
      network: {
        title: "Error de red",
        description: "No se pudo conectar con Stripe",
      },
      notFound: {
        title: "No encontrado",
        description: "Ninguna suscripción coincide con ese ID",
        detail: "Ninguna suscripción coincide con {{id}}",
      },
      unsavedChanges: {
        title: "Cambios sin guardar",
        description: "Ejecuta o descarta primero la sincronización pendiente",
      },
      notConfigured: "Stripe no está configurado en esta instancia.",
    },
    success: {
      title: "Sincronización completada",
      description: "Suscripciones comprobadas frente a Stripe",
    },
    notes: {
      keptCanceled:
        "Stripe indica {{stripeStatus}}; se mantuvo cancelada (nunca se revierte una cancelación).",
      missingInStripe:
        "No existe en Stripe; marcada como cancelada y ID de Stripe limpiado.",
      expiredLegacy:
        "Sin ID de Stripe y período terminado el {{date}}; marcada como cancelada.",
      noStripeIdActivePeriod:
        "Sin ID de Stripe, período aún activo; se deja sin cambios.",
      notStripe: "El proveedor no es Stripe; omitida.",
      stripeError: "Error de Stripe: {{error}}",
    },
    widget: {
      submit: "Ejecutar sincronización",
      submitting: "Sincronizando...",
      preview: "Vista previa: sin cambios escritos",
      applied: "Aplicada",
      empty: "Nada que sincronizar.",
      none: "ninguno",
    },
  },
  enums: {
    action: {
      updated: "Actualizada",
      unchanged: "Sincronizada",
      expired: "Caducada",
      missingInStripe: "No existe en Stripe",
      skipped: "Omitida",
      error: "Error",
    },
  },
};
