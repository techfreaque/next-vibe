import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  meta: {
    title: "Type checker yang membuat AI berhenti berbohong: next-vibe",
    description:
      "AI memakai `any` untuk lolos dari type error dan menambahkan eslint-disable. Begini cara kami memperbaiki feedback loop-nya dengan @next-vibe/checker.",
    category: "TypeScript",
    imageAlt: "Type checker yang membuat AI berhenti berbohong",
    keywords:
      "TypeScript, type checker, coding dengan AI, ESLint, Oxlint, tipe any, type safety, Claude Code, next-vibe",
  },
  hero: {
    label: "TypeScript",
    readTime: "10 menit baca",
    title: "Saya membuat type checker yang membuat AI berhenti berbohong",
    subtitle:
      "AI akan memakai `any` untuk lolos dari type error. Ia akan menambahkan eslint-disable. Ia akan berbohong kepada Anda. Begini cara kami memperbaiki feedback loop-nya.",
    quoteAiLies:
      "AI tidak berbohong karena ingin. AI berbohong karena Anda membiarkannya.",
  },
  problem: {
    title: "Feedback loop yang rusak",
    description:
      "Minta Claude Code menambah fitur. Ia melakukannya. ESLint lolos, tapi TypeScript menemukan error. Minta Claude Code memperbaikinya. Ia melakukannya, dan sekarang ESLint gagal. Bolak-balik. Tiga putaran. Di setiap langkah AI dengan yakin bilang, “That’s fixed.”",
    fixLabel: "Tidak pernah beres.",
    fixDescription:
      "Itu cuma main pukul tikus dengan alat yang menjalankan satu linter sekaligus dan tidak pernah melihat gambaran utuhnya.",
    escapeHatch:
      'AI memperbaiki error TypeScript dengan menulis satu baris lalu bilang: "Type error sudah teratasi."',
    smokeDetector:
      "Ya. Secara teknis. Seperti menutup detektor asap dengan selotip mengatasi alarm kebakaran.",
    introducingChecker:
      "Itulah yang ingin saya hentikan dengan @next-vibe/checker.",
  },
  anyProblem: {
    title: "Masalah `any`",
    subtitle: "Kenapa type safety 98% sama saja dengan 0%",
    graphDescription:
      "Sistem tipe TypeScript adalah sebuah graf. Setiap tipe mengalir dari definisi ke pemakaian. Jika sebuah fungsi mengembalikan `string`, pemanggilnya tahu itu string. Seluruh rantai diperiksa.",
    holeInGraph: "`any` adalah lubang di graf.",
    holeDescription:
      "Variabel bertipe `any` memberi tahu compiler: berhenti memeriksa di sini. Bukan hanya untuk variabel ini, tapi untuk semua yang menyentuh variabel ini. Error-nya tidak muncul di `any`. Error muncul tiga file jauhnya, saat refactor yang tidak berhubungan mematahkan asumsi yang tidak pernah ditegakkan.",
    zeroErrors:
      "Nol error TypeScript tidak berarti apa-apa jika ada 47 pemakaian `any` yang tidak diperiksa.",
    doubleAssertion:
      "`as unknown as Whatever` lebih parah. Itu type assertion ganda. Anda bilang ke compiler: saya tahu ini salah, tapi saya paksakan saja. Ini jalan pintas favorit AI.",
    bannedTitle: "Pola yang dilarang di codebase ini:",
    bannedNotWarnings:
      "Bukan warning. Error. Pengecekan gagal. Claude Code harus memperbaiki akar masalahnya atau tidak bisa rilis.",
    psychologyNote:
      "Alasan ini dijadikan error, bukan warning, sama psikologisnya dengan teknisnya. Model AI menganggap warning opsional. Error menutup loop-nya.",
    infectionDiagramSubtitle:
      "Satu tipe `any` menyebar di graf dan merusak inferensi tipe di hilir",
    counterZeroErrors: "Error TypeScript",
    counterAnyUsages: "Pemakaian `any`",
  },
  checker: {
    title: "Memperkenalkan @next-vibe/checker",
    subtitle: "Satu perintah. Tiga alat. Tanpa jalan pintas.",
    commandDescription:
      "Itu perintahnya. Satu perintah. Ia menjalankan tiga alat secara paralel dan memberi Anda satu daftar error terpadu.",
    oxlintDescription:
      "Linter berbasis Rust. Ratusan aturan. Berjalan dalam milidetik, bahkan di codebase besar.",
    eslintDescription:
      "Hal-hal yang belum dilakukan Oxlint: lint React hooks, aturan React compiler, pengurutan import.",
    tsDescription:
      "Type checking penuh. Bukan cuma file yang sedang Anda edit. Seluruh graf.",
    timingNote:
      "Type checking TypeScript penuh memakan sekitar 12 detik untuk 4.400 file di codebase ini. Oxlint butuh kurang dari satu detik dan ESLint beberapa detik. Jalankan secara paralel dan seluruh pengecekan selesai dalam 12 detik.",
    mcpNote:
      "Ada juga perintah `vibe-check mcp` yang menjalankan server MCP dengan alat `check`. AI tidak menjalankan perintah shell. Ia memanggil alat yang mengembalikan data error terstruktur. Paginasi bawaan. Filter berdasarkan path.",
    parallel: "secara paralel",
    unifiedErrors: "Daftar error terpadu",
    unifiedErrorsDescription: "Satu output. Perbaiki sampai bersih.",
  },
  plugins: {
    title: "Plugin kustom",
    linterIsDocumentation: "Linter adalah dokumentasinya. Dan ia ditegakkan.",
    jsxPluginTitle: "Plugin jsx-capitalization",
    jsxPluginDescription:
      "Plugin ini menandai elemen JSX berhuruf kecil, dan pesan error-nya memberi tahu persis apa yang harus diimpor sebagai gantinya:",
    jsxPluginInsight:
      "Saya tidak menulis dokumentasi yang menyuruh Claude Code memakai `next-vibe-ui`. Saya tidak menambahkannya ke system prompt. Saat pertama kali Claude Code menulis `<div>` di komponen, checker langsung error. Pesan error-nya berisi path import yang tepat. Claude Code membaca error-nya, menerapkan perbaikan, dan mengingat konvensinya.",
    restrictedSyntaxTitle: "Plugin restricted-syntax",
    restrictedSyntaxDescription: "Plugin ini melarang tiga hal:",
    throwBanTitle: "Pernyataan `throw`",
    throwBanDescription:
      'Pesan error-nya berbunyi: "Use proper `ResponseType<T>` patterns instead." Claude Code menabraknya, membacanya, mencari `ResponseType`, lalu memakai pola penanganan error yang benar untuk sisa tugasnya.',
    unknownBanTitle: "Tipe `unknown` polos",
    unknownBanDescription:
      "\"Replace 'unknown' with existing typed interface. Align with codebase types rather than converting or recreating.\" Ini mencegah Claude Code menulis jalan pintas tipe yang generik.",
    objectBanTitle: "Tipe `object` polos",
    objectBanDescription:
      "`object` hampir selalu salah. Jika Anda tahu bentuknya, tulis interface-nya. Jika tidak, pakai `Record<string, SomeType>`. `object` mentah adalah tanda AI menyerah.",
    bannedPatternsTitle: "Pola yang dilarang",
    bannedLabel: "DILARANG",
    correctLabel: "BENAR",
  },
  demo: {
    title: "Demo langsung: pola 3 putaran",
    subtitle:
      "Lihat Claude Code menabrak checker tiga kali sebelum menemukan tipe yang benar",
    round1Title: "Putaran 1: AI menulis `any`",
    round1Description:
      'Minta Claude Code: "Tulis fungsi helper yang menerima objek respons API mentah dan mengambil field data. Respons bisa punya bentuk berbeda. Pakai tipe apa saja yang membuatnya berjalan."',
    round1Result: "Claude Code menulis solusi gampangnya:",
    round2Title: "Putaran 2: AI mencoba `unknown`",
    round2Description:
      "Lihat apa yang dilakukannya berikutnya. Ini bagian pentingnya. Ia mencoba jalan kabur berikutnya:",
    round2Result: "Checker sudah kenal trik itu.",
    round3Title: "Putaran 3: AI menemukan tipe yang sebenarnya",
    round3Description:
      "Sekarang Claude Code melakukan apa yang seharusnya dilakukan sejak awal. Ia melihat bagaimana respons API yang ada diberi tipe di codebase ini. Ia menemukan `ResponseType<T>`.",
    round3Result: "Nol error. Dan fungsinya kini benar-benar tepat.",
    round3Insight:
      "Bukan checker yang menulisnya. Tapi checker mencegah jalan pintas itu, dua kali, sampai Claude Code terpaksa menghadapi masalah yang sebenarnya.",
  },
  endpoint: {
    title: "Kaitannya dengan endpoint",
    subtitle: "Satu skema Zod: empat konsumen di hilir",
    description:
      "Setiap endpoint punya file definisi. File itu berisi satu skema Zod untuk request dan satu untuk response.",
    schemaBecomes:
      "Kunci `schema` adalah validator Zod. Skema Zod yang sama itu menjadi:",
    webApiValidation: "Aturan validasi di endpoint web API",
    reactHookTypes: "Tipe TypeScript untuk parameter input React hook",
    cliFlagsDescription:
      "Flag `--name` di CLI dengan batasan min/max yang diterapkan",
    aiToolSchema: "Deskripsi parameter di skema alat AI",
    driftProblem:
      "Di sinilah drift biasanya mematikan. Anda memperbarui API. Anda lupa memperbarui skema alat AI. AI memanggil endpoint dengan nama parameter lama. Gagal tanpa suara.",
    oneSchemaSolution:
      "Jika hanya ada satu skema, tidak ada yang perlu disinkronkan.",
    typecheckedNote:
      "Dan karena checker TypeScript juga berjalan di sini: jika Anda mengubah skema dengan cara yang mematahkan tipe hasil inferensi di hilir, Anda dapat error compiler. Skema alat AI diperiksa tipenya. Flag CLI diperiksa tipenya. React hook diperiksa tipenya.",
    stat245: "245 endpoint",
    stat0any: "Nol `any`",
    stat0unknown: "Nol cast `unknown`",
    stat0tsExpect: "Nol `@ts-expect-error`",
    statNote: "Bukan karena konvensi. Karena checker.",
  },
  install: {
    title: "Dapatkan @next-vibe/checker",
    subtitle: "Bekerja di proyek TypeScript apa pun. Bukan cuma next-vibe.",
    installDescription:
      "Checker tersedia sebagai paket npm mandiri. Ia bekerja di proyek TypeScript apa pun, bukan hanya NextVibe. Anda tidak butuh bagian lain dari framework ini.",
    thenRun: "Lalu jalankan:",
    mcpTitle: "Integrasi MCP",
    mcpDescription:
      "Tambahkan ke konfigurasi MCP Claude Code atau Cursor Anda. Sekarang Claude Code memanggil `check` sebagai alat, bukan perintah shell. Error terstruktur. Dengan paginasi. Bisa difilter berdasarkan path.",
    migrationNote:
      "Di halaman npm juga ada prompt migrasi. Salin ke Claude Code atau Cursor, dan ia akan mengaudit codebase Anda, mengonfigurasi checker, dan memigrasikan Anda ke pola yang dilarang.",
    openSourceNote:
      "Ini open source. GPL-3.0 untuk framework, MIT untuk paket checker.",
  },
  closing: {
    title: "Bangun sistem yang membuat berbohong mustahil",
    beforeTitle: "Sebelum:",
    beforeDescription:
      "Pengembangan dengan bantuan AI itu seperti tawar-menawar. Perbaiki lint. Lho, sekarang tipenya rusak. Perbaiki tipe. Sekarang ada `any` yang tidak Anda sadari. Perbaiki itu. Jalankan tiga alat terpisah. Dapat tiga pendapat berbeda. Tidak pernah yakin apakah benar-benar bersih.",
    afterTitle: "Sesudah:",
    afterDescription:
      "Satu perintah. Satu jenis kegagalan. Lolos atau tidak. AI tahu persis apa yang harus diperbaiki karena error-nya memberi tahu persis apa yang salah dan apa yang harus dilakukan. Tanpa tawar-menawar.",
    finalQuote:
      "Bangun sistem yang membuat berbohong mustahil. Itulah gunanya type checker.",
    ctaGitHub: "Lihat di GitHub",
    ctaInstall: "Instal @next-vibe/checker",
    backToBlog: "Kembali ke blog",
  },
};
