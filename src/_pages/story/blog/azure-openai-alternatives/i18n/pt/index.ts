import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  meta: {
    title: "Alternativas sem censura ao Azure OpenAI | {{appName}}",
    description:
      "O Azure filtra todo modelo e veta chatbots eróticos e românticos mesmo com filtro desligado. Compare {{appName}}, OpenRouter, Venice e APIs abliteradas.",
    category: "Guia para devs",
    imageAlt: "Alternativas sem censura ao Azure OpenAI, comparadas",
    keywords:
      "alternativa ao Azure OpenAI sem censura, alternativa ao Azure OpenAI, desativar filtro de conteúdo do Azure OpenAI, Azure OpenAI sem censura de conteúdo, filtragem de conteúdo modificada do Azure, sair do monitoramento de abuso do Azure, Azure OpenAI NSFW, API de LLM sem censura, API de modelo abliterado, {{appName}}",
  },
  hero: {
    backToBlog: "Voltar ao blog",
    category: "Guia para devs",
    readTime: "10 min de leitura",
    title: "Alternativas sem censura ao Azure OpenAI",
    subtitle:
      "Os filtros do Azure, a aprovação exigida e o Código de Conduta, lidos na fonte. Depois, {{count}} alternativas, com honestidade sobre onde cada uma ganha. Verificado em {{date}}.",
  },
  intro: {
    lead: "O Azure OpenAI filtra todo modelo por padrão. Desligar o filtro exige uma solicitação aprovada. E mesmo com aprovação, o Código de Conduta continua proibindo chatbots eróticos e românticos.",
    p2: "Se o seu produto é ficção, roleplay, companheiros virtuais, red-teaming ou simplesmente respostas diretas, isso é um muro, não uma configuração. Veja exatamente o que o Azure permite, o que colocar no lugar e a mudança de código para levar um cliente Azure OpenAI para o {{appName}}.",
  },
  azure: {
    title: "O que o Azure realmente filtra",
    intro: "Direto da documentação e das políticas da própria Microsoft.",
    defaults:
      "Ativo por padrão: o Microsoft Foundry aplica configurações de segurança padrão a todo modelo, exceto o Whisper. Por conta própria, você só consegue afrouxar até High.",
    approval:
      "Desligado só com aprovação: as opções No filters e Annotate only exigem aprovação para filtragem de conteúdo modificada. Só podem solicitar clientes gerenciados por uma equipe de contas da Microsoft ou inscritos num programa elegível.",
    conduct:
      "Desligado não é permissão: o Código de Conduta proíbe conteúdo sexualmente explícito, incluindo conteúdo sexualmente sugestivo e conteúdo de fetiche, e proíbe chatbots eróticos, românticos ou usados para fins eróticos ou românticos. Violência gráfica, gore e discurso de ódio também são proibidos.",
    monitoring:
      "Monitoramento de abuso: prompts e respostas sinalizados vão para revisão automática por padrão, e para funcionários da Microsoft quando necessário. Os dados ficam num repositório de monitoramento de abuso na região geográfica do seu recurso.",
    sunset:
      "Fim da exceção: o changelog da Microsoft de 17 de novembro de 2026 diz que o Modified Abuse Monitoring deixará de estar disponível para modelos lançados a partir de 1º de novembro de 2026, numa data ainda a ser anunciada.",
    models:
      "Nenhum modelo sem censura: não encontramos nenhum modelo abliterado ou sem censura no catálogo. Há modelos DeepSeek e Llama na lista, nenhum deles abliterado.",
    callout:
      "Resumindo: no Azure, um app de ficção adulta ou de companheiro virtual viola o Código de Conduta, não importa o que digam suas configurações de filtro.",
  },
  rules: {
    title: "Azure, Bedrock, Vertex e Together: o que desligar quer dizer",
    intro:
      "Todo hyperscaler deixa você baixar um filtro em algum lugar. Nenhum muda a política de uso, e nenhum oferece pesos sem censura.",
  },
  us: {
    title: "{{appName}}: modelos sem censura numa API OpenAI e Anthropic",
    intro:
      "{{modelCount}} modelos de chat com uma única chave, {{uncensored}} deles sem censura. Zero censura da plataforma por cima do modelo que você escolher.",
    models:
      "Modelos: Claude, GPT, Gemini, Grok, DeepSeek, Kimi, GLM e Qwen ao lado de {{uncensored}} modelos sem censura. O {{ownModel}} é treinado com livros e documentos banidos da internet convencional, o que resulta num modelo com opiniões políticas contrárias.",
    formats:
      "Formatos: chat completions da OpenAI, a OpenAI Responses API e a Anthropic Messages API, além de imagem, vídeo, música, fala e transcrição com a mesma chave.",
    consent:
      "Regras: modelos sem censura são liberados depois de um consentimento único de 18+ na sua conta. Sem solicitação, sem equipe de contas.",
    billing:
      "Cobrança: um único saldo de créditos, com nossa margem de {{markup}}% sobre o que pagamos ao provedor. Qualquer plano a partir de {{apiSubPrice}} por mês libera chaves de API. Aceitamos agora: {{payment}}.",
    limits:
      "Limites: {{burst}} requisições por minuto e {{streams}} streams simultâneos por chave, como teto contra abuso. Os limites de taxa do provedor são repassados.",
    weak: "Onde o Azure ganha da gente: não temos relatório SOC 2, BAA, SLA nem escolha de região. Todo prompt passa por nós até o provedor que serve o modelo. Nossa margem de {{markup}}% nos deixa mais caros por token que os roteadores abliterados abaixo. Também não temos endpoint de embeddings.",
    before: "Antes: o cliente Azure OpenAI",
    after: "Depois: o mesmo SDK, apontado para o {{appName}}",
    codeNote:
      "Três coisas mudam. AzureOpenAI vira OpenAI com um base_url. O nome do deployment vira um id de modelo. E content_filter_results some das respostas, porque não adicionamos nenhuma camada de censura para reportar.",
    docsLink: "Documentação da API: endpoints, autenticação e limites",
    formatsLink: "API compatível com OpenAI e Anthropic, explicada",
    toolsLink: "Use uma chave no Claude Code, Codex CLI, Aider e outros",
  },
  models: {
    title: "{{apiUncensored}} modelos sem censura na API hoje",
    intro:
      "Todo modelo sem censura que você pode chamar, com o id que você passa em model. Do mais barato ao mais caro.",
    colModel: "Modelo",
    colId: "ID na API",
    colContext: "Contexto",
    colPrice: "Por mensagem",
  },
  prices: {
    title: "Preço por token: o nosso e o dos hosts mais baratos",
    intro:
      "Mesmos pesos, hosts diferentes. Não somos os mais baratos por token. Você paga por uma chave que cobre modelos sem censura, abertos e populares, mais um chat na web.",
  },
  list: {
    title: "As alternativas, uma a uma",
    intro:
      "Das páginas e listas de modelos de cada uma, lidas em {{date}}. O que cada uma é, onde ganha e qual é o porém.",
  },
  stay: {
    title: "Quando ficar no Azure",
    intro: "Às vezes o filtro é o preço da papelada de que você precisa.",
    compliance:
      "Você precisa de programas de compliance, residência regional de dados e uma equipe de contas. Os hyperscalers vendem isso. O Bedrock, por exemplo, lista ISO, SOC, CSA STAR, elegibilidade HIPAA e FedRAMP High no GovCloud.",
    privacy:
      "Você precisa dos termos de dados da Microsoft: prompts e respostas não ficam disponíveis para a OpenAI e não são usados para treinar modelos de base sem a sua permissão.",
    sfw: "Seu produto já é adequado para o trabalho. Aí os padrões do Azure custam pouco.",
    callout:
      "Muitas equipes dividem: Azure para a carga regulada, uma segunda chave para ficção, roleplay, pesquisa e red-teaming.",
  },
  faq: {
    title: "Perguntas frequentes",
    off: {
      q: "Dá para desligar o filtro de conteúdo do Azure OpenAI?",
      a: "Só com aprovação. Por conta própria, os clientes só conseguem afrouxar os filtros até High. No filters e Annotate only exigem uma solicitação aprovada para filtragem de conteúdo modificada, aberta a clientes gerenciados por uma equipe de contas da Microsoft ou por um programa elegível.",
    },
    nsfw: {
      q: "O Azure OpenAI permite apps NSFW ou de companheiro virtual com os filtros desligados?",
      a: "Não. O Código de Conduta da Microsoft proíbe conteúdo sexualmente explícito e proíbe chatbots eróticos ou românticos. Configurações de filtro não mudam o Código de Conduta.",
    },
    monitoring: {
      q: "Ainda dá para sair do monitoramento de abuso do Azure?",
      a: "Clientes aprovados podiam. O changelog da Microsoft de 17 de novembro de 2026 diz que o Modified Abuse Monitoring deixará de estar disponível para modelos lançados a partir de 1º de novembro de 2026, numa data ainda a ser anunciada.",
    },
    best: {
      q: "Qual é a melhor alternativa sem censura ao Azure OpenAI?",
      a: "Tokens abliterados mais baratos: OpenUncensored ou Refuseless. Catálogo enorme de modelos populares: OpenRouter. Os modelos sem censura próprios da Venice: Venice. Prompts que nunca saem das suas máquinas: Ollama, LM Studio ou vLLM. Modelos sem censura, abertos e populares, mais um chat para equipes, numa única chave OpenAI e Anthropic: {{appName}}.",
    },
    sdk: {
      q: "Posso manter meu código com o SDK do Azure OpenAI?",
      a: "Quase todo. Troque AzureOpenAI por OpenAI, defina base_url e sua chave e substitua o nome do deployment por um id de modelo como {{example}}. Requisições e respostas mantêm o formato da OpenAI.",
    },
    enterprise: {
      q: "O {{appName}} oferece SOC 2, BAA ou SLA?",
      a: "Não. Se você precisa disso, mantenha a carga regulada num hyperscaler e use o {{appName}} onde os filtros atrapalham.",
    },
    apiLink: "API de LLM sem censura: ids de modelo, código e limites",
    bedrockLink: "Alternativas sem censura ao AWS Bedrock",
    openRouterLink: "Alternativas ao OpenRouter, comparadas",
    keysLink: "Gerenciar suas chaves de API",
  },
  cta: {
    title: "Mesmo SDK. Zero censura.",
    subtitle:
      "Teste os modelos no chat primeiro, com {{guestCredits}} créditos grátis por mês e sem conta. Depois conecte a API.",
    start: "Testar um modelo sem censura",
    docs: "Ler a documentação da API",
  },
};
