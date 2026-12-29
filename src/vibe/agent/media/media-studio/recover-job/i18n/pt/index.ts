import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  title: "Recuperar um trabalho de mídia",
  action: "Recuperar",
  description:
    "Baixa um vídeo, música ou som que o fornecedor terminou depois que paramos de esperar. O arquivo entra de graça no histórico do Studio do usuário.",
  tags: {
    studio: "Media Studio",
  },
  fields: {
    generationId: {
      label: "ID da geração no Studio",
      description: "ID da geração do Studio que falhou ou travou.",
    },
    recovered: { label: "Recuperado" },
    url: { label: "Arquivo salvo" },
    bytes: { label: "Tamanho" },
    attempts: { label: "Respostas do fornecedor" },
  },
  states: {
    ready: "pronto, recuperado",
    running: "ainda em andamento",
    failed: "falhou no fornecedor",
    noRetriever: "sem API de recuperação ligada",
  },
  result: {
    yes: "Sim",
    no: "Não",
    noRoutes: "Este modelo não tem fornecedor no catálogo.",
  },
  success: {
    title: "Fornecedor consultado",
    description: "A resposta do fornecedor para este trabalho está abaixo.",
  },
  errors: {
    unauthorized: {
      title: "Entre na conta",
      description: "Entre com uma conta de administrador.",
    },
    forbidden: {
      title: "Só para admins",
      description: "Só administradores podem recuperar trabalhos de mídia.",
    },
    server: {
      title: "A recuperação falhou",
      description: "Veja a causa nos logs do servidor.",
    },
    unknown: {
      title: "A recuperação falhou",
      description: "Veja a causa nos logs do servidor.",
    },
    validation: {
      title: "ID inválido",
      description: "Informe o UUID de uma geração do Studio.",
    },
    notFound: {
      title: "Geração não encontrada",
      description: "Nenhuma geração do Studio tem este ID.",
    },
    conflict: {
      title: "Já concluída",
      description: "Esta geração já tem o arquivo.",
    },
    network: {
      title: "Erro de rede",
      description: "A requisição não chegou ao servidor. Tente de novo.",
    },
    unsaved: {
      title: "Alterações não salvas",
      description: "Envie ou descarte o formulário primeiro.",
    },
    alreadyCompleted: {
      description: "Esta geração já está concluída.",
    },
    noProviderJob: {
      description:
        "Esta geração não tem ID de trabalho do fornecedor, então não dá para consultá-lo.",
    },
    unsupportedKind: {
      description: "Só gerações de vídeo, música e som podem ser recuperadas.",
    },
  },
};
