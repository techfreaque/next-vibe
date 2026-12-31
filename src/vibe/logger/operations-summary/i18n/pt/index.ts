import { translations as analyticsTranslations } from "next-vibe/unified-ui/analytics/i18n/pt";

import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  ...analyticsTranslations,
  snapshot: "Atualizado em {{date}}",
  reviewErrors: "Revisar erros",
  reviewTasks: "Revisar tarefas com falha",
  reviewConnections: "Revisar conexões",
  title: "Visão geral das operações",
  description:
    "Revise erros não resolvidos, tarefas agendadas com falha e a saúde das instâncias conectadas.",
  errors: "Classes de erro sem resolução",
  tasks: "Tarefas com falha",
  connections: "Conexões instáveis",
  errorAlert: "Classes de erro sem resolução, excluindo avisos ({{count}})",
  taskAlert: "Tarefas agendadas com falha ({{count}})",
  connectionAlert: "Conexões que precisam de atenção ({{count}})",
  attention: "Requer atenção",
  clear: "Nenhuma pendência nestas verificações.",
  unavailable: "Algumas verificações de saúde estão indisponíveis.",
  recent: "Atividade recente",
  loading: "Carregando saúde do sistema",
  retry: "Tentar novamente",
  figures: {
    errorsOverTime: "Erros ao longo do tempo",
    errorsAttention: "Erros que pedem atenção",
    recentUnresolved: "Grupos por resolver vistos na última hora",
    occurrences: "Erros e avisos registrados",
    onlyOpen: "Só os que ninguém resolveu ainda",
    withoutWarnings: "Sem avisos",
  },
};
