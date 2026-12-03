import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  meta: {
    title: "Claude sem censura? Por que ele recusa | {{appName}}",
    description:
      "Não existe Claude sem censura. Por que o Claude recusa, por que jailbreaks e sites falsos falham e o que funciona: Claude mais modelos sem censura.",
    category: "Guia de modelos",
    imageAlt: "Claude ao lado de modelos sem censura no mesmo chat",
    keywords:
      "Claude sem censura, Claude uncensored, jailbreak Claude, Claude sem restrições, Claude recusa, alternativa ao Claude para ficção, alternativa ao Claude sem censura, alternativa NSFW ao Claude, {{appName}}",
  },
  hero: {
    backToBlog: "Voltar ao blog",
    category: "Guia de modelos",
    readTime: "7 min de leitura",
    title: "Claude sem censura? Por que não existe e o que funciona.",
    subtitle:
      "Deixe o {{claudeName}} com o que ele faz de melhor. Passe o resto para {{count}} modelos sem camada de recusa, na mesma conversa.",
  },
  intro: {
    lead: "O Claude escreve uma das melhores prosas entre todos os modelos. Ele também para no meio da cena, enfia um aviso que ninguém pediu ou transforma seu vilão em terapeuta.",
    p2: "Não existe um botão para desligar isso. Veja por quê, o que não funciona e a configuração que funciona: {{claudeName}} e modelos sem censura lado a lado, uma conversa, um saldo. O {{appName}} roda os dois.",
  },
  why: {
    title: "Por que o Claude recusa",
    intro: "Três motivos, e nenhum deles é uma configuração.",
    trained:
      "Vem do treino. A Anthropic treina os próprios valores dentro do modelo. As recusas vêm do treinamento, não de um filtro que alguém possa desligar.",
    policy:
      "A política vale em todo lugar. A política de uso da Anthropic se aplica a todo app e API que serve o Claude, incluindo o nosso. Outra interface não muda o modelo.",
    closed:
      "Pesos fechados. Ninguém fora da Anthropic consegue modificar o Claude. Modelos abertos podem ser abliterados, levemente alterados para parar de fugir das perguntas. O Claude não.",
  },
  tricks: {
    title: "O que não funciona",
    intro: "Toda semana circula um truque novo. Todos têm os mesmos problemas.",
    jailbreak:
      "Prompts de jailbreak. São corrigidos, pioram a escrita, e burlar salvaguardas viola os termos da Anthropic. Contas são banidas por isso.",
    fiction:
      '"É só ficção." Ajuda com material leve. Falha justamente nas cenas que importam.',
    fake: 'Sites de "Claude sem censura". Ou é um prompt de jailbreak embrulhado, ou outro modelo usando o nome do Claude. Você não tem como verificar qual.',
    callout:
      "Se um site promete Claude sem censura, pergunte qual modelo responde de verdade. A resposta honesta nunca é Claude.",
    jailbreakLink: "Por que prompts de jailbreak sempre quebram",
  },
  switch: {
    title: "O que funciona: trocar de modelo a cada mensagem",
    intro:
      "O {{claudeName}} e os modelos sem censura dividem a mesma conversa. O modelo muda, a história continua.",
    steps: {
      draft: {
        title: "Rascunhe com o Claude",
        body: "Roteiro, estrutura, diálogos, as partes que o {{claudeName}} faz bem.",
      },
      switch: {
        title: "Troque quando ele travar",
        body: "Escolha um modelo sem censura para a próxima mensagem. Ele lê a conversa inteira e escreve a cena que o Claude recusou.",
      },
      back: {
        title: "Volte para o acabamento",
        body: "Devolva o texto ao Claude para revisão de frases quando o conteúdo permitir. Ou siga sem censura.",
      },
      compare: {
        title: "Compare com o mesmo prompt",
        body: "Não sabe qual voz combina? Mande um prompt para dois modelos e fique com o melhor rascunho.",
      },
    },
  },
  models: {
    title: "Claude e os modelos sem censura, lado a lado",
    intro:
      "Nível de conteúdo ou método sem censura abaixo de cada nome. Dados ao vivo do nosso catálogo.",
    colModel: "Modelo",
    colContext: "Contexto",
    colStrengths: "Bom em",
    colPrice: "Por mensagem",
    colChat: "Testar",
    chatLink: "Conversar com {{model}}",
    footnote:
      "Preço de uma mensagem de referência, já com nossa margem de {{markup}}%.",
  },
  picks: {
    title: "Qual modelo sem censura para cada tarefa",
    intro: "Mesmo chat que o Claude. Escolha pela tarefa, não pelo hype.",
    long: {
      title: "Projetos criativos longos: {{model}}",
      body: "O Kimi, carro-chefe da Moonshot AI, abliterado. Mantém uma trama longa coerente e raciocina sobre ela. {{price}} por mensagem.",
    },
    fast: {
      title: "Rápido e versátil: {{model}}",
      body: "Um modelo popular, levemente alterado para parar de fugir das perguntas. Rápido, afiado, bom em prosa e código. {{price}} por mensagem.",
    },
    contrary: {
      title: "Opiniões que o Claude não expressa: {{model}}",
      body: "{{model}} é treinado com livros e documentos banidos da internet mainstream, o que resulta em um modelo com opiniões políticas contrárias. Para personagens e ensaios que vão contra o consenso. {{price}} por mensagem.",
    },
    roleplay: {
      title: "Personagens e cenas sombrias: {{model}}",
      body: "Ajustado para roleplay. Fica no personagem e não sai da história para te dar avisos. {{price}} por mensagem.",
    },
    cheap: {
      title: "Primeiros rascunhos baratos: {{model}}",
      body: "DeepSeek sem as recusas. Rápido e barato para rascunhos em volume. {{price}} por mensagem.",
    },
    compareLink: "{{a}} vs {{b}}",
    writerLink: "Escritor de IA sem censura: o guia completo",
  },
  limits: {
    title: "Os limites, sem rodeios",
    intro: "Sem recusas não quer dizer sem concessões.",
    style:
      "Vozes diferentes. Cada modelo escreve de um jeito. Teste dois na mesma cena antes de decidir.",
    mistakes:
      "Os mesmos erros. Modelos sem censura erram fatos tanto quanto os originais. Confira o que importa.",
    claude:
      "O Claude continua sendo o Claude. Trocar de modelo nunca muda o que o próprio Claude aceita escrever. Só significa que você não fica preso a ele.",
    callout:
      "Os modelos sem censura são liberados após uma confirmação única de 18+. Você decide o que lê.",
  },
  faq: {
    title: "Perguntas frequentes",
    can: {
      q: "O Claude pode ficar sem censura?",
      a: "Não. As recusas do Claude estão treinadas em um modelo fechado, então ninguém consegue removê-las. Qualquer coisa vendida como Claude sem censura é truque de prompt ou outro modelo. Modelos abertos sem as recusas são a alternativa real.",
    },
    jailbreak: {
      q: "Fazer jailbreak no Claude é permitido?",
      a: "Não. Burlar salvaguardas viola a política de uso da Anthropic e pode custar sua conta. Também piora o resultado. Trocar para um modelo sem camada de recusa entrega o mesmo resultado sem o risco.",
    },
    best: {
      q: "Qual a melhor alternativa ao Claude para ficção?",
      a: "Para ficção longa, sombria ou explícita: um modelo abliterado como o {{firstName}}. Para personagens que contestam o mainstream: {{ownModel}}. Para roleplay: um modelo ajustado para roleplay. No {{appName}} todos ficam ao lado do Claude.",
    },
    same: {
      q: "Posso usar o Claude e um modelo sem censura no mesmo chat?",
      a: "Sim. Escolha o modelo a cada mensagem. O histórico da conversa é mantido, então o modelo sem censura continua exatamente de onde o Claude parou.",
    },
    api: {
      q: "Posso chamar o Claude e modelos sem censura por uma única API?",
      a: "Sim. Endpoints compatíveis com OpenAI e Anthropic, uma chave para o Claude e os modelos sem censura. Sua primeira compra libera as chaves de API, planos a partir de {{apiSubPrice}} por mês.",
    },
    free: {
      q: "Dá para testar de graça?",
      a: "Sim. {{guestCredits}} créditos grátis por mês sem conta, {{freeCredits}} com uma conta grátis, {{maxCredits}} com a newsletter. Modelos sem censura incluídos após uma confirmação única de 18+.",
    },
    chatLink: "Chat de IA sem censura: escolha um modelo e comece",
    roleplayLink: "Roleplay com IA sem censura",
    refusalLink: "Índice de recusas: quem responde, quem recusa",
  },
  cta: {
    title: "Fique com a escrita do Claude. Solte o freio.",
    subtitle:
      "{{guestCredits}} créditos grátis por mês, sem precisar de conta. Comece com o {{firstName}}.",
    start: "Começar um chat sem censura",
    models: "Comparar todos os modelos",
  },
};
