import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  title: "Estado operacional",
  description:
    "Consulte as tarefas abertas, os agentes de programação, as quotas e os registos por resolver.",
  read: "Consultar estado",
  instance: "Instância de produção",
  instanceDescription:
    "Deixe em branco para usar a instância de produção configurada.",
  refresh: "Atualizar quotas",
  refreshDescription:
    "Peça novas medições se os dados em cache estiverem desatualizados.",
  snapshot: "Estado",
  tasks: "Tarefas de projeto abertas",
  agents: "Agentes de programação e resultados recentes",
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
  deployed: "Revisão em execução",
  commitsAhead: "Commits desde a implementação",
  stale: "Medição desatualizada",
  started: "Início",
  readOnlyQuery: "Consulta somente leitura",
  quotaAge: "Medição de {{hours}} h atrás",
  hosterWork: "Manutenção da hospedagem",
  hosterQuiet: "Nenhuma anunciada",
  release: {
    title: "Implantação em produção",
    description:
      "Verifique um commit, atualize os dois nós de produção e valide a implantação pelos dois pontos de entrada.",
    commit: "Commit",
    mode: "Ação",
    modeDescription:
      "Verifique a implantação ativa, analise ou publique um commit, retome uma implantação ou reversão interrompida ou volte à imagem anterior salva. A reversão esvazia e restaura um nó por vez e depois verifica os dois. browserTests executa os testes no navegador que nenhuma versão executa.",
    commitDescription:
      "Commit a analisar, publicar ou verificar. Para reverter, mantenha HEAD e use a imagem salva, ou informe a versão à qual deseja voltar.",
    checked: "O commit passou pelas verificações de implantação",
    verified: "Os dois nós e pontos de entrada foram verificados",
    complete: "Implantação concluída",
    blocked: "A implantação requer atenção",
    includes: "Deve conter",
    includesDescription:
      "Commits que esta implantação deve conter, separados por vírgulas. Ela para se algum faltar ou tiver sido revertido.",
    excludes: "Não deve conter",
    excludesDescription:
      "Commits retidos, separados por vírgulas. A implantação para se contiver algum que não foi revertido.",
    toolCommit: "Commit da ferramenta",
    toolCommitDescription:
      "Implanta com a ferramenta deste commit e publica a imagem do outro. Não começa se os dois diferirem fora de src/vibe/tooling.",
    toolCommitDiffers:
      "O commit da ferramenta difere do commit da implantação fora de src/vibe/tooling, ou um dos dois não existe.",
    newMigrations: "Novas migrações",
    newMigrationsDescription:
      "Quantas migrações esta implantação adiciona ao banco ativo. Se o número for diferente, ela para e as lista.",
    held: "As implantações estão suspensas.",
    commitMissing:
      "Faltam no commit mudanças que esta implantação deve conter:",
    heldCommitPresent: "O commit contém mudanças retidas:",
    heldCommitUnknown:
      "Estes commits retidos não estão no branch, por isso nada prova que a mudança ficou de fora. Informe os IDs atuais:",
    migrationsMissing:
      "O banco ativo tem migrações que faltam neste commit, aplicadas em:",
    migrationsUnexpected:
      "O número de novas migrações é diferente do esperado. Confira-as e informe quantas são com --newMigrations:",
    nodeMismatch: "Os nós em execução não correspondem ao commit de destino.",
    browserFailed:
      "A verificação no navegador falhou em pelo menos um ponto de entrada.",
    edgeReportFailed:
      "Não foi possível ler o relatório de falhas dos pontos de entrada.",
    rollFailed: "A implantação falhou. Consulte o log de image-push.",
    interruptedRoll:
      "A implantação começou. Inspecione os dois nós antes de tentar novamente.",
    browser: "Verificações no navegador aprovadas · S1 {{s1}} · S2 {{s2}}",
    edge: "Respostas aos usuários · 502 {{user502}} · 503 {{user503}} · 504 {{user504}}",
    pageLimit:
      "{{count}} dos 503 vêm do limite para rajadas de visitas sem login. Receberam uma página que recarrega sozinha.",
    site: {
      current: "{{site}}: sem alterações, a versão mantém-se",
      shipped: "{{site}}: nova versão no ar no S2",
      failed: "{{site}}: o lançamento falhou, a versão anterior continua no ar",
    },
    configMissing: "Configure os dois nós HA e os comandos de verificação.",
    locked: "Já há outra operação de implantação em andamento.",
    noCheckpoint: "Nenhuma implantação ou reversão salva para esse commit.",
    duringMaintenance: "Implantar durante o trabalho da hospedagem",
    duringMaintenanceDescription:
      "Motivo para continuar mesmo que a página de status da hospedagem anuncie trabalho nos servidores agora ou nas próximas duas horas. O motivo fica no log. Se ficar vazio, a implantação para nesse caso.",
    hosterMaintenance:
      'A hospedagem mexe nos servidores agora ou nas próximas duas horas. Comece de novo depois ou continue com --duringMaintenance="<motivo>":',
    takeover: "Assumir uma implantação morta",
    takeoverDescription:
      "Assume o bloqueio do nó de uma implantação que morreu sem liberá-lo. Só funciona se ela estiver há 2 minutos sem dar sinal e nenhuma etapa dela ainda rodar no nó.",
    rollbackNodes: "Nós da reversão: {{nodes}}",
    migrationsSince:
      "O banco tem migrações que esta versão não conhece: {{migrations}}. O código antigo roda com o esquema novo.",
    migrationsUnknown:
      "Não foi possível saber se houve migrações desde esta versão. Confira o esquema antes de confiar no código antigo.",
    nodeUnavailable:
      "Não foi possível ler os contêineres do aplicativo nos dois nós. Esta etapa não alterou nada.",
    noRollbackImage:
      "Um dos nós não tem imagem de reversão salva. Publique um commit corrigido.",
    rollbackIsRunning: "A imagem de reversão salva já está em execução.",
    rollbackAmbiguous:
      "Os nós não têm uma versão em comum para voltar. Informe-a com --commit.",
    rollbackChanged:
      "Um nó agora executa uma imagem fora desta reversão. Inicie outra reversão ou publique um commit.",
    rollbackFailed:
      "A reversão parou. Confira o log de drenagem e continue com --mode=resume.",
  },
};
