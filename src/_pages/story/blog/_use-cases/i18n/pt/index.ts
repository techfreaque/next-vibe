import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  common: {
    back: "Voltar ao blog",
    category: "Guia prático",
    readTime: "3 min de leitura",
    modelsTitle: "Modelos para testar ({{count}})",
    price: {
      chat: "Custo estimado por pergunta e resposta: {{price}}",
      image: "Por imagem: {{price}}",
      video: "Custo estimado por clipe: {{price}}",
    },
    step: {
      prepare: "Prepare a tarefa",
      prompt: "Teste o prompt",
      check: "Confira o resultado",
    },
    action: {
      chat: "Conversar com {{model}}",
      image: "Criar imagem com {{model}}",
      video: "Criar vídeo com {{model}}",
    },
    draftPrompt: "Escrever um prompt com {{model}}",
    bestLink: "best uncensored llm",
    tryTitle: "Teste na prática",
    browseModels: "Ver modelos",
  },
  posts: {
    coding: {
      title: "Modelos sem censura para testar no Claude Code",
      description:
        "Teste no Claude Code um modelo sem censura com suporte a chamadas de ferramenta. Refatore uma exportação de CSV e confira o resultado com um teste de regressão.",
      lead: "O Claude Code pode rodar com um modelo sem censura por meio de um endpoint compatível com a Anthropic. Escolha um modelo com suporte a chamadas de ferramentas, como o {{model}}, para que o agente leia arquivos, edite código e rode testes. Comece com uma refatoração pequena e confira o resultado antes de passar uma tarefa maior.",
      workflowTitle: "Teste um modelo em uma refatoração de CSV",
      prepare:
        "Crie uma chave de API em Configurações depois de fazer uma compra. Defina ANTHROPIC_BASE_URL com a URL base da Anthropic sem /v1, ANTHROPIC_AUTH_TOKEN com a sua chave e ANTHROPIC_MODEL com {{modelId}}. Comece em um repositório pequeno com a árvore de trabalho limpa. O guia de configuração abaixo cobre os outros ajustes de modelo do Claude Code.",
      prompt:
        "Leia src/export.ts. Ele monta linhas CSV concatenando strings. Primeiro adicione um teste de regressão com três linhas: texto simples, uma vírgula dentro de um campo e aspas duplas dentro de um campo. Rode o teste. Depois refatore para uma única função auxiliar toCsvRow(fields) que coloca entre aspas campos com vírgulas, aspas ou quebras de linha e duplica aspas internas. Mantenha todas as assinaturas exportadas. Rode os testes de novo e mostre os dois resultados.",
      check:
        "Revise o diff e rode os testes por conta própria. O teste de regressão deve falhar antes da refatoração e passar depois. Confira se nada foi alterado fora do código CSV. Se o agente falhar em uma chamada de ferramenta, confira supports_tools para o ID escolhido em GET /v1/models.",
      question: "Qual modelo sem censura funciona melhor no Claude Code?",
      answer:
        "Procure suporte a ferramentas e contexto suficiente para o seu repositório e as instruções do agente. Comece com o {{model}} e rode a mesma tarefa de regressão em outro modelo se quiser comparar. GET /v1/models traz o ID de cada modelo e a flag de suporte a ferramentas.",
    },
    text: {
      title: "Gerador de texto com IA sem censura",
      description:
        "Escreva ensaios, pareceres e artigos de opinião a partir das suas fontes. Confira os dados do rascunho antes de publicar.",
      lead: "Um gerador de texto com IA sem censura rascunha um artigo de opinião, ensaio ou nota de posição a partir do seu briefing e das suas anotações. Abra um chat com o {{model}}, diga qual posição quer defender e peça um rascunho apoiado nos fatos que você enviou. Marque qualquer afirmação nova para revisar e conferir antes de publicar.",
      workflowTitle: "Do briefing ao rascunho pronto para revisar",
      prepare:
        "Escreva um briefing de cinco linhas: público, posição, tamanho, tom e a única ação esperada do leitor. Cole abaixo as suas notas já checadas: números, citações e links. Notas rasas geram argumentos rasos.",
      prompt:
        "Escreva um artigo de opinião de 700 palavras para um jornal local defendendo o fim do estacionamento gratuito no centro. Público: pequenos comerciantes que temem perder clientes. Tom: direto, respeitoso e sem jargão. Use apenas os fatos nas minhas notas abaixo e marque qualquer afirmação acrescentada com [CONFERIR]. Abra com o contra-argumento mais forte e responda no segundo parágrafo. Feche com um pedido concreto à câmara municipal.",
      check:
        'Busque [CONFERIR] no rascunho e verifique ou corte cada ocorrência. Compare todos os números com as suas notas. Depois peça uma rodada de revisão: "Corte 15%, mantenha a posição e deixe o terceiro parágrafo mais direto." Se o final ficar em cima do muro, avise o modelo que a conclusão precisa defender o briefing.',
      question: "Um gerador de texto sem censura serve só para ficção?",
      answer:
        "Os mesmos modelos de chat funcionam para não ficção, incluindo editoriais, ensaios e notas de posição. Deixe sua tese clara logo de início, confira o rascunho em busca de afirmações sem respaldo e ajuste a conclusão até ela sustentar exatamente o ponto que você quer.",
    },
    roleplay: {
      title: "Roleplay sem censura no Venice",
      description:
        "Crie uma personagem com {{model}} e comece uma cena. Veja como manter o jeito de falar e recuperar detalhes da trama ao longo da conversa.",
      lead: "O {{model}} é ajustado para roleplay de personagens. Selecione esse modelo no chat, envie uma ficha de personagem e abra com uma situação concreta. Alguns fatos firmes na primeira mensagem dão ao modelo uma referência para voltar quando nomes, jeito de falar ou detalhes da trama começarem a escapar.",
      workflowTitle: "Monte uma cena que se sustenta",
      prepare:
        "Escreva uma ficha de personagem em seis linhas: nome, idade, papel, jeito de falar, o que deseja e uma coisa que jamais faria. Acrescente uma ficha de cena: lugar, horário e quem mais está ali. Guarde as duas em uma nota para colar de novo mais tarde.",
      prompt:
        "Você é Mara Voss, 52 anos, capitã do porto em uma cidade portuária tomada pela neblina em 1890. Você fala em frases curtas e secas e nunca admite medo. Quer descobrir quem afundou o navio de suprimentos. Fique no personagem, escreva apenas as falas e ações de Mara e nunca fale nem aja por mim. Cena: o escritório do porto à meia-noite, chuva batendo nas janelas. Eu sou um jovem funcionário de seguradora que acabou de entrar com um livro-razão encharcado. Comece.",
      check:
        'Depois de dez turnos, pergunte fora do personagem: "(OOC: liste todos os nomes, lugares e fatos que já estabelecemos até aqui.)" Compare a lista com as suas notas. Se algo mudou, corrija em uma linha OOC e cole a ficha de personagem outra vez. Repita sempre que o chat ficar longo ou a voz escorregar.',
      question:
        "Qual é a diferença entre o modelo de roleplay e o modelo geral Venice sem censura?",
      answer:
        "A variante de roleplay é ajustada para sustentar um personagem e manter a cena andando. Escolha o modelo geral da Venice para perguntas e tarefas do dia a dia. Troque de modelo no mesmo chat para comparar como cada um segura um personagem já definido.",
    },
    image: {
      title: "{{model}} gera imagens sem censura?",
      description:
        "O provedor de {{model}} modera os pedidos. Aprenda a gerar imagens a partir de texto e a testar luz, cor e enquadramento em rascunhos rápidos.",
      lead: "O {{model}} fica no nível Abertos do nosso catálogo. O provedor aplica moderação própria e por isso pode recusar prompts explícitos. Use esse modelo para testes rápidos de texto para imagem quando quiser ajustar luz, ângulo ou paleta antes de fechar a composição final.",
      workflowTitle: "Refine um prompt em três rodadas",
      prepare:
        "Monte o prompt primeiro no chat: descreva tema, cenário, luz e estilo, e peça um único prompt compacto de imagem. Abra o gerador de imagens pelo cartão do {{model}} para rodar já com esse modelo selecionado.",
      prompt:
        "Cozinha de um faroleiro ao amanhecer, chaleira de cobre sobre um fogão de ferro fundido, vapor cortado pela luz laranja baixa do sol por uma janela marcada de maresia, foto 35 mm, pouca profundidade de campo, paleta suave de azul-petróleo e âmbar, sem pessoas, sem texto.",
      check:
        "Gere de novo mudando uma variável por vez: luz, depois lente, depois paleta. Guarde a versão que bate com o seu briefing e salve o prompt exato para reutilizar.",
      question: "E se o {{model}} recusar meu prompt?",
      answer:
        "O provedor que hospeda o modelo aplica a própria moderação. Se você precisa de um modelo para temas adultos, procure o nível Sem censura nos cartões de modelos. Essas opções pedem uma confirmação única de maioridade (18+).",
    },
    video: {
      title: "Vídeos com IA sem censura com {{model}}",
      description:
        "Faça um clipe curto com {{model}} a partir de texto. Planeje o movimento de câmera, escolha a duração e confira o resultado.",
      lead: "O {{model}} transforma um prompt de texto em um clipe curto de vídeo. A rota dedicada Sem censura abre espaço para temas mais sombrios, mas ainda pode suavizar parte do conteúdo explícito. Descreva uma ação clara que a câmera consiga acompanhar, escolha a duração do clipe e confira como o movimento se comporta.",
      workflowTitle: "Planeje, escreva, gere e revise",
      prepare:
        "Defina o sujeito, uma única ação, o movimento de câmera e a luz. Abra o gerador de vídeo pelo cartão do {{model}} para selecionar esse modelo. Escolha a duração do clipe e a resolução antes de colar o prompt.",
      prompt:
        "Travelling lento para a frente em uma mulher de sobretudo encharcado de chuva sob um letreiro de neon piscando em um beco estreito à noite. Ela levanta a gola e olha direto para a lente. Luz azul fria e magenta, reflexos no asfalto molhado, granulação de filme.",
      check:
        "Assista ao clipe em tamanho real. Confira se a ação acontece uma só vez, se mãos e rostos mantêm a forma e se a câmera segue o movimento pedido. Se uma ação complexa insistir em sair errada, divida em dois planos.",
      question: "O que a rota de vídeo sem censura ainda pode suavizar?",
      answer:
        "O provedor pode suavizar material explícito mesmo na rota Sem censura. Compare o resultado com o seu plano de cena antes de usar, principalmente quando um detalhe importa para a história.",
    },
  },
};
