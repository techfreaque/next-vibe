import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  list: {
    title: "Leads captados",
    titleShort: "Leads captados",
    description: "Quem preencheu seu formulário de captação",
    tag: "lead-magnet-captures",
    response: {
      items: "Leads",
      total: "Total",
      page: "Página",
      pageSize: "Itens por página",
    },
    success: {
      title: "Leads carregados",
      description: "Os leads que você captou",
    },
    errors: {
      validation: {
        title: "Erro de validação",
        description: "Confira os dados informados",
      },
      unauthorized: {
        title: "Acesso não autorizado",
        description: "Entre para continuar",
      },
      forbidden: { title: "Acesso negado", description: "Acesso negado" },
      notFound: {
        title: "Não encontrado",
        description: "Nenhum lead encontrado",
      },
      conflict: { title: "Conflito", description: "Ocorreu um conflito" },
      network: {
        title: "Erro de rede",
        description: "Ocorreu um erro de rede",
      },
      unsavedChanges: {
        title: "Alterações não salvas",
        description: "Você tem alterações não salvas",
      },
      internal: {
        title: "Erro no servidor",
        description: "Ocorreu um erro interno",
      },
      unknown: {
        title: "Erro desconhecido",
        description: "Ocorreu um erro desconhecido",
      },
    },
  },
  widget: {
    empty:
      "Ninguém se cadastrou ainda. Compartilhe a página da sua habilidade para aumentar a lista.",
    exportCsv: "Exportar CSV",
    columns: {
      date: "Data",
      name: "Nome",
      email: "E-mail",
      status: "Status",
    },
    statusSuccess: "Captado",
    statusFailed: "Falhou",
  },
};
