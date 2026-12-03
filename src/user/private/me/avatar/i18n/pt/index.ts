import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  category: "Perfil do usuário",

  tag: "avatar",
  errors: {
    user_not_found: "Usuário {{userId}} não encontrado",
    failed_to_upload_avatar:
      "Não foi possível enviar a foto de perfil de {{userId}} ({{error}})",
    failed_to_delete_avatar:
      "Não foi possível remover a foto de perfil de {{userId}} ({{error}})",
    invalid_file_type:
      "Tipo de arquivo {{providedType}} inválido. Tipos aceitos: {{allowedTypes}}",
    file_too_large:
      "O arquivo tem {{providedSize}} e ultrapassa o limite de {{maxSize}}",
  },
  debug: {
    uploadingUserAvatar: "Enviando foto de perfil",
    errorUploadingUserAvatar: "Erro ao enviar a foto de perfil",
    deletingUserAvatar: "Removendo foto de perfil",
    errorDeletingUserAvatar: "Erro ao remover a foto de perfil",
  },
  success: {
    uploaded: "Foto de perfil enviada",
    deleted: "Foto de perfil removida",
    nextSteps: {
      visible: "Sua foto já aparece no perfil",
      update:
        "Você pode trocar a foto quando quiser nas configurações do perfil",
      default: "Seu perfil voltou a mostrar o avatar padrão",
      uploadNew:
        "Você pode enviar outra foto quando quiser nas configurações do perfil",
    },
  },
  upload: {
    title: "Enviar foto de perfil",
    titleShort: "Enviar foto de perfil",
    description: "Envie uma imagem para usar no seu perfil",
    groups: {
      fileUpload: {
        title: "Envio de arquivo",
        description: "Escolha e envie a imagem do seu perfil",
      },
    },
    fields: {
      file: {
        label: "Foto de perfil",
        description: "Escolha uma imagem para o seu perfil",
        placeholder: "Escolha uma imagem...",
        help: "Envie uma imagem (JPG, PNG ou GIF) de até 5 MB",
        validation: {
          maxSize: "O arquivo precisa ter menos de 5 MB",
          imageOnly: "Só é possível enviar arquivos de imagem",
          unsupportedFormat:
            "Formato de imagem incompatível. Use JPEG, PNG, WebP ou GIF.",
        },
      },
    },
    response: {
      title: "Resposta do envio",
      label: "Resultado do envio",
      description: "Resposta do envio da foto de perfil",
      success: "Envio concluído",
      message: "Sua foto foi enviada",
      avatarUrl: "URL da foto de perfil",
      uploadTime: "Hora do envio",
      nextSteps: {
        item: "Próximo passo",
      },
    },
    errors: {
      validation: {
        title: "Erro de validação",
        description: "O arquivo enviado está inválido ou corrompido",
      },
      unauthorized: {
        title: "Acesso não autorizado",
        description: "Entre na sua conta para enviar uma foto de perfil",
      },
      server: {
        title: "Erro no servidor",
        description: "Não foi possível processar o envio da foto",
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
        description: "A conexão falhou durante o envio",
      },
      forbidden: {
        title: "Acesso negado",
        description: "Você não tem permissão para enviar uma foto de perfil",
      },
      notFound: {
        title: "Não encontrado",
        description: "Não encontramos o recurso solicitado",
      },
      unsaved: {
        title: "Alterações não salvas",
        description: "Há alterações que ainda não foram salvas",
      },
      conflict: {
        title: "Conflito",
        description: "Ocorreu um conflito durante o envio",
      },
    },
    success: {
      title: "Foto de perfil enviada",
      description: "Sua nova foto de perfil foi enviada",
    },
  },
  delete: {
    title: "Remover foto de perfil",
    titleShort: "Remover foto de perfil",
    description: "Remova a foto atual do perfil",
    response: {
      title: "Resposta da remoção",
      label: "Resultado da remoção",
      description: "Resposta da remoção da foto de perfil",
      success: "Remoção concluída",
      message: "Sua foto de perfil foi removida",
      nextSteps: {
        item: "Próximo passo",
      },
    },
    errors: {
      validation: {
        title: "Erro de validação",
        description: "A solicitação para remover a foto de perfil é inválida",
      },
      unauthorized: {
        title: "Acesso não autorizado",
        description: "Entre na sua conta para remover sua foto de perfil",
      },
      server: {
        title: "Erro no servidor",
        description: "Não foi possível remover a foto de perfil",
      },
      internal: {
        title: "Erro interno",
        description: "Ocorreu um erro interno no servidor",
      },
      unknown: {
        title: "Erro desconhecido",
        description: "Ocorreu um erro inesperado durante a remoção",
      },
      network: {
        title: "Erro de rede",
        description: "A conexão falhou durante a remoção",
      },
      forbidden: {
        title: "Acesso negado",
        description: "Você não tem permissão para remover esta foto de perfil",
      },
      notFound: {
        title: "Não encontrado",
        description: "A foto a remover não foi encontrada",
      },
      unsaved: {
        title: "Alterações não salvas",
        description: "Há alterações que ainda não foram salvas",
      },
      conflict: {
        title: "Conflito",
        description: "Ocorreu um conflito durante a remoção",
      },
    },
    success: {
      title: "Foto de perfil removida",
      description: "Sua foto de perfil foi removida",
    },
  },
};
