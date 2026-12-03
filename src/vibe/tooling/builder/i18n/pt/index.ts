import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  category: "Ferramenta de build",
  description: "Ferramenta para gerar builds e empacotar o projeto",
  cli: {
    build: {
      description: "Tipo de build: build",
      configOption: "Informe o caminho do arquivo de configuração",
      defaultConfig: "build.config.ts",
    },
  },
  enums: {
    profile: {
      development: "Desenvolvimento",
      production: "Produção",
    },
    buildType: {
      reactTailwind: "React + Tailwind",
      react: "React",
      vanilla: "JavaScript puro",
      executable: "Executável (Bun)",
      spa: "SPA (build de aplicativo com Vite)",
    },
    bunTarget: {
      bun: "Ambiente de execução Bun",
      node: "Node.js",
      browser: "Navegador",
    },
    sourcemap: {
      external: "Externo (arquivo .map)",
      inline: "Embutido",
      none: "Nenhum (desativado)",
    },
    format: {
      esm: "Módulo ES",
      cjs: "CommonJS",
      iife: "IIFE (navegador)",
    },
    viteMinify: {
      esbuild: "esbuild (rápido)",
      terser: "Terser (saída menor)",
      false: "Desativado",
    },
    viteLibFormat: {
      es: "Módulo ES",
      cjs: "CommonJS",
      umd: "UMD",
      iife: "IIFE",
    },
    viteSourcemap: {
      true: "Ativado",
      false: "Desativado",
      inline: "Embutido",
      hidden: "Oculto",
    },
  },
  errors: {
    inputFileNotFound: "O arquivo de entrada {{filePath}} não existe",
    invalidOutputFileName: "O nome do arquivo de saída é inválido",
    invalidBuildConfig:
      "Formato de configuração inválido. Confira se a configuração exporta um objeto BuildConfig como exportação padrão.",
    configNotFound: "Arquivo de configuração não encontrado: {{path}}",
    inputRequired: "Este destino de build exige um arquivo de entrada",
    emptyConfig:
      "A configuração está vazia. Defina pelo menos uma etapa do build.",
  },
  warnings: {
    outputIsDirectory:
      "O caminho de saída deve apontar para um arquivo. O caminho informado é de um diretório: {{path}}",
    sourceNotFound: "Arquivo de origem não encontrado: {{path}}",
  },
  suggestions: {
    checkFilePaths:
      "Confira se os caminhos estão corretos e se os arquivos existem",
    runFromProjectRoot:
      "Confirme que você está executando o comando na raiz do projeto",
    checkPermissions: "Confira as permissões dos diretórios de entrada e saída",
    checkDependencies:
      "Pode haver dependências faltando. Confira as importações.",
    runInstall:
      "Tente executar 'bun install' para garantir que todas as dependências estejam disponíveis",
    increaseMemory:
      "Para builds grandes, tente aumentar a memória com NODE_OPTIONS=--max-old-space-size=4096",
    useExternals: "Considere marcar as dependências grandes como externas",
    checkSyntax: "Verifique se há erros de sintaxe nos arquivos de origem",
    runTypecheck: "Execute 'bun typecheck' para verificar se há erros de tipo",
    increaseTimeout: "Aumente o tempo limite do build",
    checkNetworkConnection: "Verifique sua conexão de rede",
    checkDiskSpace: "Confira o espaço disponível em disco",
    cleanBuildCache: "Tente limpar o cache do build e os arquivos temporários",
  },
  messages: {
    buildStart: "Iniciando o build...",
    cleaningDist: "Limpando o diretório de saída...",
    cleaningFolders: "Limpando as pastas...",
    buildingVersion: "Gerando o build da versão {{version}}...",
    bundlingCli: "Empacotando a CLI com Bun...",
    bundleFailed: "Falha no empacotamento: {{error}}",
    bundleFailedUnknown: "O empacotamento falhou sem informar o erro",
    outputMissing:
      "O empacotamento não gerou saída. {{output}} está vazio ou não existe.",
    bundleSuccess: "CLI empacotada",
    creatingPackageJson: "Criando package.json...",
    copyingFiles: "Copiando README e LICENSE...",
    copyingAdditionalFiles: "Copiando arquivos adicionais...",
    publishInstructions: "Para publicar:",
    buildComplete: "Build concluído!",
    buildFailed: "Falha no build",
    loadingConfig: "Carregando a configuração de {{path}}...",
    cleaningFolder: "Limpando a pasta {{folder}}",
    compilingFiles: "Compilando arquivos com Vite...",
    compilingFile: "Compilando {{file}}",
    fileCompiled: "Arquivo compilado: {{file}}",
    buildingWithVite: "Gerando o build com Vite ({{type}})...",
    usingInlineConfig: "Usando a configuração embutida...",
    filesCopied: "Arquivos copiados",
    dryRunMode: "[SIMULAÇÃO] Nenhuma alteração será feita",
    buildSummary: "Resumo do build:",
    totalDuration: "Duração total",
    filesBuilt: "Arquivos gerados",
    filesCopiedCount: "Arquivos copiados",
    stepsCompleted: "Etapas concluídas",
    usingProfile: "Perfil em uso: {{profile}}",
    runningPreBuild: "Executando o hook antes do build...",
    runningPostBuild: "Executando o hook depois do build...",
    preBuildComplete: "Hook anterior ao build concluído",
    postBuildComplete: "Hook posterior ao build concluído",
    analyzingBundles: "Analisando o tamanho dos pacotes...",
    bundleAnalysis: "Análise dos pacotes",
    optimizationTips: "Dicas de otimização",
    suggestions: "Sugestões",
    validatingConfig: "Validando a configuração do build...",
    configValid: "Configuração válida",
    configWarnings: "Avisos de configuração",
    tsEntrypointWithNode:
      "O ponto de entrada usa TypeScript e o destino é Node. Considere usar Bun para melhorar a compatibilidade.",
    watchModeStarted:
      "Monitoramento ativo. Aguardando alterações nos arquivos...",
    watchModeRebuild: "{{file}} mudou. Gerando um novo build...",
    watchModeReady: "Build concluído. Aguardando alterações...",
    watchModeError: "Erro no modo de monitoramento: {{error}}",
    watchModeStopped: "Monitoramento encerrado",
    parallelCompiling: "Compilando {{count}} arquivos em paralelo...",
    parallelComplete:
      "Compilação em paralelo concluída. {{count}} arquivos em {{duration}} ms",
    cacheHit: "{{file}} encontrado no cache. Build deste arquivo ignorado.",
    cacheMiss: "{{file}} não está no cache. Gerando um novo build para ele.",
    cacheCleared: "Cache do build limpo",
    cacheStats:
      "Cache: {{hits}} acertos, {{misses}} falhas ({{hitRate}}% de acertos)",
    generatingReport: "Gerando relatório do build...",
    reportGenerated: "Relatório do build gerado em {{path}}",
    progress: "[{{current}}/{{total}}] {{step}}",
    spinnerBuilding: "Gerando o build...",
    spinnerCompiling: "Compilando...",
    spinnerBundling: "Empacotando...",
  },
  post: {
    title: "Gerar build do pacote",
    titleShort: "Gerar build do pacote",
    description:
      "Gere builds com Vite, empacote CLIs e projetos React com Tailwind e prepare pacotes para distribuir pelo npm",
    form: {
      title: "Configuração do build",
      description:
        "Defina as opções do build ou use um arquivo build.config.ts",
    },
    fields: {
      // Config file path
      configPath: {
        title: "Caminho do arquivo de configuração",
        description:
          "Caminho do arquivo de configuração do build (build.config.ts)",
        placeholder: "build.config.ts",
      },
      // Config object
      configObject: {
        title: "Opções do build",
        description:
          "Configuração embutida do build, com prioridade sobre o arquivo de configuração",
      },
      // Runtime options
      profile: {
        title: "Perfil do build",
        description:
          "Desenvolvimento (rápido, com depuração) ou Produção (otimizado e minificado)",
      },
      dryRun: {
        title: "Simulação",
        description: "Veja uma prévia do que o build geraria sem executá-lo",
      },
      verbose: {
        title: "Saída detalhada",
        description: "Exiba detalhes e o progresso do build",
      },
      analyze: {
        title: "Análise dos pacotes",
        description: "Analise o tamanho dos pacotes e veja onde reduzi-lo",
      },
      watch: {
        title: "Modo de monitoramento",
        description:
          "Monitore alterações nos arquivos e gere novos builds automaticamente",
      },
      parallel: {
        title: "Build em paralelo",
        description:
          "Compile vários arquivos ao mesmo tempo para acelerar o build",
      },
      cache: {
        title: "Cache do build",
        description:
          "Guarde os arquivos gerados em cache para pular os que não mudaram",
      },
      report: {
        title: "Gerar relatório",
        description: "Gere um relatório JSON do build com métricas detalhadas",
      },
      minify: {
        title: "Minificar",
        description:
          "Minifique o pacote de saída. Esta opção tem prioridade sobre o perfil.",
      },
      // Folders to clean
      foldersToClean: {
        title: "Pastas a limpar",
        description: "Pastas a excluir antes do build, como dist e build",
        placeholder: "dist, build, .cache",
      },
      // Files to compile
      filesToCompile: {
        title: "Arquivos a compilar",
        description: "Lista de arquivos a compilar com Vite ou Bun",
      },
      fileToCompile: {
        title: "Configuração do arquivo",
      },
      disabled: {
        title: "Desativado",
        description: "Pule este item durante o build",
      },
      input: {
        title: "Arquivo de entrada",
        description: "Caminho do arquivo de entrada, como src/index.ts",
        placeholder: "src/index.ts",
      },
      output: {
        title: "Arquivo de saída",
        description: "Caminho do arquivo de saída, como dist/index.js",
        placeholder: "dist/index.js",
      },
      type: {
        title: "Tipo de build",
        description:
          "Tipo de build disponível: React, JavaScript puro ou executável",
      },
      modulesToExternalize: {
        title: "Módulos externos",
        description: "Módulos que ficam fora do pacote, como react e lodash",
        placeholder: "react, react-dom, lodash",
      },
      inlineCss: {
        title: "CSS embutido",
        description: "Injete o CSS direto no pacote JavaScript",
      },
      bundleReact: {
        title: "Incluir React no pacote",
        description:
          "Empacote o React junto com o código e dispense a dependência externa",
      },
      // Package config
      packageConfig: {
        title: "Configuração do pacote",
        description:
          "Opções para gerar builds de bibliotecas com declarações TypeScript",
      },
      isPackage: {
        title: "É um pacote",
        description: "Ative o modo biblioteca com exportações do pacote",
      },
      dtsInclude: {
        title: "Arquivos para declarações DTS",
        description:
          "Padrões glob dos arquivos TypeScript a incluir nas declarações",
        placeholder: "src/**/*.ts",
      },
      dtsEntryRoot: {
        title: "Raiz das declarações DTS",
        description: "Diretório raiz para gerar arquivos de declaração",
        placeholder: "src",
      },
      // Bun options
      bunOptions: {
        title: "Opções do Bun",
        description: "Opções do Bun para builds executáveis",
      },
      bunTarget: {
        title: "Ambiente de execução de destino",
        description:
          "Ambientes de destino disponíveis: Bun, Node.js ou navegador",
      },
      bunMinify: {
        title: "Minificar",
        description: "Ative a minificação para reduzir o tamanho da saída",
      },
      sourcemap: {
        title: "Mapas de código-fonte",
        description: "Gere mapas de código-fonte para depuração",
      },
      external: {
        title: "Módulos externos",
        description: "Módulos a excluir do pacote",
        placeholder: "react, react-dom",
      },
      define: {
        title: "Definir constantes",
        description:
          "Constantes de compilação em JSON, como process.env.NODE_ENV",
        placeholder: '{"process.env.NODE_ENV": "\\"production\\""}',
      },
      splitting: {
        title: "Divisão de código",
        description: "Separe o código compartilhado em blocos",
      },
      format: {
        title: "Formato de saída",
        description: "Formatos de módulo disponíveis: ESM, CommonJS ou IIFE",
      },
      bytecode: {
        title: "Bytecode",
        description:
          "Compile para bytecode do Bun para acelerar a inicialização",
      },
      banner: {
        title: "Cabeçalho",
        description: "Texto a inserir no início da saída, como a linha shebang",
        placeholder: "#!/usr/bin/env node",
      },
      footer: {
        title: "Rodapé",
        description: "Texto a acrescentar ao final da saída",
        placeholder: "// End of file",
      },
      publicPath: {
        title: "Caminho público",
        label: "Caminho público",
        description: "Prefixo do caminho público dos arquivos estáticos",
      },
      naming: {
        title: "Nomes de saída",
        label: "Nomes de saída",
        description: "Padrão para nomear os arquivos de saída",
      },
      root: {
        title: "Raiz",
        label: "Raiz",
        description: "Diretório raiz",
      },
      conditions: {
        title: "Condições",
        label: "Condições",
        description: "Condições de exportação",
      },
      loader: {
        title: "Carregador",
        label: "Carregador",
        description: "Mapeamento de carregadores por tipo de arquivo",
      },
      drop: {
        title: "Remover",
        label: "Remover",
        description: "Identificadores a remover",
      },
      // Vite options
      viteOptions: {
        title: "Opções do Vite",
        description: "Configuração avançada de build do Vite",
      },
      viteTarget: {
        title: "Destino do build",
        description:
          "Navegadores e ambientes de destino, como es2020 e chrome80",
        placeholder: "es2020, chrome80, node18",
      },
      viteOutDir: {
        title: "Diretório de saída",
        description: "Diretório para os arquivos gerados pelo build",
        placeholder: "dist",
      },
      viteAssetsDir: {
        title: "Diretório de arquivos estáticos",
        description: "Subdiretório para arquivos estáticos",
        placeholder: "assets",
      },
      viteAssetsInlineLimit: {
        title: "Limite para incorporar arquivos",
        description:
          "Tamanho máximo em bytes para incorporar arquivos como base64",
        placeholder: "4096",
      },
      viteChunkSizeWarningLimit: {
        title: "Aviso de tamanho do bloco",
        description: "Tamanho do bloco em KB a partir do qual aparece um aviso",
        placeholder: "500",
      },
      viteCssCodeSplit: {
        title: "Divisão de CSS",
        description: "Separe o CSS em um arquivo por bloco",
      },
      viteSourcemap: {
        title: "Mapas de código-fonte",
        description: "Modo de geração de mapas de código-fonte",
      },
      viteMinify: {
        title: "Minificador",
        description: "Ferramenta de minificação: esbuild ou terser",
      },
      viteEmptyOutDir: {
        title: "Esvaziar diretório de saída",
        description: "Limpe o diretório de saída antes do build",
      },
      viteReportCompressedSize: {
        title: "Exibir tamanhos compactados",
        description: "Mostre o tamanho dos pacotes compactados com gzip",
      },
      viteManifest: {
        title: "Manifesto do build",
        description:
          "Gere um manifest.json para identificar os arquivos pelo conteúdo",
      },
      // Vite lib options
      viteLib: {
        title: "Modo biblioteca",
        description: "Configure o modo de build de bibliotecas do Vite",
      },
      viteLibEntry: {
        title: "Ponto de entrada",
        description: "Arquivo ou arquivos de entrada da biblioteca",
        placeholder: "src/index.ts",
      },
      viteLibName: {
        title: "Nome da biblioteca",
        description: "Nome da variável global em builds UMD e IIFE",
        placeholder: "MyLibrary",
      },
      viteLibFormats: {
        title: "Formatos de saída",
        description: "Formatos de saída da biblioteca (ES, CJS, UMD, IIFE)",
      },
      viteLibFileName: {
        title: "Nome do arquivo",
        description: "Nome do arquivo de saída sem extensão",
        placeholder: "my-library",
      },
      // Rollup options
      viteRollupOptions: {
        title: "Opções do Rollup",
        description: "Configuração avançada do empacotador Rollup",
      },
      rollupExternal: {
        title: "Módulos externos",
        description: "Módulos a excluir do pacote",
        placeholder: "react, react-dom",
      },
      rollupTreeshake: {
        title: "Tree shaking",
        description: "Remova do pacote o código que não é usado",
      },
      rollupOutput: {
        title: "Opções de saída do Rollup",
        label: "Opções de saída do Rollup",
        description: "Opções de saída repassadas ao Rollup",
      },
      viteTsconfigPath: {
        title: "Caminho do tsconfig",
        description: "Caminho do tsconfig para vite-tsconfig-paths no modo SPA",
        placeholder: "tsconfig.tanstack.json",
      },
      viteModuleAliases: {
        label: "Aliases de módulos",
        description:
          "Associe os identificadores de importação a caminhos de arquivos no cliente e no SSR",
      },
      vitePlugins: {
        title: "Plugins do Vite",
        label: "Plugins do Vite",
        description: "Array de plugins do Vite para uso programático",
      },
      viteBuild: {
        title: "Opções de build diretas",
        label: "Opções de build diretas",
        description: "Opções de build repassadas ao Vite",
      },
      // Files to copy
      filesOrFoldersToCopy: {
        title: "Arquivos a copiar",
        description: "Arquivos ou pastas a copiar após a compilação",
      },
      copyConfig: {
        title: "Configuração de cópia",
      },
      copyInput: {
        title: "Origem",
        description: "Caminho do arquivo ou da pasta de origem",
        placeholder: "README.md",
      },
      copyOutput: {
        title: "Destino",
        description: "Caminho do arquivo ou da pasta de destino",
        placeholder: "dist/README.md",
      },
      copyPattern: {
        title: "Padrão",
        description: "Padrão glob para filtrar arquivos",
        placeholder: "**/*.json",
      },
      // NPM package
      npmPackage: {
        title: "Pacote npm",
        description: "Gere o package.json para distribuir o pacote pelo npm",
      },
      packageName: {
        title: "Nome do pacote",
        description: "Nome do pacote no npm, como @scope/package",
        placeholder: "@myorg/package-name",
      },
      packageVersion: {
        title: "Versão",
        description:
          "Versão do pacote. Por padrão, usa a do package.json da raiz.",
        placeholder: "1.0.0",
      },
      packageDescription: {
        title: "Descrição",
        description: "Descrição curta do pacote para o npm",
        placeholder: "Uma breve descrição do seu pacote",
      },
      packageMain: {
        title: "Entrada principal",
        description: "Ponto de entrada CommonJS (campo main)",
        placeholder: "./dist/index.cjs",
      },
      packageModule: {
        title: "Entrada do módulo",
        description: "Ponto de entrada do módulo ES (campo module)",
        placeholder: "./dist/index.mjs",
      },
      packageTypes: {
        title: "Entrada de tipos",
        description:
          "Ponto de entrada das declarações TypeScript (campo types)",
        placeholder: "./dist/index.d.ts",
      },
      packageBin: {
        title: "Executáveis",
        description: "Mapeamento dos executáveis da CLI em JSON",
        placeholder: '{"my-cli": "./dist/bin/cli.js"}',
      },
      packageExports: {
        title: "Mapa de exportações",
        description: "Campo exports do pacote em JSON",
        placeholder:
          '{".": {"import": "./dist/index.mjs", "require": "./dist/index.cjs"}}',
      },
      packageDependencies: {
        title: "Dependências",
        description: "Dependências de execução em JSON",
        placeholder: '{"lodash": "^4.17.21"}',
      },
      packagePeerDependencies: {
        title: "Dependências de pares",
        description: "Dependências de pares em JSON",
        placeholder: '{"react": ">=18.0.0"}',
      },
      packagePeerDependenciesMeta: {
        title: "Metadados das dependências de pares",
        description: "Marque as dependências de pares como opcionais",
        placeholder: '{"react": {"optional": true}}',
      },
      packageFiles: {
        title: "Arquivos incluídos",
        description: "Arquivos a incluir no pacote publicado",
        placeholder: "dist, README.md, LICENSE",
      },
      packageKeywords: {
        title: "Palavras-chave",
        description: "Palavras-chave para a busca do npm",
        placeholder: "typescript, build, vite",
      },
      packageLicense: {
        title: "Licença",
        description: "Licença do pacote, como MIT ou Apache-2.0",
        placeholder: "MIT",
      },
      packageRepository: {
        title: "Repositório",
        description: "URL do repositório Git",
        placeholder: "https://github.com/user/repo",
      },
      packageOutputDir: {
        title: "Diretório de saída",
        description:
          "Diretório onde o package.json será gravado. O padrão é dist/.",
        placeholder: ".dist/checker",
      },
      // Response fields
      success: {
        title: "Sucesso",
      },
      buildOutput: {
        title: "Saída do build",
      },
      duration: {
        title: "Duração (ms)",
      },
      outputPath: {
        title: "Caminho de saída",
      },
      filesBuilt: {
        title: "Arquivos gerados",
        item: "Arquivo gerado",
      },
      filesCopied: {
        title: "Arquivos copiados",
        item: "Arquivo copiado",
      },
      packageJson: {
        title: "package.json gerado",
      },
      profileUsed: {
        title: "Perfil usado",
      },
      cacheStats: {
        title: "Estatísticas de cache",
        description: "Indicadores de desempenho do cache do build",
      },
      reportPath: {
        title: "Caminho do relatório",
        description: "Caminho do relatório de build gerado",
      },
      stepTimings: {
        title: "Duração das etapas",
        description: "Tempo gasto em cada etapa do build",
        step: "Etapa",
        duration: "Duração (ms)",
        status: "Status",
        filesAffected: "Arquivos",
      },
    },
    errors: {
      buildFailed: {
        title: "Falha no build: {{error}}",
        description: "Ocorreu um erro durante o build",
      },
      validation: {
        title: "Erro de validação",
        description: "A configuração de build informada é inválida",
      },
      network: {
        title: "Erro de rede",
        description: "Ocorreu um erro de rede durante o build",
      },
      unauthorized: {
        title: "Não autorizado",
        description: "Você não tem autorização para executar builds",
      },
      forbidden: {
        title: "Acesso negado",
        description: "Você não tem permissão para acessar o sistema de build",
      },
      server: {
        title: "Erro no servidor",
        description: "Ocorreu um erro durante o build",
      },
      notFound: {
        title: "Não encontrado",
        description: "O arquivo ou a configuração informada não foi encontrada",
      },
      unknown: {
        title: "Erro desconhecido",
        description: "Ocorreu um erro inesperado",
      },
      unsavedChanges: {
        title: "Alterações não salvas",
        description: "Há alterações não salvas que podem afetar o build",
      },
      conflict: {
        title: "Conflito no build",
        description:
          "Já existe uma operação de build em andamento que entra em conflito com esta",
      },
    },
    success: {
      title: "Build bem-sucedido",
      description: "Build do pacote concluído",
    },
  },
  tags: {
    build: "build",
    npm: "npm",
    vite: "vite",
  },
  profiles: {
    development: "Desenvolvimento",
    production: "Produção",
  },
  analysis: {
    criticalSize: "CRÍTICO: o tamanho do pacote ({{size}}) ultrapassa o limite",
    largeBundle: "AVISO: pacote grande detectado ({{size}})",
    considerTreeShaking:
      "Considere ativar o tree shaking para reduzir o tamanho do pacote",
    checkLargeDeps: "Confira se alguma dependência grande pode ser substituída",
    largeSourcemaps:
      "Os mapas de código-fonte são grandes. Considere desativá-los em produção.",
    possibleDuplicates:
      "Pode haver dependências duplicadas. Considere remover as duplicatas.",
    totalSize: "Tamanho total",
    largestFiles: "Maiores arquivos",
  },
};
