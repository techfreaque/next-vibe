import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  category: "IA",
  tags: {
    uploads: "Envios",
  },
  start: {
    title: "Iniciar envio grande",
    description: "Envia um vídeo ou áudio grande demais para uma só mensagem.",
    container: {
      title: "Iniciar envio grande",
      description:
        "Envia um vídeo ou áudio grande demais para uma só mensagem.",
    },
    threadId: {
      label: "ID do chat",
      description: "Chat para o qual o arquivo vai.",
    },
    rootFolderId: {
      label: "Pasta raiz",
      description:
        "Pasta do chat. Envios no modo anônimo pertencem a este navegador.",
    },
    filename: {
      label: "Nome do arquivo",
      description: "Nome do arquivo escolhido.",
    },
    mimeType: {
      label: "Tipo de arquivo",
      description: "Tipo MIME do arquivo.",
      validation: "Só vídeos e áudios usam o envio grande.",
    },
    size: {
      label: "Tamanho em bytes",
      description: "Tamanho exato do arquivo.",
      validation: "O arquivo passa do limite de envio.",
    },
    response: {
      uploadToken: "Token de envio",
      partSize: "Bytes por parte",
      partCount: "Número de partes",
    },
    success: {
      title: "Envio iniciado",
      description: "Agora vêm as partes.",
    },
    errors: {
      validation: {
        title: "Envio inválido",
        description: "Confira o arquivo e tente de novo.",
      },
      network: {
        title: "Conexão perdida",
        description: "O envio foi interrompido. Tente de novo.",
      },
      unauthorized: {
        title: "Sem login",
        description: "Entre na conta ou recarregue a página e tente de novo.",
      },
      forbidden: {
        title: "Não permitido",
        description: "Este envio é de outra pessoa.",
      },
      notFound: {
        title: "Envio não encontrado",
        description: "Comece o envio de novo.",
      },
      server: {
        title: "O envio falhou",
        description: "O armazenamento não aceitou o arquivo. Tente de novo.",
      },
      unknown: {
        title: "O envio falhou",
        description: "Algo deu errado. Tente de novo.",
      },
      unsavedChanges: {
        title: "Alterações não salvas",
        description: "Conclua ou cancele o envio primeiro.",
      },
      conflict: {
        title: "Conflito de envio",
        description: "Este envio já foi concluído. Comece outro.",
      },
    },
  },
  part: {
    title: "Enviar parte",
    description: "Salva uma parte de um envio grande.",
    container: {
      title: "Enviar parte",
      description: "Salva uma parte de um envio grande.",
    },
    uploadToken: {
      label: "Token de envio",
      description: "Token assinado da etapa inicial.",
    },
    partNumber: {
      label: "Número da parte",
      description: "Posição desta parte, a partir de 1.",
    },
    chunk: {
      label: "Dados da parte",
      description: "Os bytes desta parte.",
      validation: "A parte está vazia ou passa do tamanho permitido.",
    },
    response: {
      etag: "Checksum da parte",
    },
    success: {
      title: "Parte salva",
      description: "Parte salva.",
    },
    errors: {
      validation: {
        title: "Envio inválido",
        description: "Confira o arquivo e tente de novo.",
      },
      network: {
        title: "Conexão perdida",
        description: "O envio foi interrompido. Tente de novo.",
      },
      unauthorized: {
        title: "Sem login",
        description: "Entre na conta ou recarregue a página e tente de novo.",
      },
      forbidden: {
        title: "Não permitido",
        description: "Este envio é de outra pessoa.",
      },
      notFound: {
        title: "Envio não encontrado",
        description: "Comece o envio de novo.",
      },
      server: {
        title: "O envio falhou",
        description: "O armazenamento não aceitou o arquivo. Tente de novo.",
      },
      unknown: {
        title: "O envio falhou",
        description: "Algo deu errado. Tente de novo.",
      },
      unsavedChanges: {
        title: "Alterações não salvas",
        description: "Conclua ou cancele o envio primeiro.",
      },
      conflict: {
        title: "Conflito de envio",
        description: "Este envio já foi concluído. Comece outro.",
      },
    },
  },
  complete: {
    title: "Concluir envio grande",
    description: "Junta as partes em um único arquivo salvo.",
    container: {
      title: "Concluir envio grande",
      description: "Junta as partes em um único arquivo salvo.",
    },
    uploadToken: {
      label: "Token de envio",
      description: "Token assinado da etapa inicial.",
    },
    parts: {
      label: "Partes",
      description: "Cada número de parte com o checksum dela.",
    },
    response: {
      fileUrl: "Link do arquivo",
      fileId: "ID do arquivo",
      filename: "Nome do arquivo",
      mimeType: "Tipo de arquivo",
      size: "Tamanho em bytes",
    },
    success: {
      title: "Envio concluído",
      description: "O arquivo já pode ser anexado.",
    },
    errors: {
      validation: {
        title: "Envio inválido",
        description: "Confira o arquivo e tente de novo.",
      },
      network: {
        title: "Conexão perdida",
        description: "O envio foi interrompido. Tente de novo.",
      },
      unauthorized: {
        title: "Sem login",
        description: "Entre na conta ou recarregue a página e tente de novo.",
      },
      forbidden: {
        title: "Não permitido",
        description: "Este envio é de outra pessoa.",
      },
      notFound: {
        title: "Envio não encontrado",
        description: "Comece o envio de novo.",
      },
      server: {
        title: "O envio falhou",
        description: "O armazenamento não aceitou o arquivo. Tente de novo.",
      },
      unknown: {
        title: "O envio falhou",
        description: "Algo deu errado. Tente de novo.",
      },
      unsavedChanges: {
        title: "Alterações não salvas",
        description: "Conclua ou cancele o envio primeiro.",
      },
      conflict: {
        title: "Conflito de envio",
        description: "Este envio já foi concluído. Comece outro.",
      },
    },
  },
  errors: {
    fileTypeNotAllowed: "Arquivos do tipo {{fileType}} não podem ser anexados.",
    storageFailed: "O armazenamento não aceitou o arquivo. Tente de novo.",
    partMismatch:
      "Uma parte do arquivo chegou com o tamanho errado. Envie o arquivo de novo.",
    partsIncomplete:
      "Nem todas as partes do arquivo chegaram. Envie o arquivo de novo.",
    sessionExpired: "Este envio expirou. Envie o arquivo de novo.",
    sessionInvalid: "Este envio não é válido. Envie o arquivo de novo.",
    uploadInterrupted:
      "O envio do arquivo não terminou. Confira sua conexão e envie de novo.",
  },
};
