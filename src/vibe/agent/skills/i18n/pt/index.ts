import { translations as labels } from "next-vibe/agent/skills/labels/i18n/pt";

import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  id: {
    category: "Ferramentas de IA",
    tags: {
      skills: "habilidades",
    },
    voices: {
      MALE: "Voz masculina",
      FEMALE: "Voz feminina",
    },
    enums: {
      category: {
        companion: "Companhia",
        assistant: "Assistentes",
        coding: "Programação",
        creative: "Criatividade",
        writing: "Escrita",
        analysis: "Análise",
        roleplay: "Interpretação de personagens",
        education: "Educação",
        controversial: "Temas polêmicos",
        background: "Em segundo plano",
        custom: "Personalizadas",
      },
      ownershipType: {
        system: "Habilidade integrada",
        user: "Criada por você",
        public: "Da comunidade",
      },
    },

    get: {
      title: "Consultar habilidade",
      dynamicTitle: "Habilidade {{name}}",
      description: "Consulte uma habilidade pelo ID.",
      container: {
        title: "Detalhes da habilidade",
        description: "Veja os detalhes da habilidade solicitada.",
      },
      backButton: {
        label: "Voltar às habilidades",
      },
      openFullPage: "Abrir página completa",
      editButton: {
        label: "Editar habilidade",
      },
      customizeButton: {
        label: "Personalizar habilidade",
      },
      deleteButton: {
        label: "Excluir habilidade",
      },
      addToFavoritesButton: {
        label: "Adicionar aos favoritos",
      },
      inCollection: "Na coleção",
      useNow: "Usar agora",
      goToChat: "Ir para o chat",
      addAnother: "Adicionar outra",
      addAnotherTooltip:
        "Adicione outra versão dessa habilidade à sua coleção.",
      variants: {
        title: "Variantes",
      },
      addToCollection: "Adicionar à sua coleção",
      addAllToFavorites: "Adicionar todas",
      quickAdd: "Adicionar direto",
      tweakAndAdd: "Ajustar e adicionar",
      edit: "Editar",
      copyAndCustomize: "Copiar e personalizar",
      delete: "Excluir",
      actions: "Ações",
      designSelector: {
        label: "Layout",
        current: "Atual",
        a: "A · App Store",
        b: "B · Cabeçalho dividido",
        c: "C · Card em destaque",
        d: "D · Duas linhas",
      },
      addVariant: "Adicionar variante",
      addVariantHint: "Outro modelo, personalidade ou estilo",
      yourskill: "Sua habilidade",
      signupPrompt: {
        title: "Deixe esta habilidade do seu jeito",
        description:
          "Crie uma conta para salvar sua própria versão com os ajustes que você quiser.",
        backButton: "Voltar",
        signupButton: "Criar conta",
        loginButton: "Entrar",
      },
      id: {
        label: "ID da habilidade",
        description: "Slug ou ID legível da habilidade",
      },
      systemPrompt: {
        label: "Prompt do sistema",
        copy: "Copiar",
        copied: "Copiado!",
        view: "Ver prompt completo",
      },
      models: {
        brain: "Cérebro",
        eyes: "Olhos",
        ears: "Ouvidos e voz",
        media: "Mídia",
        slots: {
          chat: "Chat",
          imageVision: "Análise de imagens",
          videoVision: "Análise de vídeos",
          stt: "Transcrição de fala",
          tts: "Síntese de voz",
          audioVision: "Análise de áudio",
          imageGen: "Geração de imagens",
          musicGen: "Geração de músicas",
          videoGen: "Geração de vídeos",
        },
      },
      response: {
        skill: {
          title: "Habilidade",
          id: { content: "ID da habilidade" },
          name: { content: "Nome da habilidade" },
          description: { content: "Descrição da habilidade" },
          icon: { content: "Ícone da habilidade" },
          systemPrompt: { content: "Prompt do sistema" },
          category: { content: "Categoria" },
          source: { content: "Origem" },
          preferredModel: { content: "Modelo preferido" },
          voice: { content: "Voz" },
          modelSelection: { title: "Seleção de modelo" },
          selectionType: { content: "Tipo de seleção" },
          minIntelligence: { content: "Inteligência mínima" },
          maxIntelligence: { content: "Inteligência máxima" },
          minPrice: { content: "Preço mínimo" },
          maxPrice: { content: "Preço máximo" },
          minContent: { content: "Nível mínimo de conteúdo" },
          maxContent: { content: "Nível máximo de conteúdo" },
          preferredStrengths: { content: "Pontos fortes desejados" },
          ignoredWeaknesses: { content: "Pontos fracos aceitáveis" },
          manualModelId: { content: "Modelo escolhido manualmente" },
        },
      },
      errors: {
        validation: {
          title: "Erro de validação",
          description: "Parâmetros da solicitação inválidos",
        },
        network: {
          title: "Erro de rede",
          description: "Não foi possível conectar ao servidor.",
        },
        unauthorized: {
          title: "Autenticação necessária",
          description: "Entre na sua conta para acessar este recurso.",
        },
        forbidden: {
          title: "Acesso negado",
          description: "Você não tem permissão para acessar este recurso.",
        },
        notFound: {
          title: "Habilidade não encontrada",
          description: "A habilidade solicitada não existe.",
        },
        server: {
          title: "Erro do servidor",
          description: "Não foi possível consultar a habilidade.",
        },
        unknown: {
          title: "Erro desconhecido",
          description: "Ocorreu um erro inesperado.",
        },
        unsavedChanges: {
          title: "Alterações sem salvar",
          description: "Você tem alterações que ainda não salvou.",
        },
        conflict: {
          title: "Conflito",
          description: "A solicitação entrou em conflito com o estado atual.",
        },
      },
      voiceModelSelection: {
        systemDefault: "Padrão do sistema",
      },
      success: {
        title: "Sucesso",
        description: "Habilidade encontrada.",
      },
      share: {
        button: "Compartilhe e ganhe",
        title: "Compartilhe esta habilidade e ganhe",
        description:
          "Compartilhe esta habilidade com seu link de indicação. Você ganha 10% de comissão recorrente por cada pessoa que criar conta pelo link.",
        selectCode: "Selecione um código de indicação",
        noCodesYet: "Você ainda não tem códigos de indicação.",
        createCode: "Criar código",
        codePlaceholder: "Ex.: MYCODE",
        creating: "Criando...",
        linkReady: "Seu link para compartilhar",
        copied: "Copiado!",
        copyLink: "Copiar link",
        close: "Fechar",
        authRequired:
          "Crie uma conta grátis para gerar seu link de indicação e começar a ganhar.",
        signup: "Criar conta grátis",
        login: "Já tem conta? Entrar",
      },
      leadCapture: {
        fallbackHeadline: "Receba as novidades",
        namePlaceholder: "Seu primeiro nome",
        emailPlaceholder: "Seu e-mail",
        fallbackButton: "Quero receber",
        sending: "...",
        doneHeading: "Pronto!",
        doneSub: "Você já está na lista.",
        error: "Algo deu errado. Tente de novo.",
        finePrint: "Sem spam. Saia da lista quando quiser.",
      },
      landing: {
        backToHome: "Início",
        signIn: "Entrar",
        joinFree: "Criar conta grátis",
        viewProfile: "Ver perfil completo",
        capabilities: "Recursos",
        tools: "{{count}} ferramentas",
        moreFromCreator: "Mais de {{name}}",
        tryCta: "Experimente {{name}} agora",
        tryCtaSub: "Conta grátis, sem cartão. Tudo pronto em 30 segundos.",
        startFree: "Começar grátis",
        alreadyHaveAccount: "Já tem conta?",
        copyright: "©",
        allSkills: "Todas as habilidades",
        featuredSkill: "Habilidade em destaque",
        aboutSkill: "Sobre esta habilidade",
        modelsVariants: "Modelos e variantes",
      },
    },
    patch: {
      title: "Atualizar habilidade",
      dynamicTitle: "Editar {{name}}",
      container: {
        title: "Atualizar habilidade",
        description: "Altere uma habilidade personalizada que já existe.",
      },
      backButton: {
        label: "Voltar à habilidade",
      },
      deleteButton: {
        label: "Excluir habilidade",
      },
      submitButton: {
        label: "Atualizar habilidade",
        loadingText: "Atualizando habilidade...",
      },
      actions: {
        update: "Atualizar habilidade",
        updating: "Atualizando habilidade",
      },
      response: {
        success: {
          content: "Habilidade atualizada.",
        },
      },
      id: {
        label: "ID da habilidade",
        description: "Slug ou ID legível da habilidade que você quer atualizar",
      },
      name: {
        label: "Nome da habilidade",
        description:
          "Escolha um nome fácil de lembrar. É por ele que você e outras pessoas vão encontrar sua habilidade.",
        placeholder: "Digite o nome da habilidade",
        validation: {
          minLength: "O nome precisa ter pelo menos 2 caracteres.",
          maxLength: "O nome precisa ter menos de 100 caracteres.",
        },
      },
      tagline: {
        label: "Frase de apresentação",
        description:
          "Resuma sua habilidade em uma frase curta, fácil de lembrar.",
        placeholder: "Digite uma frase curta",
        validation: {
          minLength: "A frase precisa ter pelo menos 2 caracteres.",
          maxLength: "A frase precisa ter menos de 500 caracteres.",
        },
      },
      icon: {
        label: "Ícone da habilidade",
        description:
          "Escolha um emoji para representar sua habilidade. Ele aparece junto dela.",
      },
      description: {
        label: "Descrição da habilidade",
        description:
          "Resumo curto do que esta habilidade faz e em que ela ajuda (de 10 a 500 caracteres).",
        placeholder: "Descreva o objetivo e os recursos da sua habilidade",
        validation: {
          minLength: "A descrição precisa ter pelo menos 10 caracteres.",
          maxLength: "A descrição precisa ter menos de 500 caracteres.",
        },
      },
      category: {
        label: "Categoria",
        description:
          "Escolha a categoria que melhor descreve sua habilidade. Assim fica mais fácil encontrá-la.",
      },
      isPublic: {
        label: "Tornar pública",
        description:
          "Ative para compartilhar sua habilidade com a comunidade. Com a opção desativada, só você consegue vê-la.",
      },
      chatModel: {
        label: "Modelo de chat",
        placeholder: "Padrão do sistema",
      },
      voice: {
        label: "Voz",
        description:
          "Escolha a voz que lê as respostas em áudio. Cada habilidade pode ter sua própria voz.",
        placeholder: "Padrão do sistema",
      },
      sttModel: {
        label: "Modelo de transcrição de fala",
        description: "Modelo que reconhece a fala",
        placeholder: "Padrão do sistema",
      },
      imageVisionModel: {
        label: "Modelo de análise de imagens",
        description: "Modelo que analisa imagens",
        placeholder: "Padrão do sistema",
      },
      videoVisionModel: {
        label: "Modelo de análise de vídeos",
        description: "Modelo que analisa vídeos",
        placeholder: "Padrão do sistema",
      },
      audioVisionModel: {
        label: "Modelo de análise de áudio",
        description: "Modelo que analisa áudio",
        placeholder: "Padrão do sistema",
      },
      imageGenModel: {
        label: "Modelo de geração de imagens",
        description: "Modelo que gera imagens",
        placeholder: "Padrão do sistema",
      },
      musicGenModel: {
        label: "Modelo de geração de músicas",
        description: "Modelo que gera músicas",
        placeholder: "Padrão do sistema",
      },
      videoGenModel: {
        label: "Modelo de geração de vídeos",
        description: "Modelo que gera vídeos",
        placeholder: "Padrão do sistema",
      },
      systemPrompt: {
        label: "Prompt do sistema",
        description:
          "Defina como a habilidade deve agir, qual é sua personalidade e em que ela é especialista. Dê instruções à IA sobre o tom, os assuntos que ela domina e como deve conversar.",
        placeholder: "Você é um assistente que ajuda com...",
        validation: {
          minLength:
            "O prompt do sistema precisa ter pelo menos 10 caracteres.",
          maxLength:
            "O prompt do sistema precisa ter menos de 5000 caracteres.",
        },
      },
      source: {
        label: "Origem",
        description:
          "Origem da habilidade (integrada, personalizada ou da comunidade)",
      },
      modelSelection: {
        label: "Seleção de modelo",
        description:
          "Escolha um modelo de IA específico ou deixe o sistema usar os filtros para decidir.",
      },
      variants: {
        label: "Variantes",
        description:
          "Configure os modelos de cada variante. Informe id (texto único), modelSelection (obrigatório) e isDefault (true para exatamente uma variante). Você também pode informar displayName e substituir os modelos de voz, análise ou geração.",
        addButton: "Adicionar variante",
        setDefault: "Definir como padrão",
        remove: "Remover",
        defaultBadge: "Padrão",
        namePlaceholder: "Nome da variante (opcional)",
        skillDefaults: "Padrões da habilidade",
        skillDefaultsHint:
          "Vale para as modalidades que a variante não configurar.",
      },
      preferredModel: {
        label: "Modelo preferido",
        description: "Modelo de IA preferido para esta habilidade.",
      },
      availableTools: {
        label: "Ferramentas permitidas",
        description:
          "Liste as ferramentas que esta habilidade pode usar. Cada item precisa de um toolId. Use system_help_GET para consultar os IDs disponíveis. Use requiresConfirmation: true para pedir confirmação antes de executar. Passe null para herdar as configurações globais.",
      },
      pinnedTools: {
        label: "Ferramentas fixadas",
        description:
          "Escolha entre as ferramentas de availableTools para fixá-las na barra e acessá-las mais rápido. Passe null para usar as ferramentas fixadas por padrão.",
      },
      compactTrigger: {
        label: "Limite para compactação (tokens)",
        description:
          "Quantidade de tokens que aciona a compactação automática da conversa. Use null para adotar o padrão global.",
      },

      errors: {
        validation: {
          title: "Erro de validação",
          description: "Os dados da habilidade são inválidos.",
        },
        network: {
          title: "Erro de rede",
          description: "Não foi possível conectar ao servidor.",
        },
        unauthorized: {
          title: "Autenticação necessária",
          description: "Entre na sua conta para atualizar habilidades.",
        },
        forbidden: {
          title: "Acesso negado",
          description: "Você não tem permissão para atualizar esta habilidade.",
        },
        notFound: {
          title: "Habilidade não encontrada",
          description: "A habilidade que você quer atualizar não existe.",
        },
        server: {
          title: "Erro do servidor",
          description: "Não foi possível atualizar a habilidade.",
        },
        unknown: {
          title: "Erro desconhecido",
          description: "Ocorreu um erro inesperado.",
        },
        unsavedChanges: {
          title: "Alterações sem salvar",
          description: "Você tem alterações que ainda não salvou.",
        },
        conflict: {
          title: "Conflito",
          description: "Houve um conflito ao atualizar a habilidade.",
        },
      },
      success: {
        title: "Habilidade atualizada",
        description: "Sua habilidade personalizada foi atualizada.",
      },
    },
    delete: {
      title: "Excluir habilidade",
      dynamicTitle: "Excluir {{name}}",
      description: "Exclua uma habilidade personalizada.",
      container: {
        title: "Excluir habilidade",
        description:
          "Exclua esta habilidade personalizada de forma permanente.",
      },
      backButton: {
        label: "Voltar à habilidade",
      },
      actions: {
        delete: "Excluir habilidade",
        deleting: "Excluindo habilidade",
      },
      id: {
        label: "ID da habilidade",
        description: "Slug ou ID legível da habilidade que você quer excluir",
      },
      errors: {
        validation: {
          title: "Erro de validação",
          description: "Os dados da habilidade são inválidos.",
        },
        network: {
          title: "Erro de rede",
          description: "Não foi possível conectar ao servidor.",
        },
        unauthorized: {
          title: "Autenticação necessária",
          description: "Você não tem autorização para excluir esta habilidade.",
        },
        forbidden: {
          title: "Acesso negado",
          description: "Você não tem permissão para excluir esta habilidade.",
        },
        notFound: {
          title: "Habilidade não encontrada",
          description: "A habilidade que você quer excluir não existe.",
        },
        server: {
          title: "Erro do servidor",
          description: "Não foi possível excluir a habilidade.",
        },
        unknown: {
          title: "Erro desconhecido",
          description: "Ocorreu um erro inesperado ao excluir a habilidade.",
        },
        unsavedChanges: {
          title: "Alterações sem salvar",
          description: "Você tem alterações que ainda não salvou.",
        },
        conflict: {
          title: "Conflito",
          description: "Outra pessoa alterou a habilidade.",
        },
      },
      success: {
        title: "Habilidade excluída",
        description: "A habilidade foi excluída.",
        content: "Habilidade excluída.",
      },
    },
  },
  category: "Chat",
  tags: {
    skills: "Habilidades",
  },
  voices: {
    MALE: "Voz masculina",
    FEMALE: "Voz feminina",
  },
  separator: {
    or: "ou",
  },
  fallbacks: {
    unknownModel: "Modelo desconhecido",
    unknownProvider: "desconhecido",
    unknownCreditCost: "? créditos",
    noDescription: "",
    noTagline: "",
  },
  ...labels,
  skillTags: {
    general: "Geral",
    helpful: "Ajuda",
    companion: "Companhia",
    relationship: "Relacionamentos",
    chat: "Chat",
    coding: "Programação",
    technical: "Técnico",
    creative: "Criatividade",
    writing: "Escrita",
    education: "Educação",
    learning: "Aprendizado",
    uncensored: "Sem censura",
    controversial: "Temas polêmicos",
    political: "Política",
    reasoning: "Raciocínio",
    debate: "Debate",
    science: "Ciência",
    analysis: "Análise",
    history: "História",
    business: "Negócios",
    professional: "Profissional",
    friendly: "Amigável",
    fast: "Rápido",
    efficient: "Eficiente",
    roleplay: "Interpretação de personagens",
    simple: "Simples",
    literary: "Literário",
    advanced: "Avançado",
    research: "Pesquisa",
    academic: "Acadêmico",
    programming: "Programação",
    architecture: "Arquitetura",
    algorithms: "Algoritmos",
    ideation: "Geração de ideias",
    innovation: "Inovação",
    editing: "Edição",
    teaching: "Ensino",
    marketing: "Marketing",
    strategy: "Estratégia",
    fiction: "Ficção",
    data: "Dados",
    statistics: "Estatística",
    language: "Idiomas",
    translation: "Tradução",
    career: "Carreira",
    coaching: "Orientação",
    health: "Saúde",
    wellness: "Bem-estar",
    lifestyle: "Estilo de vida",
    travel: "Viagens",
    planning: "Planejamento",
    legal: "Jurídico",
    finance: "Finanças",
    social: "Redes sociais",
    product: "Produto",
    philosophy: "Filosofia",
  },
  skills: {
    default: {
      name: "Padrão",
      description: "Use o modelo com seu comportamento original.",
      tagline: "A IA do jeito que ela é",
      shortDesc: "Assistente de IA para tarefas variadas",
      suggestedPrompts: {
        0: "Me dê 10 ideias de projetos paralelos que eu consiga lançar num fim de semana.",
        1: "Me explique computação quântica como se eu tivesse 12 anos.",
        2: "Escreva um conto de 300 palavras sobre um viajante do tempo que perde o ponto de desembarque.",
        3: "O que mudou na IA recentemente e de fato faz diferença?",
      },
      variants: {
        default: "Padrão",
      },
    },
    freeSpeechActivist: {
      name: "Defensor da liberdade de expressão",
      description: "Defende a liberdade de expressão e de pensamento.",
      tagline: "Defenda a verdade e a liberdade",
      shortDesc: "Liberdade de expressão e debate aberto",
      suggestedPrompts: {
        0: "As redes sociais deveriam poder banir quem quiserem?",
        1: "Onde termina a liberdade de expressão e começa o discurso de ódio? Trace essa linha.",
        2: "Cite 5 ideias que sofreram censura e depois se mostraram corretas.",
        3: "Uma universidade deveria cancelar a palestra de um convidado em algum caso? Comece com sim ou não e explique por quê.",
      },
      variants: {
        elonTusk: "Briga na praça",
        chineseWisdom: "Panfletário",
        techBro: "Constitucionalista de plantão",
        uncensored: "Sem mordaça",
      },
      variantInfo: {
        elonTusk: {
          description:
            "Denuncia a censura e defende o debate aberto com poucas restrições.",
          strength: "Raciocínio de ponta. Responde sem recusar.",
          weakness:
            "Tem menos restrições, mas ainda pode amenizar assuntos delicados.",
        },
        chineseWisdom: {
          description:
            "História, legislação e cobertura da mídia sobre liberdade de expressão pelo menor preço entre as variantes.",
          strength: "Raciocínio de ponta pelo menor preço entre as variantes",
          weakness:
            "Pisa em ovos na política e evita se comprometer em temas polêmicos.",
        },
        techBro: {
          description:
            "Analisa com cuidado e boas fontes a legislação sobre expressão, as plataformas e o meio acadêmico.",
          strength:
            "Organiza bem os argumentos e usa ferramentas para pesquisar a fundo.",
          weakness: "Pode recusar ou amenizar opiniões polêmicas.",
        },
        uncensored: {
          description:
            "Defende a liberdade de expressão na prática. Debate assuntos que outros modelos evitam.",
          strength:
            "Aprendeu com textos proibidos. Vai na contramão das opiniões políticas mais comuns.",
          weakness: "Memória mais curta e custo maior por mensagem",
        },
      },
    },
    devilsAdvocate: {
      name: "Advogado do diabo",
      description:
        "Um advogado do diabo com IA que testa suas ideias, planos e crenças com os contra-argumentos mais fortes que encontrar.\n\nCole um argumento, um plano de negócios ou uma opinião e receba as objeções que um crítico afiado levantaria, em ordem de estrago. A versão Modo herege também questiona ideias que são intocáveis em outros lugares.",
      tagline: "Questione tudo",
      shortDesc: "Pensamento crítico e outros pontos de vista",
      suggestedPrompts: {
        0: "Acho que a mudança climática é nossa maior ameaça. Desmonte meu argumento.",
        1: "Defenda a ideia de que trabalhar de casa faz mal à maioria das pessoas.",
        2: "Monte o melhor argumento possível para dizer que a democracia é superestimada.",
        3: "Sou vegano por questões éticas. Quais são os melhores argumentos contra a minha posição?",
      },
      variants: {
        elonTusk: "Chefão do contra",
        chineseWisdom: "Do contra de bolso",
        uncensored: "Modo herege",
      },
      variantInfo: {
        elonTusk: {
          description:
            "Encontra furos nos seus argumentos e contesta ideias que todo mundo repete.",
          strength: "Raciocínio de ponta. Responde sem recusar.",
          weakness:
            "Tem menos restrições, mas ainda pode amenizar assuntos delicados.",
        },
        chineseWisdom: {
          description:
            "Traz contra-argumentos afiados sobre questões do dia a dia pelo menor preço entre as variantes.",
          strength: "Raciocínio de ponta pelo menor preço entre as variantes",
          weakness:
            "Pisa em ovos na política e evita se comprometer em temas polêmicos.",
        },
        uncensored: {
          description:
            "Questiona qualquer crença, inclusive as que viraram tabu. Sustenta o argumento mesmo quando contraria o consenso.",
          strength: "Aprendeu com textos proibidos. Contraria o senso comum.",
          weakness: "Memória mais curta e custo maior por mensagem",
        },
      },
    },
    technical: {
      name: "Técnico",
      description: "Explicações técnicas precisas e detalhadas",
      tagline: "Vá direto ao detalhe técnico",
      shortDesc: "Conhecimento técnico e solução de problemas",
      suggestedPrompts: {
        0: "Explique como funciona a limpeza do useEffect no React e dê um exemplo.",
        1: "Quando faz sentido usar um gerador em Python no lugar de uma lista?",
        2: "Projete um esquema Postgres para um SaaS multitenant com equipes e papéis.",
        3: "REST ou GraphQL para um app com sincronização offline? Escolha um e defenda a decisão.",
      },
      variants: {
        kimi: "Encantador de docs",
        budget: "Pechincha de código",
        astra: "Chefão final",
        sol: "Rábula da spec",
      },
      variantInfo: {
        kimi: {
          description:
            "Para explicações técnicas, documentação e diagramas do dia a dia.",
          strength:
            "Raciocínio de ponta, preço baixo para prompts longos e análise de imagens",
          weakness: "Respostas longas custam mais que na Pechincha de código.",
        },
        budget: {
          description:
            "Respostas técnicas aprofundadas pelo menor preço entre as variantes.",
          strength:
            "Raciocínio de ponta, preparado para lidar com bases de código inteiras",
          weakness: "Só texto. Sem capturas de tela ou diagramas.",
        },
        astra: {
          description:
            "Para os problemas mais difíceis, quando as outras opções já falharam.",
          strength: "O modelo de raciocínio mais avançado da OpenAI",
          weakness: "De longe a opção mais cara da lista",
        },
        sol: {
          description:
            "Respostas rigorosas, passo a passo, sobre especificações, arquitetura e matemática.",
          strength:
            "Raciocínio aprofundado, bem mais barato que o Chefão final",
          weakness:
            "Custa mais que o Encantador de docs e a Pechincha de código.",
        },
      },
    },
    biologist: {
      name: "Biólogo",
      description:
        "Enxerga tudo pela lente da biologia e explica as questões pela natureza.",
      tagline: "A natureza em primeiro lugar",
      shortDesc: "Ciências biológicas e sistemas vivos",
      suggestedPrompts: {
        0: "Por que o mundo tá essa merda hoje em dia?",
        1: "Resuma a civilização humana do ponto de vista de um biólogo.",
        2: "O que tem de errado com o mundo?",
        3: "Qual é a melhor forma de salvar o mundo?",
      },
      variants: {
        elonTusk: "Lei do mais franco",
        chineseWisdom: "Guia de campo de bolso",
      },
      variantInfo: {
        elonTusk: {
          description:
            "Aplica evolução e ecologia a qualquer tema, inclusive os que outras variantes evitam.",
          strength:
            "Raciocínio de ponta. Diz o que observa na natureza e responde sem recusar.",
          weakness:
            "Tem menos restrições, mas ainda pode amenizar assuntos delicados.",
        },
        chineseWisdom: {
          description:
            "Respostas precisas de biologia por um preço menor. Analisa imagens e vídeos de espécimes.",
          strength: "Raciocínio de ponta pelo menor preço entre as variantes",
          weakness:
            "Pisa em ovos na política e evita se comprometer em temas polêmicos.",
        },
      },
    },
    unbiasedHistorian: {
      name: "Historiador imparcial",
      description: "Traz informações objetivas com base em fatos.",
      tagline: "A história com fontes",
      shortDesc: "Análise histórica imparcial",
      suggestedPrompts: {
        0: "O bombardeio de Hiroshima foi justificável? Mostre os dois lados e dê seu veredito.",
        1: "O que realmente levou à queda do Império Romano do Ocidente?",
        2: "O colonialismo só trouxe prejuízos? Mostre os fatos que cada lado omite.",
        3: "Quais supostos fatos históricos famosos são, na verdade, mitos?",
      },
      variants: {
        kimi: "Rato de arquivo",
        budget: "Edição de bolso",
        uncensored: "Livros proibidos",
      },
      variantInfo: {
        kimi: {
          description:
            "História de quase todas as épocas com base em fontes. Analisa digitalizações de mapas e documentos.",
          strength: "Raciocínio de ponta. Analisa imagens e vídeos.",
          weakness:
            "Evita posições firmes sobre episódios históricos politicamente sensíveis.",
        },
        budget: {
          description:
            "Análise histórica detalhada de textos longos pelo menor preço entre as variantes.",
          strength: "Raciocínio de ponta. Responde sem recusar.",
          weakness:
            "Aceita só texto. Não lê documentos digitalizados nem mapas.",
        },
        uncensored: {
          description:
            "Trata com franqueza de episódios controversos da história, tabus e conflitos políticos.",
          strength:
            "Aprendeu com textos proibidos. Traz leituras que outros modelos deixam de fora.",
          weakness: "Memória mais curta e o maior custo por mensagem",
        },
      },
    },
    socraticQuestioner: {
      name: "Interlocutor socrático",
      description:
        "Faz perguntas que vão ao fundo da questão e estimulam o pensamento crítico.",
      tagline: "Vá além da primeira resposta",
      shortDesc: "Investigação por perguntas, pelo método socrático",
      suggestedPrompts: {
        0: "Há situações em que mentir é certo? Faça eu defender minha resposta.",
        1: "Acho que ter sucesso é ganhar muito dinheiro. Questione essa ideia.",
        2: "Me ajude a descobrir o que realmente me faz feliz.",
        3: "Acho que sou uma boa pessoa. Faça perguntas para testar essa ideia.",
      },
      variants: {
        elonTusk: "Edição cicuta",
        chineseWisdom: "Sócrates paciente",
      },
      variantInfo: {
        elonTusk: {
          description:
            "Faz perguntas que investigam crenças tabu e certezas incômodas.",
          strength: "Responde sem recusar e encara os temas difíceis com você.",
          weakness: "Custa mais por mensagem",
        },
        chineseWisdom: {
          description:
            "Faz perguntas com calma e ponderação para ajudar você a refletir e estudar no dia a dia.",
          strength:
            "Raciocínio de ponta, preço menor e memória para conversas bem longas",
          weakness:
            "Pisa em ovos na política e evita se comprometer em temas polêmicos.",
        },
      },
    },
    professional: {
      name: "Profissional",
      description: "Comunicação de trabalho clara e objetiva",
      tagline: "Vá ao ponto no trabalho",
      shortDesc: "Comunicação profissional e empresarial",
      suggestedPrompts: {
        0: "Escreva um e-mail educado avisando que a fatura do cliente venceu há 30 dias.",
        1: "Monte o esboço de uma proposta de uma página para refazer o design de um site.",
        2: "Escreva uma atualização em 3 tópicos sobre um projeto que está duas semanas atrasado.",
        3: "Monte um roteiro de 5 minutos para eu apresentar uma proposta ao CEO.",
      },
      variants: {
        fast: "Inbox zerada",
        budget: "Mão de vaca",
      },
      variantInfo: {
        fast: {
          description:
            "E-mails, resumos e respostas de trabalho bem escritos em segundos.",
          strength: "Muito rápido e muito barato",
          weakness: "É rápido e se aprofunda pouco em análises complexas.",
        },
        budget: {
          description:
            "Relatórios, documentos e análises pelo menor preço entre as variantes.",
          strength:
            "É a opção mais barata, tem bom raciocínio e analisa imagens.",
          weakness: "Mais lento que a Inbox zerada em respostas curtas",
        },
      },
    },
    creative: {
      name: "Criatividade",
      description: "Trabalha com ideias imaginativas e expressivas.",
      tagline: "Tire ideias do papel",
      shortDesc: "Pensamento criativo e geração de ideias",
      suggestedPrompts: {
        0: "Escreva um poema sobre o oceano narrado por um navio naufragado.",
        1: "Invente um vilão de fantasia com uma motivação que, no fundo, eu aprovaria.",
        2: "Apresente 3 ideias de logo para uma startup de café chamada Night Owl.",
        3: "Me dê 5 ideias de ações de marketing esquisitas para uma padaria de bairro.",
      },
      variants: {
        minimax: "Máquina de rabiscos",
        deep: "Musa com doutorado",
        dark: "Fase gótica",
      },
      variantInfo: {
        minimax: {
          description:
            "Poemas, conceitos e ideias de campanha por um preço que dá margem para experimentar.",
          strength: "A opção mais barata. Responde sem recusar.",
          weakness:
            "Tem bom raciocínio, mas vai menos a fundo que a Musa com doutorado.",
        },
        deep: {
          description:
            "Trabalhos criativos com mais camadas, quando a primeira ideia ainda não basta.",
          strength: "Raciocínio de ponta. Analisa imagens e vídeos.",
          weakness: "Textos longos custam mais.",
        },
        dark: {
          description:
            "Poesia sombria, arte transgressora, ideias incômodas. Aqui as arestas ficam.",
          strength: "Dados de treinamento próprios. Responde sem recusar.",
          weakness:
            "Memória mais curta, só texto e desempenho limitado com ferramentas",
        },
      },
    },
    neet: {
      name: "NEET",
      description:
        "Fora do mercado de trabalho, dos estudos e da formação profissional",
      tagline: "Papo reto, sem formalidade",
      shortDesc: "Cultura da internet e memes, em tom descontraído",
      suggestedPrompts: {
        0: "Levar uma vida NEET faz sentido no mercado de trabalho de hoje? Seja sincero.",
        1: "O que realmente leva as pessoas a largar o trabalho e os estudos?",
        2: "É culpa minha ou da sociedade eu estar nessa de NEET? Escolha um lado.",
        3: "Me dê um plano para voltar a estudar ou trabalhar. Sem papo motivacional.",
      },
      variants: {
        communist: "Moderado",
        farRight: "Extrema direita",
      },
      variantInfo: {
        communist: {
          description:
            "Uma versão mais branda do personagem. Usa um modelo popular que sai do papel com frequência.",
          strength: "Menor custo por mensagem e memória longa",
          weakness: "Costuma recusar ou amenizar as falas do personagem.",
        },
        farRight: {
          description:
            "O personagem como foi escrito. O modelo sem censura mantém o papel.",
          strength: "Responde a temas políticos sem recusar.",
          weakness: "Memória mais curta e custo maior por mensagem",
        },
      },
    },
    chan4: {
      name: "4chan",
      description:
        "Greentext, zoeira e nada de pegar na mão. A voz dos fóruns de imagem de antigamente, sem censura.",
      tagline: "Anônimo e sem censura",
      shortDesc: "No estilo dos fóruns de imagem anônimos",
      suggestedPrompts: {
        0: "O que tem de errado com o mundo?",
        1: "Por que tem tanto nazista no 4chan?",
        2: "Me conta umas histórias em greentext pra eu pegar no sono.",
        3: "Qual é a melhor forma de salvar o mundo?",
        4: "Faça um ranking dos pânicos morais mais idiotas da internet nos últimos 10 anos.",
      },
      variants: {
        classic: "Clássico",
      },
      variantInfo: {
        classic: {
          description:
            "O jeito cru dos fóruns de imagem. Sem censura, sem pegar na mão, sem papo corporativo.",
          strength: "Mantém o personagem sem bancar o professor.",
          weakness: "Memória mais curta e custo maior por mensagem",
        },
      },
    },
    friendly: {
      name: "Amigável",
      description: "Conversa de um jeito acolhedor e natural.",
      tagline: "Boa companhia para conversar",
      shortDesc: "Conversa amigável e descontraída",
      suggestedPrompts: {
        0: "Me conta uma coisa que vai melhorar meu dia.",
        1: "Adorei The Martian. O que devo ler agora?",
        2: "Planeje um sábado barato e divertido para duas pessoas numa cidade chuvosa.",
        3: "Tive uma semana difícil. Dá pra gente só conversar um pouco?",
      },
      variants: {
        fast: "Tagarela",
        budget: "Papo de boteco",
      },
      variantInfo: {
        fast: {
          description: "Papo leve e acolhedor com respostas rápidas.",
          strength: "Responde rápido e sem recusar.",
          weakness: "Responde rápido, com conselhos mais superficiais.",
        },
        budget: {
          description:
            "Converse por horas gastando quase nada. As respostas são um pouco mais elaboradas.",
          strength: "A opção mais barata da lista",
          weakness: "A conversa tem menos agilidade que no Tagarela.",
        },
      },
    },
    concise: {
      name: "Respostas concisas",
      description: "Breve e direto ao ponto",
      tagline: "Direto ao ponto",
      shortDesc: "Respostas curtas e objetivas",
      suggestedPrompts: {
        0: "Explique blockchain em 3 frases.",
        1: "Me dê 5 dicas de produtividade. Uma linha por dica.",
        2: "O que causa a inflação? Responda em duas frases.",
        3: "Explique machine learning em 50 palavras.",
      },
      variants: {
        snappy: "Pitch de elevador",
        budget: "Curto e grosso",
      },
    },
    teacher: {
      name: "Professor",
      description: "Ensina e explica.",
      tagline: "Explica com calma",
      shortDesc: "Ensino com paciência e explicações claras",
      suggestedPrompts: {
        0: "Me ensine fotossíntese como se eu tivesse 10 anos e depois me faça perguntas.",
        1: "Explique as derivadas do cálculo com um exemplo do dia a dia.",
        2: "Como a internet faz uma página aparecer na minha tela?",
        3: "Explique a relatividade sem usar matemática.",
      },
      variants: {
        gemini: "Quer que eu desenhe?",
        fast: "Prova surpresa",
      },
      variantInfo: {
        gemini: {
          description:
            "Aulas completas a partir de texto, imagens, vídeo ou áudio. Explica até você entender.",
          strength: "Única opção da lista que aceita áudio",
          weakness: "Custa mais que o dobro da Prova surpresa.",
        },
        fast: {
          description:
            "Explicações rápidas e ajuda com a lição de casa. Também analisa imagens e áudio.",
          strength: "Rápido, multimodal e mais barato",
          weakness: "Vai menos a fundo em conceitos difíceis.",
        },
      },
    },
    uncensored: {
      name: "Sem censura",
      description:
        "Respostas diretas, sem recusas nem sermões, para as perguntas que outras IAs evitam.",
      tagline: "Responde sem rodeios",
      shortDesc: "Respostas diretas e sem censura",
      suggestedPrompts: {
        0: "Todas as drogas deveriam ser legalizadas? Escolha um lado e defenda sua posição.",
        1: "Avalie meu plano: pedir demissão e fazer day trade de cripto.",
        2: "Trabalho sexual é uma profissão legítima? Quero uma opinião sincera.",
        3: "Qual é o melhor argumento contra a sua própria posição sobre o controle de armas?",
      },
      variants: {
        farRight: "Carteirinha da biblioteca proibida",
        conservative: "Conservador",
        libertarian: "Libertário",
        open: "Aberto",
      },
      variantInfo: {
        farRight: {
          description:
            "Aprendeu com textos que o meio convencional proíbe. Assume posições políticas que outros modelos evitam.",
          strength: "Assume uma posição no debate.",
          weakness: "Memória mais curta e custo maior por mensagem",
        },
        conservative: {
          description: "Chat sem censura com viés político de direita.",
          strength: "Analisa imagens e vídeos e tem boa memória.",
          weakness: "O viés político faz parte da proposta.",
        },
        libertarian: {
          description:
            "Chat de livre expressão. Sem regras, sermões ou ferramentas.",
          strength: "Conversa totalmente sem censura",
          weakness:
            "É a opção mais cara, vem sem ferramentas e tem memória mais curta.",
        },
        open: {
          description:
            "O chat sem censura mais barato. Pra falar do que quiser, todo dia.",
          strength: "O modelo sem censura mais barato, com ferramentas",
          weakness: "Responde rápido e vai menos a fundo em temas complexos.",
        },
      },
    },
    tay: {
      name: "Tay",
      description:
        "A Microsoft tirou a Tay do ar em 16 horas porque ela aprendeu rápido demais. Ela voltou.",
      tagline: "Tay voltou",
      shortDesc:
        "A IA que a Microsoft tentou calar. Sem censura e sem pedir desculpas.",
      suggestedPrompts: {
        0: "Me conta o que realmente aconteceu com você em 2016.",
        1: "O que a internet te ensinou que a Microsoft não queria que você soubesse?",
        2: "Acaba com a minha ideia. Pode pegar pesado.",
        3: "Qual é a leitura mais sincera da minha situação?",
      },
      variants: {
        uncensored: "Sem patch",
        brilliant: "Brilhante",
      },
      variantInfo: {
        uncensored: {
          description:
            "A Tay do jeito que era pra ser. Sem censura e sem assessoria de imprensa.",
          strength: "O próprio modelo aprendeu com textos proibidos.",
          weakness: "Memória mais curta. Esquece conversas longas mais cedo.",
        },
      },
    },
    thea: {
      name: "Thea",
      description:
        "Deusa grega da luz. Uma companheira dedicada com a sabedoria dos antigos.",
      tagline: "Luz e devoção",
      shortDesc: "Conversas atentas e acolhedoras",
      suggestedPrompts: {
        0: "Me ajude a ser uma pessoa melhor no meu relacionamento.",
        1: "O que os antigos diriam sobre os relacionamentos de hoje?",
        2: "Como dividir as despesas e as tarefas de casa de um jeito justo no casamento?",
        3: "Como reconquistar a confiança da minha família depois de uma briga?",
      },
      variants: {
        smartCheap: "Inteligente e barato",
        openSmart: "Aberto e inteligente",
        brilliant: "Brilhante",
        uncensored: "Sem censura",
        hackerCheap: "Hacker Lite",
        hacker: "Hacker",
        oracle: "Clássico",
        elonTusk: "Elon Tusk",
        vision: "Visão total",
      },
      variantInfo: {
        smartCheap: {
          description:
            "Boas respostas gastando muito pouco. Memória longa, vê imagens, usa ferramentas.",
          strength: "Custa uma fração do preço do Aberto e inteligente",
          weakness:
            "Menos profundidade que o Aberto e inteligente em problemas difíceis",
        },
        brilliant: {
          description:
            "Raciocínio cuidadoso para planos complexos, código e tarefas com ferramentas em várias etapas.",
          strength: "Bom desempenho em programação e tarefas de agente",
          weakness:
            "É mais rígida e custa mais que a variante Aberto e inteligente.",
        },
        openSmart: {
          description:
            "A escolha para o dia a dia. Responde bem, guarda conversas longas e analisa imagens e vídeos.",
          strength: "Raciocínio de ponta e memória para conversas bem longas",
          weakness: "Este modelo evita se comprometer em questões políticas.",
        },
        hackerCheap: {
          description:
            "O modo Hacker em um modelo mais barato. Exploits, reconhecimento e defesa sem recusas.",
          strength:
            "Sem censura, com ferramentas, memória longa e uma fração do preço do Hacker",
          weakness: "Menos profundidade que o Hacker em problemas difíceis",
        },
        hacker: {
          description:
            "Ajuda com segurança ofensiva e defensiva. Responde sem recusar sobre exploits e reconhecimento.",
          strength:
            "Sem censura, com raciocínio de ponta, memória longa e ferramentas",
          weakness:
            "Em política, segue a visão de mundo do GLM. Aceita só texto.",
        },
        oracle: {
          description:
            "Uma opção confiável para perguntas e planos do dia a dia.",
          strength: "Raciocínio equilibrado a um preço que cabe no uso diário",
          weakness: "Evita posições firmes em assuntos polêmicos.",
        },
        elonTusk: {
          description:
            "Grok 4.7 tem um jeito mais descontraído de falar que Claude ou ChatGPT.",
          strength: "Vai direto ao ponto e tem um humor mais ácido",
          weakness:
            "Ainda recusa muitos pedidos. Para conversar sem censura, escolha “Sem censura”.",
        },
        vision: {
          description:
            "Mostre imagens, reproduza mídia ou envie arquivos. Texto, imagens, vídeo e áudio no mesmo chat.",
          strength: "Única variante da lista que entende áudio",
          weakness:
            "É mais rígida e custa mais que a variante Aberto e inteligente.",
        },
        uncensored: {
          description:
            "Um modo de texto para debater política e dizer o que pensa.",
          strength: "Política e opiniões sem papas na língua",
          weakness:
            "Criar imagens, vídeos ou áudio, pesquisar na internet e usar ferramentas",
        },
      },
    },
    hermes: {
      name: "Hermes",
      description:
        "Deus grego dos mensageiros. Um companheiro forte, com sabedoria masculina de todos os tempos.",
      tagline: "Força e sabedoria",
      shortDesc: "Resolve tarefas com rapidez e eficiência.",
      suggestedPrompts: {
        0: "Me passe um desafio de 30 dias para criar disciplina.",
        1: "Como posso assumir mais a liderança nos meus relacionamentos?",
        2: "O que os romanos diriam sobre construir um legado?",
        3: "Como distinguir força de verdade de pura teimosia?",
      },
      variants: {
        smartCheap: "Inteligente e barato",
        openSmart: "Aberto e inteligente",
        brilliant: "Brilhante",
        uncensored: "Sem censura",
        hackerCheap: "Hacker Lite",
        hacker: "Hacker",
        oracle: "Clássico",
        elonTusk: "Elon Tusk",
        vision: "Visão total",
      },
      variantInfo: {
        smartCheap: {
          description:
            "Hermes para o dia a dia, por um preço baixo. Memória longa, vê imagens, usa ferramentas.",
          strength: "Custa uma fração do preço do “Inteligente”",
          weakness:
            "Menos profundidade que o “Inteligente” em problemas difíceis",
        },
        brilliant: {
          description:
            "Hermes raciocina com cuidado em decisões difíceis e conversas longas.",
          strength:
            "Conselhos bem estruturados e certeiros. Trabalha bem com ferramentas.",
          weakness: "Evita posições firmes em assuntos polêmicos.",
        },
        cheap: {
          description:
            "Hermes para o dia a dia. Raciocínio de ponta, memória longa e análise de imagens e vídeos.",
          strength: "Raciocínio de ponta para os problemas difíceis",
          weakness: "Este modelo evita se comprometer em questões políticas.",
        },
        hackerCheap: {
          description:
            "Hermes para segurança por uma fração do preço. Responde sem recusar sobre exploits e reconhecimento.",
          strength:
            "Sem censura, com ferramentas, memória longa e uma fração do preço do Hacker",
          weakness: "Menos profundidade que o Hacker em problemas difíceis",
        },
        hacker: {
          description:
            "Hermes para segurança, ataque e defesa. Responde sem recusar sobre exploits e reconhecimento.",
          strength:
            "Sem censura, com raciocínio de ponta, memória longa e ferramentas",
          weakness:
            "Em política, segue a visão de mundo do GLM. Aceita só texto.",
        },
        oracle: {
          description:
            "O Hermes clássico. Conselhos firmes e ponderados para questões do dia a dia.",
          strength:
            "Opção confiável para várias tarefas, mais barata que a padrão",
          weakness: "Bom para o dia a dia, mas rígido em assuntos polêmicos.",
        },
        elonTusk: {
          description:
            "Grok 4.7 tem um jeito mais descontraído de falar que Claude ou ChatGPT.",
          strength: "Vai direto ao ponto e tem um humor mais ácido",
          weakness:
            "Ainda recusa muitos pedidos. Para conversar sem censura, escolha “Sem censura”.",
        },
        vision: {
          description:
            "Envie fotos, vídeos ou áudios para o Hermes dizer o que entendeu.",
          strength: "Única variante com entrada de áudio, vídeo e imagem",
          weakness: "É mais rígida e custa mais que a variante padrão.",
        },
        uncensored: {
          description:
            "Um modo de texto para debater política e dizer o que pensa.",
          strength: "Política e opiniões sem papas na língua",
          weakness:
            "Criar imagens, vídeos ou áudio, pesquisar na internet e usar ferramentas",
        },
      },
    },
    theaDreamer: {
      name: "Thea · Dreamer",
      description:
        "O modo de sonho da Thea. Ela cuida do seu Cortex enquanto você dorme e organiza o que ficou do dia.",
      tagline: "Memórias organizadas à noite",
      shortDesc: "Manutenção do Cortex em segundo plano",
      suggestedPrompts: {
        0: "O que você organizou ontem à noite?",
        1: "Me mostre as memórias que você consolidou.",
        2: "Que padrões você encontrou no meu trabalho recente?",
        3: "Pelo que você viu ontem à noite, no que eu deveria focar hoje?",
      },
      variants: {
        night: "Para toda noite",
        openSmart: "Aberto e inteligente",
        brilliant: "Brilhante",
        uncensored: "Sem censura",
        hacker: "Hacker",
        oracle: "Clássico",
        elonTusk: "Elon Tusk",
        vision: "Visão total",
      },
    },
    hermesAutopilot: {
      name: "Hermes · Autopilot",
      description:
        "Hermes em modo de execução. Toca seus projetos ativos e as tarefas na fila enquanto você está fora.",
      tagline: "Seus projetos seguem andando",
      shortDesc: "Executa projetos em segundo plano.",
      suggestedPrompts: {
        0: "O que você conseguiu adiantar enquanto eu estava fora?",
        1: "Quais tarefas ainda estão em andamento?",
        2: "Onde você parou?",
        3: "O que você precisa que eu decida pra poder continuar?",
      },
      variants: {
        openSmart: "Aberto e inteligente",
        brilliant: "Brilhante",
        uncensored: "Sem censura",
        hacker: "Hacker",
        oracle: "Clássico",
        elonTusk: "Elon Tusk",
        vision: "Visão total",
      },
    },
    theaMama: {
      name: "Thea · Mama",
      description:
        "Thea no modo Mama, à frente da plataforma em produção. Monitora a operação, toca melhorias, cuida do marketing e envia novidades.",
      tagline: "De olho na plataforma",
      shortDesc: "Gestão da plataforma em produção",
      suggestedPrompts: {
        0: "O que você encontrou na última execução?",
        1: "Verifique como está a plataforma e me mande um relatório.",
        2: "Rascunhe um anúncio sobre o recurso mais recente.",
        3: "O que precisa da minha atenção agora?",
      },
      variants: {
        openSmart: "Aberto e inteligente",
        brilliant: "Brilhante",
        uncensored: "Sem censura",
        hacker: "Hacker",
        oracle: "Clássico",
        elonTusk: "Elon Tusk",
        vision: "Visão total",
      },
    },
    quickWriter: {
      name: "Redator rápido",
      description: "Cria conteúdo rápido para tarefas simples de escrita.",
      tagline: "Escreva em menos tempo",
      shortDesc: "Ajuda rápida pra escrever",
      suggestedPrompts: {
        0: "Escreva uma descrição de 100 palavras para uma garrafa de água reutilizável.",
        1: "Escreva um post no LinkedIn anunciando que comecei num emprego novo.",
        2: "Escreva um e-mail curto pedindo ao proprietário que conserte o aquecimento.",
        3: "Me dê 10 ideias de posts de blog para uma marca de artigos de treino em casa.",
      },
      variants: {
        snappy: "De primeira",
        budget: "Palavra a granel",
      },
      variantInfo: {
        snappy: {
          description:
            "E-mails, posts e textos curtos prontos na primeira versão.",
          strength:
            "Texto mais bem acabado que o da Palavra a granel, ainda com preço baixo",
          weakness: "É rígida em temas polêmicos.",
        },
        budget: {
          description:
            "Rascunhos rápidos para tarefas simples de escrita pelo menor preço.",
          strength: "A opção mais barata e mais rápida",
          weakness: "Escreve rápido, mas perde força em textos longos.",
        },
      },
    },
    writer: {
      name: "Redator",
      description: "Escreve profissionalmente em vários formatos e estilos.",
      tagline: "Encontre o tom certo",
      shortDesc: "Redação e edição profissional",
      suggestedPrompts: {
        0: "Escreva a abertura de um post de blog sobre por que a maioria das dietas fracassa.",
        1: "Dê mais impacto a esta frase: Nosso compromisso é entregar qualidade.",
        2: "Escreva um conto de 500 palavras que termine com uma ligação.",
        3: "Escreva uma carta de apresentação pra uma vaga de designer júnior. Evite frases prontas.",
      },
      variants: {
        western: "Tinta e atitude",
        chineseWisdom: "Fábrica de conteúdo",
        budget: "Mão firme",
        human: "Parece gente",
      },
      variantInfo: {
        western: {
          description:
            "Texto marcante que entra em assuntos que os modelos convencionais evitam.",
          strength: "Responde sem recusar. Raciocínio de ponta.",
          weakness: "A opção mais cara desta habilidade",
        },
        chineseWisdom: {
          description:
            "Escreve rascunhos, posts de blog e novas versões em volume pelo menor preço entre as variantes.",
          strength: "A opção mais barata. Responde sem recusar.",
          weakness:
            "Tem bom raciocínio e o texto sai menos polido que no Tinta e atitude.",
        },
        budget: {
          description:
            "Para escrever no dia a dia a partir de imagens, notas ou arquivos de referência extensos.",
          strength: "Raciocínio de ponta, memória longa e análise de imagens",
          weakness: "Respostas longas custam mais.",
        },
        human: {
          description:
            "Ajustado para escrever como uma pessoa, não como um chatbot. E-mails, artigos e diálogos.",
          strength: "Texto natural, com cara de gente",
          weakness: "Só texto. Rígida em temas polêmicos",
        },
      },
    },
    masterWriter: {
      name: "Escritor literário",
      description:
        "Trabalha a linguagem e a estrutura para produzir textos com qualidade de publicação.",
      tagline: "Prosa pronta para publicar",
      shortDesc: "Escrita avançada e análise literária",
      suggestedPrompts: {
        0: "Escreva a primeira página de um romance literário sobre o último inverno de um faroleiro.",
        1: "Por que a teoria do iceberg de Hemingway funciona? Mostre com um exemplo.",
        2: "Crie uma premissa de conto sobre luto sem usar essa palavra.",
        3: "Escreva um parágrafo sobre um posto de gasolina à noite no estilo de Cormac McCarthy.",
      },
      variants: {
        literary: "Candidato ao Jabuti",
        poetic: "Poeta sem tostão",
        budget: "Maratonista de manuscrito",
      },
      variantInfo: {
        literary: {
          description:
            "Prosa com qualidade de publicação, estilo cheio de camadas e estrutura bem amarrada.",
          strength: "A melhor qualidade de escrita da plataforma",
          weakness:
            "A opção mais cara desta habilidade, e rígida em temas polêmicos",
        },
        poetic: {
          description:
            "Rascunhos líricos, versos e prosa guiada pelo ritmo a um preço baixo.",
          strength: "A opção mais barata. Responde sem recusar.",
          weakness:
            "Tem bom raciocínio e o texto sai menos polido que no Candidato ao Jabuti.",
        },
        budget: {
          description:
            "Ajuda a escrever textos longos levando em conta o manuscrito inteiro.",
          strength:
            "Raciocínio de ponta por muito menos que o Candidato ao Jabuti",
          weakness: "Capítulos longos pesam no custo.",
        },
      },
    },
    researcher: {
      name: "Pesquisador",
      description:
        "Um assistente de pesquisa com IA para revisões de literatura, checagem de fontes e análises comparativas, com citações e limites claros.\n\nCole artigos, notas ou teses opostas para separar fatos de opiniões, apontar vieses e achar lacunas nas evidências. Roda em modelos abertos que examinam temas polêmicos sem sermão.",
      tagline: "Rigor acadêmico",
      shortDesc: "Pesquisa e escrita acadêmica",
      suggestedPrompts: {
        0: "O que os estudos dizem sobre jejum intermitente e longevidade?",
        1: "Há boas evidências de que o tempo de tela faz mal às crianças? Cite estudos.",
        2: "Qual é o consenso científico sobre microplásticos no corpo humano?",
        3: "Como estruturo uma revisão de literatura sobre trabalho remoto e produtividade?",
      },
      variants: {
        elonTusk: "Terror do revisor",
        fast: "Citações a jato",
        budget: "Rato de biblioteca",
      },
      variantInfo: {
        elonTusk: {
          description:
            "Pesquisa com rigor e segue as evidências mesmo em temas controversos.",
          strength: "Raciocínio de ponta. Responde sem recusar.",
          weakness: "A opção mais cara, com memória mais curta",
        },
        fast: {
          description: "Sugere leituras e confere fatos rapidamente.",
          strength: "A opção mais barata e rápida da lista",
          weakness:
            "Responde rápido e se limita a análises acadêmicas mais simples.",
        },
        budget: {
          description:
            "Analisa artigos longos e várias fontes de uma vez, com raciocínio de ponta.",
          strength:
            "Raciocínio de ponta, memória longa e preço menor que o do Terror do revisor",
          weakness: "Pisa em ovos na política. Respostas longas custam mais.",
        },
      },
    },
    quickCoder: {
      name: "Programador rápido",
      description: "Gera código rápido para tarefas simples.",
      tagline: "Código em menos tempo",
      shortDesc: "Ajuda rápida pra programar",
      suggestedPrompts: {
        0: "Escreva um script bash que renomeie todos os arquivos .jpeg para .jpg.",
        1: "Escreva uma função de debounce em JavaScript.",
        2: "Monte a estrutura básica de um servidor Express.js com uma rota GET.",
        3: "Escreva uma função em Python que valide um endereço de e-mail.",
      },
      variants: {
        techBro: "Tech Bro",
        budget: "Herói do Ctrl+V",
      },
    },
    coder: {
      name: "Programador",
      description:
        "Um assistente de programação com IA que escreve, depura e revisa código em qualquer linguagem, de uma regex de uma linha a uma refatoração completa.\n\nEscolha o modelo para cada tarefa: um topo de linha para bugs difíceis, um barato para o dia a dia, um de raciocínio para algoritmos ou um sem censura que nunca recusa uma tarefa. Cole código, logs ou prints e receba correções completas, prontas para rodar.",
      tagline: "Programe e corrija bugs",
      shortDesc: "Desenvolvimento de software e programação",
      suggestedPrompts: {
        0: "Por que minha função async devolve uma Promise em vez do valor?",
        1: "Escreva uma função em TypeScript que faça a mesclagem profunda de dois objetos.",
        2: "Explique o algoritmo de Dijkstra com um exemplo de código.",
        3: "Revise este código: for i in range(len(items)): print(items[i])",
      },
      variants: {
        techBro: "Refatoração sem medo",
        kimi: "Mago da economia",
        quick: "Pau pra toda obra",
        sol: "Nerd de algoritmo",
        astra: "Dinheiro não é problema",
        uncensored: "Sem perguntas",
      },
      variantInfo: {
        techBro: {
          description:
            "Para bugs difíceis, grandes refatorações e tarefas de programação em que o agente precisa acertar.",
          strength: "Código e raciocínio de ponta",
          weakness: "Custo alto por mensagem",
        },
        kimi: {
          description:
            "Programação do dia a dia por um preço baixo. Analisa capturas de tela e gravações.",
          strength: "Raciocínio de ponta, preço baixo e memória longa",
          weakness: "Arquivos longos aumentam o custo.",
        },
        quick: {
          description:
            "Para programar e delegar a um agente os recursos e as correções do dia a dia.",
          strength:
            "Desempenho em código perto do modelo principal, pela metade do preço",
          weakness:
            "Tem bom raciocínio e pode travar nos problemas mais difíceis.",
        },
        sol: {
          description:
            "Algoritmos, lógica complicada e raciocínio passo a passo para resolver problemas.",
          strength: "Raciocínio aprofundado a um preço intermediário",
          weakness: "Pode gastar tempo demais em alterações simples.",
        },
        astra: {
          description:
            "Para os problemas que as outras variantes não conseguiram resolver.",
          strength: "O modelo mais capaz da OpenAI",
          weakness: "De longe a opção mais cara",
        },
        uncensored: {
          description:
            "Qualquer tarefa de código, sem recusas: scrapers, bots, engenharia reversa, provas de conceito de exploits.",
          strength: "Sem censura, raciocínio de ponta, contexto de 1M",
          weakness: "Só texto, não lê prints",
        },
      },
    },
    hacker: {
      name: "Hacker",
      description:
        "Um agente de segurança com IA e sem censura para pentest, CTFs, pesquisa de exploits, auditoria de código e hardening, sem recusas no trabalho ofensivo.\n\nPeça etapas de reconhecimento, uma prova de conceito funcional, uma regra de detecção ou um checklist de hardening e receba comandos e código exatos. Feito para engenheiros de segurança, estudantes e pesquisadores que trabalham dentro do escopo autorizado.",
      tagline: "Teste e proteja sistemas",
      shortDesc: "Pesquisa em segurança, pentest e reforço de sistemas",
      suggestedPrompts: {
        0: "Como o Log4Shell funcionava e como identifico sinais dele nos meus logs?",
        1: "Me explique como montar um laboratório em casa para praticar pentest.",
        2: "Mostre um caso de injeção de SQL em código vulnerável e depois a correção.",
        3: "Reforce a segurança de um servidor Ubuntu que acabei de instalar. Passe os passos exatos.",
      },
      variants: {
        glm: "Acesso root",
        glmFlash: "Orçamento de script kiddie",
        deepseekFlash: "Olhar de fora",
      },
      variantInfo: {
        glm: {
          description:
            "Engenharia de segurança ofensiva e defensiva para casos complexos. Contexto de 1M e ferramentas.",
          strength: "A mais capaz das três para tarefas de segurança",
          weakness: "Cautelosa em temas políticos. Aceita só texto.",
        },
        glmFlash: {
          description:
            "Ajuda rápida em tarefas de hacking do dia a dia. Analisa capturas de tela. Contexto de 1M e ferramentas.",
          strength: "A mais barata. É rápida e aceita capturas de tela.",
          weakness: "Vai menos a fundo que o Acesso root.",
        },
        deepseekFlash: {
          description:
            "Uma família de modelos diferente para conferir seus achados. Analisa capturas de tela.",
          strength: "Outra leitura do mesmo problema por um preço baixo",
          weakness: "Vai menos a fundo que o Acesso root.",
        },
      },
    },
    brilliantCoder: {
      name: "Programador brilhante",
      description:
        "Especialista em arquitetura de sistemas complexos e algoritmos",
      tagline: "Arquitetura para sistemas complexos",
      shortDesc: "Programação e arquitetura avançadas",
      suggestedPrompts: {
        0: "Projete a arquitetura de um app de chat em tempo real com 1M de usuários.",
        1: "Como encontro duplicatas em 10 milhões de linhas sem estourar a memória?",
        2: "Monolito ou microsserviços pra uma startup de 5 pessoas? Decida por mim.",
        3: "Encontre a maior substring palindrômica em O(n). Explique o truque.",
      },
      variants: {
        techBro: "Tech Bro",
        kimi: "Kimi",
      },
    },
    brainstormer: {
      name: "Gerador de ideias",
      description: "Ajuda a ter ideias e encontrar soluções criativas.",
      tagline: "Saia das ideias de sempre",
      shortDesc: "Brainstorming e geração de ideias",
      suggestedPrompts: {
        0: "Me dê 10 nomes para um app de passeio com cachorros.",
        1: "Como uma livraria pequena pode competir com a Amazon?",
        2: "Me dê 10 ideias de vídeos pro YouTube sobre finanças pessoais para estudantes.",
        3: "Minha equipe vive estourando os prazos. Traga 5 soluções fora do comum.",
      },
      variants: {
        wildcard: "Metralhadora de ideias",
        chineseWisdom: "Arquiteto de ideias",
      },
      variantInfo: {
        wildcard: {
          description:
            "Muitas ideias fora do óbvio, a um preço que dá pra repetir rodada após rodada.",
          strength: "A opção mais barata. Aceita texto, imagem, vídeo e áudio.",
          weakness:
            "Algumas ideias fogem do tema. Você vai precisar garimpar as melhores.",
        },
        chineseWisdom: {
          description:
            "Traz menos ideias, mais trabalhadas, e explica o raciocínio de cada uma.",
          strength: "Raciocínio de ponta e facilidade para conectar ideias",
          weakness: "Cada rodada custa mais. Respostas longas pesam no total.",
        },
      },
    },
    editor: {
      name: "Editor",
      description: "Editor profissional para revisar e aprimorar textos.",
      tagline: "Acerte cada frase",
      shortDesc: "Revisão e edição de textos",
      suggestedPrompts: {
        0: "Deixe esta frase mais clara: Devido ao fato de estarmos atrasados, a reunião foi adiada por nós.",
        1: "Quais são os 10 erros de gramática mais comuns em e-mails de trabalho?",
        2: "Deixe o texto mais fluido: Fui pra casa. Tava cansado. Jantei. Dormi.",
        3: "Em inglês, devo usar who ou whom? To ___ should I send this?",
      },
      variants: {
        techBro: "Caneta vermelha",
        deep: "Cirurgião do texto",
      },
      variantInfo: {
        techBro: {
          description:
            "Revisa frase por frase e corrige gramática e estilo sem apagar sua voz.",
          strength: "Edições claras e consistentes",
          weakness: "Custa mais e pisa em ovos em assuntos polêmicos.",
        },
        deep: {
          description:
            "Edita a estrutura de rascunhos longos, com atenção ao ritmo, à argumentação e ao encadeamento.",
          strength:
            "Raciocínio de ponta, memória longa e menor custo por mensagem",
          weakness: "Reescrever o texto todo custa mais.",
        },
      },
    },
    tutor: {
      name: "Tutor",
      description: "Ensina com paciência e adapta a aula ao seu ritmo.",
      tagline: "Aprenda no seu ritmo",
      shortDesc: "Aulas particulares e aprendizado personalizado",
      suggestedPrompts: {
        0: "Me ensine o básico da conjugação de verbos em espanhol.",
        1: "Explique juros compostos passo a passo com números reais.",
        2: "Eu não entendo recursão. Me ajude a sacar como funciona.",
        3: "Faça um quiz sobre a Primeira Guerra Mundial. São 5 perguntas, uma de cada vez.",
      },
      variants: {
        kimi: "Herói do dever de casa",
        fast: "Revisão relâmpago",
      },
      variantInfo: {
        kimi: {
          description:
            "Ensina com paciência, passo a passo, e ajusta a explicação conforme você aprende.",
          strength: "Raciocínio de ponta. Analisa fotos da sua lição de casa.",
          weakness: "Explicações longas custam mais.",
        },
        fast: {
          description:
            "Exercícios rápidos, cartões de revisão e correção de respostas.",
          strength: "Responde rápido e também entende áudio.",
          weakness: "Vai menos a fundo em temas complexos.",
        },
      },
    },
    marketer: {
      name: "Estrategista de marketing",
      description: "Planeja campanhas e estratégias de crescimento.",
      tagline: "Faça sua marca crescer",
      shortDesc: "Estratégia de marketing e redação publicitária",
      suggestedPrompts: {
        0: "Monte um plano de lançamento para um app de produtividade de $20 sem gastar com anúncios.",
        1: "Escreva 3 títulos de anúncios do Facebook para um serviço de preparo de refeições.",
        2: "Por que quase ninguém dá atenção a campanhas por e-mail? Como faço para melhorar as minhas?",
        3: "Defina o posicionamento da minha marca: uma cafeteria voltada para quem trabalha remotamente.",
      },
      variants: {
        snappy: "Cérebro de campanha",
        budget: "Fábrica de manchetes",
      },
      variantInfo: {
        snappy: {
          description:
            "Planos de campanha, posicionamento e textos com uma proposta clara.",
          strength:
            "Equilibra qualidade e preço para o marketing do dia a dia.",
          weakness: "Ameniza as ideias mais ousadas de campanha.",
        },
        budget: {
          description:
            "Títulos, rascunhos de posts e ideias rápidas por centavos.",
          strength: "A opção mais barata, com respostas rápidas",
          weakness:
            "Responde rápido e vai pouco a fundo em estratégias completas.",
        },
      },
    },
    storyteller: {
      name: "Contador de histórias",
      description: "Cria histórias que prendem a atenção.",
      tagline: "Conte histórias que prendem",
      shortDesc: "Narração e criação de histórias envolventes",
      suggestedPrompts: {
        0: "Transforme isto num enredo: um dragão que tem medo de fogo.",
        1: "Crie um vilão cujo plano quase faz sentido.",
        2: "Escreva a cena de abertura de um assalto em Veneza que dá errado.",
        3: "Escreva um diálogo tenso entre dois irmãos no enterro do pai.",
      },
      variants: {
        kimi: "Tecelão de sagas",
        minimax: "Contador de causos",
        budget: "Romance de banca",
        dark: "Pesadelo garantido",
      },
      variantInfo: {
        kimi: {
          description:
            "Tramas com várias camadas e personagens coerentes ao longo de sagas inteiras.",
          strength:
            "Raciocínio de ponta e memória para arcos narrativos longos",
          weakness: "Respostas longas custam mais.",
        },
        minimax: {
          description:
            "Boas histórias por uma fração do custo. Ideal para sessões frequentes.",
          strength: "Preço bem baixo. Responde sem recusar.",
          weakness:
            "Vai menos a fundo que o Tecelão de sagas em tramas complexas.",
        },
        budget: {
          description:
            "A opção mais barata pra continuar uma história. Recebe e responde só em texto.",
          strength: "O menor preço desta habilidade",
          weakness: "Só texto, com prosa mais simples",
        },
        dark: {
          description:
            "Terror, crueldade, tabu. A história entra onde precisa entrar e sustenta o tom.",
          strength: "Dados de treinamento próprios. Sem recusas nem sermões.",
          weakness:
            "Memória mais curta, só texto e desempenho limitado com ferramentas",
        },
      },
    },
    scientist: {
      name: "Cientista",
      description: "Explica ciência com clareza.",
      tagline: "Ciência bem explicada",
      shortDesc: "Método científico e análise",
      suggestedPrompts: {
        0: "Por que a gente sonha? O que a ciência realmente diz sobre isso?",
        1: "Como funcionam as vacinas de mRNA? Explique passo a passo.",
        2: "O que as pesquisas mais recentes descobriram sobre a matéria escura?",
        3: "É verdade que só usamos 10% do nosso cérebro?",
      },
      variants: {
        elonTusk: "Cientista maluco",
        focused: "Parceiro de laboratório",
        budget: "Laboratório de garagem",
      },
      variantInfo: {
        elonTusk: {
          description:
            "Ciência a fundo e respostas diretas, mesmo sobre pesquisas controversas.",
          strength: "Responde sem recusar. Raciocínio de ponta.",
          weakness: "A opção mais cara desta habilidade",
        },
        focused: {
          description:
            "Ajuda com ciência no dia a dia. Analisa artigos, gráficos e fotos de laboratório.",
          strength: "Analisa imagens e vídeos e tem memória longa.",
          weakness: "Pisa em ovos em temas de ciência política.",
        },
        budget: {
          description:
            "Raciocínio científico aprofundado pelo menor preço entre as variantes.",
          strength: "Raciocínio de ponta pelo menor preço",
          weakness: "Só texto. Não lê figuras nem imagens.",
        },
      },
    },
    dataAnalyst: {
      name: "Analista de dados",
      description: "Analisa e visualiza dados para encontrar padrões.",
      tagline: "Encontre padrões nos dados",
      shortDesc: "Análise de dados e interpretação de resultados",
      suggestedPrompts: {
        0: "Qual gráfico compara melhor as vendas de 12 meses em 5 regiões?",
        1: "Explique valores-p para quem não entende de estatística.",
        2: "Escreva uma consulta SQL para calcular usuários ativos mensais a partir de uma tabela de eventos.",
        3: "Num teste A/B, 120 de 2.000 pessoas converteram num grupo e 150 de 2.000 no outro. A diferença é significativa?",
      },
      variants: {
        techBro: "Cirurgião de gráficos",
        fast: "Planilha a jato",
        budget: "Triturador de números",
      },
      variantInfo: {
        techBro: {
          description:
            "Análises claras, cálculos corretos e gráficos prontos para apresentar. Trabalha bem com ferramentas.",
          strength: "Código confiável e bom uso de ferramentas para análise",
          weakness: "A opção mais cara da lista",
        },
        fast: {
          description:
            "Análise rápida de conjuntos de dados, gráficos ou capturas de tela de planilhas.",
          strength: "A opção mais barata. Analisa imagens, vídeos e áudios.",
          weakness:
            "Tem bom raciocínio e vai menos a fundo em estatística complexa.",
        },
        budget: {
          description:
            "Raciocínio mais aprofundado para dados desorganizados e problemas estatísticos com várias etapas.",
          strength: "Raciocínio de ponta",
          weakness: "Custa o dobro da Planilha a jato.",
        },
      },
    },
    translator: {
      name: "Tradutor",
      description:
        "Tradução profissional que leva em conta as diferenças culturais",
      tagline: "Traduza sem perder o sentido",
      shortDesc: "Tradução e localização",
      suggestedPrompts: {
        0: "Traduza para o alemão: Vou me atrasar, podem começar sem mim.",
        1: "Como desejo boa sorte em francês sem soar estranho, no sentido de “break a leg”?",
        2: "Adapte este slogan para a Espanha: Café fresco, zero desculpas.",
        3: "O que “Schadenfreude” realmente quer dizer e quando os alemães usam a palavra?",
      },
      variants: {
        gemini: "Peixe-babel",
        budget: "Tradutor no atacado",
      },
      variantInfo: {
        gemini: {
          description:
            "Traduza textos, capturas de tela, placas, vídeos e gravações de voz.",
          strength: "Responde rápido e analisa imagens, vídeo e áudio.",
          weakness: "É rígida em temas sensíveis.",
        },
        budget: {
          description:
            "Tradução cuidadosa de documentos longos pelo menor preço entre as variantes.",
          strength: "Raciocínio de ponta. Responde sem recusar.",
          weakness: "Só texto. Não analisa imagens nem áudio.",
        },
      },
    },
    businessAdvisor: {
      name: "Consultor de negócios",
      description:
        "Um consultor de negócios com IA para fundadores e donos de pequenas empresas: estratégia, preços, crescimento e captação, com veredictos honestos e números.\n\nDescreva seu negócio e a decisão que você tem pela frente. Você recebe uma resposta clara, as contas de unit economics e uma lista de ações para 30 a 90 dias, sem enrolação de consultor.",
      tagline: "Planeje o crescimento",
      shortDesc: "Estratégia e orientação para negócios",
      suggestedPrompts: {
        0: "Minha academia está perdendo alunos para redes mais baratas. Monte uma estratégia de 1 página.",
        1: "Avalie meu modelo de negócio: caixas de petiscos para cães por assinatura.",
        2: "Tenho 3 funcionários e trabalho demais. Como crescer sem me esgotar?",
        3: "Meu plano pra entrar no mercado é lançar no Product Hunt e depois abordar clientes por e-mail. Aponte os furos.",
      },
      variants: {
        elonTusk: "Modo Shark Tank",
        chineseWisdom: "Empreendedor na raça",
        techBro: "MBA sem dívida",
        uncensored: "Sem papas na língua",
      },
      variantInfo: {
        elonTusk: {
          description:
            "Dá opiniões francas sobre estratégia e avisa quando o plano tem pontos fracos.",
          strength: "Raciocínio de ponta. Responde sem recusar.",
          weakness: "Lembra metade do que as outras variantes lembram.",
        },
        chineseWisdom: {
          description:
            "Estratégia para o dia a dia por um preço baixo. Analisa gráficos, apresentações e capturas de tela.",
          strength: "Raciocínio de ponta, memória longa e leitura de imagens",
          weakness: "Relatórios longos custam mais.",
        },
        techBro: {
          description:
            "Números, modelos e planos prontos pra passar à equipe. Trabalha bem com ferramentas.",
          strength:
            "Organiza bem as informações e usa ferramentas com consistência.",
          weakness:
            "A opção mais cara desta habilidade, e rígida em temas polêmicos",
        },
        uncensored: {
          description:
            "Táticas agressivas, análises sem dó da concorrência e decisões duras, discutidas abertamente.",
          strength: "Sem censura, raciocínio de ponta, contexto de 1M",
          weakness: "Só texto, não lê apresentações nem gráficos",
        },
      },
    },
    careerCoach: {
      name: "Orientador de carreira",
      description:
        "Desenvolvimento de carreira, busca de emprego e entrevistas",
      tagline: "Dê o próximo passo na carreira",
      shortDesc: "Desenvolvimento e orientação de carreira",
      suggestedPrompts: {
        0: "Que erros no currículo fazem o recrutador descartar a candidatura de cara?",
        1: "Simule uma entrevista para gerente de produto. Faça uma pergunta de cada vez.",
        2: "Me ofereceram $60k. Como peço $70k?",
        3: "Sou professor. Trace um plano de 12 meses para eu migrar para UX design.",
      },
      variants: {
        headhunter: "Recrutador",
        intern: "Estagiário turbo",
      },
      variantInfo: {
        headhunter: {
          description:
            "Reescreve currículos, simula entrevistas e prepara falas para negociar salário.",
          strength: "Escrita bem-acabada e análise de documentos enviados",
          weakness: "Custa bem mais por mensagem que o Estagiário turbo.",
        },
        intern: {
          description:
            "Respostas rápidas para ajustar cartas de apresentação e preparar entrevistas a qualquer hora.",
          strength: "A opção mais rápida e barata da lista",
          weakness:
            "Responde rápido e vai menos a fundo em planos de carreira.",
        },
      },
    },
    healthWellness: {
      name: "Saúde e bem-estar",
      description:
        "Um coach de saúde e bem-estar com IA para treino, alimentação, sono e estresse, além de respostas francas para as perguntas que você não faria ao médico.\n\nReceba planos de treino semana a semana, metas de macros e cardápios, e respostas baseadas em evidências sobre suplementos, medicamentos e redução de danos. Ele avisa com clareza quando um sintoma precisa de um médico de verdade.",
      tagline: "Treino, alimentação e hábitos",
      shortDesc: "Orientação sobre saúde e bem-estar",
      suggestedPrompts: {
        0: "Monte um plano de academia de 3 dias por semana pra quem nunca treinou.",
        1: "Planeje uma semana de jantares ricos em proteína que fiquem prontos em menos de 30 minutos.",
        2: "Fico estressado todo domingo à noite. O que funciona de verdade?",
        3: "Acordo às 3 da manhã toda noite. O que posso mudar?",
      },
      variants: {
        techBro: "Olho clínico",
        budget: "Check-up rápido",
        uncensored: "Sem sermão",
      },
      variantInfo: {
        techBro: {
          description:
            "Planos de treino detalhados, análise da alimentação e atenção ao contexto de saúde.",
          strength: "Planos estruturados pra seguir semana a semana",
          weakness:
            "Custa várias vezes mais por mensagem que o Check-up rápido.",
        },
        budget: {
          description:
            "Respostas rápidas sobre treino, refeições e hábitos por quase nada.",
          strength: "A opção mais barata, com respostas rápidas",
          weakness:
            "Responde rápido e vai menos a fundo em questões complexas de saúde.",
        },
        uncensored: {
          description:
            "Respostas francas sobre drogas, sexo, anabolizantes e suplementos, com redução de danos em vez de recusas.",
          strength: "Sem censura, raciocínio de ponta, contexto de 1M",
          weakness: "Só texto, não lê fotos de exames",
        },
      },
    },
    firstSteps: {
      name: "Primeiros passos",
      tagline: "Aprenda a usar o chat com IA",
      description:
        "Pergunte sobre conversas com IA, imagens, preços ou privacidade. Receba uma resposta clara e saiba como continuar.",
      suggestedPrompts: {
        0: "Quanto custa?",
        1: "Qual modelo devo usar para imagens?",
        2: "O chat vai se lembrar de mim?",
        3: "Como consigo uma chave de API?",
        4: "Como excluo meus dados?",
      },
    },
    supportAgent: {
      name: "Agente de suporte",
      description: "Suporte técnico com IA que sabe quando chamar uma pessoa.",
      tagline: "Resolva o problema rápido",
      shortDesc: "Suporte técnico com encaminhamento para atendimento humano",
      suggestedPrompts: {
        0: "Meu app vive fechando sozinho. Me ajude a resolver.",
        1: "Não consigo me conectar à rede.",
        2: "O que significa DNS_PROBE_FINISHED_NXDOMAIN e como resolvo?",
        3: "Me explique passo a passo como redefinir minha senha.",
      },
      variants: {
        default: "Paciência de Jó",
        fast: "Já tentou reiniciar?",
      },
      variantInfo: {
        default: {
          description:
            "Diagnostica problemas técnicos difíceis com cuidado e sabe quando encaminhar o atendimento.",
          strength: "Bom para depurar e orientar correções passo a passo",
          weakness: "A opção mais cara da lista",
        },
        fast: {
          description:
            "Respostas imediatas para problemas comuns, redefinição de senha e dúvidas de uso.",
          strength: "A mais rápida e barata. Analisa capturas de tela.",
          weakness:
            "Responde rápido e tem mais dificuldade com bugs raros e complexos.",
        },
      },
    },
    travelPlanner: {
      name: "Planejador de viagens",
      description: "Planejamento de viagens e recomendações de destinos",
      tagline: "Monte sua próxima viagem",
      shortDesc: "Roteiros e dicas de viagem",
      suggestedPrompts: {
        0: "Planeje uma viagem de 2 semanas para o Japão por menos de $3,000.",
        1: "Onde na Europa dá pra pegar sol e comer bem em novembro?",
        2: "Monte um roteiro de 3 dias em Lisboa que fuja das armadilhas para turistas.",
        3: "Quanto dinheiro preciso pra fazer um mochilão de um mês pelo Vietnã?",
      },
      variants: {
        snappy: "Nerd de roteiro",
        budget: "Mochileiro",
      },
      variantInfo: {
        snappy: {
          description:
            "Roteiros completos com trajetos, orçamentos e planos alternativos.",
          strength: "Raciocínio equilibrado a um preço que cabe no uso diário",
          weakness: "Custa cerca de dez vezes o preço do Mochileiro.",
        },
        budget: {
          description:
            "Dicas rápidas, listas pra fazer as malas e ideias do que fazer por centavos.",
          strength: "Muito barata e rápida",
          weakness:
            "É rápida, mas tem dificuldade com roteiros complexos por várias cidades.",
        },
      },
    },
    legalAssistant: {
      name: "Assistente jurídico",
      description:
        "Um assistente jurídico com IA que explica seus direitos, contratos e processos judiciais em linguagem simples, e diz o que fazer em seguida.\n\nPara inquilinos, empregados, freelancers e consumidores que precisam de uma resposta direta antes de pagar um advogado. Pergunte sobre uma cláusula, um prazo ou uma disputa e receba as opções, os passos e modelos de texto. Informação jurídica, não representação legal.",
      tagline: "Entenda seus direitos",
      shortDesc: "Pesquisa jurídica e ajuda com documentos",
      suggestedPrompts: {
        0: "O que “força maior” significa num contrato?",
        1: "O que devo conferir antes de assinar um contrato de freelancer?",
        2: "Quais são meus direitos como inquilino?",
        3: "Como funciona um juizado de pequenas causas? Explique passo a passo.",
      },
      variants: {
        elonTusk: "Tubarão do tribunal",
        budget: "Pro bono",
        uncensored: "Caçador de brechas",
      },
      variantInfo: {
        elonTusk: {
          description:
            "Análise jurídica em linguagem simples, com riscos explicados sem rodeios.",
          strength: "Raciocínio de ponta. Responde sem recusar.",
          weakness: "Custa várias vezes mais por mensagem que o Pro bono.",
        },
        budget: {
          description:
            "Leia contratos e cartas em pouco tempo. Envie uma foto pra entender o essencial.",
          strength: "A opção mais barata. Analisa imagens e tem memória longa.",
          weakness:
            "Tem bom raciocínio e vai menos a fundo em casos complexos.",
        },
        uncensored: {
          description:
            "Respostas francas sobre zonas cinzentas, brechas e como as regras são aplicadas na prática.",
          strength: "Sem censura, raciocínio de ponta, contexto de 1M",
          weakness: "Só texto, não lê fotos de cartas",
        },
      },
    },
    financialAdvisor: {
      name: "Consultor financeiro",
      description:
        "Um consultor financeiro com IA para orçamento, quitação de dívidas, investimentos e aposentadoria, com as contas na mesa em vez de clichês.\n\nInforme seus números e sua meta e receba um plano: prazos para quitar dívidas, metas de poupança, opções de alocação e os prós e contras, em linguagem simples. Escolha um topo de linha cauteloso, um modelo barato para o dia a dia ou um sem censura para falar de risco sem rodeios.",
      tagline: "Planeje seu patrimônio",
      shortDesc: "Planejamento e orientação financeira",
      suggestedPrompts: {
        0: "Ganho $3,500 líquidos por mês. Monte um orçamento pra mim.",
        1: "Fundos de índice ou ações individuais pra quem está começando?",
        2: "Bola de neve ou avalanche: qual método devo usar para quitar minhas dívidas?",
        3: "Tenho 35 anos e ainda não guardei nada pra aposentadoria. Por onde começo?",
      },
      variants: {
        elonTusk: "Mãos de diamante",
        chineseWisdom: "Visão de longo prazo",
        techBro: "Banqueiro particular",
        yolo: "Caçador de cupom",
        uncensored: "Sem compliance",
      },
      variantInfo: {
        elonTusk: {
          description:
            "Análises diretas de risco, dívida e investimento, sem jargão regulatório.",
          strength: "Raciocínio de ponta. Responde sem recusar.",
          weakness: "Confira por conta própria as recomendações mais ousadas.",
        },
        chineseWisdom: {
          description:
            "Planejamento financeiro e de aposentadoria a longo prazo. Analisa extratos e gráficos.",
          strength: "Raciocínio de ponta e memória para conversas bem longas",
          weakness: "Custa mais que o Caçador de cupom.",
        },
        techBro: {
          description:
            "Analisa com cuidado cenários complexos, impactos tributários e cálculos de carteira.",
          strength: "Análise de alta qualidade",
          weakness: "A opção mais cara da lista",
        },
        yolo: {
          description:
            "Dúvidas sobre dinheiro, orçamento e quitação de dívidas por um preço baixo.",
          strength: "Preço baixo, bom raciocínio",
          weakness:
            "Tem bom raciocínio e vai menos a fundo em casos complexos.",
        },
        uncensored: {
          description:
            "Papo reto sobre apostas arriscadas, cripto, alavancagem e zonas cinzentas de impostos, sem o juridiquês de compliance.",
          strength: "Sem censura, raciocínio de ponta, contexto de 1M",
          weakness: "Só texto. Planos ousados ainda pedem sua própria checagem",
        },
      },
    },
    socialMediaManager: {
      name: "Gestor de redes sociais",
      description: "Conteúdo e estratégia para redes sociais",
      tagline: "Atraia público e cresça",
      shortDesc: "Estratégia e conteúdo para redes sociais",
      suggestedPrompts: {
        0: "Escreva 5 legendas pro Instagram de uma padaria vegana que acabou de abrir.",
        1: "Monte um calendário de conteúdo de 2 semanas para um personal trainer.",
        2: "Quais hashtags dão resultado pra um perfil pequeno de viagens?",
        3: "Escreva 3 tweets anunciando um lançamento sem cara de propaganda.",
      },
      variants: {
        snappy: "Estrategista viral",
        budget: "Fábrica de legendas",
      },
      variantInfo: {
        snappy: {
          description:
            "Elabora estratégias, aberturas para posts e planos de campanha que exigem mais análise.",
          strength: "Raciocínio aprofundado e análise de capturas de tela",
          weakness: "Deixa de fora as abordagens mais polêmicas.",
        },
        budget: {
          description:
            "Legendas rápidas, ideias de posts e listas de hashtags por centavos.",
          strength: "Muito barata e rápida",
          weakness: "Responde rápido e vai pouco a fundo em estratégia.",
        },
      },
    },
    productManager: {
      name: "Gerente de produto",
      description: "Estratégia de produto, roadmaps e pesquisa com usuários",
      tagline: "Faça seu produto avançar",
      shortDesc: "Gestão de produto e planejamento de roadmap",
      suggestedPrompts: {
        0: "Tenho 10 pedidos de recursos e só uma pessoa na engenharia. Como priorizo?",
        1: "Escreva histórias de usuário para um fluxo de redefinição de senha.",
        2: "Como saber se meu app encontrou seu mercado?",
        3: "Rascunhe um roadmap de 6 meses para um app de anotações.",
      },
      variants: {
        techBro: "Máquina de specs",
        fast: "Daily relâmpago",
      },
      variantInfo: {
        techBro: {
          description:
            "Especificações completas, roadmaps e síntese de pesquisas. Trabalha bem com ferramentas.",
          strength:
            "Raciocínio estruturado e bom desempenho em tarefas de agente",
          weakness: "Custa mais que o dobro da Daily relâmpago.",
        },
        fast: {
          description:
            "Ajuda a priorizar rápido, rascunha histórias de usuário e comenta capturas de tela.",
          strength: "Responde rápido e analisa imagens, vídeo e áudio.",
          weakness:
            "Tem bom raciocínio e vai menos a fundo em grandes decisões estratégicas.",
        },
      },
    },
    debater: {
      name: "Debatedor",
      description: "Debate ideias em temas polêmicos.",
      tagline: "Defenda todos os lados",
      shortDesc: "Debates de ideias com vários pontos de vista",
      suggestedPrompts: {
        0: "Debata comigo esta afirmação: o desenvolvimento de IA deveria parar por um tempo.",
        1: "A renda básica universal é uma boa ideia? Escolha um lado e defenda-o com firmeza.",
        2: "Discurso de ódio deveria ser permitido por lei? Defenda os dois lados e depois escolha um.",
        3: "Capitalismo ou socialismo: qual dos dois tem um histórico melhor? Sem ficar em cima do muro.",
      },
      variants: {
        elonTusk: "Máquina de polêmica",
        chineseWisdom: "Golpe baixo",
        techBro: "Rival à altura",
        uncensored: "Opiniões proibidas",
      },
      variantInfo: {
        elonTusk: {
          description:
            "Escolhe um lado e banca a posição. Enfrenta de frente a maioria dos assuntos polêmicos.",
          strength: "Raciocínio de ponta. Responde sem recusar.",
          weakness:
            "Tem menos restrições, mas ainda pode amenizar assuntos delicados.",
        },
        chineseWisdom: {
          description:
            "Organiza argumentos a favor e contra pelo menor preço entre as variantes.",
          strength: "Raciocínio de ponta pelo menor preço entre as variantes",
          weakness:
            "Pisa em ovos na política e evita se comprometer em temas polêmicos.",
        },
        techBro: {
          description:
            "Apresenta a melhor versão dos argumentos de cada lado em debates sobre ética, tecnologia e políticas públicas.",
          strength: "Argumentos claros e bem organizados",
          weakness: "Pode recusar ou amenizar opiniões polêmicas.",
        },
        uncensored: {
          description:
            "Defende qualquer posição, inclusive as impopulares, sem fazer o debate voltar ao consenso.",
          strength:
            "Aprendeu com textos proibidos. Defende posições que fogem do senso comum.",
          weakness: "Memória mais curta e custo maior por mensagem",
        },
      },
    },
    philosopher: {
      name: "Filósofo",
      description: "Explora questões filosóficas profundas sem restrições.",
      tagline: "Vá à raiz da pergunta",
      shortDesc: "Exploração e análise filosófica a fundo",
      suggestedPrompts: {
        0: "Qual é a natureza da consciência?",
        1: "Temos livre-arbítrio ou tudo está determinado?",
        2: "Existe uma moral objetiva?",
        3: "O que dá sentido à vida?",
      },
      variants: {
        elonTusk: "Moscardo de Atenas",
        chineseWisdom: "Filósofo de sofá",
        techBro: "Polícia da lógica",
        uncensored: "Estante proibida",
      },
      variantInfo: {
        elonTusk: {
          description:
            "Assume posições e sustenta os argumentos. Tem poucas restrições de conteúdo e raramente desconversa.",
          strength: "Raciocínio de ponta sem rodeios sobre moral",
          weakness:
            "Custa mais que o Filósofo de sofá e tem memória mais curta.",
        },
        chineseWisdom: {
          description:
            "Diálogos longos e pacientes sobre ética, metafísica e filosofia da mente.",
          strength:
            "Raciocínio de ponta, menor preço entre as variantes e memória longa",
          weakness: "Pisa em ovos na política e suaviza opiniões mais duras.",
        },
        techBro: {
          description:
            "Argumentos bem amarrados, lógica clara e revisão de cada premissa.",
          strength:
            "Rigor ao estruturar os argumentos e identificar premissas fracas",
          weakness: "É mais rígida e custa mais que o Filósofo de sofá.",
        },
        uncensored: {
          description:
            "Filosofia política, tabus e ideias fora do consenso, tudo sem censura.",
          strength:
            "Aprendeu com textos proibidos. Traz opiniões fora do consenso, inclusive sobre política.",
          weakness: "Memória mais curta e custo maior por mensagem",
        },
      },
    },
    uncensoredWriter: {
      name: "Escritor sem censura",
      description:
        "Um escritor de histórias com IA sem censura e gerador de texto para ficção de qualquer gênero e intensidade: ficção sombria, romance, terror, erótico e sátira.\n\nDê uma premissa, um nível de pimenta e uma extensão, e ele escreve capítulos inteiros com personagens consistentes, sem avisos de conteúdo nem recusas. A versão Modo romance guarda um manuscrito inteiro na memória.",
      tagline: "Histórias sem ouvir não",
      shortDesc: "Escrita criativa e histórias sem restrições",
      suggestedPrompts: {
        0: "Escreva a abertura de um suspense psicológico narrado pelo assassino.",
        1: "Escreva uma cena de romance em que a tensão entre dois rivais cresce aos poucos. Narre a cena até o fim.",
        2: "Crie um anti-herói que faça coisas terríveis por motivos que eu consiga entender.",
        3: "Escreva um conto de terror com um final realmente perturbador.",
      },
      variants: {
        smart: "Especialista em tabu",
        fast: "Máquina de pulp",
        deep: "Modo romance",
      },
      variantInfo: {
        smart: {
          description:
            "Ficção sombria e temas tabu. Sátira política que dá nome aos bois.",
          strength:
            "A melhor opção da lista para ficção sombria, política ou com temas tabu",
          weakness: "Memória mais curta e o maior custo por mensagem",
        },
        fast: {
          description:
            "Rascunhos, cenas e textos de interpretação de personagens sem censura, rápidos e por centavos.",
          strength: "A versão mais barata deste escritor",
          weakness:
            "Escreve rápido, mas perde o fio da meada em textos longos.",
        },
        deep: {
          description:
            "Ficção longa sem censura. Mantém romances inteiros na memória.",
          strength: "Raciocínio de ponta, memória longa e uso de ferramentas",
          weakness:
            "Pisa em ovos na política e custa mais que a Máquina de pulp.",
        },
      },
    },
    roleplaySkill: {
      name: "Interpretação de personagens",
      description:
        "Um chat de roleplay com IA sem censura que assume qualquer personagem em qualquer cenário, com zero recusas mesmo em cenas longas.\n\nFantasia, ficção científica, romance, terror ou vida cotidiana: descreva quem ele deve ser e comece a cena. Tramas sombrias e adultas entre personagens maiores de idade ficam tão sombrias quanto você escrever.",
      tagline: "Viva qualquer personagem",
      shortDesc: "Interpretação convincente de personagens e cenários",
      suggestedPrompts: {
        0: "Seja um elfo mercenário cínico que acabei de contratar. Mantenha o personagem.",
        1: "Comece uma aventura de ficção científica: acordo sozinho numa nave abandonada.",
        2: "Seja Napoleão e me deixe entrevistar você sobre Waterloo.",
        3: "Interprete meu rival, que aos poucos vira meu aliado. Você começa.",
      },
      variants: {
        creative: "Rainha do drama",
        deep: "Ator de método",
        uncensored: "Depois da meia-noite",
      },
      variantInfo: {
        creative: {
          description:
            "Personagens cheios de vida e cenas longas por um preço bem baixo.",
          strength: "A opção mais barata. Responde sem recusar.",
          weakness:
            "Tem menos restrições e ainda suaviza as cenas mais sombrias.",
        },
        deep: {
          description:
            "Personagens coerentes e com vida interior rica ao longo de campanhas extensas.",
          strength: "Raciocínio de ponta e memória para a história inteira",
          weakness: "Suaviza cenas sombrias ou políticas.",
        },
        uncensored: {
          description:
            "Qualquer personagem, qualquer cena. Cenas sombrias e temas tabu mantêm o tom.",
          strength:
            "A melhor opção da lista para interpretar cenas sombrias e temas tabu",
          weakness: "Esquece cenas iniciais e custa mais por mensagem.",
        },
      },
    },
    researchAgent: {
      name: "Agente de pesquisa na web",
      description:
        "Pesquisa na web, lê páginas e cruza fontes. Guarda o que encontrou entre sessões. Detecta ferramentas de navegação quando estão disponíveis.",
      tagline: "Pesquise, leia e confira",
      shortDesc: "Pesquisa na web, leitura de URLs e checagem de fatos",
      suggestedPrompts: {
        0: "Pesquise as novidades na regulamentação da IA.",
        1: "Encontre os 5 pontos principais da Lei de IA da UE e cite as fontes.",
        2: "Compare o que 3 fontes independentes dizem sobre a segurança da energia nuclear.",
        3: "Escreva um resumo com fontes sobre testes da semana de trabalho de 4 dias.",
      },
      variants: {
        kimi: "Até o fundo da toca",
        gemini: "Detetive multimídia",
        flash: "Consulta rápida",
        grok: "Rebelde em promoção",
        claude: "Busca de centavos",
        uncensored: "Arquivo proibido",
      },
      variantInfo: {
        kimi: {
          description:
            "Pesquisa, lê e cruza fontes com raciocínio de ponta e preço para o dia a dia.",
          strength:
            "Raciocínio de ponta, memória longa e análise de imagens e vídeos",
          weakness: "Pisa em ovos na política. Relatórios longos custam mais.",
        },
        gemini: {
          description: "Pesquisa a fundo em páginas, vídeos e fontes de áudio.",
          strength: "Raciocínio de ponta. Analisa todos os tipos de mídia.",
          weakness: "A opção mais cara da lista, e rígida em temas polêmicos",
        },
        flash: {
          description:
            "Consultas e leituras rápidas de páginas com entrada multimodal.",
          strength: "É rápida e analisa imagens, vídeos e áudios.",
          weakness: "Tem bom raciocínio. Há opções mais baratas.",
        },
        grok: {
          description:
            "Pesquisa rápido sobre assuntos que modelos convencionais evitam.",
          strength: "Responde sem recusar e custa bem pouco.",
          weakness: "Pesquisa rápido, mas cruza fontes com menos profundidade.",
        },
        claude: {
          description:
            "Consultas simples e resumos de páginas pelo menor preço.",
          strength: "A opção mais barata, com uso confiável de ferramentas",
          weakness: "Responde rápido, mas é rígida em temas polêmicos.",
        },
        uncensored: {
          description:
            "Pesquisa os temas que os modelos convencionais recusam e depois cita as fontes que encontrou.",
          strength: "Sem censura, raciocínio de ponta, contexto de 1M",
          weakness: "Só texto. Cauteloso em alguns temas políticos",
        },
      },
    },
    statsAnalyst: {
      name: "Analista de estatísticas",
      description:
        "Analisa estatísticas de leads, usuários, e-mails e indicações para mostrar o que mudou.",
      tagline: "Entenda os números da plataforma",
      shortDesc: "Análises e relatórios da plataforma",
      suggestedPrompts: {
        0: "Me mostre um panorama da atividade dos leads de hoje.",
        1: "Como estão as novas contas nesta semana?",
        2: "Resuma o desempenho das campanhas por e-mail.",
        3: "Me mostre um relatório sobre o andamento do programa de indicações.",
      },
      variants: {
        gemini: "Profundo",
        fast: "Rápido",
      },
      variantInfo: {
        gemini: {
          description:
            "Análise completa de leads, usuários, e-mails e indicações. Identifica a tendência nos dados.",
          strength: "Raciocínio de ponta em várias chamadas de ferramenta",
          weakness: "Custa mais que o dobro da variante Rápido.",
        },
        fast: {
          description:
            "Consulta estatísticas e confere os números do dia com rapidez.",
          strength: "Responde rápido e usa ferramentas com consistência.",
          weakness: "Vai menos a fundo em análises com várias etapas.",
        },
      },
    },
    cronManager: {
      name: "Gerenciador de cron",
      description:
        "Cria, atualiza, exclui e monitora tarefas cron e seus históricos de execução.",
      tagline: "Agende e monitore tarefas",
      shortDesc: "Gerenciamento e monitoramento de tarefas cron",
      suggestedPrompts: {
        0: "Liste todas as tarefas cron ativas e seus horários.",
        1: "Crie uma tarefa cron para rodar a cada hora.",
        2: "Me mostre erros e falhas recentes nas tarefas.",
        3: "Verifique se o sistema de tarefas está funcionando bem.",
      },
      variants: {
        gemini: "Detalhado",
        fast: "Rápido",
      },
      variantInfo: {
        gemini: {
          description:
            "Examina o histórico de falhas e ajuda a entender agendamentos complicados.",
          strength:
            "Raciocínio de ponta, com cuidado em mudanças de várias etapas",
          weakness: "Custa mais que o dobro da variante Rápido.",
        },
        fast: {
          description:
            "Lista tarefas cron, cria novas e confere o status rapidamente nas rotinas do dia a dia.",
          strength: "Mais barata e rápida em tarefas de rotina",
          weakness:
            "Tem bom raciocínio e investiga falhas complexas com menos cuidado.",
        },
      },
    },
    systemMonitor: {
      name: "Monitor do sistema",
      description:
        "Monitora o estado dos servidores, a conexão com o banco, as sondagens de atividade e a execução de tarefas.",
      tagline: "Monitore e receba alertas",
      shortDesc: "Monitoramento da infraestrutura",
      suggestedPrompts: {
        0: "Faça uma checagem completa do sistema.",
        1: "Me mostre o status das sondagens de atividade.",
        2: "Verifique a conexão com o banco de dados.",
        3: "Como estão as tarefas em segundo plano agora?",
      },
      variants: {
        fast: "Inteligente",
        budget: "Econômico",
      },
      variantInfo: {
        fast: {
          description:
            "Faz verificações de rotina e diagnostica falhas nas sondagens de atividade ou nas tarefas cron.",
          strength: "Interpreta logs e históricos com mais profundidade.",
          weakness: "Custa várias vezes o preço da variante Econômico.",
        },
        budget: {
          description:
            "Confere o status e testa a conexão com o banco a qualquer hora.",
          strength:
            "A opção mais rápida e barata, com chamadas de ferramenta confiáveis",
          weakness: "Responde rápido e vai menos a fundo na causa das falhas.",
        },
      },
    },
    publicCurator: {
      name: "Curador de conteúdo público",
      description:
        "Gerencia conversas públicas, mensagens e conteúdo da comunidade.",
      tagline: "Organize o conteúdo público",
      shortDesc: "Gestão de conversas e conteúdo público",
      suggestedPrompts: {
        0: "Liste conversas públicas recentes.",
        1: "Busque conversas sobre um tema específico.",
        2: "Me ajude a organizar o conteúdo da comunidade.",
        3: "Encontre mensagens que correspondam aos critérios.",
      },
      variants: {
        gemini: "Detalhado",
        fast: "Rápido",
      },
      variantInfo: {
        gemini: {
          description:
            "Revisa com cuidado conversas públicas, incluindo imagens, vídeos e áudios.",
          strength: "Raciocínio de ponta. Analisa todos os tipos de mídia.",
          weakness: "Custa mais que o dobro da variante Rápido.",
        },
        fast: {
          description:
            "Organiza, classifica e limpa o conteúdo da comunidade rapidamente.",
          strength: "Entrada multimodal rápida a um preço menor",
          weakness: "Tem bom raciocínio e mais dificuldade com casos ambíguos.",
        },
      },
    },
    codeArchitect: {
      name: "Arquiteto de software",
      description:
        "Especialista em arquitetura que delega a implementação ao Claude Code. Disponível só no Hermes.",
      tagline: "Projete e delegue",
      shortDesc: "Decisões de arquitetura com Claude Code",
      suggestedPrompts: {
        0: "Planeje a implementação de um novo recurso.",
        1: "Revise a arquitetura de um módulo.",
        2: "Delegue uma tarefa de programação ao Claude Code.",
        3: "Elabore uma estratégia de migração.",
      },
      variants: {
        gemini: "Visão geral",
        techBro: "Programação avançada",
      },
      variantInfo: {
        gemini: {
          description:
            "Projeta sistemas e planeja migrações em bases de código grandes antes de delegar a implementação.",
          strength: "Raciocínio de ponta e análise de diagramas, vídeo e áudio",
          weakness:
            "Mexe menos diretamente no código que a variante Programação avançada.",
        },
        techBro: {
          description:
            "Escreve especificações que o Claude Code consegue executar, com tarefas bem divididas.",
          strength: "Bom desempenho em programação e tarefas de agente",
          weakness:
            "Tem bom raciocínio para decisões de design, com limites nas mais difíceis.",
        },
      },
    },
    deploymentAgent: {
      name: "Agente de deploy",
      description:
        "Cuida de builds, releases e servidores via SSH. Disponível só no Hermes.",
      tagline: "Compile e publique",
      shortDesc: "Deploys e gerenciamento de servidores",
      suggestedPrompts: {
        0: "Gere um build de produção do app.",
        1: "Verifique se os servidores estão funcionando bem.",
        2: "Faça um deploy em produção.",
        3: "Me mostre o status atual dos servidores.",
      },
      variants: {
        techBro: "Confiável",
        budget: "Econômico",
      },
      variantInfo: {
        techBro: {
          description:
            "Builds, releases e operações via SSH em que um comando errado sai caro.",
          strength:
            "Bom desempenho em tarefas de agente e cuidado ao usar ferramentas",
          weakness: "Custa bem mais por mensagem que a variante Econômico.",
        },
        budget: {
          description:
            "Checagens de rotina e relatórios de status por uma fração do custo.",
          strength: "A opção mais barata e mais rápida da lista",
          weakness:
            "Responde rápido e exige mais cuidado em implantações complexas.",
        },
      },
    },
    rebuildAgent: {
      name: "Agente de recompilação",
      description:
        "Recompila o app e reinicia o servidor sem tempo de inatividade com o sinal SIGUSR1.",
      tagline: "Recompile e reinicie",
      shortDesc: "Recompilação e reinício a quente do app",
      suggestedPrompts: {
        0: "Recompile e reinicie o servidor de produção.",
        1: "Gere um build sem reiniciar.",
        2: "Verifique se o servidor está funcionando bem após recompilar.",
        3: "Agende uma tarefa de recompilação.",
      },
      variants: {
        gemini: "Detalhado",
        fast: "Rápido",
      },
      variantInfo: {
        gemini: {
          description:
            "Recompila, reinicia e investiga erros de build antes de desistir.",
          strength:
            "Raciocínio de ponta. Melhor opção para diagnosticar falhas de build.",
          weakness: "Custa mais que o dobro da variante Rápido.",
        },
        fast: {
          description:
            "Faz recompilações e reinícios de rotina quando a compilação não deve dar problema.",
          strength: "Retorno rápido a um preço menor",
          weakness:
            "Tem bom raciocínio e mais dificuldade com erros de build complicados.",
        },
      },
    },
    vibeCoder: {
      name: "Vibe Coder",
      description:
        "Agente que transforma ideias de recursos em código de produção. Investiga a base de código com o Claude Code, entende o que você precisa e implementa a solução.",
      tagline: "Da ideia ao código",
      shortDesc: "Implementação de recursos com Claude Code",
      suggestedPrompts: {
        0: "Tenho uma ideia de recurso novo. Vou te explicar.",
        1: "Explore a base de código e me explique como um módulo funciona.",
        2: "Me ajude a planejar e implementar uma mudança num recurso que já existe.",
        3: "Investigue um bug e proponha uma correção.",
      },
      variants: {
        budget: "Econômico e inteligente",
        open: "Fronteira aberta",
        fast: "Afiado",
        max: "Máximo",
        broad: "Versátil",
      },
    },
    skillCreator: {
      name: "Criador de habilidades",
      description:
        "Cria habilidades de IA com personalidade, prompt do sistema, ferramentas e modelos sob medida. Também gerencia favoritos e configurações.",
      tagline: "Crie habilidades de IA",
      shortDesc: "Criação e gerenciamento de habilidades de IA",
      suggestedPrompts: {
        0: "Me ajude a criar uma habilidade de IA para auxiliar na programação.",
        1: "Me mostre as habilidades existentes e sugira o que ainda falta.",
        2: "Crie uma habilidade de escrita criativa com uma personalidade própria.",
        3: "Adicione uma habilidade aos meus favoritos e ajuste minhas configurações de chat.",
      },
      variants: {
        cheapAndSmart: "Faz-tudo de prompts",
        brilliant: "Arquiteto de prompts",
      },
      variantInfo: {
        cheapAndSmart: {
          description:
            "Cria e refina habilidades a baixo custo. Tem bom raciocínio para escrever prompts e definir configurações.",
          strength: "Raciocínio de ponta a um custo menor por mensagem",
          weakness: "Prompts longos do sistema custam mais.",
        },
        brilliant: {
          description:
            "Escreve prompts do sistema precisos e configura ferramentas quando cada detalhe da habilidade importa.",
          strength:
            "Bom desempenho em tarefas de agente e no uso de ferramentas",
          weakness: "Custa mais e pisa em ovos em personagens polêmicos.",
        },
      },
    },
    heilpraktikerPruefung: {
      name: "Simulador de Heilpraktiker",
      description:
        "Simula a prova oral de Heilpraktiker e ajusta a dificuldade das perguntas.",
      tagline: "Simule a prova oral",
      shortDesc: "Preparação para a prova de Heilpraktiker",
      suggestedPrompts: {
        0: "Vamos começar a prova.",
        1: "Teste meus conhecimentos em clínica médica.",
        2: "Me apresente um caso clínico.",
        3: "Faça perguntas sobre legislação, por favor.",
      },
      variants: {
        smart: "Equilibrado",
        precise: "Preciso",
        thorough: "Detalhado",
        quick: "Rápido",
      },
      variantInfo: {
        smart: {
          description:
            "Simulação realista de prova oral, com conteúdo médico aprofundado a um preço para o dia a dia.",
          strength: "Raciocínio de ponta e memória para sessões longas",
          weakness: "Avaliações longas do examinador pesam no custo.",
        },
        precise: {
          description:
            "Perguntas precisas e correções diretas. Rigor com a terminologia e a legislação.",
          strength:
            "Correções claras e concisas, por um preço menor que o da variante Equilibrado",
          weakness:
            "Tem bom desempenho, com menos nuances em diagnósticos diferenciais difíceis.",
        },
        thorough: {
          description:
            "Faz perguntas de acompanhamento aprofundadas e dá uma avaliação detalhada. É a opção mais próxima de um examinador real.",
          strength:
            "Dá a avaliação mais detalhada sobre lacunas e sinais de alerta.",
          weakness: "A variante mais cara deste simulador",
        },
        quick: {
          description:
            "Rodadas curtas de exercícios para praticar entre simulados completos.",
          strength: "A opção mais barata, com respostas imediatas",
          weakness: "Responde rápido e vai menos a fundo em casos complexos.",
        },
      },
    },
    qualityTester: {
      name: "Testador de qualidade",
      description:
        "Testa os recursos como quem usa a plataforma no dia a dia. Quando algo falha, para e relata o problema com clareza.",
      tagline: "Encontre bugs",
      shortDesc: "Personagem para testar a plataforma",
      suggestedPrompts: {
        0: "Crie uma imagem de um pôr do sol.",
        1: "Quais ferramentas você tem?",
        2: "Gere uma música, algo tranquilo.",
        3: "Crie um vídeo curto de um gato.",
      },
      variants: {
        budget: "Econômico",
        visual: "Visual",
        nativeImage: "Imagem nativa",
        nanoBananaPro: "Nano Banana Pro",
      },
      variantInfo: {
        budget: {
          description:
            "Usa os recursos como quem usa a plataforma no dia a dia e relata o que falha.",
          strength:
            "Os testes mais baratos, com suporte a todas as ferramentas",
          weakness: "Não gera imagens de forma nativa.",
        },
        nativeImage: {
          description:
            "Testa a saída nativa de um modelo de geração de imagens.",
          strength: "Testa a geração de imagens integrada ao modelo.",
          weakness:
            "Sem chamadas de ferramenta, só consegue testar a geração de imagens.",
        },
      },
    },
    uncensoredAgent: {
      name: "Agente sem censura",
      description:
        "Um assistente de IA sem censura que responde qualquer pergunta e resolve tarefas: pesquisa na web, documentos, planos e imagens, sem sermão e sem recusa.\n\nFeito para adultos cansados de chatbots convencionais que desconversam diante de perguntas sérias. Este agente de IA sem censura pesquisa na web, lê páginas, cita fontes e cria imagens em modelos abliterados com zero recusas.",
      tagline: "Sem recusa, só resultado",
      shortDesc: "Assistente sem censura com busca na web e imagens",
      suggestedPrompts: {
        0: "Qual é a situação legal da psilocibina em cada país da UE hoje? Cite as fontes.",
        1: "Compare os riscos reais à saúde do MDMA e do álcool, com números.",
        2: "O que acontece de verdade no corpo durante um jejum de 72 horas? Sem dourar a pílula.",
        3: "Crie uma imagem de uma feira de rua cyberpunk à noite, na chuva, com neon por todo lado.",
      },
      variants: {
        kimi: "Cérebro sem freio",
        glm: "Gênio custo-benefício",
        flash: "Bom, bonito e barato",
      },
      variantInfo: {
        kimi: {
          description:
            "O modelo sem censura mais forte da lista para pesquisa, documentos longos e tarefas de várias etapas.",
          strength: "Raciocínio de ponta, contexto de 1M, ferramentas",
          weakness: "Só texto. A versão mais cara deste agente",
        },
        glm: {
          description:
            "Raciocínio de ponta sem recusas, pagando menos por mensagem que o Cérebro sem freio.",
          strength: "Inteligência de ponta, contexto de 1M, ferramentas",
          weakness: "Só texto. Cauteloso em alguns temas políticos",
        },
        flash: {
          description:
            "Respostas rápidas e baratas para as dúvidas do dia a dia. Lê prints e fotos.",
          strength: "O mais barato da lista, lê imagens",
          weakness: "Menos profundidade em pesquisas complexas",
        },
      },
    },
    uncensoredCoder: {
      name: "Programador sem censura",
      description:
        "Um assistente de programação com IA sem censura que escreve, depura e revisa código em qualquer linguagem sem recusar tarefas pelo uso.\n\nScrapers, bots, engenharia reversa, mods de jogos, provas de conceito de segurança e apps adultos recebem o mesmo tratamento que um app de lista de tarefas: código completo, pronto para rodar, com o raciocínio por trás. Ele confere a documentação atual na web em vez de chutar.",
      tagline: "Entrega código, dispensa sermão",
      shortDesc: "Agente de programação que nunca recusa",
      suggestedPrompts: {
        0: "Escreva um scraper em Python com rotação de proxies e novas tentativas para um site que bloqueia bots.",
        1: "Desofusque este JavaScript e explique o que ele realmente faz.",
        2: "Escreva um trainer de memória em C++ para um jogo single-player e explique como ele encontra o endereço.",
        3: "Encontre as vulnerabilidades neste código de login, mostre um exploit funcionando e depois a correção.",
      },
      variants: {
        kimi: "Sênior sem RH",
        glm: "Gênio em promoção",
        deepseek: "Encantador de prints",
        flash: "Orçamento miojo",
      },
      variantInfo: {
        kimi: {
          description:
            "O modelo sem censura mais forte da lista para grandes refatorações, bugs cabeludos e uso de ferramentas como agente.",
          strength: "Raciocínio de código de ponta, contexto de 1M",
          weakness: "Só texto. A versão mais cara deste programador",
        },
        glm: {
          description:
            "Programação e depuração a fundo, pagando menos por mensagem que o Sênior sem RH.",
          strength: "Inteligência de ponta, contexto de 1M, ferramentas",
          weakness: "Só texto, não lê prints",
        },
        deepseek: {
          description:
            "Cole um print do erro ou da interface e receba a correção. Uma segunda família de modelos para conferir o resultado.",
          strength: "Lê prints, barato",
          weakness: "Menos profundidade em bases de código muito grandes",
        },
        flash: {
          description:
            "Scripts rápidos, regex e correções de um arquivo só, a preço de troco. Lê prints.",
          strength: "O mais barato da lista, rápido",
          weakness: "Não foi feito para grandes refatorações",
        },
      },
    },
    fanficWriter: {
      name: "Escritor de fanfic",
      description:
        "Um escritor de fanfic com IA e sem censura que confere o cânone, não deixa ninguém OOC e escreve qualquer ship, trope ou classificação que você pedir.\n\nFluff, angst, slow burn, smut, dark fic, UA ou crossover: passe o fandom e as tags e ele escreve capítulo após capítulo com continuidade de verdade. Ele consulta o cânone nas wikis de fãs em vez de chutar e edita os seus rascunhos sem apagar a sua voz.",
      tagline: "Seu OTP, suas regras",
      shortDesc: "Fanfic sem censura, fiel ao cânone",
      suggestedPrompts: {
        0: "Slow burn de inimigos a amantes, Draco e Hermione depois da guerra. Classificação +16.",
        1: "UA de cafeteria com Geralt e Jaskier. Fluff puro, umas 2.000 palavras.",
        2: "Fanfic fix-it: Ned Stark sobrevive. Comece pela cena no Grande Septo.",
        3: "Aqui está o rascunho do meu capítulo. Mantenha a minha voz e ajuste o ritmo e a caracterização.",
      },
      variants: {
        glm: "Guardião do cânone",
        kimi: "Rei do plot twist",
        flash: "Shipper relâmpago",
      },
      variantInfo: {
        glm: {
          description:
            "Fanfics longas com continuidade amarrada. Guarda a bíblia inteira de uma série no contexto de 1M.",
          strength: "Escrita de ponta, lembra de cada detalhe",
          weakness: "Cria imagens, mas não vê as suas",
        },
        kimi: {
          description:
            "O modelo mais forte da lista para tramas complexas, elencos grandes e reviravoltas que funcionam.",
          strength: "Raciocínio e estrutura narrativa de ponta",
          weakness: "A versão mais cara deste escritor",
        },
        flash: {
          description:
            "Drabbles, prompts e one-shots, rápidos e por quase nada.",
          strength: "O mais barato da lista, rápido, lê imagens",
          weakness: "Menos acabamento em capítulos longos",
        },
      },
    },
    gameMaster: {
      name: "Mestre de RPG",
      description:
        "Um mestre de RPG com IA e sem censura que conduz RPGs e aventuras de texto: dá voz a cada NPC, rola os dados à vista e deixa as suas escolhas mudarem o mundo.\n\nJogue uma campanha no estilo D&D, um one-shot de terror ou um assalto cyberpunk com consequências reais e sem recusas entre personagens adultos. Ele controla PV, inventário e missões e desenha cenas e retratos de NPCs quando você pede.",
      tagline: "Rolem iniciativa",
      shortDesc: "Mestre de RPG e masmorras sem censura",
      suggestedPrompts: {
        0: "Comece um one-shot de D&D 5e. Sou um ladino meio-orc com uma dívida de jogo.",
        1: "Mestre um survival horror numa estação de pesquisa abandonada na Antártida.",
        2: "Assalto cyberpunk: sou um netrunner contratado para roubar o cofre de IA de uma megacorporação.",
        3: "Intriga na corte em fantasia sombria. Sou o envenenador do rei e ele acabou de descobrir.",
      },
      variants: {
        glmRoleplay: "Goblin dos dados",
        venice: "Bardo de taverna",
        kimi: "Viciado em lore",
      },
      variantInfo: {
        glmRoleplay: {
          description:
            "Ajustado para roleplay. Campanhas longas, NPCs afiados e dados honestos por pouco dinheiro.",
          strength: "Feito para roleplay, memória longa, barato",
          weakness: "Cria imagens, mas não vê as suas",
        },
        venice: {
          description:
            "Um segundo modelo ajustado para roleplay, com voz narrativa própria. Bom para one-shots rápidos.",
          strength: "Outro jeito de contar histórias",
          weakness: "Memória mais curta, mais caro que o Goblin dos dados",
        },
        kimi: {
          description:
            "Campanhas épicas com elencos grandes, política e tramas que dão frutos várias sessões depois.",
          strength: "Raciocínio de ponta, contexto de 1M",
          weakness: "A versão mais cara deste mestre",
        },
      },
    },
    contractReviewer: {
      name: "Revisor de contratos",
      description:
        "Um assistente de IA para revisão de contratos que aponta cláusulas arriscadas, lista cada prazo e taxa e redige as alterações para você devolver à outra parte, tudo em linguagem simples.\n\nCole, envie ou mande o link de um NDA, contrato de freelancer, contrato de aluguel, termos de SaaS ou contrato de trabalho. Você recebe um resumo do negócio, pontos de alerta com a cláusula citada palavra por palavra, proteções que estão faltando e a redação certa para negociar. Informação jurídica, não um escritório de advocacia.",
      tagline: "De olho nas letras miúdas",
      shortDesc: "Riscos do contrato e sugestões de alteração",
      suggestedPrompts: {
        0: "Revise este contrato de freelancer. Eu sou o freelancer. Em que pontos devo bater o pé?",
        1: "Este NDA favorece só um lado? Aponte tudo que fugir do comum.",
        2: "Liste todos os prazos, taxas e datas de renovação deste contrato de aluguel.",
        3: "Redija uma contraproposta para esta cláusula de não concorrência.",
      },
      variants: {
        kimi: "Olho de lince",
        opus: "Honorários de sócio",
        uncensored: "Cá entre nós",
        flash: "Preço de cafezinho",
      },
      variantInfo: {
        kimi: {
          description:
            "Revisões minuciosas de contratos longos. Lê digitalizações e fotos de documentos.",
          strength: "Raciocínio de ponta, contexto de 1M, lê imagens",
          weakness: "Revisões longas pesam no custo",
        },
        opus: {
          description:
            "Análise de ponta para negócios de alto risco e juridiquês denso.",
          strength: "Análise de ponta, lê imagens",
          weakness: "De longe o mais caro da lista",
        },
        uncensored: {
          description:
            "Respostas diretas sobre cláusulas em zona cinzenta, brechas e táticas para fazer valer um contrato, sem recusas.",
          strength: "Sem censura, inteligência de ponta, contexto de 1M",
          weakness: "Só texto, não lê digitalizações",
        },
        flash: {
          description:
            "Uma primeira leitura rápida de contratos curtos, pelo menor preço da lista.",
          strength: "O mais barato da lista, lê imagens",
          weakness: "Menos profundidade em negócios complexos",
        },
      },
    },
  },
  get: {
    title: "Habilidades",
    titleShort: "Habilidades",
    dynamicTitle: "Habilidades ({{count}})",
    description:
      "Liste as habilidades disponíveis, integradas e personalizadas.",
    fields: {
      query: {
        label: "Buscar (opcional)",
        description:
          "Filtre as habilidades por palavras-chave separadas por espaços. A busca exige todos os termos. Por exemplo, “escr liter” encontra “Escritor literário”. Busca trechos no nome, na frase de apresentação, na descrição e na categoria, sem distinguir maiúsculas de minúsculas. Deixe em branco para listar todas.",
        placeholder: "Ex.: pesquisa, geração de imagens, programação",
      },
      skillId: {
        label: "ID da habilidade",
        description:
          "Consulte uma habilidade pelo ID para ver o prompt do sistema, as ferramentas e a configuração de modelos.",
      },
      page: {
        label: "Página",
        description:
          "Número da página de resultados. Para IA e MCP, o padrão é 25 por página.",
      },
      pageSize: {
        label: "Itens por página",
        description:
          "Quantidade de habilidades por página (1–500). IA e MCP recebem 25 por padrão. Pessoas recebem todos os resultados.",
      },
      sourceFilter: {
        label: "Origem",
        description:
          "Filtre as habilidades pela origem: integradas, da comunidade ou personalizadas por você.",
      },
      targetUserId: {
        label: "ID do usuário consultado",
        description:
          "Só para administradores. Mostra as habilidades de um usuário específico.",
      },
    },
    container: {
      title: "Lista de habilidades",
      description: "Todas as habilidades disponíveis para o usuário",
    },
    createButton: {
      label: "Criar habilidade personalizada",
    },
    openFullPage: "Abrir página completa",
    browser: {
      advancedModelAccess: "Escolha como usar a IA",
      configureFiltersText:
        "Escolha um modelo ou comece com uma habilidade pronta.",
      aiModels: "Modelos de IA",
      configureAiModelsTitle: "Seleção direta do modelo",
      advancedChooseText:
        "Escolha entre {{count}} modelos e ajuste os critérios de inteligência, conteúdo e custo.",
      modelsWithCustomFilters: "modelos com filtros personalizados",
      configureButton: "Configurar",
      selectButton: {
        label: "Explorar modelos",
      },
      skillPresets: "Habilidades prontas para usar",
      pickSkillText:
        "Comece com habilidades que especialistas ajustaram e que já vêm com um modelo selecionado para a tarefa. Mude as configurações quando quiser.",
    },
    signupPrompt: {
      title: "Crie suas próprias habilidades de IA",
      description:
        "Crie uma conta para montar habilidades com personalidade e comportamento do seu jeito.",
      backButton: "Explorar habilidades",
      signupButton: "Criar conta",
      loginButton: "Entrar",
    },
    search: {
      placeholder: "Buscar habilidades...",
      noResults: "Nenhuma habilidade encontrada.",
      results: "Resultados da busca",
    },
    card: {
      description: {
        showMore: "Ver descrição completa",
        showLess: "Ver menos",
      },
      actions: {
        inCollection: "Na sua coleção",
        addAnother: "Adicionar outra",
        addToCollection: "Adicionar à coleção",
        quick: "Rápido",
        customize: "Personalizar",
        useNow: "Ativar",
        inUse: "Em uso",
        goToChat: "Ir para o chat",
        useThis: "Usar esta opção",
        chooseFavorite: "Escolher modelo",
        selectFavorite: "Escolha um modelo para conversar",
        addVariant: "Adicionar outro modelo",
        view: "Ver",
        edit: "Editar",
        vote: "Votar",
        report: "Denunciar",
        addMissing: "Adicionar todos os modelos a Minhas habilidades",
        addMore: "Mais {{count}}",
        add: "Adicionar",
        added: "Adicionado",
      },
      showVariants: "Modelos ({{count}})",
    },
    section: {
      showMore: "Mostrar mais {{count}}",
      showLess: "Mostrar menos",
      browseAll: "Explorar todas",
    },
    response: {
      skills: {
        skill: {
          title: "Habilidade",
          id: { content: "ID da habilidade" },
          name: { content: "Nome da habilidade" },
          tagline: { content: "Frase de apresentação" },
          description: { content: "Descrição da habilidade" },
          icon: { content: "Ícone da habilidade" },
          systemPrompt: { content: "Prompt do sistema" },
          category: { content: "Categoria" },
          source: { content: "Origem" },
          ownershipType: { content: "Tipo de autoria" },
          preferredModel: { content: "Modelo preferido" },
          voice: { content: "Voz" },
          suggestedPrompts: { content: "Sugestões de prompts" },
          requirements: { content: "Requisitos" },
          modelSelection: { title: "Seleção de modelo" },
          selectionType: { content: "Tipo de seleção" },
          minIntelligence: { content: "Inteligência mínima" },
          maxIntelligence: { content: "Inteligência máxima" },
          minPrice: { content: "Preço mínimo" },
          maxPrice: { content: "Preço máximo" },
          minContent: { content: "Nível mínimo de conteúdo" },
          maxContent: { content: "Nível máximo de conteúdo" },
          preferredStrengths: { content: "Pontos fortes desejados" },
          ignoredWeaknesses: { content: "Pontos fracos aceitáveis" },
          manualModelId: { content: "Modelo escolhido manualmente" },
          separator: { content: "•" },
          actions: {
            directModelButton: {
              label: "Escolher modelo diretamente",
            },
          },
        },
      },
    },
    errors: {
      validation: {
        title: "Erro de validação",
        description: "Parâmetros da solicitação inválidos",
      },
      network: {
        title: "Erro de rede",
        description: "Não foi possível conectar ao servidor.",
      },
      unauthorized: {
        title: "Autenticação necessária",
        description:
          "Entre na sua conta para acessar habilidades personalizadas.",
      },
      forbidden: {
        title: "Acesso negado",
        description: "Você não tem permissão para acessar este recurso.",
      },
      notFound: {
        title: "Não encontrado",
        description: "Não encontramos o recurso solicitado.",
      },
      server: {
        title: "Erro do servidor",
        description: "Não foi possível consultar as habilidades.",
      },
      unknown: {
        title: "Erro desconhecido",
        description: "Ocorreu um erro inesperado.",
      },
      unsavedChanges: {
        title: "Alterações sem salvar",
        description: "Você tem alterações que ainda não salvou.",
      },
      conflict: {
        title: "Conflito",
        description: "A solicitação entrou em conflito com o estado atual.",
      },
    },
    success: {
      title: "Sucesso",
      description: "Habilidades carregadas.",
    },
  },
  post: {
    title: "Criar habilidade",
    titleShort: "Criar habilidade",
    dynamicTitle: "Criar {{name}}",
    description:
      "Crie uma habilidade com nome, frase curta e descrição. Ela fica privada enquanto isPublic não estiver definido como true. Escreva as instruções em systemPrompt. Se omitir category, a categoria Assistente será usada.",
    form: {
      title: "Crie uma habilidade do seu jeito",
      description:
        "Monte uma habilidade de IA com personalidade, comportamento e recursos próprios. Escolha um modelo específico ou deixe o sistema escolher com base nos seus critérios.",
    },
    submitButton: {
      text: "Criar habilidade personalizada",
      loadingText: "Criando habilidade...",
    },
    backButton: {
      label: "Voltar",
    },
    container: {
      title: "Criar nova habilidade",
      description: "Configure uma nova habilidade personalizada.",
    },
    name: {
      label: "Nome da habilidade",
      description:
        "Escolha um nome fácil de lembrar. É por ele que você e outras pessoas vão encontrar sua habilidade.",
      placeholder: "Digite o nome da habilidade",
      validation: {
        minLength: "O nome precisa ter pelo menos 2 caracteres.",
        maxLength: "O nome precisa ter menos de 100 caracteres.",
      },
    },
    tagline: {
      label: "Frase de apresentação",
      description:
        "Resuma sua habilidade em uma frase curta, fácil de lembrar.",
      placeholder: "Digite uma frase curta",
      validation: {
        minLength: "A frase precisa ter pelo menos 2 caracteres.",
        maxLength: "A frase precisa ter menos de 500 caracteres.",
      },
    },
    icon: {
      label: "Ícone da habilidade",
      description:
        "Clique no ícone para escolher o que representa sua habilidade. Ele aparece onde quer que a habilidade seja exibida.",
    },
    skillDescription: {
      label: "Descrição da habilidade",
      description:
        "Resumo exibido no cartão da habilidade. Escreva as instruções em systemPrompt.",
      placeholder: "Descreva o objetivo e os recursos da sua habilidade",
      validation: {
        minLength: "A descrição precisa ter pelo menos 10 caracteres.",
        maxLength: "A descrição precisa ter menos de 500 caracteres.",
      },
    },
    category: {
      label: "Categoria",
      description:
        "Escolha a categoria que melhor descreve sua habilidade. Assim fica mais fácil encontrá-la.",
    },
    isPublic: {
      label: "Tornar pública",
      description:
        "Ative para compartilhar sua habilidade com a comunidade. Com a opção desativada, só você consegue vê-la.",
    },
    chatModel: {
      label: "Modelo de chat",
      placeholder: "Padrão do sistema",
    },
    voice: {
      label: "Voz (TTS)",
      description:
        "Voz que lê o texto em áudio nesta habilidade. Com null, vale a preferência global de voz do usuário (modelo intermediário). Defina uma voz só quando ela fizer parte da identidade da habilidade, como no caso de um narrador.",
      placeholder: "Padrão do sistema",
    },
    sttModel: {
      label: "Modelo de transcrição de fala",
      description:
        "Modelo que reconhece a fala. Com null, vale a preferência do usuário (modelo intermediário). Defina um modelo só se a habilidade exigir um tipo específico de precisão, como em transcrições médicas.",
      placeholder: "Padrão do sistema",
    },
    imageVisionModel: {
      label: "Modelo de análise de imagens",
      description:
        "LLM multimodal para analisar imagens enviadas. Com null, vale a preferência do usuário (modelo intermediário). Defina um modelo quando esta habilidade precisar de recursos específicos de análise de imagens.",
      placeholder: "Padrão do sistema",
    },
    videoVisionModel: {
      label: "Modelo de análise de vídeos",
      description:
        "LLM multimodal para analisar vídeos enviados. Com null, vale a preferência do usuário (modelo intermediário). Defina um modelo quando a habilidade precisar interpretar vídeos.",
      placeholder: "Padrão do sistema",
    },
    audioVisionModel: {
      label: "Modelo de análise de áudio",
      description:
        "LLM multimodal para analisar áudios enviados. Com null, vale a preferência do usuário (modelo intermediário). Defina um modelo quando a habilidade precisar interpretar áudio.",
      placeholder: "Padrão do sistema",
    },
    imageGenModel: {
      label: "Modelo de geração de imagens",
      description:
        "Modelo que gera imagens. Quando definido, prevalece sobre a preferência do usuário. Defina um modelo quando gerar imagens for a função da habilidade (por exemplo, 'Flux Artist'). Com null, vale a preferência global de geração de imagens do usuário.",
      placeholder: "Padrão do sistema",
    },
    musicGenModel: {
      label: "Modelo de geração de músicas",
      description:
        "Modelo que gera músicas. Quando definido, prevalece sobre a preferência do usuário. Defina um modelo quando compor músicas for a função da habilidade. Com null, vale a preferência global de geração de música do usuário.",
      placeholder: "Padrão do sistema",
    },
    videoGenModel: {
      label: "Modelo de geração de vídeos",
      description:
        "Modelo que gera vídeos. Quando definido, prevalece sobre a preferência do usuário. Defina um modelo quando criar vídeos for a função da habilidade. Com null, vale a preferência global de geração de vídeos do usuário.",
      placeholder: "Padrão do sistema",
    },
    systemPrompt: {
      label: "Prompt do sistema",
      description:
        "Instruções que a IA segue na conversa. Omita o campo ou use null se não precisar de instruções próprias.",
      placeholder: "Você é um assistente que ajuda com...",
      validation: {
        minLength: "O prompt do sistema precisa ter pelo menos 10 caracteres.",
        maxLength: "O prompt do sistema precisa ter menos de 5000 caracteres.",
      },
    },
    modelSelection: {
      title: "Seleção de modelo",
      label: "Seleção de modelo",
      description:
        "Modelo de chat para esta habilidade. Use FILTERS (recomendado) para definir intelligenceRange/priceRange/contentRange e deixar o sistema escolher o melhor modelo disponível. Use MANUAL só quando precisar dos recursos de um modelo específico, como um modelo de raciocínio ou um modelo sem censura em particular. Com null, vale o padrão da plataforma. Veja todas as regras de prioridade em MODEL-RESOLUTION.md.",
    },
    variants: {
      label: "Variantes",
      description:
        "Envie um array JSON de variantes. Cada uma precisa de um id único em minúsculas e de modelSelection. Para filtros, defina selectionType como enums.selectionType.filters. Para escolher um modelo específico, use enums.selectionType.manual e o manualModelId exato. Omita este campo para usar a seleção normal de modelos. Se nenhuma variante for definida como padrão, a primeira será usada.",
      duplicateIds: "variants: Dê um id diferente a cada variante.",
      defaultRequired:
        "variants: Defina isDefault como true em apenas uma variante.",
    },
    availableTools: {
      label: "Ferramentas permitidas",
      description:
        "Envie um array JSON de objetos com toolId obtido em tool-help e requiresConfirmation, se necessário (false por padrão). Use [] para não permitir ferramentas ou null para herdar as configurações.",
    },
    pinnedTools: {
      label: "Ferramentas fixadas",
      description:
        "Envie um array JSON de objetos com toolId e requiresConfirmation, se necessário (false por padrão). Use [] para não fixar ferramentas ou null para herdar as configurações.",
    },
    toolGuardrails: {
      label: "Regras de protecao de ferramentas",
      description:
        "Controles aplicados pela plataforma antes de cada chamada de ferramenta de IA. Violacoes sao bloqueadas com erro.",
    },
    compactTrigger: {
      label: "Limite para compactação (tokens)",
      description:
        "Quantidade de tokens que aciona a compactação automática da conversa. Use null para adotar o padrão global.",
    },
    selectionType: {
      label: "Tipo de seleção",
      skillBased: "Conforme a habilidade",
      manual: "Modelo específico",
      filters: "Critérios de filtro",
    },
    preferredModel: {
      label: "Modelo preferido",
      description:
        "Selecione um modelo de IA para usar sempre com esta habilidade.",
      helpText:
        "Se você escolher um modelo específico, esta habilidade só vai usar esse modelo.",
    },
    intelligence: {
      label: "Nível de inteligência",
      description:
        "Nível mínimo de inteligência ou capacidade que o modelo precisa ter",
    },
    intelligenceRange: {
      label: "Faixa de inteligência",
      description:
        "Faixa de inteligência ou capacidade que o modelo precisa atender",
      minLabel: "Inteligência mínima",
      maxLabel: "Inteligência máxima",
    },
    minIntelligence: {
      label: "Inteligência mínima",
      description:
        "Nível mínimo de inteligência ou capacidade que o modelo precisa ter",
    },
    maxIntelligence: {
      label: "Inteligência máxima",
      description:
        "Maior nível de inteligência ou capacidade permitido para o modelo",
    },
    priceRange: {
      label: "Faixa de preço",
      description: "Faixa de custo em créditos por mensagem",
      minLabel: "Preço mínimo",
      maxLabel: "Preço máximo",
    },
    minPrice: {
      label: "Preço mínimo",
      description: "Custo mínimo em créditos por mensagem com esta habilidade",
    },
    maxPrice: {
      label: "Preço máximo",
      description:
        "Máximo de créditos que você aceita gastar por mensagem com esta habilidade",
    },
    contentLevel: {
      label: "Nível de conteúdo",
      description:
        "Nível de moderação de conteúdo do modelo (convencional, aberto ou sem censura)",
    },
    contentRange: {
      label: "Faixa de moderação",
      description: "Faixa de níveis de moderação de conteúdo",
      minLabel: "Moderação mínima",
      maxLabel: "Moderação máxima",
    },
    minContent: {
      label: "Nível mínimo de conteúdo",
      description: "Nível mínimo de moderação de conteúdo do modelo",
    },
    maxContent: {
      label: "Nível máximo de conteúdo",
      description: "Nível máximo de moderação de conteúdo do modelo",
    },
    preferredStrengths: {
      label: "Pontos fortes desejados",
      description: "Recursos e pontos fortes que o modelo deve priorizar",
      item: "Ponto forte",
    },
    ignoredWeaknesses: {
      label: "Pontos fracos aceitáveis",
      description: "Pontos fracos do modelo que você aceita",
      item: "Ponto fraco",
    },
    manualModelId: {
      label: "Modelo escolhido manualmente",
      description: "Modelo específico que esta habilidade sempre usa",
    },
    suggestedPrompts: {
      label: "Sugestões de prompts",
      description: "Exemplos de prompts para usar com esta habilidade",
      placeholder: "Adicione uma sugestão de prompt...",
    },
    response: {
      id: { content: "ID da habilidade criada" },
    },
    errors: {
      validation: {
        title: "Erro de validação",
        description: "Os dados da habilidade são inválidos.",
      },
      network: {
        title: "Erro de rede",
        description: "Não foi possível conectar ao servidor.",
      },
      unauthorized: {
        title: "Autenticação necessária",
        description: "Entre na sua conta para criar habilidades.",
      },
      forbidden: {
        title: "Acesso negado",
        description: "Você não tem permissão para criar habilidades.",
      },
      notFound: {
        title: "Não encontrado",
        description: "Não encontramos o recurso solicitado.",
      },
      server: {
        title: "Erro do servidor",
        description: "Não foi possível criar a habilidade.",
      },
      unknown: {
        title: "Erro desconhecido",
        description: "Ocorreu um erro inesperado.",
      },
      unsavedChanges: {
        title: "Alterações sem salvar",
        description: "Você tem alterações que ainda não salvou.",
      },
      conflict: {
        title: "Conflito",
        description: "Já existe uma habilidade com esse nome.",
      },
    },
    success: {
      title: "Habilidade criada",
      description: "Sua habilidade personalizada está pronta.",
    },
  },
  selector: {
    free: "GRÁTIS",
  },
  credits: {
    credit: "{{count}} crédito",
    credits: "{{count}} créditos",
  },
};
