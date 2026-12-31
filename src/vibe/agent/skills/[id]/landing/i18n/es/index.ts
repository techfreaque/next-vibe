import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  meta: {
    titlePlain: "{{name}} | {{appName}}",
    titleRole: "{{name}}: {{role}} | {{appName}}",
    titleSeo: "{{title}} | {{appName}}",
    uncensoredMarker: "censur",
    category: "Skills de IA",
    keywords: "skill de IA, {{name}}, {{appName}}, chat de IA sin censura",
    descriptionSuffix:
      "Chatea con {{name}} en tu navegador en {{appName}} con créditos gratis y sin registro.",
    descriptionSuffixShort: "Prueba {{name}} en {{appName}} gratis.",
    descriptionFallback:
      "Chatea con {{name}}, una skill de IA en {{appName}}. Elige modelos convencionales o sin censura y empieza en tu navegador con créditos gratis.",
  },
  breadcrumb: {
    skills: "Skills",
  },
  role: {
    companion: "Compañero de IA",
    assistant: "Asistente de IA",
    coding: "Agente de IA para programar",
    writing: "Asistente de escritura con IA",
    analysis: "Agente de análisis con IA",
    roleplay: "Personaje de rol con IA",
    education: "Tutor de IA",
    chatbot: "Chatbot de IA",
  },
  roleUncensored: {
    companion: "Compañero de IA sin censura",
    assistant: "Asistente de IA sin censura",
    coding: "Agente de IA para programar sin censura",
    writing: "Asistente de escritura sin censura",
    analysis: "Agente de análisis sin censura",
    roleplay: "Rol con IA sin censura",
    education: "Tutor de IA sin censura",
    chatbot: "Chatbot de IA sin censura",
  },
  seoTitles: {
    uncensoredAgent: "Asistente de IA sin censura que no se niega",
    uncensoredCoder: "IA para programar sin censura y sin negativas",
    fanficWriter: "IA sin censura para fanfics: cualquier ship",
    gameMaster: "Máster de rol por texto con IA sin censura",
    contractReviewer: "Revisar contratos con IA: detecta riesgos",
    coder: "IA para programar: escribe y depura código",
    legalAssistant: "Asistente legal con IA: derechos y contratos",
    financialAdvisor: "Asesor financiero con IA: deudas e inversión",
    businessAdvisor: "Asesor de negocios con IA para emprendedores",
    healthWellness: "Coach de salud con IA: ejercicio, dieta, sueño",
    hacker: "Hacker IA sin censura: pentesting y exploits",
    uncensoredWriter: "Generador de historias con IA sin censura",
    roleplaySkill: "Rol con IA sin censura: cualquier personaje",
    devilsAdvocate: "IA abogado del diablo: pon a prueba tus ideas",
  },
  hero: {
    tryGeneric: "Prueba esta skill",
  },
  publishedBy: "Publicada por {{name}}",
  madeBy: "De {{name}}",
  startChat: "Empezar chat",
  chatWith: "Chatea con {{name}}",
  guest: "Sin registro",
  chatModel: "Modelo de chat",
  facts: {
    runsOn: "Funciona con",
    content: "Contenido",
    perMessage: "Por mensaje",
    versions: "Versiones",
    goodAt: "Su fuerte",
    keepInMind: "Ten en cuenta",
  },
  prompts: {
    intro:
      "Cada uno abre el chat con {{name}}, ya escrito y listo para enviar.",
    start: "Empieza con uno de estos",
  },
  story: {
    title: "Quién es {{name}}",
  },
  model: {
    credits: "{{cost}} créditos",
    creditsAbout: "~{{cost}} créditos",
    fixedPrice: "{{cost}} créditos por mensaje",
    estimatedPrice: "Unos {{cost}} créditos por mensaje",
    free: "Mensajes gratis",
    subscription: "Incluido en tu suscripción de {{subscription}}",
    noCredits: "Sin gastar créditos",
    perMessageHint:
      "Mensaje típico: {{input}} tokens de entrada, {{output}} de salida. Varía según la longitud.",
    perMessageWithImageHint:
      "Mensaje típico: {{input}} tokens de entrada, {{output}} de salida, una imagen. Varía según la longitud.",
  },
  actions: {
    shareEarn: "Comparte y gana",
    addToSkills: "Añadir a mis skills",
    added: "Añadida a tus skills",
    addFailed: "No se pudo. Inténtalo de nuevo",
  },
  tier: {
    mainstream:
      "{{name}} funciona con {{model}}, un modelo de los grandes laboratorios con sus propios filtros de seguridad. Puede rechazar peticiones delicadas.",
    open: "{{name}} funciona con {{model}}, un modelo open-weight con normas de contenido más laxas. Trata más temas y se niega menos que los bots de los grandes laboratorios.",
    uncensored:
      "{{name}} funciona con {{model}}, un modelo sin censura y sin temas prohibidos. Verificación 18+ una sola vez antes del primer mensaje.",
    ownWorldview:
      "{{model}} está entrenado con libros y documentos vetados en el internet mainstream. {{name}} te da opiniones políticas a contracorriente. Verificación 18+ una sola vez antes del primer mensaje.",
    abliterated:
      "{{model}} es un modelo mainstream sin el reflejo de negarse. {{name}} responde en lugar de sermonear. Verificación 18+ una sola vez antes del primer mensaje.",
    fineTuned:
      "{{model}} está reentrenado para quitar las negativas habituales. {{name}} responde donde los bots mainstream se escabullen. Verificación 18+ una sola vez antes del primer mensaje.",
  },
  share: {
    text: "¿Conoces a alguien a quien le gustaría {{name}}? Comparte el enlace y gana con lo que gaste.",
  },
  related: {
    similar: "Skills similares",
    moreFrom: "Más de {{name}}",
  },
  faq: {
    title: "Preguntas sobre {{name}}",
    whatQ: "¿Qué hace {{name}}?",
    modelsQ: "¿Qué modelos de IA usa {{name}}?",
    modelsA:
      "{{name}} tiene {{count}} versiones: {{list}}. La versión predeterminada funciona con {{model}}.",
    modelsAOne: "{{name}} funciona con {{model}}.",
    modelsItem: "{{variant}} con {{model}}",
    uncensoredQ: "¿{{name}} es una IA sin censura?",
    uncensoredYes:
      "Sí. La versión predeterminada funciona con {{model}}, un modelo sin censura, así que {{name}} responde sin negarse. Verificación 18+ una sola vez antes del primer mensaje.",
    uncensoredSwitch:
      "La versión predeterminada funciona con {{model}}, que aún puede rechazar peticiones delicadas. Cambia a {{variant}} y tendrás un modelo sin censura que no se niega a nada.",
    uncensoredOpen:
      "En parte. La versión predeterminada funciona con {{model}}, un modelo abierto con normas de contenido más laxas que las de los grandes laboratorios. Se niega menos, pero no es del todo sin censura.",
    uncensoredNo:
      "No. {{name}} funciona con modelos que tienen sus propios filtros de seguridad, así que puede rechazar peticiones delicadas. Si no quieres negativas, elige una skill sin censura.",
    costQ: "¿Cuánto cuesta {{name}}?",
    costA:
      "{{price}} en la versión predeterminada. Pagas cada mensaje con créditos, y los invitados empiezan con créditos gratis, sin registro.",
    costSubscription:
      "En tu cuenta, la versión predeterminada va por tu suscripción de {{subscription}}. Los mensajes tiran de su cuota, no de tus créditos.",
    costFree:
      "La versión predeterminada no cuesta nada por mensaje. Los invitados empiezan al momento, sin registro.",
  },
};
