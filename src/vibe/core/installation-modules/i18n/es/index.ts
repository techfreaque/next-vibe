import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  title: "Módulos",
  change: "Cambiar módulo",
  description: "Elige qué módulos estarán disponibles en esta instalación.",
  loading: "Cargando módulos…",
  enabled: "Activado",
  disabled: "Desactivado",
  locked: "Todos los módulos están disponibles en esta instalación.",
  requiredBy: "Lo utiliza {{names}}",
  requires: "Necesita {{names}}",
  background:
    "Los pagos, los asientos automáticos y las tareas esenciales siguen funcionando aunque desactives módulos.",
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
  signInRequired: "Inicia sesión para usar esto.",
  preview: "Revisar cambio",
  back: "Atrás",
  continue: "Continuar",
  skip: "Omitir por ahora",
  retry: "Volver a intentar",
  modules: {
    website: {
      name: "Sitio web",
      description:
        "Páginas públicas, registro y uso sin cuenta. Si lo desactivas, todas las direcciones llevan al inicio de sesión y tú creas los usuarios.",
    },
    creditSales: {
      name: "Venta de créditos",
      description:
        "Todos ven precios y planes y compran créditos. Si la desactivas, cada uno usa los límites que tú pones y te pide más.",
    },
    invoicing: {
      name: "Clientes y facturas",
      description:
        "La facturación recurrente y los avisos de pago siguen activos.",
    },
    purchasing: {
      name: "Compras y gastos",
      description: "Registra compras, facturas de proveedores y gastos.",
    },
    accounting: {
      name: "Contabilidad e impuestos",
      description: "Lleva la contabilidad y prepara tus impuestos.",
    },
    bank: {
      name: "Banco",
      description: "Importa y concilia movimientos bancarios.",
    },
    stock: {
      name: "Inventario y productos",
      description: "Gestiona productos y existencias.",
    },
    pointOfSale: {
      name: "Punto de venta",
      description: "Cobra y registra ventas en caja.",
    },
    projects: {
      name: "Proyectos",
      description: "Planifica proyectos y registra horas.",
    },
    people: {
      name: "Personal",
      description: "Gestiona el personal, las ausencias y los horarios.",
    },
    assets: {
      name: "Activos",
      description: "Lleva el registro de activos y amortizaciones.",
    },
    sales: {
      name: "Ventas y contratos",
      description: "Sigue las oportunidades de venta y los contratos.",
    },
    marketing: {
      name: "Contactos comerciales y recomendaciones",
      description:
        "Haz seguimiento de tus contactos y premia las recomendaciones.",
    },
    newsletter: {
      name: "Boletín",
      description: "Boletines y series de correos, con alta y baja.",
    },
    support: {
      name: "Soporte y correo",
      description: "Atiende solicitudes y gestiona buzones compartidos.",
    },
    documents: {
      name: "Documentos",
      description: "Guarda y encuentra documentos de la empresa.",
    },
    ai: {
      name: "Chat con IA",
      description: "Chatea con IA y crea contenido multimedia.",
    },
    reports: {
      name: "Informes",
      description: "Revisa los presupuestos y los resultados del negocio.",
    },
    browser: {
      name: "Control del navegador",
      description:
        "La IA abre páginas en un navegador real, hace clic y rellena formularios.",
      danger:
        "Actúa con todas las sesiones guardadas en ese navegador. Solo pueden usarlo los administradores.",
    },
    desktop: {
      name: "Control del ordenador",
      description:
        "La IA ve la pantalla de este ordenador y usa su ratón y su teclado.",
      danger:
        "Puede abrir, leer y cambiar todo en este ordenador, que necesita una pantalla. Solo pueden usarlo los administradores.",
    },
    vibewerkCloud: {
      name: "Vibewerk Cloud",
      description:
        "Pedidos e instalaciones de Vibewerk Cloud. Solo en la web de Vibewerk.",
    },
  },
};
