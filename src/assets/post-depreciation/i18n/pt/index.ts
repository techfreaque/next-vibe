import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  title: "Depreciação contábil",
  description:
    "Revise um bem e um mês. Ao confirmar, a despesa entra no razão geral. A depreciação fiscal e as projeções são tratadas à parte.",
  company: "Empresa",
  asset: "Bem do ativo imobilizado",
  month: "Mês da depreciação",
  monthHelp: "Informe o mês no formato AAAA-MM.",
  from: "Competência a partir de",
  through: "Competência até",
  bookingDate: "Data do lançamento",
  amount: "Quota de depreciação",
  receiptAmount: "Quota original",
  currency: "Moeda funcional",
  debit: "Débito · Despesa de depreciação",
  credit: "Crédito · Depreciação acumulada",
  approvalReference: "Referência da aprovação contábil",
  preview: "Revisar lançamento",
  post: "Contabilizar depreciação",
  confirmHelp: "Confira o valor, as contas e a data antes de lançar.",
  confirm: "Aprovo estas partidas para lançamento no razão geral.",
  token: "Referência da revisão",
  blocked: "Lançamento bloqueado",
  receipt: "Histórico de lançamentos",
  status: "Situação",
  posted: "Contabilizado",
  reversed: "Estornado",
  journal: "Lançamento original",
  reversal: "Lançamento de estorno",
  blockers: {
    currency:
      "O bem e a aprovação devem usar a moeda funcional configurada para a empresa.",
    precision:
      "O custo de aquisição e o valor residual devem ser expressos em múltiplos inteiros da menor unidade da moeda funcional.",
    unsupported:
      "O bem em uso não tem um plano contábil compatível para este mês.",
    zero: "Com o arredondamento, a quota deste mês é zero.",
    future: "Este mês pode ser contabilizado a partir do último dia.",
    period:
      "A data do lançamento deve estar em um período contábil aberto, sem sobreposição com período encerrado ou bloqueado.",
    year: "Um fechamento anual abrange esta data ou uma data posterior. Consulte a contabilidade sobre o ajuste.",
    approval:
      "A contabilidade deve aprovar um par de contas válido para este bem, empresa, país e mês.",
    accounts:
      "As contas aprovadas devem continuar ativas, aceitar lançamentos e estar na classificação correta do plano de contas da empresa.",
  },
  errors: {
    validation: "Confira o mês, o bem e a confirmação.",
    signIn: "Entre para revisar a depreciação contábil.",
    forbidden:
      "É preciso ter a função de contador, administrador ou proprietário da empresa.",
    notFound: "O bem do ativo imobilizado não foi encontrado nesta empresa.",
    stale: "Abra uma nova revisão antes de contabilizar.",
    posted:
      "Já existe um lançamento para este bem e mês. Abra a revisão para consultar o histórico.",
    history:
      "Os vínculos entre os lançamentos estão inconsistentes. Solicite a conciliação à contabilidade.",
    server: "Não foi possível concluir a operação de depreciação.",
    network: "O serviço contábil está inacessível.",
    unsaved: "A confirmação ainda não foi enviada.",
  },
};
