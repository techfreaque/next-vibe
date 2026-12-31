import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  title: "Alertas",
  description:
    "Qué falla ahora, por qué y qué hacer. Los casos resueltos se quedan aquí con su historial.",
  empty: "No hay alertas",
  fields: {
    state: "Estado",
    kind: "Tema",
    id: "ID del caso",
    limit: "Cantidad",
  },
  enums: {
    kind: {
      freePool: "Créditos gratis",
    },
    state: {
      open: "Abierto",
      solved: "Resuelto",
    },
    event: {
      opened: "Empezó",
      worse: "Empeoró",
      newCause: "Causa nueva",
      solved: "Resuelto",
    },
  },
  mail: {
    normal: "lo normal: {{value}}",
    cause: "Causa más probable",
    steps: "Qué hacer",
    done: "Ya hecho: {{step}}",
    undo: "Para deshacerlo: {{how}}",
    ifNothing: "Si nadie hace nada",
    next: "Próximo correo",
    nextOpen: "Solo si empeora, aparece otra causa o se resuelve.",
    nextSolved: "Ninguno. El caso está cerrado.",
  },
  widget: {
    history: "Historial",
    details: "Detalles",
  },
  errors: {
    validation: {
      title: "Revise los datos",
      description: "Uno de los filtros tiene un valor que no existe.",
    },
    network: {
      title: "Sin conexión",
      description: "No se pudieron cargar las alertas. Inténtelo de nuevo.",
    },
    access: {
      title: "Sin acceso",
      description: "Solo los administradores ven las alertas.",
    },
    server: {
      title: "No se pudieron cargar las alertas",
      description: "Inténtelo de nuevo en un momento.",
    },
  },
};
