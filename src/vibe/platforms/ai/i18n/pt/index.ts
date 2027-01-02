import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  executeTool: {
    post: {
      title: "Executar ferramenta",
      titleShort: "Executar ferramenta",
      dynamicTitle: "Executar: {{toolName}}",
      description:
        "Execute qualquer endpoint registrado pelo nome. Passe o nome da ferramenta e seus parâmetros de entrada. A rota de destino valida a própria autenticação; este endpoint atua como despachante universal para MCP, agentes de IA e automações.",
      container: {
        title: "Execução de ferramenta",
        description: "Nome da rota e parâmetros de entrada",
      },
      fields: {
        toolName: {
          label: "Nome da ferramenta",
          description:
            "Nome registrado ou alias da ferramenta a executar (ex.: 'vibe_agent_skills_GET'). Use tool-help para descobrir as ferramentas disponíveis. Nunca o próprio 'execute-tool': indique a ferramenta a que o input pertence.",
          placeholder: "vibe_agent_skills_GET",
        },
        input: {
          label: "Entrada",
          description:
            "Objeto JSON com apenas os argumentos da ferramenta indicada. Use outra chamada para cada ferramenta adicional. Os parâmetros de caminho da URL, como id, são extraídos deste objeto.",
        },
        instanceId: {
          label: "ID da instância",
          description:
            'ID opcional de uma instância remota. Quando definido, cria uma tarefa assíncrona na instância remota em vez de executar localmente. O resultado será {taskId, status:"pending"}.',
        },
        callbackMode: {
          label: "Modo de retorno",
          description:
            '"wait": executa de forma síncrona e retorna o resultado na hora (padrão). "detach": dispara sem esperar e retorna {taskId} imediatamente; use await-task depois se precisar. "wakeUp": dispara sem esperar e injeta o resultado automaticamente na conversa quando terminar; NÃO chame await-task. "endLoop": executa a ferramenta e encerra o seu turno. Você nunca vê o resultado e não pode escrever mais nada depois, então o usuário fica sem resposta sobre ele. Use apenas para uma última chamada depois da resposta completa. Omita callbackMode sempre que o usuário esperar algo do resultado. "approve": exige confirmação do usuário antes de executar.',
        },
      },
      response: {
        result:
          "Os dados retornados pela rota de destino. Em caso de falha, este campo é omitido e a própria resposta vem como erro.",
        resultLabel: "Resultado",
      },
      errors: {
        validation: {
          title: "Erro de validação",
          description: "toolName ou os parâmetros de entrada são inválidos",
        },
        unauthorized: {
          title: "Não autorizado",
          description: "É preciso autenticação para chamar este endpoint",
        },
        forbidden: {
          title: "Acesso negado",
          description: "Acesso negado",
        },
        toolDeniedHere: {
          title:
            "{{toolName}} não está disponível nesta conversa. Chame diretamente as ferramentas da sua lista.",
        },
        toolPrivateChatOnly: {
          title:
            "Qualquer pessoa pode ler este chat, por isso {{toolName}} não é executado aqui. Diga ao usuário em uma frase que isso só funciona em um chat privado.",
        },
        toolNotInSkill: {
          title:
            '{{toolName}} não faz parte das ferramentas da skill {{skill}}, mesmo que já tenha sido usada neste chat. Esta skill pode usar: {{tools}}. Só o usuário pode mudar isso: escolher outra skill, ou editar esta, ligar a ferramenta em "Ferramentas" e tocar em "Salvar e usar". Diga isso a ele em vez de tentar outro caminho.',
        },
        toolNotInSlot: {
          title:
            '{{toolName}} está desligada nas configurações de ferramentas que o usuário salvou para a skill {{skill}} ("Personalizar ferramentas deste slot"). Este chat pode usar: {{tools}}. Só o usuário pode mudar isso: editar a skill salva, ligar a ferramenta em "Ferramentas" e tocar em "Salvar e usar". Diga isso a ele em vez de tentar outro caminho.',
        },
        inputFixedForRun: {
          title:
            "Nesta execução, {{toolName}} está limitado a valores fixos. Chame novamente com: {{values}}.",
        },
        toolNotInRun: {
          title:
            "{{toolName}} não faz parte das ferramentas desta execução. Esta execução pode usar: {{tools}}.",
        },
        guardrailForbiddenTool: {
          title:
            'Bloqueado pela regra de protecao da skill (ferramenta proibida): "{{toolName}}" nao pode ser chamada. Motivo: {{reason}}',
          defaultReason: "Esta ferramenta e proibida na skill ativa.",
        },
        guardrailRequiredOrder: {
          title:
            'Bloqueado pela regra de protecao da skill (ordem obrigatoria): "{{toolName}}" so pode rodar apos "{{requiredTool}}" ter sucesso neste turno. Motivo: {{reason}}',
          defaultReason:
            'Chame "{{requiredTool}}" primeiro neste turno antes de chamar esta ferramenta.',
        },
        guardrailForbiddenArgPattern: {
          title:
            'Bloqueado pela regra de protecao da skill (padrao de argumento proibido): "{{toolName}}" correspondeu ao padrao proibido "{{pattern}}" no campo "{{field}}". Motivo: {{reason}}',
          defaultReason:
            "Os argumentos violam uma regra de padrao proibido da skill ativa.",
        },
        guardrailVerbatimFragment: {
          title:
            'Bloqueado pela regra de protecao da skill (verificacao literal): "{{toolName}}" deve incluir sem alteracoes o trecho protegido "{{label}}". Motivo: {{reason}}',
          defaultReason:
            "Trechos protegidos devem aparecer literalmente sem parafrase.",
        },
        pickedMediaModel: {
          title:
            "{{picked}} é o modelo que o usuário escolheu, e só ele pode trocar. Nada foi executado nem cobrado. Aqui ninguém pode aprovar a troca, então pare e não use outro modelo: diga na resposta o que o {{picked}} não consegue fazer e que o {{requested}} faria isso por cerca de {{credits}} créditos se o usuário o escolher.",
        },
        emptyInput: {
          title:
            '{{error}} Sua chamada não enviou entrada. Coloque os argumentos de {{toolName}} dentro de input: {"toolName": "{{toolName}}", "input": { ... }}.',
        },
        onConnectedInstance: {
          title:
            '{{error}} Sua instância conectada {{instanceId}} tem esta ferramenta. Chame-a lá: {"toolName": "{{instanceId}}__{{toolName}}", "input": { ... }}.',
        },
        notFound: {
          title: "Ferramenta não encontrada",
          description:
            "Nenhuma ferramenta registrada corresponde ao toolName informado",
          // `title` is the definition's declared NOT_FOUND label and renders
          // param-free there, so the tool name gets its own key.
          detail:
            'Ferramenta "{{toolName}}" não encontrada. Não repita esta chamada; consulte as ferramentas disponíveis com tool-help.',
        },
        remoteFailed: {
          title: "Falha na ferramenta remota: {{message}}",
          description: "A instância remota recusou ou falhou na chamada",
          detail: 'Falha na ferramenta remota "{{toolName}}": {{message}}',
        },
        resultChannelLost: {
          detail:
            'Nenhum servidor local em {{hubUrl}} para receber o resultado de "{{toolName}}" de {{instanceId}} ({{detail}}). Inicie primeiro (`vibe dev`, ou `vibe --hermes dev` para o Hermes) e tente novamente.',
        },
        peerOffline: {
          detail:
            'A instância "{{instanceId}}" está offline: não tem nenhuma conexão aberta com este servidor, então "{{toolName}}" não foi enviado. Inicie ou reconecte a instância e tente de novo.',
        },
        peerLost: {
          detail:
            'A instância "{{instanceId}}" ficou offline antes de "{{toolName}}" devolver um resultado, então esse resultado não vai chegar. Inicie ou reconecte a instância e tente de novo.',
        },
        remoteDeadline: {
          detail:
            'A instância "{{instanceId}}" não enviou o resultado de "{{toolName}}" antes do prazo. A chamada foi interrompida: tente de novo ou verifique essa instância.',
        },
        instanceNotConnected: {
          detail:
            'Nenhuma instância conectada "{{instanceId}}". Remova instanceId para executar "{{toolName}}" aqui, ou use o id de uma das suas conexões.',
        },
        remoteToolNotFound: {
          detail:
            'A ferramenta "{{toolName}}" não está disponível na instância "{{instanceId}}". Verifique as ferramentas disponíveis nessa instância com tool-help (instanceId: "{{instanceId}}").',
        },
        server: {
          title: "Erro de execução",
          description: "A rota de destino retornou um erro de servidor",
        },
        network: {
          title: "Erro de rede",
          description: "Erro de rede durante a execução da ferramenta",
        },
        unknown: {
          // `title` is a declared errorTypes label and renders param-free, so
          // the cause lives in `detail` instead.
          title: "Erro desconhecido",
          description: "Ocorreu um erro inesperado durante a execução",
          detail: "Erro desconhecido durante a execução: {{error}}",
        },
      },
      success: {
        title: "Ferramenta executada",
        description: "A ferramenta foi executada com sucesso",
      },
      widget: {
        enterToolName:
          "Digite o nome de uma ferramenta para carregar o formulário.",
        resolving: "Carregando endpoint…",
        unknownTool: "Ferramenta desconhecida: {{toolName}}",
      },
      actions: {
        confirm: "Confirmar",
        cancel: "Cancelar",
      },
    },
  },
  dismissTask: {
    post: {
      title: "Dispensar tarefa",
      titleShort: "Dispensar",
      description:
        "Cancela uma retomada wakeUp pendente. A ferramenta continua rodando em segundo plano, mas a conversa é desbloqueada na hora. O resultado é descartado silenciosamente ao concluir.",
      errors: {
        validation: {
          title: "Erro de validação",
          description: "callId é obrigatório",
        },
        unauthorized: {
          title: "Não autorizado",
          description: "Autenticação obrigatória",
        },
        forbidden: {
          title: "Acesso negado",
          description: "Acesso negado",
        },
        notFound: {
          title: "Não encontrado",
          description: "Nenhuma chamada pendente encontrada para este callId",
        },
        server: {
          title: "Erro no servidor",
          description: "Não foi possível dispensar a chamada pendente",
        },
        network: {
          title: "Erro de rede",
          description: "Erro de rede ao dispensar a tarefa",
        },
        unknown: {
          title: "Erro desconhecido",
          description: "Ocorreu um erro inesperado",
        },
      },
      success: {
        title: "Tarefa dispensada",
        description:
          "Conversa desbloqueada. A ferramenta segue rodando em segundo plano.",
      },
    },
  },
  cancelTool: {
    post: {
      title: "Cancelar chamada de ferramenta",
      titleShort: "Cancelar ferramenta",
      description:
        "Interrompe uma única chamada de ferramenta em andamento pelo callId enquanto ainda está rodando. A chamada para e devolve um erro como resultado; o turno e outras chamadas paralelas continuam rodando.",
      errors: {
        validation: {
          title: "Erro de validação",
          description: "callId é obrigatório",
        },
        unauthorized: {
          title: "Não autorizado",
          description: "Autenticação obrigatória",
        },
        forbidden: { title: "Acesso negado", description: "Acesso negado" },
        notFound: {
          title: "Não encontrado",
          description: "Nenhuma chamada em andamento para este callId",
        },
        server: {
          title: "Erro no servidor",
          description: "Não foi possível cancelar a chamada da ferramenta",
        },
        network: {
          title: "Erro de rede",
          description: "Erro de rede ao cancelar",
        },
        unknown: {
          title: "Erro desconhecido",
          description: "Ocorreu um erro inesperado",
        },
      },
      success: {
        title: "Chamada cancelada",
        description: "A chamada em execução foi interrompida.",
      },
    },
  },
  detachCall: {
    post: {
      title: "Desvincular chamada de ferramenta",
      titleShort: "Desvincular chamada",
      description:
        "Passa uma chamada ainda em execução para modo desvinculado pelo callId: ela segue rodando em segundo plano, o resultado é descartado e o turno é desbloqueado agora. Use resume-when-done se precisar do resultado.",
      errors: {
        validation: {
          title: "Erro de validação",
          description: "callId é obrigatório",
        },
        unauthorized: {
          title: "Não autorizado",
          description: "Autenticação obrigatória",
        },
        notOwner: {
          title:
            "Esta chamada pertence a outro usuário. Você só pode desanexar suas próprias chamadas.",
        },
        forbidden: { title: "Acesso negado", description: "Acesso negado" },
        notFound: {
          title: "Não encontrado",
          description: "Nenhuma chamada em andamento para este callId",
        },
        server: {
          title: "Erro no servidor",
          description: "Não foi possível desvincular a chamada da ferramenta",
        },
        network: {
          title: "Erro de rede",
          description: "Erro de rede ao desvincular",
        },
        unknown: {
          title: "Erro desconhecido",
          description: "Ocorreu um erro inesperado",
        },
      },
      success: {
        title: "Chamada desvinculada",
        description:
          "A chamada continua em segundo plano e seu resultado será descartado.",
      },
    },
  },
  resumeWhenDone: {
    post: {
      title: "Mover chamada para segundo plano",
      titleShort: "Segundo plano",
      description:
        "Deixa uma chamada em execução terminar em segundo plano pelo callId. O turno encerra e a conversa retoma automaticamente com o resultado quando o trabalho concluir.",
      errors: {
        validation: {
          title: "Erro de validação",
          description: "callId é obrigatório",
        },
        unauthorized: {
          title: "Não autorizado",
          description: "Autenticação obrigatória",
        },
        forbidden: { title: "Acesso negado", description: "Acesso negado" },
        notFound: {
          title: "Não encontrado",
          description: "Nenhuma chamada em andamento para este callId",
        },
        server: {
          title: "Erro no servidor",
          description: "Não foi possível mover a chamada para segundo plano",
        },
        network: {
          title: "Erro de rede",
          description: "Erro de rede ao mover para segundo plano",
        },
        unknown: {
          title: "Erro desconhecido",
          description: "Ocorreu um erro inesperado",
        },
      },
      success: {
        title: "Chamada em segundo plano",
        description: "A chamada da ferramenta continua em segundo plano.",
      },
    },
  },
  tools: {
    // Translations moved to system/help/get - see system/help/i18n/en/index.ts
    get: {
      title: "Ajuda de ferramentas: descubra ferramentas disponíveis",
      description:
        "Busque e descubra todas as ferramentas de IA disponíveis para você. Use query para buscar por nome, descrição ou alias. Use category para filtrar por categoria. Retorna nomes, descrições, aliases e metadados.",
      category: "Ferramentas de IA",
      tags: {
        tools: "ferramentas",
      },
    },
  },
  executor: {
    errors: {
      toolNotFound: "Ferramenta não encontrada: {{toolName}}",
      paymentRefusedStop:
        "{{refusal}} Não chame {{toolName}} de novo nesta resposta. Diga ao usuário que são necessários mais créditos e termine a resposta sem a ferramenta.",
      paymentRefusedSkip:
        "Não executado: {{toolName}} já foi recusado por falta de créditos nesta resposta. Diga ao usuário que são necessários mais créditos e termine a resposta sem a ferramenta.",
      parameterValidationFailed: "Falha na validação de parâmetros: {{errors}}",
      executionFailed: "Falha ao executar a ferramenta",
    },
  },
  factory: {
    errors: {
      executionFailed: "Falha ao executar a ferramenta",
    },
    descriptions: {
      noParametersRequired: "Este endpoint não exige parâmetros",
    },
  },
  converter: {
    constants: {
      examplePrefix: "\n\nExemplo: ",
      underscore: "_",
      dollarOne: "$1",
      dollarTwo: "$2",
      space: " ",
      endpointForPrefix: "Endpoint para ",
      hiddenPlaceholder: "[oculto]",
    },
  },
  discovery: {
    constants: {
      underscore: "_",
      dollarOne: "$1",
      dollarTwo: "$2",
    },
  },
  registry: {
    errors: {
      initializationFailed: "Falha ao inicializar o registro de ferramentas",
    },
  },
};
