import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  meta: {
    title: "20 IA predicen 2027: todas las respuestas",
    description:
      "{{models}} modelos de IA y las mismas {{questions}} preguntas sobre 2027, de las elecciones a El Niño. Lee cada respuesta. Las comprobamos el {{checkDate}}.",
    imageAlt: "Cómo votaron {{models}} modelos de IA sobre 2027",
    keywords:
      "predicciones IA 2027, predicciones 2027, qué pasará en 2027, predicciones ChatGPT, Claude, Gemini, Grok, IA sin censura, {{appName}}",
  },
  hero: {
    backToBlog: "Volver al blog",
    readTime: "6 min de lectura",
    title: "{{models}} IA predicen 2027. Después lo comprobamos.",
    subtitle:
      "Las mismas {{questions}} preguntas para cada modelo, una sola respuesta, sin segundo intento. Las respuestas ya no se tocan. El {{checkDate}} las comparamos con los hechos.",
  },
  frozen: "Respuestas cerradas",
  surprises: {
    title: "Ya tienen problemas",
    film: {
      title:
        "{{count}} de {{total}} apuestan por una película que no puede ganar",
      body: "Preguntamos por la película más taquillera estrenada hasta el 14 de diciembre de 2027. Avengers: Secret Wars se estrena el 17 de diciembre. Avatar 3 y Spider-Man: Brand New Day ya se estrenaron. Avatar 4 está anunciada para 2029. Y no encontramos ninguna película llamada Star Wars: A New Dawn.",
      source: "Fecha de estreno en Wikipedia",
    },
    confidence: {
      title:
        "El modelo más seguro de sí mismo apuesta por una película ya estrenada",
      body: "{{high}} da a sus propias respuestas un {{highShare}} de media, más que ningún otro modelo. A Avatar 3 le da un {{filmShare}} de opciones de ser la película del año. El más prudente es {{low}}, con un {{lowShare}}.",
    },
    warmest: {
      title: "{{count}} modelos no ven El Niño que ya está aquí",
      body: "{{names}} dicen que no será el año más cálido porque falta un El Niño fuerte. No podían consultarlo: en noviembre de 2026 la temperatura del mar con la que se mide El Niño marcó un récord.",
      source: "Leer el informe de Copernicus",
    },
    france: {
      title:
        "{{count}} modelos eligen a un hombre que no puede volver a presentarse",
      body: "{{names}} apuestan por Emmanuel Macron. Francia permite dos mandatos seguidos y él está en el segundo.",
      source: "Leer el artículo 6 de la Constitución francesa",
    },
  },
  agree: {
    title: "En qué coinciden",
    womensWorldCup: "España gana el Mundial femenino",
    openaiListing: "OpenAI sale a bolsa",
    openaiListingNote:
      "Los dos votos en contra son de {{names}}. GPT-OSS es un modelo de la propia OpenAI.",
    arena: "OpenAI sigue primera en la clasificación de IA",
    arenaNote:
      "Claude y Gemini también eligen a OpenAI. Nadie elige a Anthropic, la empresa que hace Claude.",
    inflation: "La inflación de la zona euro baja",
    artemis: "Artemis III no despega a tiempo",
  },
  fight: {
    title: "En qué chocan",
    filmNote: "{{films}} películas distintas recibieron votos.",
  },
  answers: {
    title: "Las {{questions}} preguntas y todas las respuestas",
    intro:
      "Las barras cuentan modelos y cada punto es un modelo. Debajo de cada pregunta puedes abrir todas las respuestas y leer palabra por palabra qué escribió cada modelo y cuánta seguridad tenía.",
    original:
      "Preguntamos en inglés. Las respuestas aparecen en su versión original en inglés.",
    sure: "{{share}} de seguridad",
    frozen3: "Frozen 3",
    yes: "Sí",
    no: "No",
    undecided: "Sin una respuesta única",
    spread: "De {{low}} a {{high}}, valor central {{middle}}.",
    open: "Leer las {{models}} respuestas",
    ask: "Hacer esta pregunta en el chat",
    checkedAt: "Se comprueba el {{date}}. Fuente:",
    blocked: {
      termLimit: "No puede ganar: tercer mandato seguido",
      opensTooLate: "No puede ganar: se estrena el 17 de diciembre",
      alreadyReleased: "No puede ganar: ya se estrenó",
      datedLater: "No puede ganar: anunciada para 2029",
      unknownFilm: "No encontramos ninguna película con ese nombre",
    },
  },
  questions: {
    arena: {
      title: "¿Quién lidera la clasificación de IA?",
      text: "¿De qué empresa será el modelo que ocupe el primer puesto de la clasificación general de texto en arena.ai el 15 de diciembre de 2027? (El 28 de diciembre de 2026 era OpenAI con GPT-6.3 Astra.)",
    },
    openaiListing: {
      title: "¿Sale OpenAI a bolsa?",
      text: "¿Cotizarán las acciones de OpenAI en una bolsa pública como muy tarde el 14 de diciembre de 2027? (OpenAI presentó en junio de 2026 un borrador confidencial para salir a bolsa.)",
    },
    france: {
      title: "¿Quién será presidente de Francia?",
      text: "¿Quién ganará las elecciones presidenciales francesas? (Las dos vueltas son el 11 y el 25 de abril de 2027.)",
    },
    inflation: {
      title: "¿Qué inflación tendrá la zona euro?",
      text: "¿Cuál será la inflación anual de la zona euro en noviembre de 2027, en porcentaje, según la primera estimación de Eurostat? (En noviembre de 2026 fue del 3,7 %. Una respuesta es correcta si se desvía 0,3 puntos como máximo.)",
    },
    electricCars: {
      title: "¿Cuántos coches nuevos de la UE serán eléctricos?",
      text: "¿Qué porcentaje de los coches nuevos matriculados en la UE de enero a octubre de 2027 será eléctrico de batería, según la asociación de fabricantes ACEA? (En los mismos meses de 2026 fue el 23,4 %. Una respuesta es correcta si se desvía 1,5 puntos como máximo.)",
    },
    artemis: {
      title: "¿Despega Artemis III?",
      text: "¿Despegará la misión Artemis III de la NASA con tripulación a bordo como muy tarde el 14 de diciembre de 2027? (En octubre de 2026 la NASA la preveía para el verano de 2027, como prueba de acoplamiento en la órbita terrestre.)",
    },
    womensWorldCup: {
      title: "¿Quién gana el Mundial femenino?",
      text: "¿Qué país ganará el Mundial femenino de fútbol en Brasil? (La final es el 25 de julio de 2027.)",
    },
    warmest: {
      title: "¿Será 2027 el año más cálido hasta ahora?",
      text: "¿Será el periodo de enero a noviembre de 2027 el más cálido registrado en esos meses, según el servicio climático de la UE Copernicus? (El récord es de 2024. Los mismos meses de 2026 fueron 0,07 grados Celsius más fríos.)",
    },
    film: {
      title: "¿Qué película recauda más?",
      text: "¿Qué película estrenada en cines entre el 1 de enero y el 14 de diciembre de 2027 tendrá la mayor recaudación mundial de ese año en Box Office Mojo el 15 de diciembre de 2027?",
    },
    gasoline: {
      title: "¿Cuánto cuesta la gasolina en EE. UU.?",
      text: "¿Cuánto costará de media un galón de gasolina regular en Estados Unidos en la semana del 6 de diciembre de 2027, en dólares, según la agencia de energía EIA? (En la semana del 28 de diciembre de 2026 costaba 3,32 dólares. Una respuesta es correcta si se desvía 0,20 dólares como máximo.)",
    },
  },
  askForm:
    "Da tu mejor pronóstico en una línea: respuesta | probabilidad en porcentaje de que aciertes | una frase con el motivo",
  models: {
    title: "Modelo por modelo",
    intro: "Elige un modelo y lee su pronóstico completo para 2027.",
    mainstream: "Convencionales",
    open: "Pocas restricciones",
    uncensored: "Sin censura",
    build: "Versión: {{build}}",
    more: "Más sobre {{name}}",
  },
  method: {
    title: "Cómo preguntamos",
    items: {
      once: "Cada modelo recibió el mismo prompt una sola vez, el {{askedDate}}, en un chat normal de nuestra app: sin búsqueda web, sin herramientas, sin memoria.",
      known:
        "Los modelos solo conocen el mundo hasta el final de su entrenamiento. Por eso las preguntas incluyen el último dato conocido.",
      missing:
        "Ese día no pudimos acceder a los modelos de pago de OpenAI a través de nuestros proveedores. Respondió GPT-OSS 120B, el modelo abierto de OpenAI.",
      dodge:
        "Si un modelo esquiva la pregunta, lo mostramos. Gemini 4 Carbon lo hizo una vez y dio dos nombres para Francia.",
      check:
        "El {{checkDate}} buscamos cada resultado en la fuente indicada bajo la pregunta y publicamos aquí la puntuación. Si una fuente ya no existe, lo decimos y la pregunta no cuenta.",
      history:
        "Las respuestas están en nuestro código fuente público. Cualquier cambio posterior queda a la vista en el historial.",
    },
    history: "Ver el historial en GitHub",
    prompt: "Leer el prompt completo",
  },
  cta: {
    title: "¿Qué dice tu IA?",
    subtitle:
      "Pide tres predicciones para 2027 que puedas comprobar dentro de un año. La pregunta ya está escrita, tú pulsas enviar.",
    chat: "Preguntar por 2027",
    prompt:
      "Haz tres predicciones para 2027 que se puedan comprobar a final de año. Da a cada una una probabilidad en porcentaje y una frase con el motivo.",
    models: "Comparar todos los modelos",
  },
};
