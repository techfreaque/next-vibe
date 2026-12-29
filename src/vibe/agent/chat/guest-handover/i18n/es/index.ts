import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tags: { maintenance: "Mantenimiento" },
  post: {
    title: "Pasar el contenido de invitados a sus cuentas",
    titleShort: "Contenido de invitados",
    description:
      "Asigna los resultados de Create, los chats y las carpetas hechos como invitado a la cuenta con la que se registró ese visitante. Si tiene dos cuentas, no se toca nada.",
    submit: "Ejecutar",
    dryRun: "Simulación",
    dryRunHint: "Muestra lo que se movería sin cambiar nada",
    undoKeys: "Deshacer estas entradas",
    undoKeysHint:
      "Claves para deshacer de una ejecución anterior. Vuelven al invitado y no cambia nada más.",
    found: "Encontradas",
    changed: "Cambiadas",
    accounts: "Cuentas",
    rows: "Entradas",
    nothing: "No queda nada pendiente",
    nothingHint:
      "Todas las entradas de invitados con dueño claro ya están en su cuenta.",
    kindLabel: "Tipo",
    kind: { studio: "Resultado de Create", folder: "Carpeta", chat: "Chat" },
    undoKey: "Clave para deshacer",
    account: "Cuenta",
    success: "Ejecución terminada",
    errors: {
      validation: {
        title: "Revisa las claves para deshacer",
        description: "Al menos una clave no es válida.",
      },
      access: {
        title: "Sin acceso",
        description: "Solo los administradores pueden ejecutar esto.",
      },
      server: {
        title: "La ejecución falló",
        description:
          "No se cambió nada. La causa está en el registro de errores.",
      },
      network: {
        title: "Sin conexión",
        description: "Comprueba tu conexión y vuelve a ejecutarlo.",
      },
      unsavedChanges: {
        title: "Cambios sin guardar",
        description: "Tus datos aún no se han enviado.",
      },
    },
  },
};
