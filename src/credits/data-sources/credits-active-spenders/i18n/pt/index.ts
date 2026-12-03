import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tags: { vibeSense: "vibe-sense" },
  enums: { who: { signedIn: "Usuários conectados", guests: "Visitantes" } },
  post: {
    titleShort: "Usuários de IA",
    title: "Pessoas usando IA (conectados, visitantes)",
    description:
      "Pessoas distintas com pelo menos um débito de créditos por intervalo, incluindo chats anônimos: contas conectadas (sem administradores) ou dispositivos de visitantes (sem bots). Conta pessoas, não créditos.",
    fields: {
      resolution: { label: "Resolução", description: "Período de cálculo" },
      range: {
        label: "Intervalo",
        description: "Intervalo de tempo a consultar",
      },
      lookback: {
        label: "Retrospecto",
        description: "Barras extras antes do início do intervalo",
      },
      who: {
        label: "Quem",
        description: "Contas conectadas ou dispositivos de visitantes",
      },
      result: {
        label: "Pessoas",
        description: "Série temporal de saída",
      },
      meta: { label: "Meta", description: "Metadados de execução do nó" },
    },
    success: {
      title: "Série calculada",
      description: "Série temporal retornada",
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
      server: { title: "Erro no servidor", description: "Falha na consulta" },
      unknown: {
        title: "Erro desconhecido",
        description: "Ocorreu um erro inesperado",
      },
      validation: {
        title: "Falha na validação",
        description: "Parâmetros de solicitação inválidos",
      },
      notFound: { title: "Não encontrado", description: "Não encontrado" },
      conflict: { title: "Conflito", description: "Conflito" },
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
