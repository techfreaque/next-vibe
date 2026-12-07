import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tags: {
    inventory: "inventario",
    warehouse: "deposito",
    bins: "enderecos",
  },
  list: {
    title: "Endereços de depósito",
    titleShort: "Endereços",
    description:
      "Consulte endereços físicos de armazenagem, zonas, corredores e prateleiras por depósito.",
    success: "Endereços de depósito carregados",
    empty: "Nenhum endereço de armazenagem foi criado para este escopo ainda.",
    createAction: "Novo endereço",
    back: "Voltar",
    allStatuses: "Todos os status",
    activeOnly: "Somente ativos",
    inactiveOnly: "Somente inativos",
    pickCompany:
      "Selecione uma empresa para visualizar os endereços de depósito.",
    totalLabel: "Total de endereços",
    activeLabel: "Endereços ativos",
    zonesLabel: "Zonas distintas",
    statusActive: "Ativo",
    statusInactive: "Inativo",
  },
  create: {
    title: "Criar endereço de depósito",
    titleShort: "Novo endereço",
    description:
      "Defina um código de endereço com coordenadas opcionais de zona, corredor e prateleira.",
    success: "Endereço criado",
    createdNotice:
      "O endereço {{code}} está pronto no depósito {{warehouseName}}.",
    submitAction: "Criar endereço",
    sectionTitle: "Localização do endereço",
    backToList: "Todos os endereços",
    createAnother: "Criar outro",
  },
  fields: {
    id: "ID do endereço",
    companyId: "Empresa",
    warehouseId: "Depósito",
    warehouseName: "Depósito",
    warehouseCode: "Código do depósito",
    code: "Código do endereço",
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
