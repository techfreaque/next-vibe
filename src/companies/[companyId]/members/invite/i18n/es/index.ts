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
    invite: "Invitar",
  },
  post: {
    title: "Dar acceso",
    titleShort: "Dar acceso",
    description:
      "Usa el correo con el que tu compañero inicia sesión. ¿Aún no tiene cuenta? Tras enviar el formulario recibirás el enlace de registro para dárselo. No enviamos ningún correo.",
    companyId: {
      label: "ID de empresa",
      description: "Empresa a la que quieres invitar a la persona.",
    },
    email: {
      required: "Escribe el correo de la persona, como name@example.com.",
      label: "Correo electrónico",
      description:
        "Correo de la cuenta de la persona a la que quieres invitar.",
      placeholder: "colleague@company.com",
    },
    role: {
      label: "Rol",
      description: "Permisos que tendrá el nuevo miembro en la empresa.",
      placeholder: "Elige un rol",
    },
    errors: {
      validation: {
        title: "Error de validación",
        description: "Revisa el correo electrónico y prueba de nuevo",
      },
      unauthorized: {
        title: "Inicia sesión",
        description: "Inicia sesión para invitar a miembros",
      },
      forbidden: {
        title: "Acceso denegado",
        description:
          "Solo los propietarios y administradores pueden invitar a nuevos miembros.",
      },
      conflict: {
        title: "Ya es miembro",
        description:
          "Esta dirección ya tiene acceso. Búscala en la lista del equipo para cambiarlo.",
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
        title: "Usuario no encontrado",
        description: "No hay ninguna cuenta con este correo.",
      },
      unsavedChanges: {
        title: "Cambios sin guardar",
        description: "Tienes cambios sin guardar",
      },
    },
    success: {
      title: "Invitación procesada",
      description:
        "Si ya hay una cuenta con ese correo, la persona se ha añadido al equipo. Si aún no tiene cuenta, pídele que se registre con esa dirección y vuelve a invitarla.",
    },
    response: {
      email: "Correo",
      role: "Rol",
    },
    widget: {
      notInTeam: "Aún sin acceso",
      notInTeamHint:
        "{{email}} aún no está en el equipo. Envíale el enlace y, cuando se registre con esta dirección, dale acceso aquí otra vez.",
      copySignup: "Copiar enlace de registro",
      signupCopied: "Enlace copiado",
      checkAccess: "Comprobar acceso",
      granted: "Acceso concedido",
      grantedHint: "{{person}} ya tiene acceso a la empresa como {{role}}.",
      back: "Volver a miembros",
      invited: "Invitación procesada",
      invitedHint:
        "Si ya hay una cuenta con {{email}}, la persona se ha añadido al equipo. Si aún no tiene cuenta, pídele que se registre con esa dirección y vuelve a invitarla.",
    },
  },
};
