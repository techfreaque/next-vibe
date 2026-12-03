import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  title: "Ferramenta de release",
  titleShort: "Ferramenta de release",
  description:
    "Gerencie releases de pacotes com atualização de versão, tags do Git e integração com CI/CD",
  category: "Ferramenta de release",
  tags: {
    release: "Release",
  },
  enums: {
    versionIncrement: {
      patch: "Patch",
      minor: "Minor",
      major: "Major",
      prepatch: "Pre-patch",
      preminor: "Pre-minor",
      premajor: "Pre-major",
      prerelease: "Pré-release",
    },
    packageManager: {
      bun: "Bun",
      npm: "NPM",
      yarn: "Yarn",
      pnpm: "PNPM",
      deno: "Deno",
    },
    webhookType: {
      slack: "Slack",
      discord: "Discord",
      teams: "Microsoft Teams",
      custom: "Personalizado",
    },
    npmAccess: {
      public: "Público",
      restricted: "Restrito",
    },
    changelogPreset: {
      "conventional-commits": "Conventional Commits",
      angular: "Angular",
      atom: "Atom",
      eslint: "ESLint",
      ember: "Ember",
    },
  },
  form: {
    title: "Configuração do release",
    description: "Configure as opções de release dos seus pacotes",
  },
  fields: {
    configPath: {
      title: "Caminho da configuração",
      description:
        "Caminho para o arquivo release.config.ts (padrão: release.config.ts)",
    },
    ci: {
      title: "Modo CI",
      description:
        "Execute em modo CI, sem perguntas interativas, com ciReleaseCommand",
    },
    forceUpdate: {
      title: "Forçar atualização de dependências",
      description:
        "Force a atualização de todas as dependências sem pedir confirmação. As outras etapas são puladas.",
    },
    dryRun: {
      title: "Simulação",
      description: "Simule o release sem alterar nada",
    },
    skipLint: {
      title: "Pular lint",
      description: "Pule a execução do linter",
    },
    skipTypecheck: {
      title: "Pular checagem de tipos",
      description: "Pule a checagem de tipos do TypeScript",
    },
    skipBuild: {
      title: "Pular build",
      description: "Pule a etapa de build",
    },
    skipTests: {
      title: "Pular testes",
      description: "Pule a execução dos testes",
    },
    skipSnyk: {
      title: "Pular Snyk",
      description: "Pule a análise de vulnerabilidades do Snyk",
    },
    skipPublish: {
      title: "Pular publicação",
      description: "Pule a publicação no npm ou no registro configurado",
    },
    skipChangelog: {
      title: "Pular changelog",
      description: "Pule a geração do changelog",
    },
    prereleaseId: {
      title: "ID do pré-release",
      description:
        "Identificador de pré-release (alpha, beta, rc) usado na atualização da versão",
    },
    versionIncrement: {
      title: "Incremento de versão",
      description:
        "Tipo de incremento de versão (patch, minor, major), usado só no modo local",
    },
    targetPackage: {
      title: "Pacote de destino",
      description:
        "Indique o diretório de um pacote específico. Se ficar vazio, o release abrange todos os pacotes.",
    },
    inlineConfig: {
      title: "Configuração embutida",
      description: "Informe a configuração diretamente, sem usar um arquivo",
    },
    skipGitTag: {
      title: "Pular tag do Git",
      description: "Pule a criação da tag do Git no release",
    },
    skipGitPush: {
      title: "Pular push do Git",
      description: "Pule o envio ao repositório remoto",
    },
    verbose: {
      title: "Saída detalhada",
      description: "Ative logs detalhados da execução",
    },
    skipInstall: {
      title: "Pular instalação",
      description: "Pule a instalação das dependências",
    },
    skipClean: {
      title: "Pular limpeza",
      description: "Pule a limpeza antes do build",
    },
    commitMessage: {
      title: "Mensagem de commit",
      description:
        // eslint-disable-next-line no-template-curly-in-string -- Intentional template placeholder documentation
        "Mensagem de commit personalizada para a atualização da versão. Aceita o marcador ${version}.",
    },
    notifyWebhook: {
      title: "Webhook de notificações",
      description:
        "URL do webhook que recebe notificações de release (Slack, Discord, Teams ou personalizado)",
    },
    configObject: {
      title: "Objeto de configuração",
      description: "Opções de configuração do release",
    },
    packageManager: {
      title: "Gerenciador de pacotes",
      description:
        "Gerenciador usado para os releases (bun, npm, yarn, pnpm, deno)",
    },
    globalVersion: {
      title: "Versão global",
      description: "Defina uma versão global para todos os pacotes do monorepo",
    },
    parallel: {
      title: "Execução em paralelo",
      description: "Ative o processamento de pacotes em paralelo",
    },
    maxParallelJobs: {
      title: "Máximo de tarefas em paralelo",
      description: "Número máximo de tarefas que podem rodar em paralelo",
    },
    continueOnError: {
      title: "Continuar em caso de erro",
      description: "Continue processando os demais pacotes se algum falhar",
    },
    verifyGitStatus: {
      title: "Verificar status do Git",
      description: "Confira o status do Git antes do release",
    },
    requireCleanWorkingDir: {
      title: "Exigir diretório de trabalho limpo",
      description:
        "Exija um diretório de trabalho sem alterações antes do release",
    },
    verifyLockfile: {
      title: "Verificar lockfile",
      description: "Verifique a integridade do lockfile antes do release",
    },
    branch: {
      title: "Configuração de branches",
      description: "Opções de configuração das branches do Git",
    },
    branchMain: {
      title: "Branch principal",
      description: "Nome da branch principal de produção",
    },
    branchDevelop: {
      title: "Branch de desenvolvimento",
      description: "Nome da branch de desenvolvimento",
    },
    allowNonMain: {
      title: "Permitir releases de outras branches",
      description: "Permita releases a partir de branches além de main",
    },
    protectedBranches: {
      title: "Branches protegidas",
      description: "Nomes das branches protegidas",
    },
    notifications: {
      title: "Notificações",
      description: "Configuração de notificações para eventos de release",
    },
    notificationsEnabled: {
      title: "Ativar notificações",
      description: "Ative as notificações de release",
    },
    webhookUrl: {
      title: "URL do webhook",
      description: "URL que recebe as notificações via webhook",
    },
    webhookType: {
      title: "Tipo de webhook",
      description: "Tipo de webhook (Slack, Discord, Teams, personalizado)",
    },
    onSuccess: {
      title: "Notificar em caso de sucesso",
      description: "Envie uma notificação ao concluir o release",
    },
    onFailure: {
      title: "Notificar em caso de falha",
      description: "Envie uma notificação se o release falhar",
    },
    messageTemplate: {
      title: "Modelo de mensagem",
      description: "Modelo de mensagem personalizado para notificações",
    },
    includeTimings: {
      title: "Incluir tempos de execução",
      description: "Inclua informações de duração nas notificações",
    },
    retry: {
      title: "Configuração de novas tentativas",
      description: "Opções para repetir operações que falharam",
    },
    maxAttempts: {
      title: "Máximo de tentativas",
      description: "Número máximo de tentativas",
    },
    delayMs: {
      title: "Intervalo entre tentativas",
      description: "Intervalo inicial entre tentativas, em milissegundos",
    },
    backoffMultiplier: {
      title: "Multiplicador do intervalo",
      description: "Multiplicador para aumentar o intervalo exponencialmente",
    },
    maxDelayMs: {
      title: "Intervalo máximo",
      description: "Intervalo máximo entre tentativas, em milissegundos",
    },
    rollback: {
      title: "Configuração de rollback",
      description:
        "Opções para reverter alterações automaticamente em caso de falha",
    },
    rollbackEnabled: {
      title: "Ativar rollback",
      description: "Reverta as alterações automaticamente em caso de falha",
    },
    rollbackGit: {
      title: "Reverter alterações no Git",
      description: "Reverta commits e tags do Git em caso de falha",
    },
    rollbackVersion: {
      title: "Reverter alterações de versão",
      description: "Reverta as mudanças de versão em caso de falha",
    },
    packages: {
      title: "Pacotes",
      description: "Lista de pacotes para publicar",
    },
    package: {
      title: "Configuração do pacote",
    },
    directory: {
      title: "Diretório",
    },
    name: {
      title: "Nome",
    },
    updateDeps: {
      title: "Atualizar dependências",
      description: "Atualize as dependências dos pacotes dependentes",
    },
    clean: {
      title: "Comando de limpeza",
      description: "Comando ou script de limpeza do pacote",
    },
    lint: {
      title: "Comando de lint",
      description: "Comando ou script para rodar o lint no pacote",
    },
    typecheck: {
      title: "Comando de checagem de tipos",
      description: "Comando ou script para checar os tipos do pacote",
    },
    build: {
      title: "Comando de build",
      description: "Comando ou script de build do pacote",
    },
    test: {
      title: "Comando de teste",
      description: "Comando ou script para testar o pacote",
    },
    snyk: {
      title: "Análise do Snyk",
      description: "Ative a análise de segurança do Snyk",
    },
    install: {
      title: "Comando de instalação",
      description: "Comando ou script para instalar dependências",
    },
    release: {
      title: "Configuração do release",
    },
    releaseVersion: {
      title: "Versão do release",
    },
    tagPrefix: {
      title: "Prefixo da tag",
    },
    tagSuffix: {
      title: "Sufixo da tag",
    },
    ciReleaseCommand: {
      title: "Comando de release no CI",
      description: "Comando que publica o release em modo CI",
    },
    ciCommand: {
      title: "Comando",
      description: "Array com o comando a executar",
    },
    ciEnvMapping: {
      title: "Mapeamento de ambiente",
      description: "Mapeamentos de variáveis de ambiente para o CI",
    },
    gitOps: {
      title: "Operações do Git",
    },
    skipTag: {
      title: "Pular tag",
    },
    skipPush: {
      title: "Pular push",
    },
    skipCommit: {
      title: "Pular commit",
    },
    signCommit: {
      title: "Assinar commit",
    },
    signTag: {
      title: "Assinar tag",
    },
    remote: {
      title: "Remoto",
    },
    npm: {
      title: "Configuração do NPM",
    },
    npmEnabled: {
      title: "Ativar publicação no NPM",
    },
    npmRegistry: {
      title: "Registro do NPM",
    },
    npmTag: {
      title: "Tag do NPM",
    },
    npmAccess: {
      title: "Acesso no NPM",
    },
    otpEnvVar: {
      title: "Variável de ambiente do OTP",
    },
    provenance: {
      title: "Proveniência",
    },
    ignoreScripts: {
      title: "Ignorar scripts",
    },
    npmDryRun: {
      title: "Simulação no NPM",
    },
    jsr: {
      title: "Configuração do JSR",
    },
    jsrEnabled: {
      title: "Ativar publicação no JSR",
    },
    allowSlowTypes: {
      title: "Permitir tipos lentos",
    },
    allowDirty: {
      title: "Permitir alterações locais",
    },
    jsrDryRun: {
      title: "Simulação no JSR",
    },
    changelog: {
      title: "Configuração do changelog",
    },
    changelogEnabled: {
      title: "Ativar changelog",
    },
    changelogFile: {
      title: "Arquivo de changelog",
    },
    changelogHeader: {
      title: "Cabeçalho do changelog",
    },
    compareUrlFormat: {
      title: "Formato da URL de comparação",
    },
    commitUrlFormat: {
      title: "Formato da URL do commit",
    },
    includeBody: {
      title: "Incluir corpo",
    },
    changelogPreset: {
      title: "Predefinição do changelog",
    },
    gitRelease: {
      title: "Configuração do release no Git",
    },
    gitReleaseEnabled: {
      title: "Ativar release no Git",
    },
    releaseTitle: {
      title: "Título do release",
    },
    generateNotes: {
      title: "Gerar notas",
    },
    releaseBody: {
      title: "Corpo do release",
    },
    draft: {
      title: "Rascunho",
    },
    prerelease: {
      title: "Pré-release",
    },
    discussionCategory: {
      title: "Categoria da discussão",
    },
    target: {
      title: "Destino",
    },
    assets: {
      title: "Anexos",
      description: "Arquivos a anexar ao release",
    },
    foldersToZip: {
      title: "Pastas para compactar em ZIP",
      description: "Pastas que entrarão no ZIP do release",
    },
    versionBumper: {
      title: "Atualização de versão",
      description:
        "Configuração para atualizar a versão em arquivos além de package.json",
    },
    hooks: {
      title: "Hooks do ciclo de vida",
      description: "Comandos a executar em cada etapa",
    },
    preInstall: {
      title: "Hook antes da instalação",
    },
    postInstall: {
      title: "Hook após a instalação",
    },
    preClean: {
      title: "Hook antes da limpeza",
    },
    postClean: {
      title: "Hook após a limpeza",
    },
    preLint: {
      title: "Hook antes do lint",
    },
    postLint: {
      title: "Hook após o lint",
    },
    preTypecheck: {
      title: "Hook antes da checagem de tipos",
    },
    postTypecheck: {
      title: "Hook após a checagem de tipos",
    },
    preBuild: {
      title: "Hook antes do build",
    },
    postBuild: {
      title: "Hook após o build",
    },
    preTest: {
      title: "Hook antes dos testes",
    },
    postTest: {
      title: "Hook após os testes",
    },
    prePublish: {
      title: "Hook antes da publicação",
    },
    postPublish: {
      title: "Hook após a publicação",
    },
    preRelease: {
      title: "Hook antes do release",
    },
    postRelease: {
      title: "Hook após o release",
    },
    globalHooks: {
      title: "Hooks globais",
      description: "Hooks do ciclo de vida que valem para todo o release",
    },
  },
  response: {
    status: "Status",
    success: "Status do release",
    output: "Log do release",
    duration: "Duração",
    packages: "Pacotes",
    packagesProcessed: "Pacotes processados",
    ciEnvironment: "Ambiente de CI",
    errors: "Erros",
    warnings: "Avisos",
    gitInfo: "Informações do Git",
    published: "Pacotes publicados",
    publishedPackages: "Pacotes publicados",
    timings: "Desempenho",
    rollbackPerformed: "Rollback realizado",
    notificationsSent: "Notificações",
  },
  table: {
    name: "Pacote",
    directory: "Diretório",
    version: "Versão",
    tag: "Tag",
    status: "Status",
    message: "Mensagem",
    registry: "Registro",
    url: "URL",
  },
  errors: {
    validation: {
      title: "Erro de validação",
      description: "Configuração de release inválida",
    },
    notFound: {
      title: "Não encontrado",
      description: "Arquivo de configuração ou pacote não encontrado",
    },
    server: {
      title: "Erro no servidor",
      description: "Ocorreu um erro durante o release",
    },
    unknown: {
      title: "Erro desconhecido",
      description: "Ocorreu um erro inesperado",
    },
    network: {
      title: "Erro de rede",
      description: "Erro de rede durante o release",
    },
    unauthorized: {
      title: "Acesso não autorizado",
      description: "Você não tem autorização para fazer o release",
    },
    forbidden: {
      title: "Acesso negado",
      description: "Você não tem permissão para fazer o release",
    },
    conflict: {
      title: "Conflito",
      description: "Houve um conflito no release. A tag talvez já exista.",
    },
    unsavedChanges: {
      title: "Alterações não salvas",
      description: "Registre as alterações em um commit antes de continuar",
    },
    packageNotFound: "O pacote '{{targetPackage}}' não está na configuração",
    gitOperationFailed: "Operação do Git falhou: {{error}}",
    gitAddFailed: "git add falhou: {{error}}",
    gitTagFailed: "git tag '{{tag}}' falhou: {{error}}",
    gitPushFailed: "git push para '{{remote}}' falhou: {{error}}",
    gitPushTagFailed:
      "Falha no git push da tag '{{tag}}' para '{{remote}}': {{error}}",
  },
  success: {
    title: "Release concluído",
    description: "Release concluído com sucesso",
  },
  config: {
    fileNotFound: "Arquivo de configuração não encontrado: {{path}}",
    invalidFormat:
      "Formato de configuração inválido. Exporte por padrão um objeto com um array 'packages'. Consulte a documentação para mais detalhes.",
    errorLoading: "Erro ao carregar a configuração: {{error}}",
  },
  packageJson: {
    notFound: "package.json não encontrado: {{path}}",
    invalidFormat: "Formato inválido em package.json: {{path}}",
    errorReading: "Erro ao ler package.json: {{error}}",
    errorUpdatingDeps:
      "Erro ao atualizar as dependências de {{directory}}: {{error}}",
    errorUpdatingVersion:
      "Erro ao atualizar a versão do pacote em {{directory}}: {{error}}",
  },
  scripts: {
    invalidPackageJson: "Formato de package.json inválido em {{path}}",
    testsFailed: "Os testes falharam em {{path}}: {{error}}",
    lintFailed: "O lint falhou em {{path}}: {{output}}",
    typecheckFailed: "A checagem de tipos falhou em {{path}}: {{error}}",
    buildFailed: "O build falhou em {{path}}: {{error}}",
    packageJsonNotFound: "package.json não encontrado em {{path}}",
  },
  snyk: {
    cliNotFound: "CLI do Snyk não encontrada. Instale com: npm install -g snyk",
    testFailed:
      "A análise de vulnerabilidades do Snyk falhou para {{packageName}}: {{error}}",
    tokenRequired:
      "A variável de ambiente SNYK_TOKEN é obrigatória para {{packageName}}",
    orgKeyRequired:
      "A variável de ambiente SNYK_ORG_KEY é obrigatória para {{packageName}}",
    monitorFailed: "snyk monitor falhou para {{packageName}}: {{error}}",
  },
  git: {
    tagCreated: "Tag '{{tag}}' do Git criada",
    tagExists: "A tag '{{tag}}' do Git já existe",
    pushSuccess: "Alterações enviadas ao remoto",
    noCommits: "Nenhum commit novo desde a tag '{{lastTag}}'",
    uncommittedChanges: "Há alterações sem commit",
    notOnMain:
      "A branch precisa ser '{{main}}'. Branch atual: {{currentBranch}}",
    commitFailed: "Não foi possível fazer o commit das alterações",
    tagFailed: "Não foi possível criar a tag",
    pushFailed: "Não foi possível enviar ao remoto",
  },
  version: {
    bumped: "Versão atualizada de {{from}} para {{to}} ({{increment}})",
    fileUpdated: "Versão em {{file}} atualizada para {{newVersion}}",
    invalidFormat: "Formato de versão inválido: {{version}}",
  },
  ci: {
    commandRunning:
      "Executando comando de release no CI para {{package}}: {{command}}",
    commandSuccess: "Comando de release no CI concluído para {{package}}",
    commandFailed:
      "Comando de release no CI falhou para {{package}}: {{error}}",
    commandRequired:
      "O modo CI exige que ciReleaseCommand esteja configurado para {{package}}",
    envVarMissing:
      "A variável de ambiente obrigatória '{{variable}}' não está definida para {{package}}",
  },
  zip: {
    starting: "Compactando pastas...",
    complete: "{{input}} compactado em {{output}} ({{bytes}} bytes)",
    failed: "Não foi possível compactar {{input}}: {{error}}",
    noFolders: "Nenhuma pasta para compactar na configuração",
    inputNotFound: "A pasta de origem {{input}} não existe",
  },
  dryRun: {
    prefix: "[DRY RUN]",
    wouldExecute: "Executaria: {{action}}",
  },
  release: {
    starting: "Iniciando release...",
    ciMode: "Executando o release em modo CI...",
    localMode: "Executando o release em modo local...",
    forceUpdate: "Forçando a atualização de dependências...",
    complete: "Release concluído",
    failed: "O release falhou",
    processingPackage: "Processando pacote: {{name}}",
    packageSkipped: "Pacote '{{name}}' pulado: {{reason}}",
    packageComplete: "Pacote '{{name}}' processado",
    packageFailed: "Falha no pacote '{{name}}': {{error}}",
    firstRelease:
      "Nenhuma tag anterior encontrada. Este será o primeiro release.",
  },
  qualityChecks: {
    linting: "Executando o lint de {{package}}...",
    lintPassed: "Lint de {{package}} passou",
    lintFailed: "Lint de {{package}} falhou",
    typeChecking: "Checando os tipos de {{package}}...",
    typeCheckPassed: "Checagem de tipos de {{package}} passou",
    typeCheckFailed: "Checagem de tipos de {{package}} falhou",
    building: "Gerando build de {{package}}...",
    buildPassed: "Build de {{package}} concluído",
    buildFailed: "Build de {{package}} falhou",
    testing: "Executando os testes de {{package}}...",
    testsPassed: "Testes de {{package}} passaram",
    testsFailed: "Testes de {{package}} falharam",
    snykTesting: "Executando snyk test em {{package}}...",
    snykTestPassed: "snyk test passou em {{package}}",
    snykTestFailed: "snyk test falhou em {{package}}",
    snykMonitoring: "Executando snyk monitor em {{package}}...",
    snykMonitorPassed: "snyk monitor concluído em {{package}}",
    snykMonitorFailed: "snyk monitor falhou em {{package}}",
  },
  dependencies: {
    updating: "Atualizando as dependências de {{directory}}...",
    updated: "Dependências de {{directory}} atualizadas",
    failed: "A atualização das dependências de {{directory}} falhou: {{error}}",
    skipped: "Pulando a atualização das dependências de {{directory}}",
    dedupeFailed:
      "Não foi possível remover dependências duplicadas de {{directory}}: {{error}}",
  },
  security: {
    auditFailed: "A auditoria de segurança de {{directory}} falhou: {{error}}",
  },
  hooks: {
    running: "Executando o hook {{hook}} de {{package}}...",
    completed: "Hook {{hook}} concluído em {{package}}",
    failed: "Comando do hook '{{command}}' falhou: {{error}}",
    skipped: "Pulando o hook {{hook}} (continueOnError)",
  },
  npm: {
    publishing: "Publicando {{package}} no npm...",
    published: "{{package}}@{{version}} publicado no npm",
    publishFailed: "Não foi possível publicar {{package}} no npm: {{error}}",
    registry: "Usando o registro npm: {{registry}}",
    dryRun: "[DRY RUN] Publicaria {{package}}@{{version}} no npm",
  },
  changelog: {
    generating: "Gerando changelog de {{package}}...",
    generated: "Changelog gerado para {{package}}",
    failed: "Não foi possível gerar o changelog de {{directory}}: {{error}}",
    noChanges: "Sem alterações para incluir no changelog de {{package}}",
  },
  branch: {
    checking: "Verificando o status da branch...",
    notAllowed:
      "A branch '{{branch}}' não permite releases (principal: {{main}})",
    isProtected: "A branch '{{branch}}' é protegida",
  },
  gitRelease: {
    creating: "Criando release no GitHub para {{tag}}...",
    created: "Release criado no GitHub: {{url}}",
    failed: "Não foi possível criar o release no GitHub: {{error}}",
    ghNotFound:
      "CLI do GitHub (gh) não encontrada. Criação do release no GitHub ignorada.",
    notGitHub:
      "Só é possível criar releases no GitHub para repositórios hospedados lá",
  },
  validation: {
    branchNotAllowed: "A branch '{{branch}}' não permite releases",
    dirtyWorkingDir: "O diretório de trabalho tem alterações sem commit",
    passed: "Todas as validações passaram",
  },
  summary: {
    header: "Resumo do release",
    successCount: "{{count}} pacotes publicados",
    skipCount: "{{count}} pacotes pulados",
    failCount: "{{count}} pacotes com falha",
  },
  jsr: {
    publishing: "Publicando {{package}} no JSR...",
    published: "{{package}} publicado no JSR",
    failed: "Não foi possível publicar {{package}} no JSR: {{error}}",
  },
  gitlab: {
    creating: "Criando release no GitLab para {{tag}}...",
    created: "Release criado no GitLab: {{url}}",
    failed: "Não foi possível criar o release no GitLab: {{error}}",
    glabNotFound:
      "CLI do GitLab (glab) não encontrada. Criação do release no GitLab ignorada.",
  },
  lockfile: {
    checking: "Verificando a integridade do lockfile...",
    valid: "Lockfile válido",
    invalid: "A verificação de integridade do lockfile falhou: {{error}}",
    missing: "Nenhum lockfile encontrado (esperado: {{expected}})",
  },
  notifications: {
    sending: "Enviando notificação...",
    sent: "Notificação enviada",
    failed: "Não foi possível enviar a notificação: {{error}}",
    disabled: "Notificações desativadas",
  },
  retry: {
    attempt: "Tentativa {{attempt}} de {{maxAttempts}} para {{operation}}",
    failed: "Todas as tentativas de {{operation}} falharam",
    success: "A operação {{operation}} deu certo após nova tentativa",
  },
  rollback: {
    starting: "Iniciando rollback...",
    complete: "Rollback concluído",
    failed: "Rollback falhou: {{error}}",
    git: "Revertendo alterações do Git...",
    version: "Revertendo mudanças de versão...",
  },
  timings: {
    report: "Duração por etapa",
    validation: "Validação",
    install: "Instalação",
    clean: "Limpeza",
    lint: "Lint",
    typecheck: "Checagem de tipos",
    build: "Build",
    test: "Testes",
    publish: "Publicação",
    changelog: "Changelog",
    gitOperations: "Operações do Git",
  },
  widget: {
    runRelease: "Executar release",
    runAgain: "Executar de novo",
    complete: "Release concluído",
    failed: "Falha no release",
    published: "Publicado",
    errors: "Erros",
    bullet: "•",
    warning: "⚠",
  },
};
