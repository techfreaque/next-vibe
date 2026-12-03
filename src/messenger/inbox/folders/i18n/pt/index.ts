import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  title: "Listar pastas",
  titleShort: "Pastas",
  description: "Liste as pastas disponíveis em uma conta de mensagens",
  tag: "Caixa de entrada",

  container: {
    title: "Pastas",
    description: "Pastas disponíveis na conta selecionada",
  },

  accountId: {
    label: "Conta",
    description: "Conta de mensagens da qual você quer listar as pastas",
    placeholder: "UUID da conta",
  },

  folders: {
    label: "Pastas",
    path: { label: "Caminho" },
    name: { label: "Nome" },
    displayName: { label: "Nome de exibição" },
    specialUseType: { label: "Tipo" },
    messageCount: { label: "Mensagens" },
    unseenCount: { label: "Não lidas" },
  },

  errors: {
    validation: {
      title: "Dados inválidos",
      description: "Confira os dados que você informou",
    },
    unauthorized: {
      title: "Login necessário",
      description: "Entre para continuar",
    },
    server: {
      title: "Erro no servidor",
      description: "Erro interno do servidor",
      detail: "Não foi possível carregar as pastas: {{error}}",
    },
    unknown: {
      title: "Erro desconhecido",
      description: "Ocorreu um erro inesperado",
    },
    forbidden: { title: "Acesso negado", description: "Acesso negado" },
    network: { title: "Erro de rede", description: "Erro de rede" },
    notFound: {
      title: "Conta não encontrada",
      description: "Conta de mensagens não encontrada",
    },
    conflict: {
      title: "Conflito",
      description: "A solicitação entra em conflito com os dados existentes",
    },
    unsavedChanges: {
      title: "Alterações não salvas",
      description: "Você tem alterações não salvas",
    },
  },

  success: {
    title: "Pastas carregadas",
    description: "A lista de pastas está disponível",
  },
};
