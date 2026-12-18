import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  category: "Sistema",
  get: {
    title: "Exportar .env de produção",
    titleShort: "Exportar ambiente",
    description:
      "Gera um arquivo .env pronto para produção com valores descriptografados, instruções de deploy e checklist",
    tags: {
      exportEnv: "Exportar Env",
    },
    response: {
      content: {
        title: "Conteúdo do arquivo .env",
      },
      filename: {
        title: "Nome do arquivo",
      },
    },
    success: {
      title: "Env exportado",
      description: "Arquivo .env de produção gerado com sucesso",
    },
    widget: {
      copy: "Copiar para a área de transferência",
      copied: "Copiado!",
      download: "Baixar .env.prod",
      instructions:
        "Copie este arquivo para o seu servidor e reinicie a aplicação.",
    },
    errors: {
      validation: {
        title: "Erro de validação",
        description: "Parâmetros de solicitação inválidos",
      },
      unauthorized: {
        title: "Não autorizado",
        description: "Autenticação obrigatória",
      },
      forbidden: {
        title: "Acesso negado",
        description: "Requer acesso de administrador",
      },
      notFound: {
        title: "Não encontrado",
        description: "Configurações não encontradas",
      },
      network: {
        title: "Erro de rede",
        description: "Ocorreu um erro de rede",
      },
      server: {
        title: "Erro no servidor",
        description: "Falha ao gerar o arquivo .env",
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
        title: "Conflito",
        description: "Ocorreu um conflito",
      },
      productionBuild: {
        title: "Indisponível em um build de produção",
        description:
          "Exporte o arquivo env na sua instância de desenvolvimento. Um servidor de produção nunca entrega os próprios segredos.",
      },
    },
  },
};
