import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  attachBillFile: "Adjuntar archivo o foto de la factura",
  list: {
    search: "Proveedor, número de factura o archivo",
    title: "Archivo de facturas",
    description:
      "Aquí tienes los archivos originales de las facturas de tus proveedores.",
    empty: "Aún no hay archivos de facturas de este año.",
  },
  register: {
    title: "Archivar original",
    description:
      "Elige el archivo original en PDF, XML, JPG o PNG, de hasta 2 MiB.",
  },
  original: {
    title: "Comprobar y descargar",
    description: "Comprueba la integridad del archivo antes de descargarlo.",
    provenance: "Datos del registro",
  },
  export: {
    title: "Descargar el año",
    description:
      "Descarga los volúmenes ZIP con los originales, el índice y las sumas SHA-256.",
    more: "Guarda este volumen y continúa con el siguiente.",
    complete: "Este es el último volumen.",
  },
  hold: {
    title: "Conservación y bloqueo legal",
    description:
      "Anota el motivo del cambio y la referencia del expediente, si la hay.",
    clear: "Sin bloqueo legal activo",
  },
  retention: {
    unconfirmed:
      "Aún queda por confirmar hasta cuándo debes conservar el documento.",
    jurisdiction:
      "Confirma la jurisdicción y las reglas aplicables. Conserva el original hasta completar la revisión.",
    date: "Revisa la normativa vigente en la fecha del documento. Conserva el original hasta entonces.",
    category:
      "Pide a contabilidad que confirme la categoría y el ejercicio. Conserva el original mientras tanto.",
    extensions:
      "Pide a contabilidad que revise si el IVA, una inspección u otra regla amplían el plazo mínimo.",
    vatAct: "Ley eslovaca del IVA, artículo 76",
  },
  actions: {
    back: "Volver",
    search: "Buscar",
    first: "Primera página",
    next: "Continuar",
    saved: "Guardado en el archivo",
    reused: "Este archivo ya está registrado en esta factura.",
    download: "Descargar archivo",
    downloadStarted: "Descarga iniciada. Revisa tus descargas.",
    openBill: "Abrir factura de proveedor",
    place: "Aplicar bloqueo legal",
    release: "Levantar bloqueo legal",
    browserFiles: "Usa el espacio web para cargar o descargar originales.",
  },
  fields: {
    company: "Empresa",
    bill: "Factura de proveedor",
    id: "ID del original",
    sequence: "Número de orden",
    date: "Fecha de factura",
    year: "Año",
    supplier: "Proveedor",
    amount: "Importe",
    currency: "Moneda",
    filename: "Nombre de archivo",
    file: "Archivo original",
    format: "Formato detectado",
    bytes: "Tamaño en bytes",
    digest: "Suma SHA-256",
    country: "País de registro de la empresa",
    profile: "Perfil de conservación",
    act: "Base jurídica",
    minimumThrough: "Conservar como mínimo hasta",
    review: "Revisión de la conservación",
    held: "Bloqueo legal activo",
    recordedAt: "Fecha de registro en base de datos (UTC)",
    actor: "Registrado por",
    formerMember: "Alguien que ya no está",
    platform: "Plataforma de registro",
    search: "Proveedor, número de factura, fecha, importe o nombre de archivo",
    accountingDocument:
      "Este original es el justificante contable de la factura contabilizada.",
    reused: "Original ya archivado",
    count: "Originales en este volumen",
    reason: "Motivo o referencia del expediente",
  },
  errors: {
    forbidden: "Tu rol en la empresa no permite esta acción en el archivo.",
    missing: "No hay ningún registro u original que coincida.",
    invalid: "Revisa los campos y usa un formato admitido de hasta 2 MiB.",
    conflict:
      "El bloqueo cambió. Vuelve a abrir el original y revisa su estado.",
    integrity:
      "El archivo guardado no superó la verificación. Contacta con quien administra el archivo.",
    server: "No se pudo completar la operación en el archivo.",
    unsaved: "Los cambios aún no se han guardado.",
  },
};
