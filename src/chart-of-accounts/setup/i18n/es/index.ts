import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  enums: {
    chart: {
      DE: "SKR03 (2024)",
      DE_SKR03: "SKR03",
      DE_SKR04: "SKR04",
    },
    country: {
      AT: "Austria (ÖKR)",
      DE: "Alemania",
      XX: "Plantilla NIIF genérica",
      SK: "Eslovaquia (Rámcová účtová osnova)",
    },
  },
  post: {
    title: "Configura el plan contable",
    titleShort: "Configura el plan contable",
    description:
      "Completa las cuentas de tu empresa a partir de una plantilla estándar.",
    companyId: {
      label: "Empresa",
      description: "Elige la empresa que quieras configurar.",
      placeholder: "Elige una empresa",
    },
    country: {
      label: "Plantilla contable",
      description: "Elige la estructura de cuentas que quieras añadir.",
      placeholder: "Elige una plantilla",
    },
    chart: {
      label: "Plan de cuentas",
      once: "Lo eliges una sola vez. Después de la configuración no se puede cambiar.",
      skr03:
        "Ya está seleccionado. Déjalo así, salvo que tu asesor fiscal diga otra cosa.",
      skr04:
        "Elígelo si tu asesor fiscal trabaja con SKR04. Sigue el orden del balance.",
      kept: "Esta empresa ya tiene {{chart}}. Sus cuentas se quedan como están.",
      wrongCountry: "Elige un plan de cuentas que corresponda al país.",
    },
    response: {
      created: "Cuentas creadas",
      skipped: "Cuentas conservadas",
    },
    errors: {
      unauthorized: {
        title: "Se requiere autenticación",
        description:
          "Debes estar conectado para configurar un gráfico de cuentas",
      },
      validation: {
        title: "Error de validación",
        description: "Comprueba la empresa y la plantilla contable.",
      },
      forbidden: {
        title: "Acceso denegado",
        description:
          "Sólo los propietarios y administradores de la empresa pueden establecer cuentas",
      },
      server: {
        title: "Error del servidor",
        description: "Intenta aplicar de nuevo la plantilla.",
      },
      unknown: {
        title: "Error desconocido",
        description: "Ocurrió un error inesperado",
      },
      conflict: {
        title: "Revisa la configuración",
        description:
          "Actualiza las cuentas de la empresa antes de aplicar la plantilla.",
      },
      network: {
        title: "Error de red",
        description: "No se pudo conectar con el servidor",
      },
      notFound: {
        title: "Plantilla no encontrada",
        description:
          "No se ha encontrado ninguna plantilla de cuentas para este país",
      },
      unsavedChanges: {
        title: "Cambios sin guardar",
        description: "Tienes cambios sin guardar",
      },
    },
    success: {
      title: "Plan contable listo",
      description:
        "Se ha aplicado la plantilla. Revisa las cuentas añadidas y las que se conservan.",
    },
    widget: {
      review: "Revisa la configuración",
      previewLoading: "Buscando cuentas existentes…",
      previewFailed: "El número de cuentas existentes no está disponible.",
      existing: "Cuentas existentes: {{count}}.",
      empty: "Esta empresa todavía no tiene cuentas contables.",
      consequences:
        "La configuración añade los códigos de la plantilla que falten en la empresa y conserva los datos existentes.",
      submit: "Añadir cuentas de la plantilla",
      back: "Volver",
      viewAccounts: "Abrir el plan contable",
      viewPeriods: "Ver periodos contables",
    },
  },
  title: "Configurar plan contable",
  description: "Añade cuentas a tu empresa a partir de una plantilla.",
  category: "Plan contable",
  tag: "Configuración inicial",
};
