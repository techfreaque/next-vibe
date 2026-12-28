import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  enums: {
    scheme: {
      core: "CORE (consumidores y empresas)",
      b2b: "B2B (solo empresas)",
    },
    mandateStatus: {
      active: "Activo",
      revoked: "Revocado",
      expired: "Caducado",
    },
    sequence: {
      first: "Primer adeudo",
      recurring: "Recurrente",
    },
    itemStatus: {
      submitted: "Enviado al banco",
      returned: "Devuelto",
    },
    mandateAction: {
      save: "Guardar mandato",
      revoke: "Revocar mandato",
    },
    skip: {
      noMandate: "Sin mandato activo",
      mandateExpired: "Mandato caducado: 36 meses sin usarse",
      notEur: "No está en euros",
      preNotification:
        "Factura demasiado reciente: hay que avisar al cliente con antelación",
      alreadySubmitted: "Ya está en una remesa",
      nothingOpen: "Nada pendiente",
    },
  },
  tags: {
    directDebit: "domiciliación",
    sepa: "SEPA",
  },
  overview: {
    title: "Adeudos directos",
    titleShort: "Adeudos",
    description:
      "Cobra facturas pendientes a clientes que han firmado un mandato SEPA. Genera aquí la remesa y súbela a tu banco. El cobro se contabiliza al conciliar la línea del extracto.",
    success: "Adeudos directos cargados",
    show: "Ver",
    createCollection: "Generar remesa",
    addMandate: "Añadir mandato",
    settings: "Identificador de acreedor",
    notAvailableTitle: "Adeudos directos no disponibles",
    setupTitle: "Falta configuración",
    setupMessage:
      "Indica tu identificador de acreedor SEPA y tu cuenta bancaria (IBAN en la configuración de pagos) antes de generar una remesa.",
    rules:
      "Aviso al cliente {{notice}} días antes, envío al banco {{lead}} día hábil antes, los mandatos caducan tras {{months}} meses sin uso.",
    change: "Cambiar",
    revoke: "Revocar",
    markReturned: "Marcar como devuelto",
    nextTitle: "{{count}} facturas para cobrar el {{date}}, {{total}}",
    noMandates: "Todavía no hay mandatos",
    openFile: "Abrir archivo",
    enterCreditorId: "Introducir identificador de acreedor",
    enterIban: "Añadir su cuenta bancaria",
  },
  mandate: {
    title: "Mandato SEPA",
    titleShort: "Mandato",
    description:
      "La autorización firmada del cliente para cobrar en su cuenta. Guarda el formulario firmado: el banco puede pedirlo.",
    success: "Mandato guardado",
    submit: "Guardar mandato",
    revokeTitle: "Revocar mandato",
    revokeDescription:
      "No se harán más cobros con este mandato. Las facturas pendientes siguen pendientes.",
    revokeSubmit: "Revocar",
    errors: {
      notFound: "Este mandato no existe.",
      pickMandate: "Elige el mandato que quieres revocar.",
      notActive: "Este mandato ya no está activo.",
      pickCustomer: "Elige el cliente que firmó el mandato.",
      customerNotFound: "Este cliente no existe en la empresa.",
      badIban:
        "Falta el IBAN o es incorrecto. Indícalo aquí o en el contacto del cliente.",
      badBic: "El BIC no es válido. Déjalo vacío si no lo conoces.",
      signedInFuture: "La fecha de firma no puede ser futura.",
      referenceTaken:
        "La referencia de mandato {{reference}} ya está en uso. Cada mandato necesita la suya.",
      alreadyActive:
        "Este cliente ya tiene un mandato activo en este esquema. Cámbialo o revócalo.",
    },
    more: "Referencia, titular y nota",
  },
  settings: {
    title: "Identificador de acreedor SEPA",
    titleShort: "ID de acreedor",
    description:
      "Tu identificador de acreedor, asignado por tu banco o la autoridad nacional. Va en cada remesa.",
    success: "Guardado",
    submit: "Guardar",
    ibanFrom: "Los cobros llegan a {{iban}}, según la configuración de pagos.",
    noIban:
      "La empresa aún no tiene IBAN. Añádelo en la configuración de pagos y después genera remesas.",
    errors: {
      badCreditorId:
        "Este identificador de acreedor no es válido. Empieza por el código de país y dos dígitos de control, por ejemplo DE98ZZZ09999999999.",
    },
  },
  collection: {
    title: "Remesa de adeudos",
    titleShort: "Remesa",
    description:
      "Incluye todas las facturas pendientes de clientes con mandato activo que vencen hasta la fecha de cobro. Revisa primero la vista previa y después desactívala para generar el fichero.",
    success: "Hecho",
    submit: "Calcular",
    download: "Descargar {{fileName}}",
    copy: "Copiar XML",
    copied: "Copiado",
    copyFailed: "No se pudo copiar",
    created: "Remesa {{number}} generada",
    previewTitle: "Vista previa: aún no se ha generado el fichero",
    summary: "{{count}} facturas, {{total}}",
    errors: {
      tooEarly:
        "El banco necesita el fichero antes. La primera fecha de cobro posible es {{date}}.",
      noCreditorId: "Indica primero tu identificador de acreedor SEPA.",
      noCompanyIban:
        "Falta el IBAN o el BIC de la empresa en la configuración de pagos, o es incorrecto.",
      nothingToCollect: "No hay nada que cobrar el {{date}}.",
      notFound: "Este archivo de cobro no existe en la empresa.",
    },
    create: "Crear archivo de cobro",
    uploadHint:
      "{{count}} facturas, {{total}}. Descargue el archivo y súbalo a su banca en línea.",
    nothing: "Ninguna factura se puede cobrar ese día",
    nothingHint:
      "El cliente necesita un mandato activo y la factura debe haber vencido en la fecha de cobro.",
    leftOut: "Fuera del archivo: {{count}}",
    intro:
      "Elija el día y las facturas. El archivo va a su banco, que cobra el importe de las cuentas de sus clientes.",
  },
  returned: {
    title: "Adeudo devuelto",
    titleShort: "Devolución",
    description:
      "El banco ha devuelto un adeudo. Indica el código de motivo del extracto: la factura vuelve a quedar pendiente y, si la cuenta está cerrada o falta el mandato, el mandato se da de baja.",
    success: "Devolución registrada",
    submit: "Registrar devolución",
    done: "Devolución de {{invoice}} registrada",
    mandateRevoked:
      "El mandato se ha revocado: pide al cliente nuevos datos bancarios.",
    invoiceOpenAgain: "La factura puede entrar en la próxima remesa.",
    revokeReason: "Devuelto por el banco ({{code}})",
    errors: {
      notFound: "Esta línea de remesa no existe.",
      alreadyReturned: "Este adeudo ya está marcado como devuelto.",
    },
  },
  fields: {
    companyId: "Empresa",
    collectionDate: "Fecha de cobro",
    collectionDateHint:
      "Día en que se carga el importe (AAAA-MM-DD). Vacío significa el primer día posible.",
    datePlaceholder: "2026-12-31",
    profile: "Reglas",
    rules: "Reglas",
    creditorId: "Identificador de acreedor",
    creditorIdHint:
      "Código de país, dígitos de control, sufijo y número nacional.",
    creditorIdPlaceholder: "DE98ZZZ09999999999",
    creditorIban: "Se cobra en",
    mandates: "Mandatos",
    candidates: "Facturas para esta fecha",
    collections: "Remesas",
    items: "Facturas cobradas",
    action: "Acción",
    mandateId: "Mandato",
    mandateIdHint: "Vacío crea un mandato nuevo.",
    partnerId: "Cliente",
    partnerIdHint: "El contacto que firmó el mandato.",
    scheme: "Esquema",
    schemeHint:
      "CORE vale para todos. B2B solo para empresas, sin derecho a devolución.",
    reference: "Referencia del mandato",
    referenceHint:
      "Figura en el formulario firmado. Si lo dejas vacío, se genera una.",
    signedOn: "Firmado el",
    signedOnHint:
      "Fecha del formulario firmado (AAAA-MM-DD). Vacío significa hoy.",
    iban: "IBAN",
    ibanHint: "Vacío toma el IBAN del contacto del cliente.",
    bic: "BIC",
    debtorName: "Titular de la cuenta",
    debtorNameHint: "Vacío toma el nombre del cliente.",
    revokeReason: "Motivo",
    note: "Nota",
    mandate: "Mandato",
    excludeInvoices: "Excluir",
    excludeInvoicesHint:
      "Números de factura que no se cobran, separados por comas.",
    preview: "Solo vista previa",
    previewHint: "Muestra las facturas sin generar el fichero.",
    collectionNumber: "Remesa",
    total: "Total",
    itemCount: "Facturas",
    included: "En el fichero",
    skipped: "Excluidas",
    fileName: "Fichero",
    sha256: "SHA-256",
    content: "XML",
    itemId: "Línea de remesa",
    itemIdHint: "La factura cobrada que el banco ha devuelto.",
    reasonCode: "Código de motivo",
    reasonCodeHint:
      "Cuatro caracteres del extracto, por ejemplo AM04 (sin fondos) o MD01 (sin mandato).",
    reasonCodePlaceholder: "AM04",
    status: "Estado",
    invoiceNumber: "Factura",
    invoiceDate: "Fecha de factura",
    dueDate: "Vencimiento",
    amount: "Importe",
    mandateRevoked: "Mandato revocado",
    lastCollection: "Último cobro",
    sequence: "Tipo de adeudo",
    existingCollectionId: "Cobro anterior",
    existingCollectionIdHint:
      "Devuelve el archivo guardado de este cobro en lugar de crear uno nuevo.",
  },
  errors: {
    validation: {
      title: "Revisa los datos",
      description: "Faltan campos o hay alguno no válido.",
    },
    network: {
      title: "Error de red",
      description: "No se pudo conectar con el servidor. Inténtalo de nuevo.",
    },
    unauthorized: {
      title: "Inicia sesión",
      description: "Inicia sesión para continuar.",
    },
    forbidden: {
      title: "Sin acceso",
      description:
        "Para los adeudos directos necesitas permisos de contable, administrador o propietario en esta empresa.",
    },
    notFound: {
      title: "No encontrado",
      description: "Esta empresa no existe.",
    },
    server: {
      title: "Algo ha fallado",
      description: "No se ha guardado nada. Inténtalo de nuevo.",
    },
    unknown: {
      title: "Error inesperado",
      description: "Ha pasado algo inesperado. Inténtalo de nuevo.",
    },
    unsavedChanges: {
      title: "Cambios sin guardar",
      description: "Tienes cambios que aún no se han guardado.",
    },
    conflict: {
      title: "Ahora no es posible",
      description: "El registro ha cambiado. Recarga e inténtalo de nuevo.",
    },
    notAvailable:
      "Los adeudos directos SEPA no están disponibles para empresas de {{country}}. Hace falta una empresa en un país SEPA y facturas en euros.",
  },
};
