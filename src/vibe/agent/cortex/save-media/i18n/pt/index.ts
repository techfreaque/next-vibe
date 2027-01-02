import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  post: {
    title: "Guardar mídia no Cortex",
    titleShort: "Guardar no Cortex",
    description:
      "Guarde uma imagem, um vídeo ou uma gravação para sempre, mesmo que apague a conversa de origem.",
    aiDescription:
      "Guarda de vez um arquivo gerado ou enviado. /gens/ e /uploads/ são coleções automáticas ligadas aos chats: apagar um chat apaga a mídia dele. Esta ferramenta armazena uma cópia independente do arquivo e escreve um arquivo do Cortex que a exibe (pasta padrão /documents/media/). Apagar o chat depois não afeta a cópia. Passe source: um caminho /gens/ ou /uploads/ do cortex-list, ou a URL exata do arquivo armazenado (imageUrl, audioUrl, videoUrl) de um arquivo criado ou enviado aqui. path opcional: onde fica o arquivo do Cortex, em /documents/ ou /memories/, terminando em .md. title opcional. Indisponível em chats anônimos. Retorna path, link (coloque em uma nota para apontar para o arquivo; continua valendo se ele mudar de lugar ou de nome) e mediaUrl (use mediaUrl como entrada para outras ferramentas de mídia). Copie os caminhos de arquivo caractere por caractere de um imageUrl, videoUrl, audioUrl ou fileUrl que foi mostrado; nunca digite nem reconstrua um ID de arquivo. Use o caminho do Cortex para excluir a cópia. Para conferir antes, use cortex-preview com change=delete.",
    dynamicTitle: "Salvo em {{path}}",
    status: {
      loading: "Salvando...",
      done: "Salvo",
    },
    tags: {
      cortex: "Cortex",
    },
    fields: {
      source: {
        label: "Arquivo a guardar",
        description:
          "Um caminho /gens/ ou /uploads/, ou a URL armazenada de um dos seus arquivos",
        placeholder: "/gens/images/2026-12/red-fox-...md",
      },
      path: {
        label: "Salvar como",
        description:
          "Arquivo do Cortex em /documents/ ou /memories/. Vazio: /documents/media/<name>.md",
        placeholder: "/documents/media/red-fox.md",
      },
      title: {
        label: "Título",
        description:
          "Título do arquivo do Cortex. Vazio: o prompt ou o nome do arquivo",
      },
    },
    submitButton: {
      label: "Guardar no Cortex",
      loadingText: "Salvando...",
    },
    response: {
      path: { content: "Caminho do Cortex" },
      link: { content: "Link para notas" },
      mediaUrl: { content: "URL da mídia" },
      mimeType: { content: "Tipo" },
      size: { text: "Tamanho" },
    },
    errors: {
      validation: {
        title: "Confira os dados",
        description:
          "Informe um caminho /gens/ ou /uploads/, ou a URL de um arquivo armazenado",
      },
      network: {
        title: "Offline",
        description: "Não foi possível acessar o servidor",
      },
      unauthorized: { title: "Você não entrou", description: "Entre primeiro" },
      forbidden: {
        title: "Não permitido",
        description: "Este arquivo não pode ser salvo no seu Cortex",
      },
      notFound: {
        title: "Arquivo não encontrado",
        description: "O arquivo não existe ou não é seu",
      },
      server: {
        title: "Erro no servidor",
        description: "Não foi possível salvar",
      },
      unknown: { title: "Erro", description: "Algo deu errado" },
      unsavedChanges: {
        title: "Alterações não salvas",
        description: "Salve ou descarte primeiro",
      },
      conflict: {
        title: "Nome em uso",
        description: "Já existe um arquivo do Cortex neste caminho",
      },
      sourceNotFound:
        "Arquivo não encontrado. Use um caminho /gens/ ou /uploads/ do cortex-list, ou a URL exata de um arquivo que você criou ou enviou.",
      incognito:
        "Mídia de chats anônimos nunca fica na sua conta. Abra o arquivo em um chat normal para guardá-lo.",
      tooLarge: "O arquivo tem mais de {{limit}} MB.",
      destinationNotWritable:
        "Salve o arquivo em /documents/ ou /memories/, por exemplo /documents/media/name.md.",
      destinationExists:
        "{{path}} já existe. Escolha outro caminho ou deixe o campo vazio.",
      storeFailed: "Não foi possível armazenar a cópia. Tente de novo.",
    },
    success: {
      title: "Guardado no Cortex",
      description: "O arquivo fica mesmo se o chat dele for apagado",
    },
    widget: {
      deleteHint:
        "Use o caminho do Cortex para excluir a cópia. Para conferir antes, use cortex-preview com change=delete.",
      keptHint:
        "Esta cópia é sua: apagar o chat de onde ela veio não a remove.",
      open: "Abrir no Cortex",
    },
  },
};
