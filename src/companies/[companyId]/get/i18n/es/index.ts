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
    get: "Consultar",
  },
  get: {
    title: "Perfil de la empresa",
    titleShort: "Perfil de la empresa",
    description: "Ver información de la empresa",
    companyId: {
      label: "ID de empresa",
      description: "Empresa que quieres consultar.",
    },
    errors: {
      validation: {
        title: "Error de validación",
        description: "El ID de empresa no es válido.",
      },
      unauthorized: {
        title: "Inicia sesión",
        description: "Inicia sesión para ver los datos de la empresa",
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
        description: "Esta empresa no existe o ya no tienes acceso",
      },
      unsavedChanges: {
        title: "Cambios sin guardar",
        description: "Tienes cambios sin guardar",
      },
    },
    success: {
      title: "Datos de la empresa cargados",
      description: "Ya puedes consultar los datos de la empresa.",
    },
    widget: {
      nextInvoiceSequence: "Próximo número de factura previsto",
      address: "Dirección",
      addressMissing: "Falta. Tus facturas deben mostrarla.",
      taxNumberMissing:
        "Falta. Tus facturas deben mostrar este número o el de IVA.",
      addTaxNumber: "Añadir número fiscal",
      addAddress: "Añadir dirección",
      bankAccount: "Cuenta bancaria",
      bankAccountMissing: "Falta la cuenta bancaria",
      addBankAccount: "Añadir cuenta bancaria",
      activeMembers: "Miembros activos",
      backToList: "Empresas",
      type: "Tipo de empresa",
      loadFailed: "No se pudo cargar esta empresa",
      retry: "Reintentar",
      related: "Trabajar en esta empresa",
      setupAccounting: "Configurar la contabilidad",
      back: "Atrás",
      loading: "Cargando empresa…",
      edit: "Editar",
      members: "Equipo",
      invite: "Invitar a un miembro",
      chartOfAccounts: "Plan contable",
      viewInvoices: "Ver facturas",
      viewTerminals: "Ver terminales de punto de venta",
      active: "Activa",
      inactive: "Inactiva",
      country: "País",
      currency: "Moneda",
      vatNumber: "NIF-IVA",
      taxId: "Número fiscal",
      registrationNumber: "Número de registro",
      fiscalYearStart: "Inicio del ejercicio",
      email: "Correo electrónico",
      phone: "Teléfono",
      website: "Sitio web",
      createdAt: "Creada el",
      actions: "Acciones",
      modules: {
        accounting: {
          label: "Contabilidad",
        },
        invoices: {
          label: "Facturas",
        },
        estimates: {
          label: "Presupuestos",
        },
        bills: {
          label: "Facturas de proveedor",
        },
        pos: {
          label: "Punto de venta",
        },
        purchasing: {
          label: "Compras",
        },
        inventory: {
          label: "Inventario",
        },
        team: {
          label: "Equipo",
        },
        tax: {
          label: "Impuestos e IVA",
        },
        bank: {
          label: "Conciliación bancaria",
        },
        paymentSettings: {
          label: "Ajustes de pago",
        },
      },
      change: "Cambiar",
      changeAddress: "Cambiar dirección",
      changeTaxNumber: "Cambiar número fiscal",
      changeBankAccount: "Cambiar cuenta bancaria",
    },
  },
};
