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
    create: "Crear",
  },
  post: {
    title: "Crear empresa",
    titleShort: "Nueva empresa",
    description:
      "Da de alta una empresa. Se te asignará el rol de propietario.",
    name: {
      label: "Nombre de la empresa",
      description: "Razón social de la empresa.",
      placeholder: "Acme GmbH",
    },
    type: {
      label: "¿A quién vendes?",
      description:
        "Indica si vendes a empresas o a particulares, o si te das de alta como persona física.",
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
      placeholder: "Calle Mayor 12",
    },
    addressLine2: {
      label: "Línea de dirección 2",
      description: "Piso, puerta o detalle adicional",
      placeholder: "Piso 4",
    },
    postalCode: {
      label: "Código postal",
      description: "Código postal",
      placeholder: "28001",
    },
    city: {
      label: "Ciudad",
      description: "Ciudad o localidad",
      placeholder: "Madrid",
    },
    region: {
      label: "Provincia o región",
      description: "Provincia, estado o comunidad autónoma",
      placeholder: "Madrid",
    },
    country: {
      label: "País",
      description: "País donde la empresa está registrada",
      placeholder: "Seleccionar país",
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
      description: "Número de teléfono principal",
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
        description: "Revisa los campos del formulario e inténtalo de nuevo",
      },
      unauthorized: {
        title: "Inicia sesión",
        description: "Inicia sesión para crear una empresa",
      },
      forbidden: {
        title: "Acceso denegado",
        description: "No tienes permiso para crear una empresa",
      },
      conflict: {
        title: "Nombre de empresa ya en uso",
        description: "Una empresa con este nombre ya existe",
      },
      server: {
        title: "Error del servidor",
        description: "No se ha podido crear la empresa. Inténtalo de nuevo.",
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
        description: "No se encontró el recurso",
      },
      unsavedChanges: {
        title: "Cambios sin guardar",
        description: "Tienes cambios sin guardar",
      },
    },
    success: {
      title: "Empresa creada",
      description:
        "Tu empresa está lista. Ya puedes añadir miembros al equipo.",
    },
    response: {
      id: "ID de empresa",
      name: "Nombre de la empresa",
    },
    widget: {
      next: "{{name}} se ha guardado. Prepara la contabilidad para anotar el saldo del banco y crear facturas.",
      setupAccounting: "Configurar la contabilidad",
      viewCompany: "Ver empresa",
      back: "Volver a la lista",
    },
  },
};
