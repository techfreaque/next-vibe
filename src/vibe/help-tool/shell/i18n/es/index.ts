import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  scope: {
    label: "Contexto de la vista",
    platform: "Toda la plataforma",
    company: "Empresa {{name}}",
    platformAndCompany: "Plataforma y {{name}}",
    snapshot: "Estado de la biblioteca",
    directoryUnchecked: "La biblioteca aún no se ha consultado",
    directoryCheckedAt: "Biblioteca consultada el {{time}}",
    signedIn: "Sesión iniciada",
  },
  navigation: "Espacio de herramientas",
  search: "Buscar",
  searchShortcut: "Ctrl K",
  you: "Menú de cuenta",
  youDestination: "Tú",
  searchPlaceholder: "Aplicaciones, acciones o registros",
  customerSearchPlaceholder: "Busca tus claves, archivos y facturas",
  profileSettings: "Ajustes del perfil",
  preferences: "Preferencias",
  theme: "Tema",
  themeLight: "Claro",
  themeDark: "Oscuro",
  language: "Idioma",
  session: "Sesión",
  signOut: "Cerrar sesión",
  account: "Tu cuenta",
  company: "Empresa",
  sessionPreview: "Vista previa como",
  backToTools: "Volver a las aplicaciones",
  pinned: "Herramientas favoritas",
  recent: "Usadas recientemente",
  allPins: "Ver todos los favoritos",
  fewerPins: "Ver menos favoritos",
  pin: "Añadir a favoritos",
  unpin: "Quitar de favoritos",
  skipToContent: "Saltar al contenido",
  apps: "Aplicaciones",
  addApps: "Añadir aplicaciones",
  appSelection: {
    add: "Añadir a mis aplicaciones",
    hidden: "Oculta en tus aplicaciones",
  },
  launcherGroups: {
    money: "Dinero",
    customers: "Clientes y ventas",
    marketing: "Marketing y web",
    operations: "Operaciones",
    team: "Equipo",
    ai: "IA",
    system: "Sistema",
  },
  appMenu: "Páginas de {{app}}",
  overview: "Resumen",
  title: "Herramientas AI",
  backToChat: "Volver a Chat",
  description:
    "Administrar qué herramientas están disponibles para el AI para usar. Pin herramientas para incluirlas siempre en contexto.",
  openFullPage: "Abrir página completa",
  modal: {
    title: "Herramientas AI",
    description:
      "Administrar qué herramientas están disponibles para el AI para usar. Pin herramientas para incluirlas siempre en contexto.",
  },
  widget: {
    toolBlocked:
      "Desactivada para la IA: bloqueada en esta ranura o apagada en tu biblioteca de herramientas",
    toolMemoryOff: "La memoria está desactivada",
    toolAlwaysOn: "Siempre disponible para la IA",
    tools: "Herramientas",
    overrideForSlot:
      "Resuelve la configuración de la herramienta para esta ranura",
    inheritedDefaults:
      "Actualmente utilizando predeterminados heredados. Permite personalizar.",
    customToolsConfigured:
      "Herramientas personalizadas configuradas para esta ranura.",
    deselectAll: "Deseleccionar todos",
    selectAll: "Seleccione todo",
    reset: "Reset",
    pinnedToContext: "afinado al contexto",
    requiresConfirmation: "requiere confirmación",
    loadingTools: "Carga de herramientas...",
  },
  guest: {
    description:
      "Gestiona tu cuenta, consulta tus créditos y crea contenido con IA.",
    signIn: "Inicia sesión para ver tus herramientas",
    publicTools: "Explora sin iniciar sesión",
  },
  loadError: {
    title: "No se pudo cargar la administración",
    message:
      "No pudimos comprobar tu sesión. Recarga la página; si sigue fallando, vuelve a iniciar sesión.",
    reload: "Recargar",
    signIn: "Iniciar sesión",
  },
};
