import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  title: "Mover adjuntos incrustados del chat",
  description:
    "Mueve por lotes los archivos incrustados en mensajes antiguos al almacén de archivos del chat.",
  failed: "No se pudo examinar el lote de adjuntos.",
  complete: "Se ha procesado el lote de adjuntos.",
  dryRun: "Simulación",
  dryRunHelp: "Lee y comprueba cada archivo, sin guardar ni cambiar nada.",
  afterId: "Empezar después de este ID de mensaje",
  afterIdHelp:
    "Para continuar, pega el punto de reanudación del lote anterior. Déjalo en blanco para el primer lote.",
  scanLimit: "Mensajes que examinar por lote",
  scanned: "Mensajes examinados",
  matched: "Mensajes con archivos incrustados",
  encodedBytes: "Bytes codificados",
  moved: "Mensajes con archivos movidos",
  files: "Archivos que se pueden mover",
  fileBytes: "Tamaño de estos archivos en bytes",
  undecodable: "Sin tocar: no se pueden leer",
  wrongType: "Sin tocar: el contenido no coincide con el tipo",
  changedMeanwhile: "Mensajes modificados o borrados entretanto",
  failedMessages: "Mensajes con error",
  walBytes: "Registro de la base de datos escrito, en bytes",
  stopped: "Detenido antes de tiempo por",
  nextCursor: "Punto de reanudación",
};
