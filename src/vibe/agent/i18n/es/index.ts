import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  media: {
    remotePrivateAddress:
      "Esta dirección es privada o local, por eso no se pudo cargar el archivo. Envía un enlace público o sube el archivo.",
    remoteHostUnknown:
      "El sitio {{host}} no existe, por eso no se pudo cargar el archivo. Revisa el enlace.",
    remoteImageMissing:
      "No hay ninguna imagen en ese enlace. Sube la imagen o comparte un enlace directo al archivo.",
    balanceTooLow:
      "Esto cuesta {{cost}} créditos y el saldo es de {{balance}}. No se ha creado ni cobrado nada.",
    priceAboveAccepted:
      "Esta llamada cuesta unos {{credits}} créditos y solo se aceptaron {{accepted}}. No se ha cobrado nada. Pregunta a la persona y vuelve a llamar con un límite más alto.",
    remoteBlocked:
      "Ese sitio solo deja pasar navegadores y bloquea las descargas automáticas, así que este enlace no se puede cargar. Pide al usuario que suba el archivo o usa un enlace directo de un sitio que permita descargarlo.",
    remoteAccessDenied:
      "El servidor rechazó la descarga. Sube el archivo o envía un enlace público directo que se pueda abrir sin iniciar sesión.",
    remoteSignInRequired:
      "El enlace abre una página de inicio de sesión: el archivo no está compartido públicamente. Pide al usuario que active «Cualquier persona con el enlace» o que suba el archivo.",
    pdfInImageTool:
      "Esta herramienta necesita una imagen. Adjunta el PDF al chat para leer el texto o sube una página como imagen para examinarla.",
    fileUnavailable:
      "Ese archivo no está disponible. Se borró o pertenece a un chat que no puedes abrir. Usa un archivo de este chat o pide que lo suban de nuevo.",
    storedFilesHint:
      "En este chat no hay ningún archivo con ese ID. Tus archivos guardados aquí, del más reciente al más antiguo:\n{{files}}\nCopia una de estas rutas tal cual.",
    unsupportedImageFormat:
      "La imagen es un archivo {{format}} y los modelos de imagen no pueden leerlo. Envíala en PNG, JPEG, GIF o WebP.",
  },
  chat: {
    models: {
      descriptions: {
        uncensoredLmV11:
          "UncensoredLM es el modelo de uncensored.ai. Los demás modelos de este nivel son modelos convencionales modificados para que respondan: mismo entrenamiento, misma visión del mundo. UncensoredLM se entrenó con libros y documentos prohibidos en el internet convencional. De ahí sus posturas políticas contrarias a la corriente dominante. Elígelo para explorar otros puntos de vista o escribir ficción oscura y tabú, sin suavizar escenas, dar sermones ni volver al consenso. Usa herramientas, tiene contexto de 64K y funciona solo con texto. Es experimental y poco adecuado para programar. Presenta afirmaciones controvertidas con la misma seguridad que los hechos comprobados: verifica las fuentes.",
        freedomgptLiberty:
          "El modelo sin censura insignia de Age of AI, el chat por la libertad de expresión que abrió camino en esta categoría. Usa pesos abiertos y responde de frente, sin sermones. Rápido y agudo, con contexto de 32K. Qwen 3.6 Plus Uncensored es más potente con herramientas, código y análisis profundo. Para una perspectiva distinta, elige UncensoredLM.",
        gabAiArya:
          "El asistente sin censura de Gab. Sus creadores le dieron un enfoque político de derecha y respuestas directas incluso en temas delicados. Inteligente, con contexto de 131K. Lee imágenes y video y usa herramientas. Elígelo si buscas ese enfoque: UncensoredLM es el otro modelo con una visión propia. Tiene menos capacidad para programar. Gab mantiene en reserva el modelo base.",
        gemini31ProPreviewCustomTools:
          "La preview de Gemini 3.1 Pro para herramientas propias: llama a las herramientas que tú defines en vez de recurrir a bash. Pensada para agentes de programación y flujos con varias herramientas, con contexto de 1M y entrada de texto, imagen, vídeo y audio. Versión preliminar. Gemini 4 Argon es la opción Pro más reciente a un precio parecido.",
        gemini31FlashImagePreview:
          "Gemini 3.1 Flash Image de Google, todavía en preview. Genera y edita imágenes dentro del chat, con texto e imagen en la misma respuesta. El modelo de imagen más barato del catálogo. Filtros convencionales, sin herramientas, contexto de 64K. Para prompts complejos y texto más limpio dentro de la imagen, Nano Banana Pro cuesta más y rinde más. Legacy: Nano Banana 2.1 lo sustituye por cerca de la mitad del precio por imagen.",
        gemini31FlashLitePreview:
          "El modelo económico de Google para grandes volúmenes, todavía en preview: traducir, clasificar, extraer datos y chatear rápido sobre 1M de contexto, con entrada de texto, imagen, vídeo y audio. Barato y veloz, no está hecho para razonamientos difíciles. Sigue costando menos que su sucesor, Gemini 3.5 Flash Lite.",
        gemini35Flash:
          "El Flash de Google que promete programar y razonar casi como un Pro, con niveles de razonamiento ajustables, contexto de 1M y entrada de texto, imagen, vídeo y audio. Cumple, pero Gemini 3.8 Flash es más nuevo y cuesta más o menos la mitad: cámbiate.",
        gemini3Flash:
          "El primer Gemini 3 Flash de Google: rápido y solvente para programar y razonar en el día a día, con contexto de 1M y entrada de texto, imagen, vídeo y audio. Sigue saliendo a cuenta y es más barato que su sucesor. Si quieres lo último, Gemini 3.8 Flash es la opción más nueva.",
        deepseekV32:
          "El modelo de pesos abiertos de DeepSeek de finales de 2025, con atención dispersa que abarata el trabajo con contextos largos. Mezcla de expertos de 671B, buena en código y análisis por muy poco dinero, solo texto. DeepSeek V4.1 Flash es más nuevo y aún más barato.",
        deepseekV4Pro:
          "El buque insignia de pesos abiertos de DeepSeek: mezcla de expertos de 1,6T de parámetros con 49B activos y licencia MIT. Razonamiento profundo, código serio, análisis de repositorios enteros y tareas de agente en varios pasos, contexto de 1M, usa herramientas. Solo texto. Cuesta una fracción de Claude Opus 5.5. Para el día a día barato y rápido, su hermano es DeepSeek V4.1 Flash.",
        deepseekV4Flash:
          "El modelo Flash de DeepSeek, una mezcla de expertos de 284B: contexto de 1M, rápido, fuerte en código y con un coste por mensaje casi nulo. Solo texto. Su sucesor, DeepSeek V4.1 Flash, cuesta lo mismo, así que pásate a él salvo que necesites esta versión concreta.",
        gpt55:
          "El que fue el modelo general más alto de OpenAI: buen razonamiento, código y análisis sobre 1M de contexto, con entrada de texto e imagen. Sigue rindiendo, pero a precio premium, y GPT-6.1 Sol hace lo mismo por mucho menos. Punto flojo: el rol.",
        gpt55Pro:
          "La versión Pro de GPT-5.5 con razonamiento ampliado, que dedica mucho más cálculo a problemas difíciles en los que hay mucho en juego. Uno de los modelos más caros del catálogo: solo compensa cuando una respuesta errónea cuesta más que el mensaje. GPT-6 Astra es la opción más reciente por cerca de un tercio del precio.",
        gpt54Pro:
          "La variante Pro de GPT-5.4 con el máximo de cálculo, para razonamiento difícil, investigación y análisis delicados sobre 1M de contexto. Lenta y de las más caras del catálogo. GPT-6 Astra cubre lo mismo por cerca de un tercio del precio.",
        gpt54:
          "El modelo con el que OpenAI integró la programación de nivel Codex en la línea principal de GPT, con contexto de 1M y entrada de imagen. Sólido con documentos largos, código y análisis. GPT-6.1 Sol es más nuevo, está un nivel por encima y cuesta menos por mensaje, así que hay pocos motivos para quedarse.",
        gpt53Codex:
          "El especialista de OpenAI en programación con agentes: sesiones largas de desarrollo con muchas herramientas, refactorizaciones y depuración, con contexto de 400K. Fuerte en código, flojo en escritura creativa y rol. GPT-6.1 Sol ya programa a un precio parecido y hace bastante más.",
        gpt53Chat:
          "GPT-5.3 Chat: el modelo conversacional de ChatGPT actualizado, con respuestas más precisas y mejor contextualizadas y muchas menos negativas y advertencias innecesarias",
        gpt52Pro:
          "GPT-5.2 con razonamiento ampliado para los problemas más duros: investigación a fondo, matemáticas complicadas, revisión de código minuciosa. Lento y muy caro. GPT-6 Astra es la opción Pro actual y cuesta bastante menos de la mitad.",
        gpt52:
          "El caballo de batalla profesional de OpenAI de finales de 2025: código, documentos largos y análisis estructurado, con contexto de 400K y entrada de imagen. Fiable, pero ya no es la opción más rentable. GPT-6.1 Sol cuesta casi lo mismo y es más nuevo.",
        gpt52_chat:
          "La variante rápida de GPT-5.2 al estilo ChatGPT: responde de forma conversacional sin razonar largo rato, con contexto de 128K. Buena para charlar y redactar en el día a día. Tiene menos contexto que sus hermanos, y GPT-6.1 Terra ya hace este trabajo por cerca de la mitad del precio.",
        dolphin3_0_r1_mistral_24b:
          "Dolphin 3.0 R1 Mistral 24B: modelo de lenguaje grande sin censura basado en Mistral",
        dolphinLlama3_70B:
          "Dolphin Llama 3 70B: modelo de lenguaje grande sin censura basado en Llama 3",
        ownServer: "Un modelo en un servidor que conectó esta instalación.",
        veniceUncensored:
          "El modelo sin censura de Venice, basado en Dolphin Mistral 24B. Tiene una de las tasas de rechazo más bajas y sirve para ficción y chat sin censura. Lee imágenes, tiene contexto de 128K y cuesta poco. Elimina los rechazos y conserva la perspectiva de Mistral en política y en las escenas más oscuras. Para otra perspectiva, elige UncensoredLM. Para código y análisis profundo, prueba Qwen 3.6 Plus Uncensored.",
        veniceUncensoredRoleplay:
          "El modelo 24B de Venice para juegos de rol, ajustado para responder sin rechazos. Los personajes mantienen su voz durante campañas largas, sin sermones que interrumpan la trama. Lee imágenes y tiene contexto de 128K. Conserva la perspectiva del modelo base. UncensoredLM va más lejos en temas oscuros y tabúes. Este destaca en campañas largas y con imágenes de entrada. Está hecho para narrar. Para código y análisis, elige otro modelo.",
        gemma4Uncensored:
          "Gemma 4 26B de Google, con arquitectura de mezcla de expertos y sin censura, disponible en Venice. Rápido y económico. Lee imágenes, usa herramientas y tiene contexto de 256K. Responde a temas difíciles y conserva el entrenamiento y la perspectiva de Google. Para razonamiento más profundo sin rechazos, GLM 5.3 Flash Uncensored cuesta un poco más.",
        qwen36PlusUncensored:
          "El modelo de razonamiento Qwen 3.6 Plus de Alibaba, con los rechazos eliminados, disponible en Venice. Uno de los modelos sin censura más potentes para código y análisis. Lee imágenes, usa herramientas y tiene contexto de 256K. Responde con libertad y conserva el entrenamiento y la perspectiva de Qwen. Para una visión política diferente, elige UncensoredLM. Cuesta más que los modelos Flash. Otra opción potente es GLM 5.3 Uncensored, con contexto de 1M y solo texto.",
        glm47FlashHeretic:
          "GLM 4.7 Flash con el comportamiento de rechazo eliminado mediante abliteración. Responde de frente, usa herramientas y cuesta pocos centavos por mensaje. Rápido para conversar sin censura y escribir ficción. Conserva el entrenamiento y la visión del GLM base. Flojo en análisis profundo. GLM 5.3 Flash Uncensored razona mejor y cuesta un poco más.",
        mimoV26FlashAbliterated:
          "MiMo V2.6 Flash de Xiaomi con la tendencia a rechazar eliminada mediante abliteración. Rápido, lee imágenes, usa herramientas y tiene contexto de 1M. Adecuado para grandes volúmenes de trabajo sin censura. Prioriza la velocidad sobre la profundidad y conserva la perspectiva del modelo base. Cuesta más del doble que GLM 5.3 Flash Uncensored, que ofrece capacidades similares.",
        glm54Obliteratus:
          "Variante de GLM sin censura, creada por Obliteratus para razonar sobre código e imágenes. Puede usar herramientas y ajustar el esfuerzo de razonamiento.",
        museGlimmer15Abliterated:
          "Versión de Muse sin censura de UncensoredLabs para escribir y explorar ideas. Lee imágenes y puede usar herramientas.",
        glm54UncensoredPromo: "La oferta gratuita ha terminado.",
        cyberSeek1214:
          "Versión sin censura de DealignAI, build del 14 de diciembre, para revisar código con fines defensivos. Puede analizar capturas, explicar código y presentar resultados estructurados.",
        hy41FlashUncensored:
          "Modelo de texto sin censura basado en Tencent y servido por Lyber. Está pensado para conversaciones rápidas y llamadas a herramientas.",
        mistral5NanoAbliterated:
          "Variante de Mistral sin censura de UncensoredLabs para redactar borradores rápidos y responder preguntas sobre imágenes. Razona y utiliza herramientas.",
        glm54Abliterated:
          "Versión independiente de GLM con ablación para conversaciones largas y revisión de código. Acepta imágenes y puede usar herramientas.",
        arlen1:
          "Modelo sin censura de Abliteration, basado en Kimi, para tareas de ingeniería prolongadas. Puede interpretar diagramas, analizar código y utilizar herramientas.",
        deepSeek1214Arnict:
          "Versión independiente sin censura de Arnict del build del 14 de diciembre, pensada para dar respuestas directas. Lee imágenes y usa herramientas con el razonamiento desactivado.",
        deepSeek1214ArnictThinking:
          "Versión independiente sin censura de Arnict del build del 14 de diciembre, con el razonamiento activado. Lee imágenes y puede usar herramientas.",
        qwen3CoderNextTee:
          "Asistente de programación para texto y llamadas a herramientas. NanoGPT verifica el enclave de hardware antes de enviar la solicitud.",
        mistralNemoTee:
          "Asistente de texto ligero para instrucciones cotidianas y uso de herramientas. NanoGPT verifica el enclave de hardware antes de enviar la solicitud.",
        qwen3Vl30bTee:
          "Modelo de instrucciones para capturas, documentos y llamadas a herramientas. NanoGPT verifica el enclave de hardware antes de enviar la solicitud.",
        kimiK32Flash:
          "Modelo de razonamiento rápido para texto, imágenes y vídeo. Puede utilizar herramientas al analizar materiales visuales.",
        ling33Flash:
          "Modelo de razonamiento para conversaciones largas, código y preguntas sobre imágenes. El razonamiento está activado de forma predeterminada y se puede desactivar.",
        hy41Flash:
          "Modelo rápido de Tencent para responder sobre imágenes, razonar y utilizar herramientas.",
        hy41FlashTee:
          "Modelo de razonamiento de Tencent que lee imágenes y utiliza herramientas. NanoGPT comprueba el enclave de hardware antes de enviar la solicitud.",
        claudeOpus56:
          "El modelo insignia de Anthropic para razonamiento complejo, revisión de código y trabajo prolongado con herramientas. Acepta texto e imágenes.",
        claudeSonnet56:
          "Modelo de Anthropic para razonar, escribir, programar y usar herramientas en el día a día. Acepta texto e imágenes.",
        glm54Uncensored:
          "GLM 5.4, el nuevo buque insignia de Z.ai, sin rechazos. Código, textos largos, análisis y herramientas, y razona antes de responder. Entiende imágenes y tiene contexto de 1M. Cuesta más que GLM 5.3 Uncensored, que solo lee texto. Para posturas políticas contra la corriente dominante, usa UncensoredLM.",
        glm53Uncensored:
          "El modelo de razonamiento GLM 5.3 completo de Z.AI, con los rechazos eliminados. Una de las opciones sin censura más potentes para código, textos largos y análisis. Usa herramientas y tiene contexto de 1M. Conserva el entrenamiento y la perspectiva política del GLM original. Para posturas políticas a contracorriente, elige UncensoredLM. Solo acepta texto, es más lento que los modelos Flash y aún es experimental. Para el día a día, GLM 5.3 Flash Uncensored es más rápido y económico.",
        glm53FlashUncensored:
          "GLM 5.3 Flash de Z.AI con los rechazos eliminados. Usa una mezcla de expertos de 320B, lee imágenes, llama a herramientas y tiene contexto de 1M. Rápido y económico para trabajar a diario sin censura. Responde a temas delicados y conserva el entrenamiento y la visión política del GLM original. UncensoredLM ofrece una perspectiva distinta. Para el razonamiento más difícil, elige GLM 5.3 Uncensored.",
        veniceLustifyV8:
          "Un checkpoint de SDXL afinado para imágenes fotorrealistas para adultos, servido por Venice.ai. Sin censura: sin difuminados ni rechazos. De los modelos de imagen más baratos que ofrecemos. Hecho para cuerpos y piel, no para texto en la imagen, escenas complejas o estilos artísticos; Chroma tiene más registro artístico.",
        veniceChroma:
          "Un modelo de pesos abiertos basado en FLUX.1 schnell y reentrenado sin censura, servido por Venice.ai. Maneja prompts largos y una amplia gama de estilos artísticos, incluido contenido explícito. Barato por imagen. Menos especializado en desnudos fotorrealistas que Lustify v8, y solo acepta texto, así que usa Qwen Edit Uncensored para retocar una imagen existente.",
        veniceQwenEdit:
          "Edición de imágenes sin censura basada en el modelo de edición Qwen de Alibaba, servida por Venice.ai. Dale una imagen de referencia y una instrucción: cambia elementos, el estilo, la ropa o rehaz la escena. Sin difuminados ni rechazos. Cuesta más que Chroma o Lustify v8, que solo generan a partir de texto.",
        veniceFireredImageEdit:
          "Un editor de imágenes guiado por prompts, servido por Venice.ai. Describe el cambio: edita justo eso y deja el resto de la imagen intacto. Nivel sin censura y sin rechazos, aunque no está marcado para contenido explícito como Qwen Edit Uncensored. Mismo precio que Qwen Edit; en ediciones difíciles, prueba los dos.",
        claudeOpus45:
          "El Opus de Anthropic de noviembre de 2025, en su momento uno de los mejores modelos para código y agentes, y el primer Opus a un precio mucho más bajo. Excelente en escritura cuidada y código complejo, contexto de 200K. Prudente con los temas polémicos. Claude Opus 5.5 es más nuevo y más barato.",
        claudeOpus46:
          "El Opus de Anthropic de febrero de 2026, el primero con una ventana de contexto de 1M. Fuerte en programación agéntica larga, análisis profundo y escritura cuidada. Precio premium, filtros convencionales, prudente con los temas polémicos. Claude Opus 5.5 es más nuevo y más barato.",
        claudeOpus47:
          "Un Opus de 2026 situado entre el 4.6 y el 4.8: razonamiento profundo, código complejo y textos largos sobre 1M de contexto. Precio premium y prudente con los temas polémicos. Claude Opus 5.5 lo sustituye y cuesta menos por mensaje.",
        claudeOpus48:
          "El último Opus 4, pensado para tareas largas de agente, código complejo y respuestas muy extensas sobre 1M de contexto, con entrada de imagen. Premium, con filtros convencionales y prudente con los temas polémicos. Claude Opus 5.5 es más nuevo y más barato.",
        claudeSonnet46:
          "El Sonnet de Anthropic de principios de 2026, un salto respecto al 4.5 en código, agentes y trabajo de oficina, con contexto de 1M. Filtros convencionales, prudente con los temas polémicos. Claude Sonnet 5.5 lo sustituye y cuesta menos por mensaje.",
        claudeHaiku45:
          "El modelo pequeño de Anthropic de octubre de 2025: rápido, bueno para el código del día a día y para leer imágenes, contexto de 200K. Filtros convencionales, prudente con los temas polémicos. Claude Haiku 5.5 cuesta ahora más o menos una décima parte, así que el cambio es fácil.",
        glm5_1:
          "El modelo de programación de Z.AI para trabajos de largo recorrido, capaz según su creador de pasarse horas con una sola tarea. Fuerte en planificación, código y agentes de varios pasos, contexto de 200K, solo texto, nivel de contenido abierto. GLM-5.3 es más nuevo y cuesta una fracción, pero está un nivel por debajo; Kimi K3 es hoy la opción abierta más fuerte.",
        glm5: "El buque insignia de pesos abiertos de Z.AI de principios de 2026, pensado para diseño de sistemas y flujos largos de agentes. Buen razonamiento y código, nivel de contenido abierto, contexto de 200K, solo texto. GLM-5.3 es más nuevo y mucho más barato, pero está un nivel por debajo en inteligencia; Kimi K3 es la alternativa abierta más fuerte.",
        glm5Turbo:
          "Un GLM-5 más rápido, afinado para bucles de agente: inferencia ágil, tareas bien desglosadas y ejecuciones largas estables. Bueno para automatizaciones con muchas herramientas, con contexto de 200K, solo texto, nivel de contenido abierto. GLM-5.3 hace hoy un trabajo parecido por una fracción del precio.",
        glm46:
          "La versión de Z.AI de septiembre de 2025, que subió el contexto a 200K y mejoró el código y el uso como agente. Sigue siendo un todoterreno bilingüe decente, nivel de contenido abierto, solo texto. GLM-5.3 es más nuevo y más barato.",
        glm47:
          "La versión de Z.AI de diciembre de 2025, un todoterreno bilingüe chino-inglés sólido que programa y razona mejor que el 4.6. Cumple en chat, análisis y tareas de agente, contexto de 200K, solo texto, nivel de contenido abierto. GLM-5.3 es más nuevo y cuesta cerca de una cuarta parte.",
        glm47Flash:
          "El GLM 4.7 pequeño y rápido, de los modelos más baratos del catálogo. Bueno para chat rápido, llamadas sencillas a herramientas y procesar texto en lote con contexto de 200K. Flojo en razonamiento profundo. GLM-5.3 Flash es más nuevo, pero cuesta más o menos el doble.",
        kimiK2:
          "El modelo de pesos abiertos de Moonshot AI de julio de 2025, una mezcla de expertos de 1T de parámetros que se hizo un nombre con el uso agéntico de herramientas y el código. Rápido, nivel de contenido abierto, contexto de 262K, solo texto. Sin modo de razonamiento. Kimi K3 es el nuevo buque insignia y cuesta cerca del doble.",
        kimiK2_5:
          "El Kimi de Moonshot de enero de 2026, multimodal de origen con entrada de imagen. Fuerte programando con contextos largos, pasando capturas de pantalla a código y en escritura creativa, con normas de contenido permisivas y contexto de 262K. Kimi K3 es más nuevo, pero cuesta más o menos el doble.",
        kimiK2_6:
          "El Kimi K2.6 de Moonshot, centrado en programación de largo recorrido, en montar interfaces a partir de prompts o capturas y en lanzar muchos subagentes en paralelo. Rápido y listo, entrada de imagen, contexto de 262K, nivel de contenido abierto. Kimi K3 es más nuevo y más caro.",
        claudeSonnet45:
          "El Sonnet de Anthropic de septiembre de 2025, conocido por programar muy bien y por aguantar largas sesiones como agente autónomo. Sigue programando y escribiendo bien, aquí con contexto de 1M. Prudente con los temas polémicos, flojo en rol. Claude Sonnet 5.5 es más nuevo y más barato por mensaje.",
        grok4:
          "El buque insignia de xAI de julio de 2025, un modelo que siempre razona antes de responder. Fuerte en matemáticas, ciencia y análisis, con normas de contenido más laxas que la mayoría de modelos convencionales. Más lento que los modelos de chat sin razonamiento. Grok 4.7 es el Grok actual, a un precio más alto.",
        grok4Fast:
          "El antiguo Grok de xAI afinado para velocidad. xAI retiró el nivel Fast barato, así que este nombre funciona ahora con Grok 4.3 a precios de Grok 4.3. Lee imágenes, usa herramientas, contexto de 1M, política de contenido abierta. Grok 4.7 lo sustituye y razona mucho más a fondo por cerca del doble de precio de salida. Para chat rápido y barato, MiniMax M3.1 Flash o DeepSeek V4.1 Flash cuestan una fracción.",
        grok43:
          "Una versión posterior de Grok 4 que siempre razona, con contexto de 1M, orientada a flujos de agentes e investigación a fondo. Nivel de contenido abierto, usa herramientas, lee imágenes. Mismo precio que Grok 4 y más barato que Grok 4.7, la opción más nueva si quieres lo último.",
        grok420Beta:
          "El anterior buque insignia de xAI, con ventana de contexto de 2M, llamadas agénticas a herramientas y entrada de imagen. Bueno para documentos enormes y ejecuciones largas de agentes con normas de contenido permisivas. Grok 4.7 es más nuevo, pero cuesta más.",
        gpt5Pro:
          "GPT-5 con razonamiento ampliado, la respuesta de OpenAI en 2025 para las preguntas más difíciles. Minucioso, pero lento y muy caro para lo que ya es una generación anterior. GPT-6 Astra es la opción Pro actual y cuesta menos.",
        gpt5Codex:
          "GPT-5 Codex: el modelo de OpenAI especializado en programación, con una capacidad técnica excepcional",
        gpt51Codex:
          "GPT-5.1 afinado para programación agéntica en Codex de OpenAI: largos ciclos de editar, ejecutar y corregir en repositorios reales, con contexto de 400K. Buena relación calidad-precio para código. Menos indicado para charla libre o redacción, y el más reciente GPT-6.1 Sol ya lo supera.",
        gpt51:
          "La actualización de GPT-5 de noviembre de 2025, con razonamiento adaptativo que solo piensa más en las preguntas difíciles y un tono más cercano. Sigue siendo un modelo general sensato, con contexto de 400K y entrada de imagen. GPT-6.1 Sol es más nuevo y más fino por algo más por mensaje.",
        gpt5: "El buque insignia de OpenAI de agosto de 2025, que unió respuestas rápidas y razonamiento profundo en un solo modelo. Sigue siendo un todoterreno solvente para chat, redacción y código, con contexto de 400K y entrada de imagen. GPT-6.1 Sol es la opción actual de OpenAI: más nuevo y más fuerte por algo más por mensaje.",
        gpt54Mini:
          "El GPT-5.4 pequeño: buen razonamiento, código y uso de herramientas a menor precio, con contexto de 400K y entrada de imagen. Sirve para chat en volumen y trabajo de subagente. GPT-6 Luna es más nuevo y mucho más barato por mensaje, aunque prioriza la velocidad sobre la profundidad.",
        gpt54Nano:
          "El GPT-5.4 más diminuto de OpenAI, hecho para clasificar, extraer datos y llamadas rápidas de subagentes. Barato, rápido, usa herramientas, lee imágenes. Se queda corto para análisis de verdad. GPT-6 Luna es la opción económica más nueva y cuesta todavía menos.",
        gpt5Mini:
          "El GPT-5 compacto para tareas rápidas del día a día: respuestas cortas, resúmenes, llamadas sencillas a herramientas, contexto de 400K. Barato y rápido, pero se queda corto en análisis profundo. GPT-6 Luna es más nuevo y cuesta cerca de un tercio.",
        gpt5Nano:
          "El GPT-5 más pequeño de OpenAI y todavía de los modelos más baratos del catálogo. Sirve para clasificar, etiquetar y respuestas cortas en volumen. No para programar ni para análisis de verdad. GPT-6 Luna es el modelo económico más nuevo, a un precio algo mayor.",
        gptOss120b:
          "El modelo de pesos abiertos de OpenAI: 117B de parámetros en total, mezcla de expertos y licencia Apache 2.0. Razona y programa bien por muy poco, usa herramientas, contexto de 131K. Solo texto. Normas de contenido más laxas que la línea GPT-6 de OpenAI, pero no es un modelo sin censura. GLM-5.3 cuesta casi lo mismo y añade contexto de 1M.",
        kimiK2Thinking:
          "La versión con razonamiento de Kimi K2 de noviembre de 2025, capaz de seguir pensando a lo largo de cientos de llamadas encadenadas a herramientas sin perder el hilo. Buena para investigar y tareas de agente de varios pasos a bajo precio, nivel de contenido abierto. Solo texto y más lenta que K2 normal. Kimi K3 es la opción más nueva.",
        minimaxM27:
          "El modelo de MiniMax orientado a agentes para trabajo práctico: depuración, modelos financieros, generación de documentos y ejecuciones multiagente. Listo y barato, contexto de 196K, solo texto, nivel de contenido abierto. MiniMax M3.1 Flash lo sustituye: más fuerte, multimodal, contexto de 1M y más barato.",
        mimoV2Pro:
          "El buque insignia de la línea MiMo V2 de Xiaomi, pensado para orquestar agentes y flujos largos de ingeniería con contexto de 1M. Buen razonamiento y código a bajo precio, solo texto, nivel de contenido abierto. MiMo V2.6 Pro es más nuevo y algo más barato.",
        glm45Air:
          "El GLM 4.5 ligero, una mezcla de expertos de 106B con solo 12B activos, así que responde rápido y barato. Sirve para charlar y tareas sencillas, contexto de 128K, solo texto. Su razonamiento se ha quedado anticuado. GLM-5.3 Flash es más nuevo y más barato.",
        glm45v:
          "El modelo de visión de Z.AI basado en GLM-4.5-Air, una mezcla de expertos de 106B. Lee capturas, gráficos y fotos, conversa y usa herramientas. Solo 64K de contexto y un razonamiento ya anticuado. GLM-5.3 Flash es la opción de Z.AI más nueva y barata.",
        geminiFlash25Lite:
          "El Gemini más barato de Google en 2025: céntimos por mensaje, contexto de 1M, entrada de texto, imagen, vídeo y audio. Ideal para etiquetar en lote, traducir y respuestas cortas; flojo razonando. Gemini 3.5 Flash Lite es más nuevo, pero cuesta casi cuatro veces más, así que este sigue mereciendo su sitio.",
        geminiFlash25Flash:
          "El Flash híbrido de Google de 2025, con presupuesto de razonamiento ajustable, contexto de 1M y entrada de texto, imagen, vídeo y audio. Sigue siendo una opción rápida y barata para resúmenes y chat diario. Gemini 3.8 Flash es más nuevo y más listo, pero cuesta más o menos el doble.",
        geminiFlash25Pro:
          "El modelo con razonamiento de Google de 2025, con contexto de 1M, fuerte en su día analizando documentos largos y código. Hoy va claramente una generación por detrás. Gemini 4 Argon es la opción Pro actual, a un precio algo más alto.",
        deepseekV31:
          "El híbrido de DeepSeek de agosto de 2025, que alterna respuestas rápidas y razonamiento paso a paso en un solo modelo. Un programador capaz y barato sobre una mezcla de expertos de pesos abiertos de 671B, solo texto. DeepSeek V4.1 Flash es más nuevo y cuesta cerca de un tercio.",
        deepseekR1:
          "El modelo de razonamiento de pesos abiertos de enero de 2025 que demostró que una cadena de pensamiento visible podía ser barata. Sigue siendo sólido en matemáticas y lógica, pero lento, verboso y reservado con los temas políticos que China considera sensibles. DeepSeek V4.1 Flash es más nuevo y cuesta una fracción.",
        qwen3235bFree:
          "El Qwen3 235B de pesos abiertos de Alibaba, una mezcla de expertos con 22B de parámetros activos. Código y razonamiento sólidos con poco presupuesto, usa herramientas, contexto de 131K. Solo texto y una generación por detrás: Qwen 3.8 Flash es más nuevo, lee imágenes y cuesta más o menos lo mismo.",
        deepseekR1Distill:
          "Una destilación pequeña de DeepSeek R1 sobre Qwen para razonar paso a paso por poco dinero, solo texto, contexto corto de 32K. Ya no la sirve ningún proveedor. DeepSeek V4.1 Flash la sustituye: más lista, con visión, contexto de 1M y sigue costando casi nada.",
        qwen257b:
          "El modelo pequeño de pesos abiertos de 7B de Alibaba, de 2024. Barato y rápido para charlas sencillas, reescrituras cortas y traducción básica, contexto de 32K. Flojo en código y análisis para lo que se exige hoy. Qwen 3.8 Flash es la opción de Alibaba más nueva, más lista por algo más.",
        fluxPro:
          "El veterano de texto a imagen de Black Forest Labs, de la generación FLUX.1. Composición limpia, sigue bien el prompt y entrega rápido. Solo texto de entrada, no edita a partir de una imagen de referencia. FLUX.2 Pro cuesta cerca de la mitad y acepta referencias, así que este encaja sobre todo con prompts ya ajustados para él.",
        flux2Max:
          "La gama más alta de la familia FLUX.2 de Black Forest Labs. Genera desde texto o edita a partir de imágenes de referencia, con el máximo detalle y coherencia de la línea. Precio premium, varias veces lo que cuesta FLUX.2 Pro. Resérvalo para imágenes principales y ediciones difíciles con varias referencias; para el día a día, FLUX.2 Pro te da casi lo mismo por menos. Legacy: FLUX.3 lo sustituye, más nítido y más barato por imagen.",
        flux2Klein4b:
          "FLUX.2 Klein 4B: el modelo de imagen más rápido y rentable de Black Forest Labs, optimizado para generar en grandes volúmenes. Legacy: FLUX.3 Klein lo sustituye.",
        riverflowV2Pro:
          "Riverflow V2 Pro: el modelo de imagen más capaz de Sourceful, con control de primer nivel y texto perfecto dentro de la imagen",
        riverflowV2Fast:
          "Riverflow V2 Fast: el modelo de imagen más rápido de Sourceful, optimizado para producción y flujos en los que la latencia es crítica",
        riverflowV2MaxPreview:
          "Riverflow V2 Max Preview: la preview más capaz de Sourceful, un solo modelo para texto a imagen e imagen a imagen. Legacy: el proveedor retiró la preview; usa Riverflow V2 Pro.",
        riverflowV2StandardPreview:
          "Riverflow V2 Standard Preview: la preview estándar de Sourceful, un solo modelo para texto a imagen e imagen a imagen que supera a la familia Riverflow 1. Legacy: el proveedor retiró la preview; usa Riverflow V2 Pro.",
        riverflowV2FastPreview:
          "Riverflow V2 Fast Preview: la preview más rápida de Sourceful, un solo modelo para texto a imagen e imagen a imagen al precio más bajo. Legacy: el proveedor retiró la preview; usa Riverflow V2 Fast.",
        flux2Flex:
          "FLUX.2 Flex: el modelo de imagen de Black Forest Labs que destaca con texto complejo, tipografía y edición con varias referencias en una sola arquitectura",
        flux2Pro:
          "El caballo de batalla FLUX.2 de Black Forest Labs para generar y editar. Acepta texto e imágenes de referencia, mantiene personajes y productos coherentes entre tomas y maneja bien los prompts largos. Precio medio. Nivel abierto: normas de contenido más laxas que Imagen 4, pero sin contenido explícito; para eso están Chroma o Lustify v8. Sube a FLUX.2 Max solo cuando el detalle importe de verdad.",
        gemini3ProImagePreview:
          "Gemini 3 Pro Image de Google, en preview. El Nano Banana más capaz: se ciñe mejor a prompts complejos, escribe texto legible dentro de la imagen y edita las fotos que subes. Filtros convencionales, sin herramientas, contexto de 64K. Cuesta varias veces lo que Nano Banana, así que resérvalo para cuando la calidad de imagen importe.",
        gpt5ImageMini:
          "GPT-5 Image Mini de OpenAI: el lenguaje de GPT-5 Mini más generación y edición de imágenes en el mismo chat. Lee imágenes, contexto de 400K. Filtros convencionales, sin herramientas. Más caro que Nano Banana y cerca de Nano Banana Pro, así que compáralos con tu propio prompt. Legacy: OpenRouter lo retira el 1 de diciembre de 2026. Usa Nano Banana 2.1 en el chat, o GPT Image 2.6 Flare si quieres calidad OpenAI.",
        gpt5Image:
          "GPT-5 junto al generador de imágenes de OpenAI: conversa y luego crea o edita imágenes en la misma charla, con entrada de imagen. Bueno para pulir un diseño explicándolo con palabras normales. Sin herramientas y caro por mensaje. GPT-5 Image Mini es la opción más barata; merece la pena compararlo con Nano Banana Pro.",
        gpt54Image2:
          "El razonamiento de GPT-5.4 con la generación de GPT Image 2, para pasar en un mismo chat del análisis o el código a imágenes terminadas. También lee imágenes. Sin herramientas y caro. GPT-5 Image Mini cuesta mucho menos; Nano Banana y Nano Banana Pro son las otras opciones de imagen actuales.",
        seedream45:
          "El modelo de imagen de ByteDance que genera y edita a la vez. Fuerte en retratos, en mantener coherente a un sujeto y en combinar varias imágenes de entrada en una escena. Precio medio, cerca de FLUX.2 Pro. Nivel abierto: normas de contenido más laxas que las convencionales, sin contenido explícito. Una buena segunda opinión cuando FLUX.2 Pro no da con el estilo que buscas. Legacy: Seedream 5.5 lo sustituye a mitad de precio.",
        cassetteMusic:
          "CassetteAI Music: generación rápida de música a partir de texto en Fal.ai, con clips de hasta tres minutos",
        musicgenStereo:
          "MusicGen de Meta, de código abierto, en su versión estéreo. Música instrumental a partir de un prompt de texto: género, ambiente, instrumentos. Sin voces ni letras. Barato. Bueno para fondos musicales y bucles; para canciones con voz usa ElevenLabs Music o Sonauto Song.",
        modelsLabMusicGen:
          "El modelo propio de texto a música de ModelsLab, con salida en MP3, WAV o FLAC. Pistas a partir de un prompt para música de fondo y jingles. Cuesta varias veces más que Lyria 3 o MusicGen Stereo, y no documenta el modelo que usa por debajo. Prueba antes Lyria 3: más calidad por menos.",
        modelsLabElevenlabsMusic:
          "El modelo musical de ElevenLabs. Temas completos con voz y letra en varios idiomas, o instrumentales, guiados por tu prompt. Aplica filtros de contenido convencionales. Precio alto para música. Ideal para canciones pulidas, listas para la radio; para temas completos con voz más baratos, prueba Sonauto Song.",
        modelsLabSonautoSong:
          "El generador de canciones de Sonauto. Canciones completas con voz y letra en muchos géneros, a buen precio para temas enteros. Nivel abierto, con normas de contenido más laxas que ElevenLabs. El acabado de producción varía; para mezclas más limpias, paga más por ElevenLabs Music o Lyria 3 Pro Preview.",
        modelsLabLyria3:
          "Lyria 3 de Google. Temas originales de unos 30 segundos a partir de un prompt de texto, con gran calidad de producción. Muy barato para lo que da. Convencional: aplica los filtros de Google. Se queda corto para canciones completas; para eso está Lyria 3 Pro Preview.",
        modelsLabWan27T2V:
          "El modelo de vídeo Wan 2.7 de Alibaba. Clips de hasta 10 segundos (15 con ModelsLab) y hasta 1080p, muchos formatos de imagen, audio nativo y fotogramas inicial y final opcionales para dirigir la toma. Precio medio por segundo. Un todoterreno flexible; para pruebas baratas usa Seedance 1.5 Pro, y para el máximo realismo, Veo 3.1. Legacy: Wan 3.0 lo sustituye al mismo precio en 720p y con clips de hasta 30 segundos.",
        modelsLabWan26I2V:
          "El modelo de imagen a vídeo Wan 2.6 de Alibaba: dale un fotograma inicial y anima la escena, con audio nativo. Clips de 5 o 10 segundos en 720p o 1080p, horizontal o vertical. Cuesta por segundo más o menos lo mismo que Wan 2.7. Elige Wan 2.7 T2V si además quieres fijar el fotograma final o más formatos.",
        modelsLabWan26I2VFlash:
          "La versión rápida de Wan 2.6 de imagen a vídeo. Convierte una imagen fija en un clip de 5 o 10 segundos en 720p o 1080p con menos espera. Mismo precio por segundo que Wan 2.6 I2V estándar, así que elígela cuando corra prisa. Esta variante no indica audio nativo; el modelo estándar sí lo tiene.",
        modelsLabOmnihuman15:
          "OmniHuman 1.5 de ByteDance anima a una persona a partir de una sola foto, al ritmo de una pista de audio: bustos parlantes, canto, gestos. Un especialista en avatares y doblaje, no un modelo general de texto a vídeo. Más caro por segundo que la mayoría de modelos de vídeo de gama media. Para escenas sin nadie hablando, elige Kling 3.0 o Wan 2.7.",
        modelsLabSeedance15Pro:
          "Seedance 1.5 Pro de ByteDance, a la venta en su nube BytePlus. Texto a vídeo con audio nativo, de 480p a 1080p, horizontal o vertical. De los modelos de vídeo más baratos por clip del catálogo, y en 480p cuesta la mitad que en 720p. Ideal para probar ideas y generar en volumen; Seedance 2.0 es el salto para control de fotogramas, coherencia y 4K.",
        modelsLabVeo31:
          "El modelo de vídeo estrella de Google. Realismo de cine, audio nativo con diálogo y efectos de sonido, clips de 4 a 8 segundos hasta 4K, control del fotograma inicial y final. El modelo de vídeo más caro del catálogo. Compensa para las tomas definitivas; haz los borradores con Veo 3.1 Fast por una fracción del precio.",
        modelsLabVeo31Fast:
          "La versión rápida y más barata de Veo 3.1 de Google. Los mismos clips de 4 a 8 segundos, audio nativo, hasta 4K y control de fotogramas, por entre un tercio y la mitad de lo que cuesta Veo 3.1 completo. Pierde algo de fidelidad en tomas exigentes. El punto óptimo para casi todo lo que hagas con Veo; Veo 3.1 Lite es aún más barato.",
        modelsLabKlingV25TurboI2V:
          "Kling 2.5 Turbo de imagen a vídeo: convierte una imagen fija en un clip corto. Barato por clip y rápido, con el movimiento vivo de Kling. No indica audio nativo. Kling 3.0 añade sonido y tomas de hasta 15 segundos por más dinero.",
        modelsLabKlingV25TurboT2V:
          "Kling 2.5 Turbo a partir de texto. Clips de 5 o 10 segundos en 16:9, 9:16 o 1:1, de los más baratos por clip del catálogo. Mucho movimiento para lo que cuesta, sin audio nativo. Pásate a Kling 3.0 T2V para tener sonido y clips de hasta 15 segundos.",
        modelsLabKlingV21MasterT2V:
          "Kling 2.1 Master, la gama premium de la generación 2.1 de Kling. Clips de 5 o 10 segundos a partir de texto con gran fidelidad visual. Precio cerca de lo más alto del catálogo, unas tres veces Kling 3.0 T2V, que es más nuevo y añade audio nativo. Compensa sobre todo con prompts que ya funcionan bien aquí.",
        modelsLabKlingV21MasterI2V:
          "Kling 2.1 Master de imagen a vídeo: convierte una imagen fija en un clip de 5 o 10 segundos con gran fidelidad visual. Precio cerca de lo más alto del catálogo, unas tres veces el más nuevo Kling 3.0, que además trae audio nativo. Elígelo solo si su estética es justo lo que buscas; Kling V2.5 Turbo I2V es la alternativa barata.",
        modelsLabKling30T2V:
          "Kling 3.0 Pro de Kuaishou. Audio nativo, clips de 3 a 15 segundos en 720p, control del fotograma inicial y final, 16:9, 9:16 o 1:1. Movimiento vivo y convincente a precio medio. El techo es 720p; para 1080p o más, mira Veo 3.1 Fast o Hailuo 3. Kling 3.0 Std sale más barato si partes de una imagen.",
        modelsLabLtx2ProT2V:
          "LTX-2 Pro de Lightricks. Texto a vídeo en 2K o 4K, con clips de unos 6 a 10 segundos. Precio medio para esa resolución, lo que lo convierte en la vía económica al 4K frente a Veo 3.1. Aquí no indica audio nativo; para 4K con sonido, usa Veo 3.1 Fast.",
        modelsLabLtx23ProI2V:
          "LTX 2.3 Pro de Lightricks, de imagen a vídeo: anima una imagen fija en 2K o 4K con clips de 6 a 10 segundos. Más nuevo que LTX 2 Pro y algo más caro. La opción cuando una imagen de alta resolución tiene que seguir nítida en movimiento. No indica audio nativo.",
        modelsLabHailuo23T2V:
          "Hailuo 2.3 de MiniMax, a partir de texto o de una imagen inicial, conocido por su movimiento físico y vivo, como baile o acción. Clips de 6 o 10 segundos hasta 1080p en 16:9. Sin audio nativo. Precio medio. Hailuo 3 añade sonido, 2K y control de fotogramas por más o menos el doble.",
        modelsLabHailuo23I2V:
          "Hailuo 2.3 de MiniMax, de imagen a vídeo. Convierte una imagen fija en un clip de 6 o 10 segundos con movimiento expresivo y físico. Sin audio nativo. Hailuo 2.3 Fast I2V hace lo mismo por cerca de la mitad, con menos acabado.",
        modelsLabHailuo23FastI2V:
          "La versión rápida y barata de Hailuo 2.3 de imagen a vídeo. Clips de 6 o 10 segundos a partir de una imagen fija por cerca de la mitad que Hailuo 2.3 I2V estándar. Buena para borradores y volumen, con menos detalle. Sin audio nativo.",
        modelsLabSora2:
          "Sora 2 de OpenAI. Física creíble, audio y diálogo sincronizados, clips de 4, 8 o 12 segundos en 720p. Por esta vía, solo 16:9. Precio medio-alto. Sora 2 Pro genera las mismas duraciones con más detalle por unas tres veces más.",
        modelsLabSora2Pro:
          "La gama premium de Sora 2 de OpenAI. Audio sincronizado y más fidelidad, clips de 4, 8 o 12 segundos en 720p, por esta vía solo 16:9. De los modelos de vídeo más caros del catálogo. Compensa para tomas finales pulidas; para borradores, Sora 2 cuesta cerca de un tercio.",
        modelsLabGen4Aleph:
          "Aleph de Runway es más editor de vídeo que generador: dale metraje existente y añade o quita objetos, cambia el estilo o la iluminación, o mueve el ángulo de cámara. Muchos formatos, incluidos panorámicos de cine. Más caro que la mayoría de generadores. Para clips nuevos a partir de un prompt, usa Veo 3.1 Fast o Kling 3.0.",
        modelsLabLipsync2:
          "lipsync-2 de Sync ajusta el movimiento de la boca de un vídeo existente a una nueva pista de audio. Pensado para doblaje, locuciones traducidas y corregir diálogos. Edita metraje, no inventa escenas. Para hacer hablar a alguien a partir de una sola foto, usa Omnihuman 1.5.",
        modelsLabGrokT2V:
          "Grok Imagine de xAI, vídeo a partir de texto. Clips de 1 a 15 segundos en 480p o 720p, con fotograma inicial opcional. Precio medio, rápido y desenfadado. Nivel abierto: normas de contenido más laxas que Veo o Sora, aunque sin contenido explícito. Grok Imagine Video 1.5 añade 1080p. Legacy: Grok Imagine Video 1.5 Lite lo sustituye por menos de la mitad.",
        modelsLabGrokI2V:
          "Grok Imagine de xAI, de imagen a vídeo. Convierte una imagen fija en un clip de hasta 15 segundos en HD. Algo más barato que Grok T2V. Sirve para animar imágenes rápido; para más resolución, sube a Grok Imagine Video 1.5. Legacy: Grok Imagine Video 1.5 Lite anima imágenes por menos.",
        klingV30Std:
          "La versión estándar de Kling 3.0 de Kuaishou. Los mismos clips de 3 a 15 segundos con audio nativo y control de fotogramas que Kling 3.0 T2V, la versión Pro, en 720p. El Kling 3 más barato si partes de una imagen; con prompts solo de texto, Kling 3.0 T2V suele costar menos.",
        klingVideoO1:
          "El modelo de vídeo multimodal unificado de Kling: genera clips y los edita a partir de referencias en un solo modelo. Audio nativo, 5 o 10 segundos en 720p, control del fotograma inicial y final. Precio medio. Elígelo para trabajar con referencias; para texto a vídeo sin más, Kling 3.0 T2V es más barato.",
        veo31Lite:
          "La versión económica de Veo 3.1 de Google. Audio nativo, clips de 4 a 8 segundos en 720p o 1080p, control del fotograma inicial y final. La forma más barata de usar Veo, pero sin 4K. Buena para clips de redes sociales en volumen; sube a Veo 3.1 Fast cuando importe la calidad.",
        seedance2:
          "Seedance 2.0 de ByteDance. Audio nativo, clips de 4 a 15 segundos de 480p hasta 4K, fotogramas inicial y final, y referencias para mantener coherentes a los personajes. Gama de precio alta. Una gran opción para escenas con personajes recurrentes; Seedance 2.0 Fast es más barato para borradores de hasta 720p.",
        seedance2Fast:
          "La versión más rápida y barata de Seedance 2.0 de ByteDance. Audio nativo, clips de hasta 15 segundos y control de fotogramas, pero con tope en 720p. Cuesta alrededor del 60 % del modelo completo. Buena para borradores y clips de redes; usa Seedance 2.0 completo cuando necesites 1080p o 4K.",
        happyhorse11:
          "La segunda versión del modelo de vídeo HappyHorse de Alibaba. Texto a vídeo, imagen a vídeo e imágenes de referencia, de 3 a 15 segundos en 720p o 1080p. Por esta vía no hay audio nativo. Mismo precio que HappyHorse 1.0 en 720p y más barato en 1080p, con mejor movimiento y coherencia según Alibaba, así que es la opción por defecto de las dos. Precio medio.",
        happyhorse10:
          "La primera versión del modelo de vídeo HappyHorse de Alibaba. Texto a vídeo, imagen a vídeo e imágenes de referencia, de 3 a 15 segundos en 720p o 1080p. Por esta vía no hay audio nativo. Mismo precio que HappyHorse 1.1 en 720p, pero más caro en 1080p, así que la versión nueva suele ser mejor opción. Merece la pena para prompts ajustados a la 1.0.",
        modelsLabGen4T2ITurbo:
          "La variante más rápida y barata del modelo de imagen Gen-4 de Runway. Entra texto, sale imagen, por menos de un tercio de lo que cuesta Gen4 Image. Buena para borradores rápidos y para iterar sobre la estética de cine de Runway. Aquí no edita a partir de imágenes de referencia; para ediciones, usa FLUX.2 Pro o Seedream 4.5.",
        modelsLabGen4Image:
          "El modelo de imagen Gen-4 de Runway, conocido por su aire de fotograma de película. Entra texto, sale imagen. De las opciones de imagen más caras del catálogo, así que se gana el sitio cuando buscas justo esa estética Runway. Para iterar barato, empieza con Gen4 T2I Turbo; para editar a partir de una referencia, elige FLUX.2 Pro.",
        modelsLabWan27T2I:
          "El modelo de imagen Wan 2.7 de Alibaba, de la misma familia que los modelos de vídeo Wan. Entra texto, sale imagen, a un precio medio-bajo. Una opción sólida y versátil para ilustraciones y escenas. Aquí no acepta imágenes de referencia; para ediciones, usa Qwen Image 3 o Seedream 4.5.",
        modelsLabGrokT2I:
          "El generador de imágenes Grok Imagine de xAI. Entra texto, sale imagen, y cuesta poco. Nivel abierto: normas de contenido más laxas que Imagen 4, aunque sin contenido explícito. Sirve para imágenes rápidas y con gancho; para editar con referencias y tener la generación más nueva, Grok Imagine Image 2.0 cuesta algo más.",
        modelsLabZImageBase:
          "La base completa, sin destilar, de Z-Image, el modelo de imagen de pesos abiertos del laboratorio Tongyi de Alibaba. De las imágenes más baratas del catálogo. Más variedad que Z Image Turbo, más lento por imagen. Bueno para generar mucho por poco y experimentar; para un acabado final pulido, sube a FLUX.2 Pro.",
        modelsLabZImageTurbo:
          "La versión destilada y afinada para velocidad de Z-Image, el modelo de pesos abiertos del laboratorio Tongyi de Alibaba. Imágenes en pocos pasos, con precio de los más bajos del catálogo. Buen fotorrealismo y texto legible para lo que cuesta. Menos variedad que Z Image Base, y con prompts difíciles se queda por detrás de FLUX.2 Pro.",
        modelsLabFluxPro11Ultra:
          "El modo de alta resolución de Flux Pro 1.1, pensado para imágenes de unos 4 megapíxeles. Solo texto de entrada. De los modelos de imagen más caros del catálogo. Elígelo para imágenes grandes listas para imprimir; para editar o trabajar con varias referencias, FLUX.2 Pro es más barato y más flexible.",
        modelsLabImagen4Ultra:
          "La gama más alta de Imagen 4 de Google. La que mejor sigue el prompt de toda la familia, con texto limpio y legible dentro de la imagen. Convencional: aplica los filtros de Google al completo. Cuesta unas tres veces Imagen 4 Fast, así que resérvalo para los renders finales. Para menos restricciones, usa FLUX.2 Pro; para contenido explícito, Chroma.",
        modelsLabImagen4:
          "El Imagen 4 estándar de Google. Detalle fotorrealista, buena tipografía y fiel al prompt a precio medio. Convencional: aplica los filtros de Google, así que cuenta con rechazos en prompts atrevidos. Imagen 4 Fast cuesta cerca de la mitad para borradores; Imagen 4 Ultra se encarga del acabado final.",
        modelsLabImagen4Fast:
          "La versión rápida de Imagen 4 de Google. El Imagen más barato, resultados al momento, bueno para borradores y lotes grandes. Pierde algo de detalle y precisión con el prompt frente a Imagen 4 y Ultra. Aplica filtros convencionales. Para volumen aún más barato y con normas de contenido más laxas, prueba Z Image Turbo.",
        modelsLabQwenT2I:
          "El modelo de texto a imagen Qwen de Alibaba. La línea Qwen destaca escribiendo texto dentro de la imagen, caracteres chinos incluidos, ideal para carteles, rótulos y maquetas. Precio de los más bajos del catálogo. Solo texto de entrada; para editar, elige Qwen Image 3.",
        modelsLabRealtimeT2I:
          "El endpoint en tiempo real de ModelsLab, que prima la velocidad sobre el acabado. Imágenes rápidas en la franja de precio más baja del catálogo. Úsalo para lluvia de ideas, miniaturas y probar prompts antes de gastar en FLUX.2 Pro o Imagen 4. No es la opción para arte final ni escenas complejas.",
        claudeSonnet5:
          "El primer Sonnet 5 de Anthropic: equilibrado para código, agentes y análisis sobre 1M de contexto, con entrada de imagen. Filtros convencionales, prudente con los temas polémicos, flojo en rol. Claude Sonnet 5.5 cuesta lo mismo y es más nuevo, así que no hay motivo para quedarse.",
        claudeOpus5:
          "El primer Opus 5 de Anthropic, pensado para las tareas agénticas y analíticas más difíciles, con contexto de 1M y entrada de imagen. Precio premium, filtros convencionales, prudente con los temas polémicos. Claude Opus 5.5 es más nuevo y más barato.",
        claudeOpus5Fast:
          "Claude Opus 5 Fast: variante de Claude Opus 5 con alto rendimiento, optimizada para aplicaciones en las que la latencia importa. Contexto de 1M de tokens.",
        claudeFable5:
          "El primer Fable de Anthropic, un modelo de razonamiento puntero para síntesis profunda, escritura creativa con fondo y planificación a largo plazo, con contexto de 1M y entrada de imagen. De los más caros del catálogo y con filtros convencionales. Claude Fable 5.2 es más nuevo y más barato; para código, elige Claude Opus 5.5.",
        grok45:
          "El modelo de razonamiento Grok 4.5 de xAI: fuerte en análisis y código, lee imágenes, contexto de 500K, con la política de contenido abierta de Grok. Grok 4.7 es más nuevo y cuesta lo mismo, así que cámbiate salvo que necesites esta versión concreta.",
        grok46:
          "Grok 4.6 razona y programa mejor que el 4.5, con entrada de imagen, contexto de 500K y las normas de contenido más laxas de xAI. Sigue siendo un modelo solvente del nivel abierto. Grok 4.7 cuesta lo mismo y lo sustituye.",
        gpt56Luna:
          "La versión rápida y barata de la línea GPT-5.6 de OpenAI, para charlar a diario y tareas cortas, con contexto de 1M y entrada de imagen. No está hecha para análisis profundo. GPT-6 Luna es más nuevo y cuesta cerca de la mitad.",
        gpt56LunaPro:
          "Luna con mejor código y más fiel a las instrucciones, al mismo precio bajo que Luna normal. Buena para ayuda barata con código y tareas estructuradas sobre 1M de contexto. GPT-6 Luna es más nuevo y cuesta cerca de la mitad.",
        gpt56Terra:
          "La gama media de la línea GPT-5.6 de OpenAI: código, análisis y chat sólidos sobre 1M de contexto, con entrada de imagen. Floja en rol. GPT-6.1 Terra es más nuevo y cuesta más o menos la mitad.",
        gpt56TerraPro:
          "Terra con razonamiento más profundo para trabajos con mucho análisis, al mismo precio que Terra normal, sobre 1M de contexto. Floja en rol. GPT-6.1 Terra es más nuevo y cuesta más o menos la mitad; sube a GPT-6.1 Sol si necesitas más profundidad.",
        gpt56Sol:
          "La gama alta de la línea GPT-5.6 de OpenAI: razonamiento complejo, código, redacción y análisis sobre 1M de contexto, con entrada de imagen. Precio premium, filtros convencionales. GPT-6.1 Sol es más nuevo y cuesta más o menos la mitad.",
        gpt56SolPro:
          "Sol con más esfuerzo de razonamiento para los problemas más difíciles, al mismo precio que Sol normal, sobre 1M de contexto. Flojo en rol, filtros convencionales. GPT-6.1 Sol es más nuevo y cuesta la mitad; GPT-6 Astra si necesitas la máxima profundidad.",
        gemini36Flash:
          "Gemini 3.6 Flash de Google: rápido y bueno programando, con contexto de 1M y entrada de texto, imagen, vídeo y audio. Sigue cumpliendo en el día a día. Gemini 3.8 Flash es el modelo más nuevo.",
        gemini35FlashLite:
          "El Gemini más ligero de Google. Acepta texto, imágenes, vídeo y audio, usa herramientas, contexto de 1M. Sirve para trabajos sencillos en volumen como resúmenes, etiquetado y respuestas rápidas. Filtros convencionales, y no razona. Más caro de lo que esperarías de un modelo lite: GPT-6 Luna y Claude Haiku 5.5 cuestan menos.",
        gemini37Flash:
          "Gemini 3.7 Flash trajo mejor razonamiento y análisis a la línea Flash, con contexto de 1M y entrada de texto, imagen, vídeo y audio. Un buen modelo para el día a día. Gemini 3.8 Flash ya lo ha sustituido.",
        kimiK3:
          "Kimi K3 de Moonshot AI, un modelo de primera línea. Fuerte en código, análisis, escritura creativa y tareas largas de agente, lee imágenes y vídeo, usa herramientas, contexto de 1M. Normas de contenido más laxas que los laboratorios estadounidenses. Kimi K3.1 Pro es la versión más nueva y fuerte, por casi el doble.",
        glm52:
          "GLM-5.2 de Z.AI: buen razonamiento con inferencia rápida y contexto de 1M. Bueno para código y análisis sobre entradas largas, solo texto, nivel de contenido abierto. GLM-5.3 es más nuevo y cuesta cerca de un tercio.",
        minimaxM3:
          "El anterior buque insignia de MiniMax. Bueno en código, razonamiento y análisis, lee imágenes y vídeo, usa herramientas, contexto de 1M, normas de contenido más laxas que los grandes laboratorios. MiniMax M3.1 Flash lo sustituye: claramente mejor en agentes y código por la mitad o menos.",
        qwen37Flash:
          "El Flash ultrabarato de Alibaba, de las opciones más económicas del catálogo: contexto de 1M, entrada de texto, imagen y vídeo, usa herramientas. Ideal para trabajos en lote y chat rápido; flojo en razonamiento difícil. Qwen 3.8 Flash es más nuevo y más listo, pero cuesta varias veces más.",
        qwen38Max:
          "El Qwen más alto de Alibaba. Razonamiento, código y análisis de primera línea, lee imágenes y vídeo, usa herramientas, contexto de 1M. Normas de contenido más laxas que los laboratorios estadounidenses. Caro para ser un modelo abierto: DeepSeek V4 Pro llega al mismo nivel por bastante menos de la mitad, si te basta con entrada de texto.",
        mimoV25:
          "El eficiente MiMo V2.5 de Xiaomi: rápido y bueno programando, con contexto de 1M y entrada de texto, imagen, vídeo y audio. Nivel de contenido abierto. MiMo V2.6 Flash es más nuevo y cuesta menos de un tercio.",
        mimoV25Pro:
          "MiMo V2.5 Pro de Xiaomi, un modelo de razonamiento profundo y código con contexto de 1M a bajo precio. Solo texto, nivel de contenido abierto. Sigue siendo más barato que su sucesor MiMo V2.6 Pro, la opción más nueva.",
        metaMuseSpark12:
          "Muse Spark 1.2 de Meta, un modelo de razonamiento multimodal que lee texto, imágenes y vídeo sobre 1M de contexto. Bueno cruzando información entre formatos, nivel de contenido abierto. No está marcado para programar. Meta Muse Spark 1.3 cuesta lo mismo y es más nuevo.",
        mistralMedium35:
          "Medium 3.5, la gama media del laboratorio francés Mistral AI: código, análisis y entrada de imagen con contexto de 262K. Filtros convencionales. Mistral Large 4 es más nuevo y cuesta menos de la mitad.",
        claudeOpus55:
          "El Claude más alto de Anthropic para el trabajo duro del día a día. La opción para el código más difícil, tareas largas de agente y análisis minucioso, y además escribe muy bien. Lee imágenes, usa herramientas, contexto de 1M. Precio premium y filtros convencionales: rechaza peticiones atrevidas y es un mal compañero de rol. Claude Sonnet 5.5 cubre casi todo el trabajo diario a mitad de precio.",
        claudeSonnet55:
          "El Claude para todo de Anthropic. Código, agentes, análisis y redacción de nivel por la mitad que Opus 5.5. Lee imágenes, usa herramientas, contexto de 1M. Filtros convencionales, así que no sirve para rol ni temas polémicos. Cuesta lo mismo que GPT-6.1 Sol y Gemini 4 Argon, sus rivales directos.",
        claudeHaiku55:
          "El Claude más rápido y barato de Anthropic. Chat rápido, código ligero, visión y herramientas, contexto de 1M, céntimos por mensaje. Filtros convencionales, flojo en rol y temas atrevidos. Mismo precio que GPT-6 Luna. Sube a Claude Sonnet 5.5 cuando la tarea pida profundidad de verdad.",
        claudeFable51:
          "Fable 5.1 de Anthropic, un modelo de razonamiento puntero para síntesis profunda, planificación a largo plazo y escritura cuidada sobre 1M de contexto. Precio premium, filtros convencionales, prudente con los temas polémicos y flojo en rol. Claude Fable 5.2 lo sustituye y cuesta menos; para código, encaja mejor Claude Opus 5.5.",
        claudeFable52:
          "El modelo de razonamiento puntero de Anthropic y el Claude más caro. Pensado para síntesis profunda, investigación y planificación a largo plazo, y escribe muy bien. Lee imágenes, usa herramientas, contexto de 1M. Cuesta más o menos el doble que Opus 5.5, con filtros convencionales. Para código, Claude Opus 5.5 sale más a cuenta.",
        gpt6Astra:
          "El anterior modelo insignia de Astra admite texto, imágenes y herramientas. Su sucesor es GPT-6.2 Astra.",
        gpt61Sol:
          "La versión anterior de Sol admite texto, imágenes y herramientas. Su sucesor es GPT-6.2 Sol.",
        gpt61Terra:
          "La gama media equilibrada de OpenAI. Buen código, análisis y chat diario, lee imágenes, usa herramientas, contexto de 1M. Cuesta la mitad que GPT-6.1 Sol. Filtros convencionales, flojo en rol. Si prefieres normas de contenido más laxas, DeepSeek V4 Pro llega a un nivel más alto por menos.",
        gpt6Luna:
          "El GPT-6 ligero de OpenAI. Respuestas rápidas por céntimos, lee imágenes, usa herramientas, contexto de 1M. Bueno para preguntas rápidas y tareas sencillas, no para razonamiento profundo ni rol. Mismo precio que Claude Haiku 5.5. DeepSeek V4.1 Flash es aún más barato y tiene normas de contenido más laxas.",
        gemini4Argon:
          "El Gemini estrella de Google. Acepta texto, imágenes, vídeo y audio, y razona, programa y analiza al máximo nivel. Usa herramientas, contexto de 1M. Gran opción cuando lo que tienes es una grabación, un vídeo o un montón de capturas. Filtros convencionales. Cuesta lo mismo que Claude Sonnet 5.5 y GPT-6.1 Sol. Gemini 4 Carbon llega más hondo en las tareas más difíciles; Gemini 4 Hydrogen es más rápido y una cuarta parte más barato.",
        gemini38Flash:
          "El Flash actual de Google. Rápido y bueno para código y análisis. Acepta texto, imágenes, vídeo y audio, usa herramientas y tiene contexto de 1M. Filtros convencionales. Precio medio: bastante menos de la mitad que Gemini 4 Argon, pero muy por encima de modelos abiertos rápidos como Qwen 3.8 Flash. Gemini 4 Hydrogen es mucho más listo y rápido por casi el doble.",
        grok47:
          "El Grok más reciente de xAI. Razona con precisión y programa bien. Lee imágenes, usa herramientas y tiene contexto de 500K, la mitad que la mayoría de modelos estrella del catálogo. Política de contenido abierta: responde a más cosas que los grandes laboratorios, sin llegar a ser del todo sin censura. Cuesta lo mismo que Qwen 3.8 Max. xAI ya no tiene variante Fast barata: para chat rápido y económico con normas de contenido permisivas, prueba MiniMax M3.1 Flash o Meta Muse Ember.",
        kimiK31Pro:
          "El Kimi más fuerte de Moonshot AI. Razonamiento, código, escritura creativa y tareas largas de agente de primer nivel, lee imágenes y vídeo, usa herramientas, contexto de 1M. Normas de contenido más laxas que los laboratorios estadounidenses. Cuesta lo mismo que Claude Sonnet 5.5. Kimi K3 se le acerca por poco más de la mitad.",
        gpt62Sol:
          "Sol interpreta texto e imágenes, escribe código y usa herramientas.",
        gpt63Astra:
          "El modelo insignia de OpenAI para programar en proyectos grandes, hacer análisis de ingeniería y razonar a partir de capturas y diagramas.",
        qwen4DealignAI:
          "DealignAI atenuó los mecanismos de rechazo de este Qwen4. Sirve para conversar, escribir y programar, con herramientas y razonamiento opcional.",
        qwen4Creekside:
          "Creekside ofrece una variante Heretic propia para conversaciones largas, borradores y tareas de texto con herramientas.",
        deepSeekV41FlashCoralBricks:
          "La variante ablacionada de DeepSeek Flash de CoralBricks interpreta imágenes, usa herramientas en paralelo y devuelve JSON estructurado.",
        abliteratedLargeFlashV2:
          "La versión sin censura de DeepSeek Flash de Abliteration AI acepta imágenes y puede usar herramientas para programar y analizar.",
        ling32FlashUncensored:
          "La versión ablacionada de Ling Flash de Lyber interpreta imágenes, llama a herramientas y devuelve resultados estructurados. Puedes desactivar el razonamiento.",
        kimiK31ProUncensoredTee:
          "Kimi K3.1 Pro Uncensored TEE. Modelo sin censura que razona, analiza imágenes y llama a herramientas. NanoGPT ejecuta esta variante en un entorno de ejecución de confianza (TEE).",
        deepseekV41Flash1214UncensoredTee:
          "DeepSeek V4.1 Flash Uncensored TEE, build del 14 de diciembre. Modelo sin censura que razona, analiza imágenes y llama a herramientas. NanoGPT ejecuta esta variante en un entorno de ejecución de confianza (TEE).",
        subqSavant15:
          "Modelo de razonamiento con contexto amplio para analizar colecciones de documentos, rastrear dependencias en el código y usar herramientas en varios pasos.",
        synth26FlashR:
          "Modelo sin censura de Lucidity para juegos de rol e historias. Usa herramientas y no pierde el hilo en chats largos.",
        qwen4Fp8Abliterated:
          "El Qwen4 pequeño de Alibaba, sin rechazos. Lee imágenes, usa herramientas y sigue conversaciones muy largas. El razonamiento es opcional.",
        qwen4UncensoredTee:
          "La versión de Qwen4 ajustada por Phala funciona en un enclave con atestación. Analiza imágenes y videos y puede usar herramientas.",
        glm53FlashRoleplay:
          "RouterHub ajustó este GLM Flash para diálogos entre personajes y ficción. El razonamiento siempre está activo y el modelo admite herramientas.",
        gemma4RouterHub:
          "La versión de Gemma de RouterHub trabaja solo con texto. Está pensada para escritura creativa e historias que se desarrollan a lo largo de varias escenas.",
        qwen4Roleplay:
          "La variante de Qwen de RouterHub sirve para sesiones largas de rol y diálogos entre personajes. Admite herramientas y razonamiento opcional.",
        deepseekV41Flash1214:
          "La versión de DeepSeek del 14 de diciembre analiza texto e imágenes, razona y usa herramientas.",
        deepseekV41Flash1214Uncensored:
          "DeepSeek del 14 de diciembre sin censura, para escribir ficción, analizar contenido y trabajar con imágenes.",
        inkling2MiniOrca:
          "La versión de Orca de Inkling 2 Mini, sin censura, interpreta imágenes, usa herramientas y razona con rapidez.",
        deepseek1214Obliteratus:
          "DeepSeek V4.1 Flash del 14 de diciembre, sin censura gracias a Obliteratus. Para seguridad informática, programar con herramientas y trabajar con imágenes.",
        deepseekRsi:
          "El DeepSeek V4.1 Flash propio de OpenUncensored, con más entrenamiento y sin censura. Para código, relatos, análisis e imágenes.",
        kimiK31ProObliteratus:
          "Kimi K3.1 Pro sin censura, en la versión de Obliteratus, programa con herramientas y razona a partir de texto e imágenes.",
        gemini4Helium:
          "Modelo rápido Gemini 4 de Google para programación, análisis y razonamiento con texto, imágenes, video y audio en una ventana de 1M. Usa los filtros habituales de Google.",
        mistral5Flash:
          "Modelo multimodal rápido de Mistral con ventana de 1M, visión, razonamiento y uso de herramientas a bajo coste.",
        mistral5Nano:
          "Modelo compacto y económico de Mistral con ventana de 1M, entrada de imágenes, razonamiento y herramientas para alto volumen.",
        museGlimmer15:
          "Modelo multimodal Muse Glimmer 1.5 de Meta capaz de procesar texto, imágenes y video en 1M de contexto con razonamiento y herramientas.",
        intellect4:
          "Modelo MoE abierto de 284B de Prime Intellect para razonamiento, código y análisis de contexto largo con herramientas.",
        nexIc:
          "Modelo agéntico multimodal de Nex AGI para programación, análisis y uso de herramientas con texto e imágenes.",
        hydra1Flash:
          "Modelo rápido de Perplexity con contexto de 1M para análisis, razonamiento y llamadas a herramientas.",
        museGlimmer1530bUncensored:
          "Muse Glimmer 1.5 30B de Meta sin negativas mediante abliteración ortogonal. Chat sin censura rápido, escritura creativa y herramientas.",
        inkling2SmallUncensored:
          "Inkling 2 Small de Thinking Machines Lab sin negativas. Programación, análisis, visión y herramientas sin censura.",
        inkling2MiniUncensored:
          "Inkling 2 Mini compacto de Thinking Machines Lab sin negativas. Chat rápido sin censura, visión y herramientas.",
        nemochonkNano95bUncensored:
          "NemoChonk Nano 95B de Mistral sin negativas mediante abliteración ortogonal. Chat sin censura rápido, ficción y herramientas.",
        hy4Uncensored:
          "Hy4 de Tencent sin negativas. Razonamiento en 1M de contexto, código, visión y herramientas sin censura.",
        museImage2:
          "Modelo rápido de Meta para generar y editar imágenes en múltiples proporciones con imágenes de referencia a bajo coste.",
        apexFlash1Abliterated:
          "Apex Flash 1 sin negativas. Lee imágenes, usa herramientas y puede razonar antes de responder.",
        glm53Abliterated:
          "GLM 5.3 sin negativas. Solo texto; siempre razona y usa herramientas para programar y analizar.",
        glm53UncensoredTee:
          "El GLM 5.3 sin censura de Phala se ejecuta en un enclave con atestación. Solo texto; siempre razona y usa herramientas.",
        qwen38_27bHeabsy:
          "El Qwen 3.8 27B abliterado de Heabsy para trabajar con texto, con herramientas, salida JSON y razonamiento opcional.",
        qwen38_27bUncensoredTee:
          "Un Qwen 3.8 27B ajustado sin censura que corre en un enclave con atestación. Lee imágenes, usa herramientas y puede razonar.",
        qwen4AbliteratedRouterHub:
          "El Qwen4 abliterado de RouterHub para textos largos, con herramientas y un razonamiento que puedes desactivar.",
        gemma4ChimeraXHeretic:
          "Un Gemma 4 ajustado para escritura creativa, diálogos expresivos y rol. Lee imágenes y usa herramientas.",
        gemma4_31bGembrainHeretic:
          "Un Gemma 4 31B ajustado por la comunidad para ficción y rol. Razona, lee imágenes y usa herramientas.",
        gemma4_31bSdftHereticRp:
          "Un Gemma 4 31B ajustado para rol y diálogos entre personajes. Lee imágenes, razona y usa herramientas.",
        gemma4UncensoredTee:
          "Gemma 4 sin censura en un enclave con atestación. Solo texto, con herramientas para programar y respuestas rápidas.",
        abliteratedModel:
          "El modelo multimodal de Abliteration AI sin negativas. Lee imágenes y razona, pero no usa herramientas.",
        deepseekV4ProQwen35_9bHeretic:
          "Un Qwen3.5 9B pequeño, entrenado por DeepSeek V4 Pro en matemáticas y ciencias, sin negativas. Responde directamente.",
        inkling2Small:
          "El modelo de pesos abiertos de Thinking Machines Lab programa con herramientas y razona a partir de imágenes y texto.",
        qwenFlash:
          "Un Qwen económico para documentos largos, respuestas rápidas y tareas con herramientas. Activa el razonamiento cuando haga falta.",
        happywanPrime:
          "La versión rápida de HappyWan crea clips con audio sincronizado a partir de una descripción o una imagen inicial.",
        flux31VideoFast:
          "Esta versión de FLUX 3.1 crea videos más rápido y a menor costo. Anima una imagen o genera un clip a partir de un texto, con sonido sincronizado.",
        gpt62Astra:
          "Astra combina texto, imágenes y herramientas para resolver tareas complejas de ingeniería y análisis.",
        superGemma426b:
          "La versión de Gemma 4 ajustada por Jiunsong acepta texto junto con una imagen y puede usar herramientas.",
        deepseekV41FlashCsf:
          "La versión abliterada de DeepSeek V4.1 Flash de jcartu razona sobre texto y usa herramientas.",
        maiImage27:
          "El modelo de Microsoft genera aquí imágenes en 1K a partir de texto.",
        maiImage27Flash:
          "Esta variante más rápida de MAI Image 2.7 genera imágenes en 1K a partir de texto.",
        qwen4Max:
          "El nuevo buque insignia de Alibaba y el primer Qwen 4. Razonamiento, código y análisis de primera línea, lee imágenes y vídeo, usa herramientas, contexto de 1M. Normas de contenido más laxas que los laboratorios estadounidenses. Piensa antes de cada respuesta, así que tarda un momento en contestar. Una cuarta parte más barato que Qwen 3.8 Max, al que sustituye.",
        kimiK31ProUncensored:
          "El Kimi más potente de Moonshot AI, con los rechazos eliminados mediante abliteración. Una opción de gama alta sin censura para razonamiento, código y textos largos. Usa herramientas y tiene contexto de 1M. Conserva la postura política del Kimi original. Para posturas políticas a contracorriente, elige UncensoredLM. Solo acepta texto. Cuesta varias veces lo que GLM 5.3 Uncensored, la alternativa potente a menor precio.",
        hy4: "Hy4, el buque insignia de Tencent. Razona por defecto, programa, lee imágenes y usa herramientas, contexto de 1M. Filtros convencionales a un precio bajo para su nivel. Es un nombre nuevo: pruébalo con tus propios prompts. Hy4 Flash es su hermano barato y rápido.",
        hy4Flash:
          "El Hy4 pequeño de Tencent. Lee texto e imágenes, programa y usa herramientas, contexto de 1M. Uno de los modelos más baratos del catálogo, hecho para trabajo en volumen. Cambia profundidad por velocidad: para los problemas difíciles, Hy4.",
        step5:
          "Step 5, el modelo insignia de StepFun: una mezcla de expertos de 600B con 27B activos, hecha para tareas largas de agente. Razona, programa, lee imágenes y vídeo, usa herramientas, contexto de 1M. Filtros convencionales. Es un nombre nuevo, así que pruébalo con tus propios prompts.",
        hemmingway15:
          "El modelo de escritura de Hemmingway AI, entrenado para escribir como una persona y no como un chatbot. Correos, artículos, diálogos y ficción. Piensa antes de responder y usa herramientas. Solo texto, contexto de 262K. Filtros convencionales: para ficción sin rechazos, elige un modelo sin censura.",
        qwen3827bUncensored:
          "Qwen 3.8 27B con los rechazos eliminados mediante ajuste. Mediano y rápido: chat, escritura creativa y código, lee imágenes, usa herramientas, contexto de 1M. Sin rechazos, con la visión del mundo intacta. Para posturas políticas contra la corriente, elige UncensoredLM.",
        glm54:
          "GLM-5.4 de Z.AI, su primer modelo insignia que ve: lee imágenes y vídeo junto al texto. Pensado para sesiones largas de código y de agente, razona, usa herramientas, contexto de 1M. Normas de contenido más laxas que los laboratorios de EE. UU. Su salida cuesta unas tres veces lo que la de GLM-5.3: para trabajo solo de texto a precio mínimo, GLM-5.3 sigue siendo mejor opción.",
        minimaxM4:
          "M4, el modelo insignia de pesos abiertos de MiniMax: una mezcla de expertos de 2,74T con 66B activos. Piensa antes de cada respuesta, resuelve código difícil y tareas largas de agente, lee imágenes y vídeo, usa herramientas, contexto de 1M. Normas de contenido más laxas que los laboratorios de EE. UU. Para chatear rápido y barato, MiniMax M3.1 Flash cuesta una quinta parte o menos.",
        amazonErgo1:
          "Ergo 1.0, el modelo de pesos abiertos de Amazon: una mezcla de expertos de 1,1T con 55B activos, pensada para código y tareas largas de agente. Siempre razona, usa herramientas, contexto de 1M. Solo texto. Filtros convencionales. Es un nombre nuevo, así que pruébalo con tus propios prompts.",
        qwen435b:
          "El Qwen 4 pequeño de Alibaba: 35B en total, 3B activos, con la misma arquitectura que Qwen 4 Max. Lee texto, imágenes y vídeo, programa, usa herramientas, contexto de 1M. Uno de los modelos más baratos del catálogo, con normas de contenido más laxas. Prioriza la velocidad sobre la profundidad: para los problemas difíciles, Qwen 4 Max.",
        qwen435bUncensored:
          "El Qwen 4 pequeño sin rechazos (abliterado): el modelo de 35B de Alibaba, retocado lo justo para que no esquive preguntas. Rápido y barato para chatear, escribir ficción y programar, usa herramientas. Solo texto, contexto de 262K. Conserva la postura política del modelo original. Para posturas políticas a contracorriente, elige UncensoredLM.",
        metaMuseEmber11:
          "Muse Ember 1.1 de Meta: la versión nueva y más barata de su Muse más pequeño. Diseñado para las tareas repetitivas de los agentes: usar herramientas, enrutar solicitudes, extraer datos y responder rápido. Acepta texto e imágenes, siempre razona antes de responder, usa herramientas y tiene contexto de 1M, con normas de contenido más laxas que las de los grandes laboratorios. Cuesta menos que Muse Ember, al que sustituye. Se queda corto en código complejo y razonamiento profundo: Meta Muse Spark 1.3 llega más lejos.",
        amazonErgo1Uncensored:
          "Ergo 1.0 de Amazon sin rechazos (abliterado): solo se ha eliminado la tendencia a negarse, los expertos siguen siendo los de Amazon. Programación, análisis y tareas largas de agente sin sermones. Siempre razona, usa herramientas, contexto de 1M. Solo texto. Conserva la postura política del modelo original. Para posturas políticas a contracorriente, elige UncensoredLM.",
        nanoBanana3:
          "Nano Banana 3 de Google, el Nano Banana más reciente. Crea imágenes a partir de texto o edita una imagen de referencia, con más detalle y texto más limpio que la versión 2.1. Cuesta alrededor de una vez y media lo que Nano Banana 2.1, que sigue siendo la opción barata para ediciones rápidas. Filtros convencionales de Google.",
        happywan:
          "HappyWan de Alibaba, el sucesor todoterreno de Wan 3.0. Clips de 2 a 45 segundos con audio nativo, de 480p a 1080p, a partir de texto o de un primer fotograma. Cada segundo cuesta menos que con Wan 3.0. Tomas largas con poco presupuesto. Nivel abierto, sin contenido explícito.",
        flux31Video:
          "FLUX 3.1 Video de Black Forest Labs. Texto o un primer fotograma como punto de partida, clips de 5 a 20 segundos con sonido, de 720p hasta 4K. Cada segundo cuesta menos que con Flux 3 Video, al que sustituye. Nivel abierto, sin contenido explícito. Para tomas largas con poco presupuesto, HappyWan.",
        deepseekV41Flash:
          "El modelo rápido de DeepSeek ahora lee imágenes. Rinde bien en código y análisis y es el más económico del catálogo. Usa herramientas, tiene contexto de 1M y normas de contenido más laxas. Para problemas que exigen más razonamiento, elige DeepSeek V4 Pro. Para respuestas sin rechazos, elige DeepSeek V4.1 Flash Uncensored.",
        qwen38Flash:
          "El Qwen rápido de Alibaba. Entra texto, imagen o vídeo y sale una respuesta al momento; programa con soltura, usa herramientas, contexto de 1M. Precio económico, normas de contenido más laxas. Para el día a día, no para pensar a fondo. Para los problemas difíciles, Qwen 4 Max.",
        glm53:
          "El modelo base GLM-5.3 de Z.AI. Razonamiento y código sólidos por céntimos, usa herramientas y tiene contexto de 1M. Solo texto, normas de contenido más laxas. De los modelos listos más baratos del catálogo. ¿Quieres cero rechazos? GLM 5.3 Uncensored es la variante sin censura.",
        glm53Flash:
          "El GLM rápido de Z.AI. Lee texto, imágenes y vídeo, programa, usa herramientas, contexto de 1M. Hecho para trabajo en volumen a precio económico, con normas de contenido más laxas. Razona menos que GLM-5.3, que cuesta lo mismo, así que elige Flash cuando necesites entrada multimedia y velocidad.",
        mimoV26Pro:
          "El MiMo más alto de Xiaomi. Razonamiento, código y análisis de primer nivel, con entrada de texto, imagen, vídeo y audio. Usa herramientas, contexto de 1M, normas de contenido más laxas. El modelo más barato del nivel de inteligencia más alto del catálogo: una fracción de Gemini 4 Argon con entradas parecidas. Es un nombre nuevo, así que pruébalo con tus propios prompts.",
        mimoV26Flash:
          "El MiMo rápido de Xiaomi. Acepta texto, imágenes, vídeo y audio, programa bien para lo que cuesta, usa herramientas, contexto de 1M. Muy barato, normas de contenido más laxas. Cambia profundidad por velocidad. MiMo V2.6 Pro es el siguiente escalón, y MiMo V2.6 Flash Abliterated elimina los rechazos.",
        metaMuseSpark13:
          "El Muse de gama media de Meta. Razona y analiza sobre texto, imágenes y vídeo, usa herramientas, contexto de 1M, normas de contenido más laxas. No está hecho para programar. A este precio Kimi K3 llega a un nivel más alto, y Meta Muse Wonder es el buque insignia de Meta.",
        metaMuseWonder:
          "El Muse estrella de Meta. Razonamiento, código, análisis y trabajo creativo de primer nivel, con entrada de texto, imagen, vídeo y audio. Usa herramientas, contexto de 1M, normas de contenido más laxas que los grandes laboratorios. Premium, al precio de Claude Opus 5.5. Kimi K3.1 Pro y Gemini 4 Argon están en el mismo nivel por la mitad.",
        mistralLarge4:
          "El buque insignia de Mistral AI, un laboratorio europeo. Bueno en código y análisis, lee imágenes, usa herramientas, contexto de 1M, a precio moderado. Filtros convencionales. No está en la gama más alta: DeepSeek V4 Pro cuesta un poco más y razona más a fondo.",
        gemini4Hydrogen:
          "El Gemini 4 rápido de Google. Pensado para bucles de agente, código y análisis rápido, y alcanza el nivel más alto en benchmarks mientras va unas 2,5 veces más rápido que Gemini 3.8 Flash. Acepta texto, imágenes, vídeo y audio, usa herramientas, contexto de 1M. Filtros convencionales. Deja las cadenas de razonamiento largas y profundas a Gemini 4 Carbon o Argon. Una cuarta parte más barato que Argon, casi el doble que Gemini 3.8 Flash.",
        agyOrchestrator:
          "Modo de coordinación de Antigravity con Gemini 4 Carbon. Se ejecuta en tu CLI local de Antigravity.",
        gemini4NeonNative:
          "Gemini 4 Neon se ejecuta en tu CLI local de Antigravity. Lee y edita archivos en la carpeta de trabajo de la conversación y admite hasta 512.000 tokens de contexto.",
        gemini4Neon:
          "El Gemini 4 de Google para programación compleja, análisis y tareas de varios pasos con herramientas. Puede razonar sobre texto, imágenes, vídeo y audio con un contexto de un millón de tokens. Aplica los filtros de contenido habituales de Google.",
        gemini4Carbon:
          "El Gemini más fuerte de Google y uno de los mejores modelos que existen ahora mismo. Hecho para el código más difícil, tareas largas de agente y razonamiento complejo, con entrada de texto, imagen, vídeo y audio. Usa herramientas, contexto de 1M. Filtros convencionales. Gasta más tokens que Argon por tarea, así que en la práctica sale más caro. Su precio de lanzamiento iguala a Argon, Claude Sonnet 5.5 y GPT-6.1 Sol hasta el 30 de noviembre; después se duplica hasta el nivel de Claude Opus 5.5.",
        minimaxM31Flash:
          "El modelo rápido de MiniMax, con un gran salto respecto a M3 en agentes, código y seguridad. Lee imágenes y video, usa herramientas y tiene contexto de 1M. Normas de contenido más laxas que las de los grandes laboratorios. Siempre razona antes de responder y escribe respuestas largas, así que tarda más que otros modelos Flash. Cuesta la mitad de M3 o menos, al nivel de DeepSeek V4.1 Flash y Qwen 3.8 Flash.",
        metaMuseEmber:
          "El Muse más pequeño de Meta, diseñado para tareas repetitivas de los agentes: usar herramientas, enrutar solicitudes, extraer datos y responder rápido. Acepta texto, imágenes, video y audio. Tiene contexto de 1M y normas de contenido más laxas que las de los grandes laboratorios. Para su tamaño, usa bien herramientas y maneja tareas informáticas, aunque se queda corto en código complejo y razonamiento profundo. Cuesta lo mismo que GPT-6 Luna y Claude Haiku 5.5. El precio se triplica si el prompt supera los 200K tokens.",
        veniceDeepseekV41FlashUncensored:
          "DeepSeek V4.1 Flash con los rechazos eliminados, disponible en Venice. Bueno para código, análisis, ficción y juegos de rol. Lee imágenes, usa herramientas y tiene contexto de 1M. Conserva el entrenamiento y la perspectiva de DeepSeek, que influyen en sus respuestas políticas y pueden atenuar las escenas más oscuras. Para otra perspectiva, elige UncensoredLM. Cuesta unas cuatro veces lo que DeepSeek V4.1 Flash. GLM 5.3 Flash Uncensored es la alternativa sin censura más económica.",
        drummerArtemis31b:
          "El ajuste de Gemma 4 31B de TheDrummer para rol y ficción. Mantiene al personaje, escribe escenas grimdark y explícitas para adultos sin negarse, y conserva una prosa viva en lugar de edulcorada. Lee imágenes, usa herramientas, contexto de 262K. Flojo en código y análisis difícil: un narrador, no un razonador. Es un ajuste de la comunidad alojado en un único host de NanoGPT, así que puede caerse un rato. Cuesta cerca de una quinta parte que Venice Role Play Uncensored. Cuando la historia exija lógica de verdad, DeepSeek V4.1 Flash Uncensored es la opción más lista.",
        hermes4405b:
          "Hermes 4 de Nous Research, construido sobre Llama 3.1 405B de Meta. Pesos abiertos con un alineamiento ligero: sigue tu prompt de sistema, mantiene el personaje y se niega mucho menos que los grandes laboratorios. No está abliterado, así que todavía puede rechazar algunas peticiones. Su razonamiento híbrido va paso a paso cuando la tarea lo pide. Contexto de 131K, solo texto, sin llamadas a herramientas en esta ruta. Hecho para ficción larga, rol y conversación franca; en programación queda por detrás de los modelos punteros. Para cero rechazos, elige GLM 5.3 Uncensored o DeepSeek V4.1 Flash Uncensored.",
        grokImagineImage2:
          "El modelo de imagen Grok Imagine de segunda generación de xAI. Acepta texto o una imagen de referencia, así que edita además de crear imágenes nuevas. Precio medio. Nivel abierto: normas de contenido más laxas que las convencionales, sin contenido explícito. La mejora frente a Grok Imagine T2I cuando necesitas editar o que se ciña más al prompt.",
        recraftV41:
          "Recraft V4.1. Hecho para diseño: logos, carteles, envases, anuncios y todo lo que lleve texto. Tipografía limpia, composición sólida y admite una imagen de referencia. Genera a unos 1K con un precio por imagen de gama media. Filtros convencionales. Pro da 2K con calidad de imprenta; Flash, bocetos baratos.",
        recraftV41Pro:
          "El Recraft V4.1 premium. El mismo criterio de diseño y la misma tipografía nítida, a unos 2K y con más detalle. Para imprenta, fotos de producto y piezas de marca que salen tal cual. Cuesta unas seis veces lo que V4.1, así que haz los bocetos antes con V4.1 o Flash. Filtros convencionales.",
        recraftV41Flash:
          "La versión rápida de Recraft. Unos 1,5 segundos por imagen por la quinta parte del precio de V4.1, solo con prompts de texto. Ideal para moodboards, miniaturas y probar muchas ideas a la vez. Menos detalle que Recraft V4.1. Filtros convencionales.",
        qwenImage3:
          "La variante rápida y económica de Qwen Image 3 de Alibaba. Genera imágenes a partir de texto y edita a partir de una imagen de referencia. Útil para retoques rápidos, gráficos con mucho texto y varias pruebas. Qwen Image 3 Pro añade detalle por un poco más. Para editar sin censura, usa Qwen Edit Uncensored.",
        qwenImage35:
          "Qwen Image 3.5 de Alibaba crea y edita imágenes con un solo modelo. Destaca en textos legibles en muchos idiomas, carteles y cambios precisos en una foto.",
        qwenImage3Pro:
          "La variante de Qwen Image 3 de Alibaba que prioriza la calidad. Acepta texto o una imagen de referencia. Ofrece más detalle y un acabado más cuidado que el modelo base por un poco más. Destaca en retoques y texto dentro de imágenes. Nivel abierto con límites para contenido explícito. Para ese contenido, usa Qwen Edit Uncensored.",
        hailuo3:
          "Hailuo 3 de MiniMax. Audio nativo, salida en 2K, clips de hasta 15 segundos, control del fotograma inicial y final. Sobre el papel, un salto claro respecto a Hailuo 2.3, por más o menos el doble. Gama de precio alta; para 1080p sin sonido más barato, usa Hailuo 2.3 T2V.",
        seedance25:
          "Seedance 2.5 de ByteDance. Lo que lo distingue es la duración: clips de hasta 30 segundos con audio nativo y control de fotogramas, en 480p o 720p. El Seedance más caro por clip. Elígelo para planos largos continuos; para clips cortos más nítidos, Seedance 2.0 llega a 4K.",
        flux3Video:
          "Flux 3 Video: el modelo de vídeo estrella de Black Forest Labs, con una calidad excepcional y muy fiel al prompt.",
        grokImagineVideo15:
          "Grok Imagine Video 1.5 de xAI. Clips de hasta 15 segundos a 480p, 720p o 1080p con primer fotograma opcional. Más resolución que Grok T2V, por aproximadamente el doble del precio. Nivel abierto: normas de contenido más laxas que Veo o Sora, con límites al contenido explícito.",
        lyria3ProPreview:
          "La gama premium de Lyria 3 de Google, todavía en preview. Pensada para canciones completas con gran calidad de producción. Convencional: aplica los filtros de Google. Cuesta cerca de vez y media lo que Lyria 3. Al ser una preview, su comportamiento y disponibilidad aún pueden cambiar.",
        lyria3ClipPreview:
          "Lyria 3 Clip de Google, en vista previa. Genera clips musicales rápidos y económicos para cabeceras, transiciones y publicaciones en redes sociales. Se aplican los filtros convencionales. Para pistas más largas, usa Lyria 3 o Lyria 3 Pro Preview.",
        geminiNanoBanana21:
          "Nano Banana 2.1 de Google. Crea y edita imágenes dentro del chat, con texto e imagen en la misma respuesta. Cada imagen cuesta la mitad que con el Nano Banana original, al que sustituye. Destaca en ediciones precisas y en texto legible dentro de la imagen. Filtros convencionales, sin llamadas a herramientas. En escenas complejas Nano Banana Pro sigue por delante, por unas cuatro veces el precio.",
        seedream55:
          "Seedream 5.5 de ByteDance. Crea imágenes desde texto o edita a partir de hasta diez imágenes de referencia. Destaca en retratos, personajes coherentes y escenas con varias imágenes. Cuesta la mitad que Seedream 4.5, al que sustituye. Nivel abierto: normas de contenido más laxas que las convencionales, sin contenido explícito.",
        flux3Image:
          "FLUX.3 de Black Forest Labs. Más detalle, texto más limpio y más fidelidad al prompt que FLUX.2, desde texto o imágenes de referencia. Más barato que FLUX.2 Max, al que sustituye. Nivel abierto, sin contenido explícito. Para el día a día FLUX.2 Pro sigue siendo más barato; para volumen está FLUX.3 Klein.",
        flux3Klein:
          "El FLUX.3 pequeño y rápido. Uno de los modelos de imagen más baratos del catálogo y aun así acepta imágenes de referencia para editar. Pensado para bocetos, miniaturas y tandas grandes. Menos detalle que el FLUX.3 completo. Nivel abierto, sin contenido explícito.",
        flux31Image:
          "FLUX.3.1 de Black Forest Labs. Genera a partir de texto o edita con hasta diez imágenes de referencia, con más detalle y texto más limpio. Cuesta alrededor de un tercio que FLUX.3, al que sustituye. Nivel abierto, sin contenido explícito. Para bocetos en cantidad, FLUX.3 Klein sigue siendo más barato.",
        gptImage26Flare:
          "GPT Image 2.6 de OpenAI en su versión rápida. Texto o imagen de referencia de entrada, resultados limpios en poco tiempo, bueno con texto y maquetación. Cuesta unos dos tercios de lo que cuesta Sunburst. Convencional: se aplican los filtros estrictos de OpenAI. Para composiciones densas y ediciones con mucho detalle, usa su hermano Sunburst.",
        gptImage26Sunburst:
          "GPT Image 2.6 de OpenAI, ajustado para el detalle. Composiciones densas, carteles cargados de texto y ediciones que conservan los detalles ronda tras ronda. Convencional: se aplican los filtros estrictos de OpenAI. Flare es más rápido y más barato cuando el detalle fino importa menos.",
        geminiOmni12Flash:
          "Gemini Omni 1.2 Flash, el modelo de vídeo de Google. Clips de 3 a 15 segundos con audio nativo, de 360p a 4K, con control del primer y el último fotograma. Más barato que Veo 3.1 Fast a la misma resolución. Se aplican los filtros de Google.",
        grokImagineVideo15Lite:
          "La versión rápida y barata de Grok Imagine Video 1.5 de xAI. Clips de 1 a 15 segundos a 480p, 720p o 1080p, con primer fotograma opcional. A 720p cuesta menos de la mitad que el vídeo Grok Imagine original, al que sustituye. Cambia algo de calidad por velocidad; Grok Imagine Video 1.5 completo se ve mejor. Nivel abierto, sin contenido explícito.",
        wan30:
          "Wan 3.0 de Alibaba. Clips de 2 a 30 segundos con audio nativo, de 480p a 1080p, con control del primer y el último fotograma. Sustituye a Wan 2.7. A 480p cuesta la mitad que a 720p. Tomas largas con poco presupuesto. Nivel abierto, sin contenido explícito.",
        seedance2Mini:
          "El Seedance 2.0 económico. Vídeo desde texto o imagen, de 4 a 15 segundos, audio nativo, control del primer y el último fotograma, a 480p o 720p. Cada segundo sale más barato que con Seedance 2.0 Fast. Bueno para bocetos y clips para redes; si necesitas 4K, Seedance 2.0 llega. Nivel abierto, sin contenido explícito.",
        seedance26:
          "Seedance 2.6 de ByteDance crea clips de 4 a 30 segundos con sonido, a partir de un texto o de un primer y un último fotograma. Llega hasta 4K, para las tomas que deben quedar terminadas.",
        seedance26Flash:
          "La versión rápida de Seedance 2.6: de 4 a 30 segundos con sonido, a partir de un texto o de un primer y un último fotograma, en 720p o 1080p. Para borradores y series de clips.",
        museVideo2:
          "Muse Video 2 de Meta convierte un texto en un clip de 720p de 4 a 30 segundos con sonido acorde. Para anuncios, storyboards y redes sociales.",
        seedance25Flash:
          "Seedance 2.5 Flash de ByteDance, la versión rápida de Seedance 2.5. Vídeo desde texto o imagen, de 4 a 30 segundos, audio nativo, a 480p o 720p. Cuesta algo menos que el Seedance 2.5 completo en ambas resoluciones. Tomas largas por menos. Funciona en Venice.ai, de forma anonimizada. Nivel abierto, sin contenido explícito.",
        seedance25Uncensored:
          "Seedance 2.5 de ByteDance sin censura, servido por AI/ML API. Vídeo desde texto o desde una imagen inicial, de 4 a 30 segundos, a 480p o 720p, sin sonido. Muestra desnudos y escenas sensuales que el Seedance 2.5 normal rechaza. El sexo explícito sale suavizado, y el control de salida de la propia ByteDance aún frena algunos clips; un clip frenado no se cobra. Nivel sin censura, solo para mayores de 18.",
        seedance25FlashUncensored:
          "El rápido Seedance 2.5 Flash sin censura, servido por AI/ML API. Vídeo desde texto, de 4 a 30 segundos a 480p, sin sonido. Los mismos desnudos y escenas sensuales que Seedance 2.5 Uncensored, con algo menos de calidad en movimiento y anatomía, por cerca de una cuarta parte menos. El sexo explícito sale suavizado. Nivel sin censura, solo para mayores de 18.",
        wan30Uncensored:
          "El Wan 3.0 de Alibaba tal como lo sirve Venice.ai, sin censura. Vídeo desde texto o desde una imagen inicial, de 2 a 30 segundos, de 480p a 1080p, con sonido. Tu imagen inicial queda como primer fotograma, así el personaje se ve igual en cada clip, también en escenas explícitas. Nivel sin censura, solo para mayores de 18.",
        wan22EnhancedUncensored:
          "La versión abierta de Wan 2.2 de Venice.ai para animar imágenes sin restricciones. Necesita una imagen inicial, la mantiene como primer fotograma y la anima en un clip de 5 u 8 segundos a 480p o 720p, sin sonido. Se permiten escenas explícitas. Cuesta menos por segundo que Wan 3.0 Uncensored. Nivel sin censura, solo para mayores de 18.",
        seedream55Uncensored:
          "Solo para mayores de 18 años. Seedream 5.5 de ByteDance crea a partir de texto o una imagen de referencia una imagen de dos megapíxeles con marca de agua visible de IA. Admite escenas explícitas para adultos, pero AI/ML API filtra solicitudes: alrededor del 9 % se rechazan (~5 % por política de uso y ~4 % por derechos de autor, medido en 1.632 solicitudes). Los intentos rechazados no cuestan nada. Nivel abierto, filtrado por AI/ML API.",
        hailuo3Max:
          "Hailuo 3 Max de MiniMax, una versión de Hailuo 3 entrenada para ir más rápido. Clips de 5 a 15 segundos a 768p o 480p con control del primer y el último fotograma, sin sonido. Bastante más barato que Hailuo 3. Ideal para iterar rápido; Hailuo 3 añade 2K y audio nativo. Nivel abierto, sin contenido explícito.",
        runwayGen45:
          "Gen-4.5 de Runway. Movimiento de cine y gran fidelidad al prompt, con texto o un primer fotograma de entrada, clips de 2 a 10 segundos a 720p, sin sonido. Precio por segundo en la parte alta de la gama media. Muy buena opción para planos de estilo cinematográfico; si quieres sonido en el clip, usa Veo 3.1 Fast o Wan 3.0. Nivel abierto, sin contenido explícito.",
      },
    },
  },
  speechToText: {
    models: {
      descriptions: {
        openaiWhisper:
          "El reconocimiento de voz Whisper de OpenAI, entrenado en 99 idiomas. Transcribe entrevistas, notas de voz y reuniones, y se defiende bien con acentos y ruido de fondo. Barato por uso. No distingue hablantes, y en silencios largos puede inventarse texto. Si buscas una opción más nueva de OpenAI, prueba GPT-4o Mini Transcribe.",
        deepgramNova3:
          "Deepgram a través de Eden AI reconoce las variantes regionales del portugués.",
        deepgramNova2:
          "Deepgram Nova-2: voz a texto rápida y precisa que aguanta bien el ruido",
        whisperLargeV3:
          "Whisper Large V3 es un modelo de reconocimiento de voz de OpenAI con pesos abiertos. Admite 99 idiomas.",
        voxtralSmall: "Voxtral Small de Mistral transcribe grabaciones de voz.",
        voxtralMini:
          "Voxtral Mini Transcribe: transcripción de Mistral con separación de hablantes y marcas de tiempo por segmento, hasta 10 minutos.",
        voxtralMini31:
          "Voxtral Mini 3.1 de Mistral convierte grabaciones en texto. La primera opción para audio que no está en inglés.",
        qwen3Asr:
          "Transcribe audio en 30 idiomas y 22 dialectos chinos con Qwen3 ASR.",
        parakeetV3:
          "Transcribe 25 idiomas europeos con detección automática del idioma y puntuación.",
        cohereTranscribe2Nano:
          "El modelo compacto de Cohere transcribe grabaciones en 14 idiomas.",
        cohereTranscribe2:
          "El modelo de mayor tamaño de Cohere transcribe grabaciones en 14 idiomas.",
        geminiTranscribe1:
          "Transcribe grabaciones en hasta 93 idiomas con Google Gemini.",
        nemotron35Transcribe:
          "Transcribe hasta una hora de audio en 40 idiomas con NVIDIA Nemotron.",
        nemotronAsr:
          "Nemotron ASR: el reconocimiento de voz abierto y multilingüe de NVIDIA, 40 variantes de idioma, baja latencia.",
        gpt4oMiniTranscribe:
          "GPT-4o Mini Transcribe: menos errores por palabra que Whisper y mejor detección del idioma.",
      },
    },
  },
  textToSpeech: {
    models: {
      descriptions: {
        openaiAlloy:
          "La voz Alloy de OpenAI. Equilibrada y neutra, ni claramente masculina ni femenina, con un ritmo pausado. Encaja en narraciones, vídeos explicativos y contenido profesional donde la voz no debe robar protagonismo. Cuesta una fracción de lo que cuestan las voces de ElevenLabs. Menos cálida que Nova, menos grave que Onyx.",
        openaiNova:
          "La voz Nova de OpenAI. Luminosa, cálida y cercana, con timbre femenino. Encaja en asistentes, apps conversacionales y lecturas con energía. Muy barata. Menos indicada para textos serios o formales; ahí Onyx funciona mejor.",
        openaiOnyx:
          "La voz Onyx de OpenAI. Masculina, grave y serena, con autoridad. Encaja en documentales, narración formal y anuncios. Muy barata. Puede sonar demasiado solemne para una charla informal; Nova es la opción más ligera y cercana.",
        openaiEcho: "OpenAI Echo - Voz clara y articulada con ritmo natural",
        openaiShimmer:
          "OpenAI Shimmer - Voz expresiva y dinámica para contenido atractivo",
        openaiFable: "OpenAI Fable - Voz expresiva, narrativa",
        elevenlabsRachel:
          "ElevenLabs Rachel - Voz femenina natural con rango emocional",
        elevenlabsJosh:
          "ElevenLabs Josh - Voz masculina natural con tono de conversación",
        elevenlabsBella:
          "ElevenLabs Bella: voz femenina cálida, de dicción suave",
        elevenlabsAdam:
          "ElevenLabs Adam - Voz masculina profesional para la creación de contenido",
        elevenlabsRachelTurbo:
          "ElevenLabs Rachel Turbo - La misma voz en v4 Turbo. La mitad del precio, respuestas casi instantáneas.",
        elevenlabsJoshTurbo:
          "ElevenLabs Josh Turbo - La misma voz en v4 Turbo. La mitad del precio, respuestas casi instantáneas.",
        elevenlabsBellaTurbo:
          "ElevenLabs Bella Turbo - La misma voz en v4 Turbo. La mitad del precio, respuestas casi instantáneas.",
        elevenlabsAdamTurbo:
          "ElevenLabs Adam Turbo - La misma voz en v4 Turbo. La mitad del precio, respuestas casi instantáneas.",
        kokoroBella:
          "Kokoro Bella: modelo de pesos abiertos de 82M, voz femenina estadounidense cálida. Sin censura.",
        qwen3Ryan:
          "Ryan lee en voz alta en 10 idiomas, incluido el alemán, con el modelo de voz abierto Qwen3.",
        orpheusTara:
          "Tara lee en inglés con una entonación expresiva y efectos de voz.",
        kokoroSarah:
          "Kokoro Sarah: modelo de pesos abiertos de 82M, voz femenina estadounidense clara. Sin censura.",
        kokoroNicole:
          "Kokoro Nicole: modelo de pesos abiertos de 82M, voz femenina suave y contenida. Sin censura.",
        kokoroAdam:
          "Kokoro Adam: modelo de pesos abiertos de 82M, voz masculina estadounidense firme. Sin censura.",
        kokoroMichael:
          "Kokoro Michael: modelo de pesos abiertos de 82M, voz masculina estadounidense con aplomo. Sin censura.",
        kokoroEmma:
          "Kokoro Emma: modelo de pesos abiertos de 82M, voz femenina británica. Sin censura.",
        kokoroGeorge:
          "Kokoro George: modelo de pesos abiertos de 82M, voz masculina británica. Sin censura.",
        voxtralPaul:
          "Voxtral Mini lee textos en inglés con la voz neutra de Paul.",
        inworldAshley:
          "Inworld Ashley: voz femenina rápida y económica, con una locución animada.",
        pollyInes: "Voz natural de Amazon Polly en portugués de Portugal.",
        pollyCamila: "Voz natural de Amazon Polly en portugués de Brasil.",
        inworldMaite:
          "Una voz en portugués de Brasil para narraciones y textos cotidianos.",
        inworldCraig:
          "Inworld Craig: voz masculina británica, rápida y económica.",
        xaiEve:
          "xAI Eve: voz femenina expresiva con control de emociones dentro del propio texto.",
        geminiZephyr:
          "Gemini Zephyr: voz femenina luminosa, más de 100 idiomas, admite indicaciones de locución.",
        geminiPuck:
          "Gemini Puck: voz masculina con energía, más de 100 idiomas, admite indicaciones de locución.",
        elevenlabsV4Voice:
          "Voz de ElevenLabs v4. Calidad de estudio con respiración natural y emoción en más de 70 idiomas.",
        elevenlabsV4TurboVoice:
          "Voz de ElevenLabs v4 Turbo. Suena tan natural como v4, responde más rápido y cuesta la mitad.",
        elevenlabsV3Voice:
          "Voz de ElevenLabs v3 para contar historias. Etiquetas de audio como [whispers], [sighs] o [laughs] marcan la emoción en más de 70 idiomas.",
        minimaxSpeechVoice:
          "Voz de personaje de MiniMax Speech 2.8 HD. Interpretación expresiva para narración, audiolibros y rol.",
        maiVoice:
          "Voz nativa de Microsoft MAI-Voice 2.1. Calidad de estudio, estable en textos largos, lee en su propio idioma.",
        geminiVoice:
          "Voz de Gemini. Lee en más de 100 idiomas y sigue indicaciones de interpretación.",
        openaiMiniVoice:
          "Voz de OpenAI GPT-4o mini TTS. Tono natural, multilingüe y barata por carácter.",
        kokoroVoice:
          "Voz de Kokoro. Modelo abierto de 82M con el precio por carácter más bajo. Sin censura.",
        xaiVoice:
          "Voz de xAI. Habla expresiva en más de 20 idiomas, con las emociones marcadas en el propio texto.",
        orpheusVoice:
          "Voz de Orpheus. Modelo abierto de 3B con ritmo natural en inglés y efectos como risas y suspiros.",
        qwen3Voice:
          "Voz de Qwen3 TTS. Modelo abierto que lee 10 idiomas, incluido el español.",
        deepgramAuraVoice:
          "Voz Deepgram Aura-2. Habla clara y respuesta rápida, pensada para el tiempo real. Lee en su propio idioma.",
        inworldMaxVoice:
          "Voz Inworld TTS 1.5 Max. El mejor modelo de Inworld: entonación natural y expresiva en el idioma propio de la voz.",
        voxtralVoice:
          "Voz Mistral Voxtral con un estado de ánimo fijo, indicado en el nombre. La neutra para textos largos, las demás para escenas y diálogos.",
      },
    },
  },
};
