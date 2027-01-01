/* eslint-disable i18next/no-literal-string */
import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tags: {
    cortex: "Cortex",
  },
  category: "Cortex",
  projectFolder: {
    outside:
      "Esta ejecución trabaja en {{folder}} y solo cambia archivos ahí, salvo la carpeta .git. Indica una ruta dentro de ella.",
    readOnly:
      "Esta ejecución solo puede leer {{folder}}. Para cambiar archivos, iníciala con acceso de escritura.",
  },
  pin: {
    loaded: "Regla: este archivo se carga en cada conversación.",
    notLoaded:
      "Guardado, pero no es una regla: una conversación solo ve este archivo si encaja con el tema o si se abre. Fíjalo para cargarlo en cada conversación.",
    archived:
      "Este archivo está archivado, por eso no se carga en las conversaciones. Fíjalo para que vuelva a ser una regla.",
    unread:
      "Todavía no es una regla: el texto dice «pinned: true», pero el archivo no está fijado y las conversaciones no lo cargan. Fíjalo o borra esa línea.",
    wrongFolder:
      "«pinned: true» no hace nada aquí: solo los archivos de /memories se cargan en cada conversación. Si es una regla, mueve el archivo allí.",
    others:
      "{{note}} Los archivos fijados comparten {{totalLimit}} caracteres, primero los más recientes. No se cargan enteros: {{paths}}.",
    on: "Regla en cada chat",
    saveFirst: "Guarda primero tus cambios",
    badge: "Se aplica en todos los chats",
    badgeCut: "Demasiado largo: solo vale el principio",
    cutByFile:
      "Este archivo está fijado, pero es demasiado largo: {{chars}} caracteres, y de cada archivo fijado se cargan hasta {{fileLimit}}. Las líneas {{from}}-{{to}} no llegan a las conversaciones. Acorta el archivo o pasa esas líneas a otro archivo fijado.",
    cutByTotal:
      "Este archivo está fijado, pero entre todos los archivos fijados se cargan hasta {{totalLimit}} caracteres, primero los más recientes. Las líneas {{from}}-{{to}} no llegan a las conversaciones. Acorta o desfija otros archivos.",
  },
  dream: {
    receipt: {
      numbers: "Qué se leyó y cuánto costó",
      doubts: "¿Esto sigue siendo así?",
      doubtsWhy: "Se queda, porque tú no dijiste nada al respecto.",
      documents: "Documentos que pediste cambiar",
      documentCredits: "{{credits}} créditos",
      lines: "De otros, no de ti",
      linesWhy:
        "Anotado con su fuente, todavía no en tus notas. Si lo confirmas, pasa a ellas.",
      lastRun: "Anotado por tu IA",
      messages: "Mensajes nuevos leídos",
      files: "Archivos cambiados leídos",
      changed: "Archivos actualizados",
      credits: "Créditos",
      unchanged: "No hubo nada que cambiar en las notas.",
      more: "Queda más por leer. La próxima ejecución sigue desde aquí.",
    },
    names: {
      night: "Noche del {{date}}",
      week: "Repaso semanal, {{date}}",
    },
    others: {
      own: "De tus chats, {{date}}",
      title: "Anotado de otros",
      file: "Según {{path}}, {{date}}",
      agreed:
        "Según una respuesta que aceptaste en el chat «{{chat}}», {{date}}",
    },
    noRoom:
      "No quedan créditos suficientes para la revisión de memoria: la siguiente parte necesita hasta {{credits}}. No se ha cobrado nada ni se pierde nada, la próxima revisión sigue desde ahí.",
    unreadable: "La respuesta del modelo no era una lista de cambios.",
    stopped:
      "La revisión de memoria se detuvo. Lo terminado se queda y el resto espera a la próxima.",
    chatTitle: "Revisión de memoria {{day}}",
    conflict:
      "{{path}} cambió después de que la revisión de memoria leyera el archivo. Se conserva el texto más reciente y no se guardó nada de esta parte.",
    notStored:
      "No se pudo guardar esta parte de la revisión de memoria. Ningún archivo ha cambiado. La próxima revisión la retomará.",
  },
  refused: {
    needsProposal:
      'El usuario no ha nombrado {{path}}. Borrar o mover un archivo así, o cambiar más de {{limit}}, necesita su visto bueno. No se ha cambiado nada. Llama a {{tool}} con {"changes":[{"path":"...","action":"change","what":"..."}]} y pon todos los archivos que quieres cambiar, mover o borrar: el usuario ve la lista y la confirma. Los archivos nuevos no lo necesitan.',
    locked:
      "{{path}} está bloqueado. Solo el usuario puede cambiarlo, moverlo, borrarlo o quitar el bloqueo en Cortex. Dile al usuario qué querías cambiar.",
    needsApproval:
      "{{path}} está configurado para preguntar al usuario antes de cada cambio. No se ha cambiado nada, porque en esta ejecución no hay a quién preguntar. Dile al usuario qué cambio quieres hacer. Puede pedirlo en un chat, donde una tarjeta le pregunta, o permitir los cambios del archivo en Cortex.",
    askWithCard:
      "{{path}} está configurado para preguntar al usuario antes de cada cambio. No se ha cambiado nada y todavía no se le ha preguntado. Llama a la herramienta de Cortex solo para este cambio y sin callbackMode: entonces una tarjeta se lo pregunta.",
    lockedBecause:
      "{{path}} está bloqueado: {{reason}} Solo el usuario puede cambiarlo, moverlo, borrarlo o quitar el bloqueo. Dile al usuario qué querías cambiar.",
    loosen:
      "Solo el usuario puede rebajar la protección de {{path}}. Puedes añadir protección, no quitarla.",
    isTaken:
      "Ahora hay otro archivo en {{path}}. Primero muévelo o cámbiale el nombre.",
    onlyUserErases:
      "Solo tú puedes eliminar archivos para siempre, desde la papelera en la página de tus archivos.",
    isFolder:
      "{{path}} es una carpeta. Elige un nombre de archivo dentro de ella.",
    skillRules:
      "Esta skill tiene reglas para el asistente que solo el usuario puede quitar. Déjalas como están o pide al usuario que las cambie en la skill.",
  },
  scaffold: {
    roots: {
      memories: "memories",
      documents: "documents",
    },
    memories: {
      identity: {
        purpose: "Quién eres: nombre, rol, objetivos y estilo de comunicación",
      },
      expertise: {
        purpose: "Lo que sabes hacer: habilidades, herramientas y experiencia",
      },
      context: {
        purpose:
          "Situación actual: proyectos activos, preferencias y limitaciones",
      },
      life: {
        purpose:
          "Objetivos y situación de vida: carrera, salud, relaciones, finanzas, crecimiento y propósito",
      },
    },
    documents: {
      inbox: {
        purpose:
          "Apuntes rápidos. Guárdalos aquí y organízalos cuando tengas el contexto.",
        icon: "inbox",
      },
      projects: {
        purpose: "Trabajo en curso. Una subcarpeta por proyecto.",
        icon: "folder-open",
      },
      knowledge: {
        purpose: "Material de referencia que vale la pena conservar",
        icon: "book-open",
      },
      journal: {
        purpose: "Entradas con fecha: ideas, reflexiones y observaciones",
        icon: "pen-line",
      },
      templates: {
        purpose: "Plantillas reutilizables para tareas recurrentes",
        icon: "layout-template",
      },
    },
  },
  templates: {
    memories: {
      identity: {
        name: {
          name: "Nombre",
          content: `---\npriority: 100\ntags: [identity]\n---\n\n<!-- Tu nombre y cómo prefieres que se dirijan a ti. La IA completará este campo durante tu primera conversación. -->\n`,
        },
        role: {
          name: "Rol",
          content: `---\npriority: 100\ntags: [identity, work]\n---\n\n<!-- Tu rol profesional, qué haces y en qué contexto trabajas. -->\n`,
        },
        goals: {
          name: "Objetivos",
          content: `---\npriority: 90\ntags: [identity, goals]\n---\n\n<!-- Tus objetivos principales: qué quieres crear, conseguir o mejorar a corto y largo plazo. -->\n`,
        },
        communication: {
          name: "Comunicación",
          content: `---\npriority: 85\ntags: [identity, style]\n---\n\n<!-- Cómo prefieres comunicarte: tono, detalle, formato, qué te molesta y qué valoras. -->\n`,
        },
      },
      expertise: {
        skills: {
          name: "Habilidades",
          content: `---\npriority: 80\ntags: [expertise]\n---\n\n<!-- Tus habilidades técnicas y profesionales. ¿En qué tienes experiencia y qué estás aprendiendo? -->\n`,
        },
        tools: {
          name: "Herramientas",
          content: `---\npriority: 75\ntags: [expertise, tech]\n---\n\n<!-- Herramientas, lenguajes, frameworks y plataformas que usas habitualmente. Tecnologías que prefieres. -->\n`,
        },
        background: {
          name: "Trayectoria",
          content: `---\npriority: 70\ntags: [expertise]\n---\n\n<!-- Tu trayectoria, tu experiencia y cómo llegaste hasta aquí. Ayuda a la IA a entender el contexto de cada interacción. -->\n`,
        },
      },
      context: {
        projects: {
          name: "Proyectos",
          content: `---\npriority: 80\ntags: [context, projects]\n---\n\n<!-- Proyectos activos: en qué trabajas y qué importa más ahora. -->\n`,
        },
        preferences: {
          name: "Preferencias",
          content: `---\npriority: 70\ntags: [context]\n---\n\n<!-- Cómo prefieres trabajar, qué te retrasa y qué te ayuda a concentrarte. -->\n`,
        },
        constraints: {
          name: "Límites",
          content: `---\npriority: 65\ntags: [context]\n---\n\n<!-- Límites, reglas estrictas y condiciones innegociables sobre cómo debe actuar la IA contigo. -->\n`,
        },
      },
      life: {
        career: {
          name: "Carrera",
          content: `---\npriority: 90\ntags: [life, career, goals]\n---\n\n## Situación actual\n\n<!-- ¿En qué trabajas ahora? Rol, empresa o proyecto, nivel de ingresos y satisfacción del 1 al 10. -->\n\n## Objetivos\n\n<!-- A corto plazo (este mes): -->\n<!-- A mediano plazo (este año): -->\n<!-- A largo plazo (3-5 años): -->\n\n## Proyectos activos\n\n<!-- ¿Qué proyectos de /documents/projects/ impulsan tu carrera ahora? ¿De qué manera? -->\n\n## Obstáculos\n\n<!-- ¿Qué problema cambiaría todo si lo resolvieras? ¿Cuál es el mayor obstáculo? -->\n\n## Patrones\n\n<!-- Patrones en tu carrera: qué te atrae una y otra vez, qué te agota y qué te da energía. -->\n`,
        },
        health: {
          name: "Salud",
          content: `---\npriority: 90\ntags: [life, health, goals]\n---\n\n## Situación actual\n\n<!-- Haz un balance sincero: estado físico, estado mental, calidad del sueño, afecciones y preocupaciones. -->\n\n## Rutinas\n\n<!-- Lo que haces hoy: ejercicio, horarios de sueño y hábitos alimentarios. -->\n\n## Energía\n\n<!-- ¿Qué te recarga? ¿Qué te agota? ¿En qué momentos del día o de la semana tienes más claridad? -->\n\n## Objetivos\n\n<!-- A corto plazo (este mes): -->\n<!-- A largo plazo (este año): -->\n\n## Obstáculos\n\n<!-- ¿Qué te impide mejorar tu salud? ¿Tiempo, motivación, información o entorno? -->\n`,
        },
        relationships: {
          name: "Relaciones",
          content: `---\npriority: 85\ntags: [life, relationships, goals]\n---\n\n## Círculo cercano\n\n<!-- Las 3-5 personas más importantes. Pareja, familia y amistades más cercanas. ¿Cómo va la relación con cada una? -->\n\n## Situación actual\n\n<!-- ¿Cómo van tus relaciones? ¿A quién sientes cerca? ¿De quién te has distanciado? -->\n\n## Tiempo y dedicación\n\n<!-- ¿Quién necesita más atención de tu parte? ¿A qué relaciones dedicas demasiada o muy poca energía? -->\n\n## Objetivos\n\n<!-- ¿Qué quieres construir o reparar en tus relaciones este año? -->\n\n## Obstáculos\n\n<!-- ¿Qué te estorba? ¿Tiempo, distancia, conflictos pendientes o conversaciones que evitas? -->\n`,
        },
        finances: {
          name: "Finanzas",
          content: `---\npriority: 85\ntags: [life, finances, goals]\n---\n\n## Situación actual\n\n<!-- Ingresos y gastos mensuales. Ahorros y deudas. Estabilidad del 1 al 10. -->\n\n## Fondo de emergencia\n\n<!-- ¿Cuántos meses podrías cubrir tus gastos sin ingresos? -->\n\n## Objetivos\n\n<!-- A corto plazo (este mes): -->\n<!-- A largo plazo (este año): -->\n\n## Crecimiento\n\n<!-- ¿Cómo construyes patrimonio o seguridad económica? Inversiones, ingresos extra y habilidades que generan ingresos. -->\n\n## Obstáculos\n\n<!-- ¿Cuál es tu mayor riesgo u obstáculo financiero ahora? -->\n`,
        },
        growth: {
          name: "Crecimiento",
          content: `---\npriority: 85\ntags: [life, growth, learning, goals]\n---\n\n## Enfoque actual\n\n<!-- ¿Qué estás aprendiendo o desarrollando ahora? ¿Qué empieza a fluir? -->\n\n## Habilidades por desarrollar\n\n<!-- ¿Qué habilidad o conocimiento te permitiría dar el siguiente paso? -->\n\n## Objetivos\n\n<!-- ¿Qué quieres aprender o dominar este año? Elige un objetivo concreto. -->\n\n## Recursos\n\n<!-- Libros, cursos, mentores y comunidades que te ayudan. ¿Qué te está funcionando? -->\n\n## Obstáculos\n\n<!-- ¿Qué frena tu crecimiento? ¿Tiempo, enfoque, acceso a recursos o miedo? -->\n`,
        },
        purpose: {
          name: "Propósito",
          content: `---\npriority: 95\ntags: [life, purpose, values, goals]\n---\n\n## Rumbo\n\n<!-- En una o dos frases: ¿qué da sentido a tu vida? ¿Qué quieres hacer o construir? -->\n\n## Valores fundamentales\n\n<!-- Elige de 3 a 5 valores que de verdad guíen tus decisiones cotidianas. -->\n\n## Cómo se ve el éxito\n\n<!-- Dentro de 5 años, ¿cómo sería para ti una vida bien vivida? -->\n`,
        },
      },
    },
    documents: {
      meetingNotes: {
        name: "Notas de reunión",
        content: `---\ntype: template\ntags: [meetings, template]\n---\n\n# Notas de la reunión ([Date])\n\n**Participantes:**\n**Propósito:**\n\n## Contexto\n\nExplica brevemente por qué se hizo la reunión.\n\n## Agenda\n\n1.\n2.\n3.\n\n## Decisiones clave\n\n-\n\n## Acciones pendientes\n\n- [ ] @person: tarea, fecha límite [date]\n\n## Notas\n\n---\n*Archivado desde /documents/inbox*\n`,
      },
      projectBrief: {
        name: "Ficha de proyecto",
        content: `---\ntype: template\ntags: [projects, template]\nstatus: draft\n---\n\n# Resumen del proyecto: [Name]\n\n**Responsable:**\n**Inicio:**\n**Meta:**\n\n## Problema\n\n¿Qué problema sigue abierto sin este proyecto? Explícalo en un párrafo.\n\n## Objetivo\n\nUna frase. Define un resultado concreto y, si puedes, medible.\n\n## Alcance\n\n**Incluye:**\n-\n\n**Excluye:**\n-\n\n## Criterios de éxito\n\n- [ ]\n- [ ]\n\n## Riesgos\n\n| Riesgo | Probabilidad | Impacto | Mitigación |\n|------|-----------|--------|------------|\n|      |           |        |            |\n\n## Recursos\n\nEnlaces, referencias y trabajos previos.\n`,
      },
      weeklyReview: {
        name: "Repaso semanal",
        content: `---\ntype: template\ntags: [review, weekly, template]\n---\n\n# Semana del [Date]\n\n## Qué entregaste\n\n-\n\n## Qué quedó pendiente\n\n-\n\n## Obstáculos que surgieron\n\n-\n\n## Qué aprendí\n\n-\n\n## Prioridad para la próxima semana\n\n1.\n2.\n3.\n\n## Nivel de energía (del 1 al 10)\n\nTrabajo:\nVida personal:\n\n---\n*Usa menos de 200 palabras. Escribe rápido y céntrate en lo esencial.*\n`,
      },
      decisionLog: {
        name: "Registro de decisiones",
        content: `---\ntype: template\ntags: [decisions, architecture, template]\n---\n\n# Decisión: [Title]\n\n**Fecha:**\n**Estado:** proposed | accepted | superseded | deprecated\n**Quién decide:**\n\n## Contexto\n\n¿Qué situación exigió esta decisión? ¿Qué restricciones hay?\n\n## Opciones consideradas\n\n### Opción A ([Name])\n\n**A favor:**\n**En contra:**\n\n### Opción B ([Name])\n\n**A favor:**\n**En contra:**\n\n## Decisión\n\nElegimos **la opción [X]** porque:\n\n## Consecuencias\n\n**Positivas:**\n**Negativas:**\n**Neutras:**\n\n---\n*Enlaza a este archivo desde el resumen del proyecto o el comentario correspondiente en el código.*\n`,
      },
      knowledgeArticle: {
        name: "Artículo de conocimiento",
        content: `---\ntype: template\ntags: [knowledge, reference, template]\n---\n\n# [Topic]\n\n**Última verificación:**\n**Fuente:**\n\n## Resumen\n\nEn un párrafo: ¿qué es, por qué importa y cuándo se aplica?\n\n## Cómo funciona\n\nExplica el funcionamiento básico. Incluye solo lo necesario para entenderlo o aplicarlo.\n\n## Cuándo usarlo\n\n-\n-\n\n## Cuándo evitarlo\n\n-\n\n## Ejemplos\n\n\`\`\`\npega aquí un ejemplo\n\`\`\`\n\n## Referencias\n\n-\n`,
      },
    },
  },
  enums: {
    nodeType: {
      file: "Archivo",
      dir: "Carpeta",
    },
    viewType: {
      list: "Lista",
      kanban: "Kanban",
      calendar: "Calendario",
      grid: "Cuadrícula",
      wiki: "Wiki",
    },
    syncPolicy: {
      sync: "Sincronizar",
      local: "Solo local",
    },
    protectionMode: {
      none: "La IA puede cambiarlo",
      confirm: "La IA te pregunta antes",
      block: "Solo tú puedes cambiarlo",
    },
    creditFeature: {
      write: "Escribir",
      edit: "Editar",
      search: "Buscar",
      embedding: "Embedding",
    },
  },
  folderNames: {
    memories: "Memorias",
    documents: "Documentos",
    threads: "Chats",
    uploads: "Archivos subidos",
    gens: "Medios creados",
    searches: "Búsquedas web",
    skills: "Habilidades",
    favorites: "Favoritos",
    tasks: "Tareas",
    ssh: "Equipos",
    identity: "Sobre ti",
    expertise: "Tus conocimientos y habilidades",
    context: "Preferencias y proyectos",
    life: "Tu vida",
    inbox: "Por ordenar",
    projects: "Proyectos",
    knowledge: "Conocimiento",
    journal: "Diario",
    templates: "Plantillas",
    media: "Medios guardados",
    dreamLog: "Informes nocturnos",
    private: "Privados",
    shared: "Compartidos",
    public: "Públicos",
    background: "Automáticos",
    images: "Imágenes",
    audio: "Audio",
    video: "Vídeos",
    other: "Otros",
  },
  folderPurposes: {
    memories:
      "Lo que tu IA sabe de ti. Recurre a ello cuando viene al caso en el chat.",
    documents: "Tus notas y archivos. Tu IA los consulta cuando los necesitas.",
    threads: "Todos tus chats. Cada uno se abre como chat.",
    uploads:
      "Archivos que adjuntaste en chats. Se van cuando se elimina su chat, así que guarda lo que quieras conservar.",
    gens: "Imágenes, audio y vídeos que creó tu IA. Se van cuando se elimina su chat, así que guarda lo que quieras conservar.",
    searches: "Lo que tu IA ha buscado en la web.",
    skills: "Papeles que tu IA puede adoptar. Cada uno se abre como habilidad.",
    favorites: "Las habilidades que tienes a mano.",
    tasks: "Lo que tu IA hace con horario fijo.",
    ssh: "Equipos en los que tu IA puede trabajar.",
  },
  mounts: {
    memory: "Memoria",
    document: "Documento",
    thread: "Conversación",
    skill: "Habilidad",
    task: "Tarea",
    favorite: "Favorito",
  },
  memoryBudget: {
    title: "Memoria por respuesta",
    start:
      "Antes de cada respuesta, la IA lee las primeras líneas de hasta {{notes}} notas. Lo que no cabe sigue guardado y la IA puede consultarlo.",
    full: "Antes de cada respuesta, la IA lee las primeras líneas de tus notas y hasta {{words}} palabras completas, empezando por las que mejor encajan.",
    cost: "Con este modelo son hasta {{credits}} créditos más por respuesta, menos si tienes pocas notas.",
    free: "Con este modelo no cuesta nada extra.",
    limited:
      "Elegiste {{chosen}} tokens, pero solo caben {{used}}: el resto hace falta para tus mensajes y la respuesta. Sube la longitud de la conversación o elige un modelo más grande para usar todo tu ajuste.",
    off: "La memoria está desactivada, así que la IA no lee nada de ella. Tu ajuste sigue guardado.",
    infoTitle: "Qué cuenta",
    infoBody:
      "Tus notas guardadas y, en la misma medida, pasajes de tus documentos. Las notas fijadas se leen siempre. Si la IA trabaja en varios pasos, el costo cuenta en cada paso.",
    infoMax:
      "Aquí caben como máximo {{max}} tokens. El resto queda libre para las instrucciones, las herramientas, tus mensajes y la respuesta.",
    max: "máx. con esta longitud",
  },
  button: {
    label: "Cortex",
    title: "Cortex, memoria de la IA",
    memoryOffTitle: "La memoria está desactivada",
    memoryOffDescription:
      "Este favorito no usa ni guarda memorias ni archivos de Cortex. Todo lo guardado se conserva. Para usarlo, activa Memoria en el favorito.",
    unavailableTitle: "Cortex no disponible",
    unavailableDescription:
      "Cortex está disponible en conversaciones privadas y compartidas. Abre una conversación privada para usar la memoria de la IA.",
  },
  protection: {
    title: "Quién puede cambiarlo",
  },
  nav: {
    back: "Volver",
    actions: {
      list: "Explorar",
      read: "Ver",
      write: "Escribir",
      edit: "Editar",
      delete: "Eliminar",
      move: "Mover",
      search: "Buscar",
      tree: "Árbol",
      saveMedia: "Guardar en Cortex",
      history: "Historial",
    },
    automaticMedia:
      "Colección automática: estos archivos pertenecen a sus chats y se borran con ellos. Usa «Guardar en Cortex» en un archivo para conservar una copia que se queda.",
  },
};
