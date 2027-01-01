import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tag: "contabilidad",
  title: "Inspección fiscal",
  titleShort: "Inspección fiscal",
  description:
    "Todo lo que pide Hacienda al inspeccionar un ejercicio: los datos para su programa, un borrador de la documentación de procesos y lo que conviene aclarar antes.",
  company: "Empresa",
  year: "Inicio del ejercicio",
  from: "Desde",
  to: "Hasta",
  checksTitle: "Aclarar antes de la inspección",
  checksHint:
    "Estos puntos salen en todas las inspecciones. 0 significa: revisado y en orden.",
  notesTitle: "Conviene saberlo",
  none: "Nada encontrado",
  show: "Mostrar",
  back: "Atrás",
  invoiceGaps: "Números de factura que faltan",
  invoiceGapsHint: "Averigua qué pasó con cada número y anótalo.",
  invoiceRepeats: "Números de factura repetidos",
  invoiceRepeatsHint:
    "Cada número solo puede existir una vez. Anula una de las dos facturas.",
  entryGaps: "Números de asiento que faltan",
  entryGapsHint: "Anota por qué ese número no tiene asiento.",
  unbalanced: "Asientos descuadrados",
  unbalancedHint:
    "Debe y haber no coinciden. Anula el asiento y vuelve a registrarlo.",
  billsWithoutOriginal: "Facturas de compra contabilizadas sin archivo",
  billsWithoutOriginalHint: "Sube la factura recibida al documento.",
  drafts: "Asientos sin contabilizar",
  draftsHint:
    "Contabilízalos o bórralos. No están en los datos de la inspección.",
  openPeriods: "Meses aún abiertos",
  openPeriodsHint: "Ciérralos para que nadie registre nada en ellos por error.",
  lateEntries: "Contabilizados tarde",
  lateEntriesHint:
    "Contabilizados después del final del mes siguiente. El inspector puede preguntar por qué.",
  corrections: "Asientos anulados",
  correctionsHint:
    "Ambos asientos siguen en los libros y remiten el uno al otro.",
  reopened: "Meses cerrados y reabiertos",
  reopenedHint: "Los datos dicen quién lo hizo, cuándo y por qué.",
  tillSales: "Asientos de la caja",
  tillSalesHint:
    "Esta caja no tiene dispositivo de seguridad certificado (TSE) ni exportación DSFinV-K. El inspector necesita además los datos de tu caja certificada.",
  dataTitle: "Datos para la inspección",
  dataHint:
    "Un ZIP con cuentas, asientos, facturas, compras, periodos y libro de caja del ejercicio. El archivo index.xml describe cada archivo para el programa de Hacienda. Lo entregas tú.",
  dataButton: "Descargar datos",
  documentationTitle: "Documentación de procesos",
  documentationHint:
    "Un borrador en alemán con los ajustes de tu empresa. Las partes en amarillo las completas tú. Pide a tu asesor fiscal que lo lea.",
  documentationButton: "Descargar borrador",
  preparing: "Preparando …",
  ready: "El archivo está en tus descargas.",
  download: "Descargar otra vez",
  filename: "Archivo",
  part: "Qué crear",
  exportTitle: "Crear archivos para una inspección fiscal",
  exportDescription:
    "Crea los datos de un ejercicio para una inspección fiscal alemana o el borrador de la documentación de procesos.",
  unsupported:
    "Hacienda en este país no usa el formato alemán. Entrega el diario como archivo.",
  openJournalExport: "Abrir exportación del diario",
  tooMany:
    "Este ejercicio tiene demasiados asientos para un solo archivo. Escribe a soporte y lo exportamos por partes.",
  errorInvalid: "Revisa los datos introducidos.",
  errorForbidden: "Necesitas el rol de contable en esta empresa.",
  errorNotFound: "Esta empresa no existe.",
  errorServer: "No ha funcionado. Inténtalo otra vez.",
  errorUnsaved: "Tienes cambios sin guardar.",
};
