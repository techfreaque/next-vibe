import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  meta: {
    category: "Modelos de IA",
    title: "¿Qué modelo de IA usar para cada tarea? Guía | {{appName}}",
    description:
      "Encuentra el modelo de IA adecuado para tu tarea en {{appName}}: animar una foto, editar imágenes, escribir ficción sin censura, roleplay, programar o crear audio, con precios en créditos en tiempo real.",
    imageAlt: "Guía de modelos de IA por tarea en {{appName}}",
    keywords:
      "qué modelo de IA usar, animar foto con IA, imagen a vídeo IA, escritura sin censura IA, modelo IA programación, {{appName}}",
  },
  breadcrumb: {
    models: "Modelos",
    guide: "Qué modelo para cada tarea",
  },
  hero: {
    title: "Qué modelo para cada tarea",
    subtitle:
      "Empieza por la tarea que quieres hacer, no por una lista interminable de modelos. Cada recomendación sale de nuestro catálogo activo con su coste actual en créditos y un enlace directo para probarlo.",
  },
  tip: {
    title: "Cómo comparar modelos",
    body: "El chat alojado y las instalaciones propias que usan un proveedor remoto aprovechan la memoria del proveedor. Prueba primero una tarea habitual con un modelo económico. Si ejecutas los modelos en tu equipo, elige versiones que dejen memoria para el contexto y usa la misma tarea para comparar la calidad y la velocidad de las respuestas.",
  },
  roles: {
    budget: "Más económico para probar",
    flagship: "Mayor calidad",
    uncensored: "Sin censura",
    open: "Pesos abiertos",
    voice: "Voz",
  },
  actions: {
    tryModel: "Usar este modelo",
    details: "Detalles y precio",
    browseAll: "Ver los {{count}} modelos",
    compareModels: "Comparar modelos lado a lado",
  },
  tasks: {
    animatePhoto: {
      title: "Animar una foto en vídeo",
      summary:
        "Sube una fotografía como fotograma inicial, describe el movimiento de la cámara o del sujeto y genera un clip corto.",
      how: "Abre el Estudio de Vídeo, adjunta tu foto como primer fotograma y elige uno de los modelos imagen a vídeo de abajo, o adjunta la foto en el chat y pídele al asistente que la anime.",
      cta: "Abrir Estudio de Vídeo",
    },
    editImage: {
      title: "Editar o transformar una imagen",
      summary:
        "Cambia iluminación, ropa, fondo o estilo en una foto existente manteniendo reconocible al sujeto.",
      how: "Abre el Estudio de Imagen en modo Edición con un modelo que acepte imagen de entrada, o adjunta la imagen en el chat y describe el cambio.",
      cta: "Abrir Estudio de Edición de Imagen",
    },
    uncensoredWriting: {
      title: "Escribir ficción sin censura y temas sensibles",
      summary:
        "Relatos, sátira, debate político y temas adultos sin los bloqueos de los modelos convencionales.",
      how: "Elige abajo un modelo de chat sin censura o abliterado (los modelos sin censura requieren confirmar mayoría de edad +18 una sola vez).",
      cta: "Ver habilidades de escritura",
    },
    roleplay: {
      title: "Roleplay y personajes personalizados",
      summary:
        "Mantén la coherencia del personaje en conversaciones largas con tono estable, memoria y modelos sin censura opcionales.",
      how: "Empieza directamente con uno de los modelos de roleplay de abajo o elige un personaje listo para usar en la página de Habilidades.",
      cta: "Explorar personajes y habilidades",
    },
    coding: {
      title: "Programar, depurar y revisar código",
      summary:
        "Genera parches, rastrea errores, refactoriza módulos y entiende repositorios nuevos.",
      how: "Usa un modelo rápido para cambios breves y consultas de sintaxis, y pasa a un modelo de mayor calidad para depurar varios archivos.",
      cta: "Ver todos los modelos de chat",
    },
    everydayResearch: {
      title: "Investigación, análisis y consultas diarias",
      summary:
        "Resume documentos, compara opciones, redacta correos y resuelve problemas en varios pasos.",
      how: "Usa un modelo económico para tareas cotidianas y borradores; sube a un modelo de razonamiento cuando la precisión importe más que la velocidad.",
      cta: "Ver todos los modelos de chat",
    },
    musicVoice: {
      title: "Generar música y voz hablada",
      summary:
        "Crea pistas musicales originales, canciones o locuciones naturales a partir de texto.",
      how: "Abre el Estudio de Música o el Estudio de Voz, revisa el coste en créditos por clip y genera directamente desde el navegador.",
      cta: "Abrir Estudio de Música",
    },
  },
};
