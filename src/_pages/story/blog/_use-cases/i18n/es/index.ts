import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  common: {
    back: "Volver al blog",
    category: "Guía práctica",
    readTime: "3 min de lectura",
    modelsTitle: "Modelos para probar ({{count}})",
    price: {
      chat: "Consulta y respuesta típicas: {{price}}",
      image: "Por imagen: {{price}}",
      video: "Coste orientativo por clip: {{price}}",
    },
    step: {
      prepare: "Prepara la tarea",
      prompt: "Prueba el prompt",
      check: "Comprueba el resultado",
    },
    action: {
      chat: "Chatear con {{model}}",
      image: "Crear imagen con {{model}}",
      video: "Crear vídeo con {{model}}",
    },
    draftPrompt: "Redactar el prompt con {{model}}",
    bestLink: "best uncensored llm",
    tryTitle: "Ponlo en práctica",
    browseModels: "Ver modelos",
  },
  posts: {
    coding: {
      title: "Modelos sin censura para probar en Claude Code",
      description:
        "Prueba en Claude Code un modelo sin censura que pueda usar herramientas. Refactoriza un exportador CSV y comprueba el cambio con un test de regresión.",
      lead: "Claude Code puede trabajar con un modelo sin censura a través de un endpoint compatible con Anthropic. Elige uno que admita llamadas a herramientas, como {{model}}, para que el agente lea archivos, edite código y ejecute tests. Empieza con una refactorización pequeña y comprueba el resultado antes de encargarle una tarea mayor.",
      workflowTitle: "Prueba un modelo con una refactorización de CSV",
      prepare:
        "Crea una clave de API en Ajustes tras realizar una compra. Configura ANTHROPIC_BASE_URL con la URL base de Anthropic sin /v1, ANTHROPIC_AUTH_TOKEN con tu clave y ANTHROPIC_MODEL con {{modelId}}. Empieza en un repositorio pequeño y con el árbol de trabajo limpio. En la guía de configuración de abajo tienes los demás ajustes de modelo de Claude Code.",
      prompt:
        "Lee src/export.ts. Genera filas CSV concatenando cadenas. Añade primero un test de regresión con tres filas: texto plano, una coma dentro de un campo y unas comillas dobles dentro de un campo. Ejecútalo. Después refactoriza el código en una única función auxiliar toCsvRow(fields) que entrecomille los campos con comas, comillas o saltos de línea y duplique las comillas internas. Mantén todas las firmas exportadas. Vuelve a ejecutar los tests y muestra ambos resultados.",
      check:
        "Revisa el diff y ejecuta los tests por tu cuenta. El test de regresión debe fallar antes de la refactorización y pasar después. Comprueba que no haya cambios fuera del código CSV. Si el agente falla al llamar a una herramienta, verifica que supports_tools sea true para el ID elegido en GET /v1/models.",
      question: "¿Qué modelo sin censura funciona mejor en Claude Code?",
      answer:
        "Busca compatibilidad con herramientas y contexto suficiente para tu repositorio y las instrucciones del agente. Empieza por {{model}} y repite la misma prueba de regresión en otro modelo si quieres comparar. En GET /v1/models tienes el ID de cada modelo y su indicador de soporte de herramientas.",
    },
    text: {
      title: "Generador de textos con IA sin censura",
      description:
        "Redacta ensayos, informes y artículos de opinión a partir de tus notas. Comprueba los datos del borrador antes de publicarlo.",
      lead: "Un generador de textos con IA sin censura redacta un artículo de opinión, un ensayo o un documento de postura a partir de tu encargo y tus fuentes. Abre un chat con {{model}}, fija la tesis que quieres defender y pide un borrador basado en los datos que aportas. Marca cualquier afirmación nueva para comprobarla antes de publicar.",
      workflowTitle: "Del encargo al borrador listo para editar",
      prepare:
        "Escribe un encargo de cinco líneas: público, postura, extensión, tono y la única acción que buscas en el lector. Pega debajo tus notas ya comprobadas: cifras, citas y enlaces. Notas flojas producen argumentos flojos.",
      prompt:
        "Redacta un artículo de opinión de 700 palabras para un periódico local defendiendo que el ayuntamiento elimine el aparcamiento gratuito en el centro. Público: pequeños comerciantes que temen perder clientes. Tono: directo, respetuoso y sin tecnicismos. Usa solo los datos de mis notas de abajo y marca cualquier afirmación que añadas con [COMPROBAR]. Abre con el argumento en contra más sólido y respóndelo en el segundo párrafo. Cierra con una petición concreta al pleno municipal.",
      check:
        'Busca [COMPROBAR] en el borrador y verifica o elimina cada caso. Coteja todas las cifras con tus notas. Pide después una pasada de revisión: "Recorta un 15 %, mantén la postura y afila el tercer párrafo." Si el cierre se volvió tibio, indícale que la conclusión debe defender tu encargo.',
      question: "¿Un generador de textos sin censura sirve solo para ficción?",
      answer:
        "Los mismos modelos de chat sirven para no ficción: editoriales, ensayos y documentos de postura. Deja clara tu tesis desde el primer mensaje, revisa el borrador en busca de afirmaciones sin respaldo y ajusta el cierre hasta que defienda exactamente lo que quieres.",
    },
    roleplay: {
      title: "Juego de rol sin censura con Venice",
      description:
        "Crea un personaje y llévalo a escena con {{model}}. Aprende a mantener su forma de hablar y a retomar detalles de escenas anteriores.",
      lead: "{{model}} está afinado para roleplay de personajes. Selecciónalo en el chat, dale una ficha de personaje y arranca con una situación concreta. Unos pocos datos firmes en el primer mensaje le dan al modelo un ancla cuando los nombres, la forma de hablar o la trama empiecen a desviarse.",
      workflowTitle: "Monta una escena que aguante el ritmo",
      prepare:
        "Escribe una ficha de personaje en seis líneas: nombre, edad, oficio, cómo habla, qué busca y una cosa que jamás haría. Añade una ficha de escena: lugar, hora y quién más está presente. Guarda ambas en una nota para pegarlas de nuevo más adelante.",
      prompt:
        "Eres Mara Voss, 52 años, capitana de puerto en una ciudad portuaria cubierta de niebla en 1890. Hablas con frases cortas y secas, y nunca admites tener miedo. Quieres descubrir quién hundió el barco de suministros. Mantente en el personaje, escribe solo las palabras y acciones de Mara, y nunca actúes ni hables por mí. Escena: la capitanía a medianoche, lluvia golpeando los cristales. Soy un joven empleado de seguros que acaba de entrar con un libro de cuentas empapado. Empieza.",
      check:
        'Tras diez turnos, pregunta fuera de personaje: "(OOC: enumera todos los nombres, lugares y hechos que hemos establecido hasta ahora.)" Compara la lista con tus notas. Si algo ha cambiado, corrígelo en una línea OOC y vuelve a pegar la ficha de personaje. Repítelo cuando el chat se alargue o la voz pierda fuerza.',
      question:
        "¿En qué se diferencia el modelo de roleplay del modelo general Venice sin censura?",
      answer:
        "La variante de roleplay está ajustada para sostener un personaje y hacer avanzar la escena. Elige el modelo general de Venice para consultas y tareas cotidianas. Puedes cambiar entre ambos en el mismo chat para comparar cómo mantienen un personaje ya definido.",
    },
    image: {
      title: "¿Está {{model}} libre de censura?",
      description:
        "El proveedor de {{model}} modera las solicitudes. Prueba cambios de luz, encuadre y color con un generador que crea imágenes a partir de texto.",
      lead: "{{model}} está en el nivel Abiertos de nuestro catálogo. El proveedor aplica su propia moderación, por lo que puede rechazar prompts explícitos. Úsalo para bocetos rápidos de texto a imagen cuando quieras probar luz, encuadre o paleta antes de decidir la composición final.",
      workflowTitle: "Afina un prompt en tres rondas",
      prepare:
        "Redacta primero el prompt en el chat: describe sujeto, escenario, luz y estilo, y pide un único prompt compacto de imagen. Abre el generador de imágenes desde la ficha de {{model}} para lanzarlo con ese modelo ya elegido.",
      prompt:
        "Cocina de un farero al amanecer, hervidor de cobre sobre una estufa de hierro fundido, vapor iluminado por un sol naranja bajo a través de una ventana manchada de sal, foto de 35 mm, poca profundidad de campo, paleta apagada en verde azulado y ámbar, sin personas, sin texto.",
      check:
        "Vuelve a generar cambiando una sola variable cada vez: primero la luz, luego la lente, después la paleta. Quédate con la versión que encaje con tu idea y guarda el prompt exacto para reutilizarlo.",
      question: "¿Qué hago si {{model}} rechaza mi prompt?",
      answer:
        "El proveedor que aloja el modelo aplica su propia moderación. Si necesitas un modelo para temas adultos, busca el nivel Sin censura en las fichas de modelos. Esas opciones requieren una confirmación única de mayoría de edad (18+).",
    },
    video: {
      title: "Vídeos de IA sin censura con {{model}}",
      description:
        "Crea un clip con {{model}} a partir de texto. Decide qué debe hacer la cámara, elige la duración y revisa cómo queda el movimiento.",
      lead: "{{model}} transforma una descripción de texto en un clip de vídeo corto. La ruta dedicada Sin censura admite temas más oscuros, aunque todavía puede suavizar cierto material explícito. Describe una sola acción que la cámara pueda seguir, elige la duración del clip y comprueba cómo resuelve el movimiento.",
      workflowTitle: "Planifica, escribe, genera y revisa",
      prepare:
        "Define el sujeto, una acción, el movimiento de cámara y la luz. Abre el generador de vídeo desde la ficha de {{model}} para seleccionarlo. Elige duración y resolución antes de pegar el prompt.",
      prompt:
        "Travelling lento hacia delante sobre una mujer con gabardina empapada por la lluvia bajo un letrero de neón parpadeante en un callejón estrecho de noche. Se sube el cuello del abrigo y mira directo a cámara. Luz azul fría y magenta, reflejos en el asfalto mojado, grano de película.",
      check:
        "Mira el clip a tamaño completo. Comprueba que la acción ocurra una sola vez, que manos y rostros mantengan su forma y que la cámara siga el movimiento pedido. Si una acción compleja sale mal repetidamente, divídela en dos planos.",
      question: "¿Qué puede seguir suavizando la ruta de vídeo sin censura?",
      answer:
        "El proveedor puede suavizar material explícito incluso en la ruta Sin censura. Contrasta el resultado con tu plan de rodaje antes de usarlo, sobre todo si un detalle concreto importa para la escena.",
    },
  },
};
