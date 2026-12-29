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
      viewer: "Viewer",
    },
  },
  tags: {
    companies: "Empresas",
    members: "Miembros",
    invite: "Invitar",
  },
  post: {
    title: "Invitar Miembro",
    titleShort: "Invitar Miembro",
    description: "Invitar a un usuario registrado a la empresa por email",
    companyId: {
      label: "Company ID",
      description: "La empresa para invitar al usuario a",
    },
    email: {
      label: "Correo electrónico",
      description: "Email del usuario registrado para invitar",
      placeholder: "colleague@company.com",
    },
    role: {
      label: "Función",
      description: "Función de asignar al nuevo miembro",
      placeholder: "Seleccionar el papel",
    },
    errors: {
      validation: {
        title: "Error de validación",
        description: "Revisa el correo electrónico y prueba de nuevo",
      },
      unauthorized: {
        title: "No se registró",
        description: "Inicia sesión para invitar a miembros",
      },
      forbidden: {
        title: "Acceso denegado",
        description:
          "Función de administrador o propietario requerida para invitar a miembros",
      },
      conflict: {
        title: "Ya es miembro",
        description: "Este usuario ya es miembro de la empresa",
      },
      server: {
        title: "Error del servidor",
        description: "Algo salió mal. inténtalo de nuevo",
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
        title: "Usuario No encontrado",
        description:
          "No se ha encontrado ningún usuario registrado en este correo electrónico",
      },
      unsavedChanges: {
        title: "Cambios sin guardar",
        description: "Tienes cambios sin guardar",
      },
    },
    success: {
      title: "Invitación procesada",
      description:
        "Si el correo tiene cuenta, esa persona ya es miembro. ¿Aún no tiene cuenta? Pídele que se registre con ese correo y vuelve a invitarla.",
    },
    response: {
      email: "Correo",
      role: "Función",
    },
    widget: {
      back: "Volver a los Miembros",
      invited: "Invitación procesada",
      invitedHint:
        "Si {{email}} tiene cuenta, esa persona ya es miembro. ¿Aún no tiene cuenta? Pídele que se registre con este correo y vuelve a invitarla.",
    },
  },
};
