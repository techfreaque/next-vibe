import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  title: "Declaración recapitulativa de operaciones intracomunitarias",
  description:
    "Ventas a empresas de otros países de la UE, una línea por NIF-IVA del cliente.",
  company: "Empresa",
  coverage:
    "Solo cuentan las facturas emitidas aquí. Añade las ventas registradas en otro lugar.",
  chooseCompany: "Elige la empresa cuyas ventas quieres revisar.",
  jurisdiction: "Jurisdicción fiscal",
  period: "Período de declaración",
  periodFormat: "Introduce un mes (2026-10) o un trimestre (2026-Q4).",
  issuer: "Tu NIF-IVA, si tienes varios",
  loaded: "Declaración recapitulativa disponible",
  back: "Volver",
  vatReturn: "Declaración de IVA",
  dateRange: "Del {{from}} al {{to}}",
  filingVatId: "Vendido con el NIF-IVA {{vatId}}",
  groups: "Ventas por destinatario",
  unresolved: "Facturas pendientes de revisión",
  noGroups: "Sin ventas a empresas de la UE en este período",
  vies: "Los NIF-IVA proceden de las facturas. No se han comprobado en el registro de la UE (VIES).",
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
    review:
      "Cuando revises los justificantes, podrás preparar el XML eslovaco.",
    unresolved:
      "Resuelve primero los problemas de las facturas de abajo. Después podrás preparar el XML.",
    empty: "No hay nada que declarar en este período.",
    roundingReview:
      "Estas operaciones suman cero euros o se redondean a cero. Revisa los justificantes antes de presentar la declaración manualmente.",
    profile:
      "Aquí tienes las cifras para este país. Preséntalas en la web de la administración tributaria. No hay un archivo listo para enviar.",
    jurisdiction:
      "La empresa no tiene configurada una jurisdicción fiscal de la UE.",
    period: "El formulario oficial no está disponible para este período.",
    frequency:
      "Comprueba con qué frecuencia debes presentar la declaración y qué inscripción de IVA corresponde al período.",
    open: "El período seleccionado sigue abierto.",
    schema: "No está disponible el esquema XML oficial de Eslovaquia.",
  },
  issues: {
    snapshot: "Faltan los datos fiscales guardados al emitir esta factura.",
    original:
      "Esta nota de crédito no está bien vinculada a la factura que corrige.",
    issuer:
      "En esta factura falta tu NIF-IVA o el país asociado, o los dos datos no coinciden.",
    recipient:
      "Falta el NIF-IVA del cliente o no corresponde a una venta en la UE.",
    regime:
      "El tratamiento de IVA no corresponde al régimen vigente en la fecha de entrega.",
    void: "Se anuló una factura emitida. Comprueba el ajuste fiscal.",
    notice: "Falta acreditar cuándo se notificó la corrección al destinatario.",
    amount: "El total de la factura no coincide con sus líneas sin IVA.",
    currency: "Falta el tipo de cambio a euros de esta factura.",
    advance:
      "Se registró un anticipo por un servicio. Revisa las bases y sus fechas de devengo.",
    taxPoint: "Faltan pruebas para determinar la fecha de devengo.",
  },
  filing: {
    title: "Preparar XML para Eslovaquia",
    description:
      "Prepara la declaración inicial SVDPHv20 a partir de las facturas revisadas.",
    reference: "Referencia de los papeles de trabajo",
    confirm:
      "He conciliado esta primera declaración para el NIF-IVA y el período indicados.",
    checklist:
      "Revisa las altas de IVA en las fechas correspondientes, los justificantes de entrega, las notificaciones de correcciones, los anticipos y la periodicidad. Confirma que se han incluido las operaciones fuera de la facturación. Usa el formulario oficial para existencias de reserva, traslados propios, representación fiscal y rectificaciones.",
    download: "Descargar XML",
    copy: "Copiar XML",
    copied: "XML copiado",
    copyError: "No se pudo copiar el XML",
    ready: "XML SVDPHv20 validado",
    evidence: "Justificantes de la declaración",
    prepare: "Validar y preparar XML",
  },
  errors: {
    validation: "Comprueba el período, el NIF-IVA y los justificantes.",
    unauthorized: "Inicia sesión para consultar la declaración recapitulativa.",
    forbidden: "No tienes acceso a esta empresa o a esta operación.",
    notFound: "Empresa no disponible.",
    conflict: "Los justificantes han cambiado. Vuelve a cargar el informe.",
    server: "No se pudo preparar la declaración recapitulativa.",
    network: "Comprueba tu conexión e inténtalo de nuevo.",
    unknown: "No se pudo completar la solicitud.",
    unsaved: "Hay cambios sin guardar.",
    tooMany: "La selección incluye demasiadas facturas.",
    review:
      "Confirma la revisión e indica la referencia de la documentación de trabajo.",
    xml: "El XML no superó la validación del esquema oficial. No se generó ningún archivo.",
  },
};
