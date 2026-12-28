import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  displayValue: "{{label}} · {{value}}",
  title: "Status da implantação",
  description:
    "Mostra as revisões ativas, os commits pendentes, o progresso da implantação e os resultados salvos dos testes básicos no navegador.",
  error: "Não foi possível consultar o status da implantação.",
  head: "HEAD local",
  nodes: "Nós de produção",
  activity: "Atividade de implantação local",
  smoke: "Resultados salvos dos testes básicos no navegador",
  s1: "S1",
  s2: "S2",
  combined: "Ambos os nós",
  unavailable: "Indisponível",
  pending: "Commits pendentes",
  target: "Revisão de destino",
  checked: "Horário da verificação",
  passed: "Aprovado",
  failed: "Reprovado",
  gate: "Verificações prévias à implantação em andamento",
  testsRunning: "Aguardando os testes do GitHub",
  testRun: "Testes no GitHub",
  push: "Construção ou envio da imagem em andamento",
  running: "Processo de implantação em andamento",
  idle: "Nenhum processo de implantação foi encontrado neste host",
  smokeRunning: "Testes básicos no navegador em andamento",
};
