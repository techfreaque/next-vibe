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
    list: "Lista",
  },
  get: {
    title: "Empresas",
    titleShort: "Directorio de empresas",
    description:
      "Consulta las empresas a las que perteneces. Los administradores de la plataforma tienen acceso al directorio completo.",
    includeAll: {
      label: "Todas las empresas",
      description:
        "Incluye empresas a las que no perteneces. Solo para administradores de la plataforma.",
    },
    page: {
      label: "Página",
      description: "Número de página, a partir de 1.",
    },
    pageSize: {
      label: "Por página",
      description: "Resultados por página (max 100)",
    },
    errors: {
      validation: {
        title: "Error de validación",
        description: "Solicitud inválida",
      },
      unauthorized: {
        title: "Inicia sesión",
        description: "Inicia sesión para ver tus empresas",
      },
      forbidden: {
        title: "Acceso denegado",
        description: "Acceso denegado",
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
        title: "No encontrado",
        description: "No se ha encontrado ninguna empresa.",
      },
      unsavedChanges: {
        title: "Cambios sin guardar",
        description: "Tienes cambios sin guardar",
      },
    },
    success: {
      title: "Empresas cargadas",
      description: "Ya puedes consultar la lista de empresas.",
    },
    widget: {
      noMembership: "Sin acceso como miembro",
      title: "Empresas",
      create: "Nueva empresa",
      previous: "Anterior",
      next: "Siguiente",
      inactive: "Inactiva",
      searchPlaceholder: "Filtrar empresas por nombre, país o moneda...",
      selectedWorkspace: "Activa",
      empty: {
        title: "Todavía no hay ninguna empresa",
        hint: "Crea una empresa para empezar a gestionar tu contabilidad, tus facturas y tu equipo.",
      },
    },
    response: {
      total: "Total",
      id: "ID",
      name: "Nombre",
      type: "Tipo",
      role: "Tu rol",
      isActive: "Activa",
      country: "País",
      currency: "Moneda",
    },
  },
};
