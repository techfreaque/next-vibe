import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  title: "Archivos del chat",
  description:
    "Encuentra las imágenes, los videos, el audio y los efectos de sonido que se generaron en este chat. Los más recientes aparecen primero. Para ver los anteriores, pasa nextCursor en cursor.",
  threadId: "ID del chat",
  threadIdDescription:
    "Déjalo vacío para este chat. Para ver los archivos de otro chat al que tengas acceso, indica su ID.",
  type: "Tipo de archivo",
  cursor: "Cursor de página",
  limit: "Archivos por página",
  rootFolderId: "Carpeta raíz",
  url: "URL del archivo",
  model: "Modelo",
  promptSummary: "Resumen de la instrucción",
  messageId: "ID del mensaje",
  createdAt: "Fecha de creación",
  credits: "Créditos",
  empty: "No hay archivos generados que coincidan con la selección.",
  older: "Archivos anteriores",
  open: "Abrir archivo",
  success: "Archivos cargados",
  validation: "Revisa el ID del chat y los parámetros de página.",
  unauthorized: "Inicia sesión para abrir este chat.",
  forbidden: "No tienes acceso a este chat.",
  notFound: "No se encontró el chat.",
  server: "No se pudieron cargar los archivos generados.",
  network: "Comprueba tu conexión e inténtalo de nuevo.",
  image: "Imágenes",
  video: "Videos",
  audio: "Audio",
  sound: "Efectos de sonido",
};
