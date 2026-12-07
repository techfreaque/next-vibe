import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  post: {
    title: "Deshacer cambio en archivo",
    titleShort: "Deshacer cambio",
    description:
      "Deshace un cortex-edit o cortex-write: el archivo vuelve a la versión de justo antes de ese cambio. Pasa la revisionId del resultado de esa edición. Si el archivo cambió otra vez después, la llamada se detiene con un conflicto; pon force en true para restaurar igualmente la versión anterior y descartar los cambios posteriores.",
    dynamicTitle: "{{path}} restaurado",
    status: {
      loading: "Deshaciendo...",
      done: "Deshecho",
    },
    tags: {
      cortex: "Cortex",
    },
    fields: {
      revisionId: {
        label: "Revisión",
        description: "revisionId del resultado de cortex-edit o cortex-write",
      },
      force: {
        label: "Sobrescribir cambios posteriores",
        description:
          "Restaurar la versión anterior aunque el archivo haya cambiado después de esa edición",
      },
    },
    submitButton: {
      label: "Deshacer",
      loadingText: "Deshaciendo...",
    },
    response: {
      path: { content: "Ruta" },
      changed: { text: "Restaurado" },
      forced: { text: "Cambios posteriores sobrescritos" },
      size: { text: "Tamaño" },
      updatedAt: { content: "Actualizado" },
      newRevisionId: { content: "Revisión para deshacer" },
      diff: { content: "Qué cambió" },
    },
    errors: {
      validation: {
        title: "Datos no válidos",
        description: "Indica una revisionId de un resultado de edición",
      },
      network: {
        title: "Sin conexión",
        description: "No se puede conectar al servidor",
      },
      unauthorized: {
        title: "Sin sesión",
        description: "Inicia sesión primero",
      },
      forbidden: {
        title: "Sin acceso",
        description: "No puedes cambiar este archivo",
      },
      notFound: {
        title: "Revisión no encontrada",
        description: "El historial de este cambio ya no se guarda",
      },
      revisionNotFound:
        "El historial de este cambio ya no se guarda. Solo conservamos los últimos {{perFile}} cambios de cada archivo.",
      server: {
        title: "Error del servidor",
        description: "No se pudo deshacer",
      },
      unknown: { title: "Error", description: "Algo salió mal" },
      unsavedChanges: {
        title: "Cambios sin guardar",
        description: "Guarda o descarta primero",
      },
      conflict: {
        title: "El archivo cambió entretanto",
        description: "El archivo cambió después de esta edición",
      },
      changedSince:
        "{{path}} cambió después de esta edición. Deshacer ahora también borra esos cambios posteriores. Vuelve a llamar con force: true para restaurar igualmente la versión anterior.",
      fileGone:
        "{{path}} se borró o se movió después de esta edición. Vuelve a llamar con force: true para recrearlo con el contenido anterior.",
    },
    success: {
      title: "Deshecho",
      description: "El archivo volvió a la versión anterior al cambio",
    },
    widget: {
      showAll: "Ver el diff completo ({{count}})",
      showLess: "Ver menos",
      truncated: "Diff recortado. El resto está en el archivo.",
      noLineChanges: "Ninguna línea cambió",
      revert: "Deshacer este cambio",
      reverting: "Deshaciendo...",
      reverted: "Hecho. El archivo volvió a como estaba antes de este cambio.",
      revertedForced:
        "Hecho. La versión anterior reemplazó los cambios posteriores.",
      alreadyReverted:
        "Nada que deshacer. El archivo ya está como antes de este cambio.",
      conflictTitle: "El archivo cambió después de esta edición",
      conflictDescription:
        "Restaurar la versión anterior también tira todo lo que se cambió después.",
      restoreAnyway: "Restaurar igualmente la versión anterior",
      confirmTitle: "¿Sobrescribir los cambios posteriores?",
      confirmDescription:
        "{{path}} vuelve a como estaba antes de esta edición. Lo que cambió después se pierde, salvo que deshagas esta restauración.",
      confirmCancel: "Mantener el archivo actual",
      confirmProceed: "Restaurar igualmente",
      undoRevert: "Deshacer la restauración",
      cliHint: "Deshacer: vibe cortex-revert --revisionId={{revisionId}}",
    },
  },
};
