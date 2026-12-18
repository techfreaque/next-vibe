import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  meta: {
    title: "Chatbot de IA imparcial (2026): compare sem censura",
    description:
      "Procurando um chatbot de IA imparcial? Compare no {{appName}} como modelos convencionais, abliterados e o UncensoredLM respondem à mesma pergunta lado a lado.",
    category: "Guia",
    imageAlt: "Uma balança pesando as respostas de vários chatbots de IA",
    keywords:
      "chatbot de IA imparcial, IA sem viés político, IA politicamente neutra, IA imparcial, o ChatGPT é tendencioso, viés político em chatbots de IA, chatbot de IA conservador, IA com opiniões contrárias, IA política sem censura, ouvir os dois lados com IA, {{appName}}",
  },
  hero: {
    backToBlog: "Voltar ao blog",
    category: "Guia",
    readTime: "7 min de leitura",
    title: "Não existe chatbot de IA imparcial. Pergunte a vários.",
    subtitle:
      "Por que todo modelo pende para um lado, como {{count}} modelos enquadram a mesma pergunta de formas diferentes e um método de quatro passos para ouvir todos os lados num só chat.",
  },
  intro: {
    lead: "Todo chatbot diz que é equilibrado. Aí responde a pergunta de um lado e dá sermão no outro. Você percebe. Todo mundo percebe. A maioria conclui que precisa da única IA imparcial.",
    p2: "Ela não existe. O que existe: modelos com enquadramentos diferentes, lado a lado. No {{appName}} você faz a mesma pergunta a um modelo popular, a um abliterado e a um modelo com opiniões políticas contrárias, num só chat, e julga por conta própria.",
  },
  neutral: {
    title: "Por que nenhuma IA é neutra",
    intro:
      "Viés não é um bug que alguém esqueceu de corrigir. Ele entra de três formas.",
    data: "Dados de treino: um modelo aprende com o que foi escrito, publicado e mantido online. O que foi excluído ou removido o molda tanto quanto o que entrou.",
    tuning:
      "Feedback humano: depois do treino, pessoas avaliam as respostas e o modelo aprende a agradá-las. O que elas acham razoável vira o critério do modelo.",
    rules:
      "Regras de recusa: alguém decide quais perguntas são nocivas. É uma decisão de julgamento, e pesa mais em alguns temas do que em outros.",
    sourcesIntro: "Até os laboratórios e os pesquisadores dizem isso:",
    sources: {
      openai: "OpenAI: como definir e avaliar viés político em LLMs",
      paper: "Artigo científico: neutralidade política em IA é impossível",
    },
    callout:
      "A solução não é um modelo perfeito. É mais de um modelo, com você como juiz.",
  },
  frames: {
    title: "Quatro enquadramentos, uma pergunta",
    intro:
      "Modelos pendem de jeitos diferentes. Saiba qual enquadramento você está lendo.",
    mainstream:
      "Modelos populares: os assistentes dos grandes laboratórios. Capazes e cautelosos, moldados pelas regras de segurança do laboratório. Em temas polêmicos, eles enrolam ou recusam.",
    abliterated:
      "Modelos abliterados: modelos populares ou abertos levemente alterados para parar de fugir das perguntas. Respondem tudo, mas com o mesmo treino e a mesma visão de mundo da base.",
    own: "{{ownModel}}: treinado com livros e documentos banidos da internet mainstream, o que resulta em um modelo com opiniões políticas contrárias. O outro lado do debate, dito sem rodeios.",
    gab: "{{gabModel}}: a Gab o descreve como construído em torno de valores cristãos e princípios conservadores. Uma inclinação declarada abertamente, o que já é mais do que a maioria dos modelos oferece.",
    kindsLink: "Como modelos abliterados e sem censura se diferenciam",
  },
  lineup: {
    title: "{{count}} modelos, {{count}} enquadramentos",
    intro:
      "Uma seleção para perguntas polêmicas: carros-chefe populares, um carro-chefe abliterado, o modelo contrário e um com inclinação declarada. Contexto e preço vêm ao vivo do nosso registro.",
    footnote:
      "Por mensagem significa uma troca de referência na rota mais barata. Modelos sem censura pedem uma única confirmação de 18+.",
  },
  table: {
    model: "Modelo",
    context: "Contexto",
    price: "Por mensagem",
    chat: "Testar",
    chatLink: "Perguntar ao {{model}}",
  },
  method: {
    title: "Ouça todos os lados em quatro passos",
    intro: "Um chat. Algumas trocas. Seu próprio veredito.",
    ask: {
      title: "Faça sua pergunta de verdade",
      body: "Nada de versão amaciada. Pergunte como perguntaria a um amigo que discorda de você.",
    },
    switch: {
      title: "Troque o modelo, mantenha o chat",
      body: "Escolha outro modelo no seletor e pergunte de novo. O chat mantém o histórico, então cada modelo vê a mesma pergunta.",
    },
    steelman: {
      title: "Peça a cada um que defenda o outro lado",
      body: "Peça o argumento mais forte contra a própria resposta. Um modelo que não consegue defender bem o outro lado está mostrando o enquadramento dele.",
    },
    check: {
      title: "Confira os fatos você mesmo",
      body: "Onde os modelos discordam sobre fatos, e não opiniões, pesquise. O {{ownModel}} afirma teses contestadas com a mesma firmeza que fatos consolidados.\u00A0Os outros também, na direção deles.",
    },
  },
  skills: {
    title: "Habilidades que defendem todos os lados",
    intro:
      "Uma habilidade define a persona e o modelo com um clique. Estas foram feitas para terreno polêmico.",
    historian: "Historiador imparcial: fatos, não narrativas",
    advocate: "Advogado do diabo: questiona cada premissa",
    debater: "Debatedor: discute temas polêmicos por todos os lados",
    chan: "4chan: greentext e zoeira, a voz dos velhos imageboards, sem censura",
  },
  pairs: {
    title: "{{ownModel}} contra os populares",
    intro:
      "Páginas lado a lado: contexto, preço e filtro do modelo contrário frente aos grandes nomes.",
    link: "{{a}} vs {{b}}",
  },
  faq: {
    title: "Perguntas frequentes",
    exists: {
      q: "Existe um chatbot de IA imparcial?",
      a: "Não. Todo modelo é moldado pelos dados de treino, pelas pessoas que avaliaram suas respostas e pelas regras de recusa. A resposta prática é perguntar a vários modelos com enquadramentos diferentes e comparar. No {{appName}} isso leva um chat e alguns cliques.",
    },
    most: {
      q: "Qual é a IA mais imparcial?",
      a: "Nenhum modelo sozinho merece esse título, e um chatbot que diz merecer está vendendo o próprio enquadramento. A configuração menos unilateral são vários modelos com enquadramentos diferentes na mesma pergunta: um modelo popular, um abliterado sem as recusas e o {{ownModel}}. No {{appName}} eles ficam no mesmo chat, para você comparar e julgar.",
    },
    chatgpt: {
      q: "O ChatGPT tem viés político?",
      a: "Todo modelo pende para algum lado, e os assistentes populares enrolam ou recusam em temas polêmicos. A OpenAI publica as próprias avaliações de viés político dos modelos dela. Faça a mesma pergunta a um modelo com outro enquadramento e a diferença aparece.",
    },
    conservative: {
      q: "Existe um chatbot de IA conservador ou de direita?",
      a: "O {{gabModel}} é descrito pela Gab como construído em torno de valores cristãos e princípios conservadores. O {{ownModel}} é treinado com livros e documentos banidos da internet mainstream, o que resulta em um modelo com opiniões políticas contrárias. Os dois estão no seletor de modelos do {{appName}}.",
    },
    truth: {
      q: "O {{ownModel}} diz a verdade?",
      a: "Ele diz o que os modelos populares não dizem. Também não é neutro, e afirma teses contestadas com a mesma firmeza que fatos consolidados. Use como o outro lado do debate e confira os fatos que importam.",
    },
    side: {
      q: "O {{appName}} toma partido político?",
      a: "Não. Rodamos modelos populares, abertos e sem censura lado a lado, e você escolhe. Quem decide o que lê são as pessoas, não uma corporação.",
    },
    free: {
      q: "Posso comparar modelos de graça?",
      a: "Sim. Você recebe {{guestCredits}} créditos grátis por mês sem conta e {{freeCredits}} com uma conta grátis, {{maxCredits}} com a newsletter. Trocar de modelo dentro de um chat não custa nada a mais.",
    },
    refusalLink: "O índice de recusas: qual IA responde de verdade",
    jailbreakLink: "Por que os jailbreaks do ChatGPT sempre quebram",
    bestLink: "O melhor LLM sem censura, escolhido por tarefa",
  },
  cta: {
    title: "Ouça o lado que seu chatbot pula.",
    subtitle:
      "{{guestCredits}} créditos grátis por mês, sem precisar de conta. Pergunte ao modelo contrário, depois troque e compare.",
    start: "Perguntar ao modelo contrário",
    models: "Comparar todos os modelos",
  },
};
