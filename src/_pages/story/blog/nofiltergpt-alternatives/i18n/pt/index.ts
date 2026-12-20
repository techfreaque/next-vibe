import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  meta: {
    title: "Alternativas ao NoFilterGPT (2026): IA Sem Filtros",
    description:
      "Compare alternativas sem filtros ao NoFilterGPT: {{appName}}, Venice, Unrestricted.chat e Ollama. Modelos nomeados, créditos grátis mensais, privacidade e API.",
    category: "Comparativo",
    imageAlt: "Alternativas ao NoFilterGPT, comparadas lado a lado",
    keywords:
      "alternativas ao NoFilterGPT, alternativa ao NoFilterGPT, sites como NoFilterGPT, NoFilterGPT vs Venice, chat de IA sem censura, ChatGPT sem censura, chatbot sem censura, {{appName}}",
  },
  hero: {
    backToBlog: "Voltar ao blog",
    category: "Comparativo",
    readTime: "8 min de leitura",
    title:
      "Alternativas ao NoFilterGPT: chat de IA sem filtros e com modelos reais",
    subtitle:
      "{{count}} alternativas e o {{appName}}, comparados pelo que dizem as páginas de preço, privacidade e filtro de cada uma.",
  },
  intro: {
    lead: "O NoFilterGPT vende uma coisa só: um chatbot que não te dá sermão. Justo. Mas você ganha um único modelo, um limite diário no plano grátis e uma promessa de privacidade em que precisa confiar de olhos fechados.",
    p2: "Então aqui estão as alternativas, conferidas nas próprias páginas delas. Dados dos concorrentes de {{date}}, do NoFilterGPT de {{nfDate}}. Transparência total: compramos modelos de alguns deles e servimos no nosso chat, {{veniceModels}} só pela Venice. Também dizemos onde eles ganham.",
  },
  nfg: {
    title: "O que o NoFilterGPT oferece",
    intro:
      "Da página inicial e da política de privacidade dele, lidas em {{nfDate}}.",
    model:
      "Modelo: um modelo próprio, descrito como baseado na arquitetura GPT sem as restrições de sempre. Nenhum modelo de base identificado, nenhum seletor de modelos.",
    price:
      "Preço: um plano Basic grátis com mensagens limitadas por dia. O Professional custa {{proPrice}} por mês, com chats quase ilimitados, análise de imagem, geração de imagem e acesso à API.",
    media:
      "Mídia: geração e edição de imagem, vídeo a partir de imagem, fala na entrada e na saída.",
    privacy:
      "Privacidade: a página inicial diz que as conversas não são guardadas e que os chats são criptografados. A política de privacidade acrescenta que endereços IP podem ser registrados por segurança, que dados de uso são registrados e que o Cloudflare Analytics roda no site.",
    payments: "Pagamentos: cartões via Stripe, além de ETH, BTC e USDC.",
    why: "Por que as pessoas procuram uma alternativa: querem escolher o modelo, comparar respostas ou conferir uma promessa de privacidade numa política que diga tudo com clareza.",
    sourceHome: "Página inicial do NoFilterGPT",
    sourcePrivacy: "Política de privacidade do NoFilterGPT",
  },
  criteria: {
    title: "O que comparar antes de trocar",
    intro: "Cinco perguntas decidem.",
    models:
      "Modelos: um modelo da casa ou várias opções? Abliterado, totalmente sem censura, e dá para usar Claude, GPT e Gemini no mesmo lugar?",
    filter:
      "Filtro: o que é permitido no plano grátis, o que exige plano pago e se existe verificação de idade.",
    privacy:
      "Privacidade: onde ficam suas conversas, o que é registrado e se alguém treina modelos com elas.",
    price:
      "Preço: cota grátis, assinatura ou pagamento por uso. E o que acontece quando você chega ao limite.",
    api: "API: dá para chamar os mesmos modelos via código, e em qual formato?",
  },
  table: {
    title: "Todos, lado a lado",
  },
  us: {
    title: "{{appName}}: todo tipo de modelo num só chat",
    intro:
      "{{modelCount}} modelos de chat num só chat e num só saldo. Você escolhe o nível de filtro a cada mensagem.",
    models:
      "O catálogo atual tem {{totalModels}} modelos: {{modelCount}} de chat ({{uncensored}} sem censura, {{mainstream}} convencionais e {{open}} abertos) e {{mediaCount}} para imagens, vídeo, música, síntese de voz e transcrição. O {{ownModel}} é treinado com livros e documentos banidos da internet convencional, o que resulta num modelo com opiniões políticas contrárias.",
    switch:
      "Troque de modelo no meio da conversa. Pergunte a um modelo sem censura e depois confira a resposta com um modelo popular.",
    privacy:
      "Privacidade: chats anônimos ficam no armazenamento local do seu navegador, sem precisar de conta. Chats privados ficam salvos só na sua conta.",
    price:
      "Preço: {{guestCredits}} créditos grátis por mês sem conta, {{freeCredits}} com conta, {{maxCredits}} com a newsletter. Planos a partir de {{subPrice}} por mês. Pacotes de créditos complementam um plano ativo e nunca expiram.",
    api: "API: os mesmos modelos em endpoints compatíveis com OpenAI e Anthropic. Qualquer plano a partir de {{apiSubPrice}} por mês libera o acesso.",
    weak: "Onde somos mais fracos: não temos plano ilimitado com preço fixo. Toda mensagem custa créditos, e o preço depende do modelo que você escolhe.",
    hubLink:
      "IA sem censura: todos os modelos sem censura, com contexto e preço",
    ownLink: "Conhecer o {{ownModel}}",
  },
  list: {
    title: "As {{count}} alternativas, uma a uma",
    intro:
      "Das páginas de cada uma, conferidas em {{date}}. O que cada uma é, quais modelos tem, o que o filtro permite e o que acontece com suas conversas.",
    heading: "{{number}}. {{name}}: {{kind}}",
    models: "Modelos:",
    filter: "Filtro:",
    privacy: "Privacidade:",
    price: "Preço:",
    priceValue: "Plano grátis: {{free}}. Pago: {{plans}}.",
    pro: "Ponto forte:",
    con: "Porém:",
    forWho: "Escolha se:",
    versusLink: "{{appName}} vs {{name}}: comparativo completo",
    visit: "Visitar {{name}}",
  },
  privacy: {
    title: "Privacidade: leia a política, não o slogan",
    intro:
      "Sem logs é uma promessa forte. Veja o que cada lado coloca por escrito.",
    nfg: "NoFilterGPT: a página inicial diz que os chats não são guardados. A política de privacidade diz que endereços IP e dados de uso podem ser registrados e que o Cloudflare processa dados das requisições.",
    us: "No {{appName}}, chats anônimos ficam no armazenamento local do seu navegador, não nos nossos servidores. Limpe os dados do navegador e eles somem.",
    transit:
      "Todo modelo hospedado ainda vê o seu prompt. NoFilterGPT, Venice, nós: a mensagem precisa chegar ao servidor que roda o modelo. Só um modelo local mantém tudo na sua máquina.",
    callout:
      "Histórico no dispositivo tira suas conversas do servidor de uma empresa. Não as esconde do modelo que escreve as respostas.",
  },
  faq: {
    title: "Perguntas frequentes",
    best: {
      q: "Qual é a melhor alternativa ao NoFilterGPT?",
      a: "Depende do que te falta. Catálogo grande e histórico no dispositivo: Venice. Um modelo direto com visão de mundo própria: uncensored.ai. Pagamento por uso: NanoGPT. Privacidade total: LM Studio na sua própria máquina. Modelos sem censura, abertos e populares, mais mídia, num só chat e num só saldo: {{appName}}.",
    },
    free: {
      q: "Existe alternativa grátis ao NoFilterGPT?",
      a: "Sim. O FreedomGPT começa grátis e sem conta. O LM Studio é grátis no seu próprio hardware. O {{appName}} dá {{guestCredits}} créditos grátis por mês sem conta e {{freeCredits}} com conta, {{maxCredits}} com a newsletter, com modelos sem censura incluídos depois de uma confirmação única de 18+.",
    },
    models: {
      q: "Qual modelo o NoFilterGPT usa?",
      a: "A página inicial descreve um modelo próprio baseado na arquitetura GPT e não diz qual é o modelo de base. No {{appName}}, cada modelo tem sua própria página com o laboratório, a janela de contexto e o preço, então você sabe quem está respondendo.",
    },
    private: {
      q: "Qual alternativa é a mais privada?",
      a: "Um executor local como o LM Studio: o modelo roda no seu dispositivo e os prompts nunca saem dele. Entre as opções hospedadas, a Venice e o modo anônimo do {{appName}} guardam o histórico no seu navegador. Qualquer modelo hospedado ainda vê o prompt que responde.",
    },
    api: {
      q: "Qual alternativa tem API sem censura?",
      a: "Venice, NanoGPT, uncensored.ai, Gab AI e {{appName}} oferecem APIs compatíveis com OpenAI. O NoFilterGPT coloca a API no plano Professional. No {{appName}}, qualquer plano a partir de {{apiSubPrice}} por mês libera a API.",
    },
    account: {
      q: "Preciso de conta para testar?",
      a: "Não no {{appName}}: o chat anônimo funciona sem conta. Uma conta grátis guarda as conversas entre dispositivos e aumenta a cota grátis para {{freeCredits}} créditos por mês.",
    },
    chatgptLink: "Uma alternativa sem censura ao ChatGPT",
    kindsLink:
      "Abliterado, ajustado ou com visão de mundo própria: os três tipos",
  },
  cta: {
    title: "Escolha o modelo. Não só o filtro.",
    subtitle:
      "{{guestCredits}} créditos grátis por mês, sem precisar de conta. Comece no modo anônimo e teste qualquer modelo.",
    start: "Começar um chat anônimo",
    models: "Ver os modelos sem censura",
  },
};
