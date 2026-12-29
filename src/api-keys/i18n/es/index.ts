import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  category: "Cuenta",

  widget: {
    adminOverview:
      "Gestiona las claves de tu cuenta. Consulta la documentación de la API para conectar una app.",
    loadFailed: "No se pudieron cargar tus claves API",
    retry: "Volver a intentar",
    revokeNamed: "Revocar {{name}}",
    revokeConfirm:
      "Las aplicaciones que usan esta clave perderán el acceso de inmediato. Esta acción es irreversible.",
    close: "Cerrar",
    cancel: "Cancelar",
    upgradeTitle:
      "El acceso API viene incluido en todos los planes, desde {{subPrice}} al mes",
    upgradeBody:
      "Cualquier plan activa las claves API. Los créditos gratis y de bonificación no.",
    upgradeCta: "Activar la API",
    createInactiveHint: "Elige un plan para crear claves.",
    docsLink: "Leer la documentación de la API",
    codingGuideLink: "Guía de herramientas de programación",
    back: "Atrás",
    loading: "Cargando claves API…",
    intro:
      "Llama a {{modelCount}} modelos de chat desde tu código y tu agente de programación. Formatos OpenAI y Anthropic. Se factura contra tus créditos al mismo precio que en el chat.",
    baseUrlTitle: "URL base",
    baseUrlHint: "SDKs de OpenAI, Codex, OpenCode, Continue, Aider, Cline.",
    anthropicBaseUrlTitle: "URL base de Anthropic",
    anthropicBaseUrlHint:
      "Claude Code y SDKs de Anthropic. La misma URL sin /v1: añaden /v1/messages automáticamente.",
    setupTitle: "Conectar una herramienta",
    setupKeyFilled:
      "Tu nueva clave ya está en cada bloque. Copia, pega y ejecuta. Cuando cierres este aviso, los bloques volverán al marcador de ejemplo.",
    setupKeyMissing:
      "Los bloques muestran {{placeholder}}. Crea una clave y se rellenarán automáticamente con ella.",
    copy: "Copiar",
    copied: "Copiado",
    keysTitle: "Tus claves",
    empty: "Aún no tienes claves API",
    emptyHint: "Crea una para empezar a llamar a la API.",
    nameLabel: "Nombre de la clave",
    nameHint:
      "Usa el nombre de la aplicación o del dispositivo que utilizará esta clave.",
    namePlaceholder: "p. ej. Claude Code portátil",
    create: "Crear clave",
    creating: "Creando…",
    createFailed: "No se pudo crear la clave. Inténtalo de nuevo.",
    newKeyTitle: "Copia tu clave ahora",
    newKeyHint:
      "Es la única vez que se muestra la clave completa. Guardamos un hash, no la clave. Si la pierdes, tendrás que crear una nueva.",
    dismiss: "Ya la guardé",
    copyBlocked:
      "Tu navegador bloqueó la copia. Selecciona la clave de arriba y cópiala manualmente.",
    lastUsed: "Último uso",
    neverUsed: "Nunca usada",
    created: "Creada",
    revoke: "Revocar",
    revoking: "Revocando…",
    revokeFailed: "No se pudo revocar esa clave. Inténtalo de nuevo.",
    maskedKey: "{{prefix}}…",
    meta: "{{lastUsed}} · Creada {{created}}",
    uncensoredLabel: "Permitir modelos sin censura en mis claves",
    uncensoredHint:
      "Soy mayor de 18 años y acepto que los modelos sin censura pueden generar contenido ofensivo, falso, peligroso, ilegal o malicioso. Soy responsable del uso que haga de él. Sin esto, los IDs de modelos sin censura devuelven HTTP 403.",
    uncensoredFailed: "No se pudo guardar. Inténtalo de nuevo.",
    spendCapped: "Este mes: {{spent}} de {{limit}} créditos",
    spendUncapped: "Este mes: {{spent}} créditos · sin límite",
    spendTotal: "{{total}} créditos desde su creación",
    spendResets: "Se reinicia el {{date}}",
    spendCapReached:
      "Límite alcanzado. Las llamadas devuelven HTTP 402 hasta el {{date}}.",
    limitSet: "Fijar límite",
    limitEdit: "Editar límite",
    limitLabel: "Límite mensual en créditos",
    limitPlaceholder: "Sin límite",
    limitSave: "Guardar",
    limitSaving: "Guardando…",
    limitRemove: "Quitar límite",
    limitFailed: "No se pudo guardar el límite. Inténtalo de nuevo.",
    limitHint:
      "Al llegar al límite, las llamadas se detienen con HTTP 402. Los contadores se reinician el día 1 de cada mes (UTC). Tu saldo sigue siendo el tope máximo.",
    limitMoney: "{{money}} a precio de paquete",
    limitNamed: "Límite de gasto para {{name}}",
    createLimitLabel: "Límite mensual (opcional)",
    capNote:
      "Dale a cada app su propia clave y un límite mensual. Un bucle descontrolado se detiene en el límite, no en tu saldo.",
    billingNote:
      "Sin límite fijo de peticiones. El uso se factura por solicitud desde tus créditos, con protección generosa contra abusos. Sin créditos devuelve HTTP 402. El streaming funciona en todos los endpoints.",
  },

  codingTools: {
    blocks: {
      oneCommand: "Un comando",
      config: "Configuración permanente",
      run: "Luego inícialo",
      fields: "Ajustes",
      credentials: "Archivo de la clave de API",
      check: "Comprueba tu clave",
      request: "Primera solicitud",
    },
    tested: "Probado con {{name}} {{version}}",
    anyModel:
      "Cambia {{model}} por cualquier ID de GET /v1/models, como {{examples}}.",
    tools: {
      codex: {
        hint: "Pega el comando y Codex funcionará en unbottled.ai. Para guardarlo, añade el bloque a ~/.codex/config.toml e inicia Codex con --profile unbottled.",
      },
      claudeCode: {
        hint: "Pega el comando y Claude Code funcionará en unbottled.ai. Para guardarlo, pon los mismos valores en el bloque env de ~/.claude/settings.json, junto a lo que ya tienes. Si quitas las líneas de modelo, Claude Code usará nuestros modelos Claude con los nombres que ya conoce.",
      },
      opencode: {
        hint: "Guárdalo como opencode.json en tu proyecto, o como ~/.config/opencode/opencode.json para todos los proyectos. Añade cualquier ID de modelo al mapa models.",
      },
      continue: {
        hint: "Guarda el modelo en la configuración local de Continue y la clave en su archivo .env. Selecciona el modelo en la extensión de VS Code. El comando de abajo es para la CLI.",
      },
      aider: {
        hint: "Un comando. Aider requiere openai/ delante del ID del modelo. Indica los archivos a editar después del comando, como de costumbre.",
      },
      cline: {
        hint: "En los ajustes de Cline en VS Code, elige OpenAI Compatible y pega los valores de abajo. Los comandos son para la CLI de Cline.",
      },
      openaiCompatible: {
        hint: "Cualquier herramienta o SDK con campo de URL base. Las herramientas de estilo OpenAI usan la URL con /v1. Las de estilo Anthropic usan la URL sin /v1. Misma clave, mismos modelos.",
      },
      curl: {
        hint: "Comprueba que la clave funciona y lista todos los IDs de modelos disponibles. Luego envía una primera solicitud.",
      },
    },
  },

  list: {
    title: "Claves API",
    titleShort: "Claves API",
    description:
      "Crea y revoca claves API. Muestra las URLs base, configuraciones listas para herramientas de programación y tus claves.",
    tag: "API",
    response: {
      baseUrl: "URL base",
      isPaid: "Plan de pago",
      keys: "Claves",
      spendResetsAt: "Reinicio de límites de gasto",
      apiUnlock: "Estado de acceso API",
    },
    success: {
      title: "Claves API cargadas",
      description: "Se han cargado tus claves API",
    },
  },

  create: {
    title: "Crear clave API",
    titleShort: "Nueva clave",
    description:
      "Crea una clave para la API. Funciona con clientes de OpenAI y Anthropic. La clave completa se devuelve una sola vez.",
    tag: "API",
    form: {
      name: "Nombre de la clave",
      namePlaceholder: "¿Para qué es esta clave?",
      monthlySpendLimit: "Límite mensual de gasto (créditos)",
      monthlySpendLimitDescription:
        "Opcional. Las llamadas se detienen con HTTP 402 cuando la clave alcanza este gasto en el mes UTC en curso. Vacío significa sin límite.",
      acceptProviderPolicies:
        "Cumpliré las políticas de uso del proveedor de cada modelo y no usaré las salidas para entrenar modelos competidores.",
      acceptProviderPoliciesDescription:
        "Obligatorio, debe ser true. Confirma que cumples las políticas de uso de cada proveedor y que no usarás las salidas para entrenar modelos competidores.",
      acceptProviderPoliciesRequired:
        "Acepta las políticas de uso de los proveedores de modelos para crear una clave.",
      providerPoliciesLink: "Leer las condiciones",
    },
    response: {
      key: "Clave API (mostrada una vez)",
      id: "ID de clave",
      keyPrefix: "Prefijo de clave",
    },
    success: {
      title: "Clave creada",
      description: "Copia la clave ahora. No volverá a mostrarse.",
    },
    errors: {
      limit: "Ya tienes {{max}} claves activas. Revoca una primero.",
      paidRequired:
        "Las claves API se activan con cualquier compra, desde {{subPrice}} al mes, o con créditos concedidos por nuestro equipo. Actívalas en {{url}}.",
    },
  },

  revoke: {
    title: "Revocar clave API",
    titleShort: "Revocar",
    description:
      "Desactiva permanentemente una clave API. Las llamadas que la usen fallarán de inmediato.",
    tag: "API",
    response: {
      message: "Clave revocada. Las llamadas que la usen fallarán ahora.",
    },
    success: {
      title: "Clave revocada",
      description: "La clave API ya no se puede usar",
    },
    errors: {
      notFound: {
        detail: "No hay ninguna clave activa con ese ID en tu cuenta.",
      },
    },
  },

  limit: {
    title: "Fijar límite de gasto de clave API",
    titleShort: "Límite de gasto",
    description:
      "Establece o quita el límite mensual de gasto en créditos de una clave. Al llegar al límite, las llamadas devuelven HTTP 402 hasta el día 1 del mes siguiente (UTC).",
    tag: "API",
    form: {
      id: "ID de clave",
      idDescription: "La clave a limitar",
      monthlySpendLimit: "Límite mensual (créditos)",
      monthlySpendLimitDescription:
        "Créditos por mes UTC. Envía null para quitar el límite.",
    },
    response: {
      message: "Resultado",
      set: "Límite de gasto guardado.",
      cleared:
        "Límite de gasto eliminado. La clave puede gastar hasta tu saldo.",
    },
    success: {
      title: "Límite de gasto guardado",
      description: "Se actualizó el límite mensual de la clave",
    },
    errors: {
      notFound: {
        detail: "No hay ninguna clave activa con ese ID en tu cuenta.",
      },
    },
  },

  errors: {
    validation: {
      title: "Error de validación",
      description: "Solicitud no válida",
    },
    unauthorized: {
      title: "Se requiere autenticación",
      description: "Inicia sesión para continuar",
    },
    server: {
      title: "Error del servidor",
      description: "Error interno del servidor",
      detail: "Error en la solicitud de clave API: {{error}}",
    },
    unknown: {
      title: "Error desconocido",
      description: "Se produjo un error desconocido",
    },
    network: {
      title: "Error de red",
      description: "Se produjo un error de red",
    },
    forbidden: { title: "Acceso denegado", description: "Acceso denegado" },
    notFound: {
      title: "No encontrado",
      description: "Clave API no encontrada",
    },
    conflict: {
      title: "Conflicto",
      description: "La solicitud entra en conflicto con el estado actual",
    },
  },
};
