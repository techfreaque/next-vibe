import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  title: "Mover adjuntos incrustados del chat",
  description: "Mueve por lotes los archivos incrustados en mensajes antiguos al almacén de archivos del chat.",
  failed: "No se pudo examinar el lote de adjuntos.",
  complete: "Se ha procesado el lote de adjuntos.",
  dryRun: "Simulación",
  dryRunHelp: "Cuenta los mensajes afectados y los bytes codificados sin leer ni mover archivos.",
  afterId: "Empezar después de este ID de mensaje",
  afterIdHelp: "Para continuar, pega el punto de reanudación del lote anterior. Déjalo en blanco para el primer lote.",
  scanLimit: "Mensajes que examinar por lote",
  scanned: "Mensajes examinados",
  matched: "Mensajes con archivos incrustados",
  encodedBytes: "Bytes codificados",
  moved: "Mensajes con archivos movidos",
  skipped: "Mensajes omitidos",
  nextCursor: "Punto de reanudación",
};
