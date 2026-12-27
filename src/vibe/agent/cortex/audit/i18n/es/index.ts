import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  post: {
    title: "Revisar todos los archivos",
    titleShort: "Revisar archivos",
    description:
      "Revisa todos los archivos de una carpeta o de todo Cortex. El servidor entrega el texto de los archivos por tandas, guarda un resultado por archivo y lleva la cuenta. Envía tus resultados para recibir la siguiente tanda, hasta que no quede nada pendiente.",
    tags: { cortex: "Cortex" },
    status: { loading: "Revisando...", done: "Revisado" },
    fields: {
      path: {
        label: "Carpeta",
        description:
          "Carpeta que se revisa. / abarca recuerdos, documentos, skills, favoritos y tareas. Déjala vacía para seguir con la revisión abierta.",
      },
      findings: {
        label: "Resultados",
        description:
          'Una entrada por archivo revisado. status: "finding" con lo que has encontrado, o "clean" si no hay nada que señalar.',
      },
      findingsFrom: {
        label: "Resultados desde el número",
        description: "Leer los resultados guardados desde esta posición.",
      },
      restart: {
        label: "Empezar de nuevo",
        description:
          "Descartar los resultados anteriores y revisar todo otra vez.",
      },
    },
    state: {
      complete: "Los {{total}} archivos están revisados.",
      open: "{{done}} de {{total}} archivos revisados. Pendientes: {{open}}.",
    },
    view: {
      complete: "Los {{total}} archivos están revisados",
      open: "{{done}} de {{total}} archivos revisados",
      findings: "Hallazgos",
      findingsOfStep: "Encontrado en este paso",
      noFindings: "No se encontró nada.",
      notChecked: "Sin revisar",
      more: "y {{count}} más",
    },
    rejected: {
      empty:
        'Un hallazgo necesita un texto. Si no hay nada que señalar, envía status "clean".',
      partly: "Leído solo en parte. Lee antes el resto.",
      changed: "El archivo cambió después de leerlo. Léelo otra vez.",
      unread: "Todavía no se ha leído en este chat.",
      missing: "Ese archivo no existe en esta carpeta.",
      unreadable: "No se pudo leer el archivo.",
    },
    next: {
      check:
        'Revisa los archivos de abajo y llama a {{call}}: una entrada para cada archivo, status "finding" con tu texto o status "clean" si no hay nada que señalar. La respuesta trae los siguientes archivos. Un archivo con page.next continúa en la próxima llamada; envía su resultado cuando lo tengas entero.',
      owed: 'Ya tienes el texto de estos archivos. Falta solo esto: {{call}}, una entrada para cada archivo, status "finding" con tu texto o status "clean" si no hay nada que señalar. Si ya no tienes un texto a la vista, léelo otra vez con {{read}}.',
      complete:
        "Todos los archivos están revisados. Responde ahora al usuario: qué has encontrado y qué se deduce de ello. El usuario puede abrir la revisión en el chat y ver cada hallazgo.",
      unreadable:
        "Los archivos que quedan no se pueden leer. Dile al usuario cuáles son y responde con lo que tienes.",
    },
    response: {
      filesDone: { content: "Revisados" },
      filesTotal: { content: "Archivos" },
      complete: { text: "Todo revisado" },
      note: { content: "Estado" },
      next: { content: "Siguiente paso" },
      content: { content: "Texto" },
      file: { content: "Archivo" },
      read: { text: "Leído" },
      reason: { content: "Motivo" },
      finding: { content: "Resultado" },
    },
    errors: {
      onlyInChat: "Los archivos solo se pueden revisar en un chat.",
      notCounted:
        "Esta carpeta no se cuenta. Elige /, /memories, /documents, /skills, /favorites o /tasks.",
      validation: {
        title: "Solicitud no válida",
        description: "Revisa la carpeta y los resultados",
      },
      network: {
        title: "Sin conexión",
        description: "Los resultados no se guardaron. Revisa tu conexión.",
      },
      unauthorized: {
        title: "Inicia sesión",
        description: "Inicia sesión para revisar tus archivos",
      },
      forbidden: {
        title: "No permitido",
        description: "No puedes revisar estos archivos",
      },
      notFound: {
        title: "No encontrada",
        description: "Esa carpeta no existe",
      },
      server: {
        title: "Sin guardar",
        description: "El servidor no pudo guardar los resultados",
      },
      unknown: { title: "Sin guardar", description: "Ocurrió algo inesperado" },
      unsavedChanges: {
        title: "Cambios sin guardar",
        description: "Guarda o descarta antes tus cambios",
      },
      conflict: { title: "Conflicto", description: "Inténtalo de nuevo" },
    },
    success: {
      title: "Guardado",
      description: "Los resultados quedan en este chat",
    },
  },
};
