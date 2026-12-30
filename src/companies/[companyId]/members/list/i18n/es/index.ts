import { translations as companyTranslations } from "@/companies/i18n/es";

import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  enums: {
    companyType: companyTranslations.enums.companyType,
    companyMemberRole: companyTranslations.enums.companyMemberRole,
  },
  tags: {
    companies: "Empresas",
    members: "Miembros",
    list: "Lista",
  },
  record: {
    title: "Miembro del equipo",
    description: "Consulta el rol y el acceso de este miembro.",
    notFound: "No se encontró al miembro",
  },
  get: {
    search: "Nombre o parte del correo electrónico",
    title: "Accesos a la empresa",
    titleShort: "Accesos a la empresa",
    description: "Listar a todos los miembros de esta empresa",
    companyId: {
      label: "ID de empresa",
      description: "Empresa cuyos miembros quieres consultar.",
    },
    errors: {
      validation: {
        title: "Error de validación",
        description: "El ID de empresa no es válido.",
      },
      unauthorized: {
        title: "Inicia sesión",
        description: "Inicia sesión para ver a los miembros de la empresa",
      },
      forbidden: {
        title: "Acceso denegado",
        description: "No eres miembro de esta empresa",
      },
      conflict: {
        title: "Conflicto",
        description: "Conflicto de datos",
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
        title: "Empresa no encontrada",
        description: "Esta empresa no existe.",
      },
      unsavedChanges: {
        title: "Cambios sin guardar",
        description: "Tienes cambios sin guardar",
      },
    },
    success: {
      title: "Miembros cargados",
      description: "Lista de miembros recuperada",
    },
    response: {
      id: "ID de miembro",
      userId: "ID de usuario",
      email: "Correo electrónico",
      name: "Nombre",
      role: "Función",
      isActive: "Activo",
      joinedAt: "Fecha de incorporación",
    },
    widget: {
      title: "Accesos a la empresa",
      invite: "Dar acceso",
      updateRole: "Cambiar acceso",
      remove: "Quitar acceso",
      active: "Activo",
      inactive: "Inactivo",
      empty: {
        title: "Todavía no hay miembros del equipo",
        hint: "Invita a tu equipo a colaborar en la contabilidad y la gestión de la empresa.",
      },
    },
  },
  personAccess: {
    title: "Permisos",
    books: "Ver los libros",
    booksHint: "Puede consultar los registros de ingresos y gastos.",
    otherAreas: "Otras áreas de la empresa",
    noAccess: "Sin acceso",
    grant: "Dar acceso",
    revoke: "Retirar acceso",
    granted: "{{email}} ya puede consultar los libros.",
    revoked: "{{email}} ya no tiene acceso a los libros.",
    failed:
      "No se pudo confirmar el cambio para {{email}}. Revisa el acceso y vuelve a intentarlo.",
    check: "Comprobar el acceso",
    team: "Ver el equipo",
    more: "Gestionar todos los accesos",
    loading: "Cargando acceso…",
    loadFailed: "No se pudo cargar el acceso.",
    retry: "Volver a intentar",
  },
};
