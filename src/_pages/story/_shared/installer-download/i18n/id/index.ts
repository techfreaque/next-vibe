import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  eyebrow: "Unduh",
  title: "Instal seperti aplikasi biasa.",
  intro:
    "Satu unduhan. Sebuah jendela memandu sisanya. Tanpa Docker, tanpa file konfigurasi, tanpa kata sandi sistem.",
  detected: "Sistem Anda",
  os: {
    windows: { name: "Windows", meta: "Windows 10 dan 11, 64-bit" },
    macos: { name: "macOS", meta: "Apple silicon" },
    linux: { name: "Linux", meta: "AppImage, x86-64" },
  },
  download: "Unduh untuk {{os}}",
  downloadButton: "Unduh",
  altBuild: "Versi {{arch}}",
  arch: { x64: "Intel", arm64: "ARM" },
  size: "{{size}} MB",
  comingSoon: "Segera hadir",
  linuxHint:
    "Linux: izinkan file berjalan sebagai program, lalu klik dua kali.",
  steps: {
    open: {
      title: "Buka installer",
      body: "Pilih folder tempat Anda ingin menginstal {{appName}}.",
    },
    install: {
      title: "Semua diunduh otomatis",
      body: "git, Bun, dan {{appName}}. Masuk ke folder pengguna Anda, progresnya tampil langsung di layar.",
    },
    start: {
      title: "Masuk dan mulai",
      body: "Langsung terbuka di browser. Buat login admin, hubungkan AI Anda, selesai.",
    },
  },
  footnote: "Sekitar 5 GB ruang disk, 5 sampai 15 menit.",
  pending:
    "Build installer pertama sedang disiapkan. Sampai saat itu, penyiapan developer di bawah membuat semuanya jalan dengan tiga perintah.",
  version: "Versi {{version}}",
  allReleases: "Semua rilis",
  developers: "Penyiapan developer",
};
