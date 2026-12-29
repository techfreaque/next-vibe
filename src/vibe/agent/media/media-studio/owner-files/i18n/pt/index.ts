import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tags: {
    support: "Suporte",
  },
  fields: {
    owner: {
      label: "Dono",
      description: "ID do usuário ou lead a quem o arquivo pertence.",
    },
    file: {
      label: "Arquivo",
      description: "Referência do arquivo na lista: pasta/nome.",
    },
  },
  get: {
    title: "Encontrar os arquivos gerados de um usuário",
    titleShort: "Arquivos do usuário",
    description:
      "Mostra as imagens, vídeos e áudios salvos de um usuário ou visitante: hora, modelo, tamanho e custo. Sem prompts nem prévias. Para quem pagou e não consegue abrir o arquivo.",
    fields: {
      owner: {
        label: "Usuário, visitante ou cobrança",
        description:
          "ID do usuário, e-mail, ID do lead, ID da geração ou ID da cobrança.",
      },
      page: "Página",
      lookup: "Encontrado por",
      userId: "ID do usuário",
      leadId: "ID do lead",
      sharedLeads: "Navegadores compartilhados",
      createdAt: "Criado",
      kind: "Tipo",
      size: "Tamanho",
      model: "Modelo",
      credits: "Créditos",
      hidden: "Fora da lista",
    },
    success: {
      title: "Arquivos encontrados",
      description: "Os arquivos salvos do dono estão abaixo.",
    },
  },
  post: {
    title: "Criar um link para o arquivo de um usuário",
    titleShort: "Link do arquivo",
    description:
      "Cria um link para baixar um arquivo salvo, válido por 7 dias, para enviar ao dono. Cada link fica registrado com admin, dono e arquivo.",
    fields: {
      url: "Link de download",
      expiresAt: "Válido até",
    },
    success: {
      title: "Link criado",
      description:
        "Envie só ao dono. Quem tiver o link consegue abrir o arquivo.",
    },
  },
  widget: {
    search: "Buscar arquivos",
    previous: "Anterior",
    next: "Próxima",
    pageOf: "Página {{page}} de {{count}}",
    empty: {
      title: "Nenhum arquivo gerado",
      message:
        "Não há nada salvo para este dono ou cobrança. Arquivos antigos podem não aparecer pela cobrança: busque pelo ID do usuário ou do lead.",
    },
    sharedHint:
      "Várias contas entraram nestes navegadores, por isso os arquivos deles não estão aqui. Busque o ID do lead ou a própria cobrança:",
    hidden:
      "Arquivos enviados ou excluídos fora da lista nesta página: {{count}}.",
    createLink: "Criar link de 7 dias",
    copy: "Copiar link",
    copied: "Copiado",
    copyFailed: "Não deu para copiar. Selecione o link e copie à mão.",
    validUntil: "Válido até {{date}}",
    byTime: "associado pelo horário",
    credits: "{{credits}} créditos",
    unknownModel: "Modelo desconhecido",
    privacy: "Só metadados. O que os usuários criam é privado.",
    allFiles: "Todos os arquivos deste dono",
    lookup: {
      user: "Usuário",
      lead: "Visitante ou navegador",
      generation: "Geração",
      charge: "Cobrança",
    },
    kind: {
      image: "Imagem",
      video: "Vídeo",
      audio: "Áudio",
      other: "Outro",
    },
  },
  errors: {
    unauthorized: {
      title: "Entre na conta",
      description: "Entre com uma conta de administrador.",
    },
    forbidden: {
      title: "Só para admins",
      description: "Só administradores podem buscar arquivos e criar links.",
    },
    server: {
      title: "A busca falhou",
      description: "Veja a causa nos logs do servidor.",
    },
    unknown: {
      title: "Algo deu errado",
      description: "Veja a causa nos logs do servidor.",
    },
    validation: {
      title: "Confira os dados",
      description:
        "Informe o ID de um usuário, lead, geração ou cobrança, ou um e-mail.",
    },
    notFound: {
      title: "Dono não encontrado",
      description: "Nenhum usuário, lead, geração ou cobrança corresponde.",
    },
    conflict: {
      title: "O arquivo mudou",
      description: "Busque de novo para ver os arquivos atuais.",
    },
    network: {
      title: "Erro de rede",
      description: "A requisição não chegou ao servidor. Tente de novo.",
    },
    unsaved: {
      title: "Alterações não salvas",
      description: "Envie ou descarte o formulário primeiro.",
    },
    fileNotFound:
      "Este arquivo gerado não está no armazenamento. Pode ter sido excluído.",
    ownerMismatch:
      "Este arquivo não pertence a este dono. Nenhum link foi criado.",
  },
};
