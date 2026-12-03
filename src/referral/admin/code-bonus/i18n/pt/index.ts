import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  category: "Indicações",
  tags: {
    referral: "Indicações",
    admin: "Administração",
  },
  post: {
    title: "Bônus por código de indicação",
    titleShort: "Bônus do código",
    description:
      "Defina quantos créditos de bônus o código dá a quem for indicado. A pessoa recebe os créditos uma única vez, ao iniciar o primeiro plano pago. Criar uma conta grátis não dá direito ao bônus. Use 0 para retirar o bônus.",
    fields: {
      code: {
        label: "Código de indicação",
        description:
          "Código a alterar (maiúsculas e minúsculas são equivalentes)",
        placeholder: "krysalid",
      },
      bonusCredits: {
        label: "Créditos de bônus",
        description:
          "Créditos concedidos uma única vez no primeiro plano pago. Use 0 para deixar sem bônus.",
        placeholder: "100",
      },
    },
    response: {
      code: "Código",
      ownerEmail: "Titular do código",
      previousBonusCredits: "Bônus anterior",
      subscriptionBonusCredits: "Créditos de bônus",
    },
    widget: {
      back: "Voltar",
      hint: 'Ao criar a conta, a pessoa vê a mensagem "+N créditos de bônus na sua primeira assinatura". Cada pessoa recebe o bônus uma única vez.',
      submit: "Salvar bônus",
      set: "O código {{code}} ({{owner}}) agora dá +{{credits}} créditos no primeiro plano. Bônus anterior: {{previous}}.",
      cleared:
        "O código {{code}} ({{owner}}) ficou sem bônus. Bônus anterior: {{previous}}.",
    },
  },
  errors: {
    validation: {
      title: "Dados inválidos",
      description: "Confira o código e a quantidade de créditos",
    },
    unauthorized: {
      title: "Entre na sua conta",
      description:
        "Entre com uma conta de administrador para definir bônus por código",
    },
    forbidden: {
      title: "Só para administradores",
      description: "Só administradores podem definir bônus por código",
    },
    notFound: {
      title: "Não encontrado",
      description: "O código não existe",
    },
    conflict: {
      title: "Conflito",
      description: "O código mudou durante a operação. Tente de novo",
    },
    server: {
      title: "Erro no servidor",
      description: "Não foi possível salvar o bônus",
    },
    network: {
      title: "Erro de rede",
      description: "A solicitação não chegou ao servidor",
    },
    unknown: {
      title: "Erro desconhecido",
      description: "Ocorreu um erro inesperado",
    },
    unsavedChanges: {
      title: "Alterações não salvas",
      description: "Salve ou descarte suas alterações primeiro",
    },
    codeNotFound: "O código de indicação {{code}} não existe",
  },
  success: {
    title: "Salvo",
    description: "Bônus do código atualizado",
  },
};
