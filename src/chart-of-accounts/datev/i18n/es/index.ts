import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  title: "Pásalo a tu asesoría fiscal",
  titleShort: "Asesoría fiscal",
  description:
    "Una sola descarga con asientos, clientes, proveedores y documentos en formato DATEV.",
  company: "Empresa",
  from: "Desde",
  to: "Hasta",
  unsupported:
    "DATEV trabaja con los planes contables alemanes SKR03 y SKR04. Esta empresa usa otro, así que entrega la exportación del diario.",
  openJournalExport: "Abrir la exportación del diario",
  back: "Volver",
  tag: "DATEV",
  numbersTitle: "Los números de tu asesoría",
  numbersHint:
    "Pide los dos números a tu asesoría fiscal. Solo los introduces una vez.",
  consultantNumber: "Número de la asesoría (Beraternummer)",
  clientNumber: "Número de cliente (Mandantennummer)",
  accountLength: "Dígitos por cuenta",
  accountLengthHint:
    "Lo normal son 4. Elige más solo si te lo dice tu asesoría.",
  save: "Guardar",
  saved: "Guardado",
  accountsTitle: "Cuentas que tu asesoría no conoce",
  accountsHint:
    "Tu contabilidad usa algunas cuentas propias. Indica una vez a qué cuenta de DATEV va cada una. Si tienes dudas, pregunta a tu asesoría.",
  datevAccount: "Cuenta de DATEV",
  missingTitle: "Antes de enviarlo",
  complete: "No falta nada.",
  show: "Ver",
  missingNumbers: "Faltan los dos números de tu asesoría.",
  missingAccounts: "Cuentas sin cuenta de DATEV: {{count}}",
  missingEuro:
    "Asientos sin importe en euros: {{count}}. Añade antes el tipo de cambio.",
  missingEntries: "No hay asientos contabilizados en este periodo.",
  missingTooMany:
    "Son demasiados asientos para un solo archivo. Elige un periodo más corto.",
  draftEntries: "Asientos en borrador: {{count}}. No están en la descarga.",
  openBills:
    "Facturas de compra sin aprobar: {{count}}. No están en la descarga.",
  draftInvoices: "Facturas en borrador: {{count}}. No están en la descarga.",
  billsWithoutFile:
    "Facturas de compra sin documento: {{count}}. Tu asesoría te las pedirá.",
  withoutPartner:
    "Asientos sin cliente ni proveedor: {{count}}. Van a la cuenta colectiva «Diverse».",
  separateTax:
    "Asientos cuyo IVA no cuadra con los importes: {{count}}. Se entregan línea a línea. Avisa a tu asesoría.",
  rounding:
    "DATEV calcula el IVA por su cuenta. Por el redondeo puede variar {{amount}} en total.",
  postedSince:
    "Asientos añadidos desde la última entrega de este periodo: {{count}}",
  contentsTitle: "En la descarga",
  bookings: "Asientos",
  partners: "Clientes y proveedores",
  documents: "Documentos",
  contentsHint:
    "El ZIP contiene tres archivos DATEV (asientos, clientes y proveedores, nombres de cuentas) y un segundo ZIP con los documentos para DATEV Belege online.",
  prepare: "Crear la descarga",
  preparing: "Creando la descarga",
  download: "Guardar el archivo",
  ready: "El archivo está listo. Guárdalo y envíalo a tu asesoría.",
  blocked: "Completa antes lo que falta arriba.",
  historyTitle: "Entregado hasta ahora",
  exportTitle: "Crear los archivos DATEV",
  exportDescription:
    "Crea los archivos DATEV de un periodo y registra la entrega.",
  settingsTitle: "Guardar los números de la asesoría",
  settingsDescription:
    "Guarda los números de la asesoría y a qué cuenta de DATEV va cada cuenta propia de la empresa.",
  filename: "Nombre del archivo",
  contents: "Archivo",
  invalidRange:
    "El periodo debe estar dentro de un solo ejercicio y terminar después de empezar.",
  wrongAccount:
    "{{account}} no es una cuenta de DATEV. Escribe cuatro dígitos.",
  numbersFull:
    "No quedan números de cuenta libres para clientes o proveedores.",
  documentFailed:
    "No se pudo leer el documento de {{number}}, así que no se creó nada. Ábrelo y revísalo.",
  tooLarge:
    "Los documentos de este periodo superan los 60 MB. Elige un periodo más corto.",
  errorInvalid: "Revisa lo que has escrito.",
  errorForbidden: "Necesitas permisos de contabilidad en esta empresa.",
  errorNotFound: "No se encontró esta empresa.",
  errorServer: "No ha funcionado. Inténtalo de nuevo.",
  errorUnsaved: "Tus cambios aún no están guardados.",
  importTitle: "Registrar asientos de tu asesoría",
  importDescription:
    "Lee un archivo DATEV de asientos (EXTF) de tu asesoría, muestra cada asiento y los registra cuando lo confirmas.",
  importSection: "Asientos de tu asesoría",
  importSectionHint:
    "¿Tu asesoría te envió un archivo DATEV con asientos de cierre o nóminas? Revísalo aquí y regístralo.",
  importFile: "Archivo DATEV",
  importFileHint:
    "El archivo de asientos de tu asesoría en base64. Su nombre suele empezar por EXTF_Buchungsstapel.",
  importChoose: "Elegir el archivo",
  importOther: "Elegir otro archivo",
  importDrop: "Suele llamarse EXTF_Buchungsstapel….csv",
  importEnter: "Registrar los asientos",
  importEntering: "Registrando los asientos",
  importEntered: "Registrado",
  importKnown: "Ya están en tus libros: {{count}}. Se dejan fuera.",
  importNewAccounts: "Estas cuentas se añaden a tu plan contable:",
  importDone: "Los asientos están en tus libros: {{count}}",
  importShow: "Ver los asientos",
  importCheck: "Revisión del archivo",
  importRows: "Asientos del archivo",
  importMore: "Se muestran los primeros {{count}}.",
  importTaxNote:
    "El impuesto de estos asientos no entra en tu declaración de IVA. Aclara con tu asesoría quién lo declara.",
  importOpenItems:
    "Los pagos del archivo no saldan facturas abiertas. Concílialos en el banco.",
  importDay: "Fecha",
  importText: "Texto",
  importDebit: "Debe",
  importCredit: "Haber",
  importAmount: "Importe",
  importTax: "Impuesto",
  importNotDatev:
    "Esto no es un archivo DATEV. Pide a tu asesoría los asientos en formato DATEV.",
  importOtherKind:
    "Este archivo DATEV contiene {{kind}}, no asientos. Pide el archivo de asientos.",
  importTooMany:
    "Un archivo admite como máximo {{max}} asientos. Pide periodos más cortos.",
  importBlocked:
    "Estos asientos aún no se pueden registrar. Revisa el archivo para ver por qué.",
  importTooLarge: "El archivo supera los 4 MB.",
  issueClient:
    "El archivo es de otro cliente ({{values}}). Comprueba que sea el tuyo.",
  issueChart:
    "El archivo usa {{values}} y tus libros el otro plan. Pide un archivo en el tuyo.",
  issueImported: "Ya registraste este archivo.",
  issueUnreadable: "Líneas sin importe, cuenta o fecha válidos: {{values}}",
  issueEuro: "Líneas en otra moneda sin importe en euros: {{values}}",
  issueAccounts:
    "Estas cuentas faltan en tus libros: {{values}}. Añádelas al plan contable y elige el archivo otra vez.",
  issueKeys:
    "Claves de impuesto que no podemos registrar, línea (clave): {{values}}. Pide esas líneas con cuentas de impuesto separadas.",
  issuePeriod: "No hay un periodo abierto para estos días: {{values}}",
};
