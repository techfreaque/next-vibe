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
      payment: "Pagos y fraude",
      provider: "Proveedores de IA",
      finance: "Ventas y margen",
      system: "Aplicación y servidores",
      signups: "Registros y abuso",
      model: "Modelos de IA",
      apiAccess: "Cuentas de API bloqueadas",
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
    note: "Nota",
    normal: "lo normal: {{value}}",
    cause: "Causa más probable",
    causeCounted: "Causa",
    steps: "Qué hacer",
    done: "Ya hecho: {{step}}",
    undo: "Para deshacerlo: {{how}}",
    ifNothing: "Si nadie hace nada",
    next: "Próximo correo",
    nextOpen: "Solo si empeora, aparece otra causa o se resuelve.",
    nextSolved: "Ninguno. El caso está cerrado.",
  },
  close: {
    title: "Cerrar una alerta",
    description:
      "Cierra una alerta abierta cuando ya has decidido y no queda nada por hacer. La nota se guarda en el historial y va en el último correo.",
    note: "¿Qué has decidido?",
    notePlaceholder: "Revisado: es una persona real, los pagos se quedan.",
    submit: "Cerrar alerta",
    done: "Alerta cerrada",
    gone: "Esta alerta no existe o ya está cerrada.",
  },
  check: {
    title: "Revisar alertas abiertas",
    description:
      "Cierra las alertas resueltas y envía los correos que no pudieron salir.",
    closed: "Cerradas",
    waiting: "Correos en espera",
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
