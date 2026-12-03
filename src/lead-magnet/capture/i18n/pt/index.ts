import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  submit: {
    tag: "lead-magnet-capture",
    title: "Inscreva-se para ter acesso",
    titleShort: "Inscrever-se",
    description:
      "Informe seus dados para entrar na lista do criador e acessar esta habilidade",
    groups: {
      main: {
        title: "Obter acesso",
        description: "Preencha seus dados abaixo",
      },
    },
    fields: {
      skillId: {
        label: "Habilidade",
        description: "Habilidade pela qual você chegou à inscrição",
      },
      firstName: {
        label: "Nome",
        description: "Seu primeiro nome",
        placeholder: "Ex.: Alex",
      },
      email: {
        label: "E-mail",
        description: "Seu endereço de e-mail",
        placeholder: "you@example.com",
      },
    },
    response: {
      captured: "Inscrição confirmada",
      nextStep: "Próximo passo",
      signupUrl: "URL para criar conta",
    },
    success: {
      title: "Você entrou na lista!",
      description:
        "Confira sua caixa de entrada e crie sua conta para usar a habilidade",
    },
    errors: {
      validation: {
        title: "Erro de validação",
        description: "Confira os dados que você informou",
      },
      unauthorized: {
        title: "Não autorizado",
        description: "Não autorizado",
      },
      forbidden: {
        title: "Acesso negado",
        description: "Acesso negado",
      },
      notFound: {
        title: "Não encontrado",
        description: "Habilidade não encontrada",
      },
      conflict: {
        title: "Conflito",
        description: "Ocorreu um conflito",
      },
      network: {
        title: "Erro de rede",
        description: "Ocorreu um erro de rede",
      },
      unsavedChanges: {
        title: "Alterações não salvas",
        description: "Alterações não salvas",
      },
      internal: {
        title: "Erro no servidor",
        description: "Ocorreu um erro interno",
      },
      unknown: {
        title: "Erro desconhecido",
        description: "Ocorreu um erro desconhecido",
      },
    },
  },
  form: {
    signUp: "Criar conta",
    headline: "Receba as novidades",
    namePlaceholder: "Seu primeiro nome",
    emailPlaceholder: "Seu e-mail",
    send: "Inscrever-se",
    sending: "...",
    doneHeading: "Pronto!",
    doneSub: "Você já está na lista.",
    finePrint: "Sem spam. Cancele a inscrição quando quiser.",
    error: "Algo deu errado. Tente de novo.",
  },
};
