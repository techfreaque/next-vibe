import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tags: {
    inventory: "inventario",
    warehouse: "deposito",
    bins: "enderecos",
  },
  list: {
    title: "Endereços do depósito",
    titleShort: "Endereços",
    description:
      "Prateleiras e lugares dos seus depósitos, para qualquer pessoa achar a mercadoria.",
    success: "Endereços carregados",
    empty: "Ainda não há endereços",
    back: "Voltar",
    createAction: "Novo endereço",
    statusInactive: "Inativo",
    emptyHint:
      "Dê a cada prateleira um código curto como A-01. Depois guarde os lotes ali e ache tudo de novo.",
  },
  create: {
    title: "Novo endereço",
    titleShort: "Novo endereço",
    description:
      "Dê um código curto a uma prateleira. Zona, corredor e prateleira ajudam a achá-la.",
    success: "Endereço criado",
    createdNotice:
      "O endereço {{code}} está pronto no depósito {{warehouseName}}.",
    submitAction: "Criar endereço",
    sectionTitle: "Onde fica?",
    backToList: "Todos os endereços",
    createAnother: "Criar outro",
  },
  fields: {
    id: "ID do endereço",
    companyId: "Empresa",
    warehouseId: "Depósito",
    warehouseName: "Depósito",
    warehouseCode: "Código do depósito",
    code: "Código",
    zone: "Zona",
    aisle: "Corredor",
    shelf: "Prateleira",
    isActive: "Ativo",
    createdAt: "Criado em",
    updatedAt: "Atualizado em",
    bins: "Endereços",
    total: "Total",
    location: "Localização",
    status: "Status",
    search: "Buscar",
  },
  placeholders: {
    code: "ex. A-01-S2",
    zone: "ex. Câmara fria",
    aisle: "ex. Corredor 01",
    shelf: "ex. Prateleira 2B",
  },
  errors: {
    unauthorized: {
      title: "Login obrigatório",
      description: "Faça login para acessar os endereços de depósito.",
    },
    validation: {
      title: "Dados do endereço inválidos",
      description: "Verifique o depósito selecionado e o código do endereço.",
    },
    forbidden: {
      title: "Acesso negado",
      description:
        "Você não tem permissão para gerenciar endereços desta empresa.",
    },
    notFound: {
      title: "Não encontrado",
      description: "O depósito ou endereço solicitado não foi encontrado.",
    },
    conflict: {
      title: "Código de endereço duplicado",
      description:
        "Já existe um endereço com este código no depósito selecionado.",
    },
    server: {
      title: "Erro do servidor",
      description: "Não foi possível processar os endereços no momento.",
    },
    unknown: {
      title: "Erro inesperado",
      description: "Ocorreu um erro inesperado ao processar os endereços.",
    },
    network: {
      title: "Erro de rede",
      description: "Conexão interrompida ao carregar os endereços.",
    },
    unsavedChanges: {
      title: "Alterações não salvas",
      description: "Você tem alterações não salvas neste formulário.",
    },
  },
};
