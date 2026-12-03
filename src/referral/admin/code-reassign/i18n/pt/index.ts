import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  category: "Indicações",
  tags: {
    referral: "indicações",
    admin: "administração",
  },
  post: {
    title: "Transferir código de indicação",
    titleShort: "Transferir código",
    description:
      "Passe um código de indicação para outra conta. Quem já usou o código continua vinculado a ele, então o novo titular recebe as próximas comissões. As comissões anteriores ficam com quem as recebeu. Por padrão, a operação é simulada.",
    fields: {
      code: {
        label: "Código de indicação",
        description: "Código exato que você quer transferir",
        placeholder: "quelllm",
      },
      targetUser: {
        label: "Novo titular",
        description:
          "ID de usuário ou e-mail da conta que vai receber o código",
        placeholder: "creator@example.com",
      },
      dryRun: {
        label: "Simulação",
        description: "Simule a transferência sem alterar os dados",
      },
    },
    response: {
      dryRun: "Simulação",
      code: "Código",
      fromUserId: "ID do titular anterior",
      fromEmail: "Titular anterior",
      toUserId: "ID do novo titular",
      toEmail: "Novo titular",
      referralsMoved: "Usuários indicados transferidos",
      selfReferralsKept: "Autoindicações mantidas com o titular anterior",
      linksMoved: "Links rastreados transferidos",
      linksTotal: "Links de campanha que usam o código",
    },
    widget: {
      back: "Voltar",
      hint: "A comissão vai para o titular do código. Simule primeiro e depois desative a simulação para transferir.",
      submit: "Transferir código",
      preview: "Simulação concluída, sem alterações.",
      done: "Código transferido.",
      summary: "{{code}}: {{from}} → {{to}}",
    },
    note: "{{admin}} transferiu o código de indicação {{code}} de {{from}} para {{to}} em {{at}}. Usuários indicados transferidos: {{referrals}}. Links rastreados transferidos: {{links}}. Comissões anteriores preservadas.",
  },
  errors: {
    validation: {
      title: "Dados inválidos",
      description: "Confira o código e o novo titular",
    },
    unauthorized: {
      title: "Entre na sua conta",
      description: "Entre como administrador para transferir códigos",
    },
    forbidden: {
      title: "Apenas administradores",
      description:
        "Apenas administradores podem transferir códigos de indicação",
    },
    notFound: {
      title: "Não encontrado",
      description: "O código ou o usuário não existe",
    },
    conflict: {
      title: "Conflito",
      description: "Esse código já pertence ao titular informado",
    },
    server: {
      title: "Erro no servidor",
      description: "Não foi possível transferir o código",
    },
    network: {
      title: "Erro de rede",
      description: "A solicitação não chegou ao servidor",
    },
    unknown: {
      title: "Erro desconhecido",
      description: "Algo deu errado",
    },
    unsavedChanges: {
      title: "Alterações não salvas",
      description: "Salve ou descarte suas alterações primeiro",
    },
    codeNotFound: "O código de indicação {{code}} não existe",
    userNotFound: "Nenhum usuário corresponde a {{target}}",
    alreadyOwner: "O código de indicação {{code}} já pertence a {{target}}",
  },
  success: {
    title: "Concluído",
    description: "Código de indicação transferido",
  },
};
