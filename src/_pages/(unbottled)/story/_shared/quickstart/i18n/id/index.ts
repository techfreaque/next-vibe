import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  requirements: {
    label: "Yang Anda perlukan",
    os: "macOS, Linux, atau Windows",
    git: "git",
    bun: "Bun 1.4",
  },
  prereqs: {
    step: "Sekali per mesin",
    title: "Instal git dan Bun",
    platformLabel: "Sistem Anda",
    gitXcode: "git (Xcode Command Line Tools)",
    gitBrew: "atau dengan Homebrew",
    gitApt: "git + unzip, Debian / Ubuntu",
    gitDnf: "git + unzip, Fedora",
    gitPacman: "git + unzip, Arch",
    gitWinget: "git",
    bun: "Bun",
    bunWindows: "Bun (PowerShell)",
    check: "Cek: hasilnya 1.4.x",
    newTerminal: "Lalu buka terminal baru agar git dan bun ada di PATH Anda.",
  },
  terminal: {
    step: "Lalu",
    title: "Jalankan",
    copyAll: "Salin semua",
    copy: "Salin",
    copied: "Tersalin",
    clone: "Ambil kodenya",
    install: "Buka folder next-vibe di terminal, lalu instal",
    dev: "Mulai. Database, migrasi, dan data seed berjalan sendiri.",
    fallback:
      "Shell bilang vibe: command not found? Buka terminal baru, atau jalankan bun run dev.",
    port: "Port 3000 sudah dipakai? Jalankan di port lain: vibe dev --port=4000, lalu buka localhost:4000.",
    postgres:
      "Default: Postgres tertanam (PGlite), tanpa Docker. Mau Postgres penuh? Ubah DATABASE_URL di pengaturan; vibe dev menjalankannya di Docker pada run berikutnya.",
  },
  browser: {
    step: "Terakhir",
    title: "Sisanya di browser",
    open: {
      title: "Buka localhost:3000",
      body: "Klik Masuk di kanan atas.",
    },
    admin: {
      title: "Pilih akun ADMIN",
      body: "Di kotak Dev Quick Login. Wizard setup akan terbuka.",
    },
    account: {
      title: "Atur login admin Anda",
      body: "Email Anda, kata sandi Anda. Kunci keamanan sudah dibuat.",
    },
    provider: {
      title: "Pilih AI Anda",
      body: "Masuk dengan akun unbottled.ai Anda, atau tempel kunci penyedia Anda sendiri. Selesai. Mulai chat.",
    },
  },
};
