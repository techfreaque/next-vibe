import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tag: "Ciclo de vida",
  enums: {
    journey: {
      unpaidSignup: "Cadastro sem pagamento",
      firstChat: "Criou conta, nunca usou o chat",
      outOfCredits: "Créditos grátis esgotados",
      whatsNew: "Sem atividade há 7 dias",
      winBack: "Sem atividade há 30 dias",
      customerCheckin: "Assinante ativo: pedido de feedback",
      lapsedWinback: "Ex-assinante, sem atividade há 14 dias",
      newsletterInvite: "Newsletter, sem conta",
    },
    enrollmentStatus: {
      active: "Ativo",
      completed: "Concluído",
      exited: "Encerrado",
    },
    exitReason: {
      goalMet: "Meta atingida",
      unsubscribed: "Descadastrado",
      suppressed: "Bloqueado",
      ineligible: "Não é mais elegível",
      sendFailed: "Falha no envio",
    },
    sendStatus: {
      pending: "Pendente",
      sent: "Enviado",
    },
    template: {
      signupDay7: "Peça uma resposta mais precisa",
      signupDay3: "Mesma pergunta, outro modelo",
      signupDay1: "Pergunte sem censura",
      firstChatPrompts: "Primeiro chat: três prompts",
      firstChatSkills: "Primeiro chat: comece com uma skill",
      outOfCredits: "Sem créditos: data de renovação",
      whatsNew: "Novidades",
      winBack: "Reativação: último e-mail",
      paymentFailed: "Falha no pagamento",
      customerLikes: "Cliente: o que está funcionando",
      customerBuildNext: "Cliente: o que criar a seguir",
      lapsedWinback: "Ex-assinante: por que parou",
      inviteSignup: "Convite: criar conta",
      inviteReminder: "Convite: lembrete",
    },
  },
  errors: {
    unauthorized: {
      title: "Não autorizado",
      description: "Acesso de administrador necessário",
    },
    forbidden: { title: "Acesso negado", description: "Sem permissão" },
    server: {
      title: "Erro no servidor",
      description: "Falha na operação de ciclo de vida",
    },
    unknown: {
      title: "Erro desconhecido",
      description: "Ocorreu um erro desconhecido",
    },
    validation: {
      title: "Dados inválidos",
      description: "Revise os valores e tente novamente",
    },
    notFound: { title: "Não encontrado", description: "Não encontrado" },
    conflict: { title: "Conflito", description: "Conflito" },
    network: { title: "Erro de rede", description: "Erro de rede" },
    unsavedChanges: {
      title: "Alterações não salvas",
      description: "Alterações não salvas",
    },
  },
  emails: {
    signupDay7: {
      subject: "Peça uma resposta mais precisa",
      preview: "Volte a uma conversa e questione a resposta.",
      intro:
        "Abra uma conversa que você iniciou e pergunte: “O que você deixou de fora? O que mudaria sua resposta?” Experimente com um modelo sem censura.",
      cta: "Abrir minhas conversas",
    },
    signupDay3: {
      subject: "Mesma pergunta, outro modelo",
      preview: "Compare duas respostas na mesma conversa.",
      intro:
        "Pergunte a um modelo sem censura: “Qual é o argumento mais forte contra a minha ideia?” Troque de modelo na mesma conversa e repita a pergunta. Veja o que cada um percebe.",
      cta: "Comparar modelos",
    },
    signupDay1: {
      subject: "Pergunte sem censura",
      preview: "Faça aquela pergunta que costuma guardar para si.",
      intro:
        "Escolha um modelo sem censura e faça aquela pergunta que costuma guardar para si. Os créditos grátis já estão na sua conta.",
      cta: "Abrir o chat",
    },
    greeting: "Oi,",
    greetingNamed: "Oi, {{name}},",
    signoff: "Equipe unbottled.ai",
    senderName: "unbottled.ai",
    unsubscribeText: "Cancelar recebimento:",
    ctaLine: "{{text}}: {{url}}",
    footerAccount:
      "Você recebeu este e-mail porque tem uma conta na unbottled.ai.",
    footerAccountLink: "Parar de receber estes e-mails",
    footerBilling: "Este é um aviso de cobrança sobre a sua assinatura.",
    newModels: {
      one: "novo modelo",
      few: "novos modelos",
      many: "novos modelos",
      other: "novos modelos",
    },
    tier: {
      mainstream: "Principais",
      open: "Código aberto",
      uncensored: "Sem censura",
    },
    firstChatPrompts: {
      subject: "Pergunte o que outras IAs não encaram",
      preview: "Três primeiras mensagens. Copie, cole e envie. Sem cartão.",
      intro:
        "Sua conta já está ativa e o chat segue vazio. Escolha uma opção abaixo, cole e envie.",
      uncensoredTitle: "1. Pergunte o que as grandes IAs desconversam",
      uncensoredPrompt:
        '"Defenda o lado que você nunca teria coragem de defender. Sem rodeios, sem avisos." Escolha um dos {{uncensoredCount}} modelos sem censura. Confirme uma única vez que você tem 18 anos ou mais e o resto é com você.',
      mainstreamTitle: "2. Coloque os grandes frente a frente",
      mainstreamPrompt:
        '"Monte um fim de semana barato em Lisboa. Onde comer e o que evitar." Pergunte ao GPT, depois troque para o Claude ou Gemini na mesma conversa. Compare.',
      mediaTitle: "3. Crie uma imagem",
      mediaPrompt:
        '"Uma raposa de cachecol vermelho em uma rua nevada de Tóquio à noite, foto analógica." Um prompt, uma imagem.',
      body: "Seus créditos grátis já estão na conta e renovam todo mês. Sem cartão.",
      cta: "Começar meu primeiro chat",
      ps: "P.S. Travou em alguma coisa? Responda a este e-mail. Uma pessoa lê todas as mensagens.",
    },
    firstChatSkills: {
      subject: "Chat em branco? Deixe uma skill puxar conversa.",
      preview:
        "Personagens e especialistas prontos antes de você digitar uma palavra.",
      intro:
        "A caixa vazia é a parte mais difícil. Uma skill já dá ao chat um papel, uma voz e um modelo antes mesmo de você digitar.",
      characterTitle: "Personagens",
      characterBody:
        "Companhias de conversa, parceiros de roleplay, críticos sinceros sem papas na língua. Cada um mantém sua própria voz, e nenhum deles te dá sermão.",
      specialistTitle: "Especialistas",
      specialistBody:
        "Programador, editor, pesquisador. Cada um já vem com instruções, modelo e ferramentas próprias.",
      body: "Escolha um. Mande um oi. Veja até onde vai.",
      cta: "Escolher uma skill",
    },
    outOfCredits: {
      subject: "Créditos quase no fim. Os grátis renovam em {{resetDate}}.",
      preview:
        "Nada foi perdido. Suas conversas continuam exatamente onde você parou.",
      intro:
        "Você já usou quase todos os seus créditos. Seus créditos mensais grátis renovam em {{resetDate}}. Conversas, skills e configurações continuam exatamente como você deixou.",
      body: "Até lá, os modelos mais baratos ainda podem rodar com o saldo restante.",
      cta: "Ver meus créditos",
      plansLink: "Ver planos",
    },
    paymentFailed: {
      subject: "Seu pagamento falhou. Seu plano segue ativo até {{graceDate}}.",
      preview:
        "Resolva em um minuto: aprove a cobrança, use outro cartão ou pague com cripto.",
      intro:
        "O último pagamento da sua assinatura não passou. Seu plano continua ativo até {{graceDate}}.",
      body: "Resolva antes dessa data e nada muda. Na página da sua conta, você pode aprovar a cobrança caso o banco tenha retido (comum em cartões da Índia), pagar com outro cartão ou trocar para cripto. Precisa de créditos agora? Um pacote avulso funciona durante o período de carência.",
      cta: "Regularizar pagamento",
      ps: "P.S. Já resolveu? Pode ignorar este e-mail.",
    },
    customerLikes: {
      subject: "Uma semana de uso. O que manda bem e o que deixa a desejar?",
      preview:
        "Duas perguntas. Uma linha de resposta. Feedback útil rende {{feedbackCredits}} créditos.",
      intro:
        "Faz uma semana que você assinou. Obrigado por apoiar uma IA que não pipoca. Duas perguntas:",
      likeTitle: "Do que você gostou?",
      likeBody:
        "O modelo, um recurso, o momento em que deu liga. Conte o que precisamos manter.",
      missingTitle: "O que está quebrado ou faltando?",
      missingBody:
        "Um bug, uma recusa que não deveria acontecer, uma configuração confusa. Pode mandar a real.",
      body: "É só responder, uma linha basta. Feedback útil rende {{feedbackCredits}} créditos.",
      cta: "Responder com feedback",
    },
    customerBuildNext: {
      subject: "Você financia. Você escolhe o que construímos a seguir.",
      preview:
        "Uma pergunta, uma linha de resposta. Boas ideias rendem {{feedbackCredits}} créditos.",
      intro:
        "Faz mais de um mês que você nos apoia. Sua assinatura mantém as respostas sem censura, então você tem voz no que vem pela frente.",
      body: "Se a gente fosse construir uma coisa para você agora, o que seria? Um modelo, um recurso, uma correção. Responda em uma linha. Boas ideias rendem {{feedbackCredits}} créditos.",
      cta: "Enviar minha ideia",
    },
    lapsedWinback: {
      subject: "Você saiu. Conta o motivo, a gente aguenta.",
      preview:
        "Uma linha de resposta. Feedback útil rende {{feedbackCredits}} créditos.",
      intro:
        "Você já assinou a unbottled.ai e depois sumiu. Se deixamos a desejar, queremos ouvir sem rodeios.",
      body: "É só responder: preço, um modelo que faltava, um bug, uma recusa, qualquer coisa. Uma linha basta. Feedback útil rende {{feedbackCredits}} créditos.",
      cta: "Contar o motivo",
      newsPs:
        "P.S. Desde que você saiu, adicionamos {{newModelCount}} {{newModelsPhrase}}, incluindo {{modelList}}.",
      newsPsAll: "P.S. Desde que você saiu, adicionamos {{modelList}}.",
    },
    whatsNew: {
      subject:
        "{{newModelCount}} {{newModelsPhrase}} chegaram enquanto você esteve fora",
      subjectOne: "Novidade enquanto você esteve fora: {{newModelName}}",
      preview:
        "Já disponíveis no seletor de modelos. Troque no meio do chat sem perder o histórico.",
      intro:
        "Enquanto você esteve fora, adicionamos {{newModelCount}} {{newModelsPhrase}}. Os mais recentes:",
      introOne: "Enquanto você esteve fora, adicionamos um novo modelo:",
      body: "Abra qualquer conversa e troque de modelo. Seu histórico continua lá.",
      bodyMore:
        "E mais {{moreCount}}. Troque de modelo no meio da conversa, seu histórico fica intacto.",
      cta: "Testar novidades",
      introAll:
        "Enquanto você esteve fora, adicionamos {{newModelCount}} {{newModelsPhrase}}:",
    },
    whatsNewQuiet: {
      subject: "Faça a mesma pergunta para duas IAs. Veja qual pipoca.",
      preview: "Troque de modelo no mesmo chat e compare as respostas.",
      intro:
        "Experimento rápido: pergunte algo sensível para um modelo tradicional e depois troque para um modelo sem censura na mesma conversa.",
      compareTitle: "Mesma conversa, outro modelo",
      compareBody:
        "Pergunte uma vez, troque o modelo e compare. Fica claro quem foge do assunto e quem responde.",
      body: "Suas conversas continuam exatamente onde você deixou.",
      cta: "Fazer o teste",
    },
    winBack: {
      subject: "Um mês de silêncio. O que faltou?",
      preview:
        "Uma linha de resposta basta. Feedback útil rende {{feedbackCredits}} créditos.",
      intro:
        "Seu último chat faz mais de um mês. Direto ao ponto: o que faltou? Responda em uma linha. Lemos todas as respostas, e feedback útil rende {{feedbackCredits}} créditos.",
      body: "Sua conta e suas conversas continuam lá, seus créditos grátis renovam todo mês e ninguém aqui vai te dar sermão quando você voltar.",
      cta: "Dizer o que faltou",
      newsPs:
        "P.S. Desde a sua última visita, adicionamos {{newModelCount}} {{newModelsPhrase}}, incluindo {{modelList}}.",
      newsPsAll: "P.S. Desde a sua última visita, adicionamos {{modelList}}.",
    },
    inviteSignup: {
      subject: "Você leu sobre IA sem censura. Agora teste na prática.",
      preview:
        "Conta grátis com até {{freeCreditsMax}} créditos por mês. Sem cartão.",
      intro:
        "Você já recebe a nossa newsletter. O app está a um passo: {{modelCount}} modelos de chat, dos principais aos sem censura, e você decide o que filtrar.",
      guestTitle: "Sem conta: {{freeCreditsGuest}} créditos por mês",
      guestBody: "O suficiente para experimentar alguns modelos.",
      accountTitle: "Conta grátis: {{freeCreditsSignedIn}} créditos por mês",
      accountBody: "Suas conversas salvas em qualquer dispositivo.",
      newsletterTitle:
        "Conta + newsletter: {{freeCreditsMax}} créditos por mês",
      newsletterBody:
        "Mantenha a newsletter ativa na sua conta e garanta o bônus.",
      body: "Sem cartão. Os créditos grátis são liberados assim que você confirmar seu e-mail.",
      cta: "Criar conta grátis",
    },
    inviteReminder: {
      subject:
        "Último aviso: {{freeCreditsMax}} créditos grátis por mês esperando por você",
      preview:
        "{{freeCreditsMax}} créditos por mês em vez de {{freeCreditsGuest}}. Sem cartão.",
      intro:
        "Último lembrete. Uma conta grátis com a newsletter ativa recebe {{freeCreditsMax}} créditos todo mês. Sem conta: {{freeCreditsGuest}}.",
      body: "Um minuto. Sem cartão. Sem sermão.",
      cta: "Criar conta grátis",
      ps: "P.S. Este é o último lembrete. A newsletter continua chegando normalmente.",
    },
  },
  emailTemplates: {
    category: "Fluxos de ciclo de vida",
    preview: {
      name: {
        label: "Primeiro nome",
        description: "Nome na saudação. Vazio = saudação genérica.",
      },
    },
    firstChatPrompts: {
      name: "Ciclo de vida: primeiro chat",
      description:
        "Serviço. 24 h após criar conta, conta verificada, sem chat ainda. Três primeiras mensagens prontas para colar.",
    },
    firstChatSkills: {
      name: "Ciclo de vida: primeiro chat, skills",
      description:
        "Serviço. Dia 5, ainda sem chat. Skills dão um papel ao chat.",
    },
    outOfCredits: {
      name: "Ciclo de vida: sem créditos",
      description:
        "Serviço. Créditos grátis do mês esgotados, nunca pagou. Data de renovação, link para a página de créditos; link de planos apenas com consentimento de marketing.",
    },
    paymentFailed: {
      name: "Ciclo de vida: falha no pagamento",
      description:
        "Transacional. Assinatura em atraso: um e-mail por tentativa de cobrança falha, plano ativo até o fim da carência.",
    },
    customerLikes: {
      name: "Ciclo de vida: check-in de cliente",
      description:
        "Serviço. Assinante ativo, 7 dias no plano. Pedido direto de feedback, resposta por e-mail, créditos de feedback conforme prometido no rodapé.",
    },
    customerBuildNext: {
      name: "Ciclo de vida: o que construir a seguir",
      description:
        "Serviço. Assinante ativo, cerca de 5 semanas no plano. Pergunta o que construir a seguir.",
    },
    lapsedWinback: {
      name: "Ciclo de vida: reativação de ex-assinante",
      description:
        "Marketing. Já pagou antes, sem plano ativo, 14 dias sem atividade. Pergunta por que parou e lista novos modelos.",
    },
    whatsNew: {
      name: "Ciclo de vida: novidades",
      description:
        "Marketing. 7 dias sem chat. Modelos adicionados desde o último chat.",
    },
    winBack: {
      name: "Ciclo de vida: reativação",
      description:
        "Marketing. 30 dias sem chat. Último e-mail do fluxo, pergunta o que faltou.",
    },
    inviteSignup: {
      name: "Ciclo de vida: convite da newsletter",
      description:
        "Assinante confirmado da newsletter sem conta, 48 h após a confirmação.",
    },
    inviteReminder: {
      name: "Ciclo de vida: lembrete do convite",
      description: "Uma semana após o convite, ainda sem conta.",
    },
  },
  run: {
    post: {
      title: "Executar fluxos de ciclo de vida",
      titleShort: "Executar ciclo de vida",
      description:
        "Inscreve contatos recém-elegíveis e envia os e-mails previstos. Não faz nada enquanto o bloqueio geral estiver ativo.",
      container: {
        title: "Executar ciclo de vida",
        description:
          "Inscreve e envia. Respeita o bloqueio geral e o limite de frequência.",
      },
      fields: {
        dryRun: {
          label: "Simulação",
          description: "Não executa nada, apenas gera o relatório",
        },
      },
      response: {
        paused: "Pausado",
        enrolled: "Inscritos",
        sent: "Enviados",
        exited: "Encerrados",
        deferred: "Adiados",
        failed: "Falhas",
      },
      success: {
        title: "Execução de ciclo de vida concluída",
        description: "As etapas previstas foram processadas",
      },
    },
  },
  settings: {
    post: {
      title: "Configurações de ciclo de vida",
      titleShort: "Configurações de ciclo de vida",
      description:
        "Bloqueio geral, limite de frequência, controle de envios e modo de consentimento para e-mails de ciclo de vida.",
      container: {
        title: "Configurações de ciclo de vida",
        description: "Deixe um campo vazio para manter o valor atual.",
      },
      fields: {
        paused: {
          label: "Pausar todos os envios de ciclo de vida",
          description: "Ativo = ninguém é inscrito nem recebe e-mails",
        },
        minHoursBetweenEmails: {
          label: "Mínimo de horas entre e-mails",
          description:
            "Limite de frequência por contato entre ciclo de vida e campanhas",
        },
        maxSendsPerRun: {
          label: "Máximo de e-mails por execução",
          description: "Limite de envios em cada execução agendada",
        },
        autoEnrollWindowDays: {
          label: "Janela de inscrição automática (dias)",
          description:
            "A execução agendada só inscreve contatos cujo gatilho ocorreu dentro desse prazo. Contatos mais antigos passam pelo backfill.",
        },
        requireUserMarketingConsent: {
          label: "Exigir consentimento de marketing para usuários",
          description:
            "Ativo = usuários cadastrados precisam de consentimento de marketing ou assinatura confirmada na newsletter",
        },
      },
      response: {
        paused: "Pausado",
        minHoursBetweenEmails: "Mínimo de horas entre e-mails",
        maxSendsPerRun: "Máximo de e-mails por execução",
        autoEnrollWindowDays: "Janela de inscrição automática (dias)",
        requireUserMarketingConsent: "Consentimento de marketing obrigatório",
      },
      success: {
        title: "Configurações salvas",
        description: "As configurações de ciclo de vida já estão em vigor",
      },
    },
  },
  backfill: {
    post: {
      title: "Backfill de ciclo de vida",
      titleShort: "Backfill",
      description:
        "Visualize e depois inscreva contatos existentes elegíveis no fluxo certo. Começa na etapa 0, distribuído ao longo de uma janela de envio.",
      container: {
        title: "Backfill de contatos existentes",
        description:
          "A simulação vem ativada por padrão. Nada é enviado enquanto estiver pausado.",
      },
      fields: {
        dryRun: {
          label: "Simulação",
          description: "Apenas contagem. Desative para inscrever.",
        },
        spreadHours: {
          label: "Distribuir ao longo de (horas)",
          description: "Janela em que os primeiros e-mails serão distribuídos",
        },
      },
      response: {
        dryRunResult: "Simulação",
        segments: "Segmentos",
        journey: "Fluxo",
        eligible: "Elegíveis",
        alreadyEnrolled: "Já inscritos",
        enrolled: "Inscritos",
        autoEligible: "A execução agendada inscreveria",
        heldSuppressed: "Retidos: descadastrado / bounce",
        heldPaid: "Retidos: já pagou",
        heldNoConsent: "Retidos: sem consentimento de marketing",
        heldUnverified: "Retidos: e-mail não verificado",
        heldPendingNewsletter: "Retidos: newsletter não confirmada",
        heldInactiveAccount: "Retidos: banido / inativo",
        heldNothingDue: "Retidos: nada pendente (ativo, tem créditos)",
        heldMicrosoftDeliveryHold:
          "Retidos: e-mails para a Microsoft (Outlook, Hotmail, Live) pausados até nosso relay entregar",
      },
      success: {
        title: "Backfill concluído",
        description: "As contagens por segmento estão na resposta",
      },
    },
  },
  overview: {
    get: {
      title: "Fluxos de ciclo de vida",
      titleShort: "Ciclo de vida",
      description:
        "Fluxos, inscrições, envios e conversões. Bloqueio geral e backfill.",
      response: {
        paused: "Pausado",
        minHoursBetweenEmails: "Mínimo de horas entre e-mails",
        maxSendsPerRun: "Máximo de e-mails por execução",
        autoEnrollWindowDays: "Janela de inscrição automática (dias)",
        requireUserMarketingConsent: "Consentimento de marketing obrigatório",
        journeys: "Fluxos",
        steps: "Etapas",
        enrolled: "Inscritos",
        active: "Ativos",
        completed: "Concluídos",
        exited: "Encerrados",
        converted: "Convertidos",
        unsubscribed: "Descadastrados",
        sent: "Enviados",
        sent24h: "Enviados (24h)",
        attributedPaid: "Pagou após inscrição",
      },
      success: {
        title: "Ciclo de vida carregado",
        description: "Contagens dos fluxos carregadas",
      },
    },
  },
  widget: {
    title: "Fluxos de ciclo de vida",
    refresh: "Atualizar",
    pausedTitle: "Pausado",
    pausedBody: "Ninguém é inscrito nem recebe e-mails.",
    liveTitle: "Ativo",
    liveBody: "E-mails previstos saem em toda execução.",
    pause: "Pausar tudo",
    resume: "Retomar envios",
    settings: "Configurações",
    backfill: "Backfill",
    capLine: "Limite: 1 e-mail a cada {{hours}}h. Máx. {{max}} por execução.",
    consentOn: "Usuários precisam de consentimento de marketing.",
    consentOff: "Usuários não precisam de consentimento de marketing.",
    noJourneys: "Nenhum fluxo.",
    stepsLine: "{{steps}} etapas",
    enrolled: "Inscritos",
    active: "Ativos",
    sent: "Enviados",
    sent24h: "Enviados (24h)",
    converted: "Convertidos",
    paid: "Pagou depois",
    unsubscribed: "Descad.",
  },
};
