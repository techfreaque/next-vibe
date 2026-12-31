import { translations as analyticsTranslations } from "next-vibe/unified-ui/analytics/i18n/pt";

import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  ...analyticsTranslations,
  title: "Desempenho das campanhas",
  description:
    "Veja quais e-mails saíram, quais estão parados na fila e o desempenho de cada sequência",
  enums: {
    emailJourneyVariantFilter: {
      all: "Todas",
      uncensoredConvert: "Conversão com IA sem censura",
      sideHustle: "Renda extra",
      quietRecommendation: "Recomendação discreta",
      signupNurture: "Acompanhamento de cadastros",
      retention: "Retenção",
      winback: "Reativação",
      newsletterMay2026: "Newsletter de maio de 2026",
      newsletterNov2026: "Newsletter de novembro de 2026",
    },
    emailJourneyVariant: {
      uncensoredConvert: "Conversão com IA sem censura",
      sideHustle: "Renda extra",
      quietRecommendation: "Recomendação discreta",
      signupNurture: "Acompanhamento de cadastros",
      retention: "Retenção",
      winback: "Reativação",
      newsletterMay2026: "Newsletter de maio de 2026",
      newsletterNov2026: "Newsletter de novembro de 2026",
    },
    emailCampaignStageFilter: {
      all: "Todas",
    },
    emailCampaignStage: {
      notStarted: "Não iniciada",
      initial: "Primeiro contato",
      followup1: "1º lembrete",
      followup2: "2º lembrete",
      followup3: "3º lembrete",
      nurture: "Acompanhamento",
      reactivation: "Reativação",
    },
  },
  get: {
    title: "Desempenho das campanhas",
    titleShort: "Campanhas",
    description:
      "Acompanhe o envio automático, a fila e o desempenho ao longo do tempo. Veja envios, aberturas, cliques, descadastros, devoluções e falhas por variante de sequência, etapa e localidade. Cada número abre a lista de leads correspondente.",
    fields: {
      journeyVariant: {
        label: "Variante da sequência",
        description: "Apenas esta sequência de e-mails",
        placeholder: "Qualquer sequência",
      },
      stage: {
        label: "Etapa",
        description: "Apenas e-mails desta etapa da campanha",
        placeholder: "Qualquer etapa",
      },
      locale: {
        label: "Localidade",
        description: "Localidade usada no e-mail (de-DE) ou idioma (de)",
        placeholder: "Qualquer localidade",
      },
    },
    response: {
      variantTrend: "Envios por sequência",
      window: "Período",
      engine: "Status do envio automático",
      queue: "Estado da fila",
      kpis: "Indicadores",
      totals: "Totais",
      trend: "Envios, aberturas e cliques",
      problems: "Falhas, devoluções e descadastros",
      funnel: "Funil de e-mails",
      byVariant: "Por variante da sequência",
      byStage: "Por etapa",
      byLocale: "Por localidade",
      topErrors: "Erros de envio mais comuns",
    },
    errors: {
      unauthorized: {
        title: "Acesso não autorizado",
        description: "Entre na sua conta para ver as estatísticas da campanha",
      },
      forbidden: {
        title: "Acesso negado",
        description:
          "Você não tem permissão para ver as estatísticas da campanha",
      },
      server: {
        title: "Erro no servidor",
        description: "Ocorreu um erro ao consultar as estatísticas da campanha",
      },
      unknown: {
        title: "Erro desconhecido",
        description: "Ocorreu um erro desconhecido",
      },
      validation: {
        title: "Erro de validação",
        description: "Parâmetros de entrada inválidos",
      },
    },
    success: {
      title: "Estatísticas carregadas",
      description: "As estatísticas da campanha foram carregadas",
    },
  },
  widget: {
    noSends: "Nenhum e-mail foi enviado neste período.",
    bounceProcessingOff:
      "O total de devoluções pode estar abaixo do real. O processamento de devoluções está desativado.",
    groups: {
      now: "Agora",
      period: "No período selecionado",
    },
    stuck: "Sem envios no período",
    title: "Desempenho das campanhas",
    loading: "Carregando dados da campanha...",
    filters: "Filtros",
    openQueue: "Abrir fila",
    empty: "Nenhum envio no período.",
    emptySendingOff:
      "Nenhum envio no período. Veja acima por que o envio está desativado.",
    noProblems: "Nenhuma falha, devolução ou descadastro neste período.",
    noErrors: "Nenhum erro de envio neste período.",
    sentNoteOff:
      "Os envios estão zerados porque o envio automático está desativado.",
    errors: {
      duplicate: "Ignorado por destinatário duplicado",
      statusChange: "Ignorado após o status do lead mudar para {{status}}",
    },
    engine: {
      dryRun: "Simulação",
      dryRunNote: "No modo de simulação, nenhum e-mail real sai da fila.",
      delayed: "Envio atrasado",
      delayedNote:
        "Confira se o cron está funcionando e verifique o agendamento dos envios.",
      waiting: "Aguardando a primeira execução",
      waitingNote:
        "O envio automático já tem um agendamento e aguarda a primeira execução.",
      details: "Detalhes da automação",
      missingSummary: "O envio automático está sem agendamento.",
      disabledSummary: "O envio automático está desativado.",
      starterOff:
        "A tarefa campaign-starter também está desativada. Por isso, novos leads não entram nas sequências.",
      otherPath:
        "Esses e-mails saíram por disparo em massa ou por execução manual, fora do envio automático.",
      openDispatcher: "Abrir configurações de envio automático",
      neverSent: "A campanha nunca enviou e-mails.",
      lastSend:
        "Último envio em {{when}}. Enviados nas últimas 24 h: {{count}}.",
      offTitle: "Envio desativado",
      failingTitle: "Falha no envio automático ({{count}} execuções seguidas)",
      onTitle: "Envio ativado",
      missing:
        "A tarefa email-campaigns está sem agendamento no cron. Há {{count}} e-mails com horário vencido na fila. O envio depende do agendamento.",
      disabled:
        "A tarefa email-campaigns está desativada. Há {{count}} e-mails com horário vencido na fila.",
      on: "Última execução em {{last}}. Próxima em {{next}}.",
      noError: "Nenhuma mensagem de erro registrada.",
      openDue: "Mostrar {{count}} leads",
      state: {
        dryRun: "Simulação",
        delayed: "Envio atrasado",
        waiting: "Aguardando a primeira execução",
        missing: "sem agendamento",
        disabled: "desativado",
        failing: "com falha",
        running: "em execução",
      },
    },
    queue: {
      oldestBiggest:
        "{{emails}} leads. Maior fila: {{journey}} ({{count}} e-mails)",
      stuckClaims: "Envios parados",
      stuckClaimsHint: "O envio foi iniciado e ainda está sem confirmação.",
      stuckDaysHint: "Aguardando envio desde {{when}}",
      stuckDays: "Atraso mais antigo (dias)",
      nothingScheduled: "Sem agendamento",
      dueNow: "E-mails com envio pendente",
      oldest: "{{emails}} leads na fila",
      nothingDue: "Fila sem pendências",
      scheduled: "Agendados para depois",
      scheduledHint: "{{count}} nas próximas 24 h. Próximo em {{when}}.",
    },
    kpi: {
      bouncedOff:
        "A tarefa bounce-processor está desativada e o total de devoluções pode estar abaixo do real. {{rate}} dos envios",
      ofSentRate: "{{rate}} dos envios",
      skippedHint: "{{count}} ignorados por duplicidade ou pelo status",
      sent: "Enviados",
      openRate: "Taxa de abertura",
      clickRate: "Taxa de cliques",
      ofSent: "{{count}} dos e-mails enviados",
      unsubscribed: "Descadastros",
      bounced: "Devolvidos",
      failed: "Erros de envio no período",
    },
    series: {
      sent: "Enviados",
      opened: "Abertos",
      clicked: "Com cliques",
      failed: "Erros de envio",
      bounced: "Devolvidos",
      unsubscribed: "Descadastros",
    },
    charts: {
      errorsHint:
        "Apenas falhas de envio. O gráfico exclui {{count}} e-mails ignorados por duplicidade ou pelo status.",
      variantTrendHint:
        "E-mails enviados por intervalo, por variante da sequência",
      variantTrend: "Envios por sequência",
      trend: "Envios, aberturas e cliques",
      trendHint:
        "Veja quantos e-mails saíram em cada dia e quantos receberam aberturas ou cliques depois. Clique em um dia para ver os leads correspondentes.",
      problems: "Problemas",
      problemsHint: "Falhas de envio, devoluções e descadastros por intervalo",
      funnel: "Funil de e-mails",
      funnelHint: "E-mails enviados no período e as ações dos destinatários",
      byVariant: "Por variante da sequência",
      byVariantHint: "Envios no período. Os pendentes ainda estão na fila.",
      byStage: "Por etapa",
      byLocale: "Por localidade",
      errors: "Erros de envio",
    },
    columns: {
      failed: "Erros de envio",
      sent: "Enviados",
      openRate: "Abertura",
      clickRate: "Cliques",
      unsubscribed: "Descad.",
      bounced: "Devolvidos",
      due: "E-mails com envio pendente",
      variant: "Sequência",
      stage: "Etapa",
      locale: "Localidade",
      error: "Erro",
      count: "Quantidade",
    },
    definitions:
      "As taxas de abertura e cliques contam e-mails enviados no período que foram abertos ou clicados a qualquer momento. Envios pendentes são os que já passaram do horário agendado. Só a tarefa email-campaigns pode enviá-los. A localidade vem do e-mail ou, na falta dela, do idioma e do país do lead.",
  },
  figures: {
    signupsJoined: "Cadastros com a newsletter marcada que ficaram inscritos",
    signupsJoinedOf:
      "{{joined}} de {{ticked}} pessoas que marcaram a caixa e confirmaram o endereço",
    latestNewsletter: "Último boletim",
    newsletterIssue: "Edição",
    newsletterDate: "Primeiro envio",
    newsletterDetails: "Ver resultados da edição",
    noNewsletter: "Nenhum boletim foi enviado ainda.",
    title: "E-mails de campanha",
    description:
      "E-mails de campanha enviados, abertos e parados, em comparação com o período anterior.",
    sent: "E-mails de campanha enviados",
    openRate: "E-mails de campanha abertos",
    clickRate: "E-mails de campanha clicados",
    unsubscribed: "Descadastros dos e-mails de campanha",
    bounced: "E-mails de campanha devolvidos",
    failed: "E-mails de campanha com falha",
    due: "E-mails de campanha atrasados",
    overTime: "E-mails de campanha ao longo do tempo",
    byJourney: "E-mails de campanha por jornada",
  },
};
