import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  get: {
    title: "Canon narrativo",
    description:
      "Consulta el canon actual, el registro de historias y los cambios del proyecto.",
  },
  post: {
    title: "Proponer el cierre de una historia",
    description:
      "Guarda un resumen con su fuente y los cambios pendientes de revisión.",
  },
  patch: {
    title: "Revisar cambios del canon",
    description:
      "Aplica los cambios seleccionados o deshaz un conjunto desde el historial.",
  },
  fields: {
    folder: "Carpeta del proyecto",
    page: "Página",
    thread: "Historia original",
    message: "Mensaje original",
    detail: "Nivel de detalle",
    retention: "Conservación del resumen",
    summary: "Resumen de la historia",
    changes: "Cambios propuestos",
    decision: "Decisión de revisión",
    story: "Registro de la historia",
    events: "Historial del canon",
    entries: "Canon actual",
    sources: "Historias originales",
  },
  ui: {
    labelWithDetail: "{{label}} · {{detail}}",
    next: "Página siguiente",
    previous: "Página anterior",
    close: "Cerrar una historia",
    source: "Abrir la historia original",
    selectSource: "Elige una historia",
    key: "Entrada del canon",
    afterInput: "Nuevo texto del canon",
    remove: "Eliminar del canon",
    add: "Añadir cambio",
    discard: "Descartar cambio",
    save: "Guardar propuesta",
    apply: "Aplicar cambios seleccionados",
    finish: "Terminar la revisión",
    undo: "Deshacer estos cambios",
    confirmUndo: "Confirmar que quieres deshacerlos",
    back: "Volver",
    pending: "Pendiente de revisión",
    reviewed: "Revisado",
    reversal: "Reversión",
    emptyStories: "Todavía no hay historias cerradas.",
    emptyEntries: "Todavía no hay entradas en el canon.",
    emptyEvents: "Todavía no hay cambios en el canon.",
    before: "Antes",
    after: "Después",
    none: "Sin entrada",
    summaryDiscarded: "Resumen borrado tras la revisión.",
    loading: "Cargando el canon narrativo…",
    selectChanges: "Selecciona los cambios propuestos que quieras aplicar.",
    publish:
      "Los cambios seleccionados serán visibles para quienes tengan acceso al proyecto.",
    stories: "Registro de historias",
    saved: "Canon narrativo actualizado.",
  },
  kind: {
    character: "Personaje",
    relationship: "Relación",
    world: "Mundo",
    timeline: "Cronología",
  },
  detail: {
    brief: "Breve",
    detailed: "Detallado",
  },
  retention: {
    keep: "Conservar el resumen",
    reviewOnly: "Borrar el resumen tras la revisión",
  },
  errors: {
    missing: "No se encontró el proyecto o el registro.",
    source:
      "Elige una historia tuya del proyecto que tenga una respuesta escrita.",
    denied: "Solo los responsables del proyecto pueden cambiar el canon.",
    invalid:
      "Revisa la longitud del resumen, los nombres y los cambios seleccionados.",
    conflict:
      "El canon o la revisión han cambiado. Vuelve a abrir el registro.",
    failed: "No se pudo guardar o cargar el canon narrativo.",
  },
};
