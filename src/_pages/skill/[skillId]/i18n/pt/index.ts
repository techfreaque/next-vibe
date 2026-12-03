import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  meta: {
    title: "{{name}}: {{tagline}} | {{appName}}",
    titlePlain: "{{name}} | {{appName}}",
    category: "Skills de IA",
    keywords: "skill de IA, {{name}}, {{appName}}, chat de IA sem censura",
    descriptionSuffix:
      "Converse com {{name}} no navegador, no {{appName}}, com créditos grátis e sem criar conta.",
    descriptionSuffixShort:
      "Teste {{name}} no {{appName}} com créditos grátis.",
    descriptionFallback:
      "Converse com {{name}}, uma skill de IA personalizada no {{appName}}. Escolha modelos mainstream ou sem censura e comece no navegador com créditos grátis.",
  },
  breadcrumb: {
    skills: "Skills",
  },
  hero: {
    tryGeneric: "Testar esta skill",
  },
  publishedBy: "Publicada por {{name}}",
  madeBy: "Por {{name}}",
  startChat: "Começar chat",
  chatWith: "Conversar com {{name}}",
  guest: "Sem precisar criar conta",
  chatModel: "Modelo do chat",
  facts: {
    runsOn: "Roda em",
    content: "Conteúdo",
    perMessage: "Por mensagem",
    versions: "Versões",
    goodAt: "Manda bem em",
    keepInMind: "Fique atento",
  },
  prompts: {
    intro:
      "Cada um abre o chat com {{name}}, já digitado e pronto para enviar.",
    start: "Comece com um destes",
  },
  story: {
    title: "Sobre {{name}}",
  },
  model: {
    credits: "{{cost}} créditos",
    creditsAbout: "~{{cost}} créditos",
    fixedPrice: "{{cost}} créditos por mensagem",
    estimatedPrice: "Cerca de {{cost}} créditos por mensagem",
    free: "Grátis por mensagem",
    perMessageHint:
      "Mensagem típica: {{input}} tokens de entrada, {{output}} de saída. Varia com o tamanho.",
    perMessageWithImageHint:
      "Mensagem típica: {{input}} tokens de entrada, {{output}} de saída, uma imagem. Varia com o tamanho.",
  },
  actions: {
    shareEarn: "Compartilhe e ganhe",
    addToSkills: "Adicionar às minhas skills",
    added: "Adicionada às suas skills",
    addFailed: "Não deu para adicionar. Tente de novo",
  },
  tier: {
    mainstream:
      "{{name}} roda em {{model}}, um modelo de big tech com filtros de segurança próprios. Pode recusar pedidos mais ousados.",
    open: "{{name}} roda em {{model}}, um modelo open-weight com filtros mais leves. Topa discutir mais e recusa menos que os bots das big techs.",
    uncensored:
      "{{name}} roda em {{model}}, um modelo sem censura e sem temas proibidos. Verificação única de 18+ antes da primeira mensagem.",
    ownWorldview:
      "{{model}} é treinado com livros e documentos banidos da internet mainstream. {{name}} traz opiniões políticas que vão contra o mainstream. Verificação única de 18+ antes da primeira mensagem.",
    abliterated:
      "{{model}} é um modelo mainstream sem o reflexo de recusa. {{name}} responde em vez de dar sermão. Verificação única de 18+ antes da primeira mensagem.",
    fineTuned:
      "{{model}} passou por fine-tuning para deixar de lado as recusas de sempre. {{name}} responde onde os bots mainstream se esquivam. Verificação única de 18+ antes da primeira mensagem.",
  },
  share: {
    text: "Conhece alguém que curtiria {{name}}? Compartilhe o link e ganhe com o que essa pessoa gastar.",
  },
  related: {
    similar: "Skills parecidas",
    moreFrom: "Mais de {{name}}",
  },
};
