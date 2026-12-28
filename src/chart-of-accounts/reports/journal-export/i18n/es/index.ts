import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  title: "Exportación CSV del diario",
  description:
    "Exporta las líneas contabilizadas y sus reversiones para una empresa y una moneda.",
  search: "Número de asiento, descripción o referencia",
  company: "Empresa",
  currency: "Moneda",
  currencyHint: "Escribe un código de moneda de tres letras, como EUR.",
  otherCurrency: "Otra moneda",
  debitCount: "Líneas de debe",
  creditCount: "Líneas de haber",
  invalidLine:
    "Una línea guardada tiene un indicador de debe o haber no válido.",
  from: "Desde",
  to: "Hasta",
  prepare: "Preparar CSV",
  preparing: "Preparando CSV…",
  download: "Descargar CSV",
  copy: "Copiar CSV",
  copied: "CSV copiado",
  copyFailed: "No se pudo copiar el CSV. Inténtalo de nuevo.",
  filename: "Nombre del archivo",
  rowCount: "Líneas del diario",
  invalidDates:
    "Elige un intervalo válido. La fecha final debe ser igual o posterior a la inicial.",
  tooLarge:
    "La exportación supera las 10 000 líneas o los 5 MiB. Elige un intervalo más corto.",
  ready: "CSV listo",
  back: "Volver",
  selectCompany:
    "Elige una empresa para preparar la exportación CSV del diario.",
  readyToPrepare: "Listo para preparar el CSV del diario",
  readyToPrepareHint:
    "Elige la moneda y el rango de fechas arriba y prepara el archivo para descargar o copiar las líneas contabilizadas.",
  emptyTitle: "No hay líneas contabilizadas en este periodo",
  emptyMessage:
    "No se encontraron asientos contabilizados para esta empresa, moneda y fechas. Abre el diario para revisar borradores o elige otro rango de fechas.",
  openJournal: "Abrir diario",
  headerEntry: "Número de asiento",
  headerDate: "Fecha contable",
  headerPosted: "Fecha y hora de contabilización (UTC)",
  headerSource: "Origen",
  headerAccountCode: "Código de cuenta",
  headerAccountName: "Nombre de cuenta",
  headerDescription: "Descripción del asiento",
  headerLineDescription: "Descripción de la línea",
  headerCurrency: "Moneda",
  headerDebit: "Debe",
  headerCredit: "Haber",
  errors: {
    unauthorized: {
      title: "Se requiere autenticación",
      description: "Acceso requerido",
    },
    validation: {
      title: "Error de validación",
      description: "Ver todos los campos",
    },
    forbidden: {
      title: "Acceso denegado",
      description: "Autorizaciones insuficientes",
    },
    server: {
      title: "Error del servidor",
      description: "La operación falló, por favor intente de nuevo",
    },
    unknown: {
      title: "Error desconocido",
      description: "Ocurrió un error inesperado",
    },
    conflict: { title: "Conflicto", description: "Conflicto de datos" },
    network: {
      title: "Error de red",
      description: "No se pudo conectar con el servidor",
    },
    notFound: {
      title: "No encontrado",
      description: "No se encontró el recurso",
    },
    unsavedChanges: {
      title: "Cambios sin guardar",
      description: "Tienes cambios sin guardar",
    },
  },
  tags: { journal: "journal", export: "export" },
};
