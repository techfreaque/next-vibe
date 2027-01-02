import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  title: "Historias importadas",
  description:
    "Sigue la indexación, busca pasajes y consulta sugerencias para el canon de historias importadas.",
  uploadDescription:
    "Elige un archivo Markdown o de texto UTF-8 de hasta 1 MiB. Introduce su nombre con la extensión.",
  indexDescription:
    "Indexa el siguiente lote de pasajes. Puedes continuar desde los archivos de conocimiento del proyecto.",
  fields: {
    folder: "Carpeta del proyecto",
    file: "Archivo de historia",
    name: "Nombre del archivo con extensión",
    page: "Página",
    query: "Buscar pasajes",
    indexed: "Pasajes ya indexados",
  },
  errors: {
    invalid:
      "El archivo no tiene texto legible. Elige un archivo UTF-8 con texto, de hasta 1 MiB.",
    invalidName:
      "El nombre debe terminar en .md, .markdown o .txt. No puede empezar por un punto ni llevar comillas, barras o dos puntos seguidos.",
    denied: "Necesitas permiso para gestionar este proyecto.",
    missing: "El proyecto o la fuente importada no está disponible.",
    changed:
      "La estructura de los pasajes ha cambiado. Elimina e importa de nuevo la fuente para reconstruir el índice.",
    failed: "No se pudo actualizar la importación.",
  },
  ui: {
    saved: "Importación actualizada.",
    back: "Volver",
    upload: "Importar historia",
    saving: "Guardando historia…",
    duplicate:
      "El proyecto ya contiene estos bytes. Se reutilizaron los pasajes indexados.",
    progress: "{{indexed}} de {{total}} pasajes indexados",
    estimate: "Coste estimado de indexación: {{credits}} créditos",
    open: "Ver fuente",
    continue: "Indexar el siguiente lote",
    indexing: "Indexando pasajes…",
    download: "Descargar original",
    passages: "Pasajes indexados",
    suggestions: "Sugerencias para el canon",
    noSuggestions:
      "No hay nuevas anotaciones para el canon en esta página. Usa líneas como Character: Iona: Cuida el faro para proponer hechos.",
    lines: "Líneas {{first}}–{{last}}",
    current: "Actual: {{value}}",
    proposed: "Propuesta: {{value}}",
    empty: "Aún no se han importado historias.",
    search: "Buscar",
    noMatches: "Ningún pasaje coincide con la búsqueda.",
    previous: "Anterior",
    next: "Siguiente",
  },
};
