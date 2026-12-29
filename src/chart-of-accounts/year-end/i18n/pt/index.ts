import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  checklist: {
    nothingHint:
      "Não há nada para encerrar. Escolha outro ano ou lance primeiro o que falta.",
    nothingTitle: "Nenhum lançamento neste ano",
    title: "Lista de verificação do encerramento",
    next: "Próximo passo",
    steps: {
      calendar: "Aguarde o fim do exercício",
      periods: "Confira os períodos do exercício",
      opening: "Prepare o próximo exercício",
      ledger: "Confira os livros contábeis",
      setup: "Confira a configuração contábil",
      posting: "Revise e contabilize o encerramento",
    },
    status: {
      done: "Concluído",
      todo: "A fazer",
      blocked: "Bloqueado",
      later: "Mais tarde",
    },
    actions: {
      periods: "Abrir períodos",
      journal: "Abrir diário",
      balance: "Abrir balancete",
      accounts: "Abrir plano de contas",
    },
  },
  title: "Encerramento do exercício",
  description:
    "Concilie o exercício e revise os lançamentos de encerramento e abertura.",
  tag: "Encerramento contábil",
  company: "Empresa",
  year: "Ano de início do exercício",
  yearHelp: "Informe o ano civil em que começou o exercício da empresa.",
  summary: "Conciliação antes do encerramento",
  range: "Exercício",
  nextFrom: "Início do próximo exercício",
  currency: "Moeda funcional",
  debit: "Débito",
  credit: "Crédito",
  difference: "Diferença no balancete",
  beforeTax: "Resultado antes dos tributos",
  currentTax: "Imposto corrente contabilizado",
  result: "Resultado após os tributos",
  retained: "Contas de lucros e prejuízos acumulados",
  accounts: "Saldos por conta antes do encerramento",
  account: "Conta",
  opening: "Saldo de abertura",
  closing: "Saldo antes do encerramento",
  plan: "Lançamentos de encerramento e abertura",
  entry: "Lançamento",
  amount: "Valor",
  blocked: "Pendências antes da contabilização",
  token: "Referência da prévia",
  missingAccounts: "Conta ausente",
  missingAccountsList:
    "Faltam no plano de contas: {{codes}}. Crie essas contas a partir do plano do país ou reative-as e atualize a prévia.",
  pendingReview: {
    title: "Aguardando revisão do contador",
    message:
      "Nenhum contador revisou ainda o mapeamento de contas deste país. Revise cada lançamento com seu contador antes de contabilizar. Não é um encerramento certificado.",
  },
  receipt: "Registro de contabilização",
  postedAt: "Contabilizado em (UTC)",
  unavailable: "Indisponível",
  preview: "Consultar a prévia",
  review: "Revisar e confirmar",
  back: "Voltar",
  confirmTitle: "Contabilizar encerramento e abertura",
  confirmDescription:
    "Contabilize os lançamentos revisados, bloqueie o exercício concluído e abra o próximo.",
  evidenceTitle: "Documentação contábil",
  evidenceDescription:
    "Informe a referência de cada conferência. Contabilize os ajustes necessários antes de confirmar.",
  assessedTax: "Imposto corrente apurado",
  assessedTaxHelp:
    "Informe o valor em moeda funcional com ponto decimal. Use zero somente quando o cálculo comprovar esse valor.",
  confirm:
    "Verifiquei a documentação e as condições de encerramento. Aprovo os lançamentos e o bloqueio do exercício.",
  posted: "Encerramento contabilizado",
  postedHelp:
    "O exercício está bloqueado. Os saldos a transportar constam no lançamento de abertura.",
  replayed: "Lançamentos já registrados",
  stage: {
    nominal: "Encerrar contas de receitas e despesas",
    balance: "Encerrar contas patrimoniais",
    result: "Transferir o resultado do exercício",
    opening: "Abrir o próximo exercício",
  },
  evidence: {
    eligibility: "Forma jurídica e condições de encerramento",
    reconciliation: "Conciliação dos livros auxiliares",
    fx: "Avaliação em moeda estrangeira",
    depreciation: "Depreciação e perdas por desvalorização",
    provisions: "Provisões e apropriações por competência",
    stocktake: "Inventário e confirmações de saldos",
    tax: "Apuração do imposto de renda",
  },
  evidenceHelp: {
    eligibility:
      "Indique o documento que confirma o procedimento de partidas dobradas aceito e a ausência de aprovação ou entrega definitiva ou retificada.",
    reconciliation:
      "Indique a conciliação de contas a receber e a pagar, bancos, caixa e demais auxiliares com o razão geral.",
    fx: "Indique a avaliação na data de encerramento e os lançamentos, ou a análise que dispensa ajustes.",
    depreciation:
      "Indique a revisão do imobilizado e os registros de depreciação ou desvalorização.",
    provisions:
      "Indique os documentos de provisões e apropriações por competência e seus lançamentos de ajuste.",
    stocktake:
      "Indique as contagens assinadas, as confirmações de saldos e a apuração das diferenças.",
    tax: "Indique o cálculo do imposto corrente, a análise do diferido e os lançamentos ou o comprovante de valor zero.",
  },
  blockers: {
    profile:
      "O perfil do país ou o exercício ainda não tem procedimento de contabilização verificado.",
    currency: "A moeda funcional está ausente ou difere da moeda do perfil.",
    periods:
      "O exercício precisa ter períodos consecutivos, um período final aberto e períodos anteriores aptos.",
    priorPeriods:
      "Um período anterior ainda pode mudar. Encerre-o em definitivo antes de transportar seus saldos.",
    openingPeriod:
      "É necessário um período aberto e apto a partir do primeiro dia do próximo exercício.",
    future: "Aguarde o fim do exercício.",
    amended:
      "Um dos períodos de encerramento ou abertura foi reaberto. Analise a alteração com a contabilidade.",
    drafts: "Contabilize ou resolva os rascunhos de lançamentos do exercício.",
    openingActivity:
      "O período de abertura tem lançamentos ou um exercício posterior já é definitivo. Concilie a abertura separadamente.",
    existingClose:
      "O razão já contém encerramento ou movimentação inesperada nas contas técnicas.",
    empty: "A seleção não contém lançamentos contabilizados.",
    valuations:
      "Uma ou mais linhas não têm avaliação coerente em moeda funcional.",
    integrity:
      "Há lançamentos incompletos, desequilibrados ou de outra empresa ou período.",
    unbalanced: "O balancete em moeda funcional apresenta diferença.",
    mapping: "Confira as contas comuns e de encerramento com o perfil do país.",
    priorNominal:
      "Resolva os saldos iniciais de receitas ou despesas de exercícios anteriores.",
    priorResult:
      "Resolva o saldo do resultado anterior pendente de destinação.",
    foreignOpening:
      "Saldos em moeda estrangeira precisam ser transportados nas duas moedas.",
    precision:
      "Uma linha de lançamento excede a precisão ou o limite de valor do razão.",
    taxPosting:
      "Concilie a despesa de imposto corrente com a obrigação antes de encerrar.",
  },
  errors: {
    unauthorized: "Entre na sua conta para revisar o exercício.",
    validation:
      "Preencha todas as referências e confirme a contabilização de forma explícita.",
    forbidden:
      "A ação exige vínculo ativo como proprietário, administrador ou contador da empresa.",
    server: "Não foi possível concluir a operação de encerramento.",
    unknown: "Ocorreu um erro inesperado no encerramento.",
    conflict: "A prévia mudou. Atualize-a antes de confirmar.",
    network: "Verifique a conexão e tente novamente.",
    notFound: "Exercício não encontrado.",
    unsaved: "Há alterações não salvas na documentação.",
    blocked: "Resolva as pendências da prévia antes de contabilizar.",
    taxMismatch:
      "O imposto apurado difere do valor contabilizado. Concilie o imposto e atualize a prévia.",
    final: "Este exercício já tem um registro de encerramento imutável.",
  },
};
