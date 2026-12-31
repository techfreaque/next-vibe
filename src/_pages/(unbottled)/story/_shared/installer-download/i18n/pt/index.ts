import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  eyebrow: "Download",
  title: "Instale como qualquer outro app.",
  intro:
    "Um download. Uma janela guia você pelo resto. Sem Docker, sem arquivo de configuração, sem senha do sistema.",
  detected: "Seu sistema",
  os: {
    windows: { name: "Windows", meta: "Windows 10 e 11, 64 bits" },
    macos: { name: "macOS", meta: "Apple silicon" },
    linux: { name: "Linux", meta: "AppImage, x86-64" },
  },
  download: "Baixar para {{os}}",
  downloadButton: "Baixar",
  altBuild: "Versão {{arch}}",
  arch: { x64: "Intel", arm64: "ARM" },
  size: "{{size}} MB",
  comingSoon: "Em breve",
  linuxHint: "Linux: permita a execução como programa e dê dois cliques.",
  steps: {
    open: {
      title: "Abra o instalador",
      body: "Escolha a pasta onde você quer instalar o {{appName}}.",
    },
    install: {
      title: "Ele baixa tudo sozinho",
      body: "git, Bun e {{appName}}. Na sua pasta de usuário, com o progresso ao vivo na tela.",
    },
    start: {
      title: "Entre e comece",
      body: "Abre no seu navegador. Crie seu login de admin, conecte sua IA e pronto.",
    },
  },
  footnote: "Cerca de 5 GB de espaço em disco, de 5 a 15 minutos.",
  pending:
    "Os primeiros instaladores estão a caminho. Até lá, a configuração para desenvolvedores abaixo deixa tudo rodando com três comandos.",
  version: "Versão {{version}}",
  allReleases: "Todas as versões",
  developers: "Configuração para desenvolvedores",
};
