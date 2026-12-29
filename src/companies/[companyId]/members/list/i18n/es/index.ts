import { translations as companyTranslations } from "@/companies/i18n/es";

import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  enums: {
    companyType: companyTranslations.enums.companyType,
    companyMemberRole: {
      owner: "Propietario",
      admin: "Administrador",
      member: "Miembro",
      accountant: "Contable",
      viewer: "Solo lectura",
    },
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
    search: "Buscar miembros del equipo",
    title: "Miembros del equipo",
    titleShort: "Miembros del equipo",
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
      title: "Miembros del equipo",
      invite: "Invitar a un miembro",
      updateRole: "Cambiar rol",
      remove: "Retirar",
      active: "Activo",
      inactive: "Inactivo",
      empty: {
        title: "Todavía no hay miembros del equipo",
        hint: "Invita a tu equipo a colaborar en la contabilidad y la gestión de la empresa.",
      },
    },
  },
};
