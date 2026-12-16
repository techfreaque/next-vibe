import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  meta: {
    title: "{{appName}}: chat de IA sem censura grátis e sem cadastro",
    description:
      "Abra o {{appName}} como visitante, escolha um modelo sem censura e comece a conversar. Veja como funcionam os créditos e onde o chat anônimo fica salvo.",
    category: "Guia",
    imageAlt: "Chat de IA sem censura que começa sem formulário de cadastro",
    keywords:
      "chat de IA sem censura sem cadastro, chat de IA sem cadastro, chat de IA sem conta, chat de IA anônimo, chat de IA sem login, chat de IA privado, chat de IA grátis sem registro, chat de IA anônimo no navegador, chatbot de IA sem e-mail, {{appName}}",
  },
  hero: {
    backToBlog: "Voltar ao blog",
    category: "Guia",
    readTime: "6 min de leitura",
    title: "Use o {{appName}} sem se cadastrar",
    subtitle:
      "{{guestCredits}} créditos grátis por mês para visitantes, {{modelCount}} modelos de chat, {{uncensored}} deles sem censura, e histórico anônimo guardado no seu navegador.",
  },
  intro: {
    lead: "Abra o {{appName}} e digite. Sem e-mail, sem telefone, sem cartão. Visitantes ganham {{guestCredits}} créditos grátis por mês para usar em todos os {{modelCount}} modelos de chat, {{uncensored}} deles sem censura depois de uma confirmação única de 18+. O histórico anônimo fica no seu navegador. Existem dois tipos de sem censura: modelos populares com as recusas removidas, e o UncensoredLM, treinado com livros e documentos banidos da internet convencional.",
    p2: "A seguir: créditos de visitante, conta grátis e planos pagos lidos ao vivo da nossa configuração, os modelos iniciais mais baratos por nível de conteúdo, o que anônimo significa de verdade aqui e quando vale a pena criar conta.",
  },
  tiers: {
    title: "Sem cadastro, conta grátis ou plano pago",
    intro:
      "Créditos e planos lidos ao vivo da nossa configuração de preços. Comece como visitante. Crie conta quando quiser mais créditos ou histórico sincronizado, e escolha um plano quando quiser chaves de API.",
    colTier: "Nível",
    colPrice: "Preço",
    colCredits: "Créditos / mês",
    colSignup: "Cadastro",
    colHistory: "Histórico",
    colApi: "Acesso à API",
    guestName: "Visitante",
    freeAccountName: "Conta grátis",
    free: "Grátis",
    noSignup: "Sem cadastro",
    emailOnly: "E-mail",
    browserOnly: "Só no navegador",
    syncedOrBrowser: "Sincronizado ou anônimo",
    chatOnly: "Não incluso",
    apiIncluded: "Incluso",
    perMonth: "{{price}} / mês",
    freeAccountCredits: "{{freeCredits}} ({{maxCredits}} com newsletter)",
  },
  guest: {
    title: "O que você ganha sem conta",
    intro:
      "Sem cadastro não quer dizer demonstração. É o produto real, com limite de uso.",
    credits:
      "{{guestCredits}} créditos grátis todo mês, sem conta e sem cartão. O saldo renova mensalmente.",
    models:
      "Todos os {{modelCount}} modelos de chat de {{labCount}} laboratórios: populares, abertos e sem censura, num único seletor de modelos.",
    uncensored:
      "Os {{uncensored}} modelos sem censura também, depois de uma confirmação única de 18+.",
    media:
      "Geração de imagem, vídeo, música e voz com os mesmos créditos: {{imageModels}} modelos de imagem, {{videoModels}} modelos de vídeo.",
    mediaLink: "Criar imagens, vídeos e músicas",
  },
  starters: {
    title: "Os modelos mais baratos para começar",
    intro:
      "Os dois modelos de texto mais baratos de cada nível, lidos do nosso registro. Barato não quer dizer fraco: são os que fazem {{guestCredits}} créditos renderem mais.",
    footnote:
      "Por mensagem significa uma troca de referência na rota mais barata. No {{cheapestModel}}, {{guestCredits}} créditos de visitante cobrem cerca de {{guestMessages}} mensagens curtas. Conversas e respostas longas custam mais.",
  },
  table: {
    model: "Modelo",
    context: "Contexto",
    price: "Por mensagem",
    chat: "Testar",
    chatLink: "Conversar com {{model}}",
  },
  anonymous: {
    title: "O que anônimo significa aqui, e o que não significa",
    intro:
      "Privado não é invisível. Esta é a versão honesta, sem prometer nada que a nossa política de privacidade não diga.",
    yesTitle: "O que fica com você",
    noEmail:
      "Sem nome, sem e-mail, sem telefone. Não precisamos de nada disso para responder.",
    incognito:
      "Conversas anônimas ficam guardadas no seu navegador, não nos nossos servidores. Limpe os dados do navegador e o histórico some.",
    trackers:
      "Sem rastreadores de terceiros, sem pixels de anúncio, sem fingerprinting. Um cookie próprio diz ao nosso servidor com qual navegador ele está falando.",
    noTitle: "O que ainda vê a sua mensagem",
    provider:
      "O provedor de IA: cada mensagem passa pelo nosso servidor até a empresa que roda o modelo, que vê o prompt para responder. Toda IA hospedada funciona assim.",
    media:
      "Mídia gerada: imagens, áudio e vídeo criados sem conta ficam nos nossos servidores para você ver e baixar, e são apagados automaticamente depois de 4 meses se você nunca criar conta.",
    network:
      "A rede: como qualquer site, nosso servidor vê a conexão que o seu navegador faz. Uma VPN também esconde o seu endereço de nós.",
    callout:
      "Precisa de um prompt que nunca saia da sua máquina? Nenhum chat hospedado pode prometer isso. Rode um modelo localmente ou hospede você mesmo.",
    policyLink: "Ler a política de privacidade",
  },
  steps: {
    title: "Do zero a uma resposta em menos de um minuto",
    intro: "Quatro passos. Nenhum deles é um formulário.",
    open: {
      title: "Abra um chat anônimo",
      body: "Um clique de qualquer página. Nenhuma tela de conta no caminho.",
    },
    pick: {
      title: "Escolha um modelo",
      body: "Comece com um barato e troque quando quiser. O chat mantém o histórico quando você muda de modelo.",
    },
    confirm: {
      title: "Confirme 18+ se for usar sem censura",
      body: "Modelos sem censura pedem uma vez a confirmação de 18+ e o aceite dos termos. Modelos populares e abertos não pedem nada.",
    },
    ask: {
      title: "Pergunte",
      body: "{{guestCredits}} créditos por mês. Quando acabarem, espere o próximo mês ou crie uma conta grátis.",
    },
  },
  account: {
    title: "Quando vale a pena criar uma conta grátis",
    intro: "Nunca é obrigatório. Às vezes ajuda.",
    credits:
      "Até {{freeCredits}} créditos grátis por mês com e-mail verificado, em vez de {{guestCredits}}.",
    newsletter:
      "Confirme a newsletter e o total mensal sobe para {{maxCredits}}: um bônus de {{newsletterBonus}} créditos por cima.",
    sync: "Conversas salvas nas suas pastas privadas, em todo dispositivo em que você entrar.",
    control:
      "Exporte todos os seus dados em JSON ou exclua sua conta nas Configurações. A exclusão apaga seus dados pessoais.",
    plans:
      "Planos a partir de {{subPrice}} por mês quando os créditos grátis não bastam.",
  },
  stricter: {
    title: "Precisa de mais privacidade?",
    intro: "Escolha a configuração que combina com o risco.",
    selfHost:
      "Hospede o {{appName}} você mesmo: seu servidor, seus logs, suas regras",
    local: "Rode um modelo sem censura localmente, ou online sem GPU",
    venice: "Alternativas ao Venice AI, comparadas em privacidade",
  },
  faq: {
    startGuest: {
      q: "Como começo uma conversa no {{appName}} sem conta?",
      a: "Abra um chat anônimo, selecione um modelo e envie uma mensagem. Se escolher um modelo sem censura, confirme que tem pelo menos 18 anos quando solicitado. O histórico anônimo fica no navegador que está usando.",
    },
    title: "Perguntas frequentes",
    exists: {
      q: "Existe chat de IA sem cadastro?",
      a: "Sim. No {{appName}} você abre um chat e digita, sem conta e sem e-mail. Visitantes ganham {{guestCredits}} créditos grátis por mês em todos os {{modelCount}} modelos de chat.",
    },
    anonymous: {
      q: "Um chat de IA sem conta é anônimo de verdade?",
      a: "Anônimo para nós no sentido de que nunca perguntamos quem você é, e o histórico anônimo fica no seu navegador. Não é invisível: o provedor de IA vê cada prompt para responder, e nosso servidor vê sua conexão como qualquer site.",
    },
    free: {
      q: "É grátis?",
      a: "{{guestCredits}} créditos por mês são grátis sem conta, e até {{freeCredits}} com uma conta grátis verificada. Até onde eles vão depende do modelo: o mais barato, {{cheapestModel}}, custa {{cheapestPrice}} por mensagem.",
    },
    uncensored: {
      q: "Posso usar IA sem censura sem criar conta?",
      a: "Sim. Todos os {{uncensored}} modelos sem censura funcionam sem conta depois de uma confirmação única de 18+.",
    },
    saved: {
      q: "Minhas conversas ficam salvas?",
      a: "Conversas anônimas ficam salvas só no seu navegador, então você pode voltar a elas no mesmo dispositivo. Limpe os dados do navegador e elas somem. Com uma conta, você também pode salvar conversas em pastas privadas que sincronizam entre dispositivos.",
    },
    runOut: {
      q: "O que acontece quando meus créditos grátis acabam?",
      a: "Espere o saldo do próximo mês, ou crie uma conta grátis e verifique seu e-mail para ter até {{freeCredits}} créditos por mês. Os créditos que você já gastou como visitante naquele mês contam para esse total.",
    },
    chatLink: "Modelos de IA sem censura no navegador, com preço por mensagem",
    abliteratedLink: "Modelos abliterados online: teste no navegador",
    apiLink: "API de IA sem censura: compatível com OpenAI e Anthropic",
    imageLink:
      "Gerador de imagens com IA sem censura: modelos e preços ao vivo",
    faqLink: "Perguntas frequentes sobre IA sem censura: respostas diretas",
    chatgptLink: "Uma alternativa ao ChatGPT com modelos sem censura",
  },
  cta: {
    title: "Sem formulário. É só perguntar.",
    subtitle:
      "{{guestCredits}} créditos grátis por mês, todos os modelos, modo anônimo por padrão.",
    start: "Começar um chat anônimo",
    models: "Comparar todos os modelos",
  },
};
