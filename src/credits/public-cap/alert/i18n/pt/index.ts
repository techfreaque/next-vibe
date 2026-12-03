import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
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
