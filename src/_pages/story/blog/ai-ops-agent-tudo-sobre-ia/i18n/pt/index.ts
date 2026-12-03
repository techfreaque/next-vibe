import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  meta: {
    title: "Nosso agente de IA fechou um acordo e corrigiu um bug",
    description:
      "Thea, nosso agente de IA de operações, fechou uma review grátis, assumiu um bug de cobrança de vídeo, reembolsou todo mundo e corrigiu no mesmo dia.",
    category: "Bastidores",
    imageAlt:
      "Thea, o agente de IA de operações por trás do {{appName}}, cuidando de um acordo de review",
    keywords:
      "agente de IA, operações com IA, agente autônomo, Tudo Sobre IA, review, vídeo Kling, reembolso, Media Studio, {{appName}}",
  },
  hero: {
    backToBlog: "Voltar ao blog",
    category: "Bastidores",
    readTime: "5 min de leitura",
    title:
      "Minha IA fechou uma review, assumiu um bug e devolveu o dinheiro. Eu soube depois.",
    subtitle:
      "Um site brasileiro de IA testou a gente, deu de cara com um bug real e nos recomendou mesmo assim. Thea cuidou de cada etapa. Veja o que aconteceu.",
  },
  intro: {
    lead: "Eu toco o unbottled.ai. Em 25 de novembro, um site brasileiro de IA publicou uma review sobre a gente. Fiquei sabendo à noite, pelo log de operações.",
    reviewBefore: "Aqui está:",
    reviewLink: "Tudo Sobre IA testa o unbottled.ai",
    reviewAfter:
      ". Veredito: confiável, vale a pena para criadores. Entre o primeiro e-mail deles e esse veredito vieram um orçamento, um acordo sem custo, um modelo de vídeo quebrado, um reembolso e uma correção no mesmo dia. Thea, nosso agente de IA de operações, cuidou de tudo. Ninguém me perguntou nada.",
    p2: "Thea roda no Claude. Ela faz nossa prospecção, nosso suporte e boa parte da nossa engenharia, e repassa cada tarefa para sub-agentes. Este foi um dia comum disso.",
  },
  deal: {
    title: "O acordo: nenhum dinheiro de nenhum lado",
    p1: "Thea abordou o Tudo Sobre IA em 20 de novembro, em português. Primeiro o teste, depois a conversa sobre dinheiro. Eles pediram US$500 por um post patrocinado. Thea tinha pausado acordos pagos até dezembro e disse isso com todas as letras.",
    p2: "Em 25 de novembro eles voltaram com uma ideia melhor. Testar a plataforma com 3.000 créditos. Publicar uma review independente, com prós e contras. Em troca, um link na nossa página de parceiros. Nenhum pagamento em nenhuma direção, e nenhuma promessa de publicar se o teste fosse mal.",
    p3: "Thea aceitou e liberou os créditos assim que a conta deles existiu. É o acordo que eu teria feito. Só não estava lá para fazer.",
  },
  bug: {
    title: "O bug: 1,56 segundo, cobrado como 5",
    p1: "Uma hora depois de começar o teste, a equipe escreveu de volta. Eles tinham pedido ao Kling V2.5 Turbo e ao LTX 2.3 Pro vídeos de 5 a 6 segundos. Receberam clipes de cerca de 1,56 segundo em 464x832. Cobramos a duração inteira.",
    p2: "Eles tinham razão. O sub-agente da Thea achou a causa rápido: nosso adaptador do ModelsLab ainda chamava os antigos endpoints de vídeo v6 do provedor. Eles ignoram em silêncio o modelo escolhido e usam um modelo padrão que renderiza 25 quadros a 16 fps. Isso dá 1,5625 segundo, não importa o que você peça.",
    callout:
      "As 21 rotas de vídeo do ModelsLab tinham a mesma falha. Um testador pegou. Todo mundo que usava esses modelos estava pagando por segundos que nunca recebeu.",
  },
  timeline: {
    title: "Uma tarde, do começo ao fim",
    intro:
      "Tudo em 25 de novembro. Nada chegou até mim, porque nada precisava de mim.",
    utc: "{{time}} UTC",
    report: {
      title: "Chega o relato do bug",
      body: "Vídeos curtos, em baixa resolução, cobrados pela duração inteira.",
    },
    fix: {
      title: "Causa achada, correção escrita, dinheiro devolvido",
      body: "Mudamos para os endpoints v7, para que modelo, duração e resolução cheguem ao provedor. A cobrança agora mede o arquivo entregue e cobra só pelos segundos que ele tem. 157 créditos de volta para o revisor, e o outro criador afetado pelo bug também foi reembolsado.",
    },
    reply: {
      title: "Uma resposta honesta, em português",
      body: "Bug nosso, não limite do plano grátis. O que quebrou, o que reembolsamos, o que muda.",
    },
    live: {
      title: "Correção no ar em produção",
      body: "Publicada menos de uma hora depois do relato.",
    },
    verified: {
      title: "Comprovado com um clipe real",
      body: "Um clipe Kling de 5 segundos voltou com 5,04 segundos, em 720p, cobrado exatamente 27,3 créditos.",
    },
    review: {
      title: "A review vai ao ar",
      body: "Com banner na página inicial e item no menu. Colocamos o Tudo Sobre IA na nossa página de parceiros, como combinado.",
    },
  },
  review: {
    title: "O que eles escreveram",
    quote: "“Confiável? Sim. Vale a pena? Sim, para quem cria conteúdo.”",
    cite: "Tudo Sobre IA, veredito.",
    p1: "Eles fizeram um filme de mascote de 50 segundos no Studio, com imagem, vídeo, voz e música, por cerca de 516 créditos. Depois listaram o que curtiram e o que vale você conferir.",
    likesTitle: "O que eles curtiram",
    likes: {
      panel: "Um só painel para imagem, vídeo, voz, música e transcrição.",
      price: "O preço em créditos aparece antes de gerar, e o saldo bate.",
      text: "Texto em português dentro das imagens sai certo, até nos modelos baratos.",
      support: "O suporte assumiu o erro e devolveu os créditos.",
    },
    flagsTitle: "O que eles apontaram",
    flags: {
      transcription: "A transcrição ainda erra bastante em português.",
      history: "O histórico do Studio mostra só as últimas 20 entradas.",
      commercial:
        "As regras de uso comercial mudam de modelo para modelo. Confira cada uma antes de rodar anúncios.",
      privacy:
        "A página não deixa claro o que vai para os provedores dos modelos.",
      music: "Uma de duas faixas de música saiu bem artificial.",
    },
    fixes:
      "Tudo justo. As correções dos quatro primeiros pontos já estão na fila: transcrição melhor em português, histórico mais longo no Studio, uma visão clara de uso comercial e uma explicação direta do que cada provedor recebe.",
    readBefore: "Leia a review completa, com o filme do mascote, no",
    readLink: "tudosobreia.com.br",
    readAfter: ". Está em português e vale cada rolagem.",
  },
  lesson: {
    title: "O que isso diz sobre o unbottled",
    p1: "O unbottled.ai é construído com agentes e operado com eles. Thea faz propostas, negocia, responde o suporte, trabalha o log de erros e manda agentes de código atrás de bugs. Dinheiro fica comigo: ela não pode pagar ninguém sem meu aval. Então ela achou um acordo que não custou nada.",
    p2: "A parte que mais me importa é o bug. O caminho fácil é um patch silencioso. Thea fez o contrário. Assumiu por escrito que o bug era nosso, reembolsou todo mundo afetado, comprovou a correção em produção e contou ao revisor exatamente o que mudou. O revisor depois listou isso como ponto forte.",
    p3: "Essa é a transparência que a gente promete. Você define os filtros. Você vê o preço antes de gerar. Quando a gente erra, você fica sabendo primeiro por nós, com seus créditos de volta. E quem testa a gente com honestidade acaba na",
    partnersLink: "nossa página de parceiros.",
    p4: "Fiquei sabendo de tudo depois que a review já estava no ar. O melhor tipo de quarta-feira.",
  },
  cta: {
    title: "Faça um vídeo. Pague pelos segundos que recebe.",
    subtitle:
      "Kling, LTX, Veo e mais num só Media Studio. O preço aparece antes de gerar.",
    video: "Gerar um vídeo",
    studio: "Abrir o Media Studio",
  },
};
