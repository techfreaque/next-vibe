import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  app: {
    title: "unbottled.ai Installer",
    name: "unbottled.ai",
    tagline: "creado con next-vibe",
  },
  rail: {
    steps: {
      welcome: "Bienvenida",
      folder: "Carpeta",
      tools: "Herramientas",
      source: "Descarga",
      configure: "Configurar",
      launch: "Arrancar",
      finish: "Listo",
    },
    language: "Idioma",
    themeLight: "Modo claro",
    themeDark: "Modo oscuro",
    version: "Versión {{version}}",
  },
  common: {
    back: "Atrás",
    continue: "Continuar",
    retry: "Reintentar",
    showDetails: "Ver detalles",
    hideDetails: "Ocultar detalles",
    pending: "En espera",
    working: "En curso",
    done: "Listo",
    failed: "Falló",
    skipped: "Omitido",
    copy: "Copiar",
    copied: "Copiado",
    recommended: "Recomendado",
    whatNow: "Cómo arreglarlo",
    noOutput: "Todavía no hay salida.",
  },
  welcome: {
    title: "Tu propia plataforma de IA. En tu equipo.",
    subtitle:
      "Este instalador configura unbottled.ai en unos pocos clics. Sin terminal, sin contraseña del sistema.",
    points: {
      tools: {
        title: "Consigue las herramientas",
        body: "Comprueba git y Bun. Instala lo que falte en tu carpeta de usuario.",
      },
      folder: {
        title: "Descarga unbottled.ai",
        body: "En la carpeta que elijas. Una copia estándar o una privada en tu GitHub.",
      },
      run: {
        title: "Arranca e inicia sesión",
        body: "Crea tu acceso de admin, conecta tu IA y abre unbottled.ai en el navegador.",
      },
    },
    duration:
      "Tarda de 5 a 15 minutos, según tu conexión. Necesita unos 5 GB libres en disco.",
    start: "Empezar la instalación",
  },
  launcher: {
    resetDone: "Nueva contraseña guardada. Entra con ella.",
    resetSave: "Guardar y reiniciar",
    newPassword: "Nueva contraseña de administrador",
    resetPassword: "Restablecer contraseña de administrador",
    updateFailed:
      "La actualización falló. Tu copia tiene cambios locales o no hay conexión.",
    updated: "Actualizado y en marcha.",
    update: "Actualizar",
    title: "unbottled.ai",
    subtitle: "Tu copia en este equipo.",
    folder: "Carpeta",
    address: "Dirección",
    running: "En marcha",
    stopped: "Detenido",
    start: "Arrancar unbottled.ai",
    starting: "Arrancando unbottled.ai",
    open: "Abrir unbottled.ai",
    stop: "Detener",
    failed: "unbottled.ai no arrancó.",
    another: "Instalar otra copia",
  },
  folder: {
    useInside: "Usar una carpeta nueva dentro",
    title: "¿Dónde va a vivir unbottled.ai?",
    subtitle:
      "Elige una carpeta nueva o vacía. También vale una carpeta de unbottled.ai que ya exista: la instalación sigue con ella y no sobrescribe nada.",
    label: "Carpeta de instalación",
    browse: "Examinar",
    pickerTitle: "Elige la carpeta de unbottled.ai",
    status: {
      new: "Carpeta nueva. Se crea por ti.",
      empty: "Carpeta vacía. Todo listo.",
      checkout:
        "unbottled.ai ya está aquí. Tus archivos quedan como están y la instalación sigue con esta copia.",
      occupied:
        "Esta carpeta tiene otros archivos. Elige una carpeta vacía o una nueva.",
      file: "Esto es un archivo, no una carpeta. Elige otra ubicación.",
      unwritable:
        "No puedes escribir en esta ubicación. Elige una carpeta dentro de tu directorio personal.",
    },
  },
  tools: {
    title: "Consiguiendo las herramientas",
    subtitle:
      "unbottled.ai necesita git y Bun. Lo que falte se instala en tu carpeta de usuario, sin permisos de administrador.",
    git: {
      title: "git",
      body: "Descarga unbottled.ai y sus actualizaciones.",
    },
    bun: {
      title: "Bun",
      body: "Ejecuta unbottled.ai. Un runtime de JavaScript rápido.",
    },
    ready: "Las dos herramientas están listas.",
  },
  source: {
    preparing: "Preparando la descarga",
    subtitleRunning: "Descargando. Puedes seguir trabajando, esto avanza solo.",
    title: "Descargar unbottled.ai",
    subtitle: "Elige el tipo de copia. A la mayoría le basta la estándar.",
    public: {
      title: "Copia estándar",
      body: "Descarga unbottled.ai desde GitHub. Trae actualizaciones cuando quieras.",
    },
    private: {
      title: "Copia privada en tu GitHub",
      body: "Para quien cambia el código. Necesita una cuenta gratuita de GitHub. Las actualizaciones siguen llegando.",
      noAccount: "¿Sin cuenta de GitHub? Crea una",
    },
    summary: {
      public: "Copia estándar desde GitHub",
      private: "Copia privada en tu GitHub: {{repo}}",
    },
    existing: "Usando la copia de unbottled.ai que ya hay en {{dir}}.",
    github: {
      checking: "Comprobando la sesión de GitHub",
      missing:
        "GitHub CLI aún no está instalado. El instalador lo descarga en tu carpeta de usuario.",
      install: "Descargar GitHub CLI",
      installing: "Descargando GitHub CLI",
      installFailed: "Falló la descarga de GitHub CLI: {{error}}",
      signInTitle: "Inicia sesión en GitHub",
      signInBody:
        "Autoriza este instalador en github.com. unbottled.ai no guarda nada.",
      signIn: "Iniciar sesión con GitHub",
      codeLabel: "Tu código de un solo uso",
      openGithub: "Copiar el código y abrir GitHub",
      waiting: "Esperando tu autorización en github.com",
      signInFailed:
        "El inicio de sesión en GitHub no terminó. Vuelve a intentarlo.",
      signedIn: "Sesión iniciada como {{user}}",
      repoName: "Nombre del repositorio",
      repoHint: "Se crea como repositorio privado en tu cuenta.",
      repoInvalid: "Usa letras, números, puntos, guiones o guiones bajos.",
      needSignIn: "Primero inicia sesión en GitHub.",
    },
    progress:
      "{{received}} de unos {{total}} MB, {{speed}} MB/s, quedan unos {{minutes}} min",
    progressReceived: "{{received}} de unos {{total}} MB",
    cancel: "Cancelar",
    cancelled: "Descarga cancelada. Se han borrado los archivos a medias.",
    start: "Descargar",
    startPrivate: "Descargar y crear copia privada",
    tasks: {
      clone: {
        title: "Descargar unbottled.ai",
        body: "Alrededor de 1 GB.",
      },
      github: {
        title: "Crear copia privada",
        body: "Repositorio privado nuevo y después la subida.",
      },
      dependencies: {
        title: "Instalar paquetes",
        body: "Las librerías sobre las que corre unbottled.ai.",
      },
    },
    ready: "unbottled.ai está descargado y listo para configurar.",
  },
  configure: {
    title: "Hazlo tuyo",
    subtitle:
      "Tu IA y tu acceso de admin. Se guarda solo en tu carpeta de unbottled.ai.",
    admin: {
      title: "Acceso de admin para tu copia",
      body: "Un acceso nuevo para unbottled.ai en este equipo. No es tu cuenta de unbottled.ai.",
      email: "Email",
      emailPlaceholder: "tu@ejemplo.com",
      password: "Contraseña",
      passwordPlaceholder: "Mínimo 8 caracteres",
      show: "Mostrar contraseña",
      hide: "Ocultar contraseña",
      useAccountEmail: "Usar mi email de unbottled.ai",
    },
    ai: {
      title: "Conexión de IA",
      unbottled: {
        title: "Cuenta de unbottled.ai",
        short: "Tus créditos, todos los modelos",
        body: "La cuenta que ya usas en unbottled.ai. Sin claves API que gestionar.",
        email: "Email de unbottled.ai",
        password: "Contraseña de unbottled.ai",
        signup: "¿Aún sin cuenta? Créala gratis",
      },
      openrouter: {
        title: "Clave de OpenRouter",
        short: "Usa tu propia clave",
        body: "Pagas a OpenRouter directamente por lo que usas.",
        key: "Clave API",
        keyPlaceholder: "sk-or-v1-...",
        getKey: "Consigue una clave en openrouter.ai",
      },
      later: {
        title: "Configurar más tarde",
        short: "Conecta en la app",
        body: "Empieza sin IA. Conecta un proveedor en la app cuando quieras.",
      },
    },
    keep: {
      title: "Mantener mis ajustes actuales",
      body: "Esta carpeta ya está configurada. El acceso de admin y las claves de IA se quedan como están.",
    },
    checking: "Comprobando tu acceso a unbottled.ai",
    errors: {
      email: "Escribe un email válido.",
      password: "Usa al menos 8 caracteres.",
      unbottled: "Escribe tu email y contraseña de unbottled.ai.",
      unbottledInvalid: "Email o contraseña de unbottled.ai incorrectos.",
      unbottledUnreachable:
        "Ahora mismo no se puede conectar con unbottled.ai. Sigue y conéctalo más tarde en la app, o vuelve a intentarlo.",
      openrouter: "Pega tu clave API de OpenRouter.",
    },
    submit: "Guardar y arrancar",
  },
  launch: {
    title: "Arrancando unbottled.ai",
    subtitle:
      "El primer arranque lo compila todo una vez. Dale un minuto o dos.",
    tasks: {
      config: {
        title: "Guardar ajustes",
        body: "Se guarda en tu carpeta de unbottled.ai.",
      },
      server: {
        title: "Arrancar unbottled.ai",
        body: "Funciona solo en este equipo.",
      },
      account: {
        title: "Conectar unbottled.ai",
        body: "Vincula tu cuenta con esta copia.",
      },
    },
    accountFailed:
      "No se pudo conectar tu cuenta de unbottled.ai. Revisa el email y la contraseña, o conéctala más tarde en la app.",
    skipAccount: "Conectar más tarde",
    ready: "unbottled.ai está en marcha.",
  },
  finish: {
    title: "unbottled.ai está en marcha",
    subtitle: "Abre unbottled.ai e inicia sesión con tu acceso de admin.",
    address: "Dirección",
    folder: "Carpeta",
    adminLogin: "Acceso de admin",
    privateRepo: "Repositorio privado",
    open: "Abrir unbottled.ai",
    openFolder: "Abrir carpeta",
    stop: "Detener unbottled.ai",
    stopped:
      "unbottled.ai está detenido. Abre de nuevo este instalador para arrancarlo.",
    close: "Cerrar el instalador",
    background:
      'unbottled.ai sigue funcionando al cerrar esta ventana. Con "Iniciar al entrar en mi sesión" activado, vuelve también tras reiniciar.',
  },
  autostart: {
    title: "Iniciar al entrar en mi sesión",
    body: "unbottled.ai arranca en segundo plano cuando inicias sesión en tu ordenador.",
  },
  errors: {
    generic: "Algo salió mal.",
    unexpected: "Error inesperado: {{error}}",
  },
};
