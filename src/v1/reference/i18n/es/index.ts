import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  meta: {
    title: "API de {{appName}}: compatible con OpenAI y Anthropic",
    description:
      "Una URL base, {{modelCount}} modelos de chat. API compatible con OpenAI y Anthropic, con streaming y herramientas. Imágenes, voz, vídeo y música. Pago con créditos.",
    category: "API",
    imageAlt: "Documentación de la API de {{appName}}, compatible con OpenAI",
    keywords:
      "api, compatible con openai, compatible con anthropic, chat completions, responses api, messages api, codex cli, claude code, streaming, function calling, api de generación de imágenes, api de texto a voz, api whisper, api de generación de vídeo, api de generación de música, {{appName}}",
  },
  toc: {
    title: "En esta página",
    mobileTitle: "Ir a",
    groups: {
      start: "Primeros pasos",
      chat: "Chat",
      media: "Multimedia",
      reference: "Referencia",
      search: "Búsqueda y RAG",
      integrations: "Integraciones",
    },
  },
  nav: {
    quickstart: "Inicio rápido",
    auth: "Autenticación",
    access: "Acceso y precios",
    models: "Modelos",
    chat: "Chat completions",
    tools: "Uso de herramientas",
    responses: "Responses API",
    messages: "Messages API",
    billing: "Créditos y facturación",
    errors: "Errores y límites",
    codingTools: "Herramientas de programación",
    sdks: "Ejemplos con SDK",
    guides: "Guías",
    images: "Imágenes",
    speech: "Texto a voz",
    transcriptions: "Transcripción",
    videos: "Vídeo",
    music: "Música",
    embeddings: "Embeddings",
    mediaFiles: "Archivos multimedia",
  },
  hero: {
    badge: "Referencia de la API",
    title: "Una URL base.",
    titleHighlight: "Todos los modelos.",
    subtitle:
      "Apunta cualquier SDK de OpenAI o Anthropic a {{appName}}. También Codex CLI y Claude Code. Imágenes, voz, vídeo y música con la misma clave. Sin aprender un cliente nuevo.",
    ctaKey: "Consigue tu clave API",
    ctaPricing: "Ver planes",
    quickstartLink: "Empieza en 3 pasos",
    facts: {
      models: "{{modelCount}} modelos de chat",
      formats: "Formato OpenAI y Anthropic",
      streaming: "Streaming y herramientas",
      rate: "Sin límite fijo de peticiones",
    },
  },
  code: {
    copy: "Copiar",
    wrap: "Ajustar líneas",
    copied: "Copiado",
    request: "Solicitud",
    response: "Respuesta",
    stream: "Stream",
    showResponse: "Respuesta de ejemplo",
    showStream: "Stream de ejemplo",
    showObject: "Objeto del trabajo terminado",
  },
  quickstart: {
    title: "Inicio rápido",
    intro:
      "La API habla el formato de OpenAI y el de Anthropic. El código que ya funciona con cualquiera de los dos funciona aquí con dos cambios: la URL base y la clave.",
    baseUrlLabel: "URL base para OpenAI",
    anthropicBaseUrlLabel: "URL base para Anthropic",
    anthropicBaseUrlNote:
      "Para Claude Code y los SDK de Anthropic. Sin `/v1` al final: ellos mismos añaden `/v1/messages`.",
    baseUrlNote:
      "La ruta acepta cualquier idioma (en-US, de-DE, pl-PL). Solo cambia el idioma de los mensajes de error.",
    envLabel: "O defínela una vez para todos los SDK de OpenAI",
    step1: {
      title: "Crea una clave",
      description:
        "Contrata un plan de pago o recibe créditos de nuestro equipo. Después, abre la sección de claves API de tu cuenta, ponle un nombre a la clave y cópiala. Solo se muestra una vez.",
      cta: "Abrir claves API",
    },
    step2: {
      title: "Cambia la URL base",
      description:
        "Sustituye la URL base en tu cliente. Los clientes de Anthropic usan la segunda.",
    },
    step3: {
      title: "Envía una solicitud",
      description:
        "Pega el comando en una terminal, pon tu clave y ejecútalo. La misma llamada, en Python y en JavaScript.",
    },
  },
  access: {
    title: "Acceso y precios",
    intro:
      "La API usa los mismos créditos que la aplicación de chat. Sin plan de API aparte y sin cuotas por usuario.",
    unlockTitle: "Qué da acceso",
    plan: "Cualquier plan, desde {{subPrice}} al mes. Todos incluyen créditos mensuales.",
    grant:
      "Los créditos que concede nuestro equipo, por ejemplo a los testers.",
    never:
      "Los créditos gratuitos nunca dan acceso: ni la asignación mensual, ni los de registro o newsletter, ni lo que ganas por recomendarnos.",
    withoutTitle: "Sin acceso a la API",
    locked:
      "Una cuenta gratuita por sí sola no permite crear claves de API. Primero debes cumplir los requisitos de acceso a la API. Si la clave es válida pero la cuenta no tiene acceso, `/v1` devuelve HTTP 402 `paid_plan_required`.",
    topup:
      "Para comprar paquetes de créditos, necesitas una suscripción activa. Los paquetes cuestan desde {{packPrice}} y sus créditos nunca caducan.",
    ctaUnlock: "Ver planes",
    ctaKeys: "Abrir claves API",
  },
  auth: {
    title: "Autenticación",
    intro:
      "Envía tu clave como token Bearer en cada solicitud. Las claves empiezan por `sk-unb-`. Los clientes de Anthropic la envían como `x-api-key`, y también funciona.",
    header: "Authorization: Bearer sk-unb-YOUR_KEY",
    headerAnthropic: "x-api-key: sk-unb-YOUR_KEY",
    headerTab: "Formato OpenAI",
    headerAnthropicTab: "Formato Anthropic",
    points: {
      hash: "Guardamos un hash, no la clave. Si la pierdes, crea otra.",
      scope:
        "Una clave solo sirve para la API: `/v1/models`, chat (`/v1/chat/completions`, `/v1/responses`, `/v1/messages`), multimedia (`/v1/images`, `/v1/audio`, `/v1/videos`, `/v1/music`, `/v1/media`) y `/v1/embeddings`. No da acceso a tu cuenta, tus pagos ni tus ajustes.",
      limit:
        "Hasta {{maxKeys}} claves activas por cuenta. Puedes revocar cualquiera cuando quieras: deja de funcionar al instante.",
      missing:
        "Si falta la clave o se revocó, la respuesta es 401. Si la clave es válida pero la cuenta no tiene acceso a la API, es 402.",
    },
  },
  models: {
    title: "Modelos",
    intro:
      "`GET /v1/models` muestra los modelos que tu clave puede usar ahora mismo, con el tamaño del contexto, la compatibilidad con herramientas y los precios en créditos por millón de tokens. Usa el id en el campo `model` de tus solicitudes.",
    note: "La lista depende de tu cuenta. Los ids desconocidos o no disponibles devuelven 404 `model_not_found`. Solo hay una excepción: en `/v1/messages`, los ids de Claude que Claude Code envía por defecto pasan a nuestro Claude más reciente de la misma familia.",
    browse: "Ver todos los modelos con precios y niveles de contenido",
    rates: {
      tiers:
        "Si aparece pricing.tiers, usa los precios en créditos del tramo correspondiente. El umbral min_prompt_tokens está incluido. utc_start y utc_end son horas UTC en formato HHMM, con el inicio incluido y el fin excluido.",
      title: "Precios de los tokens de chat",
      unit: "El campo pricing muestra los precios para el cliente en créditos por millón de tokens para el tramo básico de contexto, con el margen incluido. Ningún campo de este objeto se expresa en dólares. El valor null indica que no hay una tarifa específica publicada.",
      input: "Tokens de entrada sin caché.",
      output: "Tokens de texto generados.",
      read: "Tokens de entrada leídos de la caché.",
      write: "Tokens escritos en la caché durante el plazo predeterminado.",
      hour: "Tokens escritos en la caché durante una hora.",
    },
    media: {
      title: "Los modelos multimedia, en la misma lista",
      body: "Los modelos de imagen, vídeo, música, voz y transcripción están en la misma lista. Cada entrada dice qué hace el modelo y con qué ruta se usa.",
      filename: "entrada multimedia",
      points: {
        modality:
          "`modality` es chat, image, video, music, speech o transcription. `endpoints` indica las rutas que aceptan el modelo.",
        pricing:
          "Los precios multimedia son por unidad: `credits_per_image`, `credits_per_second` (vídeo), `credits_per_clip` (música), `credits_per_1k_characters` (voz) y `credits_per_minute` (transcripción).",
        anthropic:
          "Los clientes de Anthropic (cabecera `anthropic-version`) solo reciben modelos de chat. Si no tenemos configurado el proveedor de un modelo, no aparece en la lista y responde 404 `model_not_found`.",
      },
    },
  },
  chat: {
    title: "Chat completions",
    intro:
      "El formato estándar de chat completions de OpenAI. Entran mensajes, sale un mensaje del asistente. Acepta texto e imágenes (`image_url` como URL https o data URL en base64).",
    nonStream: {
      title: "Sin streaming",
      body: "Es la opción por defecto. Recibes un único JSON cuando el modelo termina. `usage.credits_charged` es lo que te costó la llamada. Si cierras la conexión antes, puede que el modelo no se detenga: si el proveedor termina la respuesta, la pagas entera. Para poder cortar una llamada, usa `stream: true`.",
    },
    stream: {
      title: "Streaming",
      body: "Con `stream: true` recibes server-sent events en el formato de chunks de OpenAI, que terminan con `data: [DONE]`. Añade `stream_options.include_usage` para recibir un último chunk con el recuento de tokens y `credits_charged`. Si cierras la conexión, la generación se detiene. Solo pagas lo que se generó.",
    },
    paramsTitle: "Campos de la solicitud",
    paramsColumns: { field: "Campo", description: "Qué hace" },
    params: {
      model: "Obligatorio. Un id de modelo de `GET /v1/models`.",
      messages:
        "Obligatorio. Mensajes system, developer, user, assistant y tool. El contenido de user puede ser un string o partes de texto e `image_url`.",
      stream: "true para recibir server-sent events. Por defecto, false.",
      streamOptions:
        "`{ include_usage: true }` añade un último chunk con el uso.",
      maxTokens:
        "Límite superior de tokens generados. `max_completion_tokens` tiene prioridad. Sin valor se aplica el límite de salida completo del modelo; un valor mayor se reduce a ese límite.",
      temperature: "De 0 a 2. Los modelos que no lo admiten lo ignoran.",
      topP: "De 0 a 1.",
      stop: "Una secuencia de parada o una lista de ellas.",
      n: "Solo se admite 1. Otros valores devuelven 400.",
      tools:
        "Funciones que el modelo puede llamar. Consulta «Uso de herramientas».",
      toolChoice: "none, auto, required o el nombre de una función concreta.",
    },
  },
  tools: {
    title: "Uso de herramientas",
    intro:
      "Funciona como el function calling de OpenAI. Tú describes las funciones, el modelo decide cuándo llamar a una, tú la ejecutas y devuelves el resultado. Nosotros nunca ejecutamos tus herramientas.",
    flow: {
      title: "El ciclo",
      step1: "Envía las herramientas junto con tus mensajes.",
      step2:
        "El modelo responde con `tool_calls` y `finish_reason: tool_calls`. Cada llamada trae un id, el nombre de la función y los argumentos como string JSON.",
      step3:
        "Ejecuta la función. Añade el mensaje del asistente y, después, un mensaje tool por cada llamada con su `tool_call_id`.",
      step4: "Vuelve a llamar. El modelo usa los resultados y responde.",
    },
    requestTitle: "1. Solicitud con herramientas",
    responseTitle: "2. El modelo pide una llamada",
    followUpTitle: "3. Devuelve el resultado",
    sdkTitle: "El mismo ciclo con el SDK de Python",
    streamingTitle: "Llamadas a herramientas en streaming",
    streamingBody:
      "Con `stream: true`, las llamadas llegan en chunks `delta.tool_calls`, identificados por índice. El primer chunk de cada índice trae el id y `function.name`. Los siguientes van completando `function.arguments`. Únelos y procesa el JSON cuando `finish_reason` sea `tool_calls`. Todos los SDK de OpenAI lo hacen por ti.",
    rules: {
      title: "Reglas",
      support:
        "El modelo debe admitir herramientas: compruébalo en `supports_tools`, en `GET /v1/models`. Los demás devuelven 400 `tools_not_supported`.",
      choice:
        "En `tool_choice`, none, auto y required funcionan como en OpenAI. Si indicas una función que no está en `tools`, la respuesta es 400.",
      names:
        "Nombres de función: letras, dígitos, guion bajo y guion, hasta 64 caracteres.",
      billing:
        "Las definiciones y los resultados de las herramientas son tokens de entrada. Las llamadas son tokens de salida. Se cobran como cualquier otro token.",
    },
  },
  billing: {
    title: "Créditos y facturación",
    intro:
      "La API usa los mismos créditos que la aplicación de chat y aplica las mismas tarifas. Un solo saldo, una sola factura.",
    points: {
      price:
        "Para saber lo máximo que puede costar una llamada, aplica a cada grupo de tokens su tarifa por millón. Cuenta cada token de entrada una sola vez, como entrada sin caché, lectura o escritura. Si el primer proveedor falla y responde otro más caro, sigues pagando estas tarifas. Si el proveedor nos cobra menos, pagas menos.",
      usage:
        "Cada respuesta incluye `usage.credits_charged`. Puedes ver tu saldo en la aplicación, en Créditos. La caché de prompts también funciona por la API: la respuesta cuenta los tokens de entrada leídos de la caché (`cached_tokens`, o `cache_read_input_tokens` en formato Anthropic) y se cobran a la tarifa de lectura de caché del modelo, si tiene una.",
      preflight:
        "Antes de ejecutar una llamada, comprobamos si tu saldo cubre el coste máximo estimado. Si no alcanza, devolvemos HTTP 402 con `insufficient_credits`. La llamada no se ejecuta y no se cobra nada.",
      real: "Si el proveedor comunica el coste de una llamada, pagas ese coste más nuestro margen, como máximo las tarifas por token publicadas. En caso contrario, se aplican las tarifas publicadas. El cargo final figura en usage.credits_charged.",
      media:
        "Las llamadas multimedia se cobran por trabajo: el coste real del proveedor más nuestro margen cuando el proveedor lo comunica y, si no, el precio publicado del modelo. Imágenes por imagen, voz por carácter, transcripción por segundo de audio, vídeo cuando el clip está listo y música por clip.",
      keyCap:
        "Define un límite mensual de gasto para cada clave en la página de claves de API. Al agotarlo, las llamadas de pago devuelven HTTP 402 `key_spend_limit_reached`. Las nuevas solicitudes de texto devuelven el mismo error si su coste estimado supera el saldo del límite. Las solicitudes en curso pueden terminar y su coste final puede superar la estimación. El gasto de cada clave se reinicia el primer día del mes a las 00:00 UTC.",
      topup:
        "¿Te quedaste sin créditos? Recarga con un paquete, renueva tu suscripción o pasa a un plan superior. Puedes hacer otra llamada de inmediato.",
    },
  },
  limits: {
    title: "Límites de peticiones",
    body: "Sin límite fijo de peticiones para cuentas de pago. El uso se cobra por solicitud desde tu saldo de créditos y se detiene con HTTP 402 cuando te quedas sin saldo. Se aplica una protección antiabuso generosa (techo alto de ráfagas y límite de streams simultáneos) para que los bucles descontrolados no saturen el servicio. Los HTTP 429 de los proveedores de modelos se reenvían con su cabecera `Retry-After`. Si recibes HTTP 429, espera los segundos indicados en `Retry-After` y reintenta.",
  },
  errors: {
    title: "Errores y límites",
    intro:
      "Los errores usan la estructura de OpenAI, así que los SDK lanzan sus excepciones habituales. En tu código, comprueba `error.code`, no el mensaje.",
    shapeTitle: "Cuerpo del error",
    shapeOpenAi: "Formato OpenAI",
    shapeAnthropic: "Formato Anthropic",
    codesTitle: "Códigos de error",
    columns: { status: "HTTP", code: "code", meaning: "Significado" },
    rows: {
      missingKey:
        "No enviaste ninguna clave. Envía `Authorization: Bearer sk-unb-...` o `x-api-key`.",
      invalidKey: "La clave es incorrecta o está revocada.",
      paid: "Puedes activar la API con una compra o con créditos que te conceda nuestro equipo.",
      credits: "Saldo insuficiente para esta llamada. Recarga tus créditos.",
      cap: "Agotaste los créditos de pago y alcanzaste el límite diario de créditos gratis. Recarga tus créditos.",
      keyCap:
        "Esta clave agotó su límite mensual. Súbelo en la página de claves API o espera al día 1 (UTC).",
      notFound: "El modelo no existe o no está disponible para ti.",
      invalid:
        "Solicitud incorrecta: parámetro no admitido, `tool_choice` no válido o URL de imagen incorrecta.",
      contentPolicy:
        "El proveedor multimedia rechazó el prompt. No se cobra nada. Reformúlalo o elige otro modelo.",
      consent:
        "Los modelos sin censura requieren que confirmes una sola vez en tu cuenta que eres mayor de 18 años. Hazlo en la página de claves API y reintenta.",
      rate: "Protección antiabuso activada (ráfaga o streams simultáneos) o 429 del proveedor del modelo. Lee `Retry-After` y reintenta.",
      upstream:
        "Falló el proveedor del modelo. Puedes reintentar sin riesgo. Los streams terminan con un evento de error.",
      balance:
        "No pudimos leer tu saldo. La llamada no se ejecutó. Inténtalo de nuevo.",
    },
    streamNote:
      "Los errores a mitad de un stream llegan como evento `data:` con el mismo objeto de error, seguido de `data: [DONE]`.",
  },
  responses: {
    title: "Responses API",
    intro:
      "La Responses API de OpenAI, el formato que usa Codex CLI. Los mismos modelos, clave, créditos y límites que en chat completions.",
    request: {
      title: "Solicitud",
      body: "`input` es un string o una lista de elementos de entrada. `instructions` es el prompt de sistema. La respuesta llega como elementos de salida. Todos los SDK de OpenAI te dan además `output_text`.",
    },
    stream: {
      title: "Streaming",
      body: "Con `stream: true` recibes los eventos de Responses: `response.created`, los fragmentos de texto y, al final, `response.completed` con el uso.",
    },
    points: {
      tools:
        "Herramientas: function, custom y `local_shell`. Las llamadas del modelo llegan como elementos de salida. Devuelve cada resultado en un elemento `function_call_output` con el mismo `call_id`.",
      reasoning:
        "Los modelos de razonamiento devuelven elementos de razonamiento junto a la respuesta.",
      billing:
        "Facturación, ids de modelo, errores y límites funcionan igual que en chat completions.",
    },
  },
  messages: {
    title: "Messages API",
    intro:
      "La Messages API de Anthropic, el formato que usan Claude Code y los SDK de Anthropic. Usa la URL base sin `/v1`: los clientes añaden `/v1/messages`.",
    request: {
      title: "Solicitud",
      body: "Una solicitud estándar de Messages: `model`, `max_tokens`, `system` y `messages`. Entran bloques de texto e imagen, salen bloques de texto y `tool_use`.",
    },
    stream: {
      title: "Streaming",
      body: "Con `stream: true` recibes los server-sent events de Anthropic, de `message_start` a `message_stop`.",
    },
    points: {
      auth: "Autenticación: `x-api-key` o `Authorization: Bearer`. Ambas aceptan tu clave sk-unb.",
      models:
        "Modelo: cualquier id de `GET /v1/models`. Los ids de Anthropic que Claude Code envía por defecto, como `claude-sonnet-4-5-20250929`, pasan a nuestro modelo Claude equivalente.",
      tools:
        "Herramientas: recibes bloques `tool_use` y devuelves bloques `tool_result`, como en la API de Anthropic.",
      billing:
        "Los mismos créditos, precios y límites que en los demás endpoints.",
    },
    countTokens: {
      title: "Contar tokens",
      body: "`POST /v1/messages/count_tokens` cuenta los tokens de entrada de una solicitud de Messages sin ejecutar el modelo. Claude Code lo usa para gestionar su contexto.",
    },
  },
  images: {
    title: "Imágenes",
    intro:
      "El formato de imágenes de OpenAI. Sirve cualquier modelo de `GET /v1/models` con la modalidad image. Funciona con el cliente de imágenes de todos los SDK de OpenAI.",
    generate: {
      title: "Generar",
      body: "Envía un JSON con estos campos. La respuesta trae una url por imagen.",
    },
    params: {
      model:
        "Obligatorio. Cualquier id de `GET /v1/models` con la modalidad `image`.",
      prompt: "Obligatorio. Qué dibujar, hasta 2000 caracteres.",
      n: "Imágenes por llamada, de 1 a {{maxImages}}. Se cobra cada una.",
      size: "`WIDTHxHEIGHT`, como `1024x1024`, o `auto`. Elegimos el tamaño más parecido que genera el modelo.",
      aspectRatio:
        "Extensión propia: `1:1 | 16:9 | 9:16 | 4:3 | 3:4 | 3:2 | 2:3 | 21:9`. Tiene prioridad sobre `size`.",
      quality:
        "`standard | hd | low | medium | high | auto`. `hd` y `high` piden el nivel detallado si el modelo lo tiene.",
      responseFormat:
        "`url` (por defecto, un enlace firmado válido 7 días) o `b64_json`.",
    },
    edit: {
      title: "Editar una imagen",
      body: "Una imagen de entrada y un prompt. Súbela en el campo multipart `image` o envía `image_url` (https o data URL en base64) en JSON. El modelo debe aceptar imágenes: `input_modalities` contiene image. No se admiten máscaras; describe el cambio en el prompt.",
    },
    points: {
      size: "Elegimos el tamaño y la proporción más parecidos que genera el modelo.",
      format:
        "`url` es un enlace firmado al archivo guardado, válido 7 días sin clave. `b64_json` devuelve los bytes en la propia respuesta.",
      billing:
        "Se cobra por imagen. `credits_charged` en la respuesta indica lo que costó la llamada.",
    },
  },
  speech: {
    title: "Texto a voz",
    intro:
      "Entra texto, salen bytes de audio. `model` es un id de voz de `GET /v1/models` (modalidad speech), como `openai-nova`. También sirve el estilo de OpenAI: modelo `tts-1` con la voz nova.",
    points: {
      voices:
        "`input` admite hasta {{maxChars}} caracteres. `speed` va de 0.25 a 4 en las voces de OpenAI, NanoGPT y ElevenLabs.",
      formats:
        "`response_format`: mp3 (por defecto), opus, aac, flac, wav o pcm. Los formatos de cada voz dependen de su proveedor; los demás responden 400 con la lista.",
      billing:
        "Se cobra por carácter. La cabecera `X-Credits-Charged` indica lo que costó la llamada.",
    },
  },
  transcriptions: {
    title: "Transcripción",
    intro:
      "De voz a texto, en el formato Whisper de OpenAI. Subida multipart, con la misma llamada del SDK que ya usas.",
    transcribe: {
      title: "Transcribir",
      body: "`file` de hasta {{maxMb}} MB (mp3, mp4, m4a, wav, webm, ogg, flac), un `model` como `whisper-1` y `language` opcional. `response_format`: json, text, srt, `verbose_json` o vtt.",
    },
    translate: {
      title: "Traducir al inglés",
      body: "`POST /v1/audio/translations`: entra audio en cualquier idioma, sale texto en inglés. Usa `whisper-1`. Los mismos formatos que la transcripción.",
    },
    points: {
      billing: "Se cobra por segundo de audio.",
    },
  },
  videos: {
    title: "Vídeo",
    intro:
      "Asíncrono, como la API de vídeo de OpenAI. La llamada responde al instante con un trabajo. Consulta su estado y descarga el MP4.",
    create: {
      title: "Iniciar un trabajo",
      body: "`model`, `prompt`, `seconds`, `size` o `aspect_ratio`, `resolution` y `negative_prompt`. La respuesta es un objeto de vídeo con el estado queued.",
    },
    poll: {
      title: "Consultar y descargar",
      body: "`GET /v1/videos/{id}` devuelve el estado (queued, `in_progress`, completed, failed), el progreso y, cuando termina, una url firmada. Consultar el estado es gratis y no cuenta para la protección antiabuso. `GET /v1/videos/{id}/content` transmite el MP4.",
    },
    points: {
      image:
        "De imagen a vídeo: envía `image_url` en JSON o `input_reference` como subida multipart. Será el primer fotograma.",
      billing:
        "Se cobra cuando el vídeo está listo, por segundo de vídeo. `credits_charged` muestra el coste.",
      failed: "Un trabajo fallido no cuesta nada. `error` dice por qué falló.",
    },
  },
  music: {
    title: "Música",
    intro:
      "Asíncrono, como el vídeo. Inicia un trabajo, consulta `GET /v1/music/{id}` y descarga `GET /v1/music/{id}/content`.",
    startTitle: "Iniciar un trabajo",
    pollTitle: "Consultar y descargar",
    points: {
      seconds:
        "`seconds`: unos 8, 20 o 30. El modelo puede redondearlo. Describe en `prompt` el estilo, el ambiente, los instrumentos y el tempo.",
      billing:
        "Se cobra por clip, cuando está listo. Un trabajo fallido no cuesta nada.",
    },
  },
  embeddings: {
    title: "Embeddings",
    intro:
      "Entra texto, salen vectores. Monta búsqueda, RAG y deduplicación con la misma clave que usas para el chat sin censura. Los SDK de OpenAI funcionan tal cual: `client.embeddings.create`.",
    points: {
      models:
        "model es un ID de embeddings de `GET /v1/models` (modality embedding): OpenAI text-embedding-3 small y large, BGE-M3, Qwen3 Embedding, Gemini, Mistral, Voyage y más. Los nombres de OpenAI sin prefijo, como `text-embedding-3-small`, funcionan.",
      batch:
        "input es un string o un array de hasta {{maxInputs}} strings. Un vector por entrada, en el mismo orden.",
      options:
        "`dimensions` acorta los vectores en los modelos que lo admiten. `encoding_format` base64 devuelve bytes float32 little-endian.",
      billing:
        "Se cobra por token de entrada al coste real del proveedor más margen, nunca por una llamada fallida. `credits_charged` y la cabecera `X-Credits-Charged` indican lo que costó la llamada.",
    },
  },
  mediaFiles: {
    title: "Archivos multimedia",
    intro:
      "Todas las url de las respuestas multimedia apuntan aquí. El enlace firmado funciona 7 días sin clave, así que puedes abrirlo en un navegador o pasárselo a un usuario. Con tu clave API, la misma ruta funciona siempre.",
  },
  codingTools: {
    title: "Herramientas de programación",
    intro:
      "Una URL base, una clave. Codex CLI y Claude Code se conectan de forma nativa. OpenCode, Continue, Aider y Cline usan chat completions. Elige tu herramienta, copia el bloque y ejecútalo.",
    keyPage:
      "La página de claves API muestra los mismos bloques con tu clave ya puesta.",
    keyPageCta: "Copiarlos con tu clave",
    guide: "Leer la guía de herramientas de programación",
  },
  sdks: {
    title: "Ejemplos con SDK",
    intro:
      "Los SDK oficiales de OpenAI y Anthropic funcionan sin cambios. Pon la URL base y la clave, y deja el resto de tu código como está.",
    chat: "Chat",
    stream: "Streaming",
    responses: "Responses API",
    anthropic: "SDK de Anthropic",
    images: "Imágenes",
    speech: "Voz",
    transcription: "Transcripción",
  },
  guides: {
    title: "Guías",
    intro:
      "Guías más completas: pasar de OpenAI u OpenRouter, usar modelos sin censura por API y conectar tu clave a herramientas de programación.",
  },
  cta: {
    title: "Desarrolla con todos los modelos.",
    subtitle:
      "Crea una clave, configura la URL en tu SDK y empieza a hacer solicitudes.",
    button: "Crear una clave API",
    secondary: "Comparar planes",
  },
};
