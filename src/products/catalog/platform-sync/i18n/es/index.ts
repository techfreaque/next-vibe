import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  category: "Productos",
  tags: {
    products: "productos",
    admin: "admin",
  },
  post: {
    title: "Pasar planes y paquetes al catálogo",
    titleShort: "Sincronizar planes",
    description:
      "Escribe cada plan y paquete de créditos de la tarifa en el catálogo de productos, con un precio por moneda. Los artículos retirados se desactivan. Se ejecuta a diario.",
    response: {
      companies: "Empresas",
      created: "Productos creados",
      updated: "Productos actualizados",
      prices: "Precios escritos",
      deactivated: "Desactivados",
    },
    widget: {
      hint: "Se ejecuta automáticamente cada día. También puedes iniciar la sincronización. Los productos se vinculan por SKU y no se duplican.",
      submit: "Sincronizar ahora",
      summary:
        "{{companies}} empresas, {{created}} creados, {{updated}} actualizados, {{prices}} precios, {{deactivated}} desactivados",
    },
  },
  catalog: {
    monthly: "{{name}} (mensual)",
    yearly: "{{name}} (anual)",
    oneTime: "{{name}}",
    descMonthly: "{{credits}} créditos al mes, cobro mensual.",
    descYearly: "{{credits}} créditos al mes, cobro anual.",
    descOneTime: "{{credits}} créditos, recarga única para suscriptores.",
  },
  task: {
    description:
      "Mantiene el catálogo de productos igual a los precios de planes y paquetes",
  },
  errors: {
    validation: {
      title: "Datos no válidos",
      description: "Revisa la solicitud",
    },
    unauthorized: {
      title: "Sin sesión",
      description: "Inicia sesión como administrador",
    },
    forbidden: {
      title: "Solo admins",
      description: "Solo los admins pueden sincronizar el catálogo",
    },
    notFound: {
      title: "No encontrado",
      description: "Recurso no encontrado",
    },
    conflict: {
      title: "Conflicto",
      description: "Los datos han cambiado. Vuelve a ejecutar la operación",
    },
    server: {
      title: "Error del servidor",
      description: "No se pudo sincronizar el catálogo de planes",
    },
    network: {
      title: "Error de red",
      description: "La solicitud no llegó al servidor",
    },
    unknown: {
      title: "Error desconocido",
      description: "Algo inesperado falló",
    },
    unsavedChanges: {
      title: "Cambios sin guardar",
      description: "Guarda o descarta primero los cambios",
    },
  },
  success: {
    title: "Sincronizado",
    description: "El catálogo de planes está al día",
  },
};
