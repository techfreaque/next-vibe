import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  meta: {
    title: "API compatível com OpenAI e Anthropic | {{appName}}",
    description:
      "Compare o {{appName}} com o OpenRouter. Use seu SDK da OpenAI ou Anthropic numa só API: {{modelCount}} modelos de chat, {{mediaModelCount}} de mídia e IA sem censura.",
    category: "Guia para desenvolvedores",
    imageAlt: "{{appName}}: um endpoint de API para todos os modelos",
    keywords:
      "{{appName}}, alternativa ao OpenRouter, uma API para GPT Claude Gemini, API compatível com OpenAI, API compatível com OpenAI vários modelos, endpoint compatível com a API da Anthropic, Anthropic Messages API, Responses API, usar Claude Code com outros modelos, Codex CLI provedor personalizado, gateway de API para LLM, API de modelos sem censura, API de imagem compatível com OpenAI, API de texto para fala, API Whisper, API de geração de vídeo, API de geração de música",
  },
  hero: {
    backToBlog: "Voltar ao blog",
    category: "Guia para desenvolvedores",
    readTime: "11 min de leitura",
    title: "Uma chave de API. {{modelCount}} modelos. Três formatos.",
    subtitle:
      "Use Chat Completions, Responses ou Anthropic Messages com uma única chave do {{appName}}. Mantenha seu SDK, troque a base URL e a chave e confira o ID do modelo. A mesma chave também funciona com {{mediaModelCount}} modelos de mídia.",
  },
  intro: {
    lead: "GPT da OpenAI, Claude da Anthropic, Gemini do Google. Três SDKs, três chaves, três faturas, três dashboards. Ou pior: a ferramenta que você gosta só fala um formato, então só usa os modelos de um fornecedor.",
    p2: "O {{appName}} coloca {{modelCount}} modelos de chat de {{providerCount}} laboratórios atrás de uma chave e de um saldo de créditos. Chame no formato da OpenAI, no formato Responses ou no formato da Anthropic. Os mesmos modelos em todos os endpoints. Aqui está exatamente como funciona, quanto custa e quando ir direto ao fornecedor ou usar um roteador é a melhor escolha.",
    access:
      "Antes de tudo: a API exige uma conta paga. Ela vem com qualquer plano, a partir de {{subPrice}} por mês. Créditos grátis e bônus não contam.",
    accessLink: "Ver planos com acesso à API",
  },
  endpoints: {
    title: "Todos os endpoints, uma chave",
    intro:
      "Todo endpoint aceita a mesma chave e desconta do mesmo saldo. Os três formatos de chat servem os mesmos modelos.",
    chat: "POST /v1/chat/completions: OpenAI Chat Completions. Streaming via SSE terminando com data: [DONE], stream_options.include_usage, tool calling. O formato que quase todo cliente compatível com OpenAI fala.",
    responses:
      "POST /v1/responses: a OpenAI Responses API, o formato que o Codex CLI fala. Streaming e ferramentas. Sem estado: store é false e previous_response_id é rejeitado com 400, então envie o input completo a cada turno.",
    messages:
      "POST /v1/messages: a Anthropic Messages API. Streaming e uso de ferramentas. É com ela que o Claude Code e os SDKs da Anthropic conversam.",
    countTokens:
      "POST /v1/messages/count_tokens: não custa créditos. Uma estimativa local, sem chamar modelo, e não conta para os limites contra abuso. O Claude Code chama isso o tempo todo para dimensionar o contexto.",
    models:
      "GET /v1/models: todos os modelos que sua chave pode chamar agora, com tamanho de contexto, suporte a ferramentas e preços. Um único corpo de resposta que os SDKs da OpenAI e da Anthropic conseguem ler.",
    media:
      "Mídia no formato da OpenAI, {{mediaModelCount}} modelos: POST /v1/images/generations e /v1/images/edits, /v1/audio/speech, /v1/audio/transcriptions e /v1/audio/translations. Vídeo (POST /v1/videos) e música (POST /v1/music) rodam como jobs assíncronos: inicie, consulte, baixe. GET /v1/models marca cada modelo com a sua modalidade.",
    auth: "A autenticação funciona de dois jeitos, em todo endpoint. Authorization: Bearer sk-unb-... para clientes OpenAI e para o Claude Code com ANTHROPIC_AUTH_TOKEN. x-api-key: sk-unb-... para os SDKs da Anthropic. As chaves começam com sk-unb-, aparecem uma única vez e são guardadas só como hash. Crie em Configurações > Chaves de API, até 20 chaves ativas por conta.",
    baseUrlLabel: "Base URL",
    baseUrlNote:
      "Para SDKs da OpenAI e ferramentas no estilo OpenAI. O locale faz parte do caminho. Ele só define o idioma das mensagens de erro, e qualquer locale suportado funciona, mas ele precisa estar lá.",
    anthropicBaseUrlLabel: "Base URL da Anthropic",
    anthropicBaseUrlNote:
      "Para os SDKs da Anthropic e o Claude Code. A mesma URL sem /v1: eles mesmos acrescentam /v1/messages.",
  },
  switching: {
    title: "Como migrar do OpenRouter para o {{appName}}",
    intro:
      "Procurando uma alternativa ao OpenRouter? Os dois serviços aceitam requisições Chat Completions no estilo OpenAI. Você mantém seu SDK da OpenAI e só ajusta a configuração.",
    key: "Ative o acesso à API na sua conta do {{appName}} e crie uma nova chave de API nas Configurações.",
    baseUrl:
      "Aponte seu cliente OpenAI para a base URL com locale acima, incluindo /v1.",
    model:
      "Chame GET /v1/models na nova API e use um id retornado no campo model.",
    routing:
      "Revise as opções de roteamento específicas do OpenRouter antes de migrar. Teste no modelo escolhido os recursos que seu app usa, como streaming ou tool calls.",
    openrouterDocs: "Referência da API do OpenRouter",
  },
  samples: {
    title: "Código: seu SDK, nossa base URL",
    intro:
      "Nenhuma biblioteca nova. Os SDKs oficiais da OpenAI e da Anthropic funcionam como estão. Troque sk-unb-YOUR_KEY pela sua chave.",
    curl: {
      title: "curl",
      body: "O jeito mais rápido de provar que sua chave funciona. Um chat completion simples, nada para instalar.",
      caption: "Chat completions com curl",
    },
    openai: {
      title: "SDK Python da OpenAI",
      body: "Defina base_url e api_key no cliente e chame chat.completions.create como sempre. Qualquer modelo de GET /v1/models vai no campo model, inclusive Claude e Gemini.",
      caption: "Chat completions com o SDK da OpenAI",
      responses:
        "O mesmo cliente também fala a Responses API. Chame client.responses.create. Lembre que aqui ela é sem estado: envie a conversa inteira como input a cada turno.",
      responsesCaption: "Responses API com o SDK da OpenAI",
    },
    anthropic: {
      title: "SDK Python da Anthropic",
      body: "Defina base_url sem /v1 e sua chave como api_key, depois chame messages.create. Modelos de raciocínio colocam um bloco de thinking primeiro, então o exemplo imprime o bloco de texto, não o primeiro bloco.",
      caption: "Messages API com o SDK da Anthropic",
      countTokens:
        "Quer saber o tamanho antes de enviar? count_tokens retorna uma estimativa sem chamar nenhum modelo. Nenhum crédito gasto.",
      countTokensCaption: "Contar tokens com curl",
    },
    models: {
      title: "Listar os modelos",
      body: "GET /v1/models é a fonte da verdade. Mostra exatamente quais ids sua chave pode chamar, com tamanho de contexto, suporte a ferramentas e preço por token.",
      caption: "Listar modelos com curl",
    },
    media: {
      title: "Imagens, voz, vídeo, música",
      body: "Mesma chave, mesma base URL, formatos de mídia da OpenAI. Os clientes de imagem e áudio do SDK da OpenAI funcionam sem mudanças. Escolha em GET /v1/models um modelo com a modalidade certa.",
      imageCaption: "Gerar uma imagem com curl",
      async:
        "Vídeo e música levam minutos, então rodam como jobs. O POST responde na hora com um id. Consulte de graça e depois baixe o arquivo. Um job com falha não custa nada.",
      videoCaption: "Iniciar um job de vídeo",
      pollCaption: "Consultar e depois baixar o MP4",
    },
  },
  ids: {
    title: "IDs de modelo: os nossos ou os do fornecedor",
    intro:
      "Você não precisa reescrever configurações que já citam um modelo. Aceitamos as grafias mais comuns.",
    ours: "Nossos ids, como aparecem em GET /v1/models: claude-sonnet-5.5, gpt-6.1-sol, glm-5.3. Use esses quando começar do zero.",
    vendor:
      "As grafias dos fornecedores também funcionam. IDs da Anthropic com data (claude-sonnet-4-5-20250929 vira claude-sonnet-4.5), números de versão com hífen, sufixos -latest, o sufixo de contexto [1m] e ids com ponto como gpt-5.5.",
    prefix:
      "A API reconhece prefixos comuns de fornecedores, como anthropic/ e openai/, nos modelos suportados.",
    claudeFallback:
      "Só em /v1/messages: um id de Claude que sua conta não pode chamar, como os ids internos que o Claude Code envia nas chamadas em segundo plano, cai para o Claude mais novo da mesma família (Opus, Sonnet ou Haiku) que você pode chamar. O Claude Code funciona sem variáveis de ambiente extras. Qualquer outro id desconhecido retorna 404 model_not_found.",
  },
  tools: {
    title: "Use Claude Code e Codex CLI com outros modelos",
    intro:
      "Os dois se conectam direto. Sem proxy, sem camada de tradução, nada para instalar.",
    p1: "Todo snippet usa {{model}} por padrão. Ele passou em execuções reais do Claude Code e do Codex CLI, chama ferramentas de forma confiável e custa pouco por token de saída. Troque por qualquer id quando tudo estiver funcionando.",
    claudeCode:
      "Essa é a resposta completa para usar o Claude Code com outros modelos. ANTHROPIC_BASE_URL aponta para nós, ANTHROPIC_AUTH_TOKEN leva sua chave e as variáveis de modelo decidem o que roda. Troque o id do modelo por qualquer id de GET /v1/models: GPT, Gemini, Kimi, DeepSeek ou um modelo sem censura. CLAUDE_CODE_MAX_CONTEXT_TOKENS fica com a janela de contexto real desse modelo, então o Claude Code compacta no ponto certo.",
    codex:
      "O Codex CLI ganha um provedor de modelo personalizado com wire_api definido como responses. Ele fala a Responses API com a gente exatamente como fala com a OpenAI. Troque o modelo com -m.",
    others:
      "OpenCode, Continue, Aider e Cline também funcionam, todos testados. As configurações, os arquivos de config permanentes e as pegadinhas que encontramos estão no guia de ferramentas de código.",
    guideLink: "Configurar todas as ferramentas de código",
  },
  picks: {
    title: "Qual modelo para cada tarefa",
    intro:
      "Todos os modelos abaixo suportam tool calling. Clique num nome para ver preço e especificações, copie o id para o seu código.",
    frontier: {
      title: "Fronteira: o código e o raciocínio mais difíceis",
      body: "Refatorações grandes, bases de código desconhecidas, cadeias longas de raciocínio. Preço maior por token, menos caminhos errados.",
    },
    cheap: {
      title: "Baratos e rápidos: loops, volume, chamadas em segundo plano",
      body: "Loops de agentes que enviam prompts grandes, jobs em lote, classificação, as chamadas em segundo plano que as ferramentas de código disparam o dia todo. Uma fração do preço dos modelos de fronteira.",
    },
    uncensored: {
      title: "Sem censura: sem o reflexo de recusar",
      body: "GLM 5.3 Uncensored e Qwen 3.6 Plus Uncensored são modelos mainstream com as recusas removidas. O UncensoredLM v1.2 é diferente: treinado com livros e documentos banidos da internet mainstream, não só um modelo despido de travas. Mesma API, mesmas ferramentas.",
    },
    compare:
      "Na dúvida entre dois? As páginas de comparação colocam dois modelos lado a lado.",
    compareLink: "{{a}} vs {{b}}",
    allModels: "Todos os {{modelCount}} modelos",
  },
  billing: {
    title: "Quanto custa",
    intro: "Créditos, cobrados por token. Sem taxa por usuário.",
    price:
      "A maioria dos modelos cobra o preço por token listado mais a nossa margem. Tokens de entrada em cache são cobrados pelo preço de cache do modelo. Modelos servidos pelo OpenRouter cobram o custo real que o OpenRouter cobrou pela chamada, mais a mesma margem.",
    reported:
      "Toda resposta informa usage.credits_charged. Você nunca precisa adivinhar quanto uma chamada custou.",
    preflight:
      "Antes de uma chamada rodar, seu saldo é comparado com uma estimativa do pior caso. Se não for suficiente, você recebe HTTP 402 insufficient_credits: nada roda, nada é cobrado.",
    abort:
      "Streaming: feche a conexão e a geração para. Você paga só pelo que rodou. O mesmo vale se o provedor falhar no meio do stream.",
    chat: "Chat e API cobram do mesmo jeito. O OpenRouter distribui um modelo entre vários hosts, e alguns cobram mais que o mais barato que listamos. Por isso, nesses modelos o preço listado é uma estimativa, e usage.credits_charged é o número real. Se o OpenRouter não informar custo para uma chamada, ela é cobrada pelo preço listado.",
    media:
      "Mídia é cobrada do mesmo jeito: o custo real do provedor mais a nossa margem quando o provedor informa, ou o preço listado por modelo nos outros casos. Imagens por imagem, voz por caractere, transcrição por segundo de áudio, vídeo e música quando o arquivo fica pronto.",
    paid: "O mesmo saldo de créditos do app de chat. A API em si exige uma conta paga: qualquer plano. Créditos grátis não liberam o acesso.",
    sub: "Planos mensais: quatro tamanhos, a partir de {{subCredits}} créditos por {{subPrice}}.",
    pack: "Pacotes de créditos: uma recarga para assinantes, {{packCredits}} créditos por {{packPrice}}. Nunca expiram. Aceitamos agora: {{payment}}.",
    link: "Ver planos e preços",
  },
  versus: {
    title: "Direto, com um roteador ou com a gente?",
    intro: "Três opções honestas. Cada uma é a certa para alguém.",
    direct: {
      title: "Direto com OpenAI, Anthropic ou Google",
      body: "Os recursos oficiais mais novos chegam lá primeiro. Sem margem de intermediário. Um só conjunto de termos para ler. Se você só usa modelos de um fornecedor, vá direto.",
    },
    router: {
      title: "Um agregador como o OpenRouter",
      body: "O OpenRouter oferece uma API multimodelo com escolha de provedor e fallbacks. Ele também atende parte das nossas requisições de modelos na origem.",
    },
    here: {
      title: "{{appName}}",
      body: "Uma chave para três formatos: chat completions, Responses e Anthropic Messages com count_tokens. Claude Code e Codex CLI se conectam sem proxy. Modelos sem censura ficam ao lado dos mainstream, atrás de uma confirmação única de 18+. O mesmo saldo paga o app de chat e a API, com créditos da assinatura ou de pacotes. E o {{appName}} é open source e pode ser auto-hospedado.",
    },
    verdict:
      "Compare o catálogo de modelos e os recursos de roteamento de que você depende. Se você quer modelos sem censura na API e um app de chat no mesmo saldo de créditos, veja o que sua chave do {{appName}} pode chamar.",
  },
  limits: {
    title: "Limites que você precisa conhecer",
    intro: "Sem surpresas em produção. Estes são os limites rígidos.",
    stateless:
      "Sem estado. A Responses API roda com store definido como false e rejeita previous_response_id. Envie o histórico completo a cada turno. Isso vale para todos os endpoints.",
    maxTokens:
      "Sem limite de saída nosso: cada requisição pode ir até o limite de saída completo do modelo.",
    rateLimit:
      "Sem rate limit fixo. O uso é cobrado por requisição dos seus créditos, com uma proteção generosa contra abuso. Erros 429 dos provedores passam adiante com o cabeçalho Retry-After.",
    countTokens:
      "count_tokens é uma estimativa, não o tokenizador exato do provedor. Bom para dimensionar o contexto, não para fazer contas de cobrança.",
    tools:
      "Tool calls só funcionam em modelos que as suportam. Caso contrário, você recebe 400 tools_not_supported. GET /v1/models mostra supports_tools para cada modelo.",
    consent:
      "Modelos sem censura exigem uma confirmação única de 18+ na página de chaves de API. Sem ela, você recebe 403 uncensored_consent_required, e nada é cobrado.",
    localeUrl:
      "Os dois erros clássicos de configuração, ambos um 404. Primeiro: tirar o locale do caminho. A base URL é /api/<locale>/v1, não /api/v1. Segundo: manter /v1 na base URL da Anthropic. O Claude Code e os SDKs da Anthropic acrescentam /v1/messages sozinhos, então /v1 duas vezes significa que nada é encontrado.",
  },
  privacy: {
    title: "O que acontece com seus prompts",
    intro: "Resumindo: guardamos a cobrança, não a conversa.",
    noStore:
      "A API não salva nenhuma conversa e não cria threads. O que fica do nosso lado é o registro de cobrança: qual modelo, quantos créditos.",
    upstream:
      "Seu prompt vai para o provedor que serve o modelo. Os termos dele valem para o que ele recebe.",
    incognito:
      "No app de chat, os chats anônimos ficam só no armazenamento local do seu navegador, não nos nossos servidores.",
    selfHost:
      "Quer controle total? O {{appName}} é open source (MIT e GPL v3). Rode sua própria instância com suas próprias chaves de provedor e pague os provedores direto.",
    selfHostLink: "Auto-hospedar",
  },
  faq: {
    title: "Perguntas frequentes",
    openrouter: {
      q: "O {{appName}} é uma alternativa ao OpenRouter?",
      a: "O {{appName}} oferece uma única chave para Chat Completions, Responses e Anthropic Messages. Você pode chamar modelos sem censura depois da confirmação de 18+ e usar o mesmo saldo de créditos no chat e na API. Parte das requisições é atendida pelo OpenRouter na origem.",
    },
    openrouterModels: {
      q: "Posso manter meus IDs de modelo do OpenRouter ao migrar?",
      a: "Alguns IDs com prefixo de provedor funcionam quando o modelo correspondente está disponível. Use GET /v1/models para conferir a disponibilidade e copie o id exato retornado pela nova API.",
    },
    claudeCode: {
      q: "Posso usar o Claude Code com modelos que não são Claude?",
      a: "Sim. Defina ANTHROPIC_BASE_URL como a base URL da Anthropic no {{appName}}, coloque sua chave em ANTHROPIC_AUTH_TOKEN e escolha qualquer id de modelo de GET /v1/models. GPT, Gemini, GLM, Kimi, DeepSeek e os modelos sem censura rodam no Claude Code desse jeito.",
    },
    sdk: {
      q: "Preciso de um SDK novo?",
      a: "Use o SDK oficial da OpenAI ou da Anthropic. Defina a base URL desse SDK, adicione sua chave de API e escolha um ID de modelo disponível.",
    },
    free: {
      q: "Existe plano grátis para a API?",
      a: "Não. O app de chat tem créditos grátis, a API não. Ela exige um plano, a partir de {{subCredits}} créditos por mês por {{subPrice}}. Assinantes podem recarregar com pacotes de créditos ({{packCredits}} créditos por {{packPrice}}) que nunca expiram.",
    },
    pricing: {
      q: "O preço listado é o que eu pago?",
      a: "Na maioria dos modelos, sim: o preço por token listado mais a nossa margem. Modelos servidos pelo OpenRouter cobram o custo real que o OpenRouter cobrou pela chamada, mais a mesma margem, tanto no app de chat quanto na API. Nesses, o preço listado é uma estimativa. Toda resposta informa o valor exato em usage.credits_charged.",
    },
    models: {
      q: "Quais modelos posso chamar?",
      a: "{{modelCount}} modelos de chat agora: Claude, GPT, Gemini, DeepSeek, Kimi, GLM, Qwen e modelos sem censura. Mais {{mediaModelCount}} modelos de imagem, vídeo, música, voz e transcrição. GET /v1/models lista exatamente o que sua chave pode chamar, com preços.",
    },
    data: {
      q: "O {{appName}} armazena meus prompts?",
      a: "Pela API, não. Nenhuma conversa é armazenada, só o registro de cobrança: modelo e créditos cobrados. O provedor que serve o modelo vê o prompt, sob os termos dele.",
    },
    docsLink: "Ler a referência completa da API",
    pricingLink: "Ver planos e preços",
  },
  partners: {
    body: "Cria ferramentas ou conteúdo para desenvolvedores? O programa de parceiros do {{appName}} te paga uma parte recorrente de cada pagamento que você indicar.",
    link: "Entrar no programa de parceiros",
  },
  cta: {
    title: "Uma chave. Todos os modelos. Comece agora.",
    subtitle:
      "Crie uma chave, troque uma base URL, mantenha seu SDK. A documentação da API cobre todos os endpoints, campos e códigos de erro.",
    key: "Criar uma chave de API",
    docs: "Ler a documentação da API",
  },
};
