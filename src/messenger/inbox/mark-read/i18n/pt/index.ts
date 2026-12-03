import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  title: "Marcar como lida",
  titleShort: "Marcar como lida",
  description: "Marque uma mensagem como lida ou não lida",
  tag: "Caixa de entrada",

  container: {
    title: "Marcar mensagem",
    description: "Altere o status de leitura de uma mensagem",
  },

  accountId: {
    label: "Conta",
    description: "Conta de mensagens",
    placeholder: "UUID da conta",
  },
  uid: {
    label: "UID da mensagem",
    description: "Identificador único da mensagem",
    placeholder: "12345",
  },
  folderPath: {
    label: "Pasta",
    description: "Caminho da pasta onde está a mensagem",
    placeholder: "INBOX",
  },
  isRead: {
    label: "Marcar como lida",
    description:
      "Use true para marcar como lida e false para marcar como não lida",
  },

  updated: { label: "Atualizada" },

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
      detail: "Não foi possível alterar o status de leitura: {{error}}",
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
    title: "Mensagem atualizada",
    description: "Status de leitura atualizado",
  },
};
