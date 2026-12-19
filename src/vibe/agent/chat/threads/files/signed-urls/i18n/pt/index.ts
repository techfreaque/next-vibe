import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  category: "IA",
  tags: {
    files: "Arquivos",
  },
  post: {
    title: "Links assinados de arquivos",
    description:
      "Links de curta duração para arquivos do chat, para players e downloads que não conseguem usar seu login.",
    container: {
      title: "Links assinados de arquivos",
      description:
        "Links de curta duração para arquivos do chat, para players e downloads que não conseguem usar seu login.",
    },
    paths: {
      label: "Caminhos dos arquivos",
      description:
        "Caminhos de armazenamento dos arquivos do chat exibidos na página.",
    },
    response: {
      urls: "Links assinados",
    },
    success: {
      title: "Links prontos",
      description: "Cada link vale por uma hora.",
    },
    errors: {
      validation: {
        title: "Solicitação inválida",
        description: "Envie de 1 a 50 caminhos de arquivo.",
      },
      network: {
        title: "Conexão perdida",
        description: "Verifique sua conexão e tente de novo.",
      },
      unauthorized: {
        title: "Sessão não iniciada",
        description: "Recarregue a página e tente de novo.",
      },
      forbidden: {
        title: "Sem acesso",
        description: "Você não pode abrir estes arquivos.",
      },
      notFound: {
        title: "Não encontrado",
        description: "Estes arquivos não existem mais.",
      },
      server: {
        title: "Erro do servidor",
        description: "Não foi possível criar os links. Tente de novo.",
      },
      unknown: {
        title: "Erro desconhecido",
        description: "Algo deu errado. Tente de novo.",
      },
      unsavedChanges: {
        title: "Alterações não salvas",
        description: "Salve suas alterações primeiro.",
      },
      conflict: {
        title: "Conflito",
        description: "Recarregue a página e tente de novo.",
      },
    },
  },
};
