import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  title: "Módulos",
  change: "Cambiar módulo",
  description: "Elige qué módulos estarán disponibles en esta instalación.",
  loading: "Cargando módulos…",
  enabled: "Activado",
  disabled: "Desactivado",
  locked: "Todos los módulos están disponibles en esta instalación.",
  requiredBy: "Lo utilizan {{names}}.",
  requires: "Necesita {{names}}.",
  background:
    "Los pagos, los asientos automáticos y las tareas obligatorias siguen funcionando en segundo plano.",
  changeOn: "Al activarlo, también se activarán {{names}}.",
  changeOff: "Al desactivarlo, también se desactivarán {{names}}.",
  apply: "Aplicar cambio",
  cancel: "Cancelar",
  reviewFirst: "Revisa los módulos afectados y confirma el cambio.",
  changed:
    "La configuración de módulos cambió. Revísala y vuelve a intentarlo.",
  unavailable: "La configuración de módulos no está disponible.",
  denied:
    "El módulo {{module}} está desactivado. Un administrador puede activarlo en Configuración > Módulos.",
  preview: "Revisar cambio",
  modules: {
    invoicing: {
      name: "Clientes y facturas",
      description:
        "Gestiona tus clientes, envía facturas y controla los importes pendientes.",
    },
    purchasing: {
      name: "Compras y gastos",
      description:
        "Crea pedidos de compra, registra facturas de proveedores y controla tus gastos.",
    },
    accounting: {
      name: "Contabilidad e impuestos",
      description:
        "Lleva los libros, consulta los estados financieros y prepara tus declaraciones de impuestos.",
    },
    bank: {
      name: "Banco",
      description:
        "Importa movimientos, concilia cuentas bancarias y controla la caja.",
    },
    stock: {
      name: "Inventario y productos",
      description:
        "Organiza tus productos, controla las existencias y registra sus movimientos.",
    },
    pointOfSale: {
      name: "Punto de venta",
      description: "Cobra y registra ventas en caja.",
    },
    projects: {
      name: "Proyectos",
      description:
        "Planifica proyectos, asigna tareas y registra el tiempo dedicado.",
    },
    people: {
      name: "Personal",
      description:
        "Gestiona fichas del personal, ausencias y horarios de trabajo.",
    },
    assets: {
      name: "Activos",
      description:
        "Mantén tu registro de activos y lleva el control de su depreciación.",
    },
    sales: {
      name: "Ventas y contratos",
      description:
        "Gestiona oportunidades de venta, contratos con clientes y comisiones.",
    },
    marketing: {
      name: "Boletines y contactos comerciales",
      description:
        "Gestiona listas de correo, envía boletines y haz seguimiento de posibles clientes.",
    },
    support: {
      name: "Soporte y correo",
      description:
        "Responde solicitudes de soporte y gestiona buzones compartidos.",
    },
    documents: {
      name: "Documentos",
      description: "Guarda y encuentra documentos de la empresa.",
    },
    ai: {
      name: "Chat con IA",
      description:
        "Conversa con IA, configura asistentes y crea contenido multimedia.",
    },
    reports: {
      name: "Informes",
      description:
        "Consulta los resultados de la empresa, los presupuestos y las tendencias financieras.",
    },
  },
};
