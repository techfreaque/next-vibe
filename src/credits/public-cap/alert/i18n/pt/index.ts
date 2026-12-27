import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  mail: {
    subject: "Limite diário do plano grátis usado em {{percent}}",
    hourly: "Plano grátis: {{trigger}}",
    full: "Cota da hora esgotada",
    refused: "Solicitações recusadas pelo limite da hora",
    step: "Cota da etapa atual esgotada",
    reopen: "Solicitações aguardaram a hora seguinte",
    usage:
      "Foram usados {{used}} de {{cap}} créditos diários compartilhados ({{percent}}).",
    checked: "Verificado às {{time}} UTC.",
    reset: "A cota diária será renovada às {{time}} UTC.",
    cost: "Custo estimado do provedor: {{used}} usados, {{cap}} no limite.",
    coverage:
      "Há preços do provedor registrados para {{priced}} de {{total}} créditos. O restante é estimado pela tarifa padrão antes da margem.",
    raise: "Para aumentar o limite diário, execute {{command}}.",
    top: "Maiores consumidores de créditos",
    pools: "Grupos",
    users: "Contas conectadas",
    leads: "Visitantes",
    consumers: "{{group}} com consumo registrado: {{count}}",
    effect:
      "Ao esgotar a cota diária, visitantes e contas sem créditos pagos podem usar o saldo grátis restante após a renovação. Os créditos pagos continuam funcionando.",
    early:
      "Uma solicitação pode ser recusada antes se o custo estimado superar a cota restante.",
    slots: "Cotas por hora (UTC), liberadas em {{steps}} etapas",
    elapsed: "Primeiro cruzamento registrado ou recusa após {{minutes}} min",
    refusals: "Recusas",
    stepWait: "Esperas pela próxima etapa",
    reopenWait: "Esperas pela próxima hora",
  },
  quotaAlertTitle: "Alerta de limite do plano gratuito",
  action: "Verificar limite",
  description:
    "A Thea avisa a equipe de operações por e-mail quando o gasto do plano gratuito atinge 80% ou 100% do limite diário.",
  alertsSent: "Alertas enviados",
  success: {
    title: "Verificação de limite concluída",
    description: "A verificação terminou sem erros.",
  },
  errors: {
    failed: {
      title: "Falha ao verificar o limite",
      description: "Consulte os logs do servidor para identificar a causa.",
    },
  },
};
