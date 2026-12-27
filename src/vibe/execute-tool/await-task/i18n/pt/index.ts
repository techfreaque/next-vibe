import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tags: {
    awaitTask: "Aguardar tarefa",
  },
  post: {
    title: "Aguardar tarefa",
    titleShort: "Aguardar tarefa",
    description:
      "Aguarde uma tarefa disparada em segundo plano. Se já terminou, o resultado chega na hora. Caso contrário, o fluxo da IA pausa até a conclusão.",
    fields: {
      taskId: {
        label: "ID da tarefa",
        description:
          "ID da tarefa retornado por execute-tool (modo detach ou wakeUp).",
      },
      status: {
        title: "Status",
        description: "Status atual da tarefa.",
      },
      result: {
        title: "Resultado",
        description: "Saída da ferramenta, disponível quando a tarefa termina.",
      },
      waiting: {
        title: "Em espera",
        description:
          "Verdadeiro quando o fluxo está pausado à espera da tarefa.",
      },
      originalToolName: {
        title: "Ferramenta",
        description: "Ferramenta acionada.",
      },
      originalArgs: {
        title: "Argumentos",
        description: "Argumentos de entrada da ferramenta acionada.",
      },
    },
    dynamicTitle: "Aguardar {{toolName}}",
    widget: {
      noToolName: "Nome da ferramenta indisponível.",
      resolving: "Identificando ferramenta…",
      unknownTool: "Ferramenta desconhecida ({{toolName}})",
    },
    status: {
      waiting: "Aguardando",
      complete: "Concluída",
    },
    errors: {
      validation: {
        title: "Erro de validação",
        description: "taskId inválido",
      },
      unauthorized: {
        title: "Não autorizado",
        description: "É preciso entrar na conta",
      },
      internal: {
        title: "Erro interno",
        description: "Não foi possível registrar a espera pela tarefa",
      },
      ownRun: {
        title:
          "Esta tarefa é a execução em que você está trabalhando. Ela termina quando você dá a resposta final, então não há o que esperar. Conclua o trabalho e responda.",
      },
      notOwner: {
        title:
          "Esta tarefa pertence a outro usuário ou execução. Você só pode aguardar suas próprias tarefas.",
      },
      forbidden: {
        title: "Acesso negado",
        description: "Você não tem permissão para aguardar esta tarefa",
      },
      notFound: {
        title: "Não encontrado",
        description: "Tarefa não encontrada",
      },
      network: {
        title: "Erro de rede",
        description: "Ocorreu um erro de rede",
      },
      unknown: {
        title: "Erro desconhecido",
        description: "Ocorreu um erro desconhecido",
      },
      unsaved: {
        title: "Alterações não salvas",
        description: "Há alterações que ainda não foram salvas",
      },
      conflict: {
        title: "Conflito",
        description: "Conflito no status da tarefa",
      },
    },
    success: {
      title: "Pronto",
      description: "Tarefa concluída",
    },
  },
};
