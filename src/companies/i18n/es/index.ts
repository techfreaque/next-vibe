import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  category: "Empresas",
  tags: {
    companies: "Empresas",
    create: "Crear",
    list: "Lista",
    get: "Consultar",
    update: "Actualización",
    members: "Miembros",
    invite: "Invitar",
    management: "Gestión",
  },
  endpointCategories: {
    companies: "Empresas",
    companyManagement: "Administración de empresas",
    companyMembers: "Miembros de la empresa",
  },
  roleHelp: {
    compare: "Comparar todos los roles",
    owner: "Puede hacerlo todo, cambiar roles y nombrar a otros propietarios.",
    admin:
      "Dirige la empresa contigo: ajustes, accesos y aprobaciones, además de todo lo que permiten los roles siguientes.",
    accountant:
      "Lleva la contabilidad: facturas, facturas de proveedor, banco y asientos, además del trabajo diario de un miembro.",
    member:
      "Hace el trabajo diario: contactos, ventas, compras, almacén y caja. También puede consultar la contabilidad.",
    viewer:
      "Consulta la contabilidad, las compras, el almacén y las oportunidades de venta, y abre el perfil de la empresa. No puede cambiar nada.",
    booksViewer:
      "Consulta la contabilidad e informes como la cuenta de resultados y el balance. No abre el perfil de la empresa ni cambia nada.",
  },
  enums: {
    companyType: {
      b2b: "Venta a empresas",
      b2c: "Venta a particulares",
      individual: "Persona física",
    },
    companyMemberRole: {
      booksViewer: "Solo consulta de libros",
      owner: "Propietario",
      admin: "Administrador",
      member: "Miembro",
      accountant: "Contable",
      viewer: "Consultar libros y actividad de la empresa",
    },
  },

  // Shared auth/repository error messages
  auth: {
    errors: {
      noAccess: {
        title:
          "No tienes acceso a esta empresa, o tu rol en ella no lo permite. Elige una de tus empresas en la lista de empresas.",
      },
      forbidden: {
        title: "Acceso denegado",
        description: "No tienes permiso para realizar esta acción",
      },
      notFound: {
        title: "Empresa no encontrada",
        description: "Esta empresa no existe.",
      },
      server: {
        title: "Error del servidor",
        description: "Algo ha fallado. Inténtalo de nuevo.",
      },
      patchNotFound: {
        title: "Empresa no encontrada",
        description: "No se encuentra la empresa que quieres editar.",
      },
      patchServer: {
        title: "Error del servidor",
        description: "No se han podido guardar los cambios en la empresa.",
      },
    },
  },

  // update-role endpoint translations
  updateRole: {
    patch: {
      title: "Cambiar el rol del miembro",
      titleShort: "Cambiar acceso",
      description:
        "Cambia el rol de un miembro. Solo puede hacerlo el propietario de la empresa.",
      companyId: { label: "ID de empresa", description: "Empresa" },
      memberId: {
        label: "ID de miembro",
        description: "Miembro cuyo rol quieres cambiar.",
      },
      role: {
        label: "Nuevo rol",
        description: "Rol que quieres asignar a este miembro.",
        placeholder: "Elige un rol",
      },
      errors: {
        validation: {
          title: "Error de validación",
          description: "Revisa los datos del formulario.",
        },
        unauthorized: {
          title: "Inicia sesión",
          description: "Inicia sesión para cambiar los roles de los miembros",
        },
        forbidden: {
          title: "Solo para el propietario",
          description:
            "Solo el propietario de la empresa puede cambiar el rol de un miembro.",
        },
        conflict: { title: "Conflicto", description: "Conflicto de datos" },
        server: {
          title: "Error del servidor",
          description: "Algo ha fallado. Inténtalo de nuevo.",
        },
        unknown: {
          title: "Error desconocido",
          description: "Ocurrió un error inesperado",
        },
        network: {
          title: "Error de red",
          description: "Comprueba tu conexión e inténtalo de nuevo",
        },
        notFound: {
          title: "Miembro no encontrado",
          description: "Este miembro no existe en la empresa",
        },
        unsavedChanges: {
          title: "Cambios sin guardar",
          description: "Tienes cambios sin guardar",
        },
      },
      success: {
        title: "Rol actualizado",
        description: "Se ha cambiado el rol del miembro.",
      },
      response: {
        memberId: "ID de miembro",
        role: "Nuevo rol",
      },
      widget: {
        back: "Volver a miembros",
        successLabel: "Rol actualizado",
        title: "Cambiar rol",
      },
    },
  },

  // remove endpoint translations
  removeMember: {
    post: {
      title: "Quitar acceso",
      titleShort: "Quitar acceso",
      description:
        "Quita el acceso de un miembro de la empresa. La empresa debe conservar al menos un propietario.",
      companyId: { label: "ID de empresa", description: "Empresa" },
      memberId: {
        label: "ID de miembro",
        description: "Persona a la que quieres quitar el acceso.",
      },
      errors: {
        validation: {
          title: "Error de validación",
          description: "Revisa los datos del formulario.",
        },
        unauthorized: {
          title: "Inicia sesión",
          description: "Inicia sesión para quitar miembros",
        },
        forbidden: {
          title: "Acceso denegado",
          description:
            "Solo un propietario o administrador puede quitar a un miembro. La empresa debe conservar al menos un propietario.",
        },
        conflict: {
          title: "Último propietario",
          description: "La empresa debe conservar al menos un propietario.",
        },
        server: {
          title: "Error del servidor",
          description: "Algo ha fallado. Inténtalo de nuevo.",
        },
        unknown: {
          title: "Error desconocido",
          description: "Ocurrió un error inesperado",
        },
        network: {
          title: "Error de red",
          description: "Comprueba tu conexión e inténtalo de nuevo",
        },
        notFound: {
          title: "Miembro no encontrado",
          description: "Este miembro no existe en la empresa",
        },
        unsavedChanges: {
          title: "Cambios sin guardar",
          description: "Tienes cambios sin guardar",
        },
      },
      success: {
        title: "Miembro eliminado",
        description:
          "La persona ya no tiene acceso a la empresa. Puedes revisarlo en la lista del equipo.",
      },
      response: {
        removedMemberId: "ID del miembro eliminado",
      },
      widget: {
        currentAccess: "Acceso actual",
        revokedHint:
          "{{person}} ya no tiene el acceso «{{role}}» en esta empresa. Consulta en la lista del equipo quién conserva el acceso.",
        back: "Volver a miembros",
        successLabel: "Acceso revocado",
        confirmTitle: "Quitar acceso?",
        confirmDescription:
          "Al confirmar, la persona pierde de inmediato el acceso a la empresa. Puedes volver a dárselo más adelante.",
        confirmButton: "Quitar acceso",
        cancelButton: "Cancelar",
      },
    },
  },
};
