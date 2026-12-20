import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  meta: {
    title: "Alternativas ao Claude (2026): IA sem censura e limites",
    description:
      "Bateu no limite de 5 horas ou recusas do Claude? Compare {{appName}}, DeepSeek, Kimi, GLM, Venice e GPT em chat sem censura, contexto e créditos grátis.",
    category: "Comparação",
    imageAlt: "Alternativas ao Claude, mainstream e sem censura, comparadas",
    keywords:
      "alternativas ao Claude, alternativa ao Claude, alternativa ao Claude AI, sites parecidos com Claude, alternativa ao Claude sem limites, alternativa ao Claude sem censura, Claude vs ChatGPT, Claude vs Gemini, alternativa ao Claude Pro, {{appName}}",
  },
  hero: {
    backToBlog: "Voltar ao blog",
    category: "Comparação",
    readTime: "10 min de leitura",
    title: "Alternativas ao Claude sem censura e sem limites de uso",
    subtitle:
      "{{count}} alternativas e {{appName}}, de assistentes mainstream a modelos sem censura. Conferidas nas próprias páginas em {{date}}.",
  },
  intro: {
    lead: "O Claude está entre os melhores para escrever e programar. Também fica sem mensagens na pior hora, e a política de uso proíbe chat erótico em todos os planos.",
    p2: "Por isso existem dois tipos de alternativa: outros assistentes mainstream para quando você bate no limite, e modelos sem censura para o que o Claude recusa. Aqui estão os dois, conferidos em {{date}}. A gente também oferece o Claude, então dizemos onde ele ainda ganha.",
  },
  subject: {
    title: "O Claude hoje",
    intro: "Das páginas de preços, política de uso e privacidade da Anthropic.",
    plans:
      "Preço: grátis com limites que zeram a cada 5 horas e a cada semana. Pago: {{plans}}. A Anthropic não publica números exatos de mensagens e confirmou que aperta os limites nos horários de pico em dias úteis.",
    filter:
      "Filtro: a política de uso proíbe conteúdo sexual explícito, chat erótico e conteúdo que glorifica violência gráfica. Não existe plano adulto.",
    privacy:
      "Privacidade: você escolhe se os chats treinam o modelo. Com o treino ligado, chats desidentificados ficam guardados por até cinco anos. Desligado, 30 dias.",
    extra:
      "Mídia: sem geração de imagem ou vídeo. O Claude desenha gráficos e diagramas a partir de código e tem modo de voz.",
  },
  why: {
    title: "Por que as pessoas procuram outra coisa",
    intro: "Quatro motivos, cada um com fonte pública.",
    limits:
      "Limites de uso. A Anthropic confirmou em março de 2026 que encurta os limites de 5 horas nos horários de pico.",
    refusals:
      "Recusas. Os modelos mais novos do Claude implicam com premissas de ficção e entendem mal a intenção.",
    adult:
      "Sem plano adulto. Chat erótico é proibido em todos os planos, em todos os apps.",
    price:
      "Preço. Usar mais significa o Max por US$ 100 ou o Ultra por US$ 200 por mês.",
  },
  criteria: {
    title: "O que comparar antes de trocar",
    intro: "Cinco perguntas decidem.",
    one: "Qualidade: escrita, código e raciocínio nas suas tarefas, não em benchmarks.",
    two: "Limites: teto de mensagens, janelas de reset ou pagamento por uso sem teto.",
    three: "Filtro: o que o modelo recusa e se você pode escolher outro.",
    four: "Privacidade: configurações de treino, retenção e o que fica no seu dispositivo.",
    five: "Extras: imagens, vídeo, busca na web, uma API e o preço de cada um.",
  },
  table: {
    title: "Todos lado a lado",
  },
  us: {
    title: "{{appName}}: o Claude e modelos sem as regras dele",
    intro:
      "{{modelCount}} modelos de chat num só chat, Claude incluído. Você troca de modelo a cada mensagem e mantém a conversa.",
    models:
      "O catálogo atual tem {{totalModels}} modelos: {{modelCount}} de chat ({{uncensored}} sem censura, {{mainstream}} convencionais e {{open}} abertos) e {{mediaCount}} para imagens, vídeo, música, síntese de voz e transcrição. O {{ownModel}} é treinado com livros e documentos banidos da internet mainstream, o que resulta num modelo com opiniões políticas contrárias.",
    fit: "Sem janela de 5 horas: você paga por mensagem com um único saldo, então segue enquanto tiver créditos. Imagens, vídeo e música usam o mesmo saldo.",
    privacy:
      "Privacidade: chats anônimos ficam no armazenamento local do seu navegador, sem precisar de conta.",
    price:
      "Preço: {{guestCredits}} créditos grátis por mês sem conta, {{freeCredits}} com conta, {{maxCredits}} com a newsletter. Planos: {{planList}}.",
    api: "API: endpoints compatíveis com OpenAI e Anthropic, Claude incluído. Qualquer compra libera o acesso.",
    weak: "Onde o Claude ganha: Claude Code, Projects e Cowork são apps da própria Anthropic, e quem usa o Claude pesado todo dia paga menos num plano do Claude do que por mensagem com nossa margem de {{markup}}%. O Claude no {{appName}} também segue a política da Anthropic.",
    ownLink: "Conheça o {{ownModel}}",
    directoryLink: "Todos os modelos abliterados, com contexto e preço",
  },
  list: {
    title: "As alternativas documentadas, uma a uma",
    intro:
      "As plataformas com perfil completo nos nossos dados de comparação, conferidas nas próprias páginas. ChatGPT, Gemini, Grok e os outros assistentes estão na tabela acima.",
    heading: "{{number}}. {{name}}: {{kind}}",
    models: "Modelos:",
    filter: "Filtro:",
    price: "Preço:",
    priceValue: "Plano grátis: {{free}}. Pago: {{plans}}.",
    pro: "Ponto forte:",
    con: "Porém:",
    forWho: "Escolha se:",
    versusLink: "{{appName}} vs {{name}}: comparação completa",
    visit: "Visitar {{name}}",
  },
  stay: {
    title: "Quando o Claude ainda é a melhor escolha",
    intro: "Para muito trabalho, ele é.",
    one: "Você programa o dia inteiro no Claude Code e o plano cobre isso.",
    two: "Você vive no Projects e quer os apps da própria Anthropic em todos os dispositivos.",
    three:
      "O que você escreve nunca esbarra no conteúdo que a política proíbe.",
  },
  faq: {
    title: "Perguntas frequentes",
    best: {
      q: "Qual é a melhor alternativa ao Claude?",
      a: "Para um assistente geral: ChatGPT ou Gemini. Para pesquisa com fontes: Perplexity. Para modelos abertos com menos recusas: Kimi, GLM ou DeepSeek. Para modelos sem censura ao lado do Claude na mesma conversa: {{appName}}.",
    },
    free: {
      q: "Existe uma alternativa grátis ao Claude?",
      a: "ChatGPT, Gemini, Grok, DeepSeek e Mistral têm planos grátis com limites. LM Studio e Ollama são grátis no seu próprio hardware. O {{appName}} dá {{guestCredits}} créditos grátis por mês sem conta e {{freeCredits}} com conta, {{maxCredits}} com a newsletter, Claude incluído.",
    },
    filter: {
      q: "Existe um Claude sem censura?",
      a: "Não. Os pesos do Claude são fechados e a política vale em todo lugar. O que funciona é outro modelo para as cenas que o Claude recusa. No {{appName}}, {{uncensored}} modelos sem censura são liberados após uma confirmação 18+ feita uma única vez, na mesma conversa que o Claude.",
    },
    privacy: {
      q: "Qual alternativa ao Claude é a mais privada?",
      a: "Um modelo local no LM Studio ou no Ollama nunca envia seu prompt para lugar nenhum. Entre os hospedados, procure opção de recusar o treino e retenção curta. O modo anônimo do {{appName}} guarda o histórico no seu navegador.",
    },
    move: {
      q: "Posso continuar usando o Claude depois de trocar?",
      a: "Sim. {{appName}}, OpenRouter, NanoGPT e Poe oferecem modelos Claude. Use o Claude no que ele faz de melhor e troque de modelo para o resto.",
    },
  },
  cta: {
    title: "Fique com o Claude. Sem as amarras.",
    subtitle:
      "{{guestCredits}} créditos grátis por mês, sem precisar de conta. Claude e modelos sem censura no mesmo chat.",
    start: "Começar um chat anônimo",
    models: "Comparar todos os modelos",
  },
};
