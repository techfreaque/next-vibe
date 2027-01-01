import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  category: "Pagos",
  subCategory: "Condiciones de pago",
  tags: {
    paymentTerms: "condiciones de pago",
  },
  defaults: {
    immediate: "Pago al contado",
    days14: "14 días fecha factura",
    days30: "30 días fecha factura",
    days30Discount2: "30 días fecha factura, 2% de descuento a 10 días",
    half30: "50% al contado, 50% a 30 días",
  },
  describe: {
    now: "{{percent}}% al contado",
    days: "{{percent}}% a {{days}} días",
    endOfMonth: "{{percent}}% a {{days}} días fin de mes",
    discount:
      "{{discount}}% de descuento si pagas en un plazo de {{days}} días",
  },
  schedule: {
    heading: "Condiciones de pago: {{name}}",
    instalment: "{{amount}} vence el {{date}}",
    discount:
      "Paga {{amount}} como muy tarde el {{date}} ({{percent}}% de descuento por pronto pago)",
  },
  fields: {
    companyId: {
      label: "Empresa",
      description: "La empresa a la que pertenecen estas condiciones de pago.",
      placeholder: "Elige una empresa",
    },
    termId: {
      label: "Condiciones de pago",
      description: "Las condiciones de pago que quieres cambiar.",
    },
    name: {
      label: "Nombre",
      description:
        "Aparece en las facturas y en las listas de selección, por ejemplo 30 días fecha factura.",
      placeholder: "30 días fecha factura",
    },
    note: {
      label: "Texto en documentos",
      description:
        "Se imprime en las facturas. Deja el campo vacío para imprimir los vencimientos.",
      placeholder: "Pago a 30 días fecha factura, sin descuentos.",
    },
    lines: {
      label: "Vencimientos",
      description:
        "Indica qué porcentaje del total vence en cada plazo. Los porcentajes deben sumar el 100%.",
    },
    percent: { label: "Porcentaje del total (%)" },
    days: { label: "Días" },
    endOfMonth: { label: "Fin de mes" },
    discountPercent: { label: "Descuento (%)" },
    discountDays: { label: "Días para el descuento" },
  },
  response: {
    id: "ID",
    name: "Nombre",
    summary: "Vencimientos",
    note: "Texto en documentos",
    isActive: "Activa",
    isDefault: "Predeterminada",
    canWrite: "Puedes editar",
    lineCount: "Vencimientos",
  },
  list: {
    title: "Condiciones de pago",
    titleShort: "Condiciones de pago",
    description:
      "Configura los vencimientos y los descuentos por pronto pago de tus facturas.",
    success: {
      title: "Condiciones de pago cargadas",
      description: "Se muestran las condiciones de pago de la empresa.",
    },
    widget: {
      add: "Nuevas condiciones de pago",
      edit: "Editar",
      archive: "Archivar",
      empty: "Todavía no hay condiciones de pago.",
      standardBadge: "Predeterminada",
    },
  },
  create: {
    title: "Nuevas condiciones de pago",
    titleShort: "Nuevas condiciones",
    description:
      "Indica los vencimientos y, si quieres, un descuento por pronto pago.",
    success: {
      title: "Condiciones de pago creadas",
      description: "Ya puedes elegirlas en un contacto o una factura.",
    },
  },
  update: {
    title: "Editar condiciones de pago",
    titleShort: "Editar condiciones",
    description:
      "Los cambios se aplican a las facturas nuevas. Las facturas emitidas mantienen sus vencimientos.",
    success: {
      title: "Condiciones de pago guardadas",
      description: "Las facturas nuevas usarán las condiciones modificadas.",
    },
  },
  archive: {
    title: "Archivar condiciones de pago",
    titleShort: "Archivar",
    description: "Oculta estas condiciones en las listas de selección.",
    success: {
      title: "Condiciones de pago archivadas",
      description: "Ya no aparecen en las listas de selección.",
    },
    widget: {
      consequence:
        "Los contactos que usan estas condiciones las conservan hasta que elijas otras. Las facturas emitidas no cambian.",
    },
  },
  lineEditor: {
    add: "Añadir vencimiento",
    remove: "Quitar",
    total: "Total: {{percent}}%",
  },
  widget: {
    back: "Volver",
    cancel: "Cancelar",
    create: "Crear",
    save: "Guardar",
  },
  errors: {
    sumNot100:
      "Los porcentajes de todos los vencimientos deben sumar exactamente el 100%.",
    discountDays:
      "El plazo para aplicar el descuento no puede superar el plazo de pago.",
    termNotFound: "Estas condiciones de pago no existen en esta empresa.",
    noCompany: "Todavía no perteneces a ninguna empresa.",
    validation: {
      title: "Revisa los datos",
      description: "Faltan algunos valores o están fuera de rango.",
    },
    network: {
      title: "Error de red",
      description: "No se pudo conectar con el servidor. Inténtalo de nuevo.",
    },
    unauthorized: {
      title: "Inicio de sesión necesario",
      description: "Inicia sesión para gestionar las condiciones de pago.",
    },
    forbidden: {
      title: "Sin acceso",
      description:
        "Tu rol en esta empresa no te permite cambiar las condiciones de pago.",
    },
    notFound: {
      title: "No encontrado",
      description: "Estas condiciones de pago no existen en esta empresa.",
    },
    server: {
      title: "Error del servidor",
      description: "No se pudieron procesar las condiciones de pago.",
    },
    unknown: {
      title: "Error inesperado",
      description: "Algo salió mal. Inténtalo de nuevo.",
    },
    unsavedChanges: {
      title: "Cambios sin guardar",
      description: "Guarda o descarta primero los cambios.",
    },
    conflict: {
      title: "Conflicto",
      description:
        "Alguien ha cambiado estas condiciones de pago. Recarga la página y vuelve a intentarlo.",
    },
  },
  missedDiscount: {
    late: "El descuento por pronto pago terminó el {{date}} y el pago llegó después. El resto sigue pendiente.",
    short:
      "Se pagó demasiado poco para el descuento por pronto pago. El resto sigue pendiente.",
  },
};
