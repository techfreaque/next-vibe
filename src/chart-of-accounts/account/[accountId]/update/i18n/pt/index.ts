import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  patch: {
    title: "Editar conta contábil",
    titleShort: "Editar conta contábil",
    description:
      "Altere o nome, a descrição ou a ordem da conta. O tipo e o subtipo das contas do sistema são fixos.",
    accountId: {
      label: "Conta contábil",
      description: "A conta contábil a editar",
      placeholder: "UUID da conta",
    },
    code: {
      label: "Código",
      description: "Código da conta",
    },
    type: {
      label: "Tipo",
      description: "Tipo de conta",
    },
    subtype: {
      label: "Subtipo",
      description: "Subtipo da conta",
    },
    isSystem: {
      label: "Conta do sistema",
      description: "Indica se é uma conta do sistema",
    },
    isActive: {
      label: "Ativo",
      description: "Indica se a conta está ativa",
    },
    name: {
      label: "Nome da conta",
      description: "Nome da conta que aparece nas telas",
      placeholder: "Ex.: Contas a receber",
    },
    accountDescription: {
      label: "Descrição",
      description: "Observações opcionais sobre a finalidade da conta",
      placeholder: "Ex.: Registra valores a receber de clientes",
    },
    sortOrder: {
      label: "Ordem de exibição",
      description: "Os números menores aparecem primeiro no grupo",
      placeholder: "Ex.: 10",
    },
    errors: {
      unauthorized: {
        title: "Acesso não autorizado",
        description: "É preciso entrar na conta",
      },
      validation: {
        title: "Erro de validação",
        description: "Confira todos os campos",
      },
      forbidden: {
        title: "Acesso negado",
        description: "Os campos da conta do sistema não podem ser alterados",
      },
      server: {
        title: "Erro no servidor",
        description: "Não foi possível atualizar a conta",
      },
      unknown: {
        title: "Erro desconhecido",
        description: "Ocorreu um erro inesperado",
      },
      conflict: { title: "Conflito", description: "Conflito de dados" },
      network: {
        title: "Erro de rede",
        description: "Não foi possível acessar o servidor",
      },
      notFound: {
        title: "Não encontrado",
        description: "Conta não encontrada",
      },
      unsavedChanges: {
        title: "Alterações não salvas",
        description: "Você tem alterações pendentes",
      },
    },
    success: { title: "Conta atualizada", description: "Alterações salvas" },
    widget: {
      savedLabel: "Salvo",
      failedLabel: "Falha",
      back: "Voltar",
      submit: "Salvar alterações",
      sectionDetails: "Detalhes",
      viewAccount: "Abrir conta",
      successTitle: "Alterações salvas",
      successDesc: "A conta foi atualizada.",
      systemNotice: "Esta conta é do sistema. O tipo e o subtipo são fixos.",
      inactiveNotice: "Esta conta está inativa.",
      selectPrompt: "Escolha a conta que deseja editar",
    },
  },
  title: "Editar conta contábil",
  description: "Edite os dados da conta contábil",
  category: "Plano de contas",
  tag: "Conta contábil",
};
