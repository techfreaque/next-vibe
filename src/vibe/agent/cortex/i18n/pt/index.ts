/* eslint-disable i18next/no-literal-string */
import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tags: {
    cortex: "Cortex",
  },
  category: "Cortex",
  projectFolder: {
    outside:
      "Esta execução trabalha em {{folder}} e só altera arquivos ali, exceto a pasta .git. Informe um caminho dentro dela.",
    readOnly:
      "Esta execução só pode ler {{folder}}. Para alterar arquivos, inicie com acesso de escrita.",
  },
  pin: {
    loaded: "Regra: este arquivo é carregado em todas as conversas.",
    notLoaded:
      "Salvo, mas não é uma regra: uma conversa só vê este arquivo quando ele combina com o assunto ou é aberto. Fixe para carregar em todas as conversas.",
    archived:
      "Este arquivo está arquivado, por isso não é carregado nas conversas. Fixe para que volte a ser uma regra.",
    unread:
      "Ainda não é uma regra: o texto diz “pinned: true”, mas o arquivo não está fixado e as conversas não o carregam. Fixe o arquivo ou apague essa linha.",
    wrongFolder:
      "“pinned: true” não faz nada aqui: só os arquivos em /memories são carregados em todas as conversas. Se for uma regra, mova o arquivo para lá.",
    others:
      "{{note}} Os arquivos fixados dividem {{totalLimit}} caracteres, os mais recentes primeiro. Não carregados por inteiro: {{paths}}.",
    on: "Regra em todos os chats",
    saveFirst: "Salve suas mudanças primeiro",
    badge: "Vale em todos os chats",
    badgeCut: "Longo demais: só o começo vale",
    cutByFile:
      "Este arquivo está fixado, mas é longo demais: {{chars}} caracteres, e cada arquivo fixado carrega até {{fileLimit}}. As linhas {{from}}-{{to}} não chegam às conversas. Encurte o arquivo ou passe essas linhas para um segundo arquivo fixado.",
    cutByTotal:
      "Este arquivo está fixado, mas todos os arquivos fixados juntos carregam até {{totalLimit}} caracteres, os mais recentes primeiro. As linhas {{from}}-{{to}} não chegam às conversas. Encurte ou desafixe outros arquivos.",
  },
  dream: {
    receipt: {
      numbers: "O que foi lido e quanto custou",
      doubts: "Isso ainda está certo?",
      doubtsWhy: "Ficou, porque nas suas mensagens não havia nada sobre isso.",
      documents: "Documentos que você pediu para mudar",
      documentCredits: "{{credits}} créditos",
      lines: "De terceiros, não de você",
      linesWhy:
        "Anotado com a fonte, ainda não está nas suas notas. Se você confirmar, passa para lá.",
      lastRun: "Anotado pela sua IA",
      messages: "Mensagens novas lidas",
      files: "Arquivos alterados lidos",
      changed: "Arquivos atualizados",
      credits: "Créditos",
      unchanged: "Não havia nada para mudar nas notas.",
      more: "Ainda há mais para ler. A próxima execução continua daqui.",
    },
    names: {
      night: "Noite de {{date}}",
      week: "Resumo da semana, {{date}}",
    },
    others: {
      own: "Das suas conversas, {{date}}",
      title: "Anotado de terceiros",
      file: "Segundo {{path}}, {{date}}",
      agreed:
        'Segundo uma resposta que você aceitou no chat "{{chat}}", {{date}}',
    },
    noRoom:
      "Não há créditos suficientes para a revisão da memória: a próxima parte precisa de até {{credits}}. Nada foi cobrado e nada se perde, a próxima revisão continua daqui.",
    unreadable: "A resposta do modelo não era uma lista de alterações.",
    stopped:
      "A revisão da memória foi interrompida. O que ficou pronto permanece, o resto espera a próxima revisão.",
    chatTitle: "Revisão da memória {{day}}",
    conflict:
      "{{path}} foi alterado depois que a revisão da memória o leu. O texto mais recente fica, e nada desta parte foi salvo.",
    notStored:
      "Não foi possível salvar esta parte da revisão da memória. Nenhum arquivo mudou. A próxima revisão vai retomá-la.",
  },
  refused: {
    needsProposal:
      'O usuário não citou {{path}}. Excluir ou mover um arquivo assim, ou alterar mais de {{limit}} deles, precisa do OK dele. Nada foi alterado. Chame {{tool}} com {"changes":[{"path":"...","action":"change","what":"..."}]} e liste cada arquivo que você quer alterar, mover ou excluir: o usuário vê a lista e confirma. Arquivos novos não precisam de OK.',
    locked:
      "{{path}} está bloqueado. Só o usuário pode alterar, mover, excluir ou desbloquear em Cortex. Diga ao usuário o que você queria mudar.",
    needsApproval:
      "{{path}} está configurado para perguntar ao usuário antes de cada mudança. Nada foi alterado, porque nesta execução não há a quem perguntar. Diga ao usuário qual mudança você quer fazer. Ele pode pedi-la em um chat, onde um cartão pergunta a ele, ou permitir mudanças no arquivo em Cortex.",
    askWithCard:
      "{{path}} está configurado para perguntar ao usuário antes de cada mudança. Nada foi alterado, e o usuário ainda não foi consultado. Chame a ferramenta do Cortex só para esta mudança e sem callbackMode: um cartão então pergunta ao usuário.",
    lockedBecause:
      "{{path}} está bloqueado: {{reason}} Só o usuário pode alterar, mover, excluir ou desbloquear. Diga ao usuário o que você queria mudar.",
    loosen:
      "Só o usuário pode afrouxar a proteção de {{path}}. Você pode adicionar proteção, não remover.",
    isTaken:
      "Agora há outro arquivo em {{path}}. Mova ou renomeie esse primeiro.",
    onlyUserErases:
      "Só você pode excluir arquivos de vez, na lixeira da página dos seus arquivos.",
    isFolder: "{{path}} é uma pasta. Escolha um nome de arquivo dentro dela.",
    skillRules:
      "Esta skill tem regras para o assistente que só o usuário pode remover. Deixe como estão ou peça ao usuário que as altere na skill.",
  },
  scaffold: {
    roots: {
      memories: "memórias",
      documents: "documentos",
    },
    memories: {
      identity: {
        purpose: "Quem é você: nome, função, objetivos e jeito de se comunicar",
      },
      expertise: {
        purpose: "O que você sabe: habilidades, ferramentas e experiência",
      },
      context: {
        purpose:
          "O que está acontecendo agora: projetos em andamento, preferências e restrições",
      },
      life: {
        purpose:
          "Sua situação atual e seus objetivos de carreira, saúde, relacionamentos, finanças, desenvolvimento pessoal e propósito",
      },
    },
    documents: {
      inbox: {
        purpose:
          "Anote tudo aqui assim que surgir. Organize depois, quando souber onde cada coisa se encaixa.",
        icon: "caixa-de-entrada",
      },
      projects: {
        purpose: "Projetos em andamento, cada um com sua subpasta",
        icon: "folder-open",
      },
      knowledge: {
        purpose: "Informações que vale a pena guardar para consultar depois",
        icon: "book-open",
      },
      journal: {
        purpose: "Registros por data com ideias, reflexões e observações",
        icon: "pen-line",
      },
      templates: {
        purpose: "Modelos reutilizáveis para tarefas recorrentes",
        icon: "layout-template",
      },
    },
  },
  templates: {
    memories: {
      identity: {
        name: {
          name: "Nome",
          content:
            "---\npriority: 100\ntags: [identity]\n---\n\n<!-- Seu nome e como você prefere que chamem você. A IA vai preencher isso na primeira conversa. -->\n",
        },
        role: {
          name: "Função",
          content:
            "---\npriority: 100\ntags: [identity, work]\n---\n\n<!-- Sua função profissional, o que você faz e em que contexto trabalha. -->\n",
        },
        goals: {
          name: "Objetivos",
          content:
            "---\npriority: 90\ntags: [identity, goals]\n---\n\n<!-- O que você mais quer criar, alcançar ou melhorar a curto e longo prazo? -->\n",
        },
        communication: {
          name: "Comunicação",
          content:
            "---\npriority: 85\ntags: [identity, style]\n---\n\n<!-- Que tom, nível de detalhe e formato você prefere? O que incomoda você? O que você valoriza? -->\n",
        },
      },
      expertise: {
        skills: {
          name: "Habilidades",
          content:
            "---\npriority: 80\ntags: [expertise]\n---\n\n<!-- Suas habilidades técnicas e profissionais. O que você domina? O que está aprendendo? -->\n",
        },
        tools: {
          name: "Ferramentas",
          content:
            "---\npriority: 75\ntags: [expertise, tech]\n---\n\n<!-- As ferramentas, linguagens, frameworks e plataformas que você usa com frequência. Sua stack preferida. -->\n",
        },
        background: {
          name: "Trajetória",
          content:
            "---\npriority: 70\ntags: [expertise]\n---\n\n<!-- Sua formação, suas experiências e o que levou você a fazer o que faz hoje. Isso ajuda a IA a entender o contexto de cada conversa. -->\n",
        },
      },
      context: {
        projects: {
          name: "Projetos",
          content:
            "---\npriority: 80\ntags: [context, projects]\n---\n\n<!-- Em quais projetos você está trabalhando? O que mais importa agora? -->\n",
        },
        preferences: {
          name: "Preferências",
          content:
            "---\npriority: 70\ntags: [context]\n---\n\n<!-- Como você prefere trabalhar? O que atrapalha seu ritmo? O que ajuda você a se concentrar? -->\n",
        },
        constraints: {
          name: "Limites",
          content:
            "---\npriority: 65\ntags: [context]\n---\n\n<!-- Restrições, regras e pontos inegociáveis que dizem como a IA deve lidar com você. -->\n",
        },
      },
      life: {
        career: {
          name: "Carreira",
          content:
            "---\npriority: 90\ntags: [life, career, goals]\n---\n\n## Situação atual\n\n<!-- Com o que você trabalha hoje? Função, empresa ou projeto, renda e satisfação de 1 a 10. -->\n\n## Objetivos\n\n<!-- Curto prazo (este mês): -->\n<!-- Médio prazo (este ano): -->\n<!-- Longo prazo (3 a 5 anos): -->\n\n## Projetos em andamento\n\n<!-- Quais projetos em /documents/projects/ contribuem para sua carreira agora? De que forma? -->\n\n## Obstáculos\n\n<!-- Qual é o maior obstáculo? O que mudaria se você o resolvesse? -->\n\n## Padrões que se repetem\n\n<!-- O que sempre desperta seu interesse no trabalho? O que tira sua energia? O que dá ânimo? -->\n",
        },
        health: {
          name: "Saúde",
          content:
            "---\npriority: 90\ntags: [life, health, goals]\n---\n\n## Situação atual\n\n<!-- Faça um retrato honesto do seu preparo físico, da sua saúde mental e da qualidade do seu sono. Inclua condições de saúde ou preocupações. -->\n\n## Rotina\n\n<!-- O que você faz de verdade? Anote exercícios, horários de sono e hábitos alimentares. -->\n\n## Energia\n\n<!-- O que dá energia e o que esgota você? Em que momentos do dia ou da semana você rende melhor? -->\n\n## Objetivos\n\n<!-- Curto prazo (este mês): -->\n<!-- Longo prazo (este ano): -->\n\n## Obstáculos\n\n<!-- O que impede você de cuidar melhor da saúde? Tempo, motivação, informação ou ambiente? -->\n",
        },
        relationships: {
          name: "Relacionamentos",
          content:
            "---\npriority: 85\ntags: [life, relationships, goals]\n---\n\n## Pessoas mais próximas\n\n<!-- Quais são as 3 a 5 pessoas mais importantes para você? Pense na pessoa com quem você se relaciona, na família e nas amizades próximas. Como anda a relação com cada uma? -->\n\n## Situação atual\n\n<!-- Como andam suas relações? De quem você está mais próximo? De quem se afastou? -->\n\n## Tempo e atenção\n\n<!-- Quem precisa mais de você agora? A quem dá atenção demais? A quem dá de menos? -->\n\n## Objetivos\n\n<!-- O que você quer construir ou melhorar nas suas relações este ano? -->\n\n## Obstáculos\n\n<!-- O que dificulta isso? Falta de tempo, distância, conflitos em aberto ou situações que você está evitando? -->\n",
        },
        finances: {
          name: "Finanças",
          content:
            "---\npriority: 85\ntags: [life, finances, goals]\n---\n\n## Situação atual\n\n<!-- Renda e gastos mensais. Economias, dívidas e estabilidade financeira de 1 a 10. -->\n\n## Reserva financeira\n\n<!-- Quantos meses você consegue se manter se ficar sem renda? -->\n\n## Objetivos\n\n<!-- Curto prazo (este mês): -->\n<!-- Longo prazo (este ano): -->\n\n## Crescimento\n\n<!-- Como você está construindo patrimônio ou segurança financeira? Pense em investimentos, renda extra e habilidades que geram renda. -->\n\n## Obstáculos\n\n<!-- Qual é sua maior dificuldade ou risco financeiro hoje? -->\n",
        },
        growth: {
          name: "Crescimento",
          content:
            "---\npriority: 85\ntags: [life, growth, learning, goals]\n---\n\n## Foco atual\n\n<!-- O que você está aprendendo ou desenvolvendo? O que começa a fazer sentido? -->\n\n## O que falta aprender\n\n<!-- Que habilidade ou conhecimento faria mais diferença para você agora? -->\n\n## Objetivos\n\n<!-- O que você quer aprender ou dominar este ano? Dê exemplos concretos. -->\n\n## Recursos\n\n<!-- Que livros, cursos, mentores ou comunidades ajudam você? O que está funcionando? -->\n\n## Obstáculos\n\n<!-- O que atrapalha seu progresso? Tempo, foco, acesso ou medo? -->\n",
        },
        purpose: {
          name: "Propósito",
          content:
            "---\npriority: 95\ntags: [life, purpose, values, goals]\n---\n\n## Norte\n\n<!-- Em uma ou duas frases, diga o que dá sentido à sua vida. O que você quer fazer ou construir? -->\n\n## Valores centrais\n\n<!-- De 3 a 5 valores que guiam suas decisões na prática. Pense nos que você vive de verdade. -->\n\n## O que é sucesso para você\n\n<!-- Daqui a 5 anos, como seria uma vida bem vivida para você? -->\n",
        },
      },
    },
    documents: {
      meetingNotes: {
        name: "Notas de reunião",
        content:
          "---\ntype: template\ntags: [meetings, template]\n---\n\n# Registro da reunião de [Date]\n\n**Participantes:**\n**Objetivo:**\n\n## Contexto\n\nExplique em poucas palavras o motivo da reunião.\n\n## Pauta\n\n1.\n2.\n3.\n\n## Principais decisões\n\n-\n\n## Próximos passos\n\n- [ ] @person - tarefa - prazo [date]\n\n## Anotações\n\n---\n*Movido de /documents/inbox*\n",
      },
      projectBrief: {
        name: "Resumo do projeto",
        content:
          "---\ntype: template\ntags: [projects, template]\nstatus: draft\n---\n\n# Resumo do projeto: [Name]\n\n**Responsável:**\n**Início:**\n**Meta:**\n\n## Problema\n\nQue situação precisa mudar? Resuma em um parágrafo.\n\n## Objetivo\n\nEm uma frase, diga que resultado você quer atingir. Inclua uma medida, se possível.\n\n## Escopo\n\n**Inclui:**\n-\n\n**Fica de fora:**\n-\n\n## Critérios de sucesso\n\n- [ ]\n- [ ]\n\n## Riscos\n\n| Risco | Probabilidade | Impacto | Mitigação |\n|------|-----------|--------|------------|\n|      |           |        |            |\n\n## Recursos\n\nLinks, referências e trabalhos anteriores.\n",
      },
      weeklyReview: {
        name: "Resumo da semana",
        content:
          "---\ntype: template\ntags: [review, weekly, template]\n---\n\n# Semana de [Date]\n\n## O que entreguei\n\n-\n\n## O que ficou pendente\n\n-\n\n## O que me atrapalhou\n\n-\n\n## O que aprendi\n\n-\n\n## Prioridades da próxima semana\n\n1.\n2.\n3.\n\n## Nível de energia (1–10)\n\nNo trabalho:\nNa vida pessoal:\n\n---\n*Use menos de 200 palavras. Preencha rápido, com o essencial.*\n",
      },
      decisionLog: {
        name: "Registro de decisões",
        content:
          "---\ntype: template\ntags: [decisions, architecture, template]\n---\n\n# Decisão: [Title]\n\n**Data:**\n**Status:** proposed | accepted | superseded | deprecated\n**Quem decidiu:**\n\n## Contexto\n\nQue situação exigiu essa decisão? Quais são as restrições?\n\n## Opções avaliadas\n\n### Opção A: [Name]\n\n**Vantagens:**\n**Desvantagens:**\n\n### Opção B: [Name]\n\n**Vantagens:**\n**Desvantagens:**\n\n## Decisão\n\nEscolhemos a **Opção [X]** porque:\n\n## Consequências\n\n**Positivas:**\n**Negativas:**\n**Neutras:**\n\n---\n*Inclua um link para este arquivo no resumo do projeto ou no comentário de código correspondente.*\n",
      },
      knowledgeArticle: {
        name: "Artigo de referência",
        content:
          "---\ntype: template\ntags: [knowledge, reference, template]\n---\n\n# [Topic]\n\n**Última verificação:**\n**Fonte:**\n\n## Resumo\n\nExplique em um parágrafo o que é, por que importa e quando se aplica.\n\n## Como funciona\n\nExplique só o que for necessário para entender ou aplicar.\n\n## Quando usar\n\n-\n-\n\n## Quando evitar\n\n-\n\n## Exemplos\n\n```\ncole um exemplo aqui\n```\n\n## Referências\n\n-\n",
      },
    },
  },
  enums: {
    nodeType: {
      file: "Arquivo",
      dir: "Pasta",
    },
    viewType: {
      list: "Lista",
      kanban: "Kanban",
      calendar: "Calendário",
      grid: "Grade",
      wiki: "Wiki",
    },
    syncPolicy: {
      sync: "Sincronizar",
      local: "Só local",
    },
    protectionMode: {
      none: "A IA pode alterar",
      confirm: "A IA pergunta a você antes",
      block: "Só você pode alterar",
    },
    creditFeature: {
      write: "Escrever",
      edit: "Editar",
      search: "Buscar",
      embedding: "Embedding",
    },
  },
  folderNames: {
    memories: "Memórias",
    documents: "Documentos",
    threads: "Chats",
    uploads: "Arquivos enviados",
    gens: "Mídia criada",
    searches: "Buscas na web",
    skills: "Habilidades",
    favorites: "Favoritos",
    tasks: "Tarefas",
    ssh: "Computadores",
    identity: "Sobre você",
    expertise: "Seus conhecimentos e habilidades",
    context: "Preferências e projetos",
    life: "Sua vida",
    inbox: "Para organizar",
    projects: "Projetos",
    knowledge: "Conhecimento",
    journal: "Diário",
    templates: "Modelos",
    media: "Mídia salva",
    dreamLog: "Relatórios da noite",
    private: "Privados",
    shared: "Compartilhados",
    public: "Públicos",
    background: "Automáticos",
    images: "Imagens",
    audio: "Áudio",
    video: "Vídeos",
    other: "Outros",
  },
  folderPurposes: {
    memories:
      "O que sua IA sabe sobre você. Ela usa isto quando combina com o chat.",
    documents:
      "Suas notas e arquivos. Sua IA consulta aqui quando você precisa.",
    threads: "Todos os seus chats. Cada um abre como chat.",
    uploads:
      "Arquivos que você anexou em chats. Eles somem quando o chat é excluído, então salve o que quiser guardar.",
    gens: "Imagens, áudio e vídeos que sua IA criou. Eles somem quando o chat é excluído, então salve o que quiser guardar.",
    searches: "O que sua IA pesquisou na web.",
    skills: "Papéis que sua IA pode assumir. Cada um abre como habilidade.",
    favorites: "As habilidades que você deixa à mão.",
    tasks: "O que sua IA faz em horários marcados.",
    ssh: "Computadores em que sua IA pode trabalhar.",
  },
  mounts: {
    memory: "Memória",
    document: "Documento",
    thread: "Conversa",
    skill: "Habilidade",
    task: "Tarefa",
    favorite: "Favorito",
  },
  memoryBudget: {
    title: "Memória por resposta",
    start:
      "Antes de cada resposta, a IA lê as primeiras linhas de até {{notes}} notas. O que não cabe continua salvo, e a IA pode consultar.",
    full: "Antes de cada resposta, a IA lê as primeiras linhas das suas notas e até {{words}} palavras na íntegra, começando pelas mais relevantes.",
    cost: "Com este modelo, são até {{credits}} créditos a mais por resposta, menos se você tiver poucas notas.",
    free: "Com este modelo, isso não custa nada a mais.",
    limited:
      "Você escolheu {{chosen}} tokens, mas só cabem {{used}}: o resto é necessário para suas mensagens e a resposta. Aumente a duração da conversa ou escolha um modelo maior para usar todo o seu ajuste.",
    off: "A memória está desligada, então a IA não lê nada dela. Seu ajuste continua salvo.",
    infoTitle: "O que conta",
    infoBody:
      "Suas notas salvas e, na mesma proporção, trechos dos seus documentos. Notas fixadas são sempre lidas. Se a IA trabalha em várias etapas, o custo conta em cada uma.",
    infoMax:
      "Aqui cabem no máximo {{max}} tokens. O resto fica livre para instruções, ferramentas, suas mensagens e a resposta.",
    max: "máx. com esta duração",
  },
  button: {
    label: "Cortex",
    title: "Cortex: memória da IA",
    memoryOffTitle: "A memória está desligada",
    memoryOffDescription:
      "Este favorito não usa nem salva memórias ou arquivos do Cortex. Tudo o que foi salvo continua lá. Para usar, ative Memória no favorito.",
    unavailableTitle: "Cortex indisponível",
    unavailableDescription:
      "O Cortex só está disponível em conversas privadas e compartilhadas. Inicie uma conversa privada para usar a memória da sua IA.",
  },
  protection: {
    title: "Quem pode mudar",
  },
  nav: {
    back: "Voltar",
    actions: {
      list: "Explorar",
      read: "Ver",
      write: "Escrever",
      edit: "Editar",
      delete: "Excluir",
      move: "Mover",
      search: "Buscar",
      tree: "Árvore",
      saveMedia: "Guardar no Cortex",
      history: "Histórico",
    },
    automaticMedia:
      "Coleção automática: estes arquivos pertencem aos chats deles e são apagados junto. Use “Guardar no Cortex” em um arquivo para manter uma cópia que fica.",
  },
};
