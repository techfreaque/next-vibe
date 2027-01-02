import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  executeTool: {
    post: {
      title: "Ejecutar la herramienta",
      titleShort: "Ejecutar la herramienta",
      dynamicTitle: "Ejecutar: {{toolName}}",
      description:
        "Ejecute cualquier punto final registrado por nombre. Pase el nombre de la herramienta y sus parámetros de entrada. La ruta de destino impone su propia autenticación - este punto final es un operador universal para MCP, agentes AI y automatización.",
      container: {
        title: "Ejecución de la herramienta",
        description: "Nombre de ruta y parámetros de entrada",
      },
      fields: {
        toolName: {
          label: "Nombre de la herramienta",
          description:
            "Nombre o alias registrado de la herramienta (p. ej., 'vibe_agent_skills_GET'). Usa tool-help para ver las herramientas disponibles. Nunca 'execute-tool' en sí: indica la herramienta a la que pertenece el input.",
          placeholder: "vibe_agent_skills_GET",
        },
        input: {
          label: "Input",
          description:
            "Objeto JSON con los argumentos de la herramienta indicada. Usa una llamada aparte para cada herramienta adicional. Los parámetros de la ruta URL, como id, se extraen de este objeto.",
        },
        instanceId: {
          label: "Instance ID",
          description:
            'Opcional instancia remota ID. Cuando se establece, crea una tarea asinc en la instancia remota en lugar de ejecutar localmente. Resultado será { taskId, estado: "pendiendo"}.',
        },
        callbackMode: {
          label: "Modo de llamada",
          description:
            '"wait": ejecuta al momento y devuelve el resultado directamente (predeterminado). "detach": inicia en segundo plano y devuelve {taskId} de inmediato; usa await-task después si lo necesitas. "wakeUp": inicia en segundo plano y el resultado entra solo en el hilo cuando está listo; NO llames a await-task. "endLoop": ejecuta la herramienta y termina tu turno con ella. Nunca ves el resultado y no puedes escribir nada después, así que el usuario se queda sin respuesta. Úsalo solo para una última llamada después de tu respuesta completa. Omite callbackMode siempre que el usuario espere algo del resultado. "approve": pide la confirmación del usuario antes de ejecutar.',
        },
      },
      response: {
        result:
          "Los datos de resultados devueltos por la ruta de destino. Al fracaso este campo está ausente - la respuesta en sí será un error.",
        resultLabel: "Resultado",
      },
      errors: {
        validation: {
          title: "Error de validación",
          description: "toolName o parámetros de entrada son inválidos",
        },
        unauthorized: {
          title: "Se requiere autenticación",
          description: "Autenticación requerida para llamar a este punto final",
        },
        forbidden: {
          title: "Acceso denegado",
          description: "Acceso denegado",
        },
        toolDeniedHere: {
          title:
            "{{toolName}} no está disponible en este hilo. Llame las herramientas en su lista de herramientas directamente.",
        },
        toolPrivateChatOnly: {
          title:
            "Cualquiera puede leer este chat, por eso {{toolName}} no se ejecuta aquí. Dile al usuario en una frase que esto solo funciona en un chat privado.",
        },
        toolNotInSkill: {
          title:
            "{{toolName}} no forma parte de las herramientas del skill {{skill}}, aunque se haya usado antes en este chat. Este skill puede usar: {{tools}}. Solo el usuario puede cambiarlo: elegir otro skill, o editar este, activar la herramienta en «Herramientas» y pulsar «Guardar y usar». Díselo en vez de probar otros caminos.",
        },
        toolNotInSlot: {
          title:
            "{{toolName}} está desactivada en los ajustes de herramientas que el usuario guardó para el skill {{skill}} (interruptor de anulación en «Herramientas»). Este chat puede usar: {{tools}}. Solo el usuario puede cambiarlo: editar el skill guardado, activar la herramienta en «Herramientas» y pulsar «Guardar y usar». Díselo en vez de probar otros caminos.",
        },
        inputFixedForRun: {
          title:
            "{{toolName}} solo admite valores fijos en esta ejecución. Vuelve a llamarla con: {{values}}.",
        },
        toolNotInRun: {
          title:
            "{{toolName}} no forma parte de las herramientas de esta ejecución. Esta ejecución puede usar: {{tools}}.",
        },
        guardrailForbiddenTool: {
          title:
            'Bloqueado por regla de proteccion de la skill (herramienta prohibida): no se puede llamar a "{{toolName}}". Motivo: {{reason}}',
          defaultReason: "Esta herramienta esta prohibida en la skill activa.",
        },
        guardrailRequiredOrder: {
          title:
            'Bloqueado por regla de proteccion de la skill (orden obligatorio): "{{toolName}}" solo puede ejecutarse despues de que "{{requiredTool}}" tenga exito en este turno. Motivo: {{reason}}',
          defaultReason:
            'Llama primero a "{{requiredTool}}" en este turno antes de usar esta herramienta.',
        },
        guardrailForbiddenArgPattern: {
          title:
            'Bloqueado por regla de proteccion de la skill (patron de argumento prohibido): "{{toolName}}" coincidio con el patron prohibido "{{pattern}}" en el campo "{{field}}". Motivo: {{reason}}',
          defaultReason:
            "Los argumentos incumplen una regla de patron prohibido de la skill activa.",
        },
        guardrailVerbatimFragment: {
          title:
            'Bloqueado por regla de proteccion de la skill (comprobacion literal): "{{toolName}}" debe incluir sin cambios el fragmento protegido "{{label}}". Motivo: {{reason}}',
          defaultReason:
            "Los fragmentos protegidos deben aparecer literalmente sin parafrasear.",
        },
        pickedMediaModel: {
          title:
            "{{picked}} es el modelo que eligió el usuario, y solo él puede cambiarlo. No se ejecutó ni se cobró nada. Aquí nadie puede aprobar un cambio, así que detente y no uses otro modelo: explica en tu respuesta qué no puede hacer {{picked}} y que {{requested}} podría hacerlo por unos {{credits}} créditos si el usuario lo elige.",
        },
        emptyInput: {
          title:
            '{{error}} Su llamada no tenía el campo input. Ponga los argumentos de {{toolName}} dentro de input: {"toolName": "{{toolName}}", "input": { ... }}.',
        },
        onConnectedInstance: {
          title:
            '{{error}} Su instancia conectada {{instanceId}} tiene esta herramienta. Llámela allí: {"toolName": "{{instanceId}}__{{toolName}}", "input": { ... }}.',
        },
        notFound: {
          title: "Herramienta no encontrada",
          description:
            "Ninguna herramienta registrada coincide con el toolName dado",
          // `title` is the definition's declared NOT_FOUND label and renders
          // param-free there, so the tool name gets its own key.
          detail:
            'Herramienta " {{toolName}}" no encontrada. No vuelva a iniciar esta llamada. compruebe las herramientas disponibles con ayuda de herramientas.',
        },
        remoteFailed: {
          title: "Herramienta remota falló: {{message}}",
          description: "La instancia remota rechazó o fracasó la llamada",
          detail: 'Herramienta remota " {{toolName}}" falló: {{message}}',
        },
        resultChannelLost: {
          detail:
            'No hay ningún servidor local en {{hubUrl}} para recibir el resultado de "{{toolName}}" desde {{instanceId}} ({{detail}}). Inícialo primero (`vibe dev`, o `vibe --hermes dev` para Hermes) y vuelve a intentarlo.',
        },
        peerOffline: {
          detail:
            'La instancia "{{instanceId}}" está desconectada: no tiene ninguna conexión abierta con este servidor, así que "{{toolName}}" no se envió. Iníciala o vuelve a conectarla y reinténtalo.',
        },
        peerLost: {
          detail:
            'La instancia "{{instanceId}}" se desconectó antes de que "{{toolName}}" devolviera un resultado, así que ese resultado ya no llegará. Iníciala o vuelve a conectarla y reinténtalo.',
        },
        remoteDeadline: {
          detail:
            'La instancia "{{instanceId}}" no envió el resultado de "{{toolName}}" antes del plazo. La llamada se detuvo: reinténtala o revisa esa instancia.',
        },
        instanceNotConnected: {
          detail:
            'No hay ninguna instancia conectada "{{instanceId}}". Quita instanceId para ejecutar "{{toolName}}" aquí, o usa el id de una de tus conexiones.',
        },
        remoteToolNotFound: {
          detail:
            'La herramienta "{{toolName}}" no está disponible en la instancia "{{instanceId}}". Consulta las herramientas disponibles allí con tool-help (instanceId: "{{instanceId}}").',
        },
        server: {
          title: "Error de ejecución",
          description: "La ruta de destino encontró un error del servidor",
        },
        network: {
          title: "Error de red",
          description: "Error de red durante la ejecución de herramientas",
        },
        unknown: {
          // `title` is a declared errorTypes label and renders param-free, so
          // the cause lives in `detail` instead.
          title: "Error desconocido",
          description: "Un error inesperado ocurrió durante la ejecución",
          detail: "Error desconocido durante la ejecución: {{error}}",
        },
      },
      success: {
        title: "Instrumento ejecutado",
        description: "La herramienta se ejecutó con éxito",
      },
      widget: {
        enterToolName:
          "Introduzca un nombre de herramienta para cargar su forma.",
        resolving: "Resolver el punto final...",
        unknownTool: "Herramienta desconocida: {{toolName}}",
      },
      actions: {
        confirm: "Confirmar",
        cancel: "Cancelar",
      },
    },
  },
  dismissTask: {
    post: {
      title: "Dismiss Task",
      titleShort: "Sueldo",
      description:
        "Cancela un avivamiento wakeUp pendiente. La herramienta sigue funcionando en el fondo, pero el hilo desbloquea inmediatamente. El resultado se descarta silenciosamente cuando la herramienta se completa.",
      errors: {
        validation: {
          title: "Error de validación",
          description: "callId es necesario",
        },
        unauthorized: {
          title: "Se requiere autenticación",
          description: "Inicia sesión para continuar",
        },
        forbidden: {
          title: "Acceso denegado",
          description: "Acceso denegado",
        },
        notFound: {
          title: "No encontrado",
          description: "No hay ninguna llamada pendiente para este callId",
        },
        server: {
          title: "Error del servidor",
          description: "No ha podido desestimar la llamada pendiente",
        },
        network: {
          title: "Error de red",
          description: "Error de red al despedir la tarea",
        },
        unknown: {
          title: "Error desconocido",
          description: "Ocurrió un error inesperado",
        },
      },
      success: {
        title: "Tareas desestimadas",
        description:
          "El pan se desbloqueó. La herramienta continúa en el fondo.",
      },
    },
  },
  cancelTool: {
    post: {
      title: "Cancelar la llamada de herramienta",
      titleShort: "Cancelar herramienta",
      description:
        "Interrumpe una sola llamada de herramienta en vuelo por su callId mientras sigue funcionando. La llamada detiene y devuelve un error como resultado; el turno y cualquier tipo de llamadas de herramientas paralelas siguen funcionando.",
      errors: {
        validation: {
          title: "Error de validación",
          description: "callId es necesario",
        },
        unauthorized: {
          title: "Se requiere autenticación",
          description: "Inicia sesión para continuar",
        },
        forbidden: { title: "Acceso denegado", description: "Acceso denegado" },
        notFound: {
          title: "No encontrado",
          description: "No hay llamada en vuelo para este callId",
        },
        server: {
          title: "Error del servidor",
          description: "Fallado para cancelar la llamada de la herramienta",
        },
        network: {
          title: "Error de red",
          description: "Error de red al cancelar",
        },
        unknown: {
          title: "Error desconocido",
          description: "Ocurrió un error inesperado",
        },
      },
      success: {
        title: "Llamada de herramienta cancelada",
        description:
          "Se interrumpió la llamada de la herramienta de ejecución.",
      },
    },
  },
  detachCall: {
    post: {
      title: "Detach Tool llamada",
      titleShort: "Detach Call",
      description:
        "Actualizar una llamada de herramienta que sigue funcionando para desprender por su callId : sigue funcionando en el fondo, su resultado es descartado, y el giro está desbloqueado ahora. Utilice el currículum-cuando se hace en lugar si necesita el resultado.",
      errors: {
        validation: {
          title: "Error de validación",
          description: "callId es necesario",
        },
        unauthorized: {
          title: "Se requiere autenticación",
          description: "Inicia sesión para continuar",
        },
        notOwner: {
          title:
            "Esta llamada pertenece a otro usuario. Solo puedes desacoplar tus propias llamadas.",
        },
        forbidden: { title: "Acceso denegado", description: "Acceso denegado" },
        notFound: {
          title: "No encontrado",
          description: "No hay llamada en vuelo para este callId",
        },
        server: {
          title: "Error del servidor",
          description: "Failed to detach the tool call",
        },
        network: {
          title: "Error de red",
          description: "Error de red mientras se separa",
        },
        unknown: {
          title: "Error desconocido",
          description: "Ocurrió un error inesperado",
        },
      },
      success: {
        title: "Herramienta llamada desprendido",
        description:
          "La llamada continúa en el fondo; su resultado es descartado.",
      },
    },
  },
  resumeWhenDone: {
    post: {
      title: "Mover herramienta llamada a la base",
      titleShort: "Herramienta de fondo",
      description:
        "Deje que una llamada de herramienta todavía funcionando termine en el fondo por su callId. El giro termina y el hilo revive con el resultado cuando el trabajo se completa.",
      errors: {
        validation: {
          title: "Error de validación",
          description: "callId es necesario",
        },
        unauthorized: {
          title: "Se requiere autenticación",
          description: "Inicia sesión para continuar",
        },
        forbidden: { title: "Acceso denegado", description: "Acceso denegado" },
        notFound: {
          title: "No encontrado",
          description: "No hay llamada en vuelo para este callId",
        },
        server: {
          title: "Error del servidor",
          description: "Failed to background the tool call",
        },
        network: {
          title: "Error de red",
          description: "Error de red mientras se basa",
        },
        unknown: {
          title: "Error desconocido",
          description: "Ocurrió un error inesperado",
        },
      },
      success: {
        title: "Herramienta llamada Antecedentes",
        description: "La llamada continúa en el fondo.",
      },
    },
  },
  tools: {
    // Translations moved to system/help/get - see system/help/i18n/en/index.ts
    get: {
      title: "Ayuda de herramienta - Descubra las herramientas disponibles",
      description:
        "Busque y descubra todas las herramientas AI disponibles para usted. Utilice la consulta para buscar por nombre, descripción o alias. Utilice la categoría para filtrar por categoría de herramientas. Devuelve nombres de herramientas, descripciones, alias y metadatos.",
      category: "Herramientas AI",
      tags: {
        tools: "herramientas",
      },
    },
  },
  executor: {
    errors: {
      toolNotFound: "Herramienta no encontrada: {{toolName}}",
      paymentRefusedStop:
        "{{refusal}} No vuelvas a llamar a {{toolName}} en esta respuesta. Dile al usuario que necesita más créditos y termina la respuesta sin la herramienta.",
      paymentRefusedSkip:
        "No ejecutado: {{toolName}} ya fue rechazado por falta de créditos en esta respuesta. Dile al usuario que necesita más créditos y termina la respuesta sin la herramienta.",
      parameterValidationFailed: "Validación del parámetro falló: {{errors}}",
      executionFailed: "La ejecución de la herramienta falló",
    },
  },
  factory: {
    errors: {
      executionFailed: "La ejecución de la herramienta falló",
    },
    descriptions: {
      noParametersRequired: "No se requieren parámetros para este punto final",
    },
  },
  converter: {
    constants: {
      examplePrefix: "\n\nEjemplo: ",
      underscore: "_",
      dollarOne: "$1",
      dollarTwo: "$2",
      space: " ",
      endpointForPrefix: "Endpoint for ",
      hiddenPlaceholder: "[hidden]",
    },
  },
  discovery: {
    constants: {
      underscore: "_",
      dollarOne: "$1",
      dollarTwo: "$2",
    },
  },
  registry: {
    errors: {
      initializationFailed:
        "No se ha logrado la inicialización del registro de herramientas",
    },
  },
};
