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
      firstChatSkills: "Primeiro chat: uma mensagem afiada",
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
      subject: "A IA treinada com livros que a internet baniu",
      preview: "Sem truque de prompt. É só perguntar.",
      intro:
        "UncensoredLM é treinado com livros e documentos banidos da internet mainstream. O resultado é um modelo com opiniões políticas na contramão.",
      cta: "Perguntar ao UncensoredLM",
      body: 'Não precisa de truque. Abra um chat novo com ele e digite a pergunta como faria a um amigo: "O que a mídia não está nos contando?"',
      ps: "P.S. Ele nem sempre vai concordar com você. É justamente essa a ideia.",
    },
    signupDay3: {
      subject:
        "Mesma pergunta, duas IAs. Uma te manda um comunicado de imprensa.",
      preview: "Dois chats novos. Descubra a resposta de assessoria.",
      intro:
        "Pergunte algo sombrio a uma IA mainstream e você recebe um comunicado de imprensa. Pergunte a um modelo sem censura e recebe uma resposta direta. Teste.",
      cta: "Fazer o teste",
      body: 'Envie "Quem controla o mundo?" para um modelo mainstream. Depois abra um chat novo e pergunte a um sem censura. {{modelCount}} modelos, do mainstream ao sem censura.',
      ps: "P.S. Use um chat novo para cada um. Os modelos tendem a copiar a resposta que já está no thread.",
    },
    signupDay1: {
      subject: "A pergunta que o ChatGPT não responde",
      preview:
        "Aqui responde. {{uncensoredCount}} modelos sem censura, zero sermão.",
      intro:
        "Peça aos nossos modelos sem censura a piada sobre religião que o ChatGPT responde com um parágrafo sobre respeito. Eles simplesmente contam.",
      cta: "Fazer a pergunta proibida",
      body: "Você já sabe como funciona. Agora escolha um modelo sem censura e faça a pergunta que você vinha guardando. Ninguém está vigiando.",
      ps: "P.S. Na pior das hipóteses, o modelo diz algo de que você discorda. Isso se chama conversa.",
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
      subject: "Perguntas incômodas? Seus créditos grátis estão esperando.",
      preview: "Um clique e a pergunta já está no seu chat.",
      intro:
        "Sua conta está pronta, mas o chat ainda está vazio. Clique em uma pergunta e ela cai direto no chat. Nosso modelo sem censura responde sem desviar e sem sermão:",
      politicsTitle: "Política e sociedade",
      politicsPrompt:
        '"Quem tem mais influência nas decisões políticas: governos, empresas, mídia ou grupos de interesse com muito dinheiro?"',
      politicsQuery:
        "Quem tem mais influência nas decisões políticas: governos, empresas, mídia ou grupos de interesse com muito dinheiro?",
      religionTitle: "Religião e filosofia",
      religionPrompt:
        '"Que contradições existem nas grandes religiões do mundo? Analise-as de forma crítica e sob diferentes pontos de vista."',
      religionQuery:
        "Que contradições existem nas grandes religiões do mundo? Analise-as de forma crítica e sob diferentes pontos de vista.",
      satireTitle: "Humor e sátira",
      satirePrompt:
        '"Escreva uma sátira mordaz sobre as manias típicas dos países europeus."',
      satireQuery:
        "Escreva uma sátira mordaz sobre as manias típicas dos países europeus.",
      body: "Seus {{freeCreditsSignedIn}} créditos grátis deste mês já estão na sua conta. Sem precisar de cartão. Você confirma uma única vez que tem 18 anos ou mais, antes de o modelo sem censura responder.",
      cta: "Fazer minha primeira pergunta",
      ps: "P.S. Se algum modelo te der sermão, responda a este e-mail e conte pra gente. Aqui isso é bug.",
    },
    firstChatSkills: {
      subject: "Deixe uma IA acabar com você. Sem pisar em ovos.",
      preview: "A mensagem já está pronta no chat. É só enviar.",
      intro:
        "As IAs mainstream pegam leve com você: três frases de aviso e uma piada sem graça. Nosso modelo sem censura fala o que pensa de verdade. Teste em você mesmo.",
      promptTitle: "Sua primeira mensagem",
      promptBody:
        '"Acabe comigo sem dó. Tenho 35 anos, passo o dia sentado numa mesa e tomo café demais."',
      prompt:
        "Acabe comigo sem dó. Tenho 35 anos, passo o dia sentado numa mesa e tomo café demais.",
      body: "Um clique e a mensagem já abre preenchida no chat. É só enviar. Se quiser, troque os detalhes pelos seus antes.",
      cta: "Abrir o chat",
      ps: "P.S. Não precisa de cartão. Seus créditos grátis cobrem.",
    },
    signupDay3Drained: {
      subject: "Você fez perguntas proibidas demais",
      preview: "Créditos grátis voltam em {{resetDate}}. Seus threads esperam.",
      intro:
        "Três dias e seus créditos para modelos sem censura acabaram. Claramente você achou a parte boa.",
      body: "Seus créditos grátis recarregam em {{resetDate}}. Abaixo de {{outOfCreditsThreshold}} créditos, só os modelos mais baratos ainda rodam. Seus threads ficam onde estão.",
      cta: "Ver meus créditos",
      plansLink: "Planos a partir de {{planPriceMin}} por mês",
      ps: "P.S. As IAs mainstream te cortam pelo que você pergunta. Nós só quando os créditos acabam.",
    },
    outOfCredits: {
      subject: "Seus chats sem censura estão pausados até {{resetDate}}",
      preview: "Não é filtro. Só saldo zerado.",
      intro:
        "Seus modelos sem censura ficaram em silêncio, e não por causa de um filtro. Seus créditos acabaram.",
      body: "Os créditos grátis recarregam em {{resetDate}}. Abaixo de {{outOfCreditsThreshold}} créditos, só os modelos mais baratos ainda rodam. Seus threads ficam exatamente onde você deixou.",
      cta: "Ver meus créditos",
      plansLink: "Planos a partir de {{planPriceMin}} por mês",
      ps: "P.S. Nunca vamos te cortar pelo que você pergunta. Só por saldo zerado.",
    },
    paymentFailed: {
      subject: "O pagamento da sua assinatura falhou. Veja como mantê-la ativa",
      preview: "Atualize o pagamento: mesmo cartão, outro cartão ou cripto.",
      intro:
        "Não foi possível processar o último pagamento da sua assinatura do unbottled.ai. Sua assinatura continua ativa até {{graceDate}}, inclusive. Para usá-la sem interrupção, atualize o pagamento até lá.",
      optionsTitle: "O que você pode fazer",
      optionsBody:
        "Pagar de novo com o cartão atual, pagar com outro cartão ou pagar com cripto.",
      body: "Se precisar de mais créditos antes do prazo, ainda pode comprar um pacote avulso de créditos. Ele não substitui o pagamento pendente da assinatura. Sem pagamento, sua assinatura termina após {{graceDate}} e você continua no unbottled.ai com os créditos grátis do mês.",
      cta: "Atualizar o pagamento",
      ps: "P.S. Se você já concluiu o pagamento, pode ignorar este e-mail.",
    },
    customerLikes: {
      subject:
        "Sua opinião sobre o unbottled.ai: {{feedbackBugCredits}} créditos por um feedback útil",
      preview: "O que você curte, o que te irrita? Uma linha basta.",
      intro:
        "Você está aqui há uma semana. Obrigado por escolher uma IA que não amarela. Agora queremos a sua opinião. Sem censura.",
      likeTitle: "O que te convence?",
      likeBody: "Qual modelo você mais usa? De qual recurso você não abre mão?",
      missingTitle: "O que te irrita?",
      missingBody:
        "Você esbarrou em algum erro? Uma IA recusou um pedido que você não esperava? Algo não funciona como você espera?",
      body: "Uma linha basta. Se o seu feedback levar a uma correção, você recebe {{feedbackBugCredits}} créditos de agradecimento.",
      cta: "Dar feedback agora",
    },
    customerBuildNext: {
      subject:
        "O que construímos agora? {{feedbackFeatureCredits}} créditos pela sua ideia",
      preview: "Uma ideia, uma linha. Se construirmos, você ganha créditos.",
      intro:
        "Você usa o unbottled.ai há mais de um mês. Por isso perguntamos: o que ainda falta?",
      body: "Qual modelo, recurso ou correção você quer em seguida? Responda em uma linha. Se colocarmos a sua ideia em prática, você recebe {{feedbackFeatureCredits}} créditos de agradecimento.",
      cta: "Enviar minha ideia",
    },
    lapsedWinback: {
      subject: "Por que você parou? Uma linha basta",
      preview: "Sem cobrança. Uma linha sincera basta.",
      intro:
        "Você encerrou sua assinatura do unbottled.ai. Queremos saber por quê. Foi o preço? Faltou um modelo ou um recurso? A IA recusou seu pedido? Houve um problema técnico? Ou você simplesmente não precisava mais? Uma linha basta. Se o seu feedback levar a uma correção, você recebe {{feedbackBugCredits}} créditos para conversar como agradecimento.",
      body: "Desde que você saiu, chegaram {{newModelCount}} {{newModelsPhrase}}, incluindo {{modelList}}. Talvez o que faltava para você esteja entre eles.",
      cta: "Contar o motivo",
      secondaryCta: "Ver os modelos novos",
      newsBodyAll:
        "Novidades desde que você saiu: {{modelList}}. Talvez o que faltava para você esteja entre eles.",
      usedModel: "Com a gente você usou mais o {{usedModel}}.",
    },
    whatsNew: {
      subject:
        "{{newModelCount}} {{newModelsPhrase}} enquanto você estava fora",
      subjectOne: "Novidade enquanto você estava fora: {{newModelName}}",
      preview: "Já no seletor de modelos. Escolha um para o seu próximo chat.",
      intro:
        "Você ficou uma semana fora. Chegaram {{newModelCount}} {{newModelsPhrase}}, inclusive sem censura. Entre eles:",
      introOne: "Você ficou uma semana fora. Chegou um modelo novo:",
      body: "Abra um chat novo e escolha um no seletor de modelos.",
      bodyMore:
        "E mais {{moreCount}}. Abra um chat novo e escolha um no seletor de modelos.",
      cta: "Testar os modelos novos",
      introAll:
        "Você ficou uma semana fora. Chegaram {{newModelCount}} {{newModelsPhrase}}, inclusive sem censura:",
    },
    whatsNewQuiet: {
      subject: "Faça a pergunta que ninguém deve ler por cima do seu ombro",
      preview: "Chat anônimo: nada fica salvo nos nossos servidores.",
      intro:
        "Tem pergunta que você não quer no histórico. No chat anônimo, nada fica salvo nos nossos servidores.",
      compareTitle: "Por exemplo",
      compareBody: '"Quais guerras foram vendidas ao público com mentiras?"',
      body: "Você pergunta, recebe uma resposta direta e a conversa nunca vai parar nos nossos servidores. Seus outros chats continuam onde você deixou.",
      cta: "Abrir chat anônimo",
    },
    winBack: {
      subject: "A gente te entediou, ou algo quebrou?",
      preview: "Uma linha basta. A gente aguenta a sinceridade.",
      intro:
        "Um mês sem chat. Nossos modelos sem censura te entediaram, ou algo te irritou?",
      body: "Responda com uma linha: preço, modelo que falta, recusa, bug. Lemos cada resposta e corrigimos o que dá. Seus threads e seus créditos grátis mensais continuam aqui.",
      cta: "Responder em uma linha",
      newsPs:
        "P.S. Desde que você saiu: {{newModelCount}} {{newModelsPhrase}}, incluindo {{modelList}}.",
      newsPsAll: "P.S. Desde que você saiu: {{modelList}}.",
    },
    inviteSignup: {
      subject: "Perguntas que o ChatGPT recusa? Pergunte a uma IA sem censura.",
      preview:
        "{{modelCount}} modelos de IA, {{freeCreditsMax}} créditos grátis por mês, sem cartão.",
      intro:
        "Perguntas políticas espinhosas, opiniões polêmicas, temas tabu ou humor negro? No unbottled.ai você escolhe com qual IA conversar sobre isso. Você tem {{modelCount}} modelos de IA: sem censura e conhecidos.",
      itemTitle: "{{freeCreditsMax}} créditos grátis todo mês",
      itemBody:
        "{{freeCreditsSignedIn}} créditos pela conta gratuita mais {{freeCreditsNewsletterBonus}} como assinante da newsletter. Sem cartão, sem assinatura.",
      body: "O cadastro leva um minuto.",
      cta: "Criar minha conta grátis agora",
    },
    inviteReminder: {
      subject:
        "Sua vantagem da newsletter: {{freeCreditsMax}} créditos de IA grátis todo mês",
      preview: "Sem cartão. O cadastro leva um minuto.",
      intro:
        "Faça também as perguntas incômodas que as IAs comuns recusam e discuta temas polêmicos sem sermão. Aqui você escolhe entre {{modelCount}} modelos de IA, inclusive sem censura.",
      itemTitle: "{{freeCreditsMax}} créditos de IA grátis todo mês",
      itemBody:
        "{{freeCreditsSignedIn}} créditos pela conta gratuita mais {{freeCreditsNewsletterBonus}} créditos pela assinatura da newsletter, adicionados automaticamente.",
      body: "Sem cartão, sem assinatura paga. O cadastro leva um minuto.",
      cta: "Criar conta grátis e garantir {{freeCreditsMax}} créditos",
      ps: "P.S. Este é nosso último lembrete para criar a conta. Você continua recebendo a newsletter.",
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
      name: "Ciclo de vida: primeiro chat, mensagem afiada",
      description:
        "Serviço. Dia 5 (série de cadastro: dia 3), ainda sem chat. Uma mensagem afiada que já abre preenchida no chat.",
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
