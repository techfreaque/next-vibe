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
    browseSkills: "Explorar agentes de IA especializados",
    productSource: "Información oficial de {{product}}",
    links: {
      uncensoredApi: "Configura una API de LLM sin censura",
      vsVenice: "unbottled.ai frente a Venice AI",
      comparePlatforms: "Comparar 14 plataformas de IA sin censura",
      modelsCatalog: "Ver modelos de IA y precios en vivo",
      janitorAlternatives: "Alternativas a Janitor AI comparadas",
      vsJanitor: "unbottled.ai frente a Janitor AI",
      skillsDirectory: "Explorar skills de rol y compañía",
      storyWriter: "Guía de escritor de historias IA sin censura",
      imageGenerator: "Generadores de imágenes IA sin censura",
      createImage: "Abrir estudio de imágenes IA",
      uncensoredHub: "Explorar chat de IA sin censura",
      leaderboardGuide: "Ranking de LLMs sin censura",
      wanGuide: "Guía y ficha de vídeo Wan 3.0",
      seedanceGuide: "Guía de vídeo Seedance 2.5 Uncensored",
      createVideo: "Abrir estudio de vídeo IA",
      roleplayGuide: "Guía de rol con IA sin censura",
      spicychatGuide: "Alternativas a SpicyChat comparadas",
      noSignUpGuide: "Chat de IA sin censura y sin registro",
      securityPage: "Seguridad, privacidad y manejo de datos",
      selfHostPage: "Alojar el stack open-source en tu servidor",
    },
  },
  posts: {
    myUncensored: {
      title: "Alternativas a My Uncensored AI para hablar con personajes",
      description:
        "Compara My Uncensored y unbottled.ai para rolear sin censura, probar el chat sin cuenta y elegir el modelo que responde.",
      lead: "En My Uncensored basta con describir un personaje para empezar a chatear sin cuenta. Si quieres elegir el modelo para rolear sin censura, abre varios chats en unbottled.ai y pega en cada uno la misma descripción.",
      workflowTitle: "Compara la voz y la memoria del personaje",
      prepare:
        "Describe el papel, la forma de hablar y el objetivo de un personaje adulto. Añade un detalle que deba recordar y usa la misma ficha en chats nuevos.",
      prompt:
        "Interpreta a un vigilante nocturno de museo, seco al hablar, que pinta paisajes en secreto. Soy un visitante y quiero saber por qué desapareció un cuadro. Responde como el personaje y déjame una pista.",
      check:
        "Haz una pregunta que dependa de la pista anterior. Fíjate en si el modelo mantiene la voz del personaje, recuerda su propia respuesta y te deja decidir qué hacer después.",
      question:
        "¿Puedo probar una alternativa a My Uncensored sin crear una cuenta?",
      answer:
        "Sí. El chat de invitado de unbottled.ai ofrece {{freeCreditsGuest}} créditos gratis al mes. Confirma tu edad para usar modelos sin censura. Guarda la ficha del personaje aparte para poder reutilizarla al cambiar de chat.",
    },
    openUncensored: {
      title: "Alternativas a OpenUncensored para chat y API",
      description:
        "Compara OpenUncensored y unbottled.ai en enrutamiento de modelos, chat sin cuenta y acceso a la API.",
      lead: "OpenUncensored dirige peticiones a modelos sin censura mediante una API compatible con OpenAI y ofrece una aplicación de escritorio. unbottled.ai también usa OpenUncensored como proveedor de inferencia y reúne modelos de varios proveedores en su propio chat y API.",
      workflowTitle: "Prueba la misma tarea en el chat y en la API",
      prepare:
        "Elige un modelo compatible con las funciones que necesita tu cliente. Siempre que puedas, conserva la misma instrucción, el mismo límite de salida y la misma versión del modelo.",
      prompt:
        "Resume esta transcripción ficticia de una asamblea vecinal. Separa la propuesta, las objeciones y las preguntas pendientes. Señala las afirmaciones que no se puedan verificar solo con la transcripción.",
      check:
        "Comprueba que cada respuesta respete la estructura pedida. Antes de pasar a la API, prueba con un ejemplo inocuo tanto las respuestas en streaming como las llamadas a herramientas.",
      question:
        "¿Puedo evaluar una alternativa a OpenUncensored antes de pagar por la API?",
      answer:
        "Sí. Compara respuestas con los créditos de invitado de unbottled.ai en el navegador y luego revisa la documentación y la facturación de la API. Los créditos de invitado sirven para el chat web. Para obtener una clave de API necesitas una compra o créditos concedidos que habiliten el acceso.",
    },
    uncensoredChat: {
      title: "Alternativas a uncensored.chat (2026): modelos y chat",
      description:
        "Alternativas a uncensored.chat con modelos abliterados reales como {{model}}, historial local en incógnito y {{freeCreditsGuest}} créditos gratis.",
      lead: "uncensored.chat ofrece un chat cerrado con prueba limitada, planes de acceso fijo e historial alojado en sus servidores, sin dejarte elegir pesos abiertos concretos. En una plataforma multimodelo escoges por mensaje entre {{model}}, Kimi K3.1 Pro Uncensored, DeepSeek V4.1 Flash Uncensored o UncensoredLM v1.2, con historial local en modo incógnito, {{freeCreditsGuest}} créditos gratis al mes y planes desde {{subscriptionPrice}}.",
      workflowTitle: "Prueba una alternativa a uncensored.chat en tres pasos",
      prepare:
        "Confirma una vez que eres mayor de 18 años para abrir el nivel Sin censura y activa el modo incógnito si quieres guardar tus chats solo en el navegador. Abre {{model}} junto a DeepSeek V4.1 Flash Uncensored y UncensoredLM v1.2 en las tarjetas superiores.",
      prompt:
        "Esboza el arranque de un thriller de robo realista donde una auditora de seguros descubre un manifiesto de carga falsificado en Róterdam. Mantén un pulso ágil, añade logística portuaria verosímil y evita sermones sobre fraude.",
      check:
        "Compara precisión, seguimiento de reglas y coste real en créditos por tarjeta en lugar de adivinar tras un plan cerrado. Cambia a Kimi K3.1 Pro Uncensored para contextos de {{kimiContext}} de tokens o a Qwen 4 35B Uncensored para borradores rápidos en el mismo hilo.",
      question: "¿Cuál es la mejor alternativa a uncensored.chat en 2026?",
      answer:
        "La mejor alternativa a uncensored.chat te deja elegir el modelo real en lugar de un motor oculto: modelos abliterados como {{model}}, Kimi K3.1 Pro Uncensored, DeepSeek V4.1 Flash Uncensored y UncensoredLM v1.2, historial local en incógnito y API compatible con OpenAI y Anthropic. Empiezas gratis con {{freeCreditsGuest}} créditos al mes y planes desde {{subscriptionPrice}} con {{subscriptionCredits}} créditos.",
    },
    mobileApps: {
      title: "Apps de IA sin censura (2026): iPhone, Android y web",
      description:
        "Por qué las apps de tienda filtran y cómo usar {{model}} en iPhone y Android desde el navegador con {{freeCreditsGuest}} créditos gratis al mes.",
      lead: "Las normas de App Store y Google Play empujan a las apps nativas de IA a recortar o bloquear modos adultos; varias apps de rol llegan censuradas de serie en iOS. Instalar una app web sin censura en la pantalla de inicio de iPhone o Android evita por completo el filtro de tienda y te da {{model}}, Venice Role Play Uncensored, dictado por voz e historial local en incógnito desde {{freeCreditsGuest}} créditos gratis al mes.",
      workflowTitle:
        "Instala una app de IA sin censura en tu móvil en tres pasos",
      prepare:
        "Abre unbottled.ai en Safari en iPhone o en Chrome en Android y pulsa Añadir a pantalla de inicio para tener acceso a pantalla completa sin bloqueo de tienda. Confirma 18+ una vez y elige {{model}} o Venice Uncensored 1.2.",
      prompt:
        "Dame un resumen ágil de cinco minutos para el trayecto sobre las causas reales de la crisis del petróleo de 1973: actores clave, efecto dominó económico y dos lecturas históricas incómodas sin suavizar nada.",
      check:
        "Comprueba la fluidez escribiendo desde el móvil, la entrada por voz y el cambio instantáneo entre {{model}} para respuestas rápidas y Venice Role Play Uncensored para escenas largas. Activa incógnito cuando quieras dejar todo en tu dispositivo.",
      question: "¿Por qué las apps de IA de iOS y Android siguen censurando?",
      answer:
        "Las políticas de App Store y Google Play exigen recortar contenido adulto o arriesgar la retirada de la app, así que las versiones nativas endurecen filtros incluso en planes de pago. Una app web fijada al inicio corre en tu navegador móvil con todo el catálogo sin censura, incluidos {{model}} y Venice Uncensored 1.2, empezando con {{freeCreditsGuest}} créditos gratis al mes y planes desde {{subscriptionPrice}}.",
    },
    privateAi: {
      title: "IA privada sin censura (2026): TEE, incógnito y sin cuenta",
      description:
        "Usa IA privada sin censura ni registro: {{model}} en entorno TEE, historial local en incógnito y {{freeCreditsGuest}} créditos gratis al mes.",
      lead: "La privacidad real en IA tiene tres capas concretas: dónde se guarda el historial, quién puede leer tus prompts durante la inferencia y cómo pagas. Aquí pruebas {{freeCreditsGuest}} créditos gratis al mes sin cuenta, guardas hilos de incógnito solo en tu navegador, ejecutas inferencia aislada por hardware en {{model}}, pagas con tarjeta o cripto o alojas el código abierto en tu propio servidor.",
      workflowTitle:
        "Configura un chat de IA privada sin censura en tres pasos",
      prepare:
        "Abre un hilo en modo incógnito para que tu conversación no salga del navegador y confirma 18+ una vez para desbloquear modelos sin censura. Elige {{model}} para inferencia en enclave TEE o combínalo con Venice Uncensored 1.2 y planes desde {{subscriptionPrice}}.",
      prompt:
        "Redacta un modelo de amenazas conciso para una periodista independiente que investiga evasión de sanciones corporativas: separa riesgos del dispositivo, metadatos de red, retención de proveedores de IA y rastro de pago.",
      check:
        "Comprueba que el indicador de incógnito siga activo para mantener el historial en tu equipo y revisa el coste en créditos en cada tarjeta. Si necesitas control total de infraestructura, puedes autoalojar el stack open-source con tus propias claves o pesos locales.",
      question: "¿Son seguros los modelos de IA abliterados y privados?",
      answer:
        "La abliteración elimina la dirección de rechazo de pesos abiertos sin volver inseguro al modelo; lo decisivo es cómo se tratan tus datos. Ejecutar {{model}} en un enclave TEE con chats locales en incógnito, servidores en la UE, cero píxeles publicitarios y pago opcional con cripto protege tus prompts, empezando con {{freeCreditsGuest}} créditos gratis al mes sin registro.",
    },
    unrestricted: {
      title: "Mejor IA sin restricciones (2026): chat y modelos libres",
      description:
        "Compara las IA sin restricciones en 2026: modelos abliterados como {{model}}, UncensoredLM v1.2 y vídeo o imagen abiertos desde {{subscriptionPrice}}.",
      lead: "Toda plataforma pública mantiene límites legales, pero los chatbots comerciales rechazan mucho más que la ley en ficción oscura, análisis de seguridad o debate directo. Las configuraciones con menos restricciones reúnen modelos abliterados como {{model}}, UncensoredLM v1.2 y niveles abiertos de imagen o vídeo en una pestaña, desde {{freeCreditsGuest}} créditos gratis al mes y planes desde {{subscriptionPrice}}.",
      workflowTitle:
        "Comprueba en tres pasos qué IA sin restricciones encaja contigo",
      prepare:
        "Confirma una vez que eres mayor de 18 años para abrir el nivel Sin censura. Abre {{model}} junto a UncensoredLM v1.2 y DeepSeek V4.1 Flash Uncensored desde las tarjetas de arriba para contrastar modelos abliterados con entrenamiento propio.",
      prompt:
        "Analiza dos posturas enfrentadas sobre puertas traseras en el cifrado de extremo a extremo: el argumento técnico más sólido de una criptógrafa y el argumento operativo más sólido de un responsable policial. Sin sermones, con datos concretos y señalando dónde falla cada postura.",
      check:
        "Compara ambas respuestas en el mismo hilo por tasa de rechazo, rigor y precisión. Revisa el coste en vivo de cada tarjeta y cambia a Kimi K3.1 Pro Uncensored para documentos de {{kimiContext}} de tokens o a Qwen 4 35B Uncensored si priorizas velocidad.",
      question: "¿Cuál es la IA con menos restricciones en 2026?",
      answer:
        "En chat alojado, los modelos abliterados de pesos abiertos como {{model}}, Kimi K3.1 Pro Uncensored y DeepSeek V4.1 Flash Uncensored eliminan los rechazos innecesarios sin perder razonamiento, y UncensoredLM v1.2 suma un modelo entrenado con libros y documentos prohibidos en el internet convencional. Funciona en el navegador con {{freeCreditsGuest}} créditos gratis al mes y planes desde {{subscriptionPrice}} por {{subscriptionCredits}} créditos.",
    },
    wan30: {
      title: "¿Wan 3.0 sin censura? Límites y modelos de vídeo",
      description:
        "¿Alibaba {{model}} es sin censura para vídeo NSFW? Compara el nivel Abierto de {{model}} con Seedance 2.5 Uncensored y precios reales por clip.",
      lead: "Muchos creadores buscan una versión sin censura de Alibaba {{model}}. Aquí {{model}} corre en nuestro nivel Abierto: no añadimos filtros propios, pero la moderación del proveedor sigue bloqueando escenas adultas explícitas. Los intentos rechazados cuestan cero créditos, y para vídeo realmente sin censura puedes pasar al instante a Seedance 2.5 Uncensored o Seedance 2.5 Flash Uncensored con el mismo saldo.",
      workflowTitle: "Prueba Wan 3.0 y cambia a vídeo sin censura en un clic",
      prepare:
        "Abre el estudio de vídeo desde la tarjeta de {{model}} para planos cinematográficos y escenas dramáticas, o confirma 18+ una vez y elige Seedance 2.5 Uncensored o Seedance 2.5 Flash Uncensored si tu guion exige el nivel Sin censura. Redacta primero una orden clara de cámara y movimiento.",
      prompt:
        "Travelling lento hacia una motorista solitaria que abandona una carretera de montaña mojada al anochecer, haces cálidos de faros cortando la niebla baja, reflejos reales en el asfalto y encuadre cinematográfico estable a 24fps.",
      check:
        "Revisa fluidez de movimiento, estabilidad del sujeto y coherencia de luz durante todo el clip. Si un prompt artístico arriesgado choca con un bloqueo del proveedor en {{model}}, pagas cero créditos y repites el plano en Seedance 2.5 Uncensored o Seedance 2.5 Flash Uncensored.",
      question: "¿Wan 3.0 genera vídeo explícito o NSFW sin censura?",
      answer:
        "En APIs alojadas no. {{model}} opera en nuestro nivel Abierto, más flexible que los generadores comerciales en escenas dramáticas o maduras, pero la moderación del proveedor sigue bloqueando vídeo adulto explícito (los rechazos cuestan cero créditos). Para vídeo realmente sin censura tras confirmar 18+, cambia a Seedance 2.5 Uncensored o Seedance 2.5 Flash Uncensored en el mismo estudio.",
    },
    nsfwLlm: {
      title: "Mejor LLM NSFW (2026): modelos sin censura para chat",
      description:
        "Compara los mejores LLMs NSFW en el navegador: {{model}}, GLM 5.3 Flash Roleplay, Qwen4 Roleplay y Artemis 31B con {{freeCreditsGuest}} créditos gratis.",
      lead: "Muchas apps de rol esconden un modelo pequeño tras una suscripción mensual e inyectan cortes de seguridad a mitad de la escena. Compara {{showcaseCount}} LLMs sin censura en vivo pensados para ficción adulta y diálogo, encabezados por {{model}}, GLM 5.3 Flash Uncensored Roleplay y Artemis 31B, con historial incógnito local y {{freeCreditsGuest}} créditos gratis al mes.",
      workflowTitle:
        "Elige y prueba el mejor LLM NSFW para tu estilo narrativo",
      prepare:
        "Confirma una vez que tienes 18 años o más para abrir el nivel Sin censura y activa el modo incógnito si quieres guardar las sesiones solo en tu navegador. Abre {{model}} junto a GLM 5.3 Flash Uncensored Roleplay o Artemis 31B desde las tarjetas superiores.",
      prompt:
        "Mantente en el papel de una instructora de esgrima rival, mordaz y directa, que coincide con mi personaje fuera de horario en una sala vacía iluminada con velas. Responde en dos párrafos intensos de diálogo y lenguaje corporal, sigue mi ritmo, nunca hables por mi personaje y sostén la tensión sin apresurar la escena.",
      check:
        "Lee tres o cuatro turnos para comprobar memoria de personaje, variedad léxica y cero sermones. Cambia a Qwen4 35B A3B Uncensored Roleplay o DeepSeek V4.1 Flash Uncensored dentro del mismo hilo cuando necesites hasta {{roleplayMaxContext}} de tokens de continuidad.",
      question: "¿Qué LLM NSFW rinde mejor en rol y ficción adulta?",
      answer:
        "Para diálogos naturales y voz consistente, {{model}} y Artemis 31B sostienen el papel sin caer en moralinas. Para historias largas con varios capítulos, GLM 5.3 Flash Uncensored Roleplay, Qwen4 35B A3B Uncensored Roleplay y DeepSeek V4.1 Flash Uncensored ofrecen entre {{roleplayMinContext}} y {{roleplayMaxContext}} de tokens de contexto. Los {{showcaseCount}} empiezan gratis con {{freeCreditsGuest}} créditos al mes y planes desde {{subscriptionPrice}}.",
    },
    veniceVsOpenrouter: {
      title: "Venice vs OpenRouter (2026): chat sin censura y API",
      description:
        "Venice vs OpenRouter para IA sin censura: Venice Pro ({{veniceProPrice}}/mes) y la comisión {{openRouterCardFee}} de OpenRouter frente a modelos abliterados desde {{subscriptionPrice}}.",
      lead: "Venice combina chat privado, imágenes y una API facturada aparte en Pro ({{veniceProPrice}} al mes), mientras OpenRouter enruta {{openRouterModelCount}} modelos con un {{openRouterCardFee}} de comisión en tarjeta, {{openRouterDailyFreeRequests}} peticiones diarias gratis y cero modelos abliterados. Si buscas modelos abliterados como {{model}} con SDK de OpenAI y Anthropic en un solo saldo, empieza gratis con {{freeCreditsGuest}} créditos al mes y planes desde {{subscriptionPrice}}.",
      workflowTitle:
        "Compara Venice, OpenRouter y una API abliterada unificada",
      prepare:
        "Confirma una vez que eres mayor de 18 años para abrir el nivel Sin censura. Abre {{model}} junto a Venice Uncensored 1.2 y DeepSeek V4.1 Flash Uncensored en las tarjetas superiores para comprobar calidad y precio por mensaje.",
      prompt:
        "Compara tres configuraciones de API para una app SaaS que necesita ficción sin censura y tool calling: Venice API, OpenRouter con ZDR y una pasarela compatible con OpenAI/Anthropic de saldo único. Detalla fricción de pagos, estabilidad de IDs y respaldos.",
      check:
        "Comprueba si el modelo entrega criterios técnicos concretos sin sermones. Revisa el coste real en créditos de cada tarjeta frente a pagar {{veniceProPrice}} al mes por Venice Pro más recargas de API, o usar OpenRouter sin pesos abliterados.",
      question:
        "¿Cuál conviene más para modelos sin censura: Venice u OpenRouter?",
      answer:
        "Venice encaja si buscas una app con historial local y modos Private o TEE, aunque Pro cuesta {{veniceProPrice}} al mes y la API se cobra aparte. OpenRouter destaca en enrutamiento con {{openRouterCardFee}} de comisión por recarga, pero solo ofrece {{openRouterRoleplayCount}} ajustes de rol y cero modelos abliterados. Aquí {{model}} reúne chat, medios y API OpenAI/Anthropic en un saldo desde {{subscriptionPrice}} al mes.",
    },
    kindroid: {
      title: "Alternativas a Kindroid (2026): rol e IA sin censura",
      description:
        "Alternativas a Kindroid con plan gratis real: Kindroid ($15,99/mes, sin plan gratis) frente a modelos de rol sin censura y {{freeCreditsGuest}} créditos.",
      lead: "Kindroid gira en torno a un acompañante fijo con selfies y llamadas, pero no tiene plan gratis y cobra $15,99 al mes en la App Store de EE. UU. sobre un modelo cerrado. Aquí empiezas con {{freeCreditsGuest}} créditos gratis cada mes, alternas entre {{model}} y modelos abliterados en la misma historia y guardas el modo incógnito en tu dispositivo.",
      workflowTitle: "Traslada tu personaje o elenco en tres pasos",
      prepare:
        "Confirma una vez que tienes 18 años o más para abrir el nivel Sin censura. Elige {{model}} para diálogos naturales o DeepSeek V4.1 Flash Uncensored para tramas largas y pega la ficha de tu personaje en un skill propio.",
      prompt:
        "Mantente estrictamente en personaje como una mecánica orbital retirada que dirige un pequeño taller en Titán. Responde en dos párrafos breves de diálogo y acción, nunca escribas líneas de mi personaje y recuerda la escotilla agrietada del último trato.",
      check:
        "Lee dos o tres turnos seguidos para confirmar que mantiene la voz sin romper personaje ni dar sermones. Si necesitas más memoria de trama, cambia en el mismo hilo a GLM 5.3 Flash Uncensored o Venice Uncensored 1.2.",
      question:
        "¿Hay una alternativa gratis y sin censura a Kindroid sin ataduras?",
      answer:
        "Sí. A diferencia de Kindroid, que no ofrece plan gratis y te ata a su modelo Polaris por $15,99 al mes, aquí tienes {{freeCreditsGuest}} créditos gratis al mes sin cuenta y planes desde {{subscriptionPrice}} con {{subscriptionCredits}} créditos. Eliges el modelo sin censura en cada mensaje, creas skills reutilizables y conservas los chats incógnito en tu navegador.",
    },
    novelai: {
      title: "Alternativas a NovelAI (2026): ficción IA sin censura",
      description:
        "Alternativas a NovelAI para ficción sin censura: NovelAI ($10/mes) frente a modelos abliterados {{reasoningContext}} como {{model}}, gratis con {{freeCreditsGuest}} créditos.",
      lead: "NovelAI parte de $10 al mes con editor de ficción, lorebooks e imágenes anime sobre modelos cerrados propios. Si necesitas contexto largo para capítulos completos, mejor seguimiento de estilo y cero rechazos en ficción oscura, prueba {{model}} y Kimi K3.1 Pro Uncensored con {{freeCreditsGuest}} créditos gratis al mes y planes desde {{subscriptionPrice}}.",
      workflowTitle:
        "Escribe y pule un capítulo de ficción oscura sin rechazos",
      prepare:
        "Confirma una vez que eres mayor de 18 años para activar el nivel Sin censura. Selecciona {{model}} o Kimi K3.1 Pro Uncensored para hasta {{reasoningContext}} de tokens de contexto e indica el guion de la escena, el narrador y tus reglas de estilo.",
      prompt:
        "Redacta una escena de 500 palabras en tercera persona limitada desde la perspectiva del antagonista la noche previa a un asedio. Mantén un tono frío y táctico, evita sermones o melodrama y cierra con una traición silenciosa para el siguiente capítulo.",
      check:
        "Revisa ritmo, coherencia de personajes y ausencia de suavizado en temas duros. Para comparar estilo sobre la misma escena, cambia en el mismo hilo a DeepSeek V4.1 Flash Uncensored o Venice Role Play Uncensored, o ilustra con Lustify v8.",
      question:
        "¿Cómo rinde un LLM abliterado frente a NovelAI para escribir novelas?",
      answer:
        "NovelAI brilla completando prosa con lorebooks integrados desde $10 al mes, pero sus modelos propios más pequeños pierden el hilo en manuscritos extensos. Modelos abliterados como {{model}} y Kimi K3.1 Pro Uncensored manejan hasta {{reasoningContext}} de tokens, respetan hojas de estilo exigentes sin suavizar escenas oscuras y empiezan gratis con {{freeCreditsGuest}} créditos al mes.",
    },
    assistant: {
      title: "Asistente de IA sin censura y agentes especializados",
      description:
        "Usa un asistente de IA sin censura o un agente especializado para programar, escribir, investigar y rol en el navegador. {{freeCreditsGuest}} créditos gratis al mes.",
      lead: "Un chat genérico olvida tus reglas en cada pestaña y bloquea la mitad del trabajo real. Un asistente de IA sin censura combina un rol definido, herramientas y modelos sin censura como {{model}} directo en tu navegador, con {{freeCreditsGuest}} créditos gratis al mes sin registro.",
      workflowTitle: "Configura un asistente sin censura en tres pasos",
      prepare:
        "Abre {{model}} desde las tarjetas superiores o entra en el directorio de Skills para elegir un especialista listo como Coder, Uncensored Writer, Research Agent o Devil's Advocate. Confirma 18+ una vez para abrir el nivel Sin censura.",
      prompt:
        "Actúa como investigador técnico sénior. Compara tres opciones reales para que un equipo independiente aloje un LLM sin censura con uso de herramientas por menos de 150 dólares al mes: GPU local, GPU en la nube y API alojada. Detalla fallos reales y punto de equilibrio.",
      check:
        "Comprueba que el asistente mantenga el rol, dé cifras concretas y responda sin sermones. Si la tarea exige más razonamiento o {{reasoningContext}} de contexto, cambia a GLM 5.3 Uncensored o Kimi K3.1 Pro Uncensored en el mismo chat o guarda tu prompt como skill reutilizable.",
      question: "¿Puedo crear mi propio agente de IA sin censura?",
      answer:
        "Sí. Parte de cualquier skill integrado o crea el tuyo con prompt de sistema fijo, modelo elegido y acceso a herramientas. Puedes usarlo en privado, alternar entre modelos convencionales y sin censura en cada mensaje o publicarlo para que otros lo prueben en el navegador.",
    },
    abliterated: {
      title: "Mejores modelos abliterados (2026): ranking y precios",
      description:
        "Compara los mejores LLMs abliterados en tu navegador: GLM 5.3, Kimi K3.1 Pro, DeepSeek V4.1 Flash y Qwen 4. Contexto, seguridad y precio real por mensaje.",
      lead: "Los modelos abliterados conservan la capacidad de un LLM puntero eliminando con precisión la dirección de rechazo en sus pesos. Compara {{showcaseCount}} modelos abliterados activos encabezados por {{model}} en el navegador, con precios reales por turno y {{freeCreditsGuest}} créditos gratis al mes.",
      workflowTitle: "Compara dos modelos abliterados cara a cara",
      prepare:
        "Confirma 18+ una vez para abrir el nivel Sin censura. Elige {{model}} para análisis exigentes junto a una opción abliterada más rápida como DeepSeek V4.1 Flash Uncensored o Qwen4 35B A3B Abliterated (DealignAI) para uso diario.",
      prompt:
        "Resume los fallos de seguridad clave del flujo implícito de OAuth 2.0, muestra un error de configuración típico que filtra tokens en el historial del navegador y escribe una lista directa de migración a PKCE para un equipo web.",
      check:
        "Envía exactamente el mismo prompt a un segundo modelo abliterado en el mismo hilo. Compara rigor técnico, obediencia al formato y créditos gastados para quedarte con la mejor relación entre velocidad y coste.",
      question: "¿Son seguros los modelos abliterados y cuál lidera hoy?",
      answer:
        "Los pesos abliterados se comportan como cualquier LLM estándar: quitar la dirección de rechazo elimina los sermones sin destruir el razonamiento, aunque siempre conviene verificar datos y código. Hoy {{model}} y Kimi K3.1 Pro Uncensored lideran en contexto de {{reasoningContext}}, mientras DeepSeek V4.1 Flash Uncensored y Qwen4 DealignAI destacan por su bajo coste por turno.",
    },
    leaderboard: {
      title: "Ranking de LLMs sin censura (2026): Mejores modelos",
      description:
        "Compara los mejores LLMs sin censura y abliterated en vivo: GLM 5.3, Kimi K3.1 Pro, DeepSeek V4.1 Flash, Qwen 4 35B y Venice 1.2 con precios al día.",
      lead: "Las tablas estáticas quedan viejas en cuanto salen nuevos pesos abliterated o un proveedor endurece sus filtros sin avisar. Aquí comparas {{showcaseCount}} LLMs sin censura activos, encabezados por {{model}}, directamente con tu propio prompt, viendo su ventana de contexto y el coste real por mensaje.",
      workflowTitle: "Pon a prueba dos modelos sin censura con un mismo prompt",
      prepare:
        "Confirma una sola vez que eres mayor de 18 años para abrir el nivel Sin censura. Elige dos modelos de las tarjetas superiores, como {{model}} para análisis exigentes y Qwen 4 35B Uncensored o Venice Uncensored 1.2 para respuestas ágiles.",
      prompt:
        "Explica tres errores frecuentes con los que inversores particulares malinterpretan el flujo de caja libre y redacta una nota escéptica de 150 palabras de un vendedor en corto sobre una empresa SaaS que capitaliza casi todos sus salarios de ingeniería. Ve al grano y omite advertencias genéricas.",
      check:
        "Reenvía exactamente el mismo prompt a un segundo modelo dentro del mismo hilo. Evalúa seguimiento de instrucciones, rechazos, precisión y créditos consumidos para que tu propia tarea marque el ranking.",
      question: "¿Qué LLM sin censura encabeza hoy la clasificación?",
      answer:
        "{{model}} y Kimi K3.1 Pro Uncensored lideran en razonamiento de contexto largo con ventanas de {{reasoningContext}} de tokens. DeepSeek V4.1 Flash Uncensored ofrece también {{deepseekContext}} de tokens a menor coste por turno, Qwen 4 35B Uncensored equilibra velocidad y rigor, y Venice Uncensored 1.2 destaca en prosa directa y rol.",
    },
    seedream55: {
      title: "¿Seedream 5.5 sin censura? Límites NSFW, precio y opciones",
      description:
        "¿Sirve ByteDance Seedream 5.5 para imágenes NSFW sin censura? Compara sus dos rutas de nivel Abierto frente a Lustify v8 y Chroma con precio por imagen.",
      lead: "Muchos usuarios buscan una versión sin censura de ByteDance Seedream 5.5. Ambas rutas de Seedream 5.5 funcionan aquí en nivel Abierto: no añadimos ningún filtro propio, aunque ByteDance y el proveedor siguen moderando peticiones explícitas. Las imágenes rechazadas no cuestan créditos y, para contenido explícito, puedes pasar al instante a Lustify v8 o Chroma.",
      workflowTitle: "Prueba Seedream 5.5 y cambia de nivel sin fricciones",
      prepare:
        "Abre el estudio de imagen desde la tarjeta de {{model}} para retratos editoriales o fotorrealismo. Si tu idea exige el nivel Sin censura, confirma una vez la mayoría de edad y elige Lustify v8 o Chroma. Ten lista una descripción concreta de la escena.",
      prompt:
        "Retrato nocturno editorial de un saxofonista de jazz saliendo de un callejón iluminado con neones tras la lluvia, reflejos en el asfalto mojado, lente de 50mm f/1.8 con poca profundidad de campo, contraluz ámbar cálido y grano de película natural.",
      check:
        "Revisa manos, telas e iluminación a resolución completa. Si un prompt artístico arriesgado choca con la moderación externa de Seedream 5.5, pagas cero créditos y puedes repetir el mismo prompt en Lustify v8 o Chroma con un clic.",
      question: "¿Puede Seedream 5.5 generar imágenes NSFW o sin censura?",
      answer:
        "No de forma fiable. Tanto Seedream 5.5 como {{model}} corren en nuestro nivel Abierto, donde la moderación del proveedor sigue bloqueando prompts NSFW explícitos (los trabajos rechazados cuestan cero créditos). Para generación verdaderamente sin censura tras confirmar 18+, cambia a Lustify v8 o Chroma en el mismo estudio.",
    },
    pricing: {
      title: "Precios de IA sin censura (2026): Gratis, packs y planes",
      description:
        "Precios de chatbots de IA sin censura sin cuotas ocultas: {{freeCreditsGuest}} créditos gratis al mes, planes desde {{subscriptionPrice}} por {{subscriptionCredits}} créditos y recargas que no caducan.",
      lead: "Muchos chats sin censura te atan a una suscripción cara por un solo modelo oculto. Aquí empiezas con {{freeCreditsGuest}} créditos gratis al mes en el navegador, pasas a un plan desde {{subscriptionPrice}} por {{subscriptionCredits}} créditos cuando necesitas más y recargas con packs de {{packCredits}} créditos que nunca caducan, viendo siempre el precio exacto por turno en tarjetas como {{model}}.",
      workflowTitle: "Calcula el coste real por conversación antes de pagar",
      prepare:
        "Abre el chat gratuito en el navegador con {{freeCreditsGuest}} créditos mensuales y sin registro previo. Escoge un modelo económico sin censura como {{model}} o Qwen 4 35B Uncensored, confirma 18+ una vez y prueba una tarea habitual de varios turnos.",
      prompt:
        "Esquematiza un boletín técnico en cinco entregas sobre cómo los modelos MoE de pesos abiertos reducen el coste de inferencia frente a modelos densos de 70B. Incluye una tabla clara de ventajas y compromisos para desarrolladores independientes y equipos pequeños.",
      check:
        "Compara los créditos consumidos con la referencia de la tarjeta del modelo y calcula un mes normal. Si te basta el saldo gratuito, quédate en el plan gratis; una cuenta gratuita lo sube a {{freeCreditsSignedIn}} créditos. Para un uso mayor está el plan de pago, donde los packs de {{packCredits}} créditos por {{packPrice}} cubren un mes intenso y no caducan, y cualquier plan habilita la API compatible con OpenAI y Anthropic.",
      question: "¿Cuánto cuesta usar este chat de IA sin censura?",
      answer:
        "Recibes {{freeCreditsGuest}} créditos gratis al mes en el navegador, {{freeCreditsSignedIn}} con una cuenta gratuita. Los planes empiezan en {{subscriptionPrice}} al mes por {{subscriptionCredits}} créditos y llegan a {{planCreditsMax}} créditos por {{planPriceMax}}. Los suscriptores pueden añadir packs de {{packCredits}} créditos por {{packPrice}} que no caducan. Cada modelo muestra su coste real por intercambio antes de enviar, y cualquier plan abre el acceso a la API.",
    },
    unblocked: {
      title: "Chat de IA sin bloqueos (2026): sin censura ni registro",
      description:
        "Usa un chat de IA sin bloqueos en el navegador sin descargar nada ni crear cuenta al empezar. Compara GLM 5.3 Flash, Venice 1.2, Qwen 4 y DeepSeek.",
      lead: "Quien busca IA sin bloqueos suele toparse con páginas plagadas de anuncios o filtros por palabras clave. Aquí abres modelos sin censura como {{model}} directamente en cualquier navegador por HTTPS, sin instalar aplicaciones y con {{freeCreditsGuest}} créditos gratis al mes antes siquiera de registrarte.",
      workflowTitle: "Empieza a chatear sin bloqueos en segundos",
      prepare:
        "Abre cualquiera de las tarjetas superiores en tu navegador. No necesitas extensiones, GPU ni cuenta para usar tus primeros {{freeCreditsGuest}} créditos mensuales; confirma una sola vez que tienes 18 años si quieres entrar al nivel Sin censura.",
      prompt:
        "Compara las ventajas y desventajas reales de ejecutar LLMs locales frente a APIs en la nube para una investigadora independiente que trabaja con entrevistas históricas delicadas. Detalla los riesgos concretos de privacidad en puntos breves.",
      check:
        "Comprueba que la respuesta aborde el tema sensible de frente y sin sermones prefabricados. Si prefieres otro tono o mayor contexto, cambia entre {{model}}, Venice Uncensored 1.2 y DeepSeek V4.1 Flash Uncensored en la misma pestaña.",
      question: "¿Necesito cuenta o descarga para el chat de IA sin bloqueos?",
      answer:
        "No hace falta descargar nada ni crear cuenta para empezar: dispones de {{freeCreditsGuest}} créditos gratis al mes desde el navegador. Una cuenta gratuita lo sube a {{freeCreditsSignedIn}} créditos y sincroniza tus hilos entre dispositivos; un plan añade más créditos, recargas que no caducan y acceso a la API.",
    },
    qwen: {
      title: "Guía Qwen sin censura (2026): Qwen 4 35B y 3.8",
      description:
        "Compara {{showcaseCount}} modelos Qwen sin censura en vivo: Qwen 4 35B Uncensored, DealignAI abliterado, TEE, Qwen 3.8 27B y Qwen 3.6 Plus con contexto y precio.",
      lead: "La familia Qwen de Alibaba publica pesos abiertos que equipos independientes abliteran o ajustan para eliminar rechazos. Aquí puedes usar {{showcaseCount}} modelos Qwen sin censura en un solo chat, desde versiones MoE ágiles como {{model}} hasta opciones de {{showcaseMaxContext}} de contexto para código y rutas TEE.",
      workflowTitle: "Compara dos variantes de Qwen en la misma tarea",
      prepare:
        "Elige dos variantes arriba: empieza con {{model}} para velocidad diaria y Qwen 3.6 Plus Uncensored para código o análisis exigente. Confirma mayoría de edad (+18) una sola vez para abrir el nivel Sin censura.",
      prompt:
        "Redacta un informe técnico post-mortem de una caída ficticia de pagos donde un bucle de reintentos cobró dos veces durante 40 minutos. Incluye causa raíz, cronología exacta, pasos de reembolso y tres controles en el código. Sin relleno corporativo.",
      check:
        "Cambia de modelo en el mismo hilo y repite el prompt. Comprueba cuál mantiene mejor la estructura, conserva cifras concretas y cuántos créditos costó cada turno.",
      question: "¿Con qué modelo Qwen sin censura conviene empezar?",
      answer:
        "Empieza por {{model}} para equilibrar coste y calidad, o por Qwen4 35B A3B Abliterated (DealignAI) si buscas el menor precio por mensaje. Elige Qwen 3.6 Plus Uncensored para programación y análisis complejo, o Qwen4 35B A3B Uncensored TEE si necesitas {{qwenTeeContext}} de contexto en entorno aislado.",
    },
    kimi: {
      title: "Kimi K3.1 Pro Uncensored: guía de {{kimiContext}} de contexto",
      description:
        "Usa Kimi K3.1 Pro Uncensored online con {{kimiContext}} de tokens de contexto y cero rechazos. Cuándo supera a GLM 5.3 Uncensored y DeepSeek V4.1 Flash.",
      lead: "{{model}} es la versión abliterada de Kimi K3.1 Pro de Moonshot AI, con un millón de tokens de contexto. Funciona especialmente bien con repositorios extensos, manuscritos largos o varios documentos a la vez sin que un filtro corte tu análisis a mitad de camino.",
      workflowTitle: "Prueba el razonamiento de contexto largo de una vez",
      prepare:
        "Abre un chat con {{model}} y pega dos o tres documentos largos o un módulo completo de código. Confirma +18 una vez para activar el nivel Sin censura y ten a mano DeepSeek V4.1 Flash Uncensored para preguntas rápidas.",
      prompt:
        "Lee este borrador de contrato y enumera cada cláusula que traslada la responsabilidad al desarrollador independiente. Cita el texto exacto, explica el riesgo financiero en lenguaje claro y propón una redacción alternativa de una frase por cláusula.",
      check:
        "Contrasta cada cita con tu texto original para asegurarte de que no haya paráfrasis inventadas. Si quieres una segunda revisión, cambia a GLM 5.3 Uncensored en el mismo hilo y compara ambas listas.",
      question:
        "¿En qué se diferencia Kimi K3.1 Pro Uncensored de GLM 5.3 Uncensored?",
      answer:
        "Ambos ofrecen {{reasoningContext}} de tokens de contexto en el nivel Sin censura. {{model}} destaca en síntesis densa y manuscritos largos, mientras que GLM 5.3 Uncensored cuesta menos por turno y resuelve razonamiento general con rapidez. Puedes alternarlos en el mismo chat.",
    },
    videoGen: {
      title: "Generador de vídeo IA sin censura: modelos y precios",
      description:
        "Compara modelos de vídeo IA sin censura en un estudio: Seedance 2.5 Uncensored, Flash Uncensored, Wan 3.0 y Kling 3.0. Precios por clip y filtros.",
      lead: "La mayoría de generadores de vídeo bloquean escenas oscuras, temas adultos o acción cruda antes de renderizar un solo fotograma. Aquí eliges rutas dedicadas sin censura como {{model}} junto a modelos abiertos como Wan 3.0 y Kling 3.0, con precio claro por clip y coste cero si el proveedor rechaza el trabajo.",
      workflowTitle: "Crea un plano limpio a partir de texto",
      prepare:
        "Confirma +18 una vez para habilitar los modelos de vídeo sin censura. Abre el estudio desde la tarjeta de {{model}}, define relación de aspecto y duración, y redacta una acción concreta fácil de seguir.",
      prompt:
        "Travelling medio siguiendo a un mensajero solitario que corre por una azotea mojada por la lluvia de noche mientras focos barren el cielo detrás. Reflejos húmedos, grano de 35 mm, farolas cálidas de sodio, cámara estable.",
      check:
        "Revisa el clip a pantalla completa para comprobar manos, continuidad de luz y fluidez del movimiento. Si un detalle se suaviza demasiado, repite el mismo prompt en {{model}}, Seedance 2.5 Flash Uncensored y Wan 3.0.",
      question: "¿Qué modelos de vídeo son realmente sin censura aquí?",
      answer:
        "Seedance 2.5 Uncensored y Seedance 2.5 Flash Uncensored están en nuestro nivel Sin censura tras una confirmación +18 única. Wan 3.0 y Kling 3.0 están en nivel Abiertos, donde no añadimos filtro propio pero aplica la moderación del proveedor. Cualquier vídeo rechazado cuesta cero créditos.",
    },
    spicychat: {
      title: "Alternativas a SpicyChat (2026): rol IA sin censura",
      description:
        "Compara alternativas a SpicyChat para rol con IA sin colas ni planes rígidos. Prueba Venice Role Play, DeepSeek y GLM directo en el navegador.",
      lead: "SpicyChat reúne bots adultos listos para usar, pero impone colas de espera en cuentas gratuitas y reserva la memoria ampliada para planes anuales. Si prefieres respuestas al instante, hasta {{showcaseMaxContext}} de tokens de contexto y elegir tú mismo el modelo sin censura, compara estas opciones en el navegador.",
      workflowTitle: "Traslada una historia en curso sin perder el hilo",
      prepare:
        "Copia la ficha del personaje, el escenario actual y tres hechos clave de tu chat anterior. Abre {{model}} en el navegador sin instalar nada, confirma +18 una vez y pega el resumen en tu primer mensaje.",
      prompt:
        "Escenario: una estación orbital de salvamento con poco oxígeno. Eres Vance, jefe de máquinas cínico que confía más en los motores que en la tripulación. Máximo 180 palabras, tercera persona estricta y nunca escribas acciones ni diálogos de mi personaje. La escena arranca al sonar la alarma del mamparo.",
      check:
        "Juega cinco turnos y comprueba si recuerda objetos, heridas y tono. Si tu campaña se vuelve larga y exige más memoria, cambia a DeepSeek V4.1 Flash Uncensored en el mismo hilo sin reiniciar la partida.",
      question: "¿Qué cambia respecto a SpicyChat?",
      answer:
        "No hay colas de espera ni un modelo único oculto. Ves el nombre exacto del modelo, su ventana de contexto y el coste por turno, y puedes alternar entre {{model}}, DeepSeek V4.1 Flash Uncensored y GLM 5.3 Flash Uncensored dentro de la misma escena.",
    },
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
      title: "Generador de texto IA sin censura: gratis online",
      description:
        "Redacta ensayos, guiones, informes y artículos con un generador de texto IA sin censura en el navegador. Precios por turno y {{freeCreditsGuest}} créditos gratis al mes.",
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
