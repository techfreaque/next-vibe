import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  category: "Usuarios",

  roles: {
    widget: {
      added: "Función concedida: {{role}}",
      removed: "Has quitado el rol {{role}}",
      removeWarning:
        "El usuario pierde todos los permisos que este rol otorga en su próxima solicitud.",
      addHint: "Efectúa la próxima solicitud del usuario.",
    },
    post: {
      title: "Asignar rol de usuario",
      titleShort: "Add Role",
      description: "Asigna un rol a una cuenta de usuario",
      container: {
        title: "Add Role",
        description: "Elige el rol que quieres asignar a este usuario",
      },
      id: {
        label: "Usuario",
        description: "ID único del usuario al que quieres asignar el rol",
        placeholder: "Introduce el ID del usuario...",
      },
      role: {
        label: "Función",
        description: "Función de otorgar al usuario",
        placeholder: "Elige un rol...",
      },
      submit: {
        label: "Add Role",
      },
      response: {
        roleId: {
          content: "Función de asignación ID",
        },
        userId: {
          content: "Usuario ID",
        },
        assignedRole: {
          content: "Función asignada",
        },
      },
      errors: {
        unauthorized: {
          title: "Se requiere autenticación",
          description:
            "Debes iniciar sesión para administrar los roles de usuario",
        },
        validation: {
          title: "Validación fallida",
          description: "Introduce un ID de usuario válido y elige un rol",
        },
        forbidden: {
          title: "Access Forbidden",
          description:
            "Necesitas el rol de administrador para gestionar los roles de usuario",
        },
        notFound: {
          title: "Usuario No encontrado",
          description: "El usuario especificado no pudo ser encontrado",
          detail: "No se ha encontrado ningún usuario con ID {{userId}}.",
        },
        conflict: {
          title: "Función ya asignada",
          description: "Este usuario ya tiene ese rol",
        },
        network: {
          title: "Error de red",
          description: "Incapaz de conectarse al servidor",
        },
        unsavedChanges: {
          title: "Cambios sin guardar",
          description: "Perderás los cambios que no hayas guardado",
        },
        server: {
          title: "Error del servidor",
          description: "El servidor no pudo asignar el rol",
          detail: "No se pudo asignar el rol {{role}} al usuario {{userId}}.",
        },
        unknown: {
          title: "Error desconocido",
          description: "Error inesperado al asignar el rol",
        },
      },
      success: {
        title: "Papel añadido",
        description: "Has asignado el rol al usuario",
      },
    },
    delete: {
      title: "Quitar rol de usuario",
      titleShort: "Quitar rol",
      description: "Quita un rol de una cuenta de usuario",
      container: {
        title: "Quitar rol",
        description: "Elige el rol que quieres quitarle a este usuario",
      },
      id: {
        label: "Usuario",
        description: "ID único del usuario al que quieres quitarle el rol",
        placeholder: "Introduce el ID del usuario...",
      },
      role: {
        label: "Función",
        description: "Rol que quieres quitarle al usuario",
        placeholder: "Elige un rol...",
      },
      submit: {
        label: "Quitar rol",
      },
      response: {
        success: {
          content: "Papel eliminado",
        },
      },
      errors: {
        unauthorized: {
          title: "Se requiere autenticación",
          description:
            "Debes iniciar sesión para administrar los roles de usuario",
        },
        validation: {
          title: "Validación fallida",
          description: "Introduce un ID de usuario válido y elige un rol",
        },
        forbidden: {
          title: "Access Forbidden",
          description:
            "Necesitas el rol de administrador para gestionar los roles de usuario",
        },
        notFound: {
          title: "Usuario No encontrado",
          description: "El usuario especificado no pudo ser encontrado",
          detail: "No se ha encontrado ningún usuario con ID {{userId}}.",
        },
        conflict: {
          title: "Conflicto de error",
          description:
            "Incapaz de eliminar la función debida a las dependencias existentes",
        },
        network: {
          title: "Error de red",
          description: "Incapaz de conectarse al servidor",
        },
        unsavedChanges: {
          title: "Cambios sin guardar",
          description: "Perderás los cambios que no hayas guardado",
        },
        server: {
          title: "Error del servidor",
          description: "El servidor no pudo quitar el rol",
          detail: "No se pudo quitar el rol {{role}} al usuario {{userId}}.",
        },
        unknown: {
          title: "Error desconocido",
          description: "Error inesperado al quitar el rol",
        },
      },
      success: {
        title: "Papel eliminado",
        description: "Has quitado el rol al usuario",
      },
    },
  },
  enums: {
    userRole: {
      public: "Público",
      customer: "Cliente",
      partnerAdmin: "Administrador del socio",
      partnerEmployee: "Empleado del socio",
      admin: "Administrador",
      cliOff: "CLI desactivada",
      cliAuthBypass: "CLI sin autenticación",
      aiToolOff: "Herramienta de IA desactivada",
      aiAsksFirst: "La IA pregunta primero",
      webOff: "Web desactivada",
      mcpOff: "MCP desactivado",
      mcpVisible: "Visible en MCP",
      productionOff: "Desactivado en producción",
      skillOff: "Habilidad desactivada",
    },
  },
};
