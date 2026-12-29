import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tags: {
    customFields: "campos personalizados",
    settings: "configurações",
  },
  enums: {
    entity: {
      contactPartner: "Contatos",
      product: "Produtos",
      project: "Projetos",
    },
    fieldType: {
      text: "Texto",
      number: "Número",
      date: "Data",
      boolean: "Sim ou não",
      choice: "Lista de opções",
    },
    status: {
      active: "Ativo",
      archived: "Arquivado",
      all: "Todos",
    },
  },
  fields: {
    settings: "Configurações do campo",
    companyId: "Empresa",
    entity: "Tipo de cadastro",
    entityHint: "Onde o campo aparece: em contatos, produtos ou projetos.",
    status: "Status",
    label: "Nome do campo",
    labelHint:
      "Aparece no cadastro e como coluna da lista, do jeito que você digitar.",
    labelPlaceholder: "ex.: Estado, Número do contrato, Tipo de máquina",
    fieldType: "Tipo",
    options: "Opções",
    optionsHint: "Para uma lista de opções: uma opção por linha.",
    optionsPlaceholder: "Norte\nSul\nExportação",
    required: "Obrigatório",
    requiredHint: "Preencha um valor antes de salvar os campos personalizados.",
    showInList: "Mostrar como coluna",
    showInListHint: "Adiciona uma coluna à lista e um filtro à busca.",
    position: "Ordem",
    isActive: "Ativo",
    isActiveHint: "Campos arquivados mantêm os valores, mas ficam ocultos.",
    fieldId: "Campo",
    recordId: "Cadastro",
    values: "Valores",
    key: "Chave",
    createdAt: "Criado em",
    updatedAt: "Alterado em",
    usage: "Cadastros preenchidos",
    canManage: "Pode gerenciar campos",
    canEdit: "Pode editar valores",
    fieldsTotal: "Campos",
  },
  list: {
    title: "Campos personalizados",
    titleShort: "Campos personalizados",
    description:
      "Campos extras que sua empresa adiciona a contatos, produtos e projetos, com colunas e filtros nas listas.",
    empty: "Nenhum campo personalizado ainda",
    emptyHint:
      "Adicione um campo como Estado ou Número do contrato. Ele aparece em todo contato, produto ou projeto.",
    success: "Campos personalizados carregados",
  },
  create: {
    title: "Adicionar campo personalizado",
    titleShort: "Adicionar campo",
    description:
      "Adicione um campo a todos os contatos, produtos ou projetos da empresa. O nome aparece do jeito que você digitar.",
    action: "Adicionar campo",
    success: "Campo adicionado",
  },
  update: {
    title: "Editar campo personalizado",
    titleShort: "Editar campo",
    description:
      "Renomeie um campo, altere as opções ou arquive. Os valores salvos continuam lá.",
    action: "Salvar campo",
    success: "Campo salvo",
  },
  values: {
    title: "Valores dos campos personalizados",
    titleShort: "Campos personalizados",
    description:
      "Os campos personalizados da empresa em um contato, produto ou projeto.",
    success: "Valores carregados",
    heading: "Campos personalizados",
    noFields: "Este tipo de cadastro ainda não tem campos personalizados.",
    manage: "Gerenciar campos",
    readOnly:
      "Você pode ver esses valores. Para alterá-los, precisa de acesso de membro.",
    choose: "Escolher",
    none: "Nenhum",
  },
  save: {
    title: "Salvar valores dos campos personalizados",
    titleShort: "Salvar valores",
    description:
      "Salva os valores dos campos personalizados da empresa em um contato, produto ou projeto.",
    action: "Salvar",
    success: "Valores salvos",
  },
  errors: {
    validation: {
      title: "Confira o campo",
      description: "Falta um valor ou o formato está errado.",
    },
    network: {
      title: "Sem conexão",
      description: "Não foi possível acessar o servidor. Tente de novo.",
    },
    unauthorized: {
      title: "Entre primeiro",
      description: "Campos personalizados pertencem a uma conta de empresa.",
    },
    forbidden: {
      title: "Sem permissão",
      description:
        "Gerenciar campos exige acesso de dono ou administrador; editar valores exige acesso de membro.",
    },
    notFound: {
      title: "Não encontrado",
      description: "Este campo ou cadastro não existe na empresa.",
    },
    server: {
      title: "Erro no servidor",
      description: "Algo deu errado do nosso lado. Tente de novo.",
    },
    unknown: {
      title: "Erro inesperado",
      description: "Tente de novo ou recarregue a página.",
    },
    unsavedChanges: {
      title: "Alterações não salvas",
      description: "Salve ou descarte suas alterações primeiro.",
    },
    conflict: {
      title: "Nome já em uso",
      description: "Outro campo deste tipo de cadastro já tem esse nome.",
    },
    optionsRequired: "Uma lista de opções precisa de pelo menos uma opção.",
    tooManyFields:
      "Cada tipo de cadastro aceita no máximo {{max}} campos personalizados.",
    invalidValue: "{{field}}: o valor não serve para este campo.",
    requiredValue: "{{field}} é obrigatório.",
    unknownField: "{{field}} não é um campo deste tipo de cadastro.",
    typeLocked:
      "Não dá para mudar o tipo de um campo que já tem valores salvos.",
  },
};
