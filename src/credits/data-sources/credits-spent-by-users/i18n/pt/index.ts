import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tags: { vibeSense: "vibe-sense" },
  post: {
    titleShort: "Carteiras de usuários (Legado)",
    title: "Gasto de pacotes em carteiras de usuários (Legado)",
    description:
      "Legado. Soma débitos de uso lançados em carteiras de usuários: apenas créditos de pacotes (assinaturas, pacotes comprados, indicações e créditos concedidos por administradores, incluindo contas de administrador), excluindo créditos gratuitos de usuários conectados. Use Créditos gastos por origem (credits-spent-by-source) no lugar.",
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
      result: {
        label: "Gasto de pacotes em carteiras de usuários (Legado)",
        description: "Série temporal de saída",
      },
      meta: { label: "Meta", description: "Metadados de execução do nó" },
    },
    success: {
      title: "Gasto de pacotes em carteiras de usuários calculado",
      description:
        "Série de gasto de pacotes em carteiras de usuários retornada",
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
