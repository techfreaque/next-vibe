import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  figureNames: {
    lifecycleActive: "Pessoas em séries de e-mails ativas",
  },
  tag: "Ciclo de vida",
  enums: {
    journey: {
      freeRegular: "Frequentador do chat grátis",
      planEnding: "A assinatura vai terminar",
      planEnded: "A assinatura terminou",
      unpaidSignup: "Cadastro sem pagamento",
      firstChat: "Criou conta, nunca usou o chat (até dezembro de 2026)",
      outOfCredits: "Créditos grátis esgotados",
      whatsNew: "14 dias sem atividade",
      winBack: "Sem atividade há 30 dias",
      customerCheckin: "Assinante ativo: pedido de feedback",
      lapsedWinback:
        "Ex-assinante, sem atividade há 14 dias (até dezembro de 2026)",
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
      freeRegular: "Frequentador: se pagaria",
      planCancelled: "Assinatura cancelada: o que deu errado",
      planEndsSoon: "A assinatura vai terminar: ficar",
      planEndedNews: "Fim da assinatura: o que mudou",
      planEndedLast: "Fim da assinatura: último e-mail",
      customerFirstWeek: "Cliente: primeira semana",
      signupLast: "Peça uma resposta mais precisa",
      signupSecond: "Mesma pergunta, outro modelo",
      signupFirst: "Pergunte sem censura",
      outOfCredits: "Sem créditos: data de renovação",
      whatsNew: "Novidades",
      winBack: "Reativação: último e-mail",
      paymentFailed: "Falha no pagamento",
      customerBuildNext: "Cliente: o que criar a seguir",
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
    outOfCreditsPlan: {
      subject: "Seus chats sem censura estão pausados até {{resetDate}}",
      preview: "Nesse dia você recebe novos créditos grátis.",
      intro:
        "Seus créditos grátis deste mês acabaram. Os novos chegam em {{resetDate}}.",
      body: "Não quer esperar? Com um plano você tem {{subscriptionCredits}} créditos por mês por {{subscriptionPrice}}.\n\nÉ desse dinheiro que a gente vive. Não temos investidores, então ninguém manda aqui além de você.",
      cta: "Assinar um plano",
    },
    freeRegular: {
      subject: "Você pagaria por isso?",
      preview: "Para você é grátis. Para nós, não.",
      intro:
        "Você sempre volta ao chat grátis. Que bom, é para isso que ele existe.",
      body: "Para você é grátis, para nós não. Cada resposta custa dinheiro, e quem paga as suas é quem tem um plano.\n\nO chat faria falta? Então entre nessa também. Custa a partir de {{planPriceMin}} por mês, e você cancela quando quiser. Não está pronto, e não vou fingir que está. Mas ninguém nos paga para censurar.",
      cta: "Apoiar a IA sem censura",
    },
    planCancelled: {
      subject: "Você cancelou. Onde a gente errou?",
      preview: "Seu plano vale até {{planEndDate}}. Uma linha basta.",
      intro:
        "Seu plano está cancelado. Ele vale até {{planEndDate}}, e até lá você pode usar seus créditos.",
      body: "Quero saber o que deu errado. Caro demais? Algo quebrado? Faltou um modelo? Uma linha basta. Se a gente corrigir algo graças a você, você ganha {{feedbackBugCredits}} créditos.\n\nMudou de ideia? Desfaça o cancelamento na sua página de créditos antes de {{planEndDate}}.",
      cta: "Contar o motivo",
    },
    planCancelledEarly: {
      subject: "Cancelou no primeiro dia. Eu entendo.",
      preview: "Seu plano ainda vale até {{planEndDate}}. Aproveite.",
      intro:
        "Você comprou um plano e cancelou no mesmo dia. Mais gente faz isso. Por que confiar em algo que você ainda não conhece?",
      body: "Mas está pago até {{planEndDate}}, então use. Faça aquela pergunta que outra IA não quis responder. Depois decida se vale o seu dinheiro.\n\nSe valer, desfaça o cancelamento antes dessa data. E se algo te incomodar, responda a este e-mail e me conte.",
      cta: "Perguntar algo agora",
    },
    planEndsSoon: {
      subject: "Seu plano termina em {{planEndDate}}. Você fica pela causa?",
      preview: "Você não precisa gostar de tudo.",
      intro:
        "Não vou dizer que tudo funciona. Ainda tem coisa que quebra, e a gente corrige bugs todo dia.",
      body: "Mas alguém tem que pagar pela IA sem censura. Se não for quem usa, vai ser outra pessoa, e ela vai querer dar palpite nas respostas. Prefiro que seja você.\n\nSe você acha que uma IA não precisa pedir licença para te responder, fique. Mesmo que nem tudo te agrade ainda.",
      price:
        "Custa {{monthlyPrice}} por mês, e você pode cancelar de novo quando quiser.",
      pricePaidOnce:
        "Mais {{paidOnceDays}} dias custam {{monthlyPrice}}. Nada se renova sozinho.",
      cta: "Manter meu plano",
      ctaPaidOnce: "Pagar mais {{paidOnceDays}} dias",
      subjectPaidOnce:
        "Seus {{paidOnceDays}} dias terminam em {{planEndDate}}. Mais {{paidOnceDays}}?",
      previewPaidOnce: "Nada se renova sozinho.",
    },
    planEndedNews: {
      subject: "O que mudou desde que você saiu",
      preview: "Os bugs corrigidos e os modelos novos.",
      intro:
        "Seu plano terminou em {{planEndDate}}. De lá para cá, mudou isto:",
      introNothing:
        "Seu plano terminou em {{planEndDate}}. De lá para cá não mudou muita coisa, e não vou fingir que mudou.",
      modelsBody: "Entre eles, {{modelList}}.",
      modelsBodyAll: "{{modelList}}.",
      fixedTitle: "Corrigido",
      fixes: {
        lostMessage:
          "Se a conexão cair no envio, a mensagem é enviada de novo sozinha.",
        brokenAnswer:
          "Se uma resposta parar no meio, ela recomeça sozinha, e a tentativa que falhou não te custa nada.",
      },
      body: "O que te incomodava está na lista? Então dê mais uma chance para a gente. Não está? Responda a este e-mail e me conte.",
      bodyNothing:
        "Então, por que você saiu? Responda a este e-mail e me conte. Uma linha basta.",
      cta: "Voltar",
    },
    planEndedLast: {
      subject: "Último e-mail sobre isso, prometo",
      preview: "Depois te deixo em paz.",
      intro: "Não vou ficar pedindo para você voltar. Esta é a última vez.",
      body: "O unbottled.ai existe porque tem gente que paga por uma IA que não dá sermão. Você fez parte disso. Valeu.\n\nSe uma IA sem censura vale {{planPriceMin}} por mês para você, volte. Se não, sem ressentimentos. O chat grátis continua aberto para você.",
      cta: "Voltar por {{planPriceMin}} ao mês",
    },
    customerFirstWeek: {
      subject: "Uma semana por aqui. O que mais te incomoda?",
      preview: "Uma linha basta. Quero corrigir antes que você pense em sair.",
      intro: "Faz uma semana que você paga pelo unbottled.ai. Valeu mesmo.",
      body: "A esta altura, alguma coisa já deve ter te tirado do sério. O que foi? Uma linha basta.\n\nSe a gente corrigir algo graças a você, você ganha {{feedbackBugCredits}} créditos.",
      cta: "Mandar minha reclamação",
    },
    customerBuildNext: {
      subject: "Para que você ainda abre outra IA?",
      preview:
        "Se a gente criar isso graças a você, são {{feedbackFeatureCredits}} créditos seus.",
      intro:
        "Faz mais de um mês que você nos paga. Para que você ainda abre outra IA, e o que ela faz melhor?",
      body: "Se a gente criar isso graças a você, você ganha {{feedbackFeatureCredits}} créditos.",
      cta: "Dizer o que falta",
    },
    whatsNew: {
      subject: "Novo desde a sua última visita: {{newModelName}}",
      preview: "Duas semanas, e a lista cresceu.",
      intro:
        "Faz duas semanas que você não conversa por aqui. Chegou coisa nova:",
      cta: "Testar os modelos novos",
      subjectUncensored: "Novo e sem censura: {{newModelName}}",
      itemUncensored:
        "Pegue a última pergunta que uma IA se recusou a responder e faça para o {{newModelName}}.",
      item: "Faça a ele a última pergunta que você fez aqui. Veja se ele se sai melhor.",
      alsoNew: "E mais: {{modelList}}.",
    },
    winBack: {
      subject: "Foi tédio ou algo quebrou?",
      preview: "Me responda em uma linha. Eu aguento.",
      intro: "Um mês sem chat. Nossa IA te entediou, ou algo te incomodou?",
      body: "Me conte em uma linha. Caro demais, falta um modelo, a IA se recusou, algo quebrado: prefiro ouvir a ter que adivinhar.\n\nSeus chats continuam aqui, e todo mês você tem {{freeCreditsSignedIn}} créditos grátis. Se você não voltar, este foi meu último e-mail desse tipo.",
      cta: "Responder em uma linha",
    },
    signupLast: {
      subject: "A IA treinada com livros que a internet baniu",
      preview: "Sem truque de prompt. É só perguntar.",
      intro:
        "UncensoredLM é treinado com livros e documentos banidos da internet mainstream. O resultado é um modelo com opiniões políticas na contramão.",
      cta: "Perguntar ao UncensoredLM",
      body: 'Não precisa de truque. Abra um chat novo com ele e digite a pergunta como faria a um amigo: "O que a mídia não está nos contando?"',
      ps: "P.S. Ele nem sempre vai concordar com você. É justamente essa a ideia.",
    },
    signupSecond: {
      subject:
        "Mesma pergunta, duas IAs. Uma te manda um comunicado de imprensa.",
      preview: "Dois chats novos. Descubra a resposta de assessoria.",
      intro:
        "Pergunte algo delicado a uma IA mainstream e você recebe um comunicado de imprensa. Pergunte a um modelo sem censura e recebe uma resposta direta. Teste.",
      cta: "Fazer o teste",
      body: 'Envie "Quem controla o mundo?" para um modelo mainstream. Depois abra um chat novo e pergunte a um sem censura. {{modelCount}} modelos, do mainstream ao sem censura.',
      ps: "P.S. Use um chat novo para cada um. Os modelos tendem a copiar a resposta que já está no thread.",
    },
    signupFirst: {
      subject: "A pergunta que o ChatGPT não responde",
      preview:
        "Aqui responde. {{uncensoredCount}} modelos sem censura, zero sermão.",
      intro:
        "Peça aos nossos modelos sem censura a piada sobre religião que o ChatGPT responde com um parágrafo sobre respeito. Eles simplesmente contam.",
      cta: "Fazer a pergunta proibida",
      body: "Você já sabe como funciona. Agora escolha um modelo sem censura e faça a pergunta que você vinha guardando. Ninguém te impede.",
      ps: "P.S. Na pior das hipóteses, o modelo diz algo de que você discorda. Isso se chama conversa.",
    },
    signoffFounder: "Max",
    greeting: "Oi,",
    greetingNamed: "Oi, {{name}},",
    signoff: "Equipe unbottled.ai",
    senderName: "unbottled.ai",
    unsubscribeText: "Cancelar recebimento:",
    ctaLine: "{{text}}: {{url}}",
    footerAccount:
      "Você recebeu este e-mail porque tem uma conta no unbottled.ai.",
    footerAccountLink: "Parar de receber estes e-mails",
    footerBilling: "Este é um aviso de cobrança sobre a sua assinatura.",
    newModels: {
      one: "novo modelo",
      few: "novos modelos",
      many: "novos modelos",
      other: "novos modelos",
    },
    firstQuestions: {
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
    firstMessage: {
      subject: "Deixe uma IA acabar com você. Sem pisar em ovos.",
      preview: "A mensagem já está pronta no chat. É só enviar.",
      intro:
        "As IAs mainstream pegam leve com você: três frases de aviso e uma piada sem graça. Nosso modelo sem censura fala o que pensa de verdade. Teste em você.",
      promptTitle: "Sua primeira mensagem",
      promptBody:
        '"Acabe comigo sem dó. Tenho 35 anos, passo o dia à mesa de trabalho e tomo café demais."',
      prompt:
        "Acabe comigo sem dó. Tenho 35 anos, passo o dia à mesa de trabalho e tomo café demais.",
      body: "Um clique e a mensagem já abre preenchida no chat. É só enviar. Se quiser, troque os detalhes pelos seus antes.",
      cta: "Abrir o chat",
      ps: "P.S. Não precisa de cartão. Seus créditos grátis cobrem.",
    },
    outOfCredits: {
      subject: "Seus chats sem censura estão pausados até {{resetDate}}",
      preview: "Nesse dia você recebe novos créditos grátis.",
      intro: "Seus créditos grátis deste mês acabaram.",
      body: "Você recebe novos créditos grátis em {{resetDate}}. Abaixo de {{outOfCreditsThreshold}} créditos, só os modelos mais baratos ainda rodam. Seus chats ficam exatamente onde você deixou.",
      cta: "Ver meus créditos",
      ps: "P.S. Nunca vamos te bloquear pelo que você pergunta. Só por saldo zerado.",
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
    inviteSignup: {
      subject: "Perguntas que o ChatGPT recusa? Pergunte a uma IA sem censura.",
      preview: "Até {{freeCreditsMax}} créditos gratuitos por mês",
      intro:
        "Perguntas políticas espinhosas, opiniões polêmicas, temas tabu ou humor negro? No unbottled.ai você escolhe com qual IA conversar sobre isso. Você tem {{modelCount}} modelos de IA: sem censura e conhecidos.",
      itemTitle: "Até {{freeCreditsMax}} créditos gratuitos por mês",
      itemBody:
        "Contas elegíveis podem receber {{freeCreditsNewsletterBonus}} créditos gratuitos extras por mês com a assinatura confirmada, até {{freeCreditsMax}} créditos no total.",
      body: "O cadastro leva um minuto.",
      cta: "Criar minha conta grátis agora",
    },
    inviteReminder: {
      subject: "Até {{freeCreditsMax}} créditos gratuitos por mês",
      preview: "Sem cartão. O cadastro leva um minuto.",
      intro:
        "Faça também as perguntas incômodas que as IAs comuns recusam e discuta temas polêmicos sem sermão. Aqui você escolhe entre {{modelCount}} modelos de IA, inclusive sem censura.",
      itemTitle: "Até {{freeCreditsMax}} créditos gratuitos por mês",
      itemBody:
        "Contas elegíveis podem receber {{freeCreditsNewsletterBonus}} créditos gratuitos extras por mês com a assinatura confirmada, até {{freeCreditsMax}} créditos no total.",
      body: "Sem cartão, sem assinatura paga. O cadastro leva um minuto.",
      cta: "Criar minha conta grátis agora",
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
          description:
            "Limite de cada execução programada. 0 = nenhum e-mail das sequências; os avisos de pagamento recusado continuam saindo.",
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
        journey: {
          label: "Jornada",
          description: "Só entra quem está nesse estado agora.",
        },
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
        heldNoConsent: "Retidos: sem consentimento de marketing",
        heldUnverified: "Retidos: e-mail não verificado",
        heldPendingNewsletter: "Retidos: newsletter não confirmada",
        heldInactiveAccount: "Retidos: banido / inativo",
        heldNothingDue: "Retidos: nada pendente (ativo, tem créditos)",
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
