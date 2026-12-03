import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  meta: {
    title: "Novos modelos e provedores de IA sem censura | {{appName}}",
    description:
      "Claude 5.5, GPT-6, Gemini 4, Grok e novos modelos sem censura via NanoGPT e Venice, além de imagens sem censura no {{appName}}. Créditos grátis.",
    category: "Atualização de modelos",
    imageAlt: "Atualização de modelos do {{appName}}: novembro de 2026",
    keywords:
      "{{appName}}, Claude Opus 5.5, GPT-6, Gemini 4 Argon, Grok 4.7, IA sem censura, Venice, NanoGPT, Lustify, Chroma",
  },
  hero: {
    backToBlog: "Voltar ao blog",
    category: "Atualização de modelos",
    readTime: "5 min de leitura",
    title: "Os modelos mais novos chegaram. O sem censura ficou sério.",
    subtitle:
      "Toda família importante subiu uma geração. Um segundo provedor sem censura entrou. E, pela primeira vez, dá para gerar imagens sem censura.",
  },
  intro: {
    lead: "Resumindo: o catálogo está em dia de novo. {{modelCount}} modelos estão no ar agora, {{uncensoredCount}} deles sem censura.",
    p2: "Você não precisa fazer nada. Tinha um modelo antigo fixado? Seus chats passam sozinhos para o sucessor.",
  },
  filter: {
    title: 'O que "sem censura" significa aqui',
    intro: "Três níveis. Você escolhe.",
    p1: "Todo modelo tem um nível de conteúdo. Os modelos mainstream mantêm os filtros do provedor. Os abertos são mais soltos. Os sem censura respondem sem sermão. São dois tipos. A maioria são modelos existentes sem as recusas: mesmo treinamento, mesma visão de mundo, só param de se esquivar. O UncensoredLM é o outro tipo: treinado com livros e documentos banidos da internet mainstream, com visão de mundo própria.",
    p2: "Ninguém escolhe o nível por você. Use um modelo mainstream para o trabalho e um sem censura para a pergunta que ninguém mais responde: mesmo chat, mesma conta.",
    mainstream: "Mainstream",
    open: "Aberto",
    uncensored: "Sem censura",
    mainstreamBody:
      "Os filtros do provedor continuam ativos. Padrão seguro para o trabalho.",
    openBody: "Menos recusas, ainda com algumas barreiras.",
    uncensoredBody: "Sem sermão, sem teatrinho de recusa. A decisão é sua.",
    countLabel: "{{count}} no ar",
  },
  lineup: {
    title: "A nova escalação",
    intro:
      "Agrupados por família. Escolhas antigas nessas famílias agora apontam para as versões novas.",
    claude: "Claude",
    claudeNote:
      "A nova geração da Anthropic, do raciocínio profundo às respostas rápidas.",
    gpt: "GPT",
    gptNote: "A família GPT-6 da OpenAI. Todo nível tem uma variante Pro.",
    gemini: "Gemini",
    geminiNote:
      "O carro-chefe do Google e um modelo rápido e barato para o dia a dia.",
    grok: "Grok",
    grokNote:
      "O mais recente da xAI: classificado como aberto, não mainstream.",
    openModels: "Modelos abertos",
    openModelsNote: "Kimi, DeepSeek, GLM e MiniMax: fortes e menos filtrados.",
  },
  uncensored: {
    title: "O sem censura ganhou um upgrade de verdade",
    intro: "Mais modelos, dois provedores e imagens.",
    veniceTitle: "Venice: a base, ampliada",
    veniceBody:
      "A Venice roda a maior parte do nosso catálogo sem censura. O carro-chefe passou para {{veniceModel}}, e chegou uma escalação inteira:",
    nanoTitle: "NanoGPT: uma segunda rota",
    nanoBody:
      "O novo provedor serve {{glm}} e {{glmFlash}} com contexto de 1M tokens, oferece uma segunda rota para {{deepseek}} ao lado da Venice e traz seu próprio {{mimoAbliterated}}. Se um provedor tropeçar, o outro assume.",
    imagesTitle: "Os primeiros modelos de imagem sem censura",
    imagesBody:
      "{{lustify}} e {{chroma}}, via Venice. Um crédito por imagem. Todos os modelos de imagem anteriores eram mainstream ou abertos.",
    warning:
      "{{model}} é o modelo menos restrito que já listamos. Ele fica no nível de conteúdo sem censura. Você só tem acesso se escolher.",
  },
  underTheHood: {
    title: "Por baixo do capô",
    intro: "Para quem quer saber como a troca funciona de verdade.",
    successorsTitle: "Escolhas antigas seguem o sucessor",
    successorsBody:
      "IDs de modelos antigos agora estão marcados como legado: escondidos do seletor, mas ainda resolvíveis. Escolhas fixadas e skills salvas seguem um mapa de sucessores até o modelo atual, mas só se esse sucessor puder mesmo ser servido para você. Se não puder, sua escolha original fica. Nada de troca silenciosa para um modelo sem relação.",
    pricesTitle: "Preços sempre atualizados",
    pricesBody:
      "Novos coletores de preço sem chave para Venice e NanoGPT mantêm preços, janelas de contexto e modalidades em dia. Foi justamente a falta de dados de preço que fez o modelo antigo da Venice se desligar sozinho: isso não acontece mais em silêncio.",
    toolsTitle: "Chamadas de ferramenta, sem enrolação",
    toolsBody:
      "Os modelos da NanoGPT ganham chamadas de ferramenta nativas. O Venice Uncensored ignorou as ferramentas nativas nos nossos testes, então mantém um caminho de ferramentas via prompt que funciona.",
  },
  cta: {
    title: "Escolha um modelo. Defina seu filtro.",
    subtitle:
      "Todos os modelos acima estão no ar no chat. Compare lado a lado ou simplesmente comece a conversar.",
    chat: "Começar um chat",
    models: "Ver todos os modelos",
  },
};
