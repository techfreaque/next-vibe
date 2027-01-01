import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  bounceSync: {
    action:
      "Confira os avisos de rejeição antes de reenviar. Se a rede de envio estiver bloqueada, resolva o bloqueio primeiro.",
    openInbox: "Abrir a caixa de entrada da plataforma",
    alertSubject: "{{provider}} está rejeitando nossos e-mails",
    alertBody:
      "{{provider}} rejeitou mensagens para {{count}} destinatários diferentes neste grupo. Motivo SMTP: {{reason}}.",
    alertBlocklisted:
      "{{code}} (IP ou rede do remetente em uma lista de bloqueio)",
    alertPolicy: "{{code}} (política do provedor do destinatário)",
    title: "Sincronizar falhas de entrega no cadastro",
    description:
      "Verifica a caixa de entrada do sistema em busca de e-mails de confirmação de cadastro não entregues.",
    marked: "Cadastros atualizados",
    result: "Cadastros atualizados: {{count}}",
    productionOnly:
      "A sincronização de falhas de entrega do cadastro roda apenas em produção.",
    mailboxUnavailable:
      "Não foi possível verificar a caixa do sistema em busca de e-mails de cadastro devolvidos.",
  },
  events: {
    started: "Cadastro iniciado",
    emailSent: "E-mail de confirmação enviado",
    sendFailed: "Falha ao enviar e-mail de confirmação",
    bounced: "E-mail de confirmação devolvido",
    expired: "Confirmação expirada",
    confirmed: "E-mail confirmado",
    reminderSent: "Lembrete enviado",
  },
  reminder: {
    subject: "Confirme sua conta e garanta seus créditos grátis mensais",
    hint: "Você já se cadastrou no {{appName}}. Falta só confirmar seu e-mail. Sua conta grátis traz {{credits}} créditos grátis todo mês, sem cartão e sem assinatura.",
    button: "Ativar conta grátis",
    ignore:
      "Não pediu o cadastro? Pode ignorar este e-mail. Sem a sua confirmação, nenhuma conta é ativada.",
    validity:
      "O código e o link são válidos por {{hours}} horas. Os do nosso primeiro e-mail não funcionam mais.",
  },
  confirmation: {
    linkSent:
      "Enviamos um novo e-mail de confirmação. Abra a mensagem e clique no link para entrar.",
    bouncedTitle: "Não conseguimos entregar seu e-mail de confirmação",
    changeAddress: "Alterar e-mail",
    description:
      "Conclua seu cadastro com o código ou link enviado por e-mail.",
    title: "Confira sua caixa de entrada",
    sent: "Digite o código enviado para {{email}}. Ele expira em 30 minutos.",
    code: "Código de 6 dígitos",
    confirm: "Confirmar e entrar",
    change: "Endereço errado? Alterar",
    resend: "Reenviar código",
    countdown: "Reenviar em {{seconds}}s",
    microsoftDelay:
      "Outlook e Hotmail estão entregando nossos e-mails com atraso. Seu código pode demorar. Veja a caixa de spam ou use outro endereço. Um novo código anula o anterior.",
    save: "Enviar para este endereço",
    cancel: "Cancelar",
    email: "Endereço de e-mail",
    hint: "Para concluir seu cadastro, confirme seu endereço de e-mail. Digite o código abaixo na página de cadastro ou use o botão.",
    codeLabel: "Seu código de confirmação:",
    validity: "O código e o link são válidos por {{minutes}} minutos.",
    ignore: "Não pediu o cadastro? Pode ignorar este e-mail.",
    greeting: "Olá, {{name}},",
    greetingPlain: "Olá,",
    bounce:
      "Não conseguimos entregar o e-mail de confirmação em {{email}}. Confira o endereço ou use outro.",
    bouncePolicy:
      "Seu provedor de e-mail rejeitou nossa mensagem. Tente outro endereço.",
    bounceMailboxMissing:
      "Seu provedor informou que {{email}} não existe. Confira a digitação ou use outro endereço.",
    bounceMailboxFull:
      "A caixa de entrada de {{email}} está cheia. Use outro endereço para receber um novo código.",
    invalid: "Este código ou link é inválido ou expirou. Peça um novo código.",
    heldTitle: "Seus dados estão salvos",
    held: "Muitos cadastros estão chegando ao mesmo tempo, e ainda não podemos enviar seu código. Você poderá pedir aqui em cerca de {{minutes}} min, sem digitar nada de novo.",
    heldReady: "Já podemos enviar seu código para {{email}}.",
    sendCode: "Enviar meu código",
    cooldown: "Muitas tentativas. Aguarde antes de pedir outro código.",
    mailServiceFull:
      "No momento, não podemos enviar mais códigos para endereços de {{domain}}. Cadastre-se com um endereço do Gmail ou do Outlook ou tente de novo em uma hora.",
    domain: "Este domínio não pode receber e-mails. Confira o endereço.",
    sendFailed:
      "Não foi possível enviar o e-mail para {{email}}. Confira o endereço ou tente novamente.",
    doneDeferred:
      "Você já entrou na sua conta. Confirme seu e-mail quando puder.",
    done: "E-mail confirmado. Você já entrou na sua conta.",
    newsletter:
      "Ao confirmar, sua inscrição na newsletter que você pediu também é ativada.",
    link: "Confirmar meu e-mail",
    pendingId: "Referência do cadastro",
    token: "Token do link de confirmação de e-mail",
    callback: "Caminho de retorno",
    suggestion: "Você quis dizer {{email}}?",
    expired: "Este cadastro expirou. Recomece para receber um novo código.",
    retry: "Criar conta novamente",
    subject: "{{code}} é o seu código no {{appName}}",
    wrongCode:
      "Código incorreto. Use o código do e-mail mais recente e tente novamente.",
    staleLink:
      "Este link é de um e-mail anterior. Abra o mais recente ou digite o código dele.",
    alreadyConfirmed:
      "Este e-mail já foi confirmado. Entre na sua conta para continuar.",
    login: "Entrar",
  },
  category: "Usuários",

  _components: {
    passwordStrength: {
      label: "Força da senha",
      weak: "Fraca",
      fair: "Razoável",
      good: "Boa",
      strong: "Forte",
      requirement: {
        minLength: {
          icon: "✗",
          text: "Pelo menos 8 caracteres",
        },
        uppercase: {
          icon: "✗",
          text: "Pelo menos uma letra maiúscula",
        },
        lowercase: {
          icon: "✗",
          text: "Pelo menos uma letra minúscula",
        },
        number: {
          icon: "✗",
          text: "Pelo menos um número",
        },
        special: {
          icon: "!",
          text: "Caractere especial (opcional, deixa a senha mais forte)",
        },
      },
    },
    post: {
      title: "_components",
      description: "Endpoint de _components",
      form: {
        title: "Configuração de _components",
        description: "Configurar parâmetros de _components",
      },
      response: {
        title: "Resposta",
        description: "Dados de resposta de _components",
      },
      errors: {
        unauthorized: {
          title: "Não autorizado",
          description: "Autenticação obrigatória",
        },
        validation: {
          title: "Erro de validação",
          description: "Parâmetros de solicitação inválidos",
        },
        server: {
          title: "Erro do servidor",
          description: "Ocorreu um erro interno no servidor",
        },
        unknown: {
          title: "Erro desconhecido",
          description: "Ocorreu um erro desconhecido",
        },
        network: {
          title: "Erro de rede",
          description: "Ocorreu um erro de rede",
        },
        forbidden: {
          title: "Acesso negado",
          description: "Acesso proibido",
        },
        notFound: {
          title: "Não encontrado",
          description: "Recurso não encontrado",
        },
        conflict: {
          title: "Conflito",
          description: "Ocorreu um conflito de dados",
        },
      },
      success: {
        title: "Sucesso",
        description: "Operação concluída com sucesso",
      },
    },
  },
  title: "Cadastro de usuário",
  titleShort: "Criar conta",
  description: "Endpoint de cadastro de usuário",
  tag: "Autenticação",
  form: {
    title: "Crie sua conta",
    description: "Todos os modelos. Suas regras. Comece grátis.",
    privacy:
      "E-mail só para entrar. Sem telefone, sem cartão, sem rastreadores de terceiros.",
  },
  actions: {
    submit: "Enviar código de confirmação",
    submitting: "Enviando código…",
  },
  fields: {
    privateName: {
      label: "Nome privado",
      description: "Como a IA chama você. Nunca aparece para outras pessoas.",
      placeholder: "ex.: Alex",
      validation: {
        required: "O nome privado é obrigatório",
        minLength: "O nome precisa ter pelo menos 2 caracteres",
        maxLength: "O nome deve ter menos de 100 caracteres",
      },
    },
    publicName: {
      label: "Nome público",
      description: "Exibido em chats compartilhados e fóruns.",
      placeholder: "ex.: alex_dev",
      validation: {
        required: "O nome público é obrigatório",
        minLength: "O nome público precisa ter pelo menos 2 caracteres",
        maxLength: "O nome público deve ter menos de 100 caracteres",
      },
    },
    email: {
      label: "E-mail",
      description: "Só para entrar. Nunca compartilhado.",
      placeholder: "voce@exemplo.com",
      help: "Será o seu e-mail de acesso e principal canal de contato",
      validation: {
        required: "O e-mail é obrigatório",
        invalid: "Informe um endereço de e-mail válido",
      },
    },
    password: {
      label: "Senha",
      description:
        "8+ caracteres com maiúscula, minúscula e número. Guarde bem: a criptografia de ponta a ponta está chegando e, quando ativada, redefinir a senha apagará seu histórico.",
      placeholder: "Crie uma senha",
      validation: {
        required: "A senha é obrigatória",
        minLength: "A senha precisa ter pelo menos 8 caracteres",
        complexity:
          "A senha precisa ter letra maiúscula, minúscula e um número",
      },
    },
    confirmPassword: {
      label: "Confirmar senha",
      validation: {
        required: "Confirme sua senha",
        minLength: "A senha precisa ter pelo menos 8 caracteres",
        mismatch: "As senhas não coincidem",
      },
    },
    subscribeToNewsletter: {
      label: "Assine a newsletter e confira se você pode receber o bônus",
      description:
        "Assinantes elegíveis podem receber {{credits}} créditos extras por mês. Confirme seu e-mail para concluir a inscrição.",
      checkboxLabel:
        "Assine a newsletter e confira se você pode receber o bônus",
      hint: "Novos modelos e novidades do produto a cada poucas semanas. Cancele quando quiser.",
      tooltip:
        "Assinantes elegíveis podem receber {{credits}} créditos extras por mês. Confirme seu e-mail para concluir a inscrição.",
    },
    acceptTerms: {
      label: "Aceito os Termos de Uso e confirmo ter pelo menos 13 anos.",
      description: "Aceito os Termos de Uso e confirmo ter pelo menos 13 anos.",
      termsLink: "Termos de Uso",
      conditionsLink: "Política de Privacidade",
      descriptionPrefix: "Leia os",
      descriptionAnd: "e a",
      descriptionSuffix: ".",
      validation: {
        required:
          "Aceite os Termos de Uso e confirme ter pelo menos 13 anos para continuar.",
      },
    },
    referralCode: {
      label: "Código de indicação (opcional)",
      description:
        "Recebeu um código de alguém? Essa pessoa ganha quando você faz uma assinatura.",
      placeholder: "Digite o código",
      labelPrefilled: "Código de indicação",
      subscriptionBonus:
        "+{{credits}} créditos de bônus na sua primeira assinatura.",
      descriptionPrefilled:
        "Quem te indicou ganha recompensa quando você cria sua conta.",
      validation: {
        invalid:
          "Esse código de indicação não existe ou não está mais ativo. Corrija ou limpe o campo.",
      },
    },
    supportedSkillId: {
      label: "Apoiar um criador",
      description:
        "Seu cadastro apoia quem criou esta skill com um bônus de +{{skillBonus}} nas suas assinaturas.",
      selectorTitle: "Apoiar um criador",
      selectorDescription:
        "Você favoritou skills de criadores independentes. Escolha um para apoiar: ele recebe +{{skillBonus}} das suas assinaturas. Você pode mudar quando quiser.",
      selectorNone: "Nenhum (pular)",
    },
    localFavorites: {
      label: "Favoritos locais",
    },
  },

  footer: {
    alreadyHaveAccount: "Já tem conta? Entrar",
  },
  errors: {
    title: "Erro no cadastro",
    validation: {
      title: "Erro de validação",
      description: "Confira os dados informados e tente novamente",
    },
    unauthorized: {
      title: "Não autorizado",
      description: "Autenticação obrigatória",
    },
    server: {
      title: "Erro do servidor",
      description: "Ocorreu um erro interno no servidor",
    },
    unknown: {
      title: "Erro desconhecido",
      description: "Ocorreu um erro inesperado",
    },
    conflict: {
      title: "Conta já existe",
      description: "Já existe uma conta com este e-mail",
      detail: "Já existe uma conta com este e-mail. Use a opção Entrar.",
    },
    disposableEmail: {
      title: "E-mail permanente obrigatório",
      detail:
        "Endereços temporários não podem criar conta. Use um e-mail permanente.",
    },
    userNotFound: "Nenhuma conta encontrada para {{email}}",
    forbidden: {
      title: "Acesso negado",
      description: "Acesso negado",
    },
    network: {
      title: "Erro de rede",
      description: "Ocorreu um erro de rede",
    },
    notFound: {
      title: "Não encontrado",
      description: "Recurso não encontrado",
    },
    unsaved: {
      title: "Alterações não salvas",
      description: "Você tem alterações não salvas",
    },
    autoLoginFailed:
      "Conta criada, mas não conseguimos entrar automaticamente. Entre usando sua nova senha.",
    internal: {
      title: "Falha ao criar conta para {{email}}: {{error}}",
      description: "Ocorreu um erro interno",
    },
  },
  emailCheck: {
    title: "Verificação de disponibilidade de e-mail",
    description: "Verifica se o e-mail está disponível para cadastro",
    tag: "Verificação de e-mail",
    fields: {
      email: {
        label: "E-mail",
        description: "E-mail a verificar",
        placeholder: "Digite o endereço de e-mail",
        validation: {
          invalid: "Formato de e-mail inválido",
        },
      },
    },
    response: {
      title: "Resposta da verificação de e-mail",
      description: "Resultado da disponibilidade do e-mail",
      available: "E-mail disponível",
      message: "Mensagem de disponibilidade",
    },
    errors: {
      validation: {
        title: "E-mail inválido",
        description: "Informe um endereço de e-mail válido",
      },
      internal: {
        title: "Não foi possível verificar {{email}}: {{error}}",
        description: "Erro ao verificar a disponibilidade do e-mail",
      },
      unknown: {
        title: "Erro desconhecido",
        description: "Ocorreu um erro inesperado",
      },
      conflict: {
        title: "E-mail já cadastrado",
        description: "Este e-mail já está em uso",
      },
      forbidden: {
        title: "Acesso negado",
        description: "Você não tem permissão para verificar este e-mail",
      },
      network: {
        title: "Erro de rede",
        description: "Ocorreu um erro de rede ao verificar o e-mail",
      },
      notFound: {
        title: "Serviço não encontrado",
        description: "O serviço de verificação de e-mail não está disponível",
      },
      unauthorized: {
        title: "Não autorizado",
        description: "Autenticação obrigatória para verificar e-mail",
      },
      unsaved: {
        title: "Alterações não salvas",
        description: "Você tem alterações não salvas",
      },
    },
    success: {
      title: "Verificação concluída",
      description: "Disponibilidade do e-mail verificada com sucesso",
    },
  },
  post: {
    title: "Criar conta",
    description: "Endpoint de cadastro",
    form: {
      title: "Configuração do cadastro",
      description: "Configure os parâmetros do cadastro",
    },
    response: {
      title: "Resposta",
      description: "Dados de resposta do cadastro",
      success: "Cadastro concluído",
      message: "Mensagem de status",
      userId: "ID do usuário",
      nextSteps: "Próximos passos",
    },
    errors: {
      unauthorized: {
        title: "Não autorizado",
        description: "Autenticação obrigatória",
      },
      validation: {
        title: "Erro de validação",
        description: "Parâmetros de solicitação inválidos",
      },
      server: {
        title: "Erro do servidor",
        description: "Ocorreu um erro interno no servidor",
      },
      unknown: {
        title: "Erro desconhecido",
        description: "Ocorreu um erro desconhecido",
      },
      network: {
        title: "Erro de rede",
        description: "Ocorreu um erro de rede",
      },
      forbidden: {
        title: "Acesso negado",
        description: "Acesso proibido",
      },
      notFound: {
        title: "Não encontrado",
        description: "Recurso não encontrado",
      },
      conflict: {
        title: "Conflito",
        description: "Ocorreu um conflito de dados",
      },
      unsaved: {
        title: "Alterações não salvas",
        description: "Você tem alterações não salvas",
      },
    },
    success: {
      title: "Sucesso",
      description: "Operação concluída com sucesso",
      processing: "Cadastro processado com sucesso",
    },
  },
  response: {
    title: "Resposta",
    description: "Dados de resposta do cadastro",
    success: "Cadastro concluído",
    message: "Mensagem de status",
    user: {
      id: "ID do usuário",
      email: "E-mail",
      firstName: "Nome",
      lastName: "Sobrenome",
      privateName: "Nome privado",
      publicName: "Nome público",
      imageUrl: "URL da foto de perfil",
      verificationRequired: "Verificação obrigatória",
    },
    verificationInfo: {
      title: "Verificação de e-mail",
      description: "Detalhes sobre o processo de verificação de e-mail",
      emailSent: "E-mail enviado",
      expiresAt: "Verificação expira em",
      checkSpamFolder: "Confira a pasta de spam",
    },
    nextSteps: "Próximos passos",
  },
  success: {
    title: "Confira sua caixa de entrada",
    description: "Digite o código enviado por e-mail.",
  },
  email: {
    subject:
      "Sua conta grátis do {{appName}} está ativa. Pergunte à IA que não foge do assunto.",
    previewText:
      "Olá {{privateName}}, sua conta está pronta. Modelos sem censura, código aberto, além de Claude, GPT, Gemini e DeepSeek ({{modelCount}} no total). Grátis, sem cartão.",
    headline: "Sua conta grátis está ativa. Sem sermão.",
    greeting: "Olá {{privateName}},",
    intro:
      "Perguntas desconfortáveis, opiniões polêmicas, temas tabu que ninguém diz em público: no {{appName}} você decide sobre o que falar. Escolha entre modelos sem censura, código aberto, além de Claude, GPT, Gemini e DeepSeek em uma só conta.",
    models: {
      title: "{{modelCount}} modelos de IA em três categorias",
      selection: "Uma seleção dos modelos disponíveis:",
      uncensoredDesc:
        "Modelos que respondem a perguntas delicadas em vez de desviar.",
      openDesc: "Modelos com pesos disponíveis publicamente.",
      mainstreamDesc: "Modelos de fornecedores conhecidos.",
      mainstream: "Mainstream",
      open: "Open Source",
      uncensored: "Sem censura",
    },
    free: {
      title: "O que sua conta grátis oferece:",
      credits:
        "Até {{freeCreditsSignedIn}} créditos gratuitos por mês com uma conta verificada, ou até {{freeCreditsMax}} com o bônus da newsletter.",
      allModels: "Acesso a todos os {{modelCount}} modelos de IA",
      uncensored:
        "Modelos de IA sem censura para discussões críticas, perguntas polêmicas e temas tabu",
      chatModes:
        "Quatro modos de chat: Privado, Anônimo, Compartilhado e Público",
      noCard: "Sem cartão de crédito para o uso gratuito",
    },
    newsletter: {
      joinedWithBonus:
        "Você já recebe a newsletter: {{newsletterBonus}} créditos extras por mês enquanto mantiver a inscrição.",
      joined: "Você já recebe a newsletter que marcou no cadastro.",
      leave: "Cancelar inscrição",
    },
    verify: {
      note: "Abra o link que enviamos por e-mail e confira os créditos disponíveis.",
      cta: "Confirmar meu e-mail",
    },
    ctaButton: "Começar a conversar",
    upgrade: {
      title: "Mais créditos para usar a IA",
      desc: "As assinaturas começam em {{subscriptionPrice}} por mês, com {{subscriptionCredits}} créditos. Como assinante, você pode adicionar pacotes de créditos que nunca expiram.",
      cta: "Ver assinaturas",
    },
    signoff: "Boas conversas,\nEquipe {{appName}}",
    psTitle: "Suas conversas no modo anônimo",
    ps: "No modo anônimo, suas conversas ficam só no seu dispositivo. Não as guardamos em nossos servidores (mídias geradas são guardadas temporariamente por motivos técnicos). Para responder, suas mensagens ainda chegam ao modelo de IA escolhido e ao provedor dele.",
  },
  emailTemplates: {
    welcome: {
      name: "E-mail de boas-vindas do cadastro",
      description:
        "E-mail de boas-vindas enviado aos usuários após concluir o cadastro",
      category: "Autenticação",
      preview: {
        privateName: {
          label: "Nome privado",
          description: "Nome privado do usuário",
        },
        userId: {
          label: "ID do usuário",
          description: "Identificador único do usuário",
        },
        leadId: {
          label: "ID do lead",
          description: "Identificador de lead do usuário",
        },
      },
    },
  },
};
