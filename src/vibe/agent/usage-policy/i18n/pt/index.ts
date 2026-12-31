import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  category: "Agente",
  tags: {
    policy: "Política de uso",
  },
  sources: {
    "claude-code": "Claude Code",
    codex: "Codex",
    "antigravity-google": "Antigravity (Google)",
    "antigravity-claude": "Antigravity (Claude)",
  },
  overrideModes: {
    "free-today": "Livre hoje (até meia-noite)",
    "burn-until-reset": "Usar até a redefinição",
    pause: "Pausar fonte",
    clear: "Limpar substituição",
    none: "Nenhuma",
  },
  reasons: {
    eligible: "Elegível",
    paused: "Pausado",
    unknown: "Cota desconhecida",
    exhausted: "Esgotado",
    reserve: "Reserva do proprietário",
    pace: "Acima do ritmo",
    source_weekly_budget: "Orçamento semanal da fonte atingido",
    source_run_budget: "Limite por execução excedido",
    grant_required: "Permissão de usuário necessária",
    grant_denied: "Permissão de usuário desativada",
    grant_weekly_budget: "Orçamento semanal do usuário atingido",
    raw_host_tools_forbidden: "Ferramentas do host exigem o proprietário",
  },
  windows: {
    weekly: "Semanal",
    fiveHour: "Cinco horas",
  },
  settings: {
    get: {
      title: "Regras para suas assinaturas",
      titleShort: "Regras de assinatura",
      description:
        "Com que rapidez as execuções automáticas podem gastar suas assinaturas Claude, Codex e Antigravity, quanto fica para você e quem mais pode usá-las.",
      success: {
        title: "Políticas carregadas",
        description: "Políticas de ritmo e permissões de usuário carregadas.",
      },
      fields: {
        refresh: {
          label: "Atualizar cotas dos provedores",
          description:
            "Solicitar leituras recentes do Codex e Antigravity antes de avaliar o ritmo.",
        },
        policies: { label: "Políticas de fontes" },
        grants: { label: "Permissões de usuário" },
        recommend: { label: "Fonte autônoma recomendada" },
        recommendOwnerInteractive: {
          label: "Quem mais pode usá-las",
        },
        evaluatedAt: { label: "Avaliado em" },
      },
      widget: {
        back: "Voltar",
        refreshButton: "Atualizar",
        editPolicy: "Mudar regra",
        setOverride: "Abrir uma exceção",
        manageGrants: "Pessoas",
        configuredSources: "Fontes configuradas",
        activeOverrides: "Exceções agora",
        grantedUsers: "Outras pessoas",
        recommendedLabel: "As execuções automáticas usam agora",
        ownerRecommendedLabel: "Melhor para você agora",
        unavailable: "Indisponível",
        usedTargetSummary: "{{used}}% usado, {{target}}% previsto até agora",
        usedNoTargetSummary: "{{used}}% usado",
        ceilingSummary: "Teto autônomo {{ceiling}}%",
        reserveValue: "{{percent}}%",
        resetDayReserveValue: "{{percent}}% no último dia",
        burnHoursValue: "Sem freio nas últimas {{hours}} horas",
        overrideActive: "{{mode}} até {{expiresAt}}",
        overrideNone: "Nenhuma",
        budgetsSummary: "Semanal {{weekly}} · Por execução {{perRun}}",
        noLimit: "Sem limite",
        hostToolsNotice:
          "Essas pessoas podem usar os modelos. O servidor e seus arquivos continuam fechados para elas.",
        emptyGrants: "Mais ninguém ainda",
        grantAllowed: "Permitido",
        grantDenied: "Negado",
        grantBudget: "Limite semanal de valor: {{budget}}",
        noGrantsYet:
          "Só você usa suas assinaturas até adicionar alguém em “Pessoas”.",
        pausedLabel: "Pausado",
        enabledLabel: "Distribuído na semana",
        disabledLabel: "Não distribuído",
        timezoneLabel: "Fuso horário",
        resetsAtLabel: "Redefine em",
        statusLabel: "Status",
        reserveLabel: "Fica para você",
        overrideLabel: "Exceção agora",
        budgetsLabel: "Limites de gasto",
      },
    },
    put: {
      title: "Mudar a regra de uma assinatura",
      titleShort: "Mudar regra",
      description:
        "Configure ritmo, reserva do proprietário, reserva do dia de redefinição, horas finais, fuso horário e orçamentos em USD.",
      success: {
        title: "Política salva",
        description: "Política de ritmo e orçamento atualizada.",
      },
      submit: "Salvar regra",
      fields: {
        source: {
          label: "Assinatura",
          description:
            "Identificador da fonte (ex.: claude-code, codex, antigravity-google, antigravity-claude).",
        },
        enabled: {
          label: "Distribuir na semana",
          description:
            "Distribuir o uso autônomo uniformemente nas janelas semanal e de cinco horas. Quando desativado, a reserva do proprietário também não é mantida.",
        },
        reservePercent: {
          label: "Fica para você (%)",
          description:
            "Percentual reservado para solicitações interativas diretas do proprietário (0-100).",
        },
        resetDayReservePercent: {
          label: "Fica para você no último dia (%)",
          description:
            "Reserva reduzida opcional após a meia-noite local no dia da redefinição semanal.",
        },
        burnHours: {
          label: "Horas sem freio no fim",
          description:
            "Horas antes da redefinição semanal em que o ritmo linear é liberado até a reserva (0-168).",
        },
        timezone: {
          label: "Fuso horário do proprietário",
          description:
            "Fuso horário IANA usado para expiração à meia-noite local e dia de redefinição (ex.: Europe/Vienna).",
        },
        maxValuePerRunUsd: {
          label: "Valor máximo por execução (USD)",
          description:
            "Limite opcional em dólares para o valor de cada execução pelo preço de tabela.",
        },
        weeklyBudgetUsd: {
          label: "Orçamento semanal (USD)",
          description: "Orçamento semanal opcional em USD para esta fonte.",
        },
      },
    },
  },
  override: {
    post: {
      title: "Definir substituição de fonte",
      titleShort: "Substituição",
      description:
        "Substituir temporariamente o ritmo com free-today, burn-until-reset, pause ou limpar a substituição ativa.",
      success: {
        title: "Substituição atualizada",
        description: "Substituição de ritmo da fonte atualizada.",
      },
      submit: "Aplicar substituição",
      cleared: "Substituição removida para {{source}}.",
      applied: "Substituição {{mode}} ativa para {{source}} até {{expiresAt}}.",
      fields: {
        source: {
          label: "Fonte",
          description: "Fonte para aplicar ou remover a substituição.",
        },
        mode: {
          label: "Modo de substituição",
          description:
            "free-today expira à meia-noite local ou na redefinição; burn-until-reset expira na redefinição semanal; pause bloqueia tudo; clear limpa.",
        },
        override: { label: "Substituição ativa" },
        timezone: { label: "Fuso horário" },
      },
      errors: {
        burnRequiresReset:
          "Não é possível definir burn-until-reset para {{source}}: nenhum horário futuro de redefinição semanal disponível. Atualize o uso primeiro.",
      },
    },
  },
  grants: {
    get: {
      title: "Permissões de fontes por usuário",
      titleShort: "Permissões",
      description:
        "Listar permissões de acesso a fontes por usuário e orçamentos semanais opcionais.",
      success: {
        title: "Permissões carregadas",
        description: "Permissões de fontes por usuário carregadas.",
      },
      fields: {
        userId: {
          label: "ID do usuário",
          description: "Filtro opcional de UUID de usuário.",
        },
        source: {
          label: "Fonte",
          description: "Filtro opcional de fonte.",
        },
        grants: { label: "Permissões" },
      },
      widget: {
        back: "Voltar",
        addGrant: "Definir permissão",
        revoke: "Revogar",
        empty: "Nenhuma permissão correspondente encontrada.",
        hostToolsNotice:
          "As permissões concedem apenas acesso a modelos; ferramentas do host e opções de repositório permanecem exclusivas do proprietário.",
      },
    },
    put: {
      title: "Definir permissão de usuário",
      titleShort: "Definir permissão",
      description:
        "Permitir ou negar o acesso de um usuário a uma fonte com orçamento semanal opcional em USD. Nunca desbloqueia ferramentas do host.",
      success: {
        title: "Permissão salva",
        description: "Permissão de usuário salva.",
      },
      submit: "Salvar permissão",
      fields: {
        userId: {
          label: "ID do usuário",
          description: "UUID do usuário local.",
        },
        source: {
          label: "Fonte",
          description: "Identificador da fonte (ex.: claude-code ou codex).",
        },
        allowed: {
          label: "Permitido",
          description: "Permitir ou negar explicitamente o acesso à fonte.",
        },
        weeklyValueBudgetUsd: {
          label: "Orçamento semanal de valor (USD)",
          description:
            "Orçamento semanal opcional em USD para este usuário nesta fonte.",
        },
      },
      errors: {
        userNotFound: "Usuário {{userId}} não encontrado.",
      },
    },
    delete: {
      title: "Excluir permissão de usuário",
      titleShort: "Excluir permissão",
      description: "Remover uma permissão de fonte do usuário.",
      success: {
        title: "Permissão excluída",
        description: "Permissão de usuário removida.",
      },
      submit: "Excluir permissão",
      fields: {
        userId: {
          label: "ID do usuário",
          description: "UUID do usuário.",
        },
        source: {
          label: "Fonte",
          description: "Identificador da fonte.",
        },
        deleted: { label: "Excluído" },
      },
    },
  },
  errors: {
    unknownSource:
      "Fonte desconhecida '{{source}}'. Fontes válidas: {{validSources}}.",
    policyUnavailable:
      "Não foi possível consultar as regras desta fonte. Tente de novo quando elas estiverem disponíveis.",
    validation: {
      title: "Erro de validação",
      description:
        "Verifique a fonte, valores de ritmo, fuso horário ou dados da permissão.",
    },
    unauthorized: {
      title: "Não autorizado",
      description:
        "Faça login como proprietário da instância para gerenciar políticas.",
    },
    forbidden: {
      title: "Proibido",
      description:
        "Apenas proprietários podem visualizar ou editar políticas de uso.",
    },
    notFound: {
      title: "Não encontrado",
      description: "Usuário ou registro de política não encontrado.",
    },
    internal: {
      title: "Erro de política",
      description: "Não foi possível ler ou salvar a política de uso.",
    },
    network: {
      title: "Erro de rede",
      description: "Não foi possível alcançar o servidor.",
    },
    unknown: {
      title: "Erro desconhecido",
      description: "Ocorreu um erro inesperado.",
    },
    unsaved: {
      title: "Alterações não salvas",
      description: "Conflito de alterações não salvas detectado.",
    },
    conflict: {
      title: "Conflito",
      description: "Ocorreu uma atualização conflitante.",
    },
    admission: {
      paused:
        "{{model}} ({{source}}) está pausado por substituição até {{overrideExpiry}}. {{details}}",
      exhausted:
        "A cota {{window}} de {{model}} ({{source}}) está esgotada ({{used}}% usado, redefine {{resetsAt}}). {{details}}",
      reserve:
        "A cota {{window}} de {{model}} ({{source}}) atingiu a reserva do proprietário ({{used}}% usado, {{reserve}}% reserva, meta {{target}}, redefine {{resetsAt}}). Solicitações interativas diretas do proprietário ainda podem usar a reserva. {{details}}",
      pace: "A cota {{window}} de {{model}} ({{source}}) está acima do ritmo ({{used}}% usado vs {{target}}, {{reserve}}% reserva, redefine {{resetsAt}}). As execuções autônomas poderão recomeçar a partir de {{resumesAt}}. {{details}}",
      sourceWeeklyBudget:
        "{{model}} ({{source}}) atingiu seu orçamento semanal ({{usedUsd}} / {{budgetUsd}}). {{details}}",
      sourceRunBudget:
        "{{model}} ({{source}}) excede o limite por execução ({{estimatedUsd}} > {{maxUsd}}). {{details}}",
      grantRequired:
        "{{model}} ({{source}}) requer uma permissão explícita do proprietário para sua conta.",
      grantDenied:
        "O acesso da sua conta a {{model}} ({{source}}) está desativado pela política do proprietário.",
      grantWeeklyBudget:
        "Seu orçamento semanal de valor para {{model}} ({{source}}) foi atingido ({{usedUsd}} / {{budgetUsd}}).",
      rawHostToolsForbidden:
        "{{model}} ({{source}}) não pode desbloquear ferramentas do host para contas que não são do proprietário.",
      overrideDetail: "Substituição ativa: {{mode}} até {{expiresAt}}.",
      noOverrideDetail: "Substituição ativa: nenhuma.",
      unavailable: "indisponível",
    },
    noEligibleRoute: {
      header:
        "Nenhuma assinatura nativa instalada é elegível agora: {{summary}}",
      notInstalled: "{{source}}: CLI não instalada",
      candidateDetail:
        "{{source}}: {{reason}} (usado {{used}}, meta {{target}}, reserva {{reserve}}%, substituição {{override}})",
    },
  },
};
