import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  // Main user profile routes
  get: {
    title: "Consultar perfil do usuário",
    titleShort: "Meu perfil",
    description: "Consulte os dados do perfil atual",
    response: {
      title: "Resposta do perfil do usuário",
      description: "Dados atuais do perfil",
      id: "ID do usuário",
      leadId: "ID do lead",
      isPublic: "Perfil público",
      email: "Endereço de e-mail",
      privateName: "Nome privado",
      publicName: "Nome público",
      locale: "Idioma e região",
      isActive: "Status de ativação",
      emailVerified: "E-mail verificado",
      emailConfirmationDeferred: "Confirmação do e-mail ainda não necessária",
      pendingEmail: "E-mail pendente",
      requireTwoFactor: "Autenticação em dois fatores obrigatória",
      marketingConsent: "Consentimento para receber ofertas",
      userRoles: "Funções do usuário",
      roles: "Funções",
      createdAt: "Criado em",
      updatedAt: "Atualizado em",
      stripeCustomerId: "ID do cliente no Stripe",
      bio: "Bio",
      websiteUrl: "Site",
      twitterUrl: "X / Twitter",
      youtubeUrl: "YouTube",
      instagramUrl: "Instagram",
      tiktokUrl: "TikTok",
      githubUrl: "GitHub",
      facebookUrl: "Facebook",
      discordUrl: "Discord",
      tribeUrl: "Tribe",
      rumbleUrl: "Rumble",
      odyseeUrl: "Odysee",
      nostrUrl: "Nostr",
      gabUrl: "Gab",
      creatorSlug: "Identificador do perfil",
      creatorAccentColor: "Cor de destaque",
      creatorHeaderImageUrl: "Imagem de capa",
      avatarUrl: "Avatar",
      user: {
        title: "Dados do usuário",
        description: "Detalhes do perfil",
      },
    },
    errors: {
      validation: {
        title: "Erro de validação",
        description: "Parâmetros de solicitação inválidos",
      },
      guest:
        "Ninguém entrou na conta: é um visitante, e visitantes não têm perfil. Ele passa a existir ao entrar ou criar uma conta.",
      unauthorized: {
        title: "Acesso restrito",
        description: "Entre na sua conta para continuar",
      },
      forbidden: {
        title: "Sem permissão",
        description: "Acesso negado",
      },
      notFound: {
        title: "Não encontrado",
        description: "Perfil de usuário não encontrado",
        detail: "Não encontramos seu perfil (usuário {{userId}})",
      },
      conflict: {
        title: "Conflito",
        description: "Os dados entraram em conflito",
      },
      network: {
        title: "Erro de rede",
        description: "A conexão com a rede falhou",
      },
      unsavedChanges: {
        title: "Alterações não salvas",
        description: "Você tem alterações não salvas",
      },
      internal: {
        title: "Erro interno",
        description: "Ocorreu um erro interno no servidor",
        detail:
          "Não foi possível carregar seu perfil (usuário {{userId}}). Erro: {{error}}",
      },
      unknown: {
        title: "Erro desconhecido",
        description: "Ocorreu um erro desconhecido",
      },
    },
    success: {
      title: "Sucesso",
      description: "Perfil carregado",
    },
  },
  update: {
    title: "Atualizar perfil do usuário",
    titleShort: "Atualizar perfil",
    description: "Edite os dados do perfil atual",
    groups: {
      basicInfo: {
        title: "Dados básicos",
        description: "Atualize os dados básicos do seu perfil",
      },
      profileDetails: {
        title: "Detalhes do perfil",
        description: "Gerencie os dados e as configurações do seu perfil",
      },
      privacySettings: {
        title: "Configurações de privacidade",
        description: "Escolha quem pode ver os dados do seu perfil",
      },
      profileInfo: {
        title: "Perfil de criador",
        description:
          "Bio, redes sociais e identidade visual das suas páginas de habilidades",
      },
    },
    fields: {
      email: {
        label: "Endereço de e-mail",
        description:
          "Você usa este e-mail para entrar. Para ativar um novo endereço, clique no link que enviarmos para ele.",
        placeholder: "Digite seu e-mail",
        help: "Enviamos avisos e mensagens da conta para este e-mail",
        validation: {
          invalid: "Digite um endereço de e-mail válido",
        },
      },
      currentPassword: {
        label: "Senha atual",
        description:
          "Para termos certeza de que é você quem está trocando o e-mail.",
        placeholder: "Sua senha atual",
      },
      privateName: {
        label: "Nome privado",
        description: "Nome que você usa em particular",
        placeholder: "Digite seu nome privado",
        help: "Usamos esse nome internamente e em mensagens privadas",
        validation: {
          minLength: "O nome privado precisa ter pelo menos 2 caracteres",
          maxLength: "O nome privado pode ter até 50 caracteres",
        },
      },
      publicName: {
        label: "Nome público",
        description: "Nome que aparece no seu perfil público",
        placeholder: "Digite seu nome público",
        help: "Outros usuários podem ver seu nome público",
        validation: {
          minLength: "O nome público precisa ter pelo menos 2 caracteres",
          maxLength: "O nome público pode ter até 50 caracteres",
        },
      },
      imageUrl: {
        label: "Foto do perfil",
        description: "URL da sua foto de perfil",
        placeholder: "Digite a URL da imagem",
        help: "Informe a URL da imagem que você quer usar como foto de perfil",
        validation: {
          invalid: "Informe uma URL de imagem válida",
        },
      },
      company: {
        label: "Empresa",
        description: "Nome da sua empresa",
        placeholder: "Digite o nome da sua empresa",
        help: "O nome da sua empresa aparece no perfil",
        validation: {
          maxLength: "O nome da empresa pode ter até 100 caracteres",
        },
      },
      visibility: {
        label: "Visibilidade do perfil",
        description: "Quem pode ver seu perfil",
        placeholder: "Escolha quem pode ver seu perfil",
        help: "Escolha quem vê seu perfil: todo mundo, só você ou só seus contatos",
      },
      marketingConsent: {
        label: "Assinar a newsletter",
        description:
          "Receba novidades sobre modelos e recursos de vez em quando. Só o que importa, sem spam.",
        placeholder: "Ativar e-mails promocionais",
        help: "Escolha se quer receber ofertas e outros e-mails promocionais",
      },
      bio: {
        label: "Bio",
        description: "Uma breve apresentação sobre você",
        placeholder: "Conte um pouco sobre você...",
        help: "Escreva uma breve apresentação para exibir no seu perfil",
        validation: {
          maxLength: "A bio pode ter até 500 caracteres",
        },
      },
      websiteUrl: {
        label: "Site",
        description: "Site pessoal ou da sua empresa",
        placeholder: "https://yoursite.com",
      },
      twitterUrl: {
        label: "X / Twitter",
        description: "URL do seu perfil no X (Twitter)",
        placeholder: "https://x.com/yourhandle",
      },
      youtubeUrl: {
        label: "YouTube",
        description: "URL do seu canal no YouTube",
        placeholder: "https://youtube.com/@yourchannel",
      },
      instagramUrl: {
        label: "Instagram",
        description: "URL do seu perfil no Instagram",
        placeholder: "https://instagram.com/yourhandle",
      },
      tiktokUrl: {
        label: "TikTok",
        description: "URL do seu perfil no TikTok",
        placeholder: "https://tiktok.com/@yourhandle",
      },
      githubUrl: {
        label: "GitHub",
        description: "URL do seu perfil no GitHub",
        placeholder: "https://github.com/yourusername",
      },
      facebookUrl: {
        label: "Facebook",
        description: "URL da sua página ou do seu perfil no Facebook",
        placeholder: "https://facebook.com/yourpage",
      },
      discordUrl: {
        label: "Discord",
        description: "Link do seu servidor ou perfil no Discord",
        placeholder: "https://discord.gg/yourserver",
      },
      tribeUrl: {
        label: "Tribe",
        description: "URL da sua comunidade no Tribe",
        placeholder: "https://yourcommunity.tribe.so",
      },
      rumbleUrl: {
        label: "Rumble",
        description: "URL do seu canal no Rumble",
        placeholder: "https://rumble.com/c/yourchannel",
      },
      odyseeUrl: {
        label: "Odysee",
        description: "URL do seu canal no Odysee",
        placeholder: "https://odysee.com/@yourchannel",
      },
      nostrUrl: {
        label: "Nostr",
        description: "Seu perfil no Nostr ou endereço npub",
        placeholder: "https://primal.net/p/npub1...",
      },
      gabUrl: {
        label: "Gab",
        description: "URL do seu perfil no Gab",
        placeholder: "https://gab.com/yourhandle",
      },
      creatorSlug: {
        label: "URL do perfil",
        description:
          "Identificador personalizado que aparece no seu link público",
        placeholder: "jane-doe",
        validation: {
          invalid: "Use apenas letras minúsculas, números e hífens",
        },
      },
      creatorAccentColor: {
        label: "Cor de destaque",
        description:
          "Cor hexadecimal da identidade visual da sua página de habilidades (opcional)",
        placeholder: "#7c3aed",
      },
      creatorHeaderImageUrl: {
        label: "Imagem de capa",
        description: "URL da imagem de capa da sua página de habilidades",
        placeholder: "https://yoursite.com/banner.jpg",
      },
    },
    response: {
      title: "Perfil atualizado",
      description: "Dados atualizados do perfil",
      success: "Atualização concluída",
      message: "Seu perfil foi atualizado",
      id: "ID do usuário",
      leadId: "ID do lead",
      isPublic: "Perfil público",
      email: "Endereço de e-mail",
      privateName: "Nome privado",
      publicName: "Nome público",
      locale: "Idioma e região",
      isActive: "Status de ativação",
      emailVerified: "E-mail verificado",
      pendingEmail: "E-mail pendente",
      emailChangePending:
        "Falta só um passo. Clique no link que enviamos para {{email}} para concluir a troca. Até lá, continue entrando com {{current}}.",
      requireTwoFactor: "Autenticação em dois fatores obrigatória",
      marketingConsent: "Consentimento para receber ofertas",
      userRoles: "Funções do usuário",
      createdAt: "Criado em",
      updatedAt: "Atualizado em",
      stripeCustomerId: "ID do cliente no Stripe",
      bio: "Bio",
      websiteUrl: "Site",
      twitterUrl: "X / Twitter",
      youtubeUrl: "YouTube",
      instagramUrl: "Instagram",
      tiktokUrl: "TikTok",
      githubUrl: "GitHub",
      facebookUrl: "Facebook",
      discordUrl: "Discord",
      tribeUrl: "Tribe",
      rumbleUrl: "Rumble",
      odyseeUrl: "Odysee",
      nostrUrl: "Nostr",
      gabUrl: "Gab",
      creatorSlug: "Identificador do perfil",
      creatorAccentColor: "Cor de destaque",
      creatorHeaderImageUrl: "Imagem de capa",
      user: "Dados atualizados do usuário",
      changesSummary: {
        title: "Resumo das alterações",
        description: "Resumo do que mudou no seu perfil",
        totalChanges: "Total de alterações",
        changedFields: "Campos alterados",
        verificationRequired: "Verificação obrigatória",
        lastUpdated: "Última atualização",
      },
      nextSteps: "Próximos passos",
    },
    errors: {
      validation: {
        title: "Erro de validação",
        description: "Parâmetros de solicitação inválidos",
        currentPasswordRequired: "Digite sua senha atual para trocar o e-mail.",
        currentPasswordIncorrect:
          "Senha incorreta. Seu e-mail continua o mesmo.",
        disposableEmail:
          "Use um endereço de e-mail permanente. Endereços descartáveis não são aceitos.",
      },
      unauthorized: {
        title: "Acesso restrito",
        description: "Entre na sua conta para continuar",
      },
      forbidden: {
        title: "Sem permissão",
        description: "Acesso negado",
      },
      notFound: {
        title: "Não encontrado",
        description: "Perfil de usuário não encontrado",
        detail:
          "Não encontramos o perfil que você quer atualizar (usuário {{userId}})",
      },
      conflict: {
        title: "Conflito",
        description: "Os dados entraram em conflito",
        creatorSlugTaken:
          "Alguém já usa esse identificador de criador. Escolha outro.",
      },
      network: {
        title: "Erro de rede",
        description: "A conexão com a rede falhou",
      },
      unsavedChanges: {
        title: "Alterações não salvas",
        description: "Você tem alterações não salvas",
      },
      internal: {
        title: "Erro interno",
        description: "Ocorreu um erro interno no servidor",
        detail:
          "Não foi possível salvar seu perfil (usuário {{userId}}). Erro: {{error}}",
      },
      unknown: {
        title: "Erro desconhecido",
        description: "Ocorreu um erro desconhecido",
      },
    },
    success: {
      title: "Sucesso",
      description: "Perfil atualizado",
      nextSteps: "Próximos passos sugeridos após a atualização do perfil",
    },
  },
  delete: {
    title: "Excluir conta de usuário",
    titleShort: "Excluir conta",
    description: "Exclua sua conta de forma permanente",
    response: {
      title: "Status da exclusão",
      description: "Confirmação de exclusão da conta",
    },
    errors: {
      validation: {
        title: "Erro de validação",
        description: "Parâmetros de solicitação inválidos",
      },
      unauthorized: {
        title: "Acesso restrito",
        description: "Entre na sua conta para continuar",
      },
      forbidden: {
        title: "Sem permissão",
        description: "Acesso negado",
      },
      notFound: {
        title: "Não encontrado",
        description: "Conta de usuário não encontrada",
        detail:
          "Não encontramos a conta que você quer excluir (usuário {{userId}})",
      },
      conflict: {
        title: "Conflito",
        description: "Os dados entraram em conflito",
      },
      network: {
        title: "Erro de rede",
        description: "A conexão com a rede falhou",
      },
      unsavedChanges: {
        title: "Alterações não salvas",
        description: "Você tem alterações não salvas",
      },
      billingCancelFailed:
        "Não conseguimos cancelar sua assinatura. Mantivemos sua conta para evitar que você continue recebendo cobranças após a exclusão. Tente de novo ou cancele a cobrança em Assinatura primeiro.",
      internal: {
        title: "Erro interno",
        description: "Ocorreu um erro interno no servidor",
        detail:
          "Não foi possível excluir sua conta (usuário {{userId}}). Erro: {{error}}",
        retry:
          "Não foi possível excluir sua conta. Tente novamente. Se o problema persistir, fale com o suporte.",
      },
      unknown: {
        title: "Erro desconhecido",
        description: "Ocorreu um erro desconhecido",
      },
    },
    success: {
      title: "Sucesso",
      description: "Conta excluída",
    },
  },
  put: {
    response: {
      changedFields: {
        item: "Campo alterado",
      },
    },
  },
  category: "Perfil do usuário",
  tag: "Perfil do usuário",
  tags: {
    profile: "perfil",
    user: "usuário",
    account: "conta",
  },

  widget: {
    newsletter: {
      title: "Newsletter",
      subtitle:
        "Novidades por e-mail e {{bonusCredits}} créditos extras grátis por mês",
      subtitleNeutral:
        "Receba por e-mail as novidades sobre modelos e lançamentos",
    },
    loadState: {
      loading: "Carregando...",
      profileFailed: "Não foi possível carregar seu perfil.",
      creditsFailed:
        "Não deu para carregar o saldo. Toque para tentar de novo.",
      retry: "Tentar novamente",
    },
    save: "Salvar perfil",
    saving: "Salvando...",
    editProfile: "Editar perfil",
    changePhoto: "Trocar foto",
    cancelEdit: "Cancelar",
    memberSince: "Membro desde",
    stats: {
      plan: "Plano",
      credits: "Créditos",
      member: "Membro desde",
    },
    profileCard: {
      title: "Perfil de criador",
      description: "Como você aparece na plataforma",
    },
    socialCard: {
      title: "Redes sociais",
      description: "Adicione links para suas redes",
    },
    emailCard: {
      title: "Sua lista de e-mails",
      description:
        "Receba inscrições pelo seu perfil e pelas suas habilidades. A lista é sua, sem intermediários.",
      manage: "Gerenciar",
    },
    previewCard: {
      title: "Seu perfil público",
      description: "Como os outros veem você",
    },
    noPreview: "Preencha seu perfil para ver a prévia",
    noSocials: "Você ainda não adicionou links de redes sociais",
    viewPublicProfile: "Ver perfil público",
    profileUrl: "Seu link",
    emailDeliveryFailed: {
      title: "Falha na entrega do e-mail",
      description:
        "Sua caixa de entrada recusou a mensagem enviada para {{email}}. Atualize seu endereço para receber nossos e-mails.",
    },
    verifyNudge: {
      title: "Confirme seu e-mail",
      description:
        "Enviamos um link para {{email}}. Você já pode usar o chat. Confirme o endereço para poder recuperar sua conta se precisar.",
      action: "Reenviar link",
    },
    pendingEmail: {
      title: "Falta confirmar a troca de e-mail",
      description:
        "Clique no link que enviamos para {{email}}. Até lá, entre com {{current}}. Salve de novo para reenviar o link ou salve seu endereço atual para cancelar.",
    },
    slugWarning:
      "Ao mudar esta URL, os links antigos para seu perfil deixam de funcionar.",
    bioPreview: "Prévia",
    bioEdit: "Editar",
    skills: {
      title: "Minhas habilidades",
      chat: "Conversar agora",
      add: "Adicionar à sua coleção",
      public: "Comunidade",
      showLess: "Mostrar menos",
      hubSubtitle: "Publicações: {{count}}",
    },
    appearance: {
      title: "Aparência",
      sectionHint: "Ajuste a aparência e a leitura do app.",
      theme: "Tema",
      themeHint:
        "Escolha claro, escuro ou siga o dispositivo. Vale para todo o app.",
      light: "Claro",
      dark: "Escuro",
      system: "Sistema",
      language: "Idioma",
      languageHint: "Idioma da interface e do conteúdo.",
    },
    chatPrefs: {
      title: "Chat",
      sectionHint: "Ajuste o funcionamento do assistente.",
      searchProvider: "Busca na web",
      searchProviderHint: "Escolha o buscador que responde às suas pesquisas.",
      automation: "Automação em segundo plano",
      automationHint: "Deixe a IA trabalhar enquanto você estiver fora.",
      on: "Ativada",
      off: "Desativada",
    },
    nav: {
      logoutHint: "Sair da conta neste dispositivo",
      logout: "Sair",
      back: "Voltar",
    },
    sections: {
      account: "Conta",
      accountHint: "Plano, cobrança, segurança e seus dados.",
      billingHint: "Plano, créditos e endereços salvos.",
      security: "Segurança",
      securityHint: "Proteja o acesso à sua conta.",
      data: "Dados e privacidade",
      dataHint: "Você decide o que fazer com seus dados.",
      cloudSync: "Sincronização na nuvem",
      cloudSyncHint: "Sincronize suas conversas com sua própria instalação",
      creatorHint: "Aumente seu público e sua renda.",
      basics: "Dados básicos",
      basicsHint: "Seu nome, e-mail de acesso e novidades.",
      subscription: "Assinatura",
      subscriptionHint: "Assine para receber créditos todo mês.",
      manageSubscription: "Gerenciar",
      noSubscription: "Plano grátis",
      upgrade: "Mudar de plano",
      addresses: "Endereços de cobrança",
      addressCount: "{{count}} no cadastro",
      addAddress: "Adicionar endereço",
      manageAddresses: "Gerenciar",
      noAddresses: "Nenhum endereço salvo",
      billing: "Cobrança",
      delivery: "Entrega",
      edit: "Editar",
      credits: "Créditos",
      creditsAvailable: "disponíveis",
      password: "Senha",
      passwordHint: "Alterar sua senha",
      sessions: "Sessões ativas",
      emailVerification: "Verificação de e-mail",
      emailVerifiedHint: "Seu e-mail está confirmado",
      emailUnverifiedHint: "Confirme seu endereço. Toque para reenviar o link.",
      verified: "Verificado",
      unverified: "Não verificado",
      twoFactor: "Autenticação em dois fatores",
      twoFactorHint: "Solicite um código do app ao entrar",
      on: "Ativada",
      off: "Desativada",
      sessionsHint: "Veja os dispositivos conectados e encerre as sessões",
      apiKeys: "Chaves de API",
      apiKeysHint:
        "{{modelCount}} modelos de chat no seu código, no Codex ou no Claude Code",
      exportData: "Exportar meus dados",
      exportDataHint: "Baixe uma cópia de todos os dados que temos sobre você",
      importChats: "Importar conversas do ChatGPT e do Claude",
      importChatsHint: "Traga seu histórico e continue a conversa sem censura.",
      creator: "Criador",
      referral: "Programa de indicações",
      referralHint: "Ganhe a cada pagamento de quem você indicar",
    },
    deleteAccount: {
      dangerZone: "Zona de risco",
      dangerDescription:
        "Você perde de vez o perfil, as conversas, as habilidades, os arquivos e os créditos.",
      button: "Excluir conta",
      confirmTitle: "Exclua sua conta de forma permanente",
      confirmDescription:
        "A exclusão é definitiva. Não dá para recuperar sua conta nem os dados associados.",
      confirmLabel: 'Digite "DELETE" para confirmar',
      confirmPlaceholder: "DELETE",
      confirmButton: "Excluir minha conta para sempre",
      cancelButton: "Cancelar",
      whatGetsDeleted: "O que será excluído:",
      items: {
        profile: "Seu perfil e todas as configurações",
        chats: "Histórico completo e todas as conversas",
        skills: "Todas as habilidades personalizadas e suas configurações",
        files: "Todos os arquivos e memórias do Cortex",
        subscriptions: "Assinaturas ativas",
        credits: "Créditos restantes",
      },
      deleting: "Excluindo...",
      success: "Conta excluída. Redirecionando...",
    },
  },

  // Sub-routes
  avatar: {
    category: "Perfil do usuário",

    tag: "avatar",
    errors: {
      user_not_found: "Usuário não encontrado",
      failed_to_upload_avatar: "Não foi possível enviar a foto do perfil",
      failed_to_delete_avatar: "Não foi possível excluir a foto do perfil",
      invalid_file_type: "Tipo de arquivo inválido",
      file_too_large: "Arquivo grande demais",
    },
    debug: {
      uploadingUserAvatar: "Enviando foto do perfil",
      errorUploadingUserAvatar: "Erro ao enviar a foto do perfil",
      deletingUserAvatar: "Excluindo foto do perfil",
      errorDeletingUserAvatar: "Erro ao excluir a foto do perfil",
    },
    success: {
      uploaded: "Foto do perfil enviada",
      deleted: "Foto do perfil excluída",
      nextSteps: {
        visible: "Sua foto já aparece no perfil",
        update:
          "Você pode trocá-la a qualquer momento nas configurações do perfil",
        default: "Seu perfil agora mostra a imagem padrão",
        uploadNew:
          "Você pode enviar outra foto a qualquer momento nas configurações do perfil",
      },
    },
    upload: {
      title: "Enviar foto do perfil",
      description: "Envie uma imagem para seu perfil",
      groups: {
        fileUpload: {
          title: "Envio de arquivo",
          description: "Selecione e envie sua foto do perfil",
        },
      },
      fields: {
        file: {
          label: "Foto do perfil",
          description: "Selecione um arquivo de imagem para usar no perfil",
          placeholder: "Escolha um arquivo de imagem...",
          help: "Envie uma imagem em JPG, PNG ou GIF de até 5 MB",
          validation: {
            maxSize: "O arquivo precisa ter menos de 5 MB",
            imageOnly: "Use apenas arquivos de imagem",
            unsupportedFormat:
              "Formato de imagem incompatível. Use JPEG, PNG, WebP ou GIF.",
          },
        },
      },
      response: {
        title: "Resposta do envio",
        label: "Resultado do envio",
        description: "Resposta do envio da foto do perfil",
        success: "Envio concluído",
        message: "Sua foto do perfil foi enviada",
        avatarUrl: "URL da foto do perfil",
        uploadTime: "Horário do envio",
        nextSteps: {
          item: "Próximo passo",
        },
      },
      errors: {
        validation: {
          title: "Erro de validação",
          description: "O arquivo enviado é inválido ou está corrompido",
        },
        unauthorized: {
          title: "Acesso restrito",
          description: "Entre na sua conta para enviar uma foto de perfil",
        },
        server: {
          title: "Erro no servidor",
          description: "Não foi possível processar o envio da foto do perfil",
        },
        internal: {
          title: "Erro interno",
          description: "Ocorreu um erro interno no servidor",
        },
        unknown: {
          title: "Erro desconhecido",
          description: "Ocorreu um erro inesperado durante o envio",
        },
        network: {
          title: "Erro de rede",
          description: "A conexão com a rede falhou durante o envio",
        },
        forbidden: {
          title: "Sem permissão",
          description: "Você não tem permissão para enviar uma foto de perfil",
        },
        notFound: {
          title: "Não encontrado",
          description: "Não encontramos o recurso solicitado",
        },
        unsaved: {
          title: "Alterações não salvas",
          description: "Você tem alterações não salvas",
        },
        conflict: {
          title: "Conflito",
          description: "Ocorreu um conflito durante o envio",
        },
      },
      success: {
        title: "Foto do perfil enviada",
        description: "Sua foto do perfil foi enviada",
      },
    },
    delete: {
      title: "Excluir foto do perfil",
      description: "Remova a foto atual do perfil",
      response: {
        title: "Resposta da exclusão",
        label: "Resultado da exclusão",
        description: "Resposta da exclusão da foto do perfil",
        success: "Exclusão concluída",
        message: "Sua foto do perfil foi excluída",
        nextSteps: {
          item: "Próximo passo",
        },
      },
      errors: {
        validation: {
          title: "Erro de validação",
          description: "A solicitação para excluir a foto do perfil é inválida",
        },
        unauthorized: {
          title: "Acesso restrito",
          description: "Entre na sua conta para excluir sua foto de perfil",
        },
        server: {
          title: "Erro no servidor",
          description: "Não foi possível excluir a foto do perfil",
        },
        internal: {
          title: "Erro interno",
          description: "Ocorreu um erro interno no servidor",
        },
        unknown: {
          title: "Erro desconhecido",
          description: "Ocorreu um erro inesperado durante a exclusão",
        },
        network: {
          title: "Erro de rede",
          description: "A conexão com a rede falhou durante a exclusão",
        },
        forbidden: {
          title: "Sem permissão",
          description:
            "Você não tem permissão para excluir esta foto de perfil",
        },
        notFound: {
          title: "Não encontrado",
          description: "Não encontramos a foto de perfil que você quer excluir",
        },
        unsaved: {
          title: "Alterações não salvas",
          description: "Você tem alterações não salvas",
        },
        conflict: {
          title: "Conflito",
          description: "Ocorreu um conflito durante a exclusão",
        },
      },
      success: {
        title: "Foto do perfil excluída",
        description: "Sua foto do perfil foi removida",
      },
    },
  },
  password: {
    category: "Perfil do usuário",

    title: "Alterar senha",
    description: "Troque a senha da sua conta com segurança",
    tag: "password-change",
    debug: {
      updatingPassword: "Atualizando senha",
      errorUpdatingPassword: "Erro ao atualizar a senha",
      settingPassword: "Definindo senha",
      errorSettingPassword: "Erro ao definir a senha",
    },
    groups: {
      currentCredentials: {
        title: "Senha atual",
        description: "Confirme sua senha atual para continuar",
      },
      newCredentials: {
        title: "Nova senha",
        description: "Escolha uma nova senha forte para sua conta",
      },
    },
    currentPassword: {
      label: "Senha atual",
      description: "Digite sua senha atual",
      placeholder: "Digite a senha atual",
      help: "Digite sua senha atual para confirmar sua identidade antes de trocá-la",
    },
    newPassword: {
      label: "Nova senha",
      description: "Digite sua nova senha (pelo menos 8 caracteres)",
      placeholder: "Digite a nova senha",
      help: "Escolha uma senha forte com pelo menos 8 caracteres, incluindo letras, números e símbolos",
    },
    confirmPassword: {
      label: "Confirmar senha",
      description: "Confirme sua nova senha",
      placeholder: "Confirme a nova senha",
      help: "Digite a nova senha de novo para conferir se está correta",
    },
    twoFactorCode: {
      label: "Código de autenticação em dois fatores",
      description:
        "Digite o código se você tiver ativado a autenticação em dois fatores",
      placeholder: "Digite o código de 2FA",
    },
    response: {
      title: "Resposta da alteração de senha",
      description: "Resposta à solicitação de troca de senha",
      success: "Senha alterada",
      message: "Mensagem de status",
      securityTip: "Dica de segurança",
      nextSteps: {
        item: "Próximos passos",
      },
    },
    validation: {
      currentPassword: {
        minLength: "A senha atual precisa ter pelo menos 8 caracteres",
      },
      newPassword: {
        minLength: "A nova senha precisa ter pelo menos 8 caracteres",
      },
      confirmPassword: {
        minLength: "A confirmação da senha precisa ter pelo menos 8 caracteres",
      },
      passwords: {
        mismatch: "As senhas não coincidem",
      },
    },
    errors: {
      passwords_do_not_match: "As senhas não coincidem",
      user_not_found: "Usuário não encontrado",
      incorrect_password: "Senha incorreta",
      update_failed: "Não foi possível atualizar a senha",
      token_creation_failed: "Não foi possível gerar o token da senha",
      two_factor_code_required:
        "Informe o código de autenticação em dois fatores",
      invalid_two_factor_code:
        "Código de autenticação em dois fatores inválido",
      invalid_request: {
        title: "Solicitação inválida",
        description: "A solicitação de troca de senha é inválida",
      },
      validation: {
        title: "Erro de validação",
        description: "Confira os dados e tente de novo",
      },
      unauthorized: {
        title: "Acesso restrito",
        description: "Entre na sua conta para alterar sua senha",
      },
      server: {
        title: "Erro no servidor",
        description: "Um erro no servidor impediu a atualização da senha",
      },
      unknown: {
        title: "Erro desconhecido",
        description: "Ocorreu um erro inesperado ao atualizar a senha",
      },
      network: {
        title: "Erro de rede",
        description: "Falha na conexão com a rede",
      },
      forbidden: {
        title: "Acesso negado",
        description: "Você não tem permissão para fazer isso",
      },
      notFound: {
        title: "Usuário não encontrado",
        description: "Não encontramos a conta do usuário",
      },
      unsavedChanges: {
        title: "Alterações não salvas",
        description: "Você vai perder as alterações que ainda não salvou",
      },
      conflict: {
        title: "Conflito de dados",
        description: "Ocorreu um conflito ao atualizar a senha",
      },
    },
    success: {
      updated: "Senha atualizada",
      securityTip:
        "Ative a autenticação em dois fatores para proteger sua conta",
      nextSteps: {
        logoutOther: "Encerramos as demais sessões para proteger sua conta",
        enable2fa:
          "Você pode proteger melhor sua conta com a autenticação em dois fatores",
      },
      title: "Senha atualizada",
      description: "Sua senha foi atualizada",
    },
    update: {
      success: {
        title: "Senha atualizada",
        description: "Sua senha foi atualizada",
      },
      errors: {
        unknown: {
          title: "Erro desconhecido",
          description: "Ocorreu um erro inesperado ao atualizar a senha",
        },
      },
    },
  },
  addresses: {
    category: "Endereços do usuário",
    tag: "addresses",

    list: {
      title: "Meus endereços",
      description: "Consulte seus endereços salvos",
      response: {
        addresses: "Endereços",
      },
      widget: {
        addAddress: "Adicionar endereço",
        edit: "Editar",
        delete: "Excluir",
        billing: "Cobrança",
        delivery: "Entrega",
        empty: "Nenhum endereço salvo",
      },
      errors: {
        validation: {
          title: "Erro de validação",
          description: "Solicitação inválida",
        },
        unauthorized: {
          title: "Acesso restrito",
          description: "Entre na sua conta para continuar",
        },
        forbidden: { title: "Sem permissão", description: "Acesso negado" },
        notFound: {
          title: "Não encontrado",
          description: "Não encontramos nenhum endereço",
        },
        conflict: { title: "Conflito", description: "Conflito de dados" },
        network: {
          title: "Erro de rede",
          description: "A conexão com a rede falhou",
        },
        unsavedChanges: {
          title: "Alterações não salvas",
          description: "Você tem alterações não salvas",
        },
        internal: {
          title: "Erro no servidor",
          description: "Erro interno no servidor",
        },
        unknown: {
          title: "Erro desconhecido",
          description: "Ocorreu um erro desconhecido",
        },
      },
      success: { title: "Sucesso", description: "Endereços carregados" },
    },

    create: {
      title: "Adicionar endereço",
      description: "Salve um novo endereço na sua conta",
      fields: {
        label: {
          label: "Nome do endereço",
          description: "Dê um nome ao endereço (por exemplo, Casa ou Trabalho)",
          placeholder: "Casa",
        },
        fullName: {
          label: "Nome completo",
          description: "Nome do contato neste endereço",
          placeholder: "Jane Doe",
        },
        company: {
          label: "Empresa",
          description: "Nome da empresa (opcional)",
          placeholder: "Acme Corp",
        },
        phone: {
          label: "Telefone",
          description: "Telefone do contato",
          placeholder: "+1 555 000 0000",
        },
        vatNumber: {
          label: "Número de IVA",
          description: "Número de registro do IVA na União Europeia",
          placeholder: "DE123456789",
        },
        taxId: {
          label: "Identificação fiscal",
          description: "Número de identificação fiscal no país",
          placeholder: "123-45-6789",
        },
        addressLine1: {
          label: "Endereço, linha 1",
          description: "Rua e número",
          placeholder: "123 Main St",
        },
        addressLine2: {
          label: "Endereço, linha 2",
          description: "Apartamento, sala ou unidade (opcional)",
          placeholder: "Suite 4B",
        },
        city: { label: "Cidade", description: "Cidade", placeholder: "Berlin" },
        region: {
          label: "Estado ou região",
          description: "Estado ou região (opcional)",
          placeholder: "Bayern",
        },
        postalCode: {
          label: "Código postal",
          description: "CEP ou código postal",
          placeholder: "10115",
        },
        country: {
          label: "País",
          description: "Código de país ISO 3166-1 alfa-2",
          placeholder: "DE",
        },
        isDefaultBilling: {
          label: "Cobrança padrão",
          description: "Usar como endereço padrão de cobrança",
        },
        isDefaultDelivery: {
          label: "Entrega padrão",
          description: "Usar como endereço padrão de entrega",
        },
      },
      response: {
        id: "ID do endereço",
        label: "Nome do endereço",
      },
      errors: {
        validation: {
          title: "Erro de validação",
          description: "Confira os campos obrigatórios",
        },
        unauthorized: {
          title: "Acesso restrito",
          description: "Entre na sua conta para continuar",
        },
        forbidden: { title: "Sem permissão", description: "Acesso negado" },
        notFound: {
          title: "Não encontrado",
          description: "Usuário não encontrado",
        },
        conflict: { title: "Conflito", description: "Conflito de dados" },
        network: {
          title: "Erro de rede",
          description: "A conexão com a rede falhou",
        },
        unsavedChanges: {
          title: "Alterações não salvas",
          description: "Você tem alterações não salvas",
        },
        internal: {
          title: "Erro no servidor",
          description: "Erro interno no servidor",
        },
        unknown: {
          title: "Erro desconhecido",
          description: "Ocorreu um erro desconhecido",
        },
      },
      success: {
        title: "Endereço salvo",
        description: "Endereço adicionado à sua conta",
      },
      widget: {
        saved: "Endereço salvo.",
        backToAddresses: "Voltar para endereços",
      },
    },
  },
  emailChange: {
    subject: "Confirme seu novo endereço de e-mail para o {{appName}}",
    title: "Confirme seu novo endereço de e-mail",
    previewText:
      "Com um clique, você começa a usar este endereço no {{appName}}.",
    greeting: "Oi, {{name}}!",
    body: "Você pediu para trocar o endereço de e-mail da sua conta {{appName}}. Confirme o novo endereço para concluir a troca. Até lá, seu endereço atual continua vinculado à conta.",
    button: "Confirmar novo endereço",
    expiry:
      "Este link é válido por {{days}} dias. Não pediu essa troca? Pode ignorar este e-mail. Seu endereço atual continua o mesmo.",
    signoff: "Equipe do {{appName}}",
    errors: {
      failed: "Não foi possível gerar o e-mail de confirmação.",
    },
    template: {
      name: "Confirmação de troca de e-mail",
      description:
        "Mensagem enviada ao novo endereço quando o usuário troca de e-mail",
      category: "Conta",
    },
  },
};
