import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  title: "Declaración recapitulativa de IVA",
  description:
    "Revise las ventas intracomunitarias por NIF-IVA del destinatario y tipo de operación.",
  company: "Empresa",
  coverage:
    "El informe recoge las facturas emitidas. Concilie por separado las operaciones declarables registradas en otras fuentes.",
  chooseCompany: "Seleccione la empresa cuyas ventas quiere revisar.",
  jurisdiction: "Jurisdicción fiscal",
  period: "Período de declaración",
  periodFormat: "Introduzca un mes (2026-10) o un trimestre (2026-Q4).",
  issuer: "NIF-IVA del emisor",
  loaded: "Declaración recapitulativa disponible",
  back: "Volver",
  vatReturn: "Declaración de IVA",
  dateRange: "Del {{from}} al {{to}}",
  filingVatId: "NIF-IVA del emisor {{vatId}}",
  groups: "Ventas por destinatario",
  unresolved: "Facturas pendientes de revisión",
  noGroups: "No hay ventas clasificadas en este período",
  vies: "Los NIF-IVA proceden de documentos emitidos. Queda pendiente su verificación en VIES.",
  originalInvoice: "Factura original",
  tags: {
    tax: "Impuestos",
    eu: "Ventas intracomunitarias",
  },
  categories: {
    goods: "Entregas intracomunitarias de bienes",
    services: "Servicios con inversión del sujeto pasivo",
    triangular: "Operaciones triangulares",
  },
  availability: {
    review: "Tras revisar los justificantes, puede preparar el XML eslovaco.",
    unresolved: "Resuelva los datos pendientes antes de preparar el XML.",
    empty: "No hay operaciones declarables para este NIF-IVA y período.",
    roundingReview:
      "Estas operaciones suman cero euros o se redondean a cero. Revise los justificantes antes de presentar la declaración manualmente.",
    profile:
      "En este país puede revisar las facturas. El XML oficial no está disponible.",
    jurisdiction:
      "La empresa no tiene configurada una jurisdicción fiscal de la UE.",
    period: "El formulario oficial no está disponible para este período.",
    frequency:
      "Compruebe la periodicidad de presentación y el registro de IVA para el período.",
    open: "El período seleccionado sigue abierto.",
    schema: "No está disponible el esquema XML oficial de Eslovaquia.",
  },
  issues: {
    snapshot: "Faltan los datos fiscales guardados al emitir la factura.",
    original:
      "Falta la factura original o el vínculo con la nota de crédito, o bien los datos no coinciden.",
    issuer:
      "Falta el NIF-IVA o el país de registro del emisor, o bien los datos no coinciden.",
    recipient:
      "Falta el NIF-IVA del destinatario o queda fuera del ámbito de IVA de la UE aplicable.",
    regime:
      "El tratamiento de IVA no corresponde al régimen vigente en la fecha de entrega.",
    void: "Se anuló una factura emitida. Compruebe el ajuste fiscal.",
    notice: "Falta acreditar cuándo se notificó la corrección al destinatario.",
    amount: "El total emitido no coincide con las líneas sin IVA.",
    currency: "Falta el justificante de la conversión legal a euros.",
    advance:
      "Se registró un anticipo por un servicio. Revise las bases y sus fechas de devengo.",
    taxPoint: "Faltan pruebas para determinar la fecha de devengo.",
  },
  filing: {
    title: "Preparar XML para Eslovaquia",
    description:
      "Cree la declaración inicial SVDPHv20 a partir de las facturas revisadas.",
    reference: "Referencia de los papeles de trabajo",
    confirm:
      "He conciliado esta primera declaración para el NIF-IVA y el período indicados.",
    checklist:
      "Revise las altas de IVA en las fechas correspondientes, los justificantes de entrega, las notificaciones de correcciones, los anticipos y la periodicidad. Confirme que se han incluido las operaciones fuera de la facturación. Use el formulario oficial para existencias de reserva, traslados propios, representación fiscal y rectificaciones.",
    download: "Descargar XML",
    copy: "Copiar XML",
    copied: "XML copiado",
    copyError: "No se pudo copiar el XML",
    ready: "XML SVDPHv20 validado",
    evidence: "Justificantes de la declaración",
    prepare: "Validar y preparar XML",
  },
  errors: {
    validation: "Compruebe el período, el NIF-IVA y los justificantes.",
    unauthorized: "Inicie sesión para consultar la declaración recapitulativa.",
    forbidden: "No tiene acceso a esta empresa o a esta operación.",
    notFound: "Empresa no disponible.",
    conflict: "Los justificantes han cambiado. Vuelva a cargar el informe.",
    server: "No se pudo preparar la declaración recapitulativa.",
    network: "Compruebe su conexión e inténtelo de nuevo.",
    unknown: "No se pudo completar la solicitud.",
    unsaved: "Hay cambios sin guardar.",
    tooMany: "La selección incluye demasiadas facturas.",
    review:
      "Confirme la revisión e indique la referencia de los papeles de trabajo.",
    xml: "El XML no superó la validación del esquema oficial. No se generó ningún archivo.",
  },
};
