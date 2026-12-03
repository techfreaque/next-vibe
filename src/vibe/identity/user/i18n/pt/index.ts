import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  category: "Usuários",
  auth: {
    category: "Autenticação",
    search: {
      tag: "Autenticação",
    },
    authClient: {
      errors: {
        status_save_failed: "Não foi possível salvar o status de autenticação",
        status_remove_failed:
          "Não foi possível remover o status de autenticação",
        status_check_failed:
          "Não foi possível verificar o status de autenticação",
        token_save_failed: "Não foi possível salvar o token de autenticação",
        token_get_failed: "Não foi possível recuperar o token de autenticação",
        token_remove_failed: "Não foi possível remover o token de autenticação",
      },
    },
    debug: {
      getAuthMinimalUserNext: {
        start: "getAuthMinimalUserNext: verificando autenticação primeiro",
        result: "getAuthMinimalUserNext: resultado de getCurrentUserNext",
        authenticated:
          "getAuthMinimalUserNext: usuário autenticado, obtendo leadId",
        returningAuth: "getAuthMinimalUserNext: retornando usuário autenticado",
        notAuthenticated:
          "getAuthMinimalUserNext: usuário não autenticado, retornando usuário público",
      },
      signingJwt: "Assinando JWT",
      jwtSignedSuccessfully: "JWT assinado com sucesso",
      errorSigningJwt: "Erro ao assinar JWT",
      verifyingJwt: "Verificando JWT",
      invalidTokenPayload: "Payload de token inválido",
      jwtVerifiedSuccessfully: "JWT verificado com sucesso",
      errorVerifyingJwt: "Erro ao verificar JWT",
      userIdNotExistsInDb: "ID do usuário não existe no banco de dados",
      sessionNotFound: "Sessão não encontrada",
      sessionExpired: "Sessão expirada",
      errorValidatingUserSession: "Erro ao validar sessão do usuário",
      errorGettingUserRoles: "Erro ao obter papéis do usuário",
      errorCheckingUserAuth: "Erro ao verificar autenticação do usuário",
      authenticatingCliUserWithPayload:
        "Autenticando usuário da CLI com payload",
      errorAuthenticatingCliUserWithPayload:
        "Erro ao autenticar usuário da CLI com payload",
      creatingCliToken: "Criando token da CLI",
      errorCreatingCliToken: "Erro ao criar token da CLI",
      validatingCliToken: "Validando token da CLI",
      errorValidatingCliToken: "Erro ao validar token da CLI",
      gettingCurrentUserFromNextjs: "Obtendo usuário atual do Next.js",
      errorGettingAuthUserForNextjs:
        "Erro ao obter usuário autenticado para o Next.js",
      settingNextjsAuthCookies: "Definindo cookies de autenticação do Next.js",
      clearingNextjsAuthCookies: "Limpando cookies de autenticação do Next.js",
      gettingCurrentUserFromToken: "Obtendo usuário atual a partir do token",
      errorGettingCurrentUserFromCli: "Erro ao obter usuário atual da CLI",
      errorGettingAuthUserForCli:
        "Erro ao obter usuário autenticado para a CLI",
      errorGettingUserRolesForCli: "Erro ao obter papéis do usuário para a CLI",
      tokenFromAuthHeader: "Token do cabeçalho de autenticação",
      tokenFromCookie: "Token do cookie",
      noTokenFound: "Nenhum token encontrado",
      errorExtractingToken: "Erro ao extrair token",
      errorParsingCookies: "Erro ao interpretar cookies",
    },
    errors: {
      token_generation_failed: "Falha ao gerar token de autenticação",
      invalid_session: "A sessão é inválida ou expirou",
      missing_request_context: "Contexto da requisição ausente",
      missing_locale: "Localidade ausente na requisição",
      unsupported_platform: "Plataforma não suportada",
      session_retrieval_failed: "Falha ao recuperar a sessão",
      missing_token: "Token de autenticação ausente",
      invalid_token_signature: "Assinatura do token inválida",
      jwt_payload_missing_id: "Payload JWT sem ID do usuário",
      cookie_set_failed: "Falha ao definir cookie de autenticação",
      cookie_clear_failed: "Falha ao limpar cookie de autenticação",
      publicPayloadNotSupported:
        "Payload JWT público não é suportado para autenticação na CLI",
      jwt_signing_failed: "Falha ao assinar token JWT",
      authentication_failed: "Falha na autenticação",
      user_not_authenticated: "Usuário não autenticado",
      publicUserNotAllowed: "Usuário público não permitido neste endpoint",
      validation_failed: "Falha na validação",
      failed_to_create_lead: "Falha ao criar lead",
      native: {
        unsupported:
          "Este método de autenticação não é suportado no React Native",
        storage_failed: "Falha ao armazenar dados de autenticação",
        clear_failed: "Falha ao limpar dados de autenticação",
      },
      not_implemented_native:
        "Este recurso ainda não foi implementado para React Native",
      unknownError: "Ocorreu um erro desconhecido durante a autenticação",
    },
    post: {
      title: "Autenticação",
      description: "Endpoint de autenticação",
      form: {
        title: "Configuração de autenticação",
        description: "Configure os parâmetros de autenticação",
      },
      response: {
        title: "Resposta",
        description: "Dados da resposta de autenticação",
      },
      errors: {
        unauthorized: {
          title: "Não autorizado",
          description: "Autenticação obrigatória",
        },
        validation: {
          title: "Erro de validação",
          description: "Parâmetros de requisição inválidos",
        },
        missing_locale: {
          title: "Localidade ausente",
          description: "O parâmetro de localidade é obrigatório",
        },
        server: {
          title: "Erro no servidor",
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
          description: "Acesso negado",
        },
        notFound: {
          title: "Não encontrado",
          description: "Recurso não encontrado",
        },
        conflict: {
          title: "Conflito",
          description: "Ocorreu um conflito de dados",
        },
        token_generation_failed: {
          title: "Falha ao gerar token",
          description: "Falha ao gerar token de autenticação",
        },
        invalid_session: {
          title: "Sessão inválida",
          description: "A sessão é inválida ou expirou",
        },
        missing_request_context: {
          title: "Contexto da requisição ausente",
          description: "Contexto da requisição ausente",
        },
        unsupported_platform: {
          title: "Plataforma não suportada",
          description: "Plataforma não suportada",
        },
        session_retrieval_failed: {
          title: "Falha ao recuperar sessão",
          description: "Falha ao recuperar a sessão",
        },
        missing_token: {
          title: "Token ausente",
          description: "Token de autenticação ausente",
        },
        invalid_token_signature: {
          title: "Assinatura de token inválida",
          description: "Assinatura do token inválida",
        },
        jwt_payload_missing_id: {
          title: "Payload JWT sem ID",
          description: "Payload JWT sem ID do usuário",
        },
        cookie_set_failed: {
          title: "Falha ao definir cookie",
          description: "Falha ao definir cookie de autenticação",
        },
        cookie_clear_failed: {
          title: "Falha ao limpar cookie",
          description: "Falha ao limpar cookie de autenticação",
        },
      },
      success: {
        title: "Sucesso",
        description: "Operação concluída com sucesso",
      },
    },
    check: {
      get: {
        title: "Verificar autenticação",
        description: "Verifique o status atual de autenticação",
        response: {
          title: "Status de autenticação",
          description: "Estado atual de autenticação",
          authenticated: "Autenticado",
          tokenValid: "Token válido",
        },
      },
    },
    enums: {
      webSocketErrorCode: {
        unauthorized: "Não autorizado",
        forbidden: "Acesso negado",
        invalidToken: "Token inválido",
        tokenExpired: "Token expirado",
        serverError: "Erro no servidor",
      },
    },
  },
  private: {
    logout: {
      title: "Sair da conta",
      description: "Encerra a sessão do usuário atual e invalida sua sessão",
      category: "Gestão de usuários",
      tag: "sair",
      logoutButton: "Sair",
      loggingOut: "Saindo...",
      response: {
        title: "Resposta de saída",
        description: "Resposta indicando saída bem-sucedida",
        success: "Sucesso",
        message: "Mensagem",
        sessionsCleaned: "Sessões encerradas",
        nextSteps: "Próximos passos recomendados após sair",
      },
      errors: {
        validation: {
          title: "Erro de validação",
          description: "A solicitação de saída contém dados inválidos",
        },
        unauthorized: {
          title: "Não autorizado",
          description: "Você precisa estar conectado para sair",
        },
        internal: {
          title: "Erro interno do servidor",
          description: "Ocorreu um erro interno ao encerrar a sessão",
        },
        unknown: {
          title: "Erro desconhecido",
          description: "Ocorreu um erro inesperado ao sair",
        },
        session_deletion_failed: {
          title: "Falha ao encerrar sessão",
          description: "Não foi possível excluir a sessão do usuário",
        },
        conflict: {
          title: "Conflito ao sair",
          description: "Ocorreu um conflito ao encerrar a sessão",
        },
        forbidden: {
          title: "Acesso negado",
          description: "A ação de saída não é permitida",
        },
        network_error: {
          title: "Erro de rede",
          description: "Erro de rede ao encerrar a sessão",
        },
        not_found: {
          title: "Não encontrado",
          description: "Sessão não encontrada",
        },
        server_error: {
          title: "Erro no servidor",
          description: "Erro interno do servidor ao sair",
        },
        unsaved_changes: {
          title: "Alterações não salvas",
          description: "Há alterações não salvas",
        },
        invalid_user: {
          title: "Usuário inválido",
          description: "O usuário é inválido ou não existe",
        },
      },
      success: {
        title: "Sessão encerrada",
        description: "Você saiu da sua conta",
        message: "Usuário desconectado com sucesso",
      },
    },
    me: {
      // Main user profile routes
      get: {
        title: "Obter perfil do usuário",
        description: "Recupera as informações do perfil do usuário atual",
        response: {
          title: "Resposta do perfil do usuário",
          description: "Dados do perfil do usuário atual",
          id: "ID do usuário",
          leadId: "ID do lead",
          isPublic: "Perfil público",
          email: "Endereço de e-mail",
          privateName: "Nome privado",
          publicName: "Nome público",
          locale: "Localidade",
          isActive: "Status ativo",
          emailVerified: "E-mail verificado",
          requireTwoFactor: "Autenticação em dois fatores obrigatória",
          marketingConsent: "Consentimento de marketing",
          userRoles: "Papéis do usuário",
          createdAt: "Criado em",
          updatedAt: "Atualizado em",
          stripeCustomerId: "ID de cliente no Stripe",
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
          creatorSlug: "Slug do perfil",
          creatorAccentColor: "Cor de destaque",
          creatorHeaderImageUrl: "Imagem de capa",
          avatarUrl: "Avatar",
          user: {
            title: "Informações do usuário",
            description: "Detalhes do perfil do usuário",
          },
        },
        errors: {
          validation: {
            title: "Erro de validação",
            description: "Parâmetros de requisição inválidos",
          },
          unauthorized: {
            title: "Não autorizado",
            description: "Autenticação obrigatória",
          },
          forbidden: {
            title: "Acesso negado",
            description: "Acesso negado",
          },
          notFound: {
            title: "Não encontrado",
            description: "Perfil de usuário não encontrado",
          },
          conflict: {
            title: "Conflito",
            description: "Ocorreu um conflito de dados",
          },
          network: {
            title: "Erro de rede",
            description: "Ocorreu um erro de rede",
          },
          unsavedChanges: {
            title: "Alterações não salvas",
            description: "Há alterações não salvas",
          },
          internal: {
            title: "Erro interno",
            description: "Ocorreu um erro interno no servidor",
          },
          unknown: {
            title: "Erro desconhecido",
            description: "Ocorreu um erro desconhecido",
          },
        },
        success: {
          title: "Sucesso",
          description: "Perfil carregado com sucesso",
        },
      },
      update: {
        title: "Atualizar perfil do usuário",
        description: "Atualize as informações do seu perfil",
        groups: {
          basicInfo: {
            title: "Informações básicas",
            description: "Atualize as informações básicas do seu perfil",
          },
          profileDetails: {
            title: "Detalhes do perfil",
            description: "Gerencie os detalhes e configurações do seu perfil",
          },
          privacySettings: {
            title: "Configurações de privacidade",
            description: "Controle quem pode ver as informações do seu perfil",
          },
          profileInfo: {
            title: "Perfil de criador",
            description:
              "Bio, redes sociais e identidade visual para as páginas das suas skills",
          },
        },
        fields: {
          email: {
            label: "Endereço de e-mail",
            description: "Seu endereço de e-mail",
            placeholder: "Digite seu endereço de e-mail",
            help: "Seu e-mail será usado para notificações e comunicações da conta",
            validation: {
              invalid: "Digite um endereço de e-mail válido",
            },
          },
          privateName: {
            label: "Nome privado",
            description: "Seu nome interno/privado",
            placeholder: "Digite seu nome privado",
            help: "Seu nome privado é usado internamente e em comunicações privadas",
            validation: {
              minLength: "O nome privado precisa ter pelo menos 2 caracteres",
              maxLength: "O nome privado não pode passar de 50 caracteres",
            },
          },
          publicName: {
            label: "Nome público",
            description: "Seu nome público de exibição",
            placeholder: "Digite seu nome público",
            help: "Seu nome público ficará visível para outros usuários",
            validation: {
              minLength: "O nome público precisa ter pelo menos 2 caracteres",
              maxLength: "O nome público não pode passar de 50 caracteres",
            },
          },
          imageUrl: {
            label: "Imagem de perfil",
            description: "URL da sua imagem de perfil",
            placeholder: "Digite a URL da imagem",
            help: "Informe a URL de uma imagem para exibir como foto de perfil",
            validation: {
              invalid: "Informe uma URL de imagem válida",
            },
          },
          company: {
            label: "Empresa",
            description: "Nome da sua empresa",
            placeholder: "Digite o nome da sua empresa",
            help: "O nome da sua empresa será exibido no seu perfil",
            validation: {
              maxLength: "O nome da empresa não pode passar de 100 caracteres",
            },
          },
          visibility: {
            label: "Visibilidade do perfil",
            description: "Quem pode ver seu perfil",
            placeholder: "Selecione a visibilidade",
            help: "Escolha quem pode ver seu perfil: público (todos), privado (só você) ou apenas contatos",
          },
          marketingConsent: {
            label: "Assinar newsletter",
            description:
              "Novidades ocasionais sobre novos modelos e recursos. Sem spam, só o que importa.",
            placeholder: "Ativar e-mails de marketing",
            help: "Escolha se deseja receber e-mails de marketing e comunicações promocionais",
          },
          bio: {
            label: "Bio",
            description: "Uma breve apresentação sobre você",
            placeholder: "Fale um pouco sobre você...",
            help: "Escreva uma breve descrição sobre você para exibir no seu perfil",
            validation: {
              maxLength: "A bio não pode passar de 500 caracteres",
            },
          },
          websiteUrl: {
            label: "Site",
            description: "Seu site pessoal ou comercial",
            placeholder: "https://seusite.com",
          },
          twitterUrl: {
            label: "X / Twitter",
            description: "URL do seu perfil no X (Twitter)",
            placeholder: "https://x.com/seuperfil",
          },
          youtubeUrl: {
            label: "YouTube",
            description: "URL do seu canal no YouTube",
            placeholder: "https://youtube.com/@seucanal",
          },
          instagramUrl: {
            label: "Instagram",
            description: "URL do seu perfil no Instagram",
            placeholder: "https://instagram.com/seuperfil",
          },
          tiktokUrl: {
            label: "TikTok",
            description: "URL do seu perfil no TikTok",
            placeholder: "https://tiktok.com/@seuperfil",
          },
          githubUrl: {
            label: "GitHub",
            description: "URL do seu perfil no GitHub",
            placeholder: "https://github.com/seuusuario",
          },
          facebookUrl: {
            label: "Facebook",
            description: "URL da sua página ou perfil no Facebook",
            placeholder: "https://facebook.com/suapagina",
          },
          discordUrl: {
            label: "Discord",
            description: "Link do seu servidor ou perfil no Discord",
            placeholder: "https://discord.gg/seuservidor",
          },
          tribeUrl: {
            label: "Tribe",
            description: "URL da sua comunidade no Tribe",
            placeholder: "https://suacomunidade.tribe.so",
          },
          rumbleUrl: {
            label: "Rumble",
            description: "URL do seu canal no Rumble",
            placeholder: "https://rumble.com/c/seucanal",
          },
          odyseeUrl: {
            label: "Odysee",
            description: "URL do seu canal no Odysee",
            placeholder: "https://odysee.com/@seucanal",
          },
          nostrUrl: {
            label: "Nostr",
            description: "Seu perfil no Nostr ou endereço npub",
            placeholder: "https://primal.net/p/npub1...",
          },
          gabUrl: {
            label: "Gab",
            description: "URL do seu perfil no Gab",
            placeholder: "https://gab.com/seuperfil",
          },
          creatorSlug: {
            label: "URL do perfil",
            description:
              "Seu slug personalizado de perfil: aparece no seu link público",
            placeholder: "maria-silva",
            validation: {
              invalid: "Use apenas letras minúsculas, números e hifens",
            },
          },
          creatorAccentColor: {
            label: "Cor de destaque",
            description:
              "Cor em formato hexadecimal para a página das suas skills (opcional)",
            placeholder: "#7c3aed",
          },
          creatorHeaderImageUrl: {
            label: "Imagem de capa",
            description: "URL da imagem de banner para a página da sua skill",
            placeholder: "https://seusite.com/banner.jpg",
          },
        },
        response: {
          title: "Perfil atualizado",
          description: "Suas informações de perfil atualizadas",
          success: "Atualização concluída",
          message: "Seu perfil foi atualizado com sucesso",
          id: "ID do usuário",
          leadId: "ID do lead",
          isPublic: "Perfil público",
          email: "Endereço de e-mail",
          privateName: "Nome privado",
          publicName: "Nome público",
          locale: "Localidade",
          isActive: "Status ativo",
          emailVerified: "E-mail verificado",
          requireTwoFactor: "Autenticação em dois fatores obrigatória",
          marketingConsent: "Consentimento de marketing",
          userRoles: "Papéis do usuário",
          createdAt: "Criado em",
          updatedAt: "Atualizado em",
          stripeCustomerId: "ID de cliente no Stripe",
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
          creatorSlug: "Slug do perfil",
          creatorAccentColor: "Cor de destaque",
          creatorHeaderImageUrl: "Imagem de capa",
          user: "Informações atualizadas do usuário",
          changesSummary: {
            title: "Resumo das alterações",
            description: "Resumo das alterações feitas no seu perfil",
            totalChanges: "Total de alterações",
            changedFields: "Campos alterados",
            verificationRequired: "Verificação necessária",
            lastUpdated: "Última atualização",
          },
          nextSteps: "Próximos passos",
        },
        errors: {
          validation: {
            title: "Erro de validação",
            description: "Parâmetros de requisição inválidos",
          },
          unauthorized: {
            title: "Não autorizado",
            description: "Autenticação obrigatória",
          },
          forbidden: {
            title: "Acesso negado",
            description: "Acesso negado",
          },
          notFound: {
            title: "Não encontrado",
            description: "Perfil de usuário não encontrado",
          },
          conflict: {
            title: "Conflito",
            description: "Ocorreu um conflito de dados",
          },
          network: {
            title: "Erro de rede",
            description: "Ocorreu um erro de rede",
          },
          unsavedChanges: {
            title: "Alterações não salvas",
            description: "Há alterações não salvas",
          },
          internal: {
            title: "Erro interno",
            description: "Ocorreu um erro interno no servidor",
          },
          unknown: {
            title: "Erro desconhecido",
            description: "Ocorreu um erro desconhecido",
          },
        },
        success: {
          title: "Sucesso",
          description: "Perfil atualizado com sucesso",
          nextSteps: "Próximos passos recomendados após atualizar seu perfil",
        },
      },
      delete: {
        title: "Excluir conta de usuário",
        description: "Exclua sua conta permanentemente",
        response: {
          title: "Status da exclusão",
          description: "Confirmação de exclusão da conta",
        },
        errors: {
          validation: {
            title: "Erro de validação",
            description: "Parâmetros de requisição inválidos",
          },
          unauthorized: {
            title: "Não autorizado",
            description: "Autenticação obrigatória",
          },
          forbidden: {
            title: "Acesso negado",
            description: "Acesso negado",
          },
          notFound: {
            title: "Não encontrado",
            description: "Conta de usuário não encontrada",
          },
          conflict: {
            title: "Conflito",
            description: "Ocorreu um conflito de dados",
          },
          network: {
            title: "Erro de rede",
            description: "Ocorreu um erro de rede",
          },
          unsavedChanges: {
            title: "Alterações não salvas",
            description: "Há alterações não salvas",
          },
          internal: {
            title: "Erro interno",
            description: "Ocorreu um erro interno no servidor",
          },
          unknown: {
            title: "Erro desconhecido",
            description: "Ocorreu um erro desconhecido",
          },
        },
        success: {
          title: "Sucesso",
          description: "Conta excluída com sucesso",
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
        save: "Salvar perfil",
        saving: "Salvando...",
        editProfile: "Editar perfil",
        cancelEdit: "Cancelar",
        memberSince: "Membro desde",
        profileCard: {
          title: "Perfil de criador",
          description: "Sua identidade pública na plataforma",
        },
        socialCard: {
          title: "Redes sociais",
          description: "Conecte suas plataformas",
        },
        emailCard: {
          title: "Sua lista de e-mails",
          description:
            "Visitantes na página da sua skill e no seu perfil de criador podem se inscrever. A lista é sua, sem intermediários.",
        },
        previewCard: {
          title: "Seu perfil público",
          description: "Como os outros veem você",
        },
        noPreview: "Preencha seu perfil para ver uma prévia",
        noSocials: "Nenhuma rede social adicionada ainda",
        viewPublicProfile: "Ver perfil público",
        profileUrl: "Seu link",
        slugWarning:
          "Alterar esta URL vai quebrar links já existentes para o seu perfil.",
        bioPreview: "Prévia",
        bioEdit: "Editar",
        skills: {
          title: "Minhas skills",
          chat: "Conversar agora",
          add: "Adicionar à sua coleção",
          public: "Comunidade",
          showLess: "Mostrar menos",
        },
        deleteAccount: {
          dangerZone: "Zona de perigo",
          button: "Excluir conta",
          confirmTitle: "Excluir sua conta permanentemente",
          confirmDescription:
            "Isso exclui sua conta e todos os dados associados para sempre. Sem recuperação. Sem desfazer.",
          confirmLabel: 'Digite "DELETE" para confirmar',
          confirmPlaceholder: "DELETE",
          confirmButton: "Excluir minha conta para sempre",
          cancelButton: "Cancelar",
          whatGetsDeleted: "O que será excluído:",
          items: {
            profile: "Seu perfil e todas as configurações",
            chats: "Todo o histórico de chats e conversas",
            skills: "Todas as skills personalizadas e configurações",
            files: "Todos os arquivos e memórias do Cortex",
            subscriptions: "Assinaturas ativas",
            credits: "Quaisquer créditos restantes",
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
          failed_to_upload_avatar: "Falha ao enviar o avatar",
          failed_to_delete_avatar: "Falha ao excluir o avatar",
          invalid_file_type: "Tipo de arquivo inválido",
          file_too_large: "Arquivo grande demais",
        },
        debug: {
          uploadingUserAvatar: "Enviando avatar do usuário",
          errorUploadingUserAvatar: "Erro ao enviar avatar do usuário",
          deletingUserAvatar: "Excluindo avatar do usuário",
          errorDeletingUserAvatar: "Erro ao excluir avatar do usuário",
        },
        success: {
          uploaded: "Avatar enviado com sucesso",
          deleted: "Avatar excluído com sucesso",
          nextSteps: {
            visible: "Seu avatar já está visível no seu perfil",
            update:
              "Você pode atualizá-lo quando quiser nas configurações do perfil",
            default: "Seu perfil agora exibe o avatar padrão",
            uploadNew:
              "Você pode enviar um novo avatar quando quiser nas configurações do perfil",
          },
        },
        upload: {
          title: "Enviar avatar",
          description: "Envie uma imagem para o avatar do perfil",
          groups: {
            fileUpload: {
              title: "Envio de arquivo",
              description: "Selecione e envie a imagem do seu avatar",
            },
          },
          fields: {
            file: {
              label: "Imagem do avatar",
              description: "Selecione um arquivo de imagem para o seu avatar",
              placeholder: "Escolha um arquivo de imagem...",
              help: "Envie uma imagem (JPG, PNG, GIF) de até 5MB",
              validation: {
                maxSize: "O arquivo precisa ter menos de 5MB",
                imageOnly: "Apenas arquivos de imagem são permitidos",
                unsupportedFormat:
                  "Formato de imagem não suportado. Use JPEG, PNG, WebP ou GIF.",
              },
            },
          },
          response: {
            title: "Resposta do envio",
            label: "Resultado do envio",
            description: "Resposta do envio de avatar",
            success: "Envio concluído",
            message: "Seu avatar foi enviado com sucesso",
            avatarUrl: "URL do avatar",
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
              title: "Não autorizado",
              description:
                "Você precisa entrar na sua conta para enviar um avatar",
            },
            server: {
              title: "Erro no servidor",
              description: "Falha ao processar o envio do avatar",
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
              description: "Ocorreu um erro de rede durante o envio",
            },
            forbidden: {
              title: "Acesso negado",
              description: "Você não tem permissão para enviar um avatar",
            },
            notFound: {
              title: "Não encontrado",
              description: "O recurso solicitado não foi encontrado",
            },
            unsaved: {
              title: "Alterações não salvas",
              description: "Há alterações não salvas",
            },
            conflict: {
              title: "Conflito",
              description: "Ocorreu um conflito durante o envio",
            },
          },
          success: {
            title: "Avatar enviado",
            description: "Seu avatar de perfil foi enviado com sucesso",
          },
        },
        delete: {
          title: "Excluir avatar",
          description: "Remove o avatar atual do perfil",
          response: {
            title: "Resposta da exclusão",
            label: "Resultado da exclusão",
            description: "Resposta da exclusão do avatar",
            success: "Exclusão concluída",
            message: "Seu avatar foi excluído com sucesso",
            nextSteps: {
              item: "Próximo passo",
            },
          },
          errors: {
            validation: {
              title: "Erro de validação",
              description: "A solicitação de exclusão do avatar é inválida",
            },
            unauthorized: {
              title: "Não autorizado",
              description:
                "Você precisa entrar na sua conta para excluir seu avatar",
            },
            server: {
              title: "Erro no servidor",
              description: "Falha ao excluir o avatar",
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
              description: "Ocorreu um erro de rede durante a exclusão",
            },
            forbidden: {
              title: "Acesso negado",
              description: "Você não tem permissão para excluir este avatar",
            },
            notFound: {
              title: "Não encontrado",
              description: "O avatar a ser excluído não foi encontrado",
            },
            unsaved: {
              title: "Alterações não salvas",
              description: "Há alterações não salvas",
            },
            conflict: {
              title: "Conflito",
              description: "Ocorreu um conflito durante a exclusão",
            },
          },
          success: {
            title: "Avatar excluído",
            description: "Seu avatar de perfil foi removido com sucesso",
          },
        },
      },
      password: {
        category: "Perfil do usuário",

        title: "Alterar senha",
        description: "Atualize a senha da sua conta com segurança",
        tag: "alterar-senha",
        debug: {
          updatingPassword: "Atualizando senha",
          errorUpdatingPassword: "Erro ao atualizar senha",
          settingPassword: "Definindo senha",
          errorSettingPassword: "Erro ao definir senha",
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
          help: "Digite sua senha atual para confirmar sua identidade antes de alterá-la",
        },
        newPassword: {
          label: "Nova senha",
          description: "Digite sua nova senha (mínimo de 8 caracteres)",
          placeholder: "Digite a nova senha",
          help: "Escolha uma senha forte com pelo menos 8 caracteres, combinando letras, números e símbolos",
        },
        confirmPassword: {
          label: "Confirmar senha",
          description: "Confirme sua nova senha",
          placeholder: "Confirme a nova senha",
          help: "Digite a nova senha novamente para garantir que está correta",
        },
        twoFactorCode: {
          label: "Código de dois fatores",
          description:
            "Digite seu código de autenticação em dois fatores, se estiver ativado",
          placeholder: "Digite o código 2FA",
        },
        response: {
          title: "Resposta da alteração de senha",
          description: "Resposta da operação de alteração de senha",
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
            minLength:
              "A confirmação da senha precisa ter pelo menos 8 caracteres",
          },
          passwords: {
            mismatch: "As senhas não conferem",
          },
        },
        errors: {
          passwords_do_not_match: "As senhas não conferem",
          user_not_found: "Usuário não encontrado",
          incorrect_password: "Senha incorreta",
          update_failed: "Falha ao atualizar a senha",
          token_creation_failed: "Falha ao criar token de senha",
          two_factor_code_required:
            "Código de autenticação em dois fatores obrigatório",
          invalid_two_factor_code:
            "Código de autenticação em dois fatores inválido",
          invalid_request: {
            title: "Requisição inválida",
            description: "A solicitação de alteração de senha é inválida",
          },
          validation: {
            title: "Erro de validação",
            description: "Confira os dados informados e tente novamente",
          },
          unauthorized: {
            title: "Não autorizado",
            description:
              "Você precisa entrar na sua conta para alterar sua senha",
          },
          server: {
            title: "Erro no servidor",
            description: "Falha ao atualizar a senha por erro no servidor",
          },
          unknown: {
            title: "Erro desconhecido",
            description: "Ocorreu um erro inesperado ao atualizar a senha",
          },
          network: {
            title: "Erro de rede",
            description: "Falha na conexão de rede",
          },
          forbidden: {
            title: "Acesso negado",
            description: "Você não tem permissão para realizar esta ação",
          },
          notFound: {
            title: "Usuário não encontrado",
            description: "A conta de usuário não foi encontrada",
          },
          unsavedChanges: {
            title: "Alterações não salvas",
            description: "Você tem alterações não salvas que serão perdidas",
          },
          conflict: {
            title: "Conflito de dados",
            description: "Ocorreu um conflito ao atualizar a senha",
          },
        },
        success: {
          updated: "Senha atualizada com sucesso",
          securityTip:
            "Para mais segurança, ative a autenticação em dois fatores",
          nextSteps: {
            logoutOther:
              "Todas as outras sessões foram encerradas por segurança",
            enable2fa:
              "Considere ativar a autenticação em dois fatores para proteger melhor sua conta",
          },
          title: "Senha atualizada",
          description: "Sua senha foi atualizada com sucesso",
        },
        update: {
          success: {
            title: "Senha atualizada",
            description: "Sua senha foi atualizada com sucesso",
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
        tag: "endereços",

        list: {
          title: "Meus endereços",
          description: "Liste seus endereços salvos",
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
              description: "Requisição inválida",
            },
            unauthorized: {
              title: "Não autorizado",
              description: "Autenticação obrigatória",
            },
            forbidden: {
              title: "Acesso negado",
              description: "Acesso negado",
            },
            notFound: {
              title: "Não encontrado",
              description: "Nenhum endereço encontrado",
            },
            conflict: { title: "Conflito", description: "Conflito de dados" },
            network: {
              title: "Erro de rede",
              description: "Ocorreu um erro de rede",
            },
            unsavedChanges: {
              title: "Alterações não salvas",
              description: "Há alterações não salvas",
            },
            internal: {
              title: "Erro no servidor",
              description: "Erro interno do servidor",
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
              label: "Rótulo",
              description: "Dê um nome a este endereço (ex.: Casa, Escritório)",
              placeholder: "Casa",
            },
            fullName: {
              label: "Nome completo",
              description: "Nome do contato para este endereço",
              placeholder: "Maria Silva",
            },
            company: {
              label: "Empresa",
              description: "Nome da empresa (opcional)",
              placeholder: "Empresa Exemplo Ltda",
            },
            phone: {
              label: "Telefone",
              description: "Número de telefone para contato",
              placeholder: "+55 11 99999-0000",
            },
            vatNumber: {
              label: "Número de IVA",
              description: "Número de registro de IVA na UE",
              placeholder: "DE123456789",
            },
            taxId: {
              label: "CPF / CNPJ",
              description: "Identificador fiscal nacional",
              placeholder: "123.456.789-00",
            },
            addressLine1: {
              label: "Endereço (linha 1)",
              description: "Rua e número",
              placeholder: "Av. Paulista, 1000",
            },
            addressLine2: {
              label: "Endereço (linha 2)",
              description: "Apartamento, sala ou complemento (opcional)",
              placeholder: "Apto 4B",
            },
            city: {
              label: "Cidade",
              description: "Cidade",
              placeholder: "São Paulo",
            },
            region: {
              label: "Estado / Região",
              description: "Estado ou região (opcional)",
              placeholder: "SP",
            },
            postalCode: {
              label: "CEP / Código postal",
              description: "CEP ou código postal",
              placeholder: "01310-100",
            },
            country: {
              label: "País",
              description: "Código de país ISO 3166-1 alpha-2",
              placeholder: "BR",
            },
            isDefaultBilling: {
              label: "Cobrança padrão",
              description: "Usar como endereço de cobrança padrão",
            },
            isDefaultDelivery: {
              label: "Entrega padrão",
              description: "Usar como endereço de entrega padrão",
            },
          },
          response: {
            id: "ID do endereço",
            label: "Rótulo",
          },
          errors: {
            validation: {
              title: "Erro de validação",
              description: "Verifique os campos obrigatórios",
            },
            unauthorized: {
              title: "Não autorizado",
              description: "Autenticação obrigatória",
            },
            forbidden: {
              title: "Acesso negado",
              description: "Acesso negado",
            },
            notFound: {
              title: "Não encontrado",
              description: "Usuário não encontrado",
            },
            conflict: { title: "Conflito", description: "Conflito de dados" },
            network: {
              title: "Erro de rede",
              description: "Ocorreu um erro de rede",
            },
            unsavedChanges: {
              title: "Alterações não salvas",
              description: "Há alterações não salvas",
            },
            internal: {
              title: "Erro no servidor",
              description: "Erro interno do servidor",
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
    },
    session: {
      enums: {
        sessionErrorReason: {
          noTokenInCookies: "Nenhum token nos cookies",
        },
      },
      errors: {
        session_not_found: "Sessão não encontrada",
        session_lookup_failed: "Falha ao consultar a sessão",
        expired_sessions_delete_failed: "Falha ao excluir sessões expiradas",
        session_creation_failed: "Falha ao criar a sessão",
        session_creation_database_error:
          "Erro no banco de dados ao criar a sessão",
        user_sessions_delete_failed: "Falha ao excluir sessões do usuário",
        expired: "A sessão expirou",
      },
      post: {
        title: "Sessão",
        description: "Endpoint de sessão",
        form: {
          title: "Configuração da sessão",
          description: "Configure os parâmetros da sessão",
        },
        response: {
          title: "Resposta",
          description: "Dados da resposta da sessão",
        },
        errors: {
          unauthorized: {
            title: "Não autorizado",
            description: "Autenticação obrigatória",
          },
          validation: {
            title: "Erro de validação",
            description: "Parâmetros de requisição inválidos",
          },
          server: {
            title: "Erro no servidor",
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
            description: "Acesso negado",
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
    sessions: {
      category: "Usuários",

      list: {
        title: "Minhas sessões",
        description: "Liste todas as sessões ativas da sua conta",
        tag: "Sessões",
        response: {
          sessions: "Sessões",
        },
        success: {
          title: "Sessões carregadas",
          description: "Suas sessões ativas foram carregadas",
        },
        errors: {
          unauthorized: {
            title: "Não autorizado",
            description: "Autenticação obrigatória",
          },
          validation: {
            title: "Erro de validação",
            description: "Requisição inválida",
          },
          server: {
            title: "Erro no servidor",
            description: "Erro interno do servidor",
          },
          unknown: {
            title: "Erro desconhecido",
            description: "Ocorreu um erro desconhecido",
          },
          network: {
            title: "Erro de rede",
            description: "Ocorreu um erro de rede",
          },
          forbidden: { title: "Acesso negado", description: "Acesso negado" },
          notFound: {
            title: "Não encontrado",
            description: "Recurso não encontrado",
          },
          conflict: { title: "Conflito", description: "Conflito de dados" },
        },
      },
      create: {
        title: "Criar token de sessão",
        description: "Crie um token de sessão nomeado para acesso programático",
        tag: "Sessões",
        form: {
          name: "Nome do token",
          namePlaceholder: "ex.: Meu bot agente",
        },
        response: {
          token: "Token",
          id: "ID da sessão",
          name: "Nome",
          message: "Copie este token agora: ele não será exibido novamente",
        },
        success: {
          title: "Sessão criada",
          description: "Seu token de sessão foi criado",
        },
        errors: {
          unauthorized: {
            title: "Não autorizado",
            description: "Autenticação obrigatória",
          },
          validation: {
            title: "Erro de validação",
            description: "Requisição inválida",
          },
          server: {
            title: "Erro no servidor",
            description: "Erro interno do servidor",
          },
          unknown: {
            title: "Erro desconhecido",
            description: "Ocorreu um erro desconhecido",
          },
          network: {
            title: "Erro de rede",
            description: "Ocorreu um erro de rede",
          },
          forbidden: { title: "Acesso negado", description: "Acesso negado" },
          notFound: {
            title: "Não encontrado",
            description: "Recurso não encontrado",
          },
          conflict: { title: "Conflito", description: "Conflito de dados" },
        },
      },
      revoke: {
        title: "Revogar sessão",
        description: "Revogue um token de sessão por ID",
        tag: "Sessões",
        response: {
          message: "Sessão revogada",
        },
        success: {
          title: "Sessão revogada",
          description: "A sessão foi revogada",
        },
        errors: {
          unauthorized: {
            title: "Não autorizado",
            description: "Autenticação obrigatória",
          },
          validation: {
            title: "Erro de validação",
            description: "Requisição inválida",
          },
          server: {
            title: "Erro no servidor",
            description: "Erro interno do servidor",
          },
          unknown: {
            title: "Erro desconhecido",
            description: "Ocorreu um erro desconhecido",
          },
          network: {
            title: "Erro de rede",
            description: "Ocorreu um erro de rede",
          },
          forbidden: { title: "Acesso negado", description: "Acesso negado" },
          notFound: {
            title: "Não encontrado",
            description: "Sessão não encontrada",
          },
          conflict: { title: "Conflito", description: "Conflito de dados" },
        },
      },
    },
  },
  public: {
    login: {
      category: "Usuários",
      title: "Bem-vindo de volta",
      description:
        "Acesse modelos de IA sem censura e seu histórico de conversas.",
      tag: "Autenticação",
      options: {
        category: "Usuários",

        title: "Opções de acesso",
        description: "Opções de configuração de login",
        tag: "opcoes-de-login",
        container: {
          title: "Configuração de login",
          description: "Configure preferências e opções de acesso",
        },
        fields: {
          email: {
            label: "Endereço de e-mail",
            description: "Digite seu endereço de e-mail",
            placeholder: "seu@email.com",
          },
          allowPasswordAuth: {
            label: "Permitir autenticação por senha",
            description: "Ativa a autenticação com e-mail e senha",
          },
          allowSocialAuth: {
            label: "Permitir autenticação social",
            description: "Ativa o acesso com provedores sociais",
          },
          maxAttempts: {
            label: "Máximo de tentativas de login",
            description: "Número máximo de tentativas de login permitidas",
          },
          requireTwoFactor: {
            label: "Exigir autenticação em dois fatores",
            description: "Exige 2FA ao entrar na conta",
          },
          socialProviders: {
            label: "Provedores sociais",
            description: "Provedores de autenticação social disponíveis",
          },
          socialProvider: {
            title: "Provedor social",
            description: "Configuração do provedor de autenticação social",
            enabled: {
              label: "Ativado",
              description: "Indica se este provedor está ativado",
            },
            name: {
              label: "Nome do provedor",
              description: "Nome do provedor social",
            },
            providers: {
              label: "Opções de provedores",
              description: "Opções disponíveis de provedores sociais",
            },
          },
        },
        response: {
          title: "Resposta das opções de acesso",
          description: "Opções de configuração de login disponíveis",
          success: {
            badge: "Sucesso",
          },
          message: {
            content: "Mensagem de status",
          },
          forUser: {
            content: "Endereço de e-mail",
          },
          loginMethods: {
            title: "Métodos de acesso",
            description: "Métodos de autenticação disponíveis",
            password: {
              title: "Entrar com senha",
              description: "Autenticação padrão por senha",
              enabled: {
                badge: "Ativado",
              },
            },
            social: {
              title: "Acesso social",
              description: "Opções de autenticação com redes sociais",
              enabled: {
                badge: "Ativado",
              },
              providers: {
                item: {
                  title: "Provedor social",
                  description: "Provedor de autenticação social",
                },
                name: {
                  content: "Nome do provedor",
                },
                id: {
                  content: "ID do provedor",
                },
                enabled: {
                  badge: "Disponível",
                },
                description: "Descrição do provedor",
              },
            },
          },
          security: {
            title: "Configurações de segurança",
            description: "Requisitos de segurança da autenticação",
            maxAttempts: {
              content: "Máximo de tentativas de login",
            },
            requireTwoFactor: {
              badge: "2FA obrigatório",
            },
          },
          recommendations: {
            item: "Opção de acesso recomendada",
          },
        },
        errors: {
          validation: {
            title: "Erro de validação",
            description: "Parâmetros de requisição inválidos",
          },
          unauthorized: {
            title: "Não autorizado",
            description: "Autenticação obrigatória",
          },
          server: {
            title: "Erro no servidor",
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
            description: "Acesso negado",
          },
          notFound: {
            title: "Não encontrado",
            description: "Recurso não encontrado",
          },
          conflict: {
            title: "Conflito",
            description: "Ocorreu um conflito de dados",
          },
          unsavedChanges: {
            title: "Alterações não salvas",
            description: "As alterações não foram salvas",
          },
        },
        success: {
          title: "Sucesso",
          description: "Opções de acesso carregadas com sucesso",
        },
        post: {
          title: "Opções de acesso",
          description: "Obtém as opções de acesso disponíveis",
          response: {
            title: "Resposta das opções de acesso",
            description: "Opções de configuração de login disponíveis",
          },
          errors: {
            validation: {
              title: "Erro de validação",
              description: "Parâmetros de requisição inválidos",
            },
            unauthorized: {
              title: "Não autorizado",
              description: "Autenticação obrigatória",
            },
            server: {
              title: "Erro no servidor",
              description: "Ocorreu um erro interno no servidor",
            },
            unknown: {
              title: "Erro desconhecido",
              description: "Ocorreu um erro desconhecido",
            },
          },
          success: {
            description: "Opções de acesso carregadas com sucesso",
          },
        },
        enums: {
          socialProviders: {
            google: "Google",
            github: "GitHub",
            facebook: "Facebook",
          },
        },
        messages: {
          successMessage: "Opções de acesso carregadas com sucesso",
          passwordAuthDescription: "Entre com seu e-mail e senha",
          socialAuthDescription: "Entre com suas contas de redes sociais",
          continueWithProvider: "Continuar com {{provider}}",
          twoFactorRequired: "Segurança reforçada: 2FA obrigatório",
          standardSecurity: "Requisitos padrão de segurança",
          tryPasswordFirst: "Tente entrar com senha primeiro",
          useSocialLogin: "Usar acesso social",
          socialLoginFaster:
            "O acesso social é mais rápido para novos usuários",
        },
      },
      actions: {
        submit: "Entrar",
        submitting: "Entrando...",
      },
      fields: {
        email: {
          label: "Seu e-mail",
          description: "O e-mail usado ao criar sua conta.",
          placeholder: "Digite seu e-mail",
          validation: {
            required: "O e-mail é obrigatório",
            invalid: "Digite um endereço de e-mail válido",
          },
        },
        password: {
          label: "Sua senha",
          description: "Digite a senha que você definiu ao criar sua conta.",
          placeholder: "Digite sua senha",
          help: "Digite a senha da sua conta",
          validation: {
            required: "A senha é obrigatória",
            minLength: "A senha precisa ter pelo menos 8 caracteres",
          },
        },
        rememberMe: {
          label: "Manter minha conta conectada",
        },
      },
      groups: {
        credentials: {
          title: "Credenciais de acesso",
          description: "Informe seus dados para entrar",
        },
        options: {
          title: "Opções de acesso",
          description: "Preferências e configurações adicionais de login",
        },
        preferences: {
          title: "Preferências de acesso",
          description: "Opções adicionais de login",
        },
        advanced: {
          title: "Opções avançadas",
          description: "Configurações avançadas de login",
        },
      },
      footer: {
        forgotPassword: "Esqueceu a senha?",
        createAccount: "Ainda não tem conta? Criar conta",
      },
      response: {
        title: "Resposta de acesso",
        description: "Dados da resposta de login",
        success: "Login realizado",
        message: "Mensagem de status",
        user: {
          title: "Detalhes do usuário",
          description: "Informações do usuário conectado",
          id: "ID do usuário",
          email: "Endereço de e-mail",
          firstName: "Nome",
          lastName: "Sobrenome",
          privateName: "Nome privado",
          publicName: "Nome público",
          imageUrl: "Imagem de perfil",
        },
        sessionInfo: {
          title: "Informações da sessão",
          description: "Detalhes da sessão do usuário",
          expiresAt: "Expiração da sessão",
          rememberMeActive: "Manter conectado ativo",
          loginLocation: "Local de acesso",
        },
        nextSteps: {
          title: "Próximos passos",
          item: "Próximos passos",
        },
      },
      errors: {
        title: "Erro ao entrar",
        account_locked: "Conta bloqueada",
        accountLocked: "Conta bloqueada",
        accountLockedDescription:
          "Sua conta foi bloqueada. Entre em contato com o suporte.",
        invalid_credentials: "E-mail ou senha inválidos",
        two_factor_required: "Autenticação em dois fatores obrigatória",
        auth_error: "Ocorreu um erro de autenticação",
        user_not_found: "Usuário não encontrado",
        session_creation_failed: "Falha ao criar sessão",
        token_save_failed: "Falha ao salvar token de autenticação",
        validation: {
          title: "Falha na validação",
          description: "Confira os dados informados",
        },
        unauthorized: {
          title: "Falha ao entrar",
          description: "Credenciais inválidas",
        },
        unknown: {
          title: "Erro ao entrar",
          description: "Ocorreu um erro ao entrar na conta",
        },
        network: {
          title: "Erro de rede",
          description: "Falha na conexão",
        },
        forbidden: {
          title: "Acesso negado",
          description: "Acesso não permitido",
        },
        notFound: {
          title: "Usuário não encontrado",
          description: "Conta de usuário não encontrada",
        },
        unsaved: {
          title: "Alterações não salvas",
          description: "As alterações não foram salvas",
        },
        conflict: {
          title: "Conflito de acesso",
          description: "Foi detectado um conflito ao entrar",
        },
        server: {
          title: "Erro no servidor",
          description: "Ocorreu um erro interno no servidor",
        },
      },
      success: {
        title: "Login realizado",
        description: "Você entrou na sua conta",
        message: "Que bom ver você de volta! Login realizado com sucesso.",
      },
      token: {
        save: {
          failed: "Falha ao salvar token de autenticação",
          success: "Token de autenticação salvo com sucesso",
        },
      },
      process: {
        failed: "O processo de login falhou",
      },
      enums: {
        socialProviders: {
          google: "Google",
          github: "GitHub",
          facebook: "Facebook",
        },
      },
      dev: {
        quickLogin: "Acesso rápido (Dev)",
      },
    },
    resetPassword: {
      confirm: {
        category: "Usuários",

        title: "Confirmar redefinição de senha",
        description: "Confirme a redefinição definindo uma nova senha",
        tag: "Redefinição de senha",
        email: {
          title: "Senha redefinida com sucesso",
          subject: "Senha redefinida no {{appName}}",
          previewText:
            "Sua senha do {{appName}} foi redefinida. Entre e converse com {{modelCount}} modelos de IA.",
          greeting: "Oi {{name}},",
          successMessage:
            "Sua senha foi redefinida. Tudo pronto: entre e continue de onde parou.",
          loginButton: "Entrar no {{appName}}",
          promoText: "{{modelCount}} modelos de IA. Sem censura. Sem sermão.",
          securityWarning:
            "Não foi você quem redefiniu a senha? Fale com o suporte agora mesmo: sua conta pode estar em risco.",
        },
        groups: {
          verification: {
            title: "Verificação",
            description: "Confirme sua solicitação de redefinição de senha",
          },
          newPassword: {
            title: "Nova senha",
            description: "Defina sua nova senha",
          },
        },
        fields: {
          token: {
            label: "Token de redefinição",
            description: "O token de redefinição de senha recebido por e-mail",
            placeholder: "Digite o token de redefinição",
            help: "Procure o token de redefinição no seu e-mail e digite aqui",
            validation: {
              required: "O token de redefinição é obrigatório",
            },
          },
          email: {
            label: "Endereço de e-mail",
            description: "Seu endereço de e-mail",
            placeholder: "Digite seu endereço de e-mail",
            validation: {
              invalid: "Digite um endereço de e-mail válido",
            },
          },
          password: {
            label: "Nova senha",
            description: "Sua nova senha",
            placeholder: "Digite a nova senha",
            help: "Escolha uma senha forte com pelo menos 8 caracteres, combinando letras, números e símbolos",
            validation: {
              minLength: "A senha precisa ter pelo menos 8 caracteres",
            },
          },
          confirmPassword: {
            label: "Confirmar senha",
            description: "Confirme sua nova senha",
            placeholder: "Confirme a nova senha",
            validation: {
              minLength: "A senha precisa ter pelo menos 8 caracteres",
            },
          },
        },
        validation: {
          passwords: {
            mismatch: "As senhas não conferem",
          },
        },
        response: {
          title: "Resposta da redefinição de senha",
          description: "Resposta da confirmação de redefinição de senha",
          message: {
            label: "Mensagem",
            description: "Mensagem da resposta",
          },
          securityTip:
            "Considere ativar a autenticação em dois fatores para proteger melhor sua conta",
          nextSteps: [
            "Entre com sua nova senha",
            "Atualize a senha salva no seu navegador",
            "Considere ativar o 2FA para reforçar a segurança",
          ],
        },
        errors: {
          title: "Erro na redefinição de senha",
          no_email: "Nenhuma conta encontrada com esse endereço de e-mail",
          validation: {
            title: "Erro de validação",
            description: "Confira os dados informados e tente novamente",
            passwordsDoNotMatch: "As senhas não conferem",
          },
          unauthorized: {
            title: "Não autorizado",
            description: "Token de redefinição inválido ou expirado",
          },
          internal: {
            title: "Erro no servidor",
            description: "Ocorreu um erro interno no servidor",
          },
          unknown: {
            title: "Erro desconhecido",
            description: "Ocorreu um erro desconhecido",
          },
          network: {
            title: "Erro de rede",
            description: "Erro de conexão de rede",
          },
          forbidden: {
            title: "Acesso negado",
            description: "Você não tem permissão para realizar esta ação",
          },
          notFound: {
            title: "Não encontrado",
            description: "Token de redefinição não encontrado ou expirado",
          },
          unsaved: {
            title: "Alterações não salvas",
            description: "Há alterações não salvas",
          },
          conflict: {
            title: "Conflito",
            description: "Ocorreu um conflito ao processar sua solicitação",
          },
        },
        success: {
          title: "Senha redefinida",
          description: "Sua senha foi redefinida com sucesso",
          message: "Senha redefinida com sucesso",
          password_reset: "Sua senha foi redefinida com sucesso",
        },
        actions: {
          requestNewLink: "Pedir um novo link de redefinição",
        },
        emailTemplates: {
          confirm: {
            name: "E-mail de confirmação de redefinição de senha",
            description:
              "E-mail enviado aos usuários após a senha ser redefinida com sucesso",
            category: "Autenticação",
            preview: {
              publicName: {
                label: "Nome público",
                description: "Nome público de exibição do usuário",
              },
              userId: {
                label: "ID do usuário",
                description: "Identificador único do usuário",
              },
            },
          },
        },
      },
      request: {
        category: "Usuários",
        title: "Solicitar redefinição de senha",
        description: "Solicite a redefinição da senha",
        tag: "Redefinição de senha",
        ui: {
          title: "Redefina sua senha",
          subtitle:
            "Informe seu e-mail e enviaremos um link para redefinir sua senha",
          sendResetLink: "Enviar link de redefinição",
          alreadyHaveAccount: "Já tem conta? Entrar",
        },
        actions: {
          submitting: "Enviando...",
        },
        email: {
          title: "Redefina sua senha do {{appName}}",
          subject: "Pedido de redefinição de senha: {{appName}}",
          previewText:
            "Redefina sua senha do {{appName}}. O link vale por {{hours}} horas.",
          greeting: "Oi {{name}},",
          requestInfo:
            "Alguém pediu para redefinir a senha da sua conta no {{appName}}. Se foi você, clique no botão abaixo.",
          buttonText: "Redefinir minha senha",
          expirationInfo:
            "O link expira em {{hours}} horas. Se não foi você, ignore este e-mail: sua senha continua a mesma.",
          signoff: "Equipe {{appName}}",
          promoText: "{{modelCount}} modelos de IA. Sem censura. Sem sermão.",
        },
        groups: {
          emailInput: {
            title: "Informar e-mail",
            description:
              "Digite seu endereço de e-mail para receber as instruções de redefinição",
          },
        },
        fields: {
          email: {
            label: "Endereço de e-mail",
            description: "Digite seu endereço de e-mail",
            placeholder: "seu@email.com",
            help: "Digite o endereço de e-mail associado à sua conta",
            validation: {
              invalid: "Digite um endereço de e-mail válido",
            },
          },
        },
        response: {
          title: "Resposta da solicitação de redefinição",
          description: "Resposta da solicitação de redefinição de senha",
          success: {
            message: "Link de redefinição de senha enviado com sucesso",
          },
          deliveryInfo: {
            estimatedTime: "em até 5 minutos",
            expiresAt: "em 4 horas",
          },
          nextSteps: {
            checkEmail: "Confira sua caixa de entrada e a pasta de spam",
            clickLink: "Clique no link de redefinição no e-mail",
            createPassword: "Crie uma nova senha segura",
          },
        },
        errors: {
          title: "Erro",
          validation: {
            title: "Erro de validação",
            description: "Dados informados inválidos",
          },
          unauthorized: {
            title: "Não autorizado",
            description: "Solicitação não autorizada",
          },
          internal: {
            title: "Erro interno",
            description: "Erro interno do servidor",
          },
          unknown: {
            title: "Erro desconhecido",
            description: "Ocorreu um erro desconhecido",
          },
          network: {
            title: "Erro de rede",
            description: "Erro de conexão de rede",
          },
          forbidden: {
            title: "Acesso negado",
            description: "Acesso negado",
          },
          notFound: {
            title: "Não encontrado",
            description: "Recurso não encontrado",
          },
          unsaved: {
            title: "Alterações não salvas",
            description: "As alterações não foram salvas",
          },
          conflict: {
            title: "Conflito",
            description: "Ocorreu um conflito de dados",
          },
          no_email: "Nenhuma conta encontrada com esse endereço de e-mail",
          email_generation_failed: "Falha ao gerar o e-mail",
        },
        success: {
          title: "Solicitação enviada",
          description:
            "Solicitação de redefinição de senha enviada com sucesso",
        },
        post: {
          title: "Solicitar",
          description: "Endpoint de solicitação",
          form: {
            title: "Configuração da solicitação",
            description: "Configure os parâmetros da solicitação",
          },
          response: {
            title: "Resposta",
            description: "Dados da resposta da solicitação",
          },
          errors: {
            unauthorized: {
              title: "Não autorizado",
              description: "Autenticação obrigatória",
            },
            validation: {
              title: "Erro de validação",
              description: "Parâmetros de requisição inválidos",
            },
            server: {
              title: "Erro no servidor",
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
              description: "Acesso negado",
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
        emailTemplates: {
          request: {
            name: "E-mail de solicitação de redefinição de senha",
            description:
              "E-mail enviado aos usuários com um link para redefinir a senha",
            category: "Autenticação",
            preview: {
              publicName: {
                label: "Nome público",
                description: "Nome público de exibição do usuário",
              },
              userId: {
                label: "ID do usuário",
                description: "Identificador único do usuário",
              },
              passwordResetUrl: {
                label: "URL de redefinição de senha",
                description: "URL usada para redefinir a senha",
              },
            },
          },
        },
      },
      validate: {
        category: "Usuários",

        title: "Validar token de redefinição de senha",
        description: "Endpoint para validar o token de redefinição de senha",
        tag: "Validação de redefinição de senha",
        groups: {
          tokenInput: {
            title: "Validação do token",
            description: "Digite o token de redefinição de senha para validar",
          },
        },
        fields: {
          token: {
            label: "Token de redefinição",
            description: "Token de redefinição de senha recebido por e-mail",
            placeholder: "Digite o token de redefinição",
            help: "Digite o token que você recebeu no seu e-mail",
            validation: {
              required: "O token de redefinição é obrigatório",
            },
          },
        },
        response: {
          title: "Resultado da validação",
          description: "Resposta da validação do token",
          valid: "Token válido",
          message: "Mensagem de validação",
          validationMessage: "Validação do token de redefinição concluída",
          userId: "ID do usuário",
          expiresAt: "Expiração do token",
          nextSteps: {
            item: "Próximos passos após a validação",
            steps: [
              "Continue para definir sua nova senha",
              "Escolha uma senha forte e exclusiva",
            ],
          },
        },
        errors: {
          title: "Erro",
          validation: {
            title: "Erro de validação",
            description: "Falha na validação do token",
          },
          unauthorized: {
            title: "Não autorizado",
            description: "Token inválido ou expirado",
          },
          internal: {
            title: "Erro interno",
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
            description: "Acesso negado",
          },
          notFound: {
            title: "Não encontrado",
            description: "Token não encontrado",
          },
          unsaved: {
            title: "Alterações não salvas",
            description: "Alterações não salvas detectadas",
          },
          conflict: {
            title: "Conflito",
            description: "Ocorreu um conflito de dados",
          },
        },
        success: {
          title: "Token válido",
          description: "O token de redefinição de senha é válido",
        },
        post: {
          title: "Validar",
          description: "Endpoint de validação",
          form: {
            title: "Configuração da validação",
            description: "Configure os parâmetros de validação",
          },
          response: {
            title: "Resposta",
            description: "Dados da resposta de validação",
          },
          errors: {
            unauthorized: {
              title: "Não autorizado",
              description: "Autenticação obrigatória",
            },
            validation: {
              title: "Erro de validação",
              description: "Parâmetros de requisição inválidos",
            },
            server: {
              title: "Erro no servidor",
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
              description: "Acesso negado",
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
      actions: {
        back: "Voltar",
        submit: "Enviar",
        submitting: "Enviando...",
      },
      success: {
        password_reset: "Sua senha foi redefinida com sucesso.",
      },
      errors: {
        tokenValidationFailed: "Falha ao validar o token",
        userLookupFailed: "Falha ao consultar o usuário",
        tokenDeletionFailed: "Falha ao excluir o token",
        userDeletionFailed: "Falha ao excluir o usuário",
        resetFailed: "Falha ao redefinir a senha",
        tokenCreationFailed: "Falha ao criar o token de redefinição",
        noDataReturned: "Nenhum dado retornado pelo banco de dados",
        tokenInvalid: "O token de redefinição é inválido",
        tokenExpired: "O token de redefinição expirou",
        tokenVerificationFailed: "Falha ao verificar o token",
        userNotFound: "Usuário não encontrado",
        passwordUpdateFailed: "Falha ao atualizar a senha",
        passwordResetFailed: "Falha ao redefinir a senha",
        requestFailed: "Falha na solicitação de redefinição",
        emailMismatch: "O e-mail não confere",
        confirmationFailed: "Falha ao confirmar a redefinição de senha",
      },
    },
    signup: {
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
            description: "Configure os parâmetros de _components",
          },
          response: {
            title: "Resposta",
            description: "Dados da resposta de _components",
          },
          errors: {
            unauthorized: {
              title: "Não autorizado",
              description: "Autenticação obrigatória",
            },
            validation: {
              title: "Erro de validação",
              description: "Parâmetros de requisição inválidos",
            },
            server: {
              title: "Erro no servidor",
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
              description: "Acesso negado",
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
      title: "Criar conta",
      description: "Endpoint de cadastro de usuário",
      tag: "Autenticação",
      form: {
        title: "Boas-vindas à IA sem censura",
        description:
          "Ajude a construir uma IA sem censura, com privacidade em primeiro lugar e de fato independente. O unbottled.ai é open source e movido pela comunidade: criar sua conta apoia o desenvolvimento de uma IA que respeita sua liberdade.",
      },
      actions: {
        submit: "Criar conta",
        submitting: "Criando conta...",
      },
      fields: {
        privateName: {
          label: "Seu nome privado",
          description:
            "Como a IA vai chamar você em conversas privadas. Fica só entre você e a IA, totalmente privado.",
          placeholder: "Digite seu nome",
          validation: {
            required: "O nome privado é obrigatório",
            minLength: "O nome precisa ter pelo menos 2 caracteres",
            maxLength: "O nome precisa ter menos de 100 caracteres",
          },
        },
        publicName: {
          label: "Seu nome público",
          description:
            "Sua identidade em chats públicos e fóruns. Outros usuários e IAs verão este nome. Escolha bem: é ele que representa você na comunidade.",
          placeholder: "Digite o nome de exibição",
          validation: {
            required: "O nome de exibição é obrigatório",
            minLength: "O nome de exibição precisa ter pelo menos 2 caracteres",
            maxLength: "O nome de exibição precisa ter menos de 100 caracteres",
          },
        },
        email: {
          label: "Seu e-mail",
          description:
            "Seu e-mail de acesso e contato. Mantido em sigilo, nunca compartilhado com outros usuários ou IAs.",
          placeholder: "Digite o endereço de e-mail",
          help: "Este será seu e-mail de acesso e principal meio de contato",
          validation: {
            required: "O e-mail é obrigatório",
            invalid: "Digite um endereço de e-mail válido",
          },
        },
        password: {
          label: "Sua senha",
          description:
            "Senhas fortes protegem sua conta. Em breve teremos criptografia de ponta a ponta: a partir daí, redefinir a senha apagará seu histórico de mensagens, já que só você terá a chave de descriptografia. Guarde em um lugar seguro.",
          placeholder: "Digite a senha",
          validation: {
            required: "A senha é obrigatória",
            minLength: "A senha precisa ter pelo menos 8 caracteres",
            complexity:
              "A senha precisa conter letra maiúscula, letra minúscula e um número",
          },
        },
        confirmPassword: {
          label: "Confirme sua senha",
          validation: {
            required: "Confirme sua senha",
            minLength: "A senha precisa ter pelo menos 8 caracteres",
            mismatch: "As senhas não conferem",
          },
        },
        subscribeToNewsletter: {
          label: "Assinar newsletter",
          description:
            "Novidades ocasionais sobre novos modelos e recursos. Sem spam, só o que importa.",
        },
        acceptTerms: {
          label: "Aceitar Termos e Condições",
          description:
            "Nossos termos e condições respeitam sua liberdade e privacidade.",
          termsLink: "termos",
          conditionsLink: "política de privacidade",
          descriptionPrefix: "Nossos",
          descriptionAnd: "e nossa",
          descriptionSuffix: "respeitam sua liberdade.",
          validation: {
            required:
              "Você precisa aceitar os termos e condições para continuar",
          },
        },
        referralCode: {
          label: "Código de indicação (opcional)",
          description:
            "Tem um amigo no unbottled.ai? Digite o código dele para apoiá-lo. Ele ganha uma recompensa por trazer você.",
          placeholder: "Digite o código de indicação (opcional)",
          labelPrefilled: "Código de indicação",
          descriptionPrefilled:
            "Seu amigo ganha uma recompensa quando você cria sua conta.",
        },
        supportedSkillId: {
          label: "Apoiar um criador",
          description:
            "Seu cadastro apoia o criador desta skill com um bônus de +5% sobre suas assinaturas.",
          selectorTitle: "Apoiar um criador",
          selectorDescription:
            "Você favoritou skills feitas por criadores independentes. Escolha um para apoiar: ele recebe +5% das suas assinaturas. Você pode mudar quando quiser.",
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
        title: "Erro ao criar conta",
        validation: {
          title: "Erro de validação",
          description: "Confira os dados informados e tente novamente",
        },
        unauthorized: {
          title: "Não autorizado",
          description: "Autenticação obrigatória",
        },
        server: {
          title: "Erro no servidor",
          description: "Ocorreu um erro interno no servidor",
        },
        unknown: {
          title: "Erro desconhecido",
          description: "Ocorreu um erro inesperado",
        },
        conflict: {
          title: "Conflito de conta",
          description: "Já existe uma conta cadastrada com este e-mail",
        },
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
        internal: {
          title: "Erro interno",
          description: "Ocorreu um erro interno",
        },
      },
      emailCheck: {
        title: "Verificação de disponibilidade de e-mail",
        description:
          "Verifique se o e-mail está disponível para criar uma conta",
        tag: "Verificação de e-mail",
        fields: {
          email: {
            label: "Endereço de e-mail",
            description: "E-mail para verificar",
            placeholder: "Digite o endereço de e-mail",
            validation: {
              invalid: "Formato de e-mail inválido",
            },
          },
        },
        response: {
          title: "Resposta da verificação de e-mail",
          description: "Resultado da verificação de disponibilidade de e-mail",
          available: "E-mail disponível",
          message: "Mensagem de disponibilidade",
        },
        errors: {
          validation: {
            title: "E-mail inválido",
            description: "Digite um endereço de e-mail válido",
          },
          internal: {
            title: "Erro ao verificar e-mail",
            description: "Erro ao verificar a disponibilidade do e-mail",
          },
          unknown: {
            title: "Erro desconhecido",
            description: "Ocorreu um erro inesperado",
          },
          conflict: {
            title: "E-mail já em uso",
            description: "Este e-mail já está cadastrado",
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
            description:
              "O serviço de verificação de e-mail não está disponível",
          },
          unauthorized: {
            title: "Não autorizado",
            description: "Autenticação obrigatória para verificar o e-mail",
          },
          unsaved: {
            title: "Alterações não salvas",
            description: "Você tem alterações não salvas",
          },
        },
        success: {
          title: "Verificação de e-mail concluída",
          description: "Disponibilidade do e-mail verificada com sucesso",
        },
      },
      post: {
        title: "Criar conta",
        description: "Endpoint de cadastro",
        form: {
          title: "Configuração do cadastro",
          description: "Configure os parâmetros de cadastro",
        },
        response: {
          title: "Resposta",
          description: "Dados da resposta de cadastro",
          success: "Conta criada",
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
            description: "Parâmetros de requisição inválidos",
          },
          server: {
            title: "Erro no servidor",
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
            description: "Acesso negado",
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
          processing: "Processando cadastro com sucesso",
        },
      },
      response: {
        title: "Resposta",
        description: "Dados da resposta de cadastro",
        success: "Conta criada",
        message: "Mensagem de status",
        user: {
          id: "ID do usuário",
          email: "Endereço de e-mail",
          firstName: "Nome",
          lastName: "Sobrenome",
          privateName: "Nome privado",
          publicName: "Nome público",
          imageUrl: "URL da imagem de perfil",
          verificationRequired: "Verificação obrigatória",
        },
        verificationInfo: {
          title: "Verificação de e-mail",
          description: "Detalhes sobre o processo de verificação de e-mail",
          emailSent: "E-mail enviado",
          expiresAt: "Expiração da verificação",
          checkSpamFolder: "Verifique a pasta de spam",
        },
        nextSteps: "Próximos passos",
      },
      success: {
        title: "Conta criada",
        description: "Sua conta foi criada com sucesso",
      },
      admin_notification: {
        title: "Novo cadastro de usuário",
        subject: "Novo cadastro de usuário - {{privateName}}",
        preview: "Novo usuário {{privateName}} criou uma conta",
        message: "Um novo usuário criou conta no {{appName}}",
        privateName: "Nome privado",
        publicName: "Nome público",
        email: "E-mail",
        locale: "Idioma",
        creditBalance: "Saldo de créditos",
        leadCreditBalance: "Saldo de créditos do lead",
        signup_preferences: "Preferências de cadastro",
        user_details: "Detalhes do usuário",
        basic_information: "Informações básicas",
        signup_type: "Tipo de cadastro",
        direct_signup: "Cadastro direto",
        newsletter: "Newsletter",
        subscribed: "Inscrito",
        not_subscribed: "Não inscrito",
        signup_details: "Detalhes do cadastro",
        signup_date: "Data do cadastro",
        user_id: "ID do usuário",
        recommended_next_steps: "Próximos passos recomendados",
        direct_recommendation:
          "Revise o perfil do usuário e a configuração de pagamento",
        contact_user: "Entrar em contato com o usuário",
        footer: "Esta é uma notificação automática do {{appName}}",
      },
      email: {
        subject: "Tudo certo! O {{appName}} está pronto para você",
        previewText:
          "Oi {{privateName}}, sua conta está pronta. Converse com Claude, GPT, Gemini, DeepSeek e mais {{modelCount}} modelos. Grátis, sem cartão.",
        headline: "Sua IA está esperando.",
        greeting: "Oi {{privateName}},",
        intro:
          "Boas-vindas ao {{appName}}. Tudo o que você curte no ChatGPT, mais modelos open source e sem censura. Uma conta, um só lugar.",
        models: {
          title: "{{modelCount}} modelos em 3 categorias",
          mainstream: "Principais",
          open: "Código aberto",
          uncensored: "Sem censura",
        },
        free: {
          title: "O que você ganha grátis, para sempre:",
          credits:
            "{{freeCreditsSignedIn}} créditos grátis todo mês, ou {{freeCreditsMax}} assinando a newsletter. Sem cartão.",
          allModels: "Acesso a todos os {{modelCount}} modelos de IA",
          uncensored:
            "Modelos sem censura que realmente respondem às suas perguntas",
          chatModes: "Modos de chat Privado, Anônimo, Compartilhado e Público",
          noCard: "Sem precisar de cartão de crédito. Nunca.",
        },
        ctaButton: "Começar a conversar agora",
        upgrade: {
          title: "Quer mais?",
          desc: "Os planos começam em {{subscriptionPrice}}/mês para {{subscriptionCredits}} créditos e vão até {{ultraCredits}} créditos por {{ultraPrice}}. Assinantes podem recarregar com pacotes que nunca expiram.",
          cta: "Ver os planos",
        },
        signoff: "Boas conversas,\nEquipe {{appName}}",
        ps: "P.S.: Use o modo Anônimo para manter as conversas só no seu dispositivo. Nunca salvamos essas conversas nos nossos servidores (mídias geradas ficam armazenadas temporariamente por motivos técnicos).",
      },
      emailTemplates: {
        welcome: {
          name: "E-mail de boas-vindas do cadastro",
          description:
            "E-mail de boas-vindas enviado aos usuários após criar a conta",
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
        adminSignup: {
          name: "E-mail de notificação de cadastro para admins",
          description:
            "E-mail enviado aos administradores quando um novo usuário cria conta",
          category: "Administração",
          preview: {
            privateName: {
              label: "Nome privado",
            },
            publicName: {
              label: "Nome público",
            },
            email: {
              label: "Endereço de e-mail",
            },
            userId: {
              label: "ID do usuário",
            },
            subscribeToNewsletter: {
              label: "Assinatura da newsletter",
            },
          },
        },
      },
    },
  },
  search: {
    category: "Usuários",

    title: "Buscar usuários",
    description: "Busque usuários na plataforma",
    tag: "Busca de usuários",
    container: {
      title: "Contêiner de busca",
      description: "Contêiner de busca de usuários",
    },
    groups: {
      searchCriteria: {
        title: "Critérios de busca",
        description: "Defina os parâmetros da busca",
      },
      filters: {
        title: "Filtros avançados",
        description: "Opções adicionais de filtragem",
      },
      pagination: {
        title: "Paginação",
        description: "Controle como os resultados são paginados",
      },
    },
    fields: {
      search: {
        label: "Termo de busca",
        description: "Digite os termos da busca",
        placeholder: "Buscar usuários...",
        help: "Busque por nome, e-mail ou empresa",
        validation: {
          minLength: "O termo de busca precisa ter pelo menos 2 caracteres",
        },
      },
      roles: {
        label: "Papéis do usuário",
        description: "Filtrar por papéis de usuário",
        placeholder: "Selecione papéis...",
        help: "Selecione um ou mais papéis para filtrar",
      },
      status: {
        label: "Status do usuário",
        description: "Filtrar por status do usuário",
        placeholder: "Selecione o status...",
        help: "Filtre por usuários ativos, inativos ou todos",
      },
      limit: {
        label: "Limite",
        description: "Número máximo de resultados",
        help: "Defina quantos resultados retornar (padrão: 10)",
      },
      offset: {
        label: "Deslocamento",
        description: "Número de resultados a pular",
        help: "Defina o deslocamento da paginação (padrão: 0)",
      },
    },
    status: {
      active: "Ativo",
      inactive: "Inativo",
      all: "Todos",
    },
    response: {
      title: "Resultados da busca",
      description: "Resultados da busca de usuários",
      success: {
        badge: "Sucesso",
      },
      message: {
        content: "Mensagem do resultado da busca",
      },
      searchInfo: {
        title: "Informações da busca",
        description: "Detalhes sobre a operação de busca",
        searchTerm: "Termo buscado",
        appliedFilters: "Filtros aplicados",
        searchTime: "Tempo de busca",
        totalResults: "Total de resultados",
      },
      pagination: {
        title: "Informações de paginação",
        description: "Informações de navegação entre páginas",
        currentPage: "Página atual",
        totalPages: "Total de páginas",
        itemsPerPage: "Itens por página",
        totalItems: "Total de itens",
        hasMore: "Tem próxima",
        hasPrevious: "Tem anterior",
      },
      actions: {
        title: "Ações disponíveis",
        description: "Ações que você pode executar nos resultados",
        type: "Tipo de ação",
        label: "Ação",
        href: "Link",
      },
      users: {
        label: "Usuários encontrados",
        description: "Lista de usuários correspondentes",
        item: {
          title: "Usuário",
          description: "Informações da conta do usuário",
        },
        id: "ID do usuário",
        leadId: "ID do lead",
        isPublic: "Público",
        firstName: "Nome",
        lastName: "Sobrenome",
        privateName: "Nome privado",
        publicName: "Nome público",
        company: "Empresa",
        email: "E-mail",
        imageUrl: "Avatar",
        isActive: "Ativo",
        emailVerified: "E-mail verificado",
        requireTwoFactor: "2FA obrigatório",
        marketingConsent: "Consentimento de marketing",
        userRoles: {
          item: {
            title: "Papel",
            description: "Atribuição de papel do usuário",
          },
          id: "ID do papel",
          role: "Papel",
        },
        createdAt: "Criado em",
        updatedAt: "Atualizado em",
      },
    },
    columns: {
      firstName: "Nome",
      lastName: "Sobrenome",
      privateName: "Nome privado",
      publicName: "Nome público",
      email: "E-mail",
      company: "Empresa",
      userRoles: "Papéis",
    },
    errors: {
      validation: {
        title: "Erro de validação",
        description: "Parâmetros de busca inválidos",
      },
      unauthorized: {
        title: "Não autorizado",
        description: "Busca não autorizada",
      },
      internal: {
        title: "Erro interno",
        description: "Erro interno do servidor",
      },
      unknown: {
        title: "Erro desconhecido",
        description: "Ocorreu um erro desconhecido",
      },
      network: {
        title: "Erro de rede",
        description: "Erro de conexão de rede",
      },
      forbidden: {
        title: "Acesso negado",
        description: "Acesso negado",
      },
      notFound: {
        title: "Não encontrado",
        description: "Nenhum usuário encontrado",
      },
      conflict: {
        title: "Conflito",
        description: "Ocorreu um conflito na busca",
      },
      unsavedChanges: {
        title: "Alterações não salvas",
        description: "As alterações não foram salvas",
      },
    },
    success: {
      title: "Busca concluída",
      description: "Busca realizada com sucesso",
    },
    post: {
      title: "Buscar",
      description: "Endpoint de busca",
      form: {
        title: "Configuração da busca",
        description: "Configure os parâmetros da busca",
      },
      response: {
        title: "Resposta",
        description: "Dados da resposta da busca",
      },
      errors: {
        unauthorized: {
          title: "Não autorizado",
          description: "Autenticação obrigatória",
        },
        validation: {
          title: "Erro de validação",
          description: "Parâmetros de requisição inválidos",
        },
        server: {
          title: "Erro no servidor",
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
          description: "Acesso negado",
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
  "session-cleanup": {
    category: "Usuários",

    post: {
      title: "Limpeza de sessões",
      description: "Limpe sessões e tokens expirados de usuários",
      tag: "Limpeza de sessões",
      container: {
        title: "Limpeza de sessões",
        description: "Configure e execute a limpeza de sessões",
      },
      fields: {
        sessionRetentionDays: {
          label: "Dias de retenção de sessões",
          description: "Número de dias para manter sessões",
        },
        tokenRetentionDays: {
          label: "Dias de retenção de tokens",
          description: "Número de dias para manter tokens",
        },
        batchSize: {
          label: "Tamanho do lote",
          description: "Número de registros processados por lote",
        },
        dryRun: {
          label: "Simulação",
          description: "Executa sem excluir registros de fato",
        },
      },
      response: {
        sessionsDeleted: "Sessões excluídas",
        tokensDeleted: "Tokens excluídos",
        totalProcessed: "Total processado",
        executionTimeMs: "Tempo de execução (ms)",
      },
      errors: {
        unauthorized: {
          title: "Não autorizado",
          description:
            "Você precisa ser administrador para executar a limpeza de sessões",
        },
        forbidden: {
          title: "Acesso negado",
          description: "Acesso negado",
        },
        server: {
          title: "Erro no servidor",
          description: "Erro interno do servidor durante a limpeza",
        },
        unknown: {
          title: "Erro desconhecido",
          description: "Ocorreu um erro desconhecido",
        },
        validation: {
          title: "Erro de validação",
          description: "Configuração de limpeza inválida",
        },
      },
      success: {
        title: "Limpeza de sessões concluída",
        description: "Sessões e tokens limpos com sucesso",
      },
    },
    task: {
      name: "user-session-cleanup",
      description:
        "Limpa sessões expiradas de usuários para manter a segurança do sistema",
      purpose:
        "Remove sessões expiradas para manter a segurança e o desempenho",
      impact:
        "Melhora o desempenho e a segurança do sistema ao remover dados de sessões antigas",
      rollback: "Rollback não se aplica a operações de limpeza",
    },
    errors: {
      default: "Ocorreu um erro durante a limpeza de sessões",
      execution_failed: {
        title: "Falha na limpeza de sessões",
        description: "Falha ao limpar sessões expiradas",
      },
      partial_failure: {
        title: "Falha parcial na limpeza de sessões",
        description: "Algumas sessões não puderam ser limpas",
      },
      unknown_error: {
        title: "Erro desconhecido na limpeza de sessões",
        description:
          "Ocorreu um erro desconhecido durante a limpeza de sessões",
      },
      invalid_session_retention: {
        title: "Retenção de sessões inválida",
        description: "Período de retenção de sessões inválido",
      },
      invalid_token_retention: {
        title: "Retenção de tokens inválida",
        description: "Período de retenção de tokens inválido",
      },
      invalid_batch_size: {
        title: "Tamanho de lote inválido",
        description: "Tamanho de lote inválido para a limpeza",
      },
      validation_failed: {
        title: "Falha na validação",
        description: "Falha na validação da configuração de limpeza de sessões",
      },
    },
    success: {
      title: "Limpeza de sessões concluída",
      description: "Sessões expiradas limpas com sucesso",
    },
    monitoring: {
      alertTrigger: "A tarefa de limpeza de sessões falhou",
    },
    documentation: {
      overview:
        "Esta tarefa remove sessões expiradas de usuários do sistema para manter a segurança e o desempenho",
    },
  },
  sessionCleanup: {
    category: "Usuários",

    post: {
      title: "Limpeza de sessões",
      description: "Limpe sessões e tokens expirados de usuários",
      tag: "Limpeza de sessões",
      container: {
        title: "Limpeza de sessões",
        description: "Configure e execute a limpeza de sessões",
      },
      fields: {
        sessionRetentionDays: {
          label: "Dias de retenção de sessões",
          description: "Número de dias para manter sessões",
        },
        tokenRetentionDays: {
          label: "Dias de retenção de tokens",
          description: "Número de dias para manter tokens",
        },
        batchSize: {
          label: "Tamanho do lote",
          description: "Número de registros processados por lote",
        },
        dryRun: {
          label: "Simulação",
          description: "Executa sem excluir registros de fato",
        },
      },
      response: {
        sessionsDeleted: "Sessões excluídas",
        tokensDeleted: "Tokens excluídos",
        totalProcessed: "Total processado",
        executionTimeMs: "Tempo de execução (ms)",
      },
      errors: {
        unauthorized: {
          title: "Não autorizado",
          description:
            "Você precisa ser administrador para executar a limpeza de sessões",
        },
        forbidden: {
          title: "Acesso negado",
          description: "Acesso negado",
        },
        server: {
          title: "Erro no servidor",
          description: "Erro interno do servidor durante a limpeza",
        },
        unknown: {
          title: "Erro desconhecido",
          description: "Ocorreu um erro desconhecido",
        },
        validation: {
          title: "Erro de validação",
          description: "Configuração de limpeza inválida",
        },
      },
      success: {
        title: "Limpeza de sessões concluída",
        description: "Sessões e tokens limpos com sucesso",
      },
    },
    task: {
      name: "user-session-cleanup",
      description:
        "Limpa sessões expiradas de usuários para manter a segurança do sistema",
      purpose:
        "Remove sessões expiradas para manter a segurança e o desempenho",
      impact:
        "Melhora o desempenho e a segurança do sistema ao remover dados de sessões antigas",
      rollback: "Rollback não se aplica a operações de limpeza",
    },
    errors: {
      default: "Ocorreu um erro durante a limpeza de sessões",
      execution_failed: {
        title: "Falha na limpeza de sessões",
        description: "Falha ao limpar sessões expiradas",
      },
      partial_failure: {
        title: "Falha parcial na limpeza de sessões",
        description: "Algumas sessões não puderam ser limpas",
      },
      unknown_error: {
        title: "Erro desconhecido na limpeza de sessões",
        description:
          "Ocorreu um erro desconhecido durante a limpeza de sessões",
      },
      invalid_session_retention: {
        title: "Retenção de sessões inválida",
        description: "Período de retenção de sessões inválido",
      },
      invalid_token_retention: {
        title: "Retenção de tokens inválida",
        description: "Período de retenção de tokens inválido",
      },
      invalid_batch_size: {
        title: "Tamanho de lote inválido",
        description: "Tamanho de lote inválido para a limpeza",
      },
      validation_failed: {
        title: "Falha na validação",
        description: "Falha na validação da configuração de limpeza de sessões",
      },
    },
    success: {
      title: "Limpeza de sessões concluída",
      description: "Sessões expiradas limpas com sucesso",
    },
    monitoring: {
      alertTrigger: "A tarefa de limpeza de sessões falhou",
    },
    documentation: {
      overview:
        "Esta tarefa remove sessões expiradas de usuários do sistema para manter a segurança e o desempenho",
    },
  },
  userRoles: {
    errors: {
      find_failed: "Falha ao buscar papéis do usuário",
      batch_find_failed: "Falha ao buscar papéis de usuários em lote",
      not_found: "Papel do usuário não encontrado",
      lookup_failed: "Falha ao consultar papel do usuário",
      add_failed: "Falha ao adicionar papel ao usuário",
      no_data_returned: "Nenhum dado retornado pelo banco de dados",
      remove_failed: "Falha ao remover papel do usuário",
      check_failed: "Falha ao verificar se o usuário possui o papel",
      delete_failed: "Falha ao excluir papéis do usuário",
      endpoint_not_created:
        "O endpoint de papéis de usuário ainda não foi criado",
    },
    post: {
      title: "Papéis do usuário",
      description: "Endpoint de papéis do usuário",
      form: {
        title: "Configuração de papéis do usuário",
        description: "Configure os parâmetros de papéis do usuário",
      },
      response: {
        title: "Resposta",
        description: "Dados da resposta de papéis do usuário",
      },
      errors: {
        unauthorized: {
          title: "Não autorizado",
          description: "Autenticação obrigatória",
        },
        validation: {
          title: "Erro de validação",
          description: "Parâmetros de requisição inválidos",
        },
        server: {
          title: "Erro no servidor",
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
          description: "Acesso negado",
        },
        notFound: {
          title: "Não encontrado",
          description: "Recurso não encontrado",
        },
        conflict: {
          title: "Conflito",
          description: "Ocorreu um conflito de dados",
        },
        database_connection_failed: {
          title: "Falha na conexão com o banco de dados",
          description: "Não foi possível conectar ao banco de dados",
        },
      },
      success: {
        title: "Sucesso",
        description: "Operação concluída com sucesso",
      },
    },
    enums: {
      userRole: {
        public: "Público",
        customer: "Cliente",
        partnerAdmin: "Admin parceiro",
        partnerEmployee: "Colaborador parceiro",
        admin: "Admin",
        cliOff: "CLI desativada",
        cliAuthBypass: "Bypass de auth da CLI",
        aiToolOff: "Ferramenta de IA desativada",
        webOff: "Web desativada",
        mcpOff: "MCP desativado",
        mcpVisible: "MCP visível",
        productionOff: "Produção desativada",
        skillOff: "Skill desativada",
      },
    },
  },
  profileVisibility: {
    public: "Público",
    private: "Privado",
    contactsOnly: "Apenas contatos",
  },
  contactMethods: {
    email: "E-mail",
    phone: "Telefone",
    sms: "SMS",
    whatsapp: "WhatsApp",
  },
  theme: {
    light: "Claro",
    dark: "Escuro",
    system: "Sistema",
  },
  userDetailLevel: {
    minimal: "Mínimo",
    standard: "Padrão",
    complete: "Completo",
  },
  language: {
    it: "Italiano",
    es: "Espanhol",
    sk: "Eslovaco",
    en: "Inglês",
    de: "Alemão",
    pl: "Polonês",
    fr: "Francês",
  },
  timezone: {
    utc: "UTC",
    america_new_york: "America/New_York",
    america_los_angeles: "America/Los_Angeles",
    europe_london: "Europe/London",
    europe_berlin: "Europe/Berlin",
    europe_warsaw: "Europe/Warsaw",
    asia_tokyo: "Asia/Tokyo",
    australia_sydney: "Australia/Sydney",
  },
  errors: {
    emailAlreadyInUse: "Este endereço de e-mail já está em uso",
    locale_required: "A localidade é obrigatória",
    auth_required:
      "Autenticação obrigatória. É necessário um destes papéis: {{roles}}",
    auth_retrieval_failed: "Falha ao recuperar a autenticação: {{error}}",
    not_found: "Usuário não encontrado",
    not_found_by_id: "Nenhum usuário encontrado com o ID {{userId}}",
    not_found_by_email: "Nenhum usuário encontrado com o e-mail {{email}}",
    roles_lookup_failed: "Falha ao consultar os papéis do usuário {{userId}}",
    roles_batch_fetch_failed:
      "Falha ao buscar papéis em lote para {{count}} usuários",
    id_lookup_failed: "Falha ao consultar o usuário {{userId}}: {{error}}",
    email_lookup_failed:
      "Falha ao consultar o usuário pelo e-mail {{email}}: {{error}}",
    email_check_failed: "Falha ao verificar o e-mail {{email}}: {{error}}",
    email_duplicate_check_failed:
      "Falha ao verificar o e-mail {{email}} entre outros usuários (excluindo {{excludeUserId}}): {{error}}",
    search_failed: "Falha ao buscar usuários para {{query}}: {{error}}",
    list_failed: "Falha ao listar usuários: {{error}}",
    email_already_in_use: "Este endereço de e-mail já está em uso",
    creation_failed: "Falha ao criar usuário: {{error}}",
    no_data_returned: "Nenhum dado retornado pelo banco de dados",
    password_hashing_failed:
      "Falha ao gerar hash da senha para {{email}}: {{error}}",
    not_implemented_on_native:
      "Este recurso não está implementado no React Native",
    count_failed: "Falha ao obter a contagem de usuários: {{error}}",
  },
  userNoteType: {
    note: "Nota",
    call: "Ligação",
    email: "E-mail",
    meeting: "Reunião",
    task: "Tarefa",
  },
  notifications: {
    profileUpdated: {
      title: "Perfil atualizado",
      description: "Seu perfil foi atualizado com sucesso",
    },
    updateFailed: {
      title: "Falha ao atualizar",
      description: "Não foi possível atualizar seu perfil. Tente novamente.",
    },
  },
};
