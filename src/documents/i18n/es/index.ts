import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  category: "Documentos",
  tags: {
    documents: "Documentos",
    attachments: "Adjuntos",
  },
  enums: {
    recordType: {
      company: "Archivo general de la empresa",
      privateCompany: "Archivo privado de empresa",
      invoice: "Factura",
      estimate: "Presupuesto",
      bill: "Factura de proveedor",
      salesOrder: "Pedido de venta",
      purchaseOrder: "Pedido de compra",
      journalEntry: "Asiento contable",
      product: "Producto",
      contact: "Contacto",
      bankStatementLine: "Movimiento del extracto bancario",
      expenseReport: "Informe de gastos",
      vendorCredit: "Abono de proveedor",
    },
  },
  linkCustomer: {
    pick: "Elige un cliente",
    search: "Busca al cliente por su nombre",
    title: "Vincular al cliente",
    description: "Elige el cliente al que pertenece este archivo.",
    done: "{{filename}} ya está vinculado a {{customerName}}.",
    conflict: "El archivo ya está vinculado o el cliente ya tiene una copia.",
    customerMissing: "Elige un cliente de esta empresa.",
  },
  filing: {
    copyAddress: "Copiar dirección del archivo",
    duplicateNext:
      "Elige otro archivo o vuelve a documentos y busca el nombre indicado.",
    fileFormat: "Formato del archivo",
    technicalDetails: "Datos técnicos",
    formatCode: "Código de formato",
    checkValue: "Valor de comprobación del archivo (SHA-256)",
    folder: "Carpeta",
    folderHelp: "Escribe el nombre de una carpeta existente o nueva.",
    withoutFolder: "Sin carpeta",
    inFolder: "En la carpeta «{{folder}}»",
    save: "Guardar archivo",
    saved: "Se ha guardado «{{filename}}».",
    back: "Volver a documentos",
    linkRecord: "Vincular con un cliente u otro registro",
    extras: "Nota y palabras clave",
    share: "Copiar enlace para un compañero",
    copied: "Enlace copiado",
    shareAccess:
      "La dirección se abre para quienes ya tienen acceso al archivo.",
    afterCopy:
      "Pégalo en un mensaje a un compañero que ya tenga acceso al archivo.",
    copyError: "Vuelve a intentar copiar el enlace.",
    keepExtension: "Conserva la extensión original del archivo.",
    open: "Ver archivo",
  },
  errors: {
    recordRequired: "Elige el registro al que quieres adjuntar el archivo.",
    validation: {
      title: "Revise los datos del archivo",
      description: "Faltan campos o tienen un formato incorrecto.",
    },
    unauthorized: {
      title: "Inicie sesión",
      description:
        "Inicie sesión para trabajar con los archivos de la empresa.",
    },
    forbidden: {
      title: "Sin acceso",
      description: "Su rol en esta empresa no lo permite.",
    },
    notFound: {
      title: "No encontrado",
      description: "Este archivo o registro no existe en la empresa.",
    },
    conflict: {
      title: "Ya adjuntado",
      description: "Este mismo archivo ya está adjunto al registro.",
    },
    server: {
      title: "No se pudo guardar",
      description: "Error del servidor. Vuelva a intentarlo en un momento.",
    },
    network: {
      title: "Sin conexión",
      description: "Compruebe su conexión y vuelva a intentarlo.",
    },
    unknown: {
      title: "Algo ha fallado",
      description: "Se produjo un error inesperado. Vuelva a intentarlo.",
    },
    unsavedChanges: {
      title: "Cambios sin guardar",
      description: "Primero suba o descarte el archivo seleccionado.",
    },
    tooLarge: "El archivo supera los {{size}}.",
    badType:
      "Formatos admitidos: PDF, XML, PNG, JPEG, WebP, TXT, CSV, DOCX, XLSX, ODT y ODS. El contenido debe coincidir con la extensión del archivo.",
    invalidContent: "No se pudo leer el contenido del archivo.",
    duplicate: "Este mismo archivo ya está adjunto como {{filename}}.",
    evidence:
      "Este archivo se conserva como justificante contable y no se puede eliminar. Suba una versión más reciente en su lugar.",
    recordClosed:
      "Este informe de gastos ya está contabilizado, pagado o anulado y no admite archivos nuevos.",
    deleteRole:
      "Solo quien subió el archivo, un propietario o un administrador puede eliminarlo.",
    includeDeleted:
      "Solo los propietarios y administradores ven los archivos eliminados.",
  },
  fields: {
    companyId: {
      label: "Empresa",
      description: "La empresa a la que pertenece el archivo.",
    },
    recordType: {
      label: "Tipo de registro",
      description: "A qué tipo de registro pertenece el archivo.",
    },
    recordId: {
      label: "Registro",
      description: "ID de la factura, pedido, asiento, producto o contacto.",
    },
    filename: {
      label: "Nombre del archivo",
      description: "Nombre con extensión, p. ej. pedido-firmado.pdf.",
    },
    mimeType: {
      label: "Tipo de archivo",
      description: "Tipo MIME del archivo, p. ej. application/pdf.",
    },
    contentBase64: {
      label: "Archivo",
      description: "Contenido del archivo codificado en base64. Máximo 10 MB.",
    },
    note: {
      label: "Nota",
      description:
        "Opcional: qué es el archivo, p. ej. firmado por el cliente.",
    },
    tags: {
      label: "Etiquetas",
      description:
        "Opcional: etiquetas para encontrar el archivo más adelante.",
    },
    tag: {
      label: "Etiqueta",
      description: "Mostrar solo archivos con esta etiqueta.",
    },
    search: {
      label: "Buscar",
      description:
        "Busca un archivo por su nombre, su nota o el nombre o número del registro vinculado.",
      placeholder: "Buscar archivos",
    },
    includeDeleted: {
      label: "Mostrar eliminados",
      description:
        "Incluir archivos eliminados (propietarios y administradores).",
    },
    page: { label: "Página", description: "Número de página." },
    pageSize: { label: "Por página", description: "Archivos por página." },
    attachmentId: {
      label: "Archivo",
      description: "ID del archivo adjunto.",
    },
    reason: {
      label: "Motivo",
      description:
        "Por qué se retira el archivo. Queda en el historial de auditoría.",
    },
  },
  response: {
    id: "ID de archivo",
    filename: "Nombre del archivo",
    mimeType: "Tipo",
    length: "Tamaño",
    recordType: "Tipo de registro",
    recordId: "ID de registro",
    recordLabel: "Registro",
    note: "Nota",
    tags: "Etiquetas",
    uploadedBy: "Subido por",
    createdAt: "Subido el",
    deletedAt: "Eliminado el",
    sha256: "SHA-256",
    total: "Archivos",
    canWrite: "Puede subir",
    contentBase64: "Contenido",
    bytesNote: "Descarga",
    isEvidence: "Justificante contable",
  },
  upload: {
    title: "Subir archivo",
    description: "Sube un archivo de la empresa o adjúntalo a un registro.",
    success: {
      title: "Archivo adjuntado",
      description: "El archivo queda guardado en el registro.",
    },
    widget: {
      destination: "Adjuntar a",
      privateFileHint:
        "Solo los propietarios y administradores de la empresa pueden abrir este archivo.",
      chooseTypeHint:
        "Sube un archivo general de la empresa o elige el registro al que pertenece.",
      pick: "Elegir archivo",
      reading: "Leyendo archivo...",
      submit: "Adjuntar",
      attached: "{{filename}} adjuntado",
      another: "Adjuntar otro",
      hint: "PDF, imágenes, archivos de oficina, XML, TXT o CSV. Tamaño máximo: {{size}}.",
    },
  },
  list: {
    title: "Documentos",
    titleShort: "Documentos",
    description:
      "Documentos de la empresa y archivos adjuntos a sus registros.",
    success: {
      title: "Archivos cargados",
      description: "La lista de archivos está al día.",
    },
    widget: {
      upload: "Subir archivo",
      empty: "Todavía no hay archivos.",
      emptyHint:
        "Sube un archivo general de la empresa o elige el registro al que pertenece.",
      emptyRecord: "Este registro aún no tiene archivos.",
      count: "{{count}} archivos",
      countOne: "1 archivo",
      presetRecent: "Subidos recientemente",
      presetInvoices: "Facturas",
      presetBills: "Facturas de proveedor",
      presetOrders: "Pedidos de venta",
      presetEntries: "Asientos contables",
      download: "Descargar",
      openRecord: "Abrir registro",
      delete: "Eliminar",
      deleted: "Eliminado",
      evidence: "Justificante",
      by: "por {{name}}",
      noCompany: "Únase a una empresa o cree una para guardar archivos.",
      panelTitle: "Archivos",
      attach: "Adjuntar archivo",
      allTypes: "Todos los tipos",
      back: "Volver",
      retry: "Reintentar",
      loading: "Cargando archivos...",
      emptyFiltered: "Ningún archivo coincide con estos filtros.",
      clearFilters: "Quitar filtros",
      colFile: "Archivo",
      colRecord: "Registro",
      colSize: "Tamaño",
      colUploaded: "Subido el",
    },
  },
  download: {
    title: "Descargar archivo",
    description: "Obtenga un archivo adjunto con su nombre y tipo.",
    success: {
      title: "Archivo listo",
      description: "El archivo está listo para descargar.",
    },
    agentNote:
      "El contenido del archivo no se envía a llamadas de IA o MCP. Abra el registro en la aplicación web para descargarlo o verlo.",
    widget: {
      download: "Descargar",
      noPreview:
        "No hay vista previa para este tipo de archivo. Descárguelo para abrirlo.",
      webOnly: "Abra la aplicación web para descargar este archivo.",
      back: "Volver",
      openPdf: "Abrir PDF",
      details: "Detalles del archivo",
      previewExcerpt:
        "La vista previa muestra el inicio. Descarga el archivo para leer el resto.",
      previewAlt: "Vista previa de {{filename}}",
    },
  },
  delete: {
    title: "Eliminar archivo",
    description:
      "Quite un archivo de un registro. Los archivos de documentos ya contabilizados se conservan como justificantes.",
    success: {
      title: "Archivo eliminado",
      description:
        "El archivo ya no aparece en el registro y se conserva en el historial de auditoría.",
    },
    widget: {
      confirm: "Eliminar archivo",
      done: "{{filename}} eliminado",
      warning:
        "El archivo desaparece del registro. Los propietarios y administradores aún pueden verlo en los archivos eliminados.",
    },
  },
};
