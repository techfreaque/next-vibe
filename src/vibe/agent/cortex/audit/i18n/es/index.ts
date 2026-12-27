import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  post: {
    title: "Revisar todos los archivos",
    titleShort: "Revisar archivos",
    description: "Revisa cada archivo de una carpeta o de todo Cortex. El servidor nombra los archivos, guarda un resultado por archivo y lleva la cuenta. Lee el archivo entero, envía el resultado y repite hasta que no quede ninguno.",
    tags: { cortex: "Cortex" },
    status: { loading: "Revisando...", done: "Revisado" },
    fields: {
      path: { label: "Carpeta", description: "Carpeta que se revisa. / incluye recuerdos, documentos, habilidades, favoritos y tareas." },
      findings: { label: "Resultados", description: "Una entrada por archivo leído entero: la ruta y el resultado." },
      findingsFrom: { label: "Resultados desde el número", description: "Leer los resultados guardados desde esta posición." },
      restart: { label: "Empezar de nuevo", description: "Descartar los resultados anteriores y revisar todo otra vez." },
    },
    state: { complete: "Los {{total}} archivos están revisados.", open: "{{done}} de {{total}} archivos revisados. Pendientes: {{open}}." },
    rejected: { partly: "Leído solo en parte. Lee antes el resto.", changed: "El archivo cambió después de leerlo. Léelo otra vez.", unread: "Todavía no se ha leído en este chat.", missing: "Ese archivo no existe en esta carpeta." },
    response: {
      filesDone: { content: "Revisados" },
      filesTotal: { content: "Archivos" },
      complete: { text: "Todo revisado" },
      note: { content: "Estado" },
      file: { content: "Archivo" },
      read: { text: "Leído" },
      reason: { content: "Motivo" },
      finding: { content: "Resultado" },
    },
    errors: {
      onlyInChat: "Los archivos solo se pueden revisar en un chat.",
      notCounted: "Esta carpeta no se cuenta. Elige /, /memories, /documents, /skills, /favorites o /tasks.",
      validation: { title: "Solicitud no válida", description: "Revisa la carpeta y los resultados" },
      network: { title: "Sin conexión", description: "Los resultados no se guardaron. Revisa tu conexión." },
      unauthorized: { title: "Inicia sesión", description: "Inicia sesión para revisar tus archivos" },
      forbidden: { title: "No permitido", description: "No puedes revisar estos archivos" },
      notFound: { title: "No encontrada", description: "Esa carpeta no existe" },
      server: { title: "Sin guardar", description: "El servidor no pudo guardar los resultados" },
      unknown: { title: "Sin guardar", description: "Ocurrió algo inesperado" },
      unsavedChanges: { title: "Cambios sin guardar", description: "Guarda o descarta antes tus cambios" },
      conflict: { title: "Conflicto", description: "Inténtalo de nuevo" },
    },
    success: { title: "Guardado", description: "Los resultados quedan en este chat" },
  },
};
