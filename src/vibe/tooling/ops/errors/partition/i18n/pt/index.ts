import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  displayValue: "{{label}} · {{value}}",
  title: "Status das partições de erros",
  description:
    "Mostra a contagem de grupos de logs não resolvidos por partição e os commits prontos para implantação conforme os registros.",
  error: "Não foi possível consultar o status das partições de erros.",
  infra: "Infraestrutura",
  ai: "IA, provedores e faturamento",
  client: "Cliente",
  rest: "Outros",
  open: "Grupos em aberto",
  recent: "Detectados na última hora",
  partitions: "Partições",
  registers: "Commits prontos para implantação",
  unavailable: "Registros indisponíveis",
  empty: "Nenhum commit pronto para implantação foi encontrado nos registros.",
  baseline: "Última implantação registrada",
  declared: "Entradas marcadas como READY nos registros",
};
