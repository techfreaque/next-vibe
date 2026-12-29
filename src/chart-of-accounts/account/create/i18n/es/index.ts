import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  enums: {
    accountType: {
      ASSET: "Activo",
      LIABILITY: "Pasivo",
      EQUITY: "Patrimonio neto",
      REVENUE: "Ingresos",
      EXPENSE: "Gastos",
    },
    accountSubtype: {
      CURRENT_ASSET: "Activo corriente",
      FIXED_ASSET: "Activo no corriente",
      BANK: "Banco",
      CASH: "Efectivo",
      ACCOUNTS_RECEIVABLE: "Créditos comerciales",
      INVENTORY: "Inventario",
      PREPAID: "Gastos anticipados",
      ACCOUNTS_PAYABLE: "Deudas comerciales",
      VAT_PAYABLE: "IVA repercutido",
      VAT_RECEIVABLE: "IVA soportado",
      ACCRUED_LIABILITY: "Pasivo devengado",
      SHORT_TERM_DEBT: "Deuda a corto plazo",
      LONG_TERM_DEBT: "Deuda a largo plazo",
      SHARE_CAPITAL: "Capital social",
      RETAINED_EARNINGS: "Beneficios no distribuidos",
      REVENUE_SALES: "Ingresos por ventas",
      REVENUE_SERVICE: "Ingresos por servicios",
      COGS: "Coste de las mercancías vendidas",
      PAYROLL: "Gastos de personal",
      RENT: "Alquiler",
      UTILITIES: "Suministros",
      OPEX: "Gastos de funcionamiento",
      FINANCIAL_INCOME: "Ingresos financieros",
      FINANCIAL_EXPENSE: "Gastos financieros",
      TAX_EXPENSE: "Gastos fiscales",
      GOODS_RECEIVED_NOT_INVOICED: "Mercancía recibida pendiente de factura",
      CUSTOMER_ADVANCE: "Anticipos de clientes",
      SUPPLIER_ADVANCE: "Anticipos a proveedores",
      EMPLOYEE_PAYABLE: "Gastos a reembolsar a empleados",
      OTHER: "Otro",
    },
  },
  post: {
    title: "Crear cuenta",
    titleShort: "Nueva cuenta",
    description: "Añade una cuenta al plan contable de tu empresa.",
    companyId: {
      label: "Empresa",
      description: "Empresa a cuyo plan contable quieres añadir la cuenta",
      placeholder: "Elige una empresa",
    },
    code: {
      label: "Código de cuenta",
      description: "Código numérico único para la cuenta",
      placeholder: "Por ejemplo, 1150",
    },
    name: {
      label: "Nombre de la cuenta",
      description: "Nombre descriptivo para la cuenta",
      placeholder: "Por ejemplo, caja del local",
    },
    type: {
      label: "Tipo de cuenta",
      description: "Grupo contable al que pertenece la cuenta",
      placeholder: "Elige el tipo",
    },
    subtype: {
      label: "Subtipo de cuenta",
      description: "Clasificación detallada dentro del tipo",
      placeholder: "Seleccionar subtipo",
    },
    parentId: {
      label: "Cuenta superior",
      description: "Agrupa la cuenta bajo otra en los informes",
      placeholder: "Ninguna (nivel superior)",
    },
    response: {
      id: "Cuenta",
      code: "Código",
      name: "Nombre",
    },
    errors: {
      unauthorized: {
        title: "Se requiere autenticación",
        description: "Acceso requerido",
      },
      validation: {
        title: "Error de validación",
        description: "Revisa todos los campos obligatorios",
      },
      forbidden: {
        title: "Acceso denegado",
        description: "Autorizaciones insuficientes",
      },
      server: {
        title: "Error del servidor",
        description: "No se puede crear cuenta",
      },
      unknown: {
        title: "Error desconocido",
        description: "Ocurrió un error inesperado",
      },
      conflict: {
        title: "Código en uso",
        description: "Ya existe una cuenta con ese código",
      },
      network: {
        title: "Error de red",
        description: "No se pudo conectar con el servidor",
      },
      notFound: {
        title: "No encontrado",
        description: "Empresa no encontrada",
      },
      unsavedChanges: {
        title: "Cambios sin guardar",
        description: "Tienes cambios sin guardar",
      },
    },
    success: {
      title: "Cuenta creada",
      description: "Se ha añadido la cuenta",
    },
    widget: {
      viewButton: "Abrir la cuenta",
      addAnotherButton: "Añadir otra cuenta",
      back: "Atrás",
      save: "Crear cuenta",
      sectionAccount: "Cuenta",
      sectionClassification: "Clasificación",
    },
  },
  title: "Crear cuenta",
  description: "Añadir una cuenta personalizada",
  category: "Plan contable",
  tag: "Cuenta",
};
