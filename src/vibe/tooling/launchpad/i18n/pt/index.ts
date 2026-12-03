import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  category: "Executor de lançamentos",

  errors: {
    configNotLoaded:
      "Configuração ainda indisponível. Carregue a configuração para continuar.",
    configFileNotFound: "Arquivo de configuração não encontrado: {{path}}",
    configFileNotFoundInParents:
      "Arquivo de configuração '{{filename}}' não encontrado no diretório atual nem nos diretórios superiores",
    invalidConfigFormat:
      "Formato de configuração inválido. Use uma exportação padrão com um objeto que contenha a propriedade 'packages'.",
    errorLoadingConfig: "Erro ao carregar a configuração:",
  },

  releaseExecutor: {
    processing: "\n🚀 Processando: {{directory}}",
    executing: "Executando: {{command}}",
    completed: "✅ Concluído: {{directory}}",
    failed: "❌ Falha ao processar {{directory}}",
    baseCommand: "bun pub release",
    forceUpdateCommand: "bun pub release --force-update",

    state: {
      continuing: "Retomando do ponto anterior...",
      noState: "Nenhum estado salvo. Começando do zero...",
      allCompleted: "Processamento concluído para todos os alvos!",
    },

    prompts: {
      retryFailed: "Tentar de novo os {{count}} alvos que falharam?",
      targetAction: "O que você quer fazer com {{directory}}?",
      processTarget: "Processar este alvo",
      skipTarget: "Pular este alvo",
      abortOperation: "Cancelar toda a operação",
      continueAfterFailure: "Continuar com os alvos restantes?",
    },

    actions: {
      skipped: "⏭️  Ignorado: {{directory}}",
      aborted: "O usuário cancelou a operação",
      stopped: "Uma falha interrompeu a operação",
      continuing: "Continuando com os alvos restantes...",
    },

    summary: {
      title: "\n📊 Resumo final:",
      allSuccess: "🎉 Processamento concluído para todos os alvos!",
      failedTargets:
        "⚠️  {{count}} alvos falharam. Use --continue para tentar de novo.",
    },

    forceUpdate: {
      starting:
        "🔄 Forçando a atualização das dependências de todos os alvos...",
      updating: "\n📦 Atualizando: {{directory}}",
      updated: "✅ Atualizado: {{directory}}",
      failed: "❌ Falha ao atualizar {{directory}}",
      completed: "🎉 Atualização forçada concluída para todos os alvos!",
    },

    forceRelease: {
      starting:
        "🚀 Forçando o lançamento de todos os alvos com incremento de versão {{versionBump}}...",
    },

    weeklyUpdate: {
      starting: "📅 Iniciando atualização semanal...",
      targetBranch: "Branch de destino: {{branchName}}",
      creatingBranch: "🌿 Criando branch de atualização...",
      gitCheckout:
        "git checkout -b {{branchName}} || git checkout {{branchName}}",
      updatingPackages: "🔄 Atualizando as dependências de todos os pacotes...",
      runningSnyk: "🔍 Executando o monitoramento de segurança com Snyk...",
      noChanges:
        "📝 Nenhuma alteração detectada. Pulando o commit e a criação do PR.",
      committing: "💾 Fazendo commit das alterações...",
      pushing: "📤 Enviando a branch...",
      gitPush: "git push origin {{branchName}}",
      creatingPR: "📝 Criando ou atualizando o pull request...",
      completed: "🎉 Atualização semanal concluída!",
      failed: "❌ Falha na atualização semanal:",
    },

    snyk: {
      noCredentials:
        "⚠️  Credenciais do Snyk ausentes. Pulando o monitoramento de segurança.",
      monitoring: "🔍 Monitorando {{packageName}}...",
      failed:
        "⚠️  O monitoramento do Snyk falhou para {{packageFile}}. Continuando...",
    },

    github: {
      noToken: "⚠️  GITHUB_TOKEN ausente. Pulando a criação do PR.",
      prFailed: "⚠️  Falha ao criar o PR. Continuando...",
      prError: "Erro ao criar o PR:",
      prSuccess: "✅ PR criado ou atualizado",
    },

    git: {
      findCommand:
        'find . -name "package.json" -not -path "*/node_modules/*" -not -path "*/.git/*"',
    },
  },

  cloneMissing: {
    checking: "🔍 Verificando se faltam repositórios...",
    failedToClone: "❌ Falha ao clonar {{repoPath}}",
    noMissing: "✅ Todos os repositórios estão presentes",
    success: "✅ {{count}} repositórios clonados",
    failed: "❌ Falha ao clonar {{count}} repositórios:",
    failedRepo: "  - {{repo}}",
  },

  updateAll: {
    updating: "🔄 Atualizando todos os repositórios...",
    failedClone:
      "⚠️  Falha ao clonar {{repoPath}}. Continuando com os outros repositórios...",
    failedUpdate:
      "⚠️  Falha ao atualizar {{repoPath}}. Continuando com os outros repositórios...",
    clonedSuccess: "✅ {{count}} repositórios ausentes foram clonados.",
    updatedSuccess: "✅ {{count}} repositórios existentes foram atualizados.",
    cloneFailed: "❌ Falha ao clonar {{count}} repositórios:",
    updateFailed: "❌ Falha ao atualizar {{count}} repositórios:",
    failedRepo: "   - {{repo}}",
  },
};
