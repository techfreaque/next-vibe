import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  meta: {
    title: "Wan 3.0: como usar, preço e limites | {{appName}}",
    description:
      "Wan 3.0 no {{appName}}: do storyboard ao clipe, as entradas que funcionam, quanto custa por segundo e por clipe e por que o filtro depende do provedor.",
    category: "Guia de modelos",
    imageAlt: "{{appName}}: guia do modelo de vídeo Wan 3.0",
    keywords:
      "Wan 3.0, Wan 3.0 uncensored, Wan 3.0 sem censura, Wan 3 uncensored, Wan vídeo, Alibaba Wan 3.0, como usar o Wan 3.0, quanto custa o Wan 3.0, Wan 3.0 imagem para vídeo, Wan 3.0 duração, Wan 3.0 primeiro e último frame, storyboard para vídeo com IA, {{appName}}",
  },
  hero: {
    backToBlog: "Voltar ao blog",
    category: "Guia de modelos",
    readTime: "8 min de leitura",
    title: "Wan 3.0: do storyboard ao vídeo",
    subtitle:
      "O modelo de vídeo da Alibaba com um saldo só: o que ele aceita como entrada, quanto custa um clipe e por que a pergunta sobre filtro depende de quem serve o modelo.",
  },
  intro: {
    lead: "Wan 3.0 é o modelo de vídeo da Alibaba. No {{appName}}, ele roda pelo {{provider}} no nosso nível Aberto: entra texto ou uma imagem inicial, sai um clipe de {{minSeconds}} a {{maxSeconds}} segundos, em {{resolutions}}, com som nativo. A partir de {{lowRate}} créditos por segundo.",
    p2: "Resposta direta para a busca que traz a maioria das pessoas até aqui: o {{wan30}} padrão não é sem censura, o {{wan30Uncensored}} é. O {{appName}} tem os dois. O mesmo nome de modelo é servido com regras diferentes por provedores diferentes. Abaixo: essas regras, um storyboard seguro virando clipes passo a passo, cada entrada, custos reais e os limites.",
    unavailable:
      "O Wan 3.0 não está disponível nesta instância agora. Os fatos sobre política abaixo continuam valendo; os preços só aparecem para modelos ativos.",
  },
  policy: {
    title: "O Wan 3.0 é sem censura? Depende do provedor",
    intro:
      "Os pesos de um modelo são uma coisa. As regras do serviço que o roda são outra. Conferido em 3 de dezembro de 2026:",
    ours: "No {{appName}}: o Wan 3.0 roda pelo {{provider}} e fica no nosso nível Aberto. Não adicionamos filtro próprio, mas a moderação do provedor vale. Um job recusado não custa nada.",
    openrouter:
      "OpenRouter: os termos exigem que você siga os termos do modelo e do provedor que usa, e permitem que ele faça triagem das entradas. Para o Wan 3.0, o OpenRouter lista a Alibaba como provedora.",
    venice:
      "Venice.ai: a lista pública de modelos marca as variantes próprias do Wan 3.0 como sem censura. O {{appName}} oferece essa versão como {{wan30Uncensored}}, ao lado da padrão.",
    takeaway:
      "Ou seja, “Wan 3.0 uncensored” é uma característica do serviço, não do nome do modelo. Confira quem de fato roda o seu job.",
    uncensoredHere:
      "{{videoTiers}} {{wanSpecs}}",
    lustifyLink: "Guia do Lustify v8: imagens fotorrealistas sem censura",
  },
  inputs: {
    title: "Entradas e controles, um por um",
    intro:
      "O que o gerador de vídeo envia ao Wan 3.0 nesta rota. No chat, a IA repassa os mesmos ajustes quando você pede.",
    colInput: "Entrada",
    colStatus: "Status",
    colNote: "O que saber",
    status: {
      works: "Funciona",
      notAvailable: "Indisponível",
      notForwarded: "Não enviado",
      notCovered: "Fora deste guia",
      alwaysOn: "Sempre ligado",
      off: "Desligado",
    },
    rows: {
      prompt: {
        name: "Prompt de texto",
        note: "Até {{promptChars}} caracteres. Assunto, ação, câmera, luz, som.",
      },
      firstFrame: {
        name: "Imagem inicial",
        note: "Vira o primeiro frame. Isso é imagem para vídeo.",
      },
      lastFrame: {
        name: "Imagem final",
        note: "Fixa o último frame. O modelo anima do início ao fim.",
      },
      references: {
        name: "Vídeo ou áudio de referência",
        note: "O OpenRouter lista entradas de vídeo e áudio para o Wan 3.0. Não verificamos isso nesta rota, então este guia não conta com elas.",
      },
      negative: {
        name: "Prompt negativo",
        note: "O campo existe na página do gerador, mas não é repassado nesta rota. Descreva o que você quer ver.",
      },
      duration: {
        name: "Duração",
        note: "{{minSeconds}} a {{maxSeconds}} segundos.",
      },
      resolution: {
        name: "Resolução",
        note: "{{resolutions}}. Quanto maior, mais caro por segundo.",
      },
      aspect: {
        name: "Proporção",
        note: "{{aspects}}.",
      },
      audio: {
        name: "Som",
        note: "O áudio nativo é gerado junto com a imagem em todo clipe desta rota.",
      },
    },
  },
  workflow: {
    title: "Fluxo de trabalho: um storyboard seguro vira três clipes",
    intro:
      "Projeto de exemplo: uma abertura de 3 planos para um curta sobre um faroleiro. Nada gráfico. A lista de planos abaixo é um exemplo do que você escreveria; não mostramos resultado, porque cada geração sai diferente.",
    storyboardLabel: "Storyboard de exemplo (o que você escreve)",
    shots: {
      one: "Plano 1, aberto: um farol branco numa ponta de pedra ao entardecer, ondas lá embaixo, aproximação lenta, vento e gaivotas.",
      two: "Plano 2, fechado: mãos calejadas riscam um fósforo e acendem um lampião a óleo, chama tremulando quente, o chiado do fogo.",
      three:
        "Plano 3, aberto: o facho de luz varre o mar escuro, câmera parada, um zumbido grave e o mar quebrando ao longe.",
    },
    steps: {
      write: {
        title: "Um plano, um prompt",
        body: "Escreva cada plano como um clipe próprio: assunto, ação, movimento de câmera, luz, som. O Wan 3.0 gera som, então diga qual som você quer.",
      },
      frames: {
        title: "Opcional: uma imagem inicial para cada plano",
        body: "Gere uma imagem fixa por plano com um modelo de imagem e anexe como imagem inicial. A mesma paleta em todas as imagens mantém os planos coerentes. Adicione uma imagem final quando o último frame precisar cair exatamente onde você quer.",
      },
      draft: {
        title: "Rascunhe barato",
        body: "Rode os três planos primeiro em {{lowRes}} e {{draftSeconds}} segundos. O conjunto custa {{draftTotal}} créditos ({{draftTotalPrice}}). Acerte os prompts aqui, não na renderização final.",
      },
      final: {
        title: "Renderize os aprovados",
        body: "Rode de novo os prompts aprovados em {{finalRes}} e {{finalSeconds}} segundos na página do gerador de vídeo: {{finalTotal}} créditos ({{finalTotalPrice}}) pelos três planos.",
      },
      edit: {
        title: "Monte no seu editor",
        body: "Baixe os clipes e junte tudo em qualquer editor de vídeo. O {{appName}} não emenda clipes.",
      },
    },
    generatorLink: "Abrir o gerador de vídeo com o Wan 3.0",
  },
  cost: {
    title: "Quanto custa o Wan 3.0 aqui",
    intro:
      "Créditos por segundo vezes a quantidade de segundos. As tarifas abaixo incluem a nossa margem de {{markup}}%. 1 crédito = {{creditValue}}.",
    colResolution: "Resolução",
    colRate: "Créditos / segundo",
    colChat: "Clipe de {{chatSeconds}} s",
    colLong: "Clipe de {{maxSeconds}} s",
    defaultResolution: "Padrão do provedor",
    reported:
      "O Wan 3.0 roda pelo OpenRouter, que informa o custo real do provedor em cada job. Cobramos esse custo mais a nossa margem, então o valor final pode ficar um pouco abaixo ou acima das tarifas listadas.",
    failed:
      "Os créditos só saem depois que o clipe é entregue. Job com falha, prompt recusado, tempo esgotado: nada é cobrado.",
    plans:
      "Planos a partir de {{subPrice}} por mês. Pacotes de créditos complementam qualquer plano.",
    pricingLink: "Ver planos e pacotes de créditos",
  },
  decide: {
    title: "Wan 3.0 ou outro modelo de vídeo?",
    intro: "Escolha pelas especificações que você precisa, não pelo hype.",
    use: "Escolha o Wan 3.0 para tomadas longas de até {{maxSeconds}} segundos, frame inicial e final, som na mesma geração e {{highRes}} no topo da faixa.",
    compare:
      "Em dúvida entre ele e o Seedance 2.5? O comparativo mostra os dois lado a lado, com os mesmos trabalhos e seus preços.",
    compareLink: "Seedance vs Wan: o guia para decidir",
    allLink: "Todos os modelos de vídeo comparados, com preços",
  },
  limits: {
    title: "Os limites, sem rodeios",
    intro: "Conheça as bordas antes de gastar.",
    filter:
      "Nível Aberto: não aplicamos censura própria, mas a moderação do provedor vale. Conteúdo explícito pode ser recusado antes de chegar ao modelo.",
    chat: "{{chatSettings}}",
    time: "Um clipe leva de um minuto a vários minutos.",
    references:
      "Este guia cobre só a imagem inicial e a final. Outras entradas de referência listadas pelos provedores não foram verificadas nesta rota.",
    legacy:
      "Versões antigas do Wan ({{legacyNames}}) estão marcadas como legadas e ficaram fora deste guia.",
    stitch:
      "Um clipe por pedido. Filmes com vários planos você monta no seu editor.",
  },
  faq: {
    title: "Perguntas frequentes",
    uncensored: {
      q: "O Wan 3.0 é sem censura?",
      a: "{{wanAnswer}} {{wanSpecs}}",
    },
    length: {
      q: "Qual a duração máxima de um clipe do Wan 3.0?",
      a: "De {{minSeconds}} a {{maxSeconds}} segundos por clipe nesta rota. {{chatLength}}",
    },
    cost: {
      q: "Quanto custa o Wan 3.0?",
      a: "De {{lowRate}} créditos por segundo em {{lowRes}} até {{highRate}} em {{highRes}}, margem incluída. Um clipe de {{chatSeconds}} segundos em {{lowRes}} custa {{chatLowCredits}} créditos ({{chatLowPrice}}).",
    },
    image: {
      q: "O Wan 3.0 consegue animar a minha imagem?",
      a: "Sim. Anexe a imagem em um chat ou defina como imagem inicial na página do gerador de vídeo. Adicione uma segunda imagem como frame final para fixar o desfecho.",
    },
    audio: {
      q: "O Wan 3.0 gera som?",
      a: "Sim. Esta rota gera áudio nativo em todo clipe. Descreva o som no prompt.",
    },
    negative: {
      q: "O prompt negativo funciona com o Wan 3.0?",
      a: "Não nesta rota: o campo não é repassado. Descreva o que você quer ver.",
    },
    older: {
      q: "O que aconteceu com o Wan 2.x?",
      a: "Marcados como antigos no {{appName}}: {{legacyNames}}. Modelos Wan atuais: {{currentWanNames}}.",
    },
    imageLink: "Gerador de imagens com IA sem censura: modelos ativos e preços",
    faqLink: "FAQ de IA sem censura: respostas diretas",
  },
  sources: {
    title: "Fontes",
    intro: "Fontes primárias, conferidas em 3 de dezembro de 2026.",
    items: {
      openrouterModel:
        "OpenRouter, página do modelo Wan 3.0: provedor, entradas, durações, resoluções, preço de tabela.",
      openrouterTerms:
        "Termos de serviço do OpenRouter: valem os termos do modelo e do provedor, triagem de entradas.",
      veniceModels:
        "API do Venice, lista ao vivo de modelos de vídeo: marcação sem censura nas variantes do Wan 3.0.",
      registry:
        "Nosso registro de modelos de vídeo (código aberto): rota, nível, durações, tarifas, áudio.",
    },
  },
  cta: {
    title: "Primeiro o storyboard. Depois o render.",
    subtitle:
      "O Wan 3.0 já abre selecionado na página do gerador de vídeo. Rascunhe em {{lowRes}}, finalize em {{highRes}}.",
    generate: "Abrir o Wan 3.0",
    compare: "Seedance vs Wan",
  },
};
