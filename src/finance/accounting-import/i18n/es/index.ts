import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  title: "Importación contable",
  description:
    "Revisa las facturas recibidas en una exportación de POHODA XML 2.0 y crea borradores de facturas de proveedor.",
  company: "Empresa",
  currency: "Moneda contable de origen",
  currencyHelp:
    "Introduce la moneda de los importes nacionales de la exportación, como EUR o CZK.",
  file: "Archivo XML de POHODA",
  base64: "Archivo XML codificado en Base64",
  preview: "Ver vista previa",
  review: "Revisión de la importación",
  reviewHelp:
    "Los totales incluyen los documentos cuyas líneas coinciden con el resumen. Revisa cada documento antes de crear su borrador.",
  sourceUnit: "Número de registro de la empresa de origen",
  pack: "ID del lote de exportación",
  sourceCount: "Documentos de origen",
  reconciledCount: "Documentos conciliados",
  readyCount: "Listos para importar",
  appliedCount: "Borradores creados",
  bookNumber: "Número de documento en POHODA",
  date: "Fecha de factura",
  dueDate: "Vencimiento",
  vendor: "Proveedor asociado",
  kind: "Tipo de documento",
  receivedInvoice: "Factura de proveedor",
  sourceId: "ID del documento de origen",
  net: "Base imponible",
  tax: "Impuesto",
  gross: "Total",
  apply: "Crear borrador de factura de proveedor",
  applyHelp:
    "Crea un borrador de esta factura en la empresa seleccionada. La contabilización y el pago se hacen por separado.",
  confirm: "Confirmar la creación",
  cancel: "Cancelar",
  applied: "Borrador creado",
  appliedHelp:
    "El borrador queda vinculado al documento de origen y a los totales conciliados.",
  openBill: "Abrir factura de proveedor",
  token: "Token de revisión",
  buyer: "Comprador",
  supplierTaxId: "Identificadores fiscales del proveedor",
  taxDate: "Fecha fiscal",
  accountingDate: "Fecha contable",
  lineItems: "Líneas de factura",
  issues: {
    fields:
      "Faltan campos obligatorios de la factura o identificadores de las partes, o los datos no coinciden.",
    kind: "La importación de facturas de compra no admite este tipo de documento.",
    date: "Comprueba las fechas de factura, impuesto, contabilización y vencimiento.",
    amount:
      "Los importes de las líneas, el impuesto o los totales del documento no cuadran.",
    mapping:
      "La factura contiene un campo, una referencia o una regla fiscal que la importación no admite.",
    duplicate:
      "La exportación contiene otro documento con el mismo identificador de factura.",
    vendor:
      "Los identificadores fiscales deben corresponder a un solo proveedor activo de esta empresa.",
    currency:
      "El borrador requiere una moneda admitida que coincida con la de la empresa.",
    conflict:
      "Esta factura entra en conflicto con un borrador o una importación existente.",
  },
  errors: {
    format:
      "Elige una exportación compatible de facturas POHODA 2.0 en UTF-8 o Windows-1250.",
    company:
      "El número de registro de la exportación debe coincidir con el de la empresa seleccionada.",
    file: "Elige un archivo XML de hasta 512 KiB.",
    review:
      "Vuelve a generar la vista previa y confirma el borrador con los datos revisados.",
    conflict:
      "Esta factura entra en conflicto con una factura o un registro de origen existente.",
    forbidden: "Necesitas permisos contables en esta empresa.",
    server: "No se pudo completar la importación contable.",
  },
  band: {
    none: "Sin IVA",
    low: "Tipo reducido",
    high: "Tipo general",
    third: "Tercer tipo",
  },
};
