import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tags: {
    audio: "Áudio",
    concat: "Juntar",
    ai: "IA",
  },
  post: {
    title: "Juntar clipes de áudio",
    titleShort: "Juntar áudio",
    dynamicTitle: "Juntar {{count}} clipes",
    description:
      "Junte vários clipes MP3 em um só arquivo, para um audiolivro ou uma história longa. Grátis.",
    aiDescription:
      "Junta de 2 a 50 clipes MP3 num único arquivo MP3, na ordem indicada. Serve para transformar várias partes de texto para fala num audiolivro ou numa história. Passe audioUrls: os valores exatos de audioUrl de clipes criados aqui ou enviados por este usuário (ou um link https público; arquivos de outras pessoas são recusados). Todos os clipes precisam ter a mesma taxa de amostragem e o mesmo número de canais, o que sempre acontece com a mesma voz. Grátis. Retorna audioUrl, durationSeconds e clipCount. Copie os caminhos de arquivo caractere por caractere de um imageUrl, videoUrl, audioUrl ou fileUrl que foi mostrado; nunca digite nem reconstrua um ID de arquivo.",
    form: {
      title: "Juntar áudio",
      description: "Cole os links dos clipes na ordem de reprodução",
    },
    audioUrls: {
      label: "Clipes na ordem de reprodução",
      description:
        "Um link MP3 por linha, o primeiro clipe em cima. Só os seus clipes: arquivos criados ou enviados nos seus chats ou no estúdio. Um link https público também serve.",
      placeholder: "/api/en-GLOBAL/vibe/agent/chat/threads/files/...mp3",
    },
    backButton: {
      label: "Voltar",
    },
    submitButton: {
      label: "Juntar clipes",
      loadingText: "Juntando...",
    },
    response: {
      audioUrl: "Arquivo unido",
      durationSeconds: "Duração em segundos",
      clipCount: "Clipes unidos",
    },
    errors: {
      validation_failed: {
        title: "Confira os clipes",
        description: "Informe de 2 a 50 links de clipes.",
      },
      network_error: {
        title: "Erro de rede",
        description: "Não foi possível acessar o servidor.",
      },
      unauthorized: {
        title: "Login necessário",
        description: "Entre para juntar clipes de áudio.",
      },
      forbidden: {
        title: "Não permitido",
        description: "Você não tem permissão para usar esta ferramenta.",
      },
      not_found: {
        title: "Clipe não encontrado",
        description: "Um dos clipes não existe ou não é seu.",
      },
      server_error: {
        title: "Erro no servidor",
        description: "Algo deu errado ao juntar os clipes.",
      },
      unknown_error: {
        title: "Erro desconhecido",
        description: "Não foi possível juntar os clipes.",
      },
      unsaved_changes: {
        title: "Alterações não salvas",
        description: "Salve suas alterações primeiro.",
      },
      conflict: {
        title: "Conflito",
        description: "Outra solicitação alterou isto ao mesmo tempo.",
      },
      clipUnavailable:
        "Não foi possível abrir o clipe {{position}}. Use o audioUrl exato de um clipe criado ou enviado aqui.",
      notMp3:
        "O clipe {{position}} não é um arquivo MP3. Só dá para juntar clipes MP3.",
      formatMismatch:
        "O clipe {{position}} é {{found}} e o clipe 1 é {{expected}}. Junte só clipes no mesmo formato, por exemplo da mesma voz.",
      tooLong:
        "O arquivo unido teria {{minutes}} minutos. O limite é de {{limit}} minutos.",
      tooLarge:
        "Os clipes somam mais de {{limit}} MB. Junte menos clipes de uma vez.",
      storeFailed: "Não foi possível salvar o arquivo unido. Tente de novo.",
    },
    success: {
      title: "Áudio unido",
      description: "Seus clipes agora são um único arquivo.",
    },
  },
  widget: {
    format: "{{rate}} Hz, {{channels}}",
    mono: "mono",
    stereo: "estéreo",
    clips: "{{count}} clipes",
    duration: "{{minutes}}:{{seconds}}",
    free: "Grátis",
    download: "Baixar",
    joining: "Juntando seus clipes...",
  },
};
