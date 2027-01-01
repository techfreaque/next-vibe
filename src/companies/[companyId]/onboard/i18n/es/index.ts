import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  enums: {
    chart: {
      DE_SKR03: "SKR03",
      DE_SKR04: "SKR04",
    },
    country: {
      AT: "Austria (AT)",
      DE: "Alemania (DE)",
      XX: "Plan genérico (tipos impositivos por configurar)",
      SK: "Eslovaquia (SK)",
    },
  },
  tags: {
    companies: "empresas",
    onboard: "puesta en marcha",
    setup: "Configuración",
  },
  post: {
    title: "Configurar la contabilidad",
    titleShort: "Configurar la contabilidad",
    description:
      "Configura el plan contable y prepara las cuentas de caja y banco para registrar los primeros movimientos.",
    companyId: { label: "Empresa", description: "Empresa" },
    chart: "Plan de cuentas",
    country: {
      genericPreview:
        "Añade un plan genérico. Configura los tipos impositivos antes de emitir facturas.",
      regionalPreview:
        "Usa el plan contable y los tipos de IVA del país seleccionado.",
      label: "Plantilla del plan contable",
      description:
        "Si la empresa está registrada en Austria o Alemania, elige la plantilla de ese país. Para otros países, elige el plan genérico.",
      placeholder: "Elige una plantilla",
    },
    period: {
      title: "Primer periodo contable",
      open: "Abrir este periodo durante la configuración",
      description:
        "Te proponemos el mes en curso. Cambia las fechas si quieres abrir un ejercicio completo u otro periodo.",
      name: "Nombre del periodo",
      start: "Fecha de inicio",
      end: "Fecha de fin",
      proposal: "Periodo propuesto {{name}}, del {{start}} al {{end}}",
      kept: "Se conserva el calendario contable existente.",
      invalid:
        "Indica un nombre y una fecha de fin igual o posterior a la de inicio.",
      opened: "El periodo {{name}} está abierto para contabilizar.",
      view: "Ver periodos contables",
      viewHint: "Revisa el calendario contable.",
      createHint:
        "Elige las fechas antes de registrar el primer asiento contable.",
    },
    errors: {
      validation: {
        title: "Error de validación",
        description: "Revisa los campos del formulario.",
      },
      unauthorized: {
        title: "Inicia sesión",
        description: "Inicia sesión para configurar una empresa",
      },
      forbidden: {
        title: "Acceso denegado",
        description:
          "Necesitas permisos de personal para configurar la empresa.",
      },
      conflict: {
        title: "El plan contable existente usa una plantilla de otro país",
        description:
          "Revisa el plan contable existente antes de cambiar la plantilla.",
      },
      profileMismatch:
        "Elige la plantilla que corresponda al país del perfil de la empresa.",
      server: {
        title: "Error del servidor",
        description: "No se pudo terminar la configuración inicial",
      },
      unknown: {
        title: "Error desconocido",
        description: "Ocurrió un error inesperado",
      },
      network: { title: "Error de red", description: "Comprueba tu conexión" },
      notFound: {
        title: "Empresa no encontrada",
        description: "Esta empresa no existe.",
      },
      unsavedChanges: {
        title: "Cambios sin guardar",
        description: "Tienes cambios sin guardar",
      },
    },
    success: {
      title: "Configuración contable completada",
      description:
        "El plan contable está listo. Puedes abrir un periodo y empezar a crear documentos.",
    },
    widget: {
      books: "Configuración contable",
      setupCounts:
        "Cuentas listas: {{accounts}} · Tipos impositivos añadidos: {{rates}}",
      invoiceHint:
        "Prepara un borrador para esta empresa y revísalo antes de emitirlo.",
      submit: "Configurar la contabilidad",
      company: "Empresa: {{name}}",
      back: "Volver",
      cashAndBankReady:
        "Las cuentas de caja y banco están listas para contabilizar movimientos.",
      nextHint: "Abre un periodo contable antes de registrar asientos.",
      period: "Crear un periodo",
      invoice: "Crear borrador de factura",
    },
    response: {
      accountsCreated: "Cuentas añadidas",
      accountsSkipped: "Cuentas existentes",
      taxRatesCreated: "Tipos impositivos añadidos",
      cashAccountId: "ID de la cuenta de caja",
      bankAccountId: "ID de la cuenta bancaria",
      success: "Operación completada",
    },
  },
};
