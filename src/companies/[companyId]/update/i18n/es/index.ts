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
    update: "Actualización",
    management: "Gestión",
  },
  patch: {
    logo: {
      label: "Logotipo",
      description:
        "Aparece en tus facturas, abonos y presupuestos. PNG, JPG, WebP o SVG.",
      remove: "Quitar logotipo",
      removed: "El logotipo se quitará al guardar.",
      notReadable:
        "No podemos leer este archivo como imagen. Elige PNG, JPG, WebP o SVG.",
    },
    title: "Editar empresa",
    titleShort: "Editar empresa",
    description:
      "Nombre, dirección, números fiscales y logotipo de tu empresa. Pueden cambiarlos propietarios y administradores.",
    companyId: {
      label: "ID de empresa",
      description: "Empresa que quieres editar.",
    },
    name: {
      label: "Nombre de la empresa",
      description: "Razón social de la empresa.",
      placeholder: "Acme GmbH",
    },
    type: {
      label: "¿A quién vendes?",
      description: "Modelo de negocio",
      placeholder: "Elige un tipo",
    },
    vatNumber: {
      label: "NIF-IVA",
      description:
        "Número de identificación a efectos del IVA, con el prefijo del país si corresponde.",
      placeholder: "DE123456789",
    },
    sections: {
      additional: "Más datos de la empresa",
      identity: "Datos legales y fiscales",
      address: "Dirección fiscal",
      contact: "Datos de contacto",
    },
    taxId: {
      label: "NIF o número fiscal",
      description: "Número de identificación fiscal nacional",
      placeholder: "B12345678",
    },
    registrationNumber: {
      label: "Número de registro",
      description: "Número del registro mercantil",
      placeholder: "RM 12345",
    },
    fiscalYearStart: {
      label: "Inicio del ejercicio fiscal",
      description: "Primer mes del ejercicio contable",
      placeholder: "Enero",
    },
    addressLine1: {
      label: "Calle y número",
      description: "Dirección fiscal para facturas y declaraciones",
      placeholder: "",
    },
    addressLine2: {
      label: "Línea de dirección 2",
      description: "Piso, puerta o detalle adicional",
      placeholder: "",
    },
    postalCode: {
      label: "Código postal",
      description: "Código postal",
      placeholder: "",
    },
    city: {
      label: "Ciudad",
      description: "Ciudad o localidad",
      placeholder: "",
    },
    region: {
      label: "Provincia o región",
      description: "Provincia, estado o comunidad autónoma",
      placeholder: "",
    },
    country: {
      label: "País",
      description: "País de inscripción",
      placeholder: "Selecciona un país",
    },
    currency: {
      label: "Moneda por defecto",
      description: "Moneda habitual de facturación.",
      placeholder: "EUR",
    },
    email: {
      label: "Correo de la empresa",
      description: "Dirección de correo principal de la empresa.",
      placeholder: "contact@company.com",
    },
    phone: {
      label: "Teléfono de la empresa",
      description: "Número de teléfono principal de la empresa.",
      placeholder: "+43 1 234 5678",
    },
    website: {
      label: "Sitio web",
      description: "Dirección web de la empresa.",
      placeholder: "https://company.com",
    },
    errors: {
      validation: {
        title: "Error de validación",
        description: "Revisa el formulario e inténtalo de nuevo",
      },
      unauthorized: {
        title: "Inicia sesión",
        description: "Inicia sesión para actualizar los datos de la empresa",
      },
      forbidden: {
        title: "Acceso denegado",
        description:
          "Solo los propietarios y administradores pueden editar los datos de la empresa.",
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
      title: "Empresa actualizada",
      description: "Se han guardado los datos de la empresa.",
    },
    response: {
      id: "ID de empresa",
      name: "Nombre de la empresa",
    },
    widget: {
      next: "Se han guardado los cambios de {{name}}. Puedes revisarlos o crear una factura.",
      back: "Atrás",
      successLabel: "Empresa actualizada",
      viewCompany: "Ver empresa",
    },
  },
};
