import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  post: {
    title: "Ver un cambio antes de aplicarlo",
    titleShort: "Vista previa",
    description:
      "Muestra qué cambiaría en un archivo de Cortex al editarlo, reescribirlo, borrarlo o moverlo. No cambia nada.",
    tags: { cortex: "Cortex" },
    status: { loading: "Cargando vista previa...", done: "Vista previa lista" },
    fields: {
      change: { label: "Cambio" },
      path: {
        label: "Ruta",
        description:
          "Para comprobar un borrado, introduce una ruta o un enlace de Cortex, o la URL de una copia guardada.",
      },
      to: { label: "Ruta nueva" },
      find: { label: "Texto que se sustituye" },
      replace: { label: "Texto nuevo" },
      replaceAll: { label: "Cambiar todos los sitios" },
      content: { label: "Texto nuevo del archivo" },
      recursive: { label: "Incluir el contenido de la carpeta" },
      instanceId: { label: "Instancia" },
      threadId: { label: "Chat" },
    },
    response: {
      eligibility: { content: "Permiso de borrado" },
      path: { content: "Ruta" },
      files: { content: "Archivos" },
      fileCount: { content: "Número de archivos" },
      isNew: { content: "Archivo nuevo" },
      diff: { content: "Cambios" },
      instance: { content: "Instancia" },
      problem: { content: "Por qué no cambiaría nada" },
    },
    modes: {
      edit: "Editar",
      write: "Escribir",
      delete: "Borrar",
      move: "Mover",
    },
    submit: "Ver el cambio",
    widget: {
      onInstance: "En {{instance}}",
      newFile: "Archivo nuevo",
      unchanged: "El texto se queda como está.",
      deleteCount: "Archivos que se borrarán: {{count}}",
      moveCount: "Archivos que se moverán: {{count}}",
      showAll: "Mostrar todo ({{count}})",
      showLess: "Mostrar menos",
      more: "Hay {{count}} más que no aparecen aquí.",
      adjust: "Ajustar",
      hide: "Ocultar campos",
      failed:
        "No se pudo cargar la vista previa. Los campos de abajo muestran lo que se pidió.",
    },
    eligibility: {
      eligible: "Se puede mover a la papelera.",
      confirmationRequired: "Debes confirmar el borrado.",
      confirmationUnavailable:
        "Hay que confirmar el borrado, pero esta solicitud no puede pedir confirmación.",
      blocked: "La protección impide el borrado desde esta solicitud.",
      needsProposal: "El asistente debe proponer el borrado primero.",
    },
    protection: {
      confirm: "Los asistentes necesitan confirmación para borrar {{path}}.",
      block: "Los asistentes no pueden borrar {{path}}.",
    },
    problems: {
      invalidPath:
        "Introduce una ruta de Cortex válida o una referencia a una copia guardada.",
      root: "Esta carpeta raíz se conserva. Puedes borrar lo que contiene.",
      readOnly: "Esta ubicación es de solo lectura.",
      alreadyDeleted:
        "Este elemento ya está en la papelera o se ha borrado definitivamente.",
      ambiguousMedia:
        "Varios archivos de Cortex apuntan a este medio. Usa la ruta exacta de la copia que quieres borrar.",
      mount:
        "Comprueba el elemento en su ubicación. Esta vista previa cubre los documentos y recuerdos de Cortex.",
      unreachable:
        "El archivo está en {{instance}} y esa instancia no ha mostrado su contenido. Aquí no se puede ver el cambio. Si lo apruebas, se hará allí igualmente.",
      missing: "Este archivo no existe. Si lo apruebas, no cambia nada.",
      noMatch:
        "El texto que se quiere sustituir no está en el archivo. Si lo apruebas, no cambia nada.",
      notUnique:
        "El texto que hay que cambiar aparece varias veces en el archivo. Si lo apruebas, no cambia nada.",
      needsRecursive:
        "Es una carpeta y su contenido no está incluido. Si lo apruebas, no se borra nada.",
      targetTaken:
        "Ya hay algo en el sitio nuevo. Si lo apruebas, no se mueve nada.",
    },
    errors: {
      validation: {
        title: "Error de validación",
        description: "No se pudo cargar la vista previa.",
      },
      network: {
        title: "Error de red",
        description: "No se pudo cargar la vista previa.",
      },
      unauthorized: {
        title: "No autorizado",
        description: "No se pudo cargar la vista previa.",
      },
      forbidden: {
        title: "Prohibido",
        description: "No se pudo cargar la vista previa.",
      },
      notFound: {
        title: "No encontrado",
        description: "No se pudo cargar la vista previa.",
      },
      server: {
        title: "Error del servidor",
        description: "No se pudo cargar la vista previa.",
      },
      unknown: {
        title: "Error desconocido",
        description: "No se pudo cargar la vista previa.",
      },
      unsavedChanges: {
        title: "Cambios sin guardar",
        description: "No se pudo cargar la vista previa.",
      },
      conflict: {
        title: "Conflicto",
        description: "No se pudo cargar la vista previa.",
      },
    },
    success: {
      title: "Vista previa lista",
      description: "No se ha cambiado nada",
    },
  },
};
