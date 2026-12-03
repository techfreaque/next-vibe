import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  title: "Mover mensagem",
  titleShort: "Mover mensagem",
  description: "Mova a mensagem para outra pasta",
  tag: "Caixa de entrada",

  container: {
    title: "Mover mensagem",
    description: "Mova a mensagem de uma pasta para outra",
  },

  accountId: {
    label: "Conta",
    description: "Conta de mensagens",
    placeholder: "UUID da conta",
  },
  uid: {
    label: "UID da mensagem",
    description: "UID da mensagem que você quer mover",
    placeholder: "12345",
  },
  fromFolder: {
    label: "Pasta de origem",
    description: "Caminho da pasta atual",
    placeholder: "INBOX",
  },
  toFolder: {
    label: "Pasta de destino",
    description: "Caminho da pasta de destino",
    placeholder: "Arquivo",
  },

  moved: { label: "Movida" },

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
      detail: "Não foi possível mover a mensagem: {{error}}",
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
    title: "Mensagem movida",
    description: "A mensagem está na pasta de destino",
  },
};
