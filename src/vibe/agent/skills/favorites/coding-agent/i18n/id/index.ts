import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  category: "AI",
  tags: {
    setup: "Penyiapan",
  },
  get: {
    title: "Agen coding kamu",
    description:
      "Siapkan agen coding yang berjalan dengan paket Claude, ChatGPT, atau Gemini milikmu.",
    intro:
      "Pakai paket yang sudah kamu bayar. Agen bekerja di folder proyekmu dan jawabannya tidak memakai kredit.",
  },
  post: {
    title: "Simpan agen coding",
    description:
      "Menyimpan agen dengan paketmu sendiri sebagai favorit Vibe Coder.",
    saved: "Agen tersimpan",
  },
  fields: {
    provider: {
      label: "Paketmu",
      description: "Paket yang dipakai agen.",
    },
    cwd: {
      label: "Folder proyek",
      description: "Path lengkap folder di komputer ini tempat agen bekerja.",
    },
    sandbox: {
      label: "Apa yang boleh dilakukan?",
      description: "Seberapa banyak agen boleh mengubah komputer ini.",
    },
    effort: {
      label: "Upaya berpikir",
      description:
        "Makin tinggi, makin lama ia berpikir dan makin cepat paketmu habis. Bawaan cocok untuk sebagian besar tugas.",
    },
  },
  subscriptions: {
    "claude-code": {
      name: "Claude",
      plan: "Claude Pro atau Max",
    },
    codex: {
      name: "ChatGPT",
      plan: "ChatGPT Plus atau Pro",
    },
    antigravity: {
      name: "Gemini",
      plan: "Google AI Pro atau Ultra",
    },
  },
  access: {
    "read-only": {
      label: "Hanya baca",
      description: "Ia membaca file dan menjawab. Tidak ada yang diubah.",
    },
    "workspace-write": {
      label: "Edit proyek ini",
      description: "Ia hanya mengedit file di folder proyek.",
    },
    "danger-full-access": {
      label: "Akses penuh",
      description:
        "Ia bisa mengubah file apa pun dan menjalankan perintah apa pun di komputer ini.",
    },
  },
  effort: {
    auto: "Bawaan",
    low: "Rendah",
    medium: "Sedang",
    high: "Tinggi",
    xhigh: "Sangat tinggi",
    max: "Maksimum",
    ultra: "Ultra",
  },
  state: {
    signedInAs: "Masuk sebagai {{email}}",
    signedIn: "Sudah masuk",
    signedOut: "Belum masuk",
    notInstalled: "Belum terpasang",
  },
  setup: {
    installHint:
      "{{name}} belum ada di komputer ini. Pasang dulu, lalu buka halaman ini lagi.",
    install: "Pasang {{name}}",
    signIn: "Masuk",
    signInHint: "Masuk dengan akun {{plan}} milikmu. Butuh sekitar satu menit.",
    save: "Simpan dan pakai",
    saving: "Menyimpan…",
    ready: "{{name}} siap dan sudah dipilih untuk chat berikutnya.",
    startChat: "Mulai chat",
    edit: "Ubah pengaturan",
  },
  errors: {
    validation: {
      title: "Permintaan tidak valid",
      description: "Periksa folder dan tingkat aksesnya.",
    },
    network: {
      title: "Gangguan koneksi",
      description: "Tidak ada yang disimpan. Periksa koneksimu lalu coba lagi.",
    },
    unauthorized: {
      title: "Masuk dulu",
      description: "Masuk untuk menyiapkan agen.",
    },
    forbidden: {
      title: "Tidak diizinkan",
      description: "Hanya admin yang bisa menyiapkan agen.",
    },
    notFound: {
      title: "Agen tidak ditemukan",
      description: "Agen ini sudah tidak ada. Siapkan lagi.",
    },
    server: {
      title: "Ada yang salah",
      description: "Tidak ada yang disimpan. Coba lagi.",
    },
    unknown: {
      title: "Kesalahan tak terduga",
      description: "Tidak ada yang disimpan. Coba lagi.",
    },
    unsaved: {
      title: "Perubahan belum disimpan",
      description: "Perubahanmu belum disimpan.",
    },
    conflict: {
      title: "Agen berubah",
      description: "Agen diubah di tempat lain. Muat ulang lalu coba lagi.",
    },
    folderMissing:
      "Folder {{folder}} tidak ada di komputer ini. Periksa path-nya.",
    access:
      "{{name}} tidak bisa dibatasi seperti ini di komputer ini. Pilih tingkat akses lain.",
  },
};
