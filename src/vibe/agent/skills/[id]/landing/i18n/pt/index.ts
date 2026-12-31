import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  meta: {
    titlePlain: "{{name}} | {{appName}}",
    titleRole: "{{name}}: {{role}} | {{appName}}",
    titleSeo: "{{title}} | {{appName}}",
    uncensoredMarker: "censur",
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
  role: {
    companion: "Companheiro de IA",
    assistant: "Assistente de IA",
    coding: "Agente de IA para programar",
    writing: "Assistente de escrita com IA",
    analysis: "Agente de análise com IA",
    roleplay: "Personagem de roleplay com IA",
    education: "Tutor de IA",
    chatbot: "Chatbot de IA",
  },
  roleUncensored: {
    companion: "Companheiro de IA sem censura",
    assistant: "Assistente de IA sem censura",
    coding: "Agente de IA para programar sem censura",
    writing: "Assistente de escrita sem censura",
    analysis: "Agente de análise sem censura",
    roleplay: "Roleplay com IA sem censura",
    education: "Tutor de IA sem censura",
    chatbot: "Chatbot de IA sem censura",
  },
  seoTitles: {
    uncensoredAgent: "Assistente de IA sem censura, zero recusas",
    uncensoredCoder: "IA para programar sem censura, zero recusas",
    fanficWriter: "IA sem censura para fanfic: qualquer ship",
    gameMaster: "Mestre de RPG de texto com IA sem censura",
    contractReviewer: "Revisão de contratos com IA: ache os riscos",
    coder: "IA para programar: escreva e depure código",
    legalAssistant: "Assistente jurídico IA: direitos e contratos",
    financialAdvisor: "Consultor financeiro IA: orçamento e dívidas",
    businessAdvisor: "Consultor de negócios IA para empreendedores",
    healthWellness: "Coach de saúde IA: treino, dieta, sono",
    hacker: "Hacker IA sem censura: pentest e exploits",
    uncensoredWriter: "Gerador de histórias com IA sem censura",
    roleplaySkill: "Roleplay IA sem censura: qualquer personagem",
    devilsAdvocate: "IA advogado do diabo: teste suas ideias",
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
    subscription: "Incluído na sua assinatura {{subscription}}",
    noCredits: "Nenhum crédito cobrado",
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
    open: "{{name}} roda em {{model}}, um modelo open-weight com regras de conteúdo mais flexíveis. Topa discutir mais e recusa menos que os bots das big techs.",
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
  faq: {
    title: "Perguntas sobre {{name}}",
    whatQ: "O que {{name}} faz?",
    modelsQ: "Quais modelos de IA {{name}} usa?",
    modelsA:
      "{{name}} tem {{count}} versões: {{list}}. A versão padrão roda em {{model}}.",
    modelsAOne: "{{name}} roda em {{model}}.",
    modelsItem: "{{variant}} em {{model}}",
    uncensoredQ: "{{name}} é sem censura?",
    uncensoredYes:
      "Sim. A versão padrão roda em {{model}}, um modelo sem censura, então {{name}} responde sem recusar nada. Verificação única de 18+ antes da primeira mensagem.",
    uncensoredSwitch:
      "A versão padrão roda em {{model}}, que ainda pode recusar pedidos mais ousados. Mude para {{variant}} e tenha um modelo sem censura, com zero recusas.",
    uncensoredOpen:
      "Em parte. A versão padrão roda em {{model}}, um modelo aberto com regras de conteúdo mais flexíveis que as das big techs. Recusa menos, mas não é totalmente sem censura.",
    uncensoredNo:
      "Não. {{name}} roda em modelos com filtros de segurança próprios, então pode recusar pedidos mais ousados. Para zero recusas, escolha uma skill sem censura.",
    costQ: "Quanto custa {{name}}?",
    costA:
      "{{price}} na versão padrão. Você paga por mensagem em créditos, e visitantes começam com créditos grátis, sem criar conta.",
    costSubscription:
      "Para você, a versão padrão roda na sua assinatura {{subscription}}. As mensagens gastam a cota dela, não os seus créditos.",
    costFree:
      "Na versão padrão, as mensagens são grátis. Visitantes começam na hora, sem criar conta.",
  },
};
