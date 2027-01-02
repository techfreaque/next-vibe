import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  lineShape: {
    positionNumber: "Item",
    positionNumberHelp: "Número do item, por exemplo 01.020.",
    section: "Seção",
    sectionHelp: "Seção sob a qual a linha fica.",
    unit: "Unidade",
    unitHelp:
      "Unidade da quantidade como código UN/ECE: H87 peça, HUR hora, DAY dia, MTR metro, MTK metro quadrado, MTQ metro cúbico, KGM kg, TNE tonelada, LTR litro, KMT km, SET jogo, LS verba, C62 unidade.",
  },
  category: "Orçamentos",
  tags: { payment: "pagamento", estimate: "orçamento", lines: "itens" },
  post: {
    title: "Adicionar item ao orçamento",
    titleShort: "Adicionar item",
    description: "Adicione um item a um orçamento",
    form: {
      title: "Adicionar item ao orçamento",
      description: "Adicione um produto ou serviço a este orçamento",
    },
    response: {
      success: "Sucesso",
      message: "Mensagem de status",
      line: {
        currency: "Moeda",
        title: "Item",
        subtitle: "Detalhes do item adicionado",
        id: "ID do item",
        estimateId: "ID do orçamento",
        lineDescription: "Descrição",
        productId: "ID do produto",
        quantity: "Quantidade",
        unitPrice: "Preço unitário",
        taxRate: "Alíquota",
        taxAmount: "Valor do imposto",
        lineTotal: "Total do item",
        sortOrder: "Ordem de exibição",
        createdAt: "Data de criação",
        updatedAt: "Última atualização",
      },
    },
    errors: {
      unauthorized: {
        title: "Acesso não autorizado",
        description: "É preciso entrar na conta",
      },
      validation: {
        title: "Erro de validação",
        description: "Confira os dados do item",
      },
      server: {
        title: "Erro no servidor",
        description: "Erro interno do servidor",
      },
      unknown: {
        title: "Erro desconhecido",
        description: "Ocorreu um erro desconhecido",
      },
      network: {
        title: "Erro de rede",
        description: "Ocorreu um erro de rede",
      },
      forbidden: { title: "Acesso negado", description: "Acesso negado" },
      notFound: {
        title: "Não encontrado",
        description: "Orçamento não encontrado",
      },
      conflict: {
        title: "Conflito",
        description:
          "Só é possível adicionar itens a um rascunho de orçamento.",
      },
      unsavedChanges: {
        title: "Alterações não salvas",
        description: "Há alterações pendentes",
      },
    },
    success: {
      title: "Item adicionado",
      description: "Item adicionado ao orçamento",
    },
  },
  estimateId: {
    label: "ID do orçamento",
    description: "Orçamento ao qual você quer adicionar o item",
    placeholder: "UUID do orçamento",
  },
  description: {
    label: "Descrição",
    description: "Descrição do produto ou serviço",
    placeholder: "Ex.: Desenvolvimento web (10 horas)",
  },
  productId: {
    label: "ID do produto",
    description: "Referência opcional ao produto",
    placeholder: "UUID do produto",
  },
  quantity: {
    label: "Quantidade",
    description: "Número de unidades",
    placeholder: "1",
  },
  unitPrice: {
    label: "Preço unitário",
    description:
      "Preço líquido por unidade. Depois de escolher um produto, deixe vazio para usar a tabela de preços do cliente.",
    placeholder: "0.00",
  },
  taxRate: {
    label: "Alíquota",
    description: "Alíquota em formato decimal (por exemplo, 0.23 para 23%)",
    placeholder: "0.23",
  },
  widget: {
    searchProduct: "Buscar produto",
    searchPlaceholder: "Nome do produto ou SKU…",
    searchButton: "Buscar",
    clearProduct: "Limpar",
    noProductResults: "Nenhum produto encontrado.",
    orManual: "ou preencha manualmente",
    multiplier: "×",
    taxLabel: "imposto",
    linePreview: "Total do item",
    addAnotherLine: "Adicionar outro item",
    viewEstimate: "Voltar ao orçamento",
    submit: "Adicionar item",
  },
};
