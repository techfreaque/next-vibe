import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  widget: {
    title: "Terminais ativos",
    back: "Voltar",
    lastCommand: "Último comando",
    noTerminals: "Nenhum terminal ativo",
    noTerminalsHint:
      "Use Executar comando para iniciar uma sessão de terminal.",
    openExec: "Executar comando",
    terminalCount: "terminais",
    machineLabel: "Máquina",
    cwdLabel: "cwd",
    statusLabel: "Status",
    openedLabel: "Aberto em",
    openTerminal: "Abrir",
    manageConnections: "Conexões",
    activeStatus: "Ativo",
  },
  get: {
    title: "Listar terminais",
    titleShort: "Terminais",
    description:
      "Liste as sessões de terminal ativas e seus diretórios de trabalho atuais.",
    dynamicTitle: "Terminais em {{path}}",
    status: {
      loading: "Carregando…",
      done: "Carregado",
    },
    tags: {
      cortex: "Cortex",
    },
    fields: {
      path: {
        label: "Máquina",
        description:
          "Filtre por uma máquina, como /ssh/local-machine. Deixe em branco para listar todas.",
      },
    },
    response: {
      terminals: {
        terminalId: { content: "ID do terminal" },
        connectionSlug: { content: "Máquina" },
        cwd: { content: "Diretório de trabalho" },
        name: { content: "Nome" },
        openedAt: { content: "Aberto em" },
        lastCommandAt: { content: "Último comando" },
        status: { content: "Status" },
      },
      total: { text: "Total" },
    },
    errors: {
      validation: {
        title: "Dados inválidos",
        description: "Confira o caminho",
      },
      network: {
        title: "Sem conexão",
        description: "Não foi possível acessar o servidor",
      },
      unauthorized: {
        title: "Entre na sua conta",
        description: "Entre na sua conta primeiro",
      },
      forbidden: {
        title: "Acesso negado",
        description: "Ação não permitida",
      },
      notFound: {
        title: "Não encontrado",
        description: "Nenhum terminal encontrado",
      },
      server: { title: "Erro no servidor", description: "Algo deu errado" },
      unknown: { title: "Erro", description: "Algo deu errado" },
      unsavedChanges: {
        title: "Alterações não salvas",
        description: "Salve ou descarte suas alterações primeiro",
      },
      conflict: {
        title: "Conflito",
        description: "Operação em conflito",
      },
    },
    success: {
      title: "Terminais listados",
      description: "Terminais ativos carregados",
    },
  },
};
