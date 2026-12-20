import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tag: "Newsletter",
  post: {
    title: "Envío masivo de newsletter",
    titleShort: "Envío masivo",
    description:
      "Envía una newsletter puntual solo a suscriptores confirmados. La simulación muestra el recuento por idioma. Enviar ahora manda esta newsletter de inmediato y no toca nada más.",
    container: {
      title: "Envío masivo de newsletter",
      description: "Solo suscriptores confirmados. Contar, encolar, enviar.",
    },
    fields: {
      dryRun: {
        label: "Simulación",
        description:
          "Cuenta la audiencia con consentimiento por idioma. No guarda ni envía nada.",
      },
      send: {
        label: "Enviar ahora",
        description:
          "Envía esta newsletter de inmediato a la audiencia con consentimiento. Las demás campañas pendientes no se tocan.",
      },
    },
    response: {
      audience: "Audiencia con consentimiento",
      byLocale: "Destinatarios por idioma",
      scheduled: "Recién encolados",
      alreadyPending: "Ya en cola",
      cancelled: "Cancelados (sin consentimiento)",
      alreadySent: "Omitidos (ya recibido)",
      duplicates: "Duplicados cancelados",
      errors: "Errores",
      sent: "Enviados",
      sendSkipped: "Omitidos al enviar (ya recibido)",
      sendFailed: "Error al enviar",
    },
    success: {
      title: "Envío masivo encolado",
      description:
        "Los destinatarios con consentimiento están en cola. Con «Enviar ahora» activo, se envían en esta misma ejecución.",
    },
  },
  errors: {
    unauthorized: {
      title: "Sesión no iniciada",
      description: "Inicia sesión para ejecutar el envío masivo de newsletter.",
    },
    forbidden: {
      title: "Sin permiso",
      description:
        "Solo los administradores pueden ejecutar el envío masivo de newsletter.",
    },
    server: {
      title: "Algo ha fallado",
      description:
        "No se pudo ejecutar el envío masivo de newsletter. Inténtalo de nuevo.",
    },
    unknown: {
      title: "Error desconocido",
      description: "Ha ocurrido un error inesperado.",
    },
    validation: {
      title: "Datos no válidos",
      description: "Revisa la solicitud e inténtalo de nuevo.",
    },
    notFound: {
      title: "No encontrado",
      description: "No se encontró el recurso solicitado.",
    },
    conflict: {
      title: "Conflicto",
      description: "Esta acción entra en conflicto con el estado actual.",
    },
    network: {
      title: "Error de red",
      description: "Ha ocurrido un error de red. Inténtalo de nuevo.",
    },
    unsavedChanges: {
      title: "Cambios sin guardar",
      description: "Tienes cambios sin guardar.",
    },
  },
};
