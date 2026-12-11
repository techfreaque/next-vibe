import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  taxPending:
    "El impuesto del proveedor está pendiente. Confirma el importe documentado antes de recibir o contabilizar la factura.",
  confirmTax: "Confirmar impuesto del proveedor",
  confirmTaxHint:
    "Introduce cero solo si el justificante del proveedor confirma que no hay impuesto.",
  title: "Facturas de proveedores por correo",
  description:
    "Revisa facturas y recibos y abre las facturas de proveedor vinculadas.",
  tag: "Facturas por correo",
  company: "Empresa",
  selectCompany: "Elige una empresa",
  empty: "No hay justificantes por revisar.",
  vendor: "Proveedor",
  reference: "Número de documento",
  date: "Fecha del documento",
  currency: "Moneda",
  gross: "Importe bruto",
  tax: "Importe del impuesto",
  ready: "Lista para registrar",
  review: "Pendiente de revisión",
  posted: "Factura vinculada",
  missingFields: "Faltan datos obligatorios",
  conflictingDocuments:
    "Los datos no coinciden con los de otro documento o factura.",
  unsupportedContent: "El adjunto está incompleto o no es compatible",
  aiReviewRequested: "Revisión asistida solicitada",
  evidence: "Ver justificante",
  file: "Archivo",
  approve: "Guardar borrador de factura",
  approveTitle: "Revisar justificante",
  manual:
    "Introduce el número, la fecha, la moneda y los importes del archivo adjunto.",
  openBill: "Abrir factura",
  createBill: "Registrar factura",
  back: "Volver",
  syncTitle: "Leer el buzón de facturas de proveedores",
  syncDescription:
    "Revisa la carpeta configurada y crea borradores a partir de documentos completos y de confianza.",
  previewScan: "Previsualizar el buzón",
  applyScan: "Revisar el buzón y guardar borradores",
  newDraftCount: "Nuevos borradores posibles",
  existingCount: "Ya vinculados o registrados",
  dryRun: "Solo vista previa",
  limit: "Máximo de mensajes",
  scanned: "Examinados",
  readyCount: "Posibles borradores",
  linkedCount: "Facturas vinculadas",
  reviewCount: "Pendientes",
  persisted: "Guardadas",
  skipped: "Omitidas",
  flagged: "Marcadas",
  attachmentDescription:
    "Descarga la factura del proveedor o el recibo original adjunto a un correo revisado.",
  attachmentTitle: "Descargar justificante",
  download: "Descargar",
  errors: {
    disabled: "El buzón de facturas está desactivado para esta sesión.",
    configuration: "Revisa el buzón y las asociaciones de proveedores.",
    read: "No se pudo completar la solicitud al buzón.",
    forbidden: "No tienes acceso a los justificantes de esta empresa.",
    fields: "Introduce los datos que faltan.",
    conflict:
      "El justificante cambió o no coincide con una factura de proveedor.",
    conflictReasons: {
      billDeleted: "La factura creada a partir de este recibo se eliminó.",
      taxMismatch:
        "El impuesto confirmado no coincide con el de la factura registrada.",
      noBillYet:
        "Este recibo aún no tiene factura. Apruébalo primero y luego confirma el impuesto.",
      needsReview:
        "Este recibo necesita revisión antes de convertirse en factura.",
    },
  },
  success: {
    title: "Solicitud al buzón completada",
    description: "El resultado está listo para revisar.",
  },
  billDescription: "Factura de proveedor recibida por correo",
  fileIndex: "Número de archivo",
  reasonsTitle: "Por qué no se leyó el correo",
  noticesTitle: "Conviene revisar",
  blocked: "La lectura de facturas por correo está bloqueada. {{reasons}}",
  reasons: {
    notProduction: "El buzón solo se lee en el servidor de producción.",
    intakeDisabled:
      "La lectura de facturas por correo está desactivada en este servidor (THEA_MAIL_BILLS_ENABLED).",
    mailboxMissing:
      "Faltan los datos de acceso al buzón (THEA_MAIL_ADDRESS, THEA_MAIL_HOST, THEA_MAIL_PASSWORD).",
    actorMissing:
      "No hay ningún usuario asignado para leer el correo (THEA_MAIL_BILLS_ACTOR).",
    actorMismatch:
      "La lectura se ejecuta con un usuario concreto, y no eres tú.",
    noBindings:
      "Ningún proveedor tiene todavía un remitente de correo. Añádelo en la ficha del proveedor.",
    noCostBindings:
      "Ningún proveedor de servicios tiene un remitente con tipo de documento de coste.",
    noAutoDraft:
      "Las ejecuciones programadas solo leen remitentes con borradores automáticos. No hay ninguno.",
    invalidBindings:
      "Se omitieron algunos remitentes: proveedor inactivo, cuenta no válida o ajustes de borrador automático incompletos.",
    loginFailed: "No se pudo iniciar sesión en el buzón.",
    folderMissing:
      "La carpeta de facturas no existe en el buzón (THEA_MAIL_BILLS_FOLDER).",
    searchFailed: "La búsqueda en el buzón falló.",
    readFailed: "La lectura del buzón se detuvo por un error.",
    previewOnly:
      "Las ejecuciones programadas solo muestran una vista previa hasta que se active el guardado desatendido (THEA_MAIL_BILLS_UNATTENDED_APPLY).",
  },
};
