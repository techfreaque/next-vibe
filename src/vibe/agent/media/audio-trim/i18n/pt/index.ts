import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tags: {
    audio: "Áudio",
    trim: "Cortar",
    ai: "IA",
  },
  post: {
    title: "Cortar áudio",
    titleShort: "Cortar áudio",
    dynamicTitle: "Cortar de {{start}} a {{end}}",
    description:
      "Corte uma gravação para ficar só com a parte que precisa ou converta para MP3. Grátis.",
    aiDescription:
      "Corta um arquivo de áudio para um trecho com startMs e endMs (milissegundos desde o início; 90 s = 90000). Arquivos AAC (.m4a) e MP3 são cortados copiando o fluxo, sem perda de qualidade e com precisão de um quadro de áudio (cerca de 25 ms); outros codecs, reencode=true ou uma troca de formato recodificam com precisão de amostra para AAC .m4a ou MP3 a 192 kbps. Defina format como mp3 se o resultado for para o concat_audio (ele junta só MP3). Passe inputAudioUrl: a audioUrl exata de um arquivo criado ou enviado aqui (ou um link https público; arquivos de outras pessoas são recusados). Um vídeo também serve: a trilha de som dele é cortada. Para recortar, informe startMs (0 por padrão), endMs (fim do arquivo por padrão) ou os dois. Para converter toda a faixa, escolha mp3 ou m4a em format e deixe os dois tempos em branco. Máximo de 2 horas. Grátis, sem IA. Retorna audioUrl, durationSeconds, durationMs, trimmedStartMs, trimmedEndMs, codec e reencoded. Copie os caminhos de arquivo caractere por caractere de um imageUrl, videoUrl, audioUrl ou fileUrl que foi mostrado; nunca digite nem reconstrua um ID de arquivo.",
    inputAudioUrl: {
      label: "Áudio",
      description:
        "Link do seu arquivo de áudio: voz, música ou uma trilha de som dos seus chats ou do estúdio.",
      placeholder: "/api/pt-BR/vibe/agent/chat/threads/files/...mp3",
    },
    startMs: {
      label: "Início (ms)",
      description:
        "Início em milissegundos (ex.: 12500 para 12,5 s). Deixe vazio para começar do 0.",
    },
    endMs: {
      label: "Fim (ms)",
      description:
        "Fim em milissegundos (ex.: 95000 para 1:35). Deixe vazio para ir até o fim.",
    },
    format: {
      label: "Formato de áudio",
      description: "Manter o codec original ou sempre gravar MP3 ou M4A (AAC).",
      options: {
        auto: "Manter original (AAC ou MP3)",
        mp3: "MP3",
        m4a: "M4A (AAC)",
      },
    },
    reencode: {
      label: "Corte exato na amostra",
      description:
        "Recodificar para o corte cair no milissegundo exato, e não no quadro de áudio mais próximo.",
    },
    backButton: {
      label: "Voltar",
    },
    submitButton: {
      label: "Cortar áudio",
      loadingText: "Cortando...",
    },
    response: {
      audioUrl: "Áudio cortado",
      durationSeconds: "Duração em segundos",
      durationMs: "Duração em milissegundos",
      trimmedStartMs: "Início (ms)",
      trimmedEndMs: "Fim (ms)",
      codec: "Codec",
      reencoded: "Recodificado",
    },
    errors: {
      validation_failed: {
        title: "Confira o trecho",
        description:
          "Informe um link de áudio e valores válidos de startMs / endMs.",
      },
      network_error: {
        title: "Erro de rede",
        description: "Não foi possível falar com o servidor.",
      },
      unauthorized: {
        title: "Login necessário",
        description: "Entre na sua conta para cortar áudio.",
      },
      forbidden: {
        title: "Não permitido",
        description: "Você não tem permissão para usar esta ferramenta.",
      },
      not_found: {
        title: "Áudio não encontrado",
        description: "O arquivo de áudio não existe ou não é seu.",
      },
      server_error: {
        title: "Erro no servidor",
        description: "Algo deu errado ao cortar o áudio.",
      },
      unknown_error: {
        title: "Erro desconhecido",
        description: "Não foi possível cortar o áudio.",
      },
      unsaved_changes: {
        title: "Alterações não salvas",
        description: "Salve suas alterações primeiro.",
      },
      conflict: {
        title: "Conflito",
        description: "Outra solicitação alterou isso ao mesmo tempo.",
      },
      audioUnavailable:
        "Não foi possível abrir o arquivo de áudio. Use a audioUrl exata de um arquivo que você criou ou enviou aqui.",
      notAudio:
        "Este arquivo não tem som que a ferramenta consiga ler. Use MP3, M4A, WAV ou um vídeo com som.",
      boundsMissing:
        "Informe startMs ou endMs para recortar um trecho. Para converter a faixa inteira, escolha mp3 ou m4a em format.",
      endBeforeStart: "endMs precisa ser maior que startMs.",
      startPastEnd:
        "O início {{start}} está no fim do áudio ou depois ({{duration}}).",
      endPastEnd: "O fim {{end}} passa do fim do áudio ({{duration}}).",
      tooLong:
        "O áudio cortado teria {{minutes}} minutos. O limite é {{limit}} minutos.",
      tooLarge: "O arquivo tem mais de {{limit}} MB.",
      ffmpegMissing:
        "O corte de áudio ainda não está configurado neste servidor (falta o ffmpeg).",
      trimFailed: "Não foi possível cortar o áudio. Tente de novo.",
      storeFailed: "Não foi possível salvar o áudio cortado. Tente de novo.",
    },
    success: {
      title: "Áudio cortado",
      description: "Seu áudio cortado está pronto.",
    },
  },
  widget: {
    duration: "{{minutes}}:{{seconds}}",
    range: "{{start}} - {{end}}",
    free: "Grátis",
    download: "Baixar",
    trimming: "Cortando seu áudio...",
    copied: "Cópia do fluxo, sem perda",
    reencoded: "Recodificado com precisão de amostra",
  },
};
