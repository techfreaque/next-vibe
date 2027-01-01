import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tags: {
    publicCap: "public-cap",
    admin: "admin",
  },
  get: {
    perDayUnit: "créditos/dia",
    lead: "Visitante",
    ip: "Endereço IP",
    globalCap: "Limite diário atingido",
    leadCap: "Limite por visitante atingido",
    ipCap: "Limite por IP atingido",
    singleRequest: "Solicitação cara demais",
    taper: "Redução: modelo mais leve sugerido",
    highDemandCap: "Limite por alta demanda (antigo)",
    tierLimit: "Limite diário do nível atingido",
    slotFull: "Faixa horária cheia",
    stagePrompt: "Faixa movimentada: avisos ligados",
    stageLimited: "Faixa movimentada: limites diários ligados",
    stageSlotFull: "Faixa esgotada",
    slotStepFull: "Etapa da hora esgotada",
    slotReopenWait: "Aguarda seu minuto de reabertura",
    newcomersFirst: "Espera atrás dos novatos",
    planRoom: "Dia abaixo do plano: quem volta espera",
    planNewHour: "Novatos: décimo desta hora esgotado",
    planEvening: "Guardado para a noite",
    newPeopleHour: "Novatos, últimos 60 minutos: no máximo um décimo do dia",
    planHint: "Quem volta pode usar agora {{percent}}% do limite diário",
    newcomerOnly: "Reservado para novatos",
    failClosed: "Bloqueado, falha na checagem do limite",
    poolReserved: "Créditos reservados",
    threshold50: "50% do limite usado (antigo)",
    threshold80: "80% do limite usado",
    threshold100: "Limite totalmente usado",
    other: "Outro",
    changeCap: "Alterar limite",
    limits: "Limites",
    capHint: "Compartilhado por todos os visitantes sem plano pago",
    usedOfCap: "{{used}} de {{cap}} usados",
    exceededHint:
      "Visitantes gratuitos ficam bloqueados até o reinício diário.",
    resetAt: "Último reinício {{time}}",
    title: "Limite do plano gratuito",
    titleShort: "Limite gratuito",
    description:
      "Veja o gasto e o limite diário global de créditos gratuitos de hoje",
    container: {
      title: "Limite diário gratuito",
      description:
        "Limite diário global de gastos para usuários sem plano pago",
    },
    spendToday: {
      content: "Gasto hoje",
    },
    capAmount: {
      content: "Limite diário",
    },
    allFreeUse: {
      content: "Todos os créditos grátis de hoje, com compradores",
    },
    freeUseSplit: "Pessoas sem plano {{people}}, compradores {{buyers}}",
    poolReduced:
      "Os compradores usaram tanto que os outros têm hoje {{pool}} em vez de {{cap}}",
    remainingToday: {
      content: "Restante hoje",
    },
    percentUsed: {
      content: "Usado",
    },
    lastResetAt: {
      content: "Último reinício",
    },
    capExceeded: {
      content: "Limite excedido",
    },
    perLeadCap: { content: "Por visitante" },
    perIpCap: { content: "Por endereço IP" },
    stage: { content: "Etapa desta hora" },
    slotHourUtc: { content: "Hora da faixa (UTC)" },
    slotBudget: { content: "Orçamento por hora" },
    slotCarryOver: { content: "Saldo acumulado" },
    slotAvailable: { content: "Disponível nesta hora" },
    slotSpend: { content: "Gasto nesta hora" },
    slotPressurePercent: { content: "Pressão na faixa" },
    nextSlotAt: { content: "Próxima faixa" },
    slotReleased: { content: "Liberado até agora" },
    slotReleaseStep: { content: "Etapa de liberação" },
    nextReleaseAt: { content: "Próxima etapa" },
    stageSwitchedAt: { content: "Etapa desde" },
    stageThresholds: { content: "Limiares das etapas" },
    tierDailyLimits: { content: "Limites diários por nível" },
    funnel: { content: "Conversão por etapa" },
    stages: {
      normal: "Normal",
      prompt: "Movimentado: avisos",
      limited: "Movimentado: limites diários",
      slotFull: "Faixa cheia",
      exhausted: "Dia esgotado",
    },
    slotTitle: "Faixa das {{from}} às {{to}}",
    slotUsed: "{{spend}} de {{available}} ({{percent}}%)",
    slotSplit: "Orçamento {{budget}} + acumulado {{carry}}",
    slotRelease:
      "Etapa {{step}} de {{steps}}: {{released}} liberados, próxima às {{time}}",
    stageHint:
      "Avisos em {{prompt}}%, limites diários em {{limited}}%, pausa em {{full}}%",
    phaseSwitchedAt: "Etapa desde {{time}}",
    tierLimitsHint:
      "Limites diários no horário de pico: visitante {{guest}}, conta {{account}}, newsletter {{newsletter}}",
    newcomersFirstHint:
      "Novatos primeiro de {{from}} a {{until}}: com a hora cheia, espera quem já usou {{credits}} créditos ou mais hoje",
    funnelCols: {
      stage: "Etapa",
      visitors: "Visitantes",
      clicked: "Cliques",
      dismissed: "Fechados",
      notify: "Pedidos de e-mail (enviados)",
      signups: "Cadastros",
      newsletter: "Newsletter",
      checkouts: "Checkouts",
    },
    funnelHint:
      "Visitantes que viram um aviso ou card nessa etapa. A conversão conta quando o passo veio depois do primeiro aviso.",
    topSpenders: { content: "Maiores gastos gratuitos de hoje" },
    recentEvents: { content: "Eventos recentes do limite" },
    noData: "Nada ainda hoje.",
    success: {
      title: "Status do limite carregado",
      description: "Status do limite público gratuito obtido com sucesso",
    },
    errors: {
      validation: {
        title: "Verifique o formulário",
        description: "Parâmetros de solicitação inválidos",
      },
      network: {
        title: "Erro de rede",
        description: "Falha na conexão de rede",
      },
      unauthorized: {
        title: "Não autorizado",
        description: "Autenticação necessária",
      },
      forbidden: {
        title: "Acesso negado",
        description: "Acesso de administrador necessário",
      },
      notFound: {
        title: "Não encontrado",
        description: "Configuração de limite não encontrada",
      },
      server: {
        title: "Erro no servidor",
        description: "Falha ao obter o status do limite",
      },
      unknown: {
        title: "Erro desconhecido",
        description: "Ocorreu um erro inesperado",
      },
      unsavedChanges: {
        title: "Alterações não salvas",
        description: "Você tem alterações não salvas",
      },
      conflict: {
        title: "Conflito",
        description: "Ocorreu um conflito de recursos",
      },
    },
  },
  settings: {
    rule: "Quem é atendido",
    ruleHint:
      "Novatos primeiro: uma primeira resposta enquanto o dia tiver créditos, os demais conforme o que sobra. Por hora: as regras até janeiro de 2027.",
    rules: {
      plan: "Novatos primeiro",
      hours: "Por hora (regras antigas)",
    },
    visitorLimits: "Limites por visitante e IP",
    pacing: "Distribuição do orçamento",
    alerts: "Alertas por e-mail",
    hourlyWeights: "Pesos por hora (UTC)",
    promptPercent: "Mostrar avisos ao atingir (%)",
    limitedPercent: "Aplicar limites por nível ao atingir (%)",
    slotFullPercent: "Pausar o uso grátis ao atingir (%)",
    guestDailyLimit: "Visitante (créditos/dia)",
    accountDailyLimit: "Conta (créditos/dia)",
    newsletterDailyLimit: "Newsletter (créditos/dia)",
    exhaustedPercent: "Cota esgotada quando resta (%)",
    taperStartPercent: "Reduzir ao atingir o gasto diário (%)",
    taperRequestPercent: "Por solicitação durante a redução (% do saldo)",
    taperMinCredits: "Teto mínimo por solicitação (créditos)",
    newcomersFirst: "Novatos primeiro",
    newcomersFirstNote:
      "Com a hora cheia, espera quem já usou hoje esta quantidade de créditos grátis. Compradores nunca esperam. Deixe as duas datas vazias para desativar.",
    newcomersFirstFrom: "Início",
    newcomersFirstUntil: "Fim",
    newcomersFirstCredits: "Novato abaixo de (créditos hoje)",
    newcomersFirstError: "Informe um início e um fim depois do início.",
    hourlyAlertEnabled: "Enviar e-mail ao esgotar o orçamento da hora",
    hourlyDigestHours: "Horas entre resumos",
    pool: "Cota compartilhada e redução",
    weightsHint:
      "Os pesos são ajustados para 100%. Cada hora mostra a parcela efetiva e os créditos antes da soma de sobras.",
    weightsError: "Pelo menos um peso deve ser maior que zero.",
    weightRange: "Insira 24 pesos de 0 a 100.",
    stageError:
      "O limiar dos avisos deve ser menor que o dos limites, que deve ser igual ou menor que o de pausa.",
    hourPreview: "{{percent}}% · {{credits}} créditos",
    reset: "Restaurar padrões",
    resetHint: "Salve para aplicar os valores padrão.",
    saved: "Configurações do plano grátis salvas",
  },
  post: {
    perDayUnit: "créditos por dia",
    back: "Voltar",
    decrease: "Diminuir em 100",
    increase: "Aumentar em 100",
    title: "Atualizar limite gratuito",
    titleShort: "Atualizar limite",
    description:
      "Atualize o limite diário global de gastos de créditos para usuários sem plano pago",
    capAmount: {
      label: "Limite diário (créditos)",
      description:
        "Máximo de créditos que usuários sem plano pago podem gastar juntos por dia",
      placeholder: "ex.: 500",
    },
    perLeadCap: {
      label: "Por visitante por dia (créditos)",
      description:
        "Máximo de créditos gratuitos que um visitante/lead pode gastar por dia",
      placeholder: "ex.: 20",
    },
    perIpCap: {
      label: "Por endereço IP por dia (créditos)",
      description: "Máximo de créditos gratuitos que um IP pode gastar por dia",
      placeholder: "ex.: 40",
    },
    message: {
      content: "Resultado",
    },
    success: {
      title: "Limite atualizado",
      description: "Limite diário atualizado com sucesso",
    },
    errors: {
      validation: {
        title: "Verifique o formulário",
        description:
          "Defina cada limite acima de 0 e abaixo de 10 bilhões de créditos.",
      },
      network: {
        title: "Erro de rede",
        description: "Falha na conexão de rede",
      },
      unauthorized: {
        title: "Não autorizado",
        description: "Autenticação necessária",
      },
      forbidden: {
        title: "Acesso negado",
        description: "Acesso de administrador necessário",
      },
      notFound: {
        title: "Não encontrado",
        description: "Configuração de limite não encontrada",
      },
      server: {
        title: "Erro no servidor",
        description: "Falha ao atualizar o limite",
      },
      unknown: {
        title: "Erro desconhecido",
        description: "Ocorreu um erro inesperado",
      },
      unsavedChanges: {
        title: "Alterações não salvas",
        description: "Você tem alterações não salvas",
      },
      conflict: {
        title: "Conflito",
        description: "Ocorreu um conflito de recursos",
      },
    },
  },
  repository: {
    capAmountOverflow:
      "Um dos limites é alto demais para salvar. Digite um valor menor.",
    capUpdated: "Limite diário definido para {{capAmount}} créditos",
    heldByRunningReply:
      "Solicitações em andamento ainda reservam seus créditos. Espere que terminem e envie novamente.",
    capUnavailable:
      "Os créditos gratuitos estão temporariamente indisponíveis. Tente mais tarde.",
    getCapFailed: "Falha ao carregar a configuração do limite gratuito",
    updateCapFailed: "Falha ao atualizar o limite gratuito",
    incrementFailed: "Falha ao registrar o gasto do plano gratuito",
  },
};
