import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  related: "Guías y comparativas relacionadas",
  topics: {
    home: {
      title: "Chat de IA sin censura: elige el modelo | {{appName}}",
      description:
        "Abre un chat de IA sin censura en tu navegador con créditos gratis para invitados. Elige el modelo y guarda el historial de incógnito en este dispositivo.",
      heading: "¿Cómo abro un chat sin censura?",
      answer:
        "Abre un chat de incógnito y elige un modelo sin censura. Confirma una sola vez que tienes al menos 18 años. Puedes usar los créditos de invitado sin crear una cuenta.",
      link: "Abrir el chat de IA sin censura",
    },
    guest: {
      title: "Chat de IA sin censura y sin cuenta",
      description:
        "Prueba la IA sin censura sin dar tu correo ni tu tarjeta. Descubre cómo se renuevan los créditos, dónde se guarda el chat y cuándo necesitas una cuenta.",
      heading: "¿Qué hago si me quedo sin créditos de invitado?",
      answer:
        "Los créditos de invitado se renuevan cada mes. Puedes esperar al siguiente cupo o abrir una cuenta gratuita para tener créditos adicionales. El historial de incógnito se queda en este navegador.",
      link: "Chatear sin registrarme",
    },
    api: {
      title: "API de LLM sin censura con los SDK de OpenAI y Anthropic",
      description:
        "Llama a modelos sin censura con los SDK de OpenAI o Anthropic. Consulta los ID, el precio por token, una petición de ejemplo y cómo activar tu clave.",
      heading: "¿Cómo envío la primera petición a la API?",
      answer:
        "Con una compra se activa el acceso a la API. Crea una clave, indica en el SDK la dirección de abajo y usa un ID de la tabla. Antes de llamar a un modelo sin censura, confirma una vez que tienes 18 años o más.",
      link: "Usar la API de LLM sin censura",
    },
    platforms: {
      title: "Comparativa de IA sin censura: chat, API y precios",
      description:
        "Compara plataformas de IA sin censura para chatear como invitado, hacer rol o usar la API. Consulta precios, modelos, requisitos y qué guarda cada una.",
      heading: "¿Con qué plataforma empiezo?",
      answer:
        "Si quieres probarla en el navegador, busca un servicio con acceso de invitado. Si vas a crear una app, comprueba los ID, la facturación y el acceso a la API. Para ejecutar la IA en tu equipo, busca modelos con pesos descargables.",
      link: "Comparar plataformas de IA sin censura",
    },
    gpt5: {
      title: "OpenAI GPT-5: ficha técnica y modelo sucesor",
      description:
        "Consulta la ficha del GPT-5 original de OpenAI y elige su sucesor en {{appName}}. Compara el contexto, los datos de entrada y los precios de los modelos.",
      heading: "¿Todavía puedo elegir el GPT-5 original?",
      answer:
        "No. GPT-5 está retirado en {{appName}}: los chats y las llamadas a la API que lo piden usan el sucesor que ves arriba. La ficha original queda aquí como referencia. Para hablar sin censura, elige un modelo sin censura en el selector.",
      link: "Ver la ficha de GPT-5 y su sucesor",
    },
    lustify: {
      title: "Lustify v8: imágenes sin censura y precio por imagen",
      description:
        "Genera imágenes sin censura a partir de texto con Lustify v8. Mira el precio por imagen, qué entradas acepta y cómo crear un retrato en el navegador.",
      heading: "¿Qué entrada usa Lustify v8?",
      answer:
        "Describe en el texto el sujeto, la luz y el encuadre. Lustify v8 genera una imagen por solicitud. Si partes de una foto existente, elige un modelo de edición de imágenes.",
      link: "Ver el modelo Lustify v8 y su precio",
    },
    venice: {
      title: "Venice Uncensored 1.2: chat, ID de API y precio",
      description:
        "Prueba Venice Uncensored 1.2 en el chat. Consulta su precio, contexto e ID para la API y cuándo te conviene la variante Role Play.",
      heading: "¿Qué variante de Venice me conviene?",
      answer:
        "Elige Venice Uncensored 1.2 para conversar y escribir borradores. Para diálogos largos en el papel de un personaje, usa la variante Role Play. Si vas a llamar al modelo por API, copia el ID de la ficha.",
      link: "Ver la ficha de Venice Uncensored 1.2",
    },
    deepseek: {
      title: "DeepSeek R1 frente a V4 Pro: precio y contexto",
      description:
        "Compara DeepSeek R1 y V4 Pro por coste, contexto y razonamiento. Descubre qué sustituye a R1 en {{appName}} y dónde hay DeepSeek sin censura.",
      heading: "¿Todavía puedo usar DeepSeek R1?",
      answer:
        "R1 ya está retirado en {{appName}}: los chats y las llamadas a la API que lo piden pasan a DeepSeek V4.1 Flash. Para razonamientos largos, elige V4 Pro, con 1 millón de tokens de contexto frente a los 164.000 de R1. Si buscas respuestas sin censura, usa DeepSeek V4.1 Flash Uncensored.",
      link: "Comparar DeepSeek R1 con V4 Pro",
    },
  },
};
