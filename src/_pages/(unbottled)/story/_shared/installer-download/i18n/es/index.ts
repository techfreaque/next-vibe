import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  eyebrow: "Descarga",
  title: "Se instala como cualquier otra app.",
  intro:
    "Una descarga. Una ventana te guía en el resto. Sin Docker, sin archivos de configuración, sin contraseña del sistema.",
  detected: "Tu sistema",
  os: {
    windows: { name: "Windows", meta: "Windows 10 y 11, 64 bits" },
    macos: { name: "macOS", meta: "Apple silicon" },
    linux: { name: "Linux", meta: "AppImage, x86-64" },
  },
  download: "Descargar para {{os}}",
  downloadButton: "Descargar",
  altBuild: "Versión {{arch}}",
  arch: { x64: "Intel", arm64: "ARM" },
  size: "{{size}} MB",
  comingSoon: "Muy pronto",
  linuxHint: "Linux: permite que se ejecute como programa y haz doble clic.",
  steps: {
    open: {
      title: "Abre el instalador",
      body: "Elige la carpeta donde quieres instalar {{appName}}.",
    },
    install: {
      title: "Lo descarga todo",
      body: "git, Bun y {{appName}}. En tu carpeta de usuario, con el progreso en directo en pantalla.",
    },
    start: {
      title: "Entra y a trabajar",
      body: "Se abre en tu navegador. Crea tu acceso de administrador, conecta tu IA y listo.",
    },
  },
  footnote: "Unos 5 GB de disco, de 5 a 15 minutos.",
  pending:
    "Los primeros builds del instalador están en camino. Mientras tanto, la configuración para desarrolladores de abajo lo pone en marcha con tres comandos.",
  version: "Versión {{version}}",
  allReleases: "Todas las versiones",
  developers: "Configuración para desarrolladores",
};
