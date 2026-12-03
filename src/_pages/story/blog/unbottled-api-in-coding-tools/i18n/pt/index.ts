import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  meta: {
    title: "Codex CLI e Claude Code com todo modelo: API {{appName}}",
    description:
      "Codex CLI, Claude Code, OpenCode, Continue, Aider e Cline com uma chave {{appName}}. Claude, GPT, DeepSeek, GLM e modelos sem censura. Uma base URL.",
    category: "Guia para devs",
    imageAlt: "API do {{appName}} dentro de ferramentas de código",
    keywords:
      "{{appName}}, Codex CLI, Claude Code, OpenCode, Continue, Aider, Cline, API compatível com OpenAI, Responses API, Anthropic Messages API, agente de código, modelos sem censura, provedor personalizado",
  },
  hero: {
    backToBlog: "Voltar ao blog",
    category: "Guia para devs",
    readTime: "8 min de leitura",
    title: "Uma chave. Todos os modelos. Codex e Claude Code inclusos.",
    subtitle:
      "Codex CLI e Claude Code agora se conectam direto ao {{appName}}, ao lado de OpenCode, Continue, Aider e Cline. Uma base URL, uma chave, um comando por ferramenta.",
  },
  intro: {
    lead: "Seu agente de código está preso aos modelos de um único fornecedor. Quer uma segunda opinião de outro laboratório, um modelo mais barato para o trabalho braçal ou um modelo que não recusa? Isso significa outra conta, outra chave, outra fatura.",
    p2: "O {{appName}} fala os três formatos que os agentes de código usam: chat completions da OpenAI, a OpenAI Responses API e a Anthropic Messages API. Nada para instalar no meio. Aponte a ferramenta para nós uma vez e alterne entre Claude, GPT, DeepSeek, GLM, Kimi, Qwen e os modelos sem censura mudando um único id de modelo.",
    access:
      "Antes de começar: a API exige uma conta paga. Ela vem com qualquer plano, a partir de {{subPrice}} por mês. Créditos grátis e bônus não contam.",
    accessLink: "Ver planos com acesso à API",
  },
  why: {
    title: "Por que vale a pena",
    oneKey:
      "Uma chave, um saldo. Sem contas separadas na Anthropic, OpenAI, DeepSeek, Moonshot e Z.ai.",
    uncensored:
      "Modelos sem censura no seu editor. Pesquisa de segurança, prompts de red-team, ferramentas de ficção, dados que disparam os filtros dos modelos populares. Quem escolhe o nível de filtro é você, não o fornecedor.",
    switch:
      "O modelo certo para cada tarefa. Um modelo de ponta para a refatoração difícil, um modelo flash para renomear e montar testes. Mesma configuração, id diferente.",
    billing:
      "Os mesmos créditos do app de chat, os mesmos preços. Cada resposta informa quanto custou.",
  },
  setup: {
    title: "Pegue uma chave e uma base URL",
    intro:
      "Dois valores. Todas as ferramentas abaixo precisam exatamente deles.",
    p1: "Crie uma chave em Configurações > Chaves de API. Ela começa com sk-unb- e aparece uma única vez.",
    shortcut:
      "Caminho mais rápido: logo depois de criar a chave, a página de chaves de API mostra todos os blocos abaixo com a sua chave já preenchida. Escolha a ferramenta, copie e rode.",
    baseUrlLabel: "Base URL",
    baseUrlNote:
      "Para ferramentas no estilo OpenAI: Codex, OpenCode, Continue, Aider, Cline. O idioma no caminho só muda o idioma das mensagens de erro.",
    anthropicBaseUrlLabel: "Base URL da Anthropic",
    anthropicBaseUrlNote:
      "Para o Claude Code e os SDKs da Anthropic. A mesma URL sem /v1: eles mesmos adicionam /v1/messages.",
    p2: "Guarde a chave numa variável de ambiente, nunca num arquivo que vai para o commit. A chamada curl prova que a chave funciona e lista todos os ids de modelo que sua conta pode chamar, com tamanho de contexto, suporte a ferramentas e preço em créditos.",
  },
  compat: {
    title: "Toda ferramenta se conecta direto",
    intro:
      "Agentes de código falam três formatos de comunicação diferentes. Atendemos os três, com a mesma chave e os mesmos modelos.",
    codex: "Codex CLI: OpenAI Responses API.",
    claudeCode: "Claude Code: Anthropic Messages API.",
    chat: "OpenCode, Continue, Aider, Cline: chat completions da OpenAI.",
    other:
      "Qualquer outra ferramenta com um campo de base URL funciona do mesmo jeito: base URL, chave, id do modelo.",
  },
  wire: {
    responses: "Responses API",
    messages: "Messages API",
    chat: "Chat completions",
  },
  codex: {
    intro:
      "O agente de terminal da OpenAI. Lê seu repositório, roda comandos, edita arquivos.",
    p1: "O Codex fala a Responses API, e nós também. O comando único define o provedor inline: nada para editar, nada para instalar. Para o uso diário, adicione a configuração uma vez e inicie o Codex com o perfil.",
    p2: 'Troque de modelo com -m ou com a linha model no perfil. Mantenha wire_api = "responses": o Codex atual não aceita outra coisa.',
  },
  claudeCode: {
    intro:
      "O agente de terminal da Anthropic. Planeja, edita, roda testes e cria subagentes.",
    p1: "O Claude Code lê o gateway de variáveis de ambiente. ANTHROPIC_BASE_URL é a base URL sem /v1. ANTHROPIC_MODEL define o modelo principal. Os padrões OPUS e SONNET cobrem o seletor de modelos e o modo de planejamento, o padrão HAIKU leva tarefas de fundo, como títulos de sessão, para um modelo barato, e CLAUDE_CODE_SUBAGENT_MODEL cobre os subagentes. CLAUDE_CODE_MAX_CONTEXT_TOKENS informa ao Claude Code o tamanho real do contexto de um modelo que não é Claude, para ele compactar no ponto certo.",
    p2: "Quer o próprio Claude? Tire as linhas de modelo. O Claude Code pede os ids de Claude de sempre, e nós os encaminhamos para o nosso modelo Claude correspondente, cobrado em créditos.",
    p3: "O Claude Code envia um system prompt grande, mais de 30 mil tokens de entrada mesmo para uma tarefa trivial. Um modelo padrão barato mantém isso acessível.",
  },
  opencode: {
    intro:
      "Agente de terminal de código aberto, com TUI e modo de execução headless.",
    p1: "Salve a configuração como opencode.json no seu projeto, ou como ~/.config/opencode/opencode.json para todos os projetos. A chave fica no seu ambiente. Adicione qualquer id de GET /v1/models ao mapa models e escolha um com /models na TUI.",
    gotcha:
      "Atualize o OpenCode primeiro. Builds antigas 1.0.x puxam o pacote @ai-sdk/openai-compatible mais novo e quebram depois da primeira chamada de ferramenta com DecimalError: Invalid argument. A 1.19.5 roda a mesma configuração sem erros.",
  },
  continue: {
    intro: "Assistente de código para VS Code e JetBrains, além da CLI cn.",
    p1: "secrets.UNBOTTLED_API_KEY é lido do seu ambiente. Adicione -p com um prompt para uma execução headless. A extensão da IDE lê ~/.continue/config.yaml: coloque a mesma entrada de modelo lá.",
  },
  aider: {
    intro: "Programação em par no seu terminal, com commits inclusos.",
    p1: "Um comando, sem arquivo de configuração. O Aider quer openai/ na frente do id do modelo e remove isso antes de nos chamar. --edit-format diff mantém as edições pequenas; sem ele, o Aider volta a reenviar arquivos inteiros para ids de modelo que não conhece. Informe os arquivos a editar na linha de comando, como sempre no Aider.",
  },
  cline: {
    intro: "Agente de código autônomo, no VS Code e como CLI.",
    p1: "Dois comandos com a CLI do Cline: salve o provedor uma vez e depois rode cline. Base URL, chave e id do modelo são os mesmos três valores de sempre.",
  },
  models: {
    title: "Qual modelo para qual trabalho",
    intro:
      "Todos estes chamam ferramentas, que é do que os agentes precisam. Os ids são o que vai na sua configuração.",
    strong: {
      title: "Problemas difíceis",
      body: "Grandes refatorações, bases de código desconhecidas, depuração em várias etapas. Preço em créditos mais alto, menos caminhos errados.",
    },
    cheap: {
      title: "Barato e rápido",
      body: "Renomeações, testes, boilerplate, tarefas de fundo. Uma fração do preço de um modelo de ponta. Bom padrão para agentes que mandam prompts grandes.",
    },
    uncensored: {
      title: "Sem censura",
      body: "O mesmo fluxo de agente, sem o reflexo de recusar. Análise de exploits, ferramentas de red-team, pipelines de ficção adulta, scrapers sobre os quais outros modelos te dão sermão. A responsabilidade pelo que você constrói continua sendo sua.",
    },
    listNote:
      "Os ids mudam conforme os modelos são substituídos. GET /v1/models é a fonte da verdade: se um id não aparece para a sua chave, a API retorna 404 model_not_found. O único mapeamento é para o Claude Code: os ids de Claude embutidos nele vão para o nosso Claude mais novo da mesma família.",
  },
  gotchas: {
    title: "Armadilhas em que caímos",
    intro: "Para você não cair.",
    localeUrl:
      "Copie a base URL exatamente, com /api/<locale>/v1. Sem o locale, você recebe um redirecionamento que alguns clientes ignoram. Sem /api, você recebe uma página HTML em vez de JSON.",
    anthropicUrl:
      "O Claude Code recebe a base URL sem /v1. Com /v1, ele chama /v1/v1/messages e recebe um 404.",
    modelId:
      "Use o id exato de GET /v1/models, como {{model}}. O Aider quer openai/ na frente. Os ids de Claude embutidos no Claude Code são mapeados para você ao nosso Claude mais novo da mesma família. Qualquer outro id desconhecido retorna 404 model_not_found.",
    paid: "HTTP 402 com paid_plan_required significa que a conta ainda não tem plano nem compra de créditos. Qualquer plano resolve.",
    tools:
      "Um modelo sem suporte a ferramentas retorna 400 tools_not_supported quando o agente envia ferramentas. Confira supports_tools em GET /v1/models.",
    rateLimit:
      "Sem limite de taxa fixo. O uso é cobrado por requisição dos seus créditos, com uma proteção generosa contra loops descontrolados. Os 429 do provedor são repassados com o header Retry-After, para o seu agente esperar e tentar de novo.",
  },
  cta: {
    title: "Conectado com um comando.",
    subtitle:
      "Crie uma chave, copie o bloco da sua ferramenta e escolha um modelo. A documentação da API cobre cada endpoint, campo, código de erro e detalhe de streaming.",
    key: "Criar uma chave de API",
    docs: "Ler a documentação da API",
  },
};
