import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  title: "Registro automático de costes de proveedores",
  description:
    "Examina los documentos y contabiliza las facturas recibidas cuyo tratamiento fiscal se haya revisado.",
  company: "Empresa",
  preview: "Solo vista previa",
  from: "Fecha inicial (AAAA-MM-DD)",
  through: "Fecha final (AAAA-MM-DD)",
  scanMailbox: "Buscar en el buzón de facturas",
  mailLimit: "Límite de mensajes",
  reviewedBills: "Aprobaciones de facturas revisadas",
  result: "Resumen de ejecución",
  providerBindings: "Proveedores vinculados",
  monitoringReadings: "Lecturas de monitorización excluidas",
  providerDocuments: "Documentos de proveedores registrados",
  prepaidFunding: "Recargas de saldo registradas",
  processorFeeSources: "Comisiones de pago verificadas",
  processorFeesWithoutBill: "Comisiones de pago sin justificante",
  processorFeesWithAmbiguousOwner:
    "Comisiones de pago sin una empresa claramente asignada",
  mailbox: "Buzón",
  scanned: "Mensajes examinados",
  newDrafts: "Borradores nuevos",
  existing: "Borradores existentes",
  review: "Documentos pendientes de revisión",
  skipped: "Mensajes omitidos",
  limitReached: "Límite de mensajes alcanzado",
  eligible: "Aprobaciones listas para contabilizar",
  posted: "Facturas contabilizadas",
  replayed: "Ya contabilizadas",
  blocked: "Bloqueado",
  disabled: "Desactivado",
  errors: {
    fields:
      "Selecciona una empresa y fechas válidas. Para contabilizar un periodo anterior, indica las facturas revisadas y desactiva la búsqueda en el buzón.",
    forbidden: "Solo el propietario de la empresa puede ejecutar esta tarea.",
    read: "No se pudo completar el registro de costes de proveedores.",
    conflict:
      "El justificante contable no coincide con un documento existente.",
  },
};
