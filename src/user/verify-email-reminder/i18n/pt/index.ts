import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  category: "Usuários",

  post: {
    title: "Lembrete para confirmar e-mail",
    titleShort: "Lembrete de confirmação",
    description:
      "Envie um lembrete a quem ainda não confirmou o e-mail 24 horas depois de criar a conta. A confirmação libera os créditos grátis.",
    tag: "Lembrete de confirmação",
    container: {
      title: "Lembrete para confirmar e-mail",
      description:
        "Contas criadas há 24 a 25 horas que ainda não confirmaram o e-mail",
    },
    fields: {
      batchSize: {
        label: "Tamanho do lote",
        description: "Número máximo de lembretes por execução",
      },
      dryRun: {
        label: "Simular envio",
        description:
          "Veja quantas pessoas receberiam o lembrete sem enviar nenhuma mensagem",
      },
    },
    response: {
      candidates: "Contas com e-mail pendente no período",
      sent: "Lembretes enviados",
      skipped: "Ignorados",
      failed: "Falhas",
    },
    errors: {
      unauthorized: {
        title: "Login necessário",
        description:
          "Você precisa ser administrador para enviar lembretes de confirmação",
      },
      forbidden: {
        title: "Acesso negado",
        description: "Acesso negado",
      },
      server: {
        title: "Erro no servidor",
        description: "Não foi possível enviar os lembretes de confirmação",
      },
      unknown: {
        title: "Erro desconhecido",
        description: "Ocorreu um erro desconhecido",
      },
      validation: {
        title: "Dados inválidos",
        description: "Configurações de lembrete inválidas",
      },
    },
    success: {
      title: "Lembretes processados",
      description: "Processamento dos lembretes de confirmação concluído",
    },
  },
  task: {
    name: "Lembrete para confirmar e-mail",
    description:
      "A cada hora, envie um lembrete a quem ainda não confirmou o e-mail 24 horas depois de criar a conta",
  },
};
