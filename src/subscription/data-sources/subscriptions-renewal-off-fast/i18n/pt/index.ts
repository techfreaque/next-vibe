import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tags: {
    vibeSense: "vibe-sense",
  },
  post: {
    title: "Renovação desligada em até 1 h",
    titleShort: "Renovação off < 1 h",
    description:
      "Novas assinaturas cujo comprador cancelou ou desligou a renovação até 1 hora após a compra, por dia de compra. Divida pelas novas assinaturas para ter a proporção. Só pedidos do cliente; sem checkouts incompletos nem contas admin.",
    fields: {
      resolution: {
        label: "Resolução",
        description: "Período de cálculo",
      },
      range: {
        label: "Intervalo",
        description: "Intervalo de tempo a consultar",
      },
      lookback: {
        label: "Retrospecto",
        description: "Barras extras antes do início do intervalo",
      },
      result: {
        label: "Renovação off em 1 h",
        description: "Série temporal de saída",
      },
      meta: {
        label: "Meta",
        description: "Metadados de execução do nó",
      },
    },
    success: {
      title: "Desligamentos rápidos calculados",
      description: "Série de desligamentos rápidos retornada",
    },
    errors: {
      unauthorized: {
        title: "Não autorizado",
        description: "Autenticação obrigatória",
      },
      forbidden: {
        title: "Acesso negado",
        description: "Requer acesso de administrador",
      },
      server: {
        title: "Erro no servidor",
        description: "Falha na consulta",
      },
      unknown: {
        title: "Erro desconhecido",
        description: "Ocorreu um erro inesperado",
      },
      validation: {
        title: "Falha na validação",
        description: "Parâmetros de solicitação inválidos",
      },
      notFound: {
        title: "Não encontrado",
        description: "Não encontrado",
      },
      conflict: {
        title: "Conflito",
        description: "Conflito",
      },
      network: {
        title: "Erro de rede",
        description: "Falha na solicitação de rede",
      },
      unsavedChanges: {
        title: "Alterações não salvas",
        description: "Salve as alterações primeiro",
      },
    },
  },
};
