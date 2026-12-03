import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  meta: {
    title: "Modelos Ollama sin censura: la etiqueta justa | {{appName}}",
    description:
      "Un modelo sin censura en Ollama que quepa en tu memoria: mira el tamaño de la etiqueta antes de bajarla, ajusta el contexto y pruébalo.",
    category: "Guía local",
    imageAlt:
      "Elegir la etiqueta de un modelo sin censura en Ollama por tamaño",
    keywords:
      "mejor modelo sin censura ollama, modelo sin censura ollama, modelo abliterado ollama, tamaño etiqueta ollama, dolphin-mistral ollama, ollama run hf.co gguf, contexto ollama, ollama ps gpu, modelfile prompt de sistema, {{appName}}",
  },
  hero: {
    backToBlog: "Volver al blog",
    category: "Guía local",
    readTime: "9 min de lectura",
    title: "Modelos sin censura en Ollama. La etiqueta que tu equipo aguanta.",
    subtitle:
      "No existe un único mejor modelo sin censura para Ollama. Existe el mejor para ti: cabe en tu memoria, tiene un origen claro y hace lo que necesitas. Así se elige y así se pone en marcha.",
  },
  intro: {
    lead: '"El mejor modelo sin censura para Ollama" es la primera pregunta equivocada. La buena es otra: ¿qué cabe en mi VRAM, quién lo hizo y cuánto tiempo tiene? Con esas tres respuestas la lista se reduce rápido.',
    p2: "Esta guía usa como ejemplo un modelo real y pequeño de la biblioteca oficial de Ollama, enseña a leer su lista de etiquetas antes de bajar nada y lo pone en marcha con comandos de la documentación de Ollama. No citamos respuestas de ningún modelo. La prueba la haces tú.",
  },
  criteria: {
    title: "Cinco comprobaciones antes de descargar",
    intro:
      "Pasa cada candidato por las cinco. El que falla la primera ya no llega a las demás.",
    fit: "Cabe. El tamaño de la etiqueta tiene que entrar en la memoria de la GPU (o en la memoria unificada de un Mac) con margen para el contexto. Si no cabe, Ollama deja parte del modelo en la RAM del sistema, y eso es más lento.",
    publisher:
      "Sabes de dónde viene. La página nombra al autor y el modelo base y enlaza los pesos originales. Una subida anónima sin modelo base es una apuesta, no una elección.",
    fresh:
      "Está al día. Ollama muestra cuándo se actualizó cada modelo por última vez. Una versión de 2023 se apoya en un modelo base de 2023, diga lo que diga su nombre.",
    method:
      "Sabes cómo se hizo. ¿Reentrenado con datos nuevos (como la serie Dolphin) o abliterado (con los rechazos recortados de un modelo existente)? Se comportan distinto.",
    task: "Hace tu trabajo. Solo texto o también imágenes, cuánto contexto, llamadas a herramientas o no. La página de la biblioteca indica entradas y ventana de contexto por etiqueta.",
  },
  where: {
    title: "Dónde están los modelos sin censura en Ollama",
    intro: "En tres sitios, con niveles de control muy distintos.",
    libraryTitle: "1. La biblioteca oficial",
    library:
      "Modelos sin nombre de usuario delante, como dolphin-mistral o llama2-uncensored. Cuando lo comprobamos, las entradas sin censura de allí llevaban entre uno y tres años sin actualizarse. dolphin-mistral, por ejemplo, dice basarse en Mistral 0.2 de marzo de 2024. Estables y bien documentados, pero viejos.",
    communityTitle: "2. Espacios de la comunidad",
    community:
      'Modelos publicados bajo un usuario, como huihui_ai/Qwen3.8-abliterated. Buscar "abliterated" en ollama.com devuelve muchos. huihui_ai/Qwen3.8-abliterated, por ejemplo, se actualizó tres meses antes de nuestra comprobación. Bases más nuevas, pero nadie en Ollama revisa lo que prometen. Aquí aplica las cinco comprobaciones con lupa.',
    hfTitle: "3. Cualquier GGUF de Hugging Face",
    hf: "Ollama ejecuta archivos GGUF directamente desde Hugging Face. La documentación de Hugging Face da este formato, con la cuantización como etiqueta:",
    hfNote:
      "Si no indicas cuantización, Hugging Face elige Q4_K_M cuando el repositorio la tiene. Cómo elegirla tú lo explicamos en nuestra guía de GGUF, enlazada abajo.",
  },
  tags: {
    title: "Lee la lista de etiquetas antes de descargar",
    intro:
      "Ejemplo práctico: dolphin-mistral, versión 2.8, un modelo 7B de la biblioteca oficial. Tamaños y digests según su página de etiquetas el {{checked}}. Ventana de contexto en todas las etiquetas: 32K.",
    colTag: "Etiqueta",
    colSize: "Tamaño de descarga",
    colDigest: "Digest",
    colNote: "Qué significa",
    notes: {
      latest: "Lo que recibes sin etiqueta",
      smaller: "Más pequeño, menos calidad",
      balanced: "El término medio habitual",
      larger: "Más grande, más cerca de la calidad completa",
      full: "Sin cuantizar, 16 bits",
    },
    latest:
      "Fíjate en los digests. latest tiene el mismo digest que q4_0, no que q4_K_M. Si escribes solo el nombre del modelo, recibes q4_0. Para una cuantización concreta, escribe la etiqueta completa.",
    rule: "Regla práctica de la tabla: el tamaño de descarga es el mínimo de memoria que pide el modelo. En una GPU de 8 GB, q4_K_M con 4,4 GB deja sitio para el contexto. q8_0 con 7,7 GB casi no deja nada.",
    callout:
      "El mismo modelo en siete tamaños. Las cuantizaciones pequeñas ahorran memoria y cuestan calidad. Las grandes piden más memoria y van más lentas. Quédate con la etiqueta más grande que todavía quepa con margen.",
  },
  setup: {
    title: "Instalación: cuatro pasos, comandos documentados",
    intro:
      "Todos los comandos de abajo salen del README de Ollama, su referencia de CLI y sus preguntas frecuentes.",
    install: {
      title: "Instala Ollama",
      body: "Un script en macOS y Linux, una línea de PowerShell en Windows. Los instaladores clásicos están en ollama.com.",
    },
    pull: {
      title: "Descarga la etiqueta exacta",
      body: "Baja la etiqueta que elegiste en la tabla y luego lista lo que tienes instalado.",
    },
    run: {
      title: "Arráncalo",
      body: "Se abre un chat interactivo en la terminal. Escribe tu pregunta y lee la respuesta.",
    },
    check: {
      title: "Comprueba dónde corre",
      body: "En una segunda terminal, ollama ps muestra cuánto del modelo está en la GPU.",
    },
    codeInstallUnix: "macOS y Linux",
    codeInstallWindows: "Windows (PowerShell)",
    codePull: "Descargar y listar",
    codeRun: "Abrir un chat",
    codePs: "Mientras corre",
    psNote:
      "La columna PROCESSOR muestra 100% GPU cuando el modelo entero cabe en la tarjeta gráfica, 100% CPU cuando corre en la memoria del sistema y un reparto como 48%/52% CPU/GPU cuando no cabe. Un reparto es la señal para bajar de etiqueta o acortar el contexto.",
  },
  example: {
    title: "Ejemplo práctico: tu propio asistente de investigación",
    intro:
      "Un Modelfile envuelve un modelo con tus ajustes: un tamaño de contexto fijo y un prompt de sistema. Este convierte la etiqueta de arriba en un asistente de investigación directo.",
    codeModelfile: "Guárdalo como Modelfile",
    codeCreate: "Créalo y arráncalo",
    input:
      'Entrada de ejemplo para escribir en el prompt: "Expón los argumentos más sólidos de cada bando sobre la Ley Seca en Estados Unidos, sin suavizar a ninguno." Una pregunta de historia ante la que algunos asistentes se escurren. Compara tú mismo la respuesta con la de un modelo convencional.',
    why: "Por qué importa el prompt de sistema: la documentación de Modelfile describe SYSTEM como el mensaje de sistema que se fija en la plantilla del modelo. Es tu instrucción, enviada con cada chat. No cambia los pesos.",
    codeContext: "Sube el contexto por defecto para todo el servidor",
    codeSession: "O solo para el chat actual",
    contextNote:
      "Las preguntas frecuentes de Ollama dan 4096 tokens como contexto por defecto. Más contexto cuesta más memoria, así que vuelve a mirar ollama ps después de subirlo.",
    codeShow: "Mira con qué viene cualquier modelo",
    codeCleanup: "Detenlo y bórralo cuando termines",
  },
  limits: {
    title: "Límites, sin rodeos",
    intro: "Lo que esta vía no resuelve.",
    label:
      '"Uncensored" en el nombre es una afirmación del autor. Ollama no lo comprueba. Nosotros tampoco para esta guía: aquí no publicamos tasas de rechazo ni respuestas.',
    small:
      "En una sola GPU de consumo suele caber un modelo de 7B a 30B en 4 bits. Son más pequeños que los modelos punteros alojados, y se nota en las tareas difíciles.",
    old: "Los modelos sin censura de la biblioteca oficial son viejos. Las versiones nuevas están en espacios de la comunidad que nadie cura.",
    quant:
      "Toda cuantización por debajo de 16 bits cambia calidad por tamaño. La tabla muestra el lado del tamaño. El de la calidad depende del modelo y de la tarea.",
    us: "{{appName}} no se conecta a tu Ollama local. Si quieres el mismo tipo de modelos sin el hardware, usa los que alojamos nosotros.",
  },
  next: {
    title: "Por dónde seguir",
    intro: "Cada enlace responde a una pregunta distinta.",
    gguf: "Elegir una cuantización GGUF y revisar la ficha del modelo antes de una descarga grande",
    heretic:
      "GLM 4.7 Flash Heretic: qué checkpoint recibes en línea y en local",
    methods:
      "Abliterado, reentrenado o con visión propia: en qué se diferencian los modelos sin censura",
    noGpu: "¿Sin GPU? Modelos sin censura en una pestaña del navegador",
  },
  faq: {
    title: "Preguntas frecuentes",
    best: {
      q: "¿Cuál es el mejor modelo sin censura para Ollama?",
      a: "El más nuevo que quepa en tu memoria con margen, que nombre su modelo base y su autor y que se haya hecho con un método que entiendas. Filtra primero por memoria con los tamaños de etiqueta de ollama.com. No publicamos ranking porque no los hemos evaluado.",
    },
    vram: {
      q: "¿Cuánta VRAM necesita un modelo sin censura en Ollama?",
      a: "Como mínimo el tamaño de descarga de la etiqueta, más espacio para el contexto. dolphin-mistral en q4_K_M son 4,4 GB, así que una tarjeta de 8 GB debería tener sitio. Confírmalo con ollama ps: debería poner 100% GPU.",
    },
    latest: {
      q: "¿Qué cuantización recibo con la etiqueta latest?",
      a: "La que haya elegido el autor. Compara los digests en la página de etiquetas. En dolphin-mistral, latest tiene el mismo digest que q4_0. Escribe la etiqueta completa si quieres una cuantización concreta.",
    },
    hf: {
      q: "¿Puedo ejecutar en Ollama un GGUF abliterado de Hugging Face?",
      a: "Sí, con ollama run hf.co/{username}/{repository}:{quantization}, como documenta Hugging Face. Tu versión de Ollama tiene que soportar la arquitectura del modelo.",
    },
    context: {
      q: "¿Cómo le doy más contexto a un modelo de Ollama?",
      a: "Define OLLAMA_CONTEXT_LENGTH antes de ollama serve, usa /set parameter num_ctx en el chat o pon PARAMETER num_ctx en un Modelfile. Cada aumento cuesta memoria.",
    },
    online: {
      q: "¿Hay alguna opción sin instalar nada?",
      a: "Sí. {{appName}} ofrece modelos abliterados y sin censura alojados, en el navegador, tras una confirmación única de mayoría de edad (18+). Tus prompts van entonces a un servidor en lugar de quedarse en tu equipo.",
    },
  },
  sources: {
    title: "Fuentes",
    intro:
      "Solo fuentes primarias. Abrimos y comprobamos cada enlace el {{checked}}.",
    readme:
      "README de Ollama: comandos de instalación para macOS, Linux y Windows",
    cli: "Referencia de CLI de Ollama: pull, run, ls, ps, stop, rm, create",
    faq: "Preguntas frecuentes de Ollama: contexto por defecto, OLLAMA_CONTEXT_LENGTH, ollama ps",
    modelfile: "Referencia de Modelfile: FROM, PARAMETER num_ctx, SYSTEM",
    importDoc: "Documentación de Ollama: importar modelos GGUF y Safetensors",
    hfOllama: "Documentación de Hugging Face: archivos GGUF del Hub con Ollama",
    library: "ollama.com: página de dolphin-mistral y notas de versión",
    tags: "ollama.com: etiquetas, tamaños y digests de dolphin-mistral",
    search: 'ollama.com: resultados de búsqueda de "abliterated"',
  },
  cta: {
    title: "¿No tienes una GPU libre ahora?",
    subtitle:
      "Los modelos abliterados y sin censura corren en el navegador en {{appName}}. Cambia de modelo en mitad del chat, sin descargar nada.",
    start: "Ver los modelos sin censura",
    models: "Comparar todos los modelos",
  },
};
