import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  figureNames: {
    acquisitionCostByCurrency: "Preço de compra dos ativos, sem IVA",
  },
  list: {
    empty: "Nenhum ativo ainda",
    emptyHint: "Registre uma compra para criar o plano de depreciação.",
    title: "Registro de ativos imobilizados",
    description:
      "Consulte os bens da empresa e seus planos de depreciação contábil.",
  },
  detail: {
    title: "Ficha do bem",
    description:
      "Confira os dados do bem, o valor contábil projetado e a situação da verificação fiscal.",
  },
  create: {
    title: "Adicionar um ativo imobilizado",
    description:
      "Registre o que a empresa comprou para usar por anos: preço, local, responsável e, depois, a depreciação.",
    submit: "Adicionar ativo",
    book: "Contabilizar a compra",
  },
  edit: {
    title: "Editar bem",
    description:
      "Corrija os dados da aquisição antes de colocar o bem em uso. Durante o uso, você ainda pode mudar o nome, o local e o responsável.",
    submit: "Salvar",
  },
  commission: {
    title: "Colocar em uso",
    description:
      "Defina o início da depreciação contábil, a vida útil e o valor residual. A entrada em uso bloqueia esses dados.",
  },
  retire: {
    title: "Dar baixa no bem",
    description:
      "Informe a data e o motivo da baixa. A depreciação contábil corre até o dia anterior.",
  },
  fields: {
    companyId: "Empresa",
    id: "ID do bem",
    inventoryNumber: "Número de patrimônio",
    name: "Nome do bem",
    acquisitionCost: "Preço de compra sem imposto",
    currency: "Moeda",
    acquiredOn: "Comprado em",
    location: "Localização",
    responsiblePerson: "Pessoa responsável",
    status: "Situação",
    commissionedOn: "Data de entrada em uso",
    depreciationStartOn: "Início da depreciação contábil",
    usefulLifeMonths: "Vida útil em meses",
    residualValue: "Valor residual",
    retiredOn: "Data da baixa",
    retirementReason: "Motivo da baixa",
    revision: "Versão da ficha",
    search: "Buscar por nome ou número de patrimônio",
    page: "Página",
    pageSize: "Bens por página",
    total: "Bens encontrados",
    depreciableBase: "Base depreciável",
    terminalNetBookValue: "Valor contábil ao fim do plano",
    periodStart: "Primeiro dia de depreciação",
    periodEnd: "Último dia de depreciação",
    fiscalYearStartOn: "Início do exercício",
    depreciation: "Depreciação",
    accumulatedDepreciation: "Depreciação acumulada",
    netBookValue: "Valor contábil líquido",
    countryProfile: "Perfil do país",
    taxVerification: "Verificação da depreciação fiscal",
  },
  status: {
    acquired: "Adquirido",
    commissioned: "Em uso",
    retired: "Baixado",
  },
  tax: {
    needsVerification: "O tratamento fiscal eslovaco exige verificação",
    unavailable: "Este perfil de país ainda não tem um plano fiscal verificado",
  },
  book: {
    title: "Plano de depreciação contábil",
    policy:
      "Depreciação linear por dia corrido a partir da data escolhida. Os valores mensais usam o arredondamento acumulado a quatro casas decimais.",
    awaiting: "O plano aparece após a entrada do bem em uso.",
  },
  format: {
    date: "Use AAAA-MM-DD.",
    amount: "Use ponto e até quatro casas decimais.",
    currency: "Informe um código de moeda com três letras, como BRL.",
  },
  feedback: {
    done: "Salvo",
    loaded: "Dados carregados",
    empty: "Nenhum bem encontrado.",
    pickCompany: "Escolha uma empresa para ver seus bens.",
    missing: "Bem não encontrado nesta empresa.",
    duplicate: "Esta empresa já usa esse número de patrimônio.",
    stale: "O bem foi alterado. Abra a ficha novamente antes de salvar.",
    state: "A situação atual do bem impede esta ação.",
    frozen:
      "O custo, a moeda e a data de aquisição ficam bloqueados após a entrada em uso.",
    commissionDate:
      "A entrada em uso deve ocorrer na data da aquisição ou depois. A depreciação contábil começa na data da entrada em uso ou depois.",
    residual: "O valor residual não pode exceder o custo de aquisição.",
    lowValueExpensed:
      "Este ativo foi lançado como despesa por ser de baixo valor. Continua no inventário, mas não pode entrar em uso para depreciação.",
    retireDate: "A baixa deve ocorrer na data de entrada em uso ou depois.",
    fiscal:
      "Defina primeiro um mês válido para o início do exercício da empresa.",
    validation: "Confira os dados do bem.",
    signIn: "Entre para acessar o registro.",
    forbidden: "Sua função na empresa não permite essa ação.",
    error: "O registro não conseguiu concluir a solicitação.",
    network: "Confira a conexão e tente novamente.",
    unsaved: "Há alterações pendentes.",
  },
  workflow: {
    bookDepreciation: "Registrar a perda de valor na contabilidade",
    options: "Mais informações",
    view: "Ver o bem",
    amountError:
      "Digite um preço maior que zero com até quatro casas decimais.",
    purchaseSaved: "{{name}} salvo por {{amount}}",
    purchaseNext:
      "Informe por quanto tempo vai usar o bem para ver seu valor futuro. Ainda falta registrar a compra na contabilidade.",
    plan: "Planejar o valor",
    durationHelp:
      "Por quanto tempo você vai usar o bem? Digite o número de meses, por exemplo, 36 para três anos.",
    showValue: "Salvar e ver o valor",
    planSaved: "Plano de valor salvo",
    planNext:
      "O bem está em uso. Abra o cadastro para ver a evolução completa do valor.",
    yearEnd: "Valor contábil estimado em {{date}}",
    yearEndHelp:
      "É o valor nos seus registros após a redução prevista pelo uso. O preço de venda pode ser diferente.",
    recordSale: "Anotar a venda",
    sold: "Vendido",
    endSaved: "Fim do uso registrado",
    endNext: "Você pode lançar a operação na contabilidade separadamente.",
    bookSale: "Lançar a venda na contabilidade",
    purchaseDetails: "Dados da compra",
    monthByMonth: "Valor mês a mês",
    useFrom: "Em uso desde {{date}}",
  },
  navigation: {
    previous: "Página anterior",
    next: "Próxima página",
  },
};
