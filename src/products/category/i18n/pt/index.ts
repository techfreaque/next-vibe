import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tags: {
    products: "Produtos",
    category: "Categoria",
    create: "Criar",
  },
  patch: {
    title: "Editar categoria",
    description:
      "Mude o nome, coloque sob outra categoria, altere a ordem ou oculte.",
    isActiveLabel: "Em uso",
    isActiveHint:
      "Categorias ocultas não aparecem mais na escolha. Os produtos mantêm a deles.",
    saved: "Categoria salva",
    save: "Salvar",
    productCount: "Produtos",
    edit: "Editar",
    hiddenState: "Oculta",
    showProducts: "Ver produtos",
    loop: "Uma categoria não pode ficar dentro dela mesma.",
  },
  post: {
    title: "Criar categoria",
    titleShort: "Criar categoria",
    description:
      "Adicione uma categoria para organizar os produtos do catálogo.",
    name: {
      label: "Nome da categoria",
      placeholder: "Serviços de design",
    },
    companyId: {
      label: "Empresa",
      description: "Associe esta categoria a uma empresa",
    },
    parentId: {
      label: "Categoria principal",
      description: "Categoria principal opcional para organizar a hierarquia",
    },
    sortOrder: {
      label: "Ordem de exibição",
      description: "Os números menores aparecem primeiro",
      placeholder: "0",
    },
    errors: {
      validation: {
        title: "Confira o formulário",
        description: "Confira os campos do formulário e tente de novo",
      },
      unauthorized: {
        title: "Você precisa entrar",
        description: "Entre para criar uma categoria",
      },
      forbidden: {
        title: "Acesso negado",
        description: "Você não tem permissão para criar esta categoria",
      },
      conflict: {
        title: "Já existe",
        description: "Já existe uma categoria com esse nome",
      },
      server: {
        title: "Erro no servidor",
        description: "Algo deu errado por aqui. Tente de novo.",
      },
      unknown: {
        title: "Erro desconhecido",
        description: "Ocorreu um erro inesperado",
      },
      network: {
        title: "Erro de rede",
        description: "Confira sua conexão e tente de novo",
      },
      notFound: {
        title: "Não encontrado",
        description: "Recurso não encontrado",
      },
      unsavedChanges: {
        title: "Alterações não salvas",
        description: "Você tem alterações não salvas",
      },
    },
    success: {
      title: "Categoria criada",
      description: "Sua categoria de produtos está pronta.",
    },
    response: {
      id: "ID da categoria",
      name: "Nome da categoria",
    },
  },
};
