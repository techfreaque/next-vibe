import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  post: {
    title: "Executar Python",
    titleShort: "Python",
    description:
      "Transforme seus dados em planilhas, documentos, PDFs ou gráficos, e organize ou limpe tudo com Python.",
    aiDescription:
      'Executa Python 3 num sandbox sobre os arquivos do Cortex do usuário. Use para criar ou converter arquivos (Excel .xlsx, Word .docx, PDF, CSV, JSON, gráficos em PNG) e para limpar, filtrar, juntar, ordenar ou resumir dados. Prontos para importar: pandas, numpy, scipy, openpyxl, xlsxwriter, python-docx (import docx), pypdf, matplotlib, lxml, pillow, cryptography, pycryptodome (import Crypto), reportlab (PDF). Sem shell, subprocessos ou threads. Sem ffmpeg: áudio e vídeo não são processados aqui. Não há fontes do sistema: no Pillow, use ImageFont.load_default(size=24) e, no reportlab, registre matplotlib.get_data_path()/fonts/ttf/DejaVuSans.ttf para letras polonesas, eslovacas, gregas ou cirílicas. Sem rede e sem pip: baixe os dados antes com fetch-url (saveTo) e depois leia aqui. Arquivos: o Cortex aparece nos caminhos de sempre. Todo arquivo de texto em /documents e /memories está lá. Arquivos armazenados (xlsx, pdf...) e caminhos /uploads/... e /gens/... são carregados quando o código os cita como literal de string ou quando você os lista em files (uma pasta traz os arquivos dela). Salve os resultados em /documents/ (ex.: /documents/exports/report.xlsx): arquivos novos ou alterados ali são salvos no Cortex e voltam com um link de download. Tudo o que for gravado em outro lugar (diretório de trabalho /work, /tmp) é descartado. Crie primeiro uma pasta nova: os.makedirs("/documents/exports", exist_ok=True). Em chats públicos e anônimos, e com a memória desligada, o Cortex fica desligado: passe as URLs dos seus arquivos em files (elas aparecem em /inputs/) e grave os resultados em /outputs/. Cada chamada usa um interpretador novo (nenhum estado entre chamadas). As chamadas rodam uma após a outra, mesmo quando enviadas juntas: reúna em um só script as etapas que não dependem de ver um resultado anterior. Limites por execução: 120 segundos de CPU, 1,5 GB de memória, 5 minutos, 50 arquivos de saída de até 50 MB cada. Esperas e sleep contam para os 5 minutos. Uma execução interrompida não salva arquivos e devolve só o final do que imprimiu: divida trabalhos que possam passar de um limite em várias chamadas que salvem cada uma um resultado intermediário em /documents/. stdout e stderr são devolvidos (saída longa é cortada no meio; para ler o texto de um arquivo, use cortex-read, que o devolve em páginas), um erro de Python volta como error com o traceback. Links de download: mostre sempre cada um como link markdown [nome do arquivo](url), nunca entre crases nem em bloco de código. O link funciona no navegador com a sessão do usuário (cookie), ao clicar ou numa nova aba; não serve para ferramentas fetch nem outras sessões.',
    dynamicTitle: "Python: {{path}}",
    status: {
      loading: "Executando...",
      done: "Pronto",
    },
    tags: {
      code: "Código",
      files: "Arquivos",
    },
    fields: {
      code: {
        label: "Código Python",
        description:
          "Código-fonte Python 3. Leia e grave arquivos do Cortex nos seus caminhos e salve os resultados em /documents/. Se uma ferramenta retornar um ID de tarefa, aguarde o resultado com await-task. Evite sleep e laços de consulta no código Python.",
        placeholder:
          'import pandas as pd\ndf = pd.read_csv("/documents/data.csv")\ndf.to_excel("/documents/data.xlsx", index=False)',
      },
      files: {
        label: "Arquivos extras",
        description:
          "Caminhos do Cortex (arquivos ou pastas) ou URLs dos seus arquivos para carregar. Caminhos citados no código carregam sem isso.",
        placeholder: "/uploads/documents/.../sales-xlsx.md",
      },
    },
    submitButton: {
      label: "Executar",
      loadingText: "Executando...",
    },
    response: {
      ok: { text: "Concluído sem erros" },
      stdout: { content: "Saída" },
      stderr: { content: "Erros e avisos" },
      error: { content: "Erro de Python" },
      outputFiles: {
        path: { content: "Arquivo" },
        size: { text: "Tamanho" },
        mimeType: { content: "Tipo" },
        created: { text: "Novo" },
        downloadUrl: { content: "Baixar" },
      },
      notes: { content: "Observações" },
      cpuSeconds: { text: "Segundos de CPU" },
      wallMs: { text: "Duração (ms)" },
      queuePosition: { text: "Posição na fila" },
    },
    notes: {
      loaded: "{{path}} carregado",
      loadedAs: "{{source}} carregado como {{path}}",
      inputNotFound:
        "{{source}} não existe ou não é seu. Confira o caminho com cortex-list.",
      existsNotLoaded:
        "{{path}} existe, mas não foi carregado. Informe-o em files e rode o código de novo.",
      moreFilesNotLoaded:
        "Outros {{count}} arquivos que seu código pode usar não foram carregados: o máximo por execução é {{limit}}. Informe em files os que você precisa.",
      inputNotAllowed: "{{source}} não pode ser aberto no Python.",
      inputTooLarge:
        "{{source}} não foi carregado: cada execução aceita no máximo {{limit}} MB de arquivos de entrada. Os arquivos listados em files são carregados primeiro, então execute de novo só com o necessário e divida em várias execuções se ainda for demais.",
      inputWithoutCortex:
        "{{source}} não foi carregado: este chat não tem Cortex. Passe a URL do seu arquivo.",
      saveFailed: "{{path}} não foi salvo: {{reason}}",
      outputSkipped: "{{path}} não foi salvo (limite: {{limit}}).",
      discarded:
        "Não salvo (gravado fora de /documents e /memories): {{paths}}. Grave em /documents/ os arquivos que quer manter.",
      discardedWithoutCortex:
        "Não salvo (gravado fora de /outputs): {{paths}}. Grave em /outputs/ os arquivos que quer manter.",
      gap: {
        process:
          "O sandbox não consegue iniciar outros programas, e repetir não muda isso. Faça esta etapa em Python.",
        mediaProcess:
          "O sandbox não tem ffmpeg nem consegue iniciar outros programas, e repetir não muda isso. Para áudio ou vídeo, use as ferramentas de mídia: {{tools}}.",
        thread:
          "O sandbox não consegue iniciar threads, e repetir não muda isso. Execute o trabalho uma etapa por vez.",
        font: "O sandbox não tem fontes do sistema. No Pillow, use ImageFont.load_default(size=24).",
        module:
          "Este módulo não está no sandbox e o pip não funciona aqui. Use um pacote citado na descrição da ferramenta ou coloque seu próprio código no script.",
        pdfModule:
          "Para PDFs, o sandbox só tem pypdf e reportlab, e o pip não funciona aqui. Leia, divida ou junte PDFs com pypdf e crie novos com reportlab. O sandbox não consegue transformar páginas de PDF em imagens.",
        network:
          "O sandbox não tem rede, e repetir não muda isso. Baixe antes os dados com fetch-url e saveTo e leia aqui o arquivo salvo.",
        networkWithoutCortex:
          "O sandbox não tem rede, e repetir não muda isso. Baixe antes os dados com fetch-url e saveTo, passe em files o link recebido e leia o arquivo em /inputs/.",
        networkAddress: "Use fetch-url para este endereço: {{address}}",
      },
    },
    widget: {
      code: "Código",
      output: "Saída",
      noOutput: "Sem saída",
      files: "Arquivos",
      download: "Baixar",
      failed: "Erro de Python",
      stats: "{{cpu}} s de CPU, {{ms}} ms",
      queued:
        "Na fila: posição {{position}}. Começa assim que o sandbox ficar livre.",
    },
    errors: {
      validation: {
        title: "Confira os dados",
        description: "Informe código Python (até 100.000 caracteres)",
      },
      network: {
        title: "Offline",
        description: "Não foi possível acessar o servidor",
      },
      unauthorized: {
        title: "Você não entrou",
        description:
          "Crie uma conta gratuita para executar código nos seus arquivos",
      },
      forbidden: {
        title: "Não permitido",
        description: "Você não pode executar código aqui",
      },
      notFound: {
        title: "Não encontrado",
        description: "Um arquivo indicado não existe",
      },
      server: {
        title: "Erro no servidor",
        description: "O sandbox falhou. Tente de novo.",
      },
      unknown: { title: "Erro", description: "Algo deu errado" },
      unsavedChanges: {
        title: "Alterações não salvas",
        description: "Salve ou descarte antes",
      },
      conflict: {
        title: "Conflito",
        description: "Um arquivo mudou enquanto o código rodava",
      },
      inputsFailed: "Não foi possível carregar seus arquivos. Tente de novo.",
      printedBeforeStop:
        "O final do que o script imprimiu antes da parada:\n{{output}}",
      nothingPrinted:
        "O script não tinha imprimido nada antes da parada. Mostre o progresso com print em loops longos: na próxima parada, você verá até onde ele chegou.",
      limitsLine:
        "Limites por execução: {{cpuSeconds}} segundos de CPU, {{memoryMb}} MB de memória, {{wallSeconds}} segundos no total (esperas e sleep contam), sem rede. Cada chamada inicia um interpretador novo: divida trabalhos longos em várias chamadas que salvem o resultado intermediário em /documents/ e leiam o anterior.",
      cpuLimit:
        "Interrompido: esta execução usou {{used}} segundos de CPU, e cada execução pode usar {{seconds}}. Aqui o Python roda em WebAssembly, com cerca de metade da velocidade de um computador comum. Troque loops em Python sobre bytes ou linhas por operações de array com numpy ou pandas, ou processe menos dados por execução. {{limits}}",
      memoryLimit:
        "Interrompido: esta execução usou {{used}} MB de memória, e cada execução pode usar {{megabytes}} MB. Leia só as colunas necessárias ou divida os dados em partes. {{limits}}",
      wallLimit:
        "Interrompido após {{seconds}} segundos. O código ficou esperando ou demorou demais. {{limits}}",
      outputLimit:
        "A execução gerou mais saída do que o sandbox consegue devolver. Grave menos arquivos ou arquivos menores.",
      crashed:
        "O sandbox de Python parou de repente. Execute de novo; se repetir, simplifique o código.",
      cancelled: "Interrompido: quem chamou cancelou a execução.",
      unavailable:
        "O sandbox de Python não está disponível neste servidor agora. Tente de novo em um minuto.",
    },
    success: {
      title: "Código executado",
      description: "A saída e os arquivos estão abaixo",
    },
  },
};
