// oxlint-disable boilerplate/i18n-pattern -- replaces texts of other scopes, is none itself
import type { OwnScopeTexts } from "next-vibe/core/site/site-texts";

import type { SharedScopes } from "../../scopes";

export const translations = {
  env: {
    appDescription:
      "Plataforma de IA para empresas e órgãos públicos. Crie suas próprias ferramentas com suas palavras, no seu servidor ou no nosso.",
    group: {
      name: "Vibewerk",
    },
  },
  "messenger/providers/email/smtp-client": {
    components: {
      email: {
        tagline: "Diga o que precisa. A IA cria a ferramenta.",
        footer: {
          feedbackBody:
            "Achou um erro, sentiu falta de algo ou tem uma sugestão? Escreva para nós.",
        },
      },
    },
  },
  "messenger/greeting": {
    hey: "Olá,",
    heyNamed: "Olá, {{fullName}},",
    hi: "Olá,",
    hiNamed: "Olá, {{fullName}},",
    hello: "Olá,",
    helloNamed: "Olá, {{fullName}},",
  },
  "user/public/login": {
    title: "Entrar",
    description:
      "Na sua conta você vê em que pé está sua instalação, e suas faturas ficam lá.",
    actions: {
      submit: "Entrar",
      submitting: "Entrando…",
    },
    fields: {
      email: {
        label: "E-mail",
        description: "O endereço com que você criou a conta.",
        validation: {
          required: "Informe seu e-mail.",
          invalid: "Informe um e-mail válido.",
        },
      },
      password: {
        label: "Senha",
        description: "A senha que você escolheu ao criar a conta.",
        validation: {
          required: "Informe sua senha.",
        },
      },
      rememberMe: {
        label: "Continuar conectado",
      },
    },
    footer: {
      createAccount: "Ainda não tem conta? Crie uma",
    },
    twoFactorStep: {
      helper: "Digite o código de 6 dígitos do seu app autenticador.",
      recoveryHelper:
        "Digite um dos seus códigos de recuperação. Cada um funciona uma vez.",
    },
    errors: {
      pendingEmail: "Confirme seu e-mail antes de entrar.",
      validation: {
        description: "Confira seus dados e tente de novo.",
      },
      unsaved: {
        description: "Suas alterações não foram salvas.",
      },
    },
    success: {
      description: "Você entrou.",
      message: "Você entrou.",
    },
  },
  "user/public/signup": {
    form: {
      title: "Criar conta",
      description:
        "Uma conta só para o seu pedido, suas faturas e sua instalação.",
    },
    fields: {
      privateName: {
        label: "Seu nome",
        description: "É assim que vamos chamar você.",
        placeholder: "Nome e sobrenome",
        validation: {
          required: "Informe seu nome.",
          maxLength: "Use no máximo 100 caracteres.",
        },
      },
      email: {
        label: "E-mail",
        description:
          "É com ele que você entra. Mandamos um código para confirmar.",
        placeholder: "nome@example.com",
        validation: {
          required: "Informe seu e-mail.",
          invalid: "Informe um e-mail válido.",
        },
      },
      password: {
        description:
          "Pelo menos 8 caracteres, com maiúsculas, minúsculas e um número.",
        placeholder: "Escolha uma senha",
        validation: {
          required: "Informe sua senha.",
        },
      },
      confirmPassword: {
        validation: {
          required: "Repita sua senha.",
        },
      },
      acceptTerms: {
        descriptionPrefix: "Leia os",
        validation: {
          required:
            "Aceite os Termos de Serviço e confirme que você tem pelo menos 13 anos.",
        },
      },
    },
    confirmation: {
      title: "Confira sua caixa de entrada",
      description:
        "Termine de criar sua conta com o código ou o link do nosso e-mail.",
      invalid: "O código ou o link é inválido ou expirou. Peça um código novo.",
      expired:
        "Este cadastro expirou. Comece de novo para receber outro código.",
      microsoftDelay:
        "Outlook e Hotmail estão entregando nossos e-mails com atraso. Confira o lixo eletrônico ou use outro endereço. Um código novo substitui o anterior.",
    },
    reminder: {
      subject: "Confirme seu e-mail para o {{appName}}",
      hint: "Você começou a criar uma conta no {{appName}}. Só falta confirmar seu e-mail. Depois você pode fazer seu pedido e ver em que pé está sua instalação.",
      button: "Confirmar e-mail",
    },
    errors: {
      validation: {
        description: "Confira seus dados e tente de novo.",
      },
      unsaved: {
        description: "Suas alterações não foram salvas.",
      },
    },
  },
  "user/public/verify-email": {
    creditsPrompt: {
      description:
        "Abra o link do nosso e-mail. Até lá, você pode continuar usando sua conta.",
    },
    email: {
      body: "Confirme este endereço. É para ele que mandamos suas faturas e as novidades da sua instalação.",
      reminder: {
        body: "Confirme o endereço da sua conta {{appName}} pelo link abaixo.",
      },
    },
  },
  "vibe/ui/locale-picker": {
    description: "Escolha seu idioma e seu país, para impostos e faturas.",
    regionHint: "Mostra o que vale para o seu país.",
    noResults: "Nenhum país encontrado. Tente outro nome.",
  },
  "products/catalog/[productId]/update": {
    patch: {
      productDescription: {
        placeholder: "O que o cliente precisa saber",
      },
    },
  },
  "vibe/agent/chat/threads/[threadId]/messages": {
    widget: {
      steps: {
        usedTools_one: "Consultado no programa",
        usedTools_other: "Consultado no programa",
        usedToolsIn_one: "Consultado no programa",
        usedToolsIn_other: "Consultado no programa",
      },
    },
  },
  "vibe/unified-ui/hooks": {
    widgets: {
      toolCall: {
        status: {
          complete: "Feito",
        },
      },
    },
  },
} satisfies OwnScopeTexts<SharedScopes>;
