import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  title: "Factura electrónica",
  titleShort: "Factura electrónica",
  description:
    "Exporte una factura o una factura rectificativa emitida como archivo Peppol BIS Billing 3.0 (UBL, EN 16931).",
  invoiceId: {
    label: "Factura",
    description:
      "La factura o factura rectificativa emitida que quieres exportar",
  },
  buyerReference: {
    label: "Referencia del comprador",
    description:
      "Introduce la referencia que te dio el comprador. Si es una entidad pública alemana, usa su Leitweg-ID.",
  },
  response: {
    invoiceNumber: "Número de documento",
    isCreditNote: "Factura rectificativa",
    fileName: "Nombre del archivo",
    ready: "Lista para enviar",
    missingFields: "Datos que faltan",
    xml: "XML",
  },
  sandbox: {
    unavailable:
      "La prueba de Peppol está disponible para facturas de empresa.",
    recipientUnavailable: "No se encontró al destinatario de prueba.",
    rejected: "El entorno de pruebas rechazó el documento.",
    failed: "No se pudo completar la prueba de Peppol.",
    run: "Iniciar prueba de Peppol",
    description:
      "Se aplican las mismas comprobaciones que al exportar. La búsqueda del destinatario y la entrega se simulan en este entorno. Para una entrega con validez legal, necesitas un proveedor de Peppol.",
    received: "Recibido en el entorno de pruebas",
    validationFailed: "El documento no ha superado la validación de prueba",
    receipt: "Justificante de prueba {{receiptId}}",
    recipient: "Destinatario de prueba local {{recipient}}",
    sha256: "SHA-256 del XML recibido {{sha256}}",
  },
  widget: {
    suggested: {
      xrechnung:
        "Este cliente es un organismo público con Leitweg-ID: envía la XRechnung.",
      zugferd:
        "Cliente alemán: envía la factura en PDF. Lleva dentro la factura electrónica (ZUGFeRD).",
      peppol:
        "Cliente en el extranjero o sin dirección alemana: envía el archivo XML de abajo.",
    },
    xrechnungMore: "XRechnung para la administración alemana requiere además",
    editCustomer: "Editar cliente",
    editCompany: "Editar empresa",
    groupInvoice: "Factura",
    groupCustomer: "Cliente",
    groupCompany: "Tu empresa",
    frozenHint:
      "Una factura emitida no admite cambios. Completa los datos para las próximas facturas. Si el cliente necesita esta en formato electrónico, anúlala y vuelve a emitirla.",
    missingFrozen: "Esta factura se emitió sin estos datos",
    peppol: "Descargar XML de Peppol",
    slovak: "Descargar XML de eFaktúra",
    xrechnung: "XML de XRechnung",
    sendHint:
      "Envía el archivo XML descargado a través de tu proveedor de facturación electrónica.",
    back: "Volver",
    submit: "Preparar factura electrónica",
    invoice: "Factura {{number}}",
    creditNote: "Factura rectificativa {{number}}",
    ready: "Lista. Están todos los datos obligatorios de EN 16931.",
    missing: "Completa estos datos antes de enviar el archivo:",
    download: "Descargar XML",
    copy: "Copiar XML",
    copied: "XML copiado",
    copyFailed: "No se pudo copiar el XML",
    preview: "Ver XML",
    disclaimer: "Ofrecemos herramientas, no asesoramiento fiscal.",
  },
  fields: {
    bt10: "Referencia del comprador",
    bt35: "Calle del emisor",
    bt37: "Localidad del emisor",
    bt38: "Código postal del emisor",
    bt42: "Teléfono del emisor",
    bt43: "Correo del emisor",
    bt50: "Calle del comprador",
    bt52: "Localidad del comprador",
    bt53: "Código postal del comprador",
    bt1: "Número de documento",
    bt2: "Fecha de emisión",
    bt5: "Moneda",
    bt9: "Fecha de vencimiento",
    bt27: "Nombre de tu empresa",
    bt31: "Su número de IVA",
    bt34: "Su dirección electrónica (número de IVA, NIF o número de registro)",
    bt40: "País de tu empresa",
    bt44: "Nombre del cliente",
    bt48: "Número de IVA del cliente",
    bt49: "Dirección electrónica del cliente (número de IVA, NIF o número de registro)",
    bt55: "Dirección del cliente con país",
    bt153: "Una descripción en cada línea",
    bg25: "Al menos una línea",
  },
  errors: {
    validation: {
      title: "Solicitud no válida",
      description: "Revisa la referencia de la factura.",
    },
    network: {
      title: "Error de red",
      description: "No se pudo cargar la factura electrónica.",
    },
    unauthorized: {
      title: "Inicio de sesión necesario",
      description: "Inicia sesión para exportar facturas electrónicas.",
    },
    forbidden: {
      title: "Sin acceso",
      description: "No tienes acceso a este documento.",
    },
    notFound: {
      title: "Documento no encontrado",
      description: "Esta factura no existe.",
    },
    server: {
      title: "Error en la exportación",
      description:
        "No se pudo generar la factura electrónica. Inténtalo de nuevo.",
    },
    unknown: {
      title: "Error desconocido",
      description: "Algo ha salido mal.",
    },
    unsavedChanges: {
      title: "Cambios sin guardar",
      description: "Guarda primero tus cambios.",
    },
    conflict: {
      title: "Aún no emitida",
      description:
        "Emita la factura antes de exportarla como factura electrónica.",
    },
  },
  success: {
    title: "Factura electrónica lista",
    description: "El archivo Peppol está listo.",
  },
  tags: {
    payment: "pago",
    invoice: "factura",
    eInvoice: "factura electrónica",
  },
};
