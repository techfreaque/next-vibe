// oxlint-disable boilerplate/i18n-pattern -- imports model translations shared across scoped files
import { translations as modelTranslations } from "../../../../models/i18n/pt";
import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  widget: {
    selectEndpoint: "Selecionar endpoint...",
    searchEndpoints: "Buscar endpoints...",
    value: "{{value}}",
    selectEndpointHint:
      "Selecione um endpoint para configurar seus parâmetros.",
    resolvingEndpoint: "Localizando endpoint...",
    preCallsDescription:
      "Essas ferramentas rodam antes do prompt. Os resultados entram no contexto.",
    addPreCall: "Adicionar chamada prévia",
    preCalls: "Chamadas prévias",
    instructions: "Instruções",
    instructionsTooltip: "Substitui as instruções do sistema",
    preCallsTooltip: "Chamadas de ferramentas que rodam antes do prompt",
    more: "Mais",
    moreTooltip: "Opções avançadas",
    ownPlan: "Meu plano",
    ownPlanTooltip: "Rodar no seu próprio plano do Claude, ChatGPT ou Gemini",
    emptyState: {
      title: "Escolha uma habilidade ou um favorito",
      description:
        "Use o seletor abaixo para escolher uma habilidade ou carregar um favorito salvo. O modelo é escolhido automaticamente.",
    },
    noResponse: "Sem resposta",
    steps: "Passos: {{steps}}",
    notSaved: "Não salvo: {{path}}. {{reason}}",
    cli: {
      submitting: "…",
      promptPrefix: "› ",
      skillPrefix: "habilidade ",
      promptHint: "Enter: enviar  ·  Esc: sair  ·  Tab: mudar de campo",
      promptPlaceholder: "Digite seu prompt...",
      skillLabel: "habilidade: {{skill}}",
    },
  },
  answered: "Respondido",
  noFinalAnswer: "Sem resposta final",
  stoppedByProvider: "Interrompido pelo fornecedor",
  idle: "Inativo",
  running: "Em execução",
  completed: "Concluído",
  interrupted: "Interrompido",
  failed: "Falhou",
  start: "Iniciado",
  message: "Mensagem",
  tool: "Atividade da ferramenta",
  category: "Agente",
  tags: {
    tasks: "Tarefas",
  },
  agent: {
    name: {
      label: "Nome do agente",
      description:
        "Nome opcional para manter o agente salvo (de 1 a 40 letras, números, hífens ou sublinhados). Use o mesmo nome para retomar a conversa.",
    },
    title: "Título",
    status: "Status",
    cwd: "Diretório de trabalho",
    threadId: "ID da conversa",
    model: "Modelo",
    errors: {
      validation: {
        title: "Erro de validação",
        description: "Confira o nome, a tarefa e as opções.",
      },
      unauthorized: {
        title: "Autenticação necessária",
        description: "Entre para trabalhar com os seus agentes.",
      },
      internal: {
        title: "Falha na execução",
        description: "O agente não iniciou ou parou de forma inesperada.",
      },
      forbidden: {
        title: "Acesso negado",
        description: "Estes agentes são de outra pessoa.",
      },
      notFound: {
        title: "Não encontrado",
        description:
          "Agente, arquivo de instruções ou diretório de trabalho não encontrado.",
      },
      network: {
        title: "Erro de rede",
        description: "O modelo ou o provedor não está acessível agora.",
      },
      unknown: {
        title: "Erro desconhecido",
        description: "Ocorreu um erro inesperado durante a execução.",
      },
      unsaved: {
        title: "Alterações não salvas",
        description: "Há um conflito com alterações ainda não salvas.",
      },
      conflict: {
        title: "Conflito",
        description:
          "O agente ainda está em execução ou não confirmou o último pedido.",
      },
      confined:
        "Esta execução trabalha em {{folder}}. O agente que ela inicia recebe a mesma pasta e o mesmo acesso, ou menos. Indique só caminhos dentro dela, sem sandbox mais amplo nem terminal.",
      busy: "{{name}} ainda está em execução. Escreva com agent-say, pare-o ou use outro nome.",
      missing:
        "Não há nenhum agente chamado {{name}} nesta instância. Um nome só vale na instância que iniciou o agente.",
      missingSimilar:
        "Não há nenhum agente chamado {{name}} nesta instância. Nomes parecidos aqui: {{names}}.",
      outOfPublicReach:
        "{{name}} não é um agente iniciado por este chat. Outras pessoas podem ler as respostas dele, por isso ele só alcança os próprios agentes.",
      outOfReach:
        "{{name}} não é um agente iniciado por esta execução. Uma execução que trabalha em {{folder}} só alcança os seus próprios agentes, e só os que têm a mesma pasta e acesso ou menos.",
      stopPending: "{{name}} ainda não confirmou a parada. Pare-o de novo.",
      message:
        "Escreva uma mensagem ou indique um arquivo, não os dois. Uma mensagem tem no máximo 16.384 caracteres.",
    },
  },
  say: {
    title: "Escrever a um agente em execução",
    titleShort: "Escrever ao agente",
    description:
      "Envie uma mensagem a um dos seus agentes, pelo nome ou pelo ID da conversa. Se ele estiver em execução, lê a mensagem depois da ferramenta que está usando e age na hora. Se não estiver, a mensagem fica salva e ele a lê quando você o iniciar de novo com ai-run.",
    notRunning:
      "{{name}} não está em execução. Sua mensagem está salva no chat dele. Inicie-o com ai-run para que ele leia e responda.",
    success: {
      title: "Mensagem entregue",
      description: "O agente em execução já tem a mensagem.",
    },
    fields: {
      message: {
        label: "Mensagem",
        description: "Instruções para o agente seguir no turno atual.",
      },
      messageFile: {
        label: "Arquivo da mensagem",
        description:
          "Caminho do arquivo com a orientação, relativo ao diretório de trabalho atual.",
      },
      queued: {
        label: "Aguardando o próximo passo ou execução do agente",
      },
      hint: {
        label: "Observação",
      },
      delivered: {
        label: "Entregue",
      },
    },
  },
  stop: {
    title: "Parar um agente",
    titleShort: "Parar agente",
    description:
      "Pare o turno de um agente e todos os comandos que ele está executando. Use o mesmo nome para retomar.",
    success: {
      title: "Agente parado",
      description: "O turno e seus comandos terminaram.",
    },
    fields: {
      interrupted: {
        label: "Parado",
      },
      noInterrupt: {
        label: "Nenhum turno em andamento",
      },
    },
  },
  list: {
    title: "Agentes de IA",
    titleShort: "Agentes de IA",
    description:
      "Liste agentes ativos e salvos. Use --name=<name> --lines=0 para ver apenas a última resposta final, sem a transcrição.",
    success: {
      title: "Agentes listados",
      description: "Agentes em execução e salvos carregados.",
    },
    fields: {
      agents: {
        label: "Agentes",
      },
      noAgents: {
        label: "Ainda não há agentes com nome.",
      },
      lines: {
        label: "Linhas da transcrição",
        description:
          "Informe o nome do agente e defina este campo como 0 para ver apenas a última resposta final, sem a transcrição.",
      },
      tail: {
        label: "Transcrição recente",
      },
      emptyTail: {
        label: "A transcrição está vazia.",
      },
      lastMessage: {
        label: "Última resposta",
      },
      lastError: {
        label: "Último erro",
      },
      startedAt: {
        label: "Iniciado",
      },
      finishedAt: {
        label: "Término",
      },
    },
  },
  follow: {
    title: "Acompanhar agentes",
    description:
      "Receba os eventos dos agentes em linhas JSON na CLI. Use o modo de consulta para recuperar eventos por cursor em qualquer interface.",
    since: "Após o cursor",
    sinceDescription:
      "Use o último cursor recebido para continuar. Use 0 para ler desde o início.",
    before: "Antes do cursor",
    beforeDescription:
      "Lê os eventos anteriores a este cursor. Use “end” para ver os mais recentes.",
    earlierCursor: "Cursor dos eventos anteriores",
    showEarlier: "Mostrar anteriores",
    noEvents: "Ainda não há eventos.",
    poll: "Consultar uma vez",
    pollDescription: "Retorna uma página e o próximo cursor, depois encerra.",
    events: "Eventos",
    cursor: "Cursor",
    nextCursor: "Próximo cursor",
    more: "Há mais eventos",
    at: "Hora",
    type: "Evento",
    text: "Mensagem ou resumo da ferramenta",
    readFailed: "Não foi possível ler os chats dos agentes.",
  },
  models: { names: modelTranslations.names },
};
