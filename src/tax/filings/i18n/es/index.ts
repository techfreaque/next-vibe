import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  back: "Volver",
  list: {
    title: "Registro de presentaciones",
    description:
      "Consulta por empresa y período los documentos presentados y sus justificantes originales.",
    empty: "No hay presentaciones para esta selección.",
    clearPeriod: "Todos los períodos",
    total: "Presentaciones",
  },
  record: {
    title: "Presentación",
    description:
      "Qué se presentó, de qué período y si la administración confirmó la recepción.",
    file: "El archivo",
    history: "Historial",
  },
  draft: {
    title: "Nuevo borrador",
    description:
      "Elige el tipo de presentación, el período y el modo de trabajo. El registro conserva una copia fija del archivo.",
    save: "Guardar borrador",
    saved: "Borrador registrado",
    controlHelp:
      "Deja el archivo vacío para preparar un KVDPH ordinario a partir del informe. Adjunta el XML oficial para rectificar o sustituir una presentación confirmada.",
    attachmentHelp:
      "Adjunta el PDF o XML exacto que vas a presentar e introduce el código de formulario que figura en él. Límite de 2 MiB.",
    choosePeriod: "Elige el período",
    firstFiling: "Ninguna, es la primera",
  },
  actions: {
    chooseFiling: "Elegir declaración",
    title: "Acción de presentación",
    description: "Elige una acción y revisa los datos de la presentación.",
    export: "Preparar descarga",
    simulate: "Ejecutar simulación",
    confirm: "Registrar justificante oficial",
    saved: "Presentación actualizada",
    save: "Aplicar",
    exportHelp:
      "Presenta el archivo guardado en el portal autorizado. Conserva el acuse de aceptación de la administración para registrarlo aquí.",
    simulationHelp:
      "La simulación se ejecuta de forma local y solo genera una referencia de prueba.",
    confirmedHelp:
      "Una persona autorizada registró el acuse de aceptación de la administración indicada.",
    receiptHelp:
      "Adjunta el acuse de aceptación original en PDF o XML, de hasta 2 MiB.",
    attest:
      "He comprobado que el acuse de aceptación corresponde a esta empresa, a este periodo y al archivo enviado.",
    saveOriginal: "Guardar archivo original",
    portal: "Portal de presentación",
    guide: "Guía oficial de eDane",
    form: "Formulario o guía oficial",
    report: "Abrir informe de origen",
    replace: "Crear sustitución",
    correct: "Crear rectificación",
  },
  original: {
    title: "Justificante oficial original",
    description:
      "Descarga el archivo exacto que se adjuntó al registrar el justificante.",
  },
  fields: {
    company: "Empresa",
    filing: "ID de presentación",
    country: "País",
    kind: "Tipo de presentación",
    mode: "Modo",
    status: "Estado",
    source: "Origen del archivo",
    period: "Período",
    from: "Inicio del período",
    to: "Fin del período",
    form: "Código de formulario",
    formFrom: "Formulario válido desde",
    formTo: "Formulario válido hasta",
    previous: "Corrige o sustituye una presentación anterior",
    relation: "Relación",
    artifact: "Archivo de presentación",
    mediaType: "Tipo de archivo",
    original: "Archivo original",
    sha256: "SHA-256",
    created: "Registro del borrador",
    operator: "Persona responsable",
    platform: "Canal de acceso",
    downloaded: "Descarga habilitada",
    resolved: "Resultado registrado",
    successor: "Presentación siguiente",
    simulation: "Referencia de simulación",
    reference: "Referencia del justificante",
    issuer: "Administración emisora",
    submitted: "Fecha de presentación",
    acknowledged: "Fecha del acuse",
    receipt: "Acuse de aceptación de la administración",
    page: "Página",
  },
  kinds: {
    vat: "Declaración de IVA",
    control: "Declaración de control del IVA",
    statements: "Cuentas anuales",
  },
  modes: {
    manual: "Presentación manual",
    sandbox: "Ensayo",
  },
  statuses: {
    draft: "Borrador",
    downloaded: "Descargado",
    simulated: "Ensayo terminado",
    confirmed: "Recepción confirmada",
  },
  relations: {
    correction: "Rectificación de",
    replacement: "Sustitución de",
  },
  sources: {
    report: "Generado a partir del informe",
    operator: "Original aportado por el operador",
  },
  errors: {
    invalid: "Revisa los datos de la presentación.",
    forbidden: "Esta operación requiere permisos en la empresa.",
    missing:
      "No se ha encontrado ninguna presentación ni archivo original para esta empresa y este ID.",
    conflict:
      "La acción entra en conflicto con el estado, un registro vinculado o el justificante de la presentación.",
    server: "La operación ha fallado. Vuelve a intentarlo.",
    unsaved: "Revisa los cambios sin guardar.",
    period: "Introduce un período válido para este tipo de presentación.",
    previous:
      "Elige una presentación anterior de la misma empresa, formulario, período y modo.",
    artifact:
      "Adjunta el PDF o XML exacto y verifica el código del formulario.",
    control:
      "La declaración de control debe corresponder al formulario oficial, la empresa, el periodo y la modalidad, y superar la validación XSD.",
    receipt:
      "Adjunta el acuse de aceptación de la administración y comprueba su referencia, las fechas y la huella digital del archivo presentado.",
  },
};
