import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  meta: {
    title: "Satu endpoint. Semua platform. (next-vibe)",
    description:
      "Satu definition.ts per fitur, sekaligus jadi form web, perintah CLI, tool MCP, layar native, dan cron job. Tanpa duplikasi. Tipe dijaga ketat.",
    category: "Arsitektur",
    imageAlt: "Arsitektur terpadu next-vibe: satu endpoint, semua platform",
    keywords:
      "next-vibe, TypeScript, permukaan terpadu, MCP, CLI, definition.ts, open source, framework SaaS",
  },
  hero: {
    backToBlog: "Kembali ke blog",
    category: "Arsitektur",
    readTime: "5 menit baca",
    title: "Satu endpoint. Semua platform.",
    subtitle:
      "Tulis satu definisi per fitur. Form web, perintah CLI, tool MCP, layar native, cron job: semuanya sekaligus. Tanpa duplikasi.",
  },
  intro: {
    paragraph1:
      "Setiap fitur butuh form web, perintah CLI, tool MCP untuk agen AI, kadang layar mobile. Validasi Zod yang sama, i18n yang sama, penanganan error yang sama: hanya bajunya yang beda. Jadi saya membangun next-vibe: framework tempat Anda menulis satu definition.ts per fitur, lalu semuanya dirender sekaligus.",
    paragraph2:
      "Framework ini juga menjalankan {{appName}}: {{modelCount}} model AI, sensor diatur pengguna. Kode yang sama berjalan sebagai web app Next.js, dev server TanStack/Vite, aplikasi mobile React Native, CLI, server MCP, sistem cron, dan event bus WebSocket. Satu definisi endpoint. Tanpa duplikasi.",
  },
  typeRules: {
    title: "Tipe harus cocok. Tanpa pengecualian.",
    subtitle:
      "Ini bukan selera gaya. Ini aturan arsitektur yang tertanam di framework.",
    intro:
      "Aturannya ketat: tipe harus cocok sepenuhnya. Kalau tipe Anda salah, arsitektur Anda salah. Kami membuat vibe check untuk menegakkannya: Oxlint + ESLint + TypeScript secara paralel, dengan plugin kustom untuk aturan khusus proyek.",
    any: {
      name: "tanpa any",
      description:
        "Ganti dengan interface bertipe yang nyata. Kalau Anda butuh any, arsitektur Anda bolong.",
    },
    unknown: {
      name: "tanpa unknown",
      description:
        "Aturan yang sama. unknown hanyalah any dengan langkah tambahan. Definisikan tipenya.",
    },
    object: {
      name: "tanpa object polos",
      description:
        "object polos tidak bermakna. Tulis bentuk yang benar-benar Anda harapkan.",
    },
    asX: {
      name: "tanpa as X",
      description:
        "Type assertion adalah kebohongan kepada compiler. Perbaiki arsitekturnya.",
    },
    throwStatements: {
      name: "tanpa throw",
      description:
        "Pakai ResponseType<T> dengan success(data) atau fail({message, errorType}). Error adalah data, bukan exception.",
    },
    hardcodedStrings: {
      name: "tanpa string hardcode di JSX",
      description:
        "Checker menangkap string literal yang belum diterjemahkan. Setiap string butuh kunci terjemahan.",
    },
  },
  vibeSense: {
    title: "Mesin graf yang lahir tak sengaja",
    subtitle: "Bot trading yang tidak bisa trading",
    description:
      "Vibe Sense awalnya bot trading. Ia tidak pernah mengeksekusi order. Ia hanya memantau harga dan mengirim sinyal. Saat saya meninggalkannya, arsitektur pipeline-nya bertahan: sumber data terhubung ke indikator, indikator mengisi evaluator, evaluator mengeluarkan sinyal, sinyal memicu aksi. Setiap node adalah endpoint HTTP.",
    quote:
      "Setiap node di graf hanyalah endpoint HTTP. Anda bisa curl langkah mana pun di pipeline, mengujinya terpisah, atau memanggilnya dari agen AI. Mesin graf ini penjadwal, bukan DSL.",
    whyItMatters:
      "Karena setiap node adalah endpoint standar, masing-masing bisa diuji lewat CLI, diakses agen AI lewat MCP, dan di-cache dengan infrastruktur yang sama seperti bagian lainnya. Mesin graf ini tidak menciptakan bahasanya sendiri. Ia menjadwalkan endpoint.",
  },
  cta: {
    title: "Baca kodenya. Jalankan sendiri.",
    subtitle:
      "next-vibe open source. Clone, jalankan vibe dev, dan kirim endpoint pertama Anda ke semua platform dalam satu sore.",
    github: "Lihat di GitHub",
    clone: "git clone https://github.com/techfreaque/next-vibe",
    framework: "Jelajahi next-vibe",
  },
};
