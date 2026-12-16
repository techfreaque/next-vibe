import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  meta: {
    title: "Alternativas ao uncensored.ai (2026): Chat Grátis e API",
    description:
      "Compare alternativas ao uncensored.ai: {{appName}} com UncensoredLM, modelos abliterados, estúdio de mídia e créditos grátis, Venice, NanoGPT e LM Studio.",
    category: "Comparativo",
    imageAlt: "Alternativas ao uncensored.ai comparadas lado a lado",
    keywords:
      "alternativas ao uncensored.ai, alternativa ao uncensored.ai, sites como uncensored.ai, alternativa ao UncensoredLM, chat de IA sem censura, API de IA sem censura, {{appName}}",
  },
  hero: {
    backToBlog: "Voltar ao blog",
    category: "Comparativo",
    readTime: "8 min de leitura",
    title: "Alternativas ao uncensored.ai com mais modelos e mídia",
    subtitle:
      "{{count}} alternativas e o {{appName}}, comparados pelo que as próprias páginas de preço, API e privacidade de cada plataforma informam.",
  },
  intro: {
    lead: "O uncensored.ai oferece um modelo direto ao ponto (UncensoredLM) com janela de contexto de 32K e um plano Pro de preço fixo. Se você também quer modelos de raciocínio abliterados, geração de imagem ou vídeo, ou uma API padrão com vários modelos, um app de modelo único fica pequeno rápido.",
    p2: "Estas são as alternativas reais, conferidas nas próprias páginas. Dados dos concorrentes de {{date}}, uncensored.ai reconferido em {{uaiDate}}. Transparência total: rodamos o UncensoredLM pela API do uncensored.ai dentro do {{appName}}, ao lado de {{veniceModels}} modelos da Venice e de modelos de ponta populares, então dizemos claramente onde o uncensored.ai também ganha.",
  },
  uai: {
    title: "O que o uncensored.ai oferece",
    intro:
      "Segundo as próprias páginas e pacotes do app do uncensored.ai, verificado em {{uaiDate}}.",
    model:
      "Modelo: um único modelo (uncensored-lm) com janela de contexto de 32.768 tokens. Sem seletor para modelos abliterados ou populares.",
    price:
      "Preço: plano grátis com limite diário de respostas (padrão de 3 por dia). O Pro custa {{proPrice}} por mês ou {{annualPrice}} por ano, anunciado como preço garantido para sempre.",
    api: "API: corpo de requisição no estilo OpenAI num endpoint de função Supabase, a {{apiPrice}} por requisição ($1 = 20 créditos, recarga mínima de $5), cobrada à parte do Pro.",
    media:
      "Mídia: modo de voz e análise de imagens ou documentos dentro do app. Nenhuma geração de imagem ou vídeo divulgada.",
    privacy:
      "Privacidade: afirma que os dados dos usuários nunca são vendidos, alugados ou trocados, e que as requisições à IA levam só o seu texto, sem nome nem e-mail. Os detalhes completos de retenção não estavam acessíveis em {{uaiDate}}, porque as páginas legais exigem renderização no navegador.",
    why: "Por que as pessoas procuram uma alternativa: querem janelas de contexto maiores, modelos mais fortes em código ou raciocínio, geração de imagem e vídeo, ou uma API padrão OpenAI e Anthropic para muitos modelos.",
  },
  criteria: {
    title: "O que comparar antes de trocar",
    intro: "Cinco verificações concretas decidem qual plataforma serve.",
    models:
      "Modelos: um único modelo treinado internamente, ou pesos abliterados e modelos de ponta populares no mesmo espaço?",
    context:
      "Contexto: 32K tokens bastam para chats curtos, mas romances, bases de código e roleplay longo precisam de 128K a 1M de contexto.",
    api: "API: preço fixo por requisição ou cobrança por token, e compatibilidade com os SDKs padrão da OpenAI ou da Anthropic.",
    media:
      "Mídia: se você também precisa de geração de imagem sem censura, clipes de vídeo, voz ou transcrição de áudio.",
    privacy:
      "Privacidade: armazenamento anônimo local no navegador, termos de retenção publicados ou um executor local na sua própria GPU.",
  },
  table: {
    title: "Todos lado a lado",
  },
  us: {
    title:
      "{{appName}}: {{modelCount}} modelos de chat, incluindo UncensoredLM",
    intro:
      "Fique com o UncensoredLM e some modelos abliterados, modelos de ponta populares e ferramentas de mídia com um único saldo.",
    models:
      "O catálogo atual tem {{totalModels}} modelos: {{modelCount}} de chat ({{uncensored}} sem censura, {{mainstream}} convencionais e {{open}} abertos) e {{mediaCount}} para imagens, vídeo, música, síntese de voz e transcrição. {{ownModel}} é treinado com livros e documentos banidos da internet mainstream, o que resulta em um modelo com opiniões políticas contrárias.",
    switch:
      "Troque de modelo no meio da conversa. Pergunte ao {{ownModel}} e depois confira o código ou os fatos com Claude, GPT, Gemini ou um modelo abliterado com 1M de contexto.",
    media:
      "Mídia integrada: geração de imagem sem censura, clipes de vídeo, texto para fala, música e transcrição de áudio com o mesmo saldo de créditos.",
    price:
      "Preço: {{guestCredits}} créditos grátis por mês sem conta, {{freeCredits}} com uma conta grátis, {{maxCredits}} com a newsletter. Planos a partir de {{subPrice}} por mês.",
    api: "API: OpenAI Chat Completions, Responses e Anthropic Messages numa só chave, liberada com qualquer plano a partir de {{apiSubPrice}} por mês.",
    weak: "Onde o uncensored.ai ganha: se você conversa muito e todo dia só com o UncensoredLM, o plano Pro fixo de {{proPrice}} e o app móvel nativo com voz podem sair mais baratos que créditos por mensagem.",
    versusLink: "{{appName}} vs uncensored.ai: comparação completa lado a lado",
    ownLink: "Ver especificações e preço atual do {{ownModel}}",
    hubLink:
      "IA sem censura: todos os modelos sem censura, com contexto e preço",
  },
  list: {
    title: "As {{count}} alternativas, uma por uma",
    intro:
      "Conferidas nas próprias páginas de cada plataforma em {{date}}. Modelos, regras de filtro, termos de privacidade e preços atuais.",
    heading: "{{number}}. {{name}}: {{kind}}",
    models: "Modelos:",
    filter: "Filtro:",
    privacy: "Privacidade:",
    price: "Preço:",
    priceValue: "Plano grátis: {{free}}. Pago: {{plans}}.",
    pro: "Ponto forte:",
    con: "Porém:",
    forWho: "Escolha se:",
    versusLink: "{{appName}} vs {{name}}: comparação completa",
    visit: "Visitar {{name}}",
  },
  privacy: {
    title: "Privacidade: promessas na nuvem vs controle local",
    intro:
      "Veja onde o histórico fica salvo e onde os prompts são processados.",
    uai: "O uncensored.ai remove identificadores da conta das requisições ao modelo e usa E2EE entre usuários, enquanto a API exige conta e créditos pagos.",
    us: "No {{appName}}, chats anônimos ficam no armazenamento local do seu navegador, sem precisar criar conta. Limpe os dados do navegador e a conversa some.",
    transit:
      "Todo serviço hospedado envia seu prompt ao servidor que roda o modelo. Só um executor local como LM Studio ou Ollama mantém cada token na sua máquina.",
    callout:
      "O histórico local no navegador mantém as conversas fora do banco de dados de uma empresa, mas o servidor de inferência ainda processa o prompt para gerar a resposta.",
  },
  faq: {
    title: "Perguntas frequentes",
    best: {
      q: "Qual é a melhor alternativa ao uncensored.ai?",
      a: "Se você quer UncensoredLM mais modelos abliterados, IA popular, ferramentas de imagem e vídeo e uma API OpenAI/Anthropic num só lugar, o {{appName}} é o upgrade mais próximo. Para privacidade local no navegador com fine-tunes próprios, escolha a Venice. Para tokens pré-pagos com cripto, escolha o NanoGPT. Para controle offline total, rode o LM Studio.",
    },
    sameModel: {
      q: "Ainda posso usar o UncensoredLM em outra plataforma?",
      a: "Sim. O {{appName}} roteia o {{ownModel}} diretamente ao lado de {{uncensored}} modelos sem censura e {{mainstream}} populares, então você troca de modelo na mesma conversa sem manter duas assinaturas.",
    },
    free: {
      q: "Qual alternativa ao uncensored.ai tem o melhor plano grátis?",
      a: "O uncensored.ai dá 3 respostas grátis por dia por padrão. O {{appName}} dá {{guestCredits}} créditos grátis por mês sem conta, {{freeCredits}} com uma conta grátis e {{maxCredits}} com a newsletter. O LM Studio é totalmente grátis na sua própria GPU.",
    },
    api: {
      q: "Qual alternativa tem a melhor API sem censura?",
      a: "O uncensored.ai cobra {{apiPrice}} por requisição para um modelo de 32K num endpoint próprio. {{appName}}, Venice, NanoGPT e OpenRouter oferecem APIs padrão compatíveis com OpenAI para dezenas de modelos, e o {{appName}} também suporta o formato Anthropic Messages.",
    },
    media: {
      q: "Alguma alternativa ao uncensored.ai gera imagens ou vídeo?",
      a: "Sim. {{appName}}, Venice e NanoGPT incluem geração de imagem, vídeo e áudio junto com chat sem censura, enquanto o uncensored.ai foca em chat de texto e modo de voz.",
    },
    private: {
      q: "Posso testar uma alternativa ao uncensored.ai sem criar conta?",
      a: "Sim. O {{appName}} deixa você começar um chat anônimo na hora com {{guestCredits}} créditos grátis de visitante e histórico local no navegador. LM Studio e Ollama rodam localmente sem conta nenhuma.",
    },
    kindsLink:
      "Abliterado, ajustado ou com visão de mundo própria: os três tipos",
    apiLink: "API de IA sem censura: compatível com OpenAI e Anthropic",
  },
  cta: {
    title:
      "Fique com o UncensoredLM. Adicione Claude, GPT e modelos abliterados.",
    subtitle:
      "{{guestCredits}} créditos grátis por mês, sem precisar de conta. Teste o {{ownModel}}, modelos abliterados e IA de ponta numa só aba.",
    start: "Começar um chat anônimo",
    models: "Ver todos os modelos sem censura",
  },
};
