import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  post: {
    title: "Abrir período contábil",
    titleShort: "Novo período",
    description: "Crie um período contábil para uma empresa",
    companyId: {
      label: "Empresa",
      description: "Empresa para a qual você quer abrir o período",
      placeholder: "Escolha uma empresa",
    },
    name: {
      label: "Nome do período",
      description: "Ex.: janeiro de 2026",
      placeholder: "Janeiro de 2026",
    },
    startDate: {
      label: "Data de início",
      description: "Data em que o período começa",
      placeholder: "",
    },
    endDate: {
      label: "Data de término",
      description: "Data em que o período termina",
      placeholder: "",
    },
    response: { id: "ID do período", name: "Nome" },
    errors: {
      unauthorized: {
        title: "Não autorizado",
        description: "Você precisa entrar",
      },
      validation: {
        title: "Erro de validação",
        description: "Confira as datas de início e término",
      },
      forbidden: {
        title: "Acesso negado",
        description: "Permissões insuficientes",
      },
      server: {
        title: "Erro no servidor",
        description: "Não foi possível criar o período",
      },
      unknown: {
        title: "Erro desconhecido",
        description: "Ocorreu um erro inesperado",
      },
      conflict: {
        title: "Períodos sobrepostos",
        description: "As datas se sobrepõem às de um período existente",
      },
      network: {
        title: "Erro de rede",
        description: "Não foi possível conectar ao servidor",
      },
      notFound: {
        title: "Não encontrado",
        description: "Empresa não encontrada",
      },
      unsavedChanges: {
        title: "Alterações não salvas",
        description: "Você tem alterações não salvas",
      },
    },
    success: {
      title: "Período criado",
      description: "Período contábil aberto",
    },
    widget: {
      viewButton: "Ver período",
      back: "Voltar",
    },
  },
  title: "Criar período",
  description: "Abra um novo período contábil",
  category: "Plano de contas",
  tag: "Período",
};
