import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  category: "Conta",
  tags: {
    remoteConnection: "Conexão remota",
  },
  widget: {
    signInDescription: "Entre para conectar uma conta remota.",
    adminOnlyDescription:
      "Só administradores podem criar conexões de saída. Se uma instância remota se conectou a você, a conexão aparece acima.",
    benefit1:
      "As memórias sincronizam automaticamente. Tudo que você ensina à IA aqui vai junto.",
    benefit2:
      "Acesse modelos e ferramentas de IA na nuvem pela sua instância local",
    benefit3: "Seu contexto acompanha você de um dispositivo para outro",
    adminBenefit1: "As memórias sincronizam automaticamente nos dois sentidos",
    adminBenefit2:
      "A IA na nuvem detecta e usa suas ferramentas locais (SSH, arquivos e execução de código)",
    adminBenefit3:
      "Envie tarefas da nuvem para esta máquina. O Claude Code executa as tarefas localmente.",
    adminBenefit4:
      "A cada sincronização, a Thea recebe uma lista atualizada do que esta instância pode fazer.",
  },
  post: {
    title: "Conectar a uma conta remota",
    titleShort: "Conectar conta remota",
    description:
      "Conecte sua conta a uma instância remota para sincronizar memórias e usar ferramentas de IA de qualquer lugar",
    remoteUrl: {
      label: "URL remota",
      description:
        "Endereço web da sua conta remota, por exemplo, https://unbottled.ai",
      placeholder: "https://unbottled.ai",
      validation: {
        required: "Informe a URL remota",
        invalid: "Informe uma URL válida, por exemplo, https://unbottled.ai",
      },
    },
    email: {
      label: "E-mail",
      description: "E-mail da sua conta na instância remota",
      placeholder: "you@example.com",
      validation: {
        required: "Digite seu e-mail",
        invalid: "Digite um e-mail válido",
      },
    },
    password: {
      label: "Senha",
      description: "Senha da sua conta na instância remota",
      placeholder: "••••••••",
      validation: {
        required: "Digite sua senha",
      },
    },
    token: {
      label: "Token",
      description: "Token JWT da instância remota (preenchimento automático)",
      validation: {
        required: "Entre primeiro na instância remota",
      },
    },
    leadId: {
      label: "ID do lead",
      description: "ID do lead na instância remota (preenchimento automático)",
    },
    isInferenceProvider: {
      label: "Usar como provedor de inferência",
      description:
        "Permita que esta conexão transmita respostas de IA. A instância remota executa o loop da IA pelo canal WS reverso.",
    },
    syncScope: {
      label: "Dados a sincronizar",
      description: "Quais dados são sincronizados por esta conexão.",
    },
    credentialWarning:
      "Suas credenciais vão direto do navegador ao servidor remoto. O token que fica salvo aqui dá a quem opera este servidor acesso total à sua conta remota. Essa pessoa pode fazer tudo o que você pode fazer lá. Só conecte em servidores em que você confia plenamente.",
    actions: {
      submit: "Conectar",
      submitting: "Conectando...",
    },
    errors: {
      validation: {
        title: "Erro de validação",
        description: "Confira seus dados e tente novamente",
      },
      network: {
        title: "Falha na conexão",
        description:
          "Não foi possível acessar o servidor remoto. Confira a URL e tente novamente",
      },
      unauthorized: {
        title: "Não foi possível entrar",
        description: "E-mail ou senha incorretos para a conta remota",
      },
      forbidden: {
        title: "O servidor remoto não aceita conexões",
        description:
          "A configuração do servidor remoto impede conexões de entrada. Para conectar, use uma instância na nuvem, como unbottled.ai.",
      },
      notFound: {
        title: "Não encontrado",
        description: "Não foi possível encontrar o servidor remoto nessa URL",
      },
      server: {
        title: "Erro no servidor remoto",
        description: "Ocorreu um erro no servidor remoto",
      },
      unknown: {
        title: "Erro desconhecido",
        description: "Ocorreu um erro inesperado",
      },
      unsavedChanges: {
        title: "Alterações não salvas",
        description: "Você tem alterações não salvas",
      },
      conflict: {
        title: "Conexão já existe",
        description:
          "Você já tem uma conexão com uma instância remota que usa este ID",
      },
      instanceIdConflict: {
        title: "ID da instância já cadastrado",
        description:
          "O outro servidor já usa esse nome. Neste servidor, abra Conexões remotas, edite Nome da sua instância e tente conectar novamente.",
      },
      noLeadId: {
        title: "Erro de conexão",
        description:
          "Não foi possível iniciar uma sessão com o servidor remoto",
      },
      invalidUrl: {
        title: "URL remota inválida",
        description:
          "A URL remota deve apontar para um servidor público acessível pela internet.",
      },
    },
    success: {
      title: "Conta conectada",
      description: "Sua conta agora está conectada à instância remota",
    },
  },
};
