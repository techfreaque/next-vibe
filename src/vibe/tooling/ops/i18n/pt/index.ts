import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  title: "Estado operacional",
  description:
    "Consulte as tarefas abertas, os agentes de programação, as quotas e os registos por resolver.",
  read: "Consultar estado",
  instance: "Instância de projetos e registos",
  instanceDescription: "Deixe em branco para consultar esta instância.",
  refresh: "Atualizar quotas",
  refreshDescription:
    "Peça novas medições se os dados em cache estiverem desatualizados.",
  snapshot: "Estado",
  tasks: "Tarefas de projeto abertas",
  agents: "Agentes de programação ativos",
  quota: "Quotas das subscrições",
  errors: "Registos por resolver",
  errorDescription:
    "Conte os grupos de erros e avisos por resolver sem carregar o conteúdo.",
  open: "Grupos em aberto",
  recent: "Registados na última hora",
  unavailable: "Indisponível",
  local: "Local",
  shown: "{{shown}} de {{total}} apresentados",
  recommendation: "Origem sugerida",
  error: "Não foi possível consultar os dados operacionais.",
  deploy: "Revisão em produção",
  head: "HEAD local",
  deployed: "Implementação verificada",
  commitsAhead: "Commits desde a implementação",
  stale: "Medição desatualizada",
};
