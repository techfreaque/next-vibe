import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  search: "Buscar por proveedor, correo, número o importe",
  page: "Página",
  noMatches: "No hay justificantes que coincidan con la búsqueda.",
  taxPending:
    "Se desconoce el impuesto del proveedor. Confirma el importe documentado antes de recibir o contabilizar esta factura.",
  confirmTax: "Confirmar impuesto del proveedor",
  confirmTaxHint:
    "Introduce cero solo si el documento del proveedor confirma cero impuestos.",
  title: "Facturas de proveedores por correo",
  description:
    "Revisa facturas y recibos y abre las facturas de proveedor vinculadas.",
  tag: "Facturas por correo",
  company: "Empresa",
  selectCompany: "Selecciona una empresa",
  empty: "No hay recibos por revisar.",
  vendor: "Proveedor",
  reference: "Número de documento",
  date: "Fecha del documento",
  currency: "Moneda",
  gross: "Importe bruto",
  tax: "Impuesto",
  ready: "Lista para registrar",
  review: "Requiere revisión",
  posted: "Factura vinculada",
  missingFields: "No se pudieron identificar todos los campos obligatorios",
  conflictingDocuments:
    "Los datos del documento entran en conflicto con otro documento o factura.",
  unsupportedContent: "El adjunto no es compatible o está incompleto",
  aiReviewRequested: "Revisión asistida solicitada",
  evidence: "Ver comprobante",
  file: "Archivo",
  approve: "Guardar borrador de factura",
  approveTitle: "Revisar recibo",
  manual:
    "Introduce el número de documento del proveedor, la fecha, la moneda y los totales del adjunto.",
  openBill: "Abrir factura",
  createBill: "Registrar factura",
  back: "Volver",
  syncTitle: "Leer buzón de proveedores",
  syncDescription:
    "Analiza la carpeta configurada y crea borradores de facturas a partir de documentos fiables y completos.",
  previewScan: "Previsualizar buzón",
  applyScan: "Analizar y guardar borradores",
  newDraftCount: "Nuevos candidatos a borrador",
  existingCount: "Ya vinculados o registrados",
  dryRun: "Solo vista previa",
  limit: "Máximo de mensajes",
  scanned: "Analizados",
  readyCount: "Candidatos a borrador",
  linkedCount: "Facturas vinculadas",
  reviewCount: "Requieren revisión",
  persisted: "Guardados",
  skipped: "Omitidos",
  flagged: "Marcados",
  attachmentDescription:
    "Descarga la factura o recibo original del proveedor adjunto a un correo revisado.",
  attachmentTitle: "Descargar comprobante",
  download: "Descargar",
  errors: {
    disabled: "El buzón de facturas está desactivado en esta sesión.",
    configuration: "Revisa la configuración del buzón y de los proveedores.",
    read: "No se pudo completar la solicitud al buzón.",
    forbidden: "No tienes acceso a los comprobantes de esta empresa.",
    fields: "Completa los campos que faltan del documento.",
    conflict:
      "El recibo ha cambiado o entra en conflicto con una factura de proveedor.",
    conflictReasons: {
      billDeleted: "La factura creada a partir de este recibo fue eliminada.",
      taxMismatch:
        "El impuesto confirmado difiere del impuesto en la factura contabilizada.",
      noBillYet:
        "Este recibo aún no tiene factura. Apruébalo primero y luego confirma el impuesto.",
      needsReview:
        "Este recibo necesita revisión antes de poder convertirse en factura.",
    },
  },
  success: {
    title: "Solicitud al buzón completada",
    description: "El resultado está listo para revisar.",
  },
  billDescription: "Factura de proveedor recibida por correo",
  fileIndex: "Número de archivo",
  reasonsTitle: "Por qué no se ejecutó la lectura del correo",
  noticesTitle: "Conviene revisar",
  blocked: "La lectura de correo está bloqueada. {{reasons}}",
  reasons: {
    notProduction:
      "La lectura de facturas por correo solo accede al buzón en el servidor de producción.",
    intakeDisabled:
      "La lectura de facturas por correo está desactivada en este servidor (THEA_MAIL_BILLS_ENABLED).",
    mailboxMissing:
      "Faltan las credenciales del buzón (THEA_MAIL_ADDRESS, THEA_MAIL_HOST, THEA_MAIL_PASSWORD).",
    actorMissing:
      "No hay ningún usuario configurado para ejecutar la lectura de correo (THEA_MAIL_BILLS_ACTOR).",
    actorMismatch:
      "La lectura de correo se ejecuta con un usuario configurado concreto, y no eres tú.",
    noBindings:
      "Ningún proveedor tiene aún remitente de correo. Añade uno en la ficha del proveedor.",
    noCostBindings:
      "Ningún proveedor tiene un remitente de correo con tipo de documento de coste.",
    noAutoDraft:
      "Las ejecuciones programadas solo leen remitentes configurados para crear borradores automáticamente, y no hay ninguno.",
    invalidBindings:
      "Se omitieron algunos remitentes: proveedor inactivo, cuenta no utilizable o ajustes de borrador automático incompletos.",
    loginFailed: "No se pudo iniciar sesión en el buzón.",
    folderMissing:
      "No se encontró la carpeta de facturas en el buzón (THEA_MAIL_BILLS_FOLDER).",
    searchFailed: "Error al buscar en el buzón.",
    readFailed: "La lectura del buzón se detuvo por un error.",
    previewOnly:
      "Las ejecuciones programadas solo hacen vista previa hasta activar el guardado desatendido (THEA_MAIL_BILLS_UNATTENDED_APPLY).",
  },
};
