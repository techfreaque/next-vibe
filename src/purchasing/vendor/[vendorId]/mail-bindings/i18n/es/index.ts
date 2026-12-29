import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tags: {
    purchasing: "compras",
    mailBindings: "facturas por correo",
  },
  list: {
    title: "Remitentes de facturas",
    titleShort: "Remitentes",
    description:
      "Qué remitentes envían las facturas de este proveedor y a qué cuenta se contabilizan.",
    success: {
      title: "Remitentes cargados",
      description: "La lista está al día.",
    },
  },
  add: {
    title: "Añadir remitente",
    titleShort: "Nuevo remitente",
    description:
      "Indica qué facturas recibidas por correo son de este proveedor y dónde se contabilizan.",
    success: {
      title: "Remitente guardado",
      description:
        "La próxima lectura del buzón recogerá las facturas de este remitente.",
    },
  },
  edit: {
    title: "Editar remitente",
    titleShort: "Editar remitente",
    description:
      "Cambia el remitente, la cuenta contable o cómo se crean los borradores.",
    success: {
      title: "Remitente actualizado",
      description: "La próxima lectura del buzón usa los nuevos ajustes.",
    },
  },
  remove: {
    title: "Quitar remitente",
    titleShort: "Quitar",
    description:
      "Dejar de leer las facturas de este remitente para este proveedor.",
    consequence:
      "Los borradores ya creados se mantienen. Los nuevos correos de este remitente dejan de leerse para este proveedor.",
    success: {
      title: "Remitente quitado",
      description:
        "Los nuevos correos de este remitente se ignoran para este proveedor.",
    },
  },
  fields: {
    vendorId: {
      label: "Proveedor",
      description: "El proveedor cuyas facturas llegan por correo.",
    },
    bindingId: {
      label: "Remitente",
      description: "El remitente que vas a cambiar.",
    },
    sender: {
      label: "Dirección del remitente",
      description:
        "La dirección desde la que llegan las facturas. Si las reenvías, tu propia dirección de reenvío.",
      placeholder: "facturas@proveedor.example",
    },
    recipient: {
      label: "Llega a",
      description:
        "Solo cuentan los correos enviados a esta dirección. Vacío significa cualquier dirección del buzón.",
      placeholder: "facturas@tuempresa.example",
    },
    debitAccountId: {
      label: "Contabilizar en",
      description:
        "La cuenta de gasto de estas facturas o, para recargas, la cuenta de saldo prepagado.",
      placeholder: "Elige una cuenta",
    },
    nativeCurrency: {
      label: "Moneda de la factura",
      description:
        "Moneda del proveedor si el documento no la indica. Vacío significa leerla del documento.",
      placeholder: "Del documento",
    },
    costDocument: {
      label: "Tipo de documento",
      description:
        "Los recibos de recarga suman a un saldo prepagado. Los gastos de proveedor se contabilizan como gasto. Lo necesita el cálculo de costes de proveedores.",
      placeholder: "Sin definir",
    },
    autoDraft: {
      label: "Crear borradores automáticamente",
      description:
        "Las ejecuciones programadas guardan las facturas completas como borrador. Necesita la dirección de llegada, el remitente original y el inicio del asunto.",
    },
    providerSender: {
      label: "Remitente original",
      description:
        "En correos reenviados: la dirección propia del proveedor dentro del mensaje reenviado.",
      placeholder: "recibos@proveedor.example",
    },
    providerSubjectPrefix: {
      label: "El asunto empieza por",
      description:
        "Solo se crean borradores automáticos de correos cuyo asunto original empieza así.",
      placeholder: "Tu recibo de",
    },
    allowAiReview: {
      label: "Permitir revisión asistida",
      description:
        "Los documentos incompletos pueden pasar a revisión asistida en lugar de esperarte.",
    },
    isActive: {
      label: "Activo",
      description: "Los remitentes inactivos se guardan pero no se leen.",
    },
    bindings: {
      label: "Remitentes",
    },
    binding: {
      label: "Remitente",
    },
    vendorName: {
      label: "Proveedor",
    },
    companyId: {
      label: "Empresa",
    },
    canWrite: {
      label: "Puede editar",
    },
    accounts: {
      label: "Cuentas para contabilizar",
    },
  },
  enums: {
    costDocument: {
      prepaidFunding: "Recarga prepagada",
      supplierExpense: "Gasto de proveedor",
    },
  },
  widget: {
    matchingSection: "Identificación de correos",
    bookingSection: "Contabilización",
    chooseAccount: "Elegir cuenta",
    panelTitle: "Facturas por correo",
    panelHint:
      "Los correos de estos remitentes se leen del buzón de facturas y se guardan como borrador para este proveedor.",
    empty:
      "Aún no hay remitente. Añade la dirección desde la que este proveedor envía sus facturas.",
    add: "Añadir remitente",
    edit: "Editar",
    remove: "Quitar",
    active: "Activo",
    inactive: "Inactivo",
    anyRecipient: "Cualquier dirección",
    automatic: "Borrador automático",
    reviewFirst: "Revisar antes",
    back: "Volver",
    cancel: "Cancelar",
    save: "Guardar remitente",
    saveChanges: "Guardar cambios",
    loading: "Cargando remitentes",
    loadFailed: "No se pudieron cargar los remitentes",
    retry: "Reintentar",
    account: "Cuenta",
    arrivesAt: "Llega a",
    mode: "Borradores",
  },
  errors: {
    validation: {
      title: "Revisa el remitente",
      description: "Falta algún campo o no es válido.",
    },
    network: {
      title: "Problema de conexión",
      description: "No se pudo contactar con el servidor. Inténtalo de nuevo.",
    },
    unauthorized: {
      title: "Inicia sesión",
      description: "Inicia sesión para gestionar remitentes.",
    },
    forbidden: {
      title: "Sin acceso",
      description: "Necesitas gestionar los documentos de esta empresa.",
    },
    notFound: {
      title: "Remitente no encontrado",
      description: "Este remitente no existe o pertenece a otra empresa.",
    },
    server: {
      title: "Error del servidor",
      description: "No se pudo guardar el remitente. Inténtalo de nuevo.",
    },
    unknown: {
      title: "Error inesperado",
      description: "Algo salió mal. Inténtalo de nuevo.",
    },
    unsavedChanges: {
      title: "Cambios sin guardar",
      description: "Guarda o descarta tus cambios primero.",
    },
    conflict: {
      title: "Ya configurado",
      description:
        "Este proveedor ya tiene este remitente con los mismos ajustes.",
    },
    autoDraftIncomplete:
      "Los borradores automáticos necesitan la dirección de llegada, el remitente original y el inicio del asunto.",
    accountUnusable:
      "Elige una cuenta de gasto activa o, para recargas, una cuenta de saldo prepagado.",
    vendorNotFound: "Este proveedor no existe o pertenece a otra empresa.",
  },
};
