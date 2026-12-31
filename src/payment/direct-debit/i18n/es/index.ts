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
      submitted: "Pendiente de cobro",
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
    title: "Domiciliaciones SEPA",
    titleShort: "Domiciliaciones",
    description:
      "Cobra por domiciliación las facturas pendientes de clientes que hayan firmado un mandato SEPA. Genera la remesa y súbela a tu banco. El cobro se contabiliza al conciliarlo con el extracto bancario.",
    success: "Domiciliaciones cargadas",
    addMandate: "Añadir mandato",
    notAvailableTitle: "Domiciliaciones no disponibles",
    setupTitle: "Completa la configuración",
    setupMessage:
      "El banco solo acepta una remesa con tu identificador de acreedor y tu cuenta bancaria.",
    rules:
      "Avisa al cliente {{notice}} días antes. Días hábiles de antelación que pide el banco: {{lead}}. Un mandato caduca tras {{months}} meses sin uso.",
    markReturned: "Marcar como devuelto",
    enterCreditorId: "Añadir identificador de acreedor",
    enterIban: "Añadir tu cuenta bancaria",
    empty: "Todavía no hay remesas",
    emptyHint:
      "Registra el mandato firmado por el cliente. Podrás cobrar todas sus facturas vencidas en una sola remesa.",
    readyFor: "Listo para cobrar el {{date}}",
    nothingReady: "Nada por ahora",
    setupOthers:
      "Falta el identificador de acreedor o la cuenta bancaria. Puede añadirlos un propietario o administrador de la empresa.",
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
      "Se dejará de cobrar con este mandato. Las facturas pendientes seguirán por cobrar.",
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
    loaded: "Mandato cargado",
    recordDescription:
      "Consulta los datos bancarios, la vigencia del mandato y los adeudos realizados con él.",
    change: "Cambiar",
    changeTitle: "Cambiar mandato",
    signAgain: "Añadir nuevo mandato",
    lapsedTitle: "Este mandato ha caducado",
    lapsedHint:
      "Llevas demasiado tiempo sin cobrar con él. Pide al cliente que firme uno nuevo.",
    revokedOn: "Revocado el {{date}}",
    nothingCollected: "Todavía no se ha cobrado nada",
    nothingCollectedHint:
      "Las facturas vencidas del cliente entran en la próxima remesa.",
  },
  settings: {
    title: "Identificador de acreedor SEPA",
    titleShort: "Identificador de acreedor",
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
    title: "Remesa",
    titleShort: "Remesa",
    description:
      "La remesa incluye las facturas pendientes que vencen como muy tarde en la fecha de cobro, siempre que el cliente tenga un mandato activo. Revisa la vista previa y desactívala para generar el archivo.",
    success: "Hecho",
    submit: "Calcular",
    download: "Descargar archivo",
    copy: "Copiar XML",
    copied: "Copiado",
    copyFailed: "No se pudo copiar",
    created: "Remesa {{number}} creada",
    previewTitle: "Vista previa: aún no se ha creado el archivo",
    summary: "Facturas: {{count}} · {{total}}",
    errors: {
      tooEarly:
        "El banco necesita el archivo antes. La primera fecha de cobro posible es {{date}}.",
      noCreditorId: "Indica primero tu identificador de acreedor SEPA.",
      noCompanyIban:
        "Falta el IBAN o el BIC de la empresa en la configuración de pagos, o es incorrecto.",
      nothingToCollect: "No hay nada que cobrar el {{date}}.",
      notFound: "Esta remesa no existe.",
    },
    create: "Crear remesa",
    uploadHint:
      "Descarga el archivo y súbelo a tu banca electrónica para que el banco tramite los cobros.",
    nothing: "Ninguna factura se puede cobrar ese día",
    nothingHint:
      "El cliente debe tener un mandato activo y el vencimiento de la factura debe ser igual o anterior a la fecha de cobro.",
    leftOut: "Fuera de la remesa: {{count}}",
    intro:
      "Elige la fecha de cobro y las facturas. Envía la remesa a tu banco para que cargue los importes en las cuentas de tus clientes.",
    loaded: "Remesa cargada",
    recordDescription:
      "Consulta las facturas de la remesa, descarga el archivo para tu banco y registra las devoluciones.",
    uploadTitle: "Este archivo es para tu banco",
    moneyReceived: "Importe cobrado",
  },
  returned: {
    title: "Adeudo devuelto",
    titleShort: "Devolución",
    description:
      "El banco ha devuelto un adeudo. Elige el motivo que figura en el extracto.",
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
    question: "¿Qué dice el banco?",
    endsMandate:
      "Este motivo invalida el mandato. El cliente tiene que firmar uno nuevo.",
    pickTitle: "¿De qué factura se ha devuelto el adeudo?",
    pickHint:
      "Abre la remesa y pulsa «Marcar como devuelto» junto a la factura.",
    stillPaid:
      "La factura figura como pagada. Anula el pago en la propia factura para volver a cobrarla.",
    reasons: {
      am04: "Sin fondos en la cuenta",
      md06: "El cliente pidió la devolución",
      ms02: "El cliente rechazó el cargo",
      ac04: "Cuenta cancelada",
      md01: "Sin mandato válido",
      ac01: "IBAN incorrecto",
      ac06: "Cuenta bloqueada",
      ac13: "Cuenta de particular, no válida para B2B",
      md07: "Titular fallecido",
      ms03: "El banco no indica el motivo",
      sl01: "El banco del cliente bloquea tus adeudos",
    },
  },
  fields: {
    companyId: "Empresa",
    collectionDate: "Fecha de cobro",
    collectionDateHint:
      "Fecha en la que se carga el importe (AAAA-MM-DD). Deja el campo vacío para usar la primera fecha disponible.",
    datePlaceholder: "2026-12-31",
    rules: "Reglas",
    creditorId: "Identificador de acreedor",
    creditorIdHint:
      "Código de país, dígitos de control, sufijo y número nacional.",
    creditorIdPlaceholder: "DE98ZZZ09999999999",
    creditorIban: "Se cobra en",
    candidates: "Facturas para esta fecha",
    collections: "Remesas",
    items: "Facturas cobradas",
    action: "Acción",
    mandateId: "Mandato",
    mandateIdHint: "Deja el campo vacío para crear un mandato nuevo.",
    partnerId: "Cliente",
    partnerIdHint: "El contacto que firmó el mandato.",
    scheme: "Modalidad",
    schemeHint:
      "CORE admite particulares y empresas. B2B se reserva a empresas, sin derecho a devolución.",
    reference: "Referencia del mandato",
    referenceHint:
      "Figura en el formulario firmado. Si lo dejas vacío, se genera una.",
    signedOn: "Firmado el",
    signedOnHint:
      "Fecha del formulario firmado (AAAA-MM-DD). Deja el campo vacío para usar la fecha de hoy.",
    iban: "IBAN",
    ibanHint: "Deja el campo vacío para usar el IBAN de la ficha del cliente.",
    bic: "BIC",
    debtorName: "Titular de la cuenta",
    debtorNameHint: "Deja el campo vacío para usar el nombre del cliente.",
    revokeReason: "Motivo",
    note: "Nota",
    mandate: "Mandato",
    excludeInvoices: "Excluir",
    excludeInvoicesHint:
      "Números de factura que no se cobran, separados por comas.",
    preview: "Solo vista previa",
    previewHint: "Muestra las facturas sin crear el archivo.",
    collectionNumber: "Remesa",
    total: "Total",
    itemCount: "Facturas",
    included: "En el archivo",
    skipped: "Excluidas",
    fileName: "Archivo",
    sha256: "SHA-256",
    content: "XML",
    itemId: "Línea de remesa",
    itemIdHint: "La factura cobrada que el banco ha devuelto.",
    reasonCode: "Código de devolución",
    reasonCodeHint:
      "Si eliges otro motivo, introduce el código de cuatro caracteres que aparece en el extracto.",
    reasonCodePlaceholder: "AM04",
    status: "Estado",
    invoiceNumber: "Factura",
    dueDate: "Vencimiento",
    amount: "Importe",
    mandateRevoked: "Mandato revocado",
    lastCollection: "Último cobro",
    sequence: "Tipo de adeudo",
    createdAt: "Creada el",
    currency: "Moneda",
    returnedCount: "Devoluciones",
    revokedOn: "Revocado el",
    withReturns: "Con devoluciones",
    withReturnsHint: "Solo remesas con al menos un adeudo devuelto.",
    collectionIdHint: "La remesa que contiene la factura.",
    invoicePaid: "Factura pagada",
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
    noCountry:
      "Esta empresa aún no tiene país. Indícalo en los datos de la empresa: el adeudo directo funciona en todos los países SEPA.",
  },
  mandates: {
    title: "Mandatos",
    description:
      "Consulta qué clientes han autorizado los adeudos y cuáles de sus mandatos siguen vigentes.",
    success: "Mandatos cargados",
    empty: "Todavía no hay mandatos",
    emptyHint:
      "Pide al cliente que firme el formulario de mandato y anota aquí la fecha y el IBAN.",
  },
};
