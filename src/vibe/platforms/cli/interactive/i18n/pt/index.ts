import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  capture: {
    title: "Capturar tela da sessão interativa",
    titleShort: "Capturar tela",
    description:
      "Leia a tela atual de uma sessão interativa do vibe em execução.",
    form: {
      fields: {
        pid: {
          label: "PID da sessão",
          description:
            "PID da sessão interativa. Se você deixar em branco, ele será detectado automaticamente.",
        },
      },
    },
    response: {
      fields: {
        content: "Conteúdo da tela",
        logs: "Logs de erros",
        pid: "PID da sessão",
      },
    },
    errors: {
      validation: {
        title: "Erro de validação",
        description: "Os parâmetros da solicitação são inválidos.",
      },
      unauthorized: {
        title: "Acesso não autorizado",
        description: "Entre para continuar.",
      },
      server: {
        title: "Erro no servidor",
        description: "Erro interno do servidor",
      },
      network: {
        title: "Erro de rede",
        description: "Ocorreu um erro de rede",
      },
      forbidden: {
        title: "Acesso negado",
        description: "Você não tem permissão para acessar este recurso.",
      },
      notFound: {
        title: "Sem sessão",
        description: "Nenhuma sessão interativa ativa",
        noSession:
          "Nenhuma sessão interativa em execução. Para iniciar uma, use vibe <alias> -i --agent-control",
        deadSession: "A sessão com PID {{pid}} já foi encerrada.",
        frameNotFound:
          "A sessão {{pid}} ainda não mostrou nenhuma tela. Aguarde um instante e tente de novo.",
      },
      unknown: {
        title: "Erro desconhecido",
        description: "Ocorreu um erro desconhecido",
      },
      conflict: {
        title: "Conflito",
        description: "Conflito de sessões",
      },
    },
    success: {
      title: "Tela capturada",
      description: "O conteúdo da tela atual foi capturado.",
    },
  },
  sendKeys: {
    title: "Enviar teclas à sessão interativa",
    titleShort: "Enviar teclas",
    description:
      "Envie teclas a uma sessão interativa do vibe em execução e receba a tela atualizada.",
    form: {
      fields: {
        keys: {
          label: "Teclas",
          description:
            "Envie Enter, Tab, Escape, Up, Down, Left, Right, Backspace, Space ou texto literal.",
        },
        pid: {
          label: "PID da sessão",
          description:
            "PID da sessão interativa. Se você deixar em branco, ele será detectado automaticamente.",
        },
        waitMs: {
          label: "Espera (ms)",
          description:
            "Tempo de espera, em milissegundos, entre o envio das teclas e a leitura da tela. Padrão: 500.",
        },
      },
    },
    response: {
      fields: {
        content: "Conteúdo da tela",
        logs: "Logs de erros",
        pid: "PID da sessão",
      },
    },
    errors: {
      validation: {
        title: "Erro de validação",
        description: "Os parâmetros da solicitação são inválidos.",
      },
      unauthorized: {
        title: "Acesso não autorizado",
        description: "Entre para continuar.",
      },
      server: {
        title: "Erro no servidor",
        description: "Erro interno do servidor",
      },
      network: {
        title: "Erro de rede",
        description: "Ocorreu um erro de rede",
      },
      forbidden: {
        title: "Acesso negado",
        description: "Você não tem permissão para acessar este recurso.",
      },
      notFound: {
        title: "Sem sessão",
        description: "Nenhuma sessão interativa ativa",
        noSession:
          "Nenhuma sessão interativa em execução. Para iniciar uma, use vibe <alias> -i --agent-control",
        deadSession: "A sessão com PID {{pid}} já foi encerrada.",
        keysNotFound:
          "A sessão {{pid}} ainda não aceita teclas. Aguarde um instante e tente de novo.",
      },
      unknown: {
        title: "Erro desconhecido",
        description: "Ocorreu um erro desconhecido",
      },
      conflict: {
        title: "Conflito",
        description: "Conflito de sessões",
      },
    },
    success: {
      title: "Teclas enviadas",
      description: "As teclas foram enviadas e a tela foi atualizada.",
    },
  },
};
