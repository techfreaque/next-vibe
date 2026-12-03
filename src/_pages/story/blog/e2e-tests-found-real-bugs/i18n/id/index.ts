import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  meta: {
    title: "Robot mengklik semua tombol dan menemukan 8 celah keamanan",
    description:
      "Kami membangun framework uji end-to-end yang menjalankan halaman asli di browser asli dan mencakup setiap endpoint pelanggan. Ini yang berhasil ditangkapnya.",
    category: "Engineering",
    imageAlt: "Uji end-to-end menjalankan {{appName}} di browser asli",
    keywords:
      "pengujian E2E, Playwright, keamanan, SSRF, open redirect, next-vibe, {{appName}}",
  },
  hero: {
    backToBlog: "Kembali ke Blog",
    category: "Engineering",
    readTime: "7 menit baca",
    title: "Robot mengklik semua tombol. Ia menemukan delapan celah keamanan.",
    subtitle:
      "Kami berhenti menguji potongan dan mulai menguji halaman. Browser asli, server asli, klik asli: di setiap endpoint yang bisa disentuh pelanggan.",
  },
  intro: {
    lead: "Kode kami lolos type check, lint, dan unit test. Tetap saja ada bug yang lolos ke produksi. Bukan bug aneh: formulir reset yang mengabaikan kata sandi konfirmasi, tautan invoice yang tidak mengarah ke mana pun, feed yang menampilkan thread yang sudah dihapus.",
    p1: "Semuanya bersembunyi di celah antarpotongan. Fungsinya baik-baik saja. Halaman di sekitarnya tidak. Jadi kami membangun framework uji yang hanya peduli satu hal: apa yang benar-benar dilihat dan dikirim pelanggan.",
  },
  why: {
    title: "Kenapa menguji halaman asli?",
    intro:
      "Setiap lapisan pengujian menangkap jenis bug yang berbeda. Hanya lapisan terakhir yang melihat apa yang dilihat pengguna Anda.",
    unit: {
      label: "Unit test",
      title: "Mengecek satu fungsi",
      body: "Cepat dan murah. Buta terhadap sambungan: URL salah, nama field salah, tombol yang tidak pernah mengirim apa pun.",
    },
    api: {
      label: "API test",
      title: "Mengecek satu request",
      body: "Membuktikan server menjawab. Tidak pernah membuktikan halaman mengirim request itu atau menampilkan balasannya.",
    },
    e2e: {
      label: "End-to-end",
      title: "Mengecek seluruh perjalanan",
      body: "Membuka halaman di Chromium, mengetik seperti manusia, mengklik kirim, membaca respons langsung dari jaringan. Kalau berhasil di sini, berhasil juga untuk pelanggan.",
    },
  },
  how: {
    title: "Cara kerja harness-nya",
    intro:
      "Playwright yang dijalankan dari bun test, dibangun di atas definisi endpoint next-vibe. Definisinya sudah tahu setiap field, jadi tesnya tidak perlu tahu.",
    step1: {
      title: "Buka halaman asli",
      body: "Tes membuka halaman pelanggan asli seperti /user/login atau /story/framework. React mengambil alih formulir sebelum tes mulai mengetik.",
    },
    step2: {
      title: "Isi dengan nilai bertipe",
      body: "Anda memberi nilai, bukan selector. Driver field membaca definisi dan mengoperasikan UI yang terlihat: mengetik, memilih opsi berdasarkan labelnya, melampirkan file.",
    },
    step3: {
      title: "Tangkap panggilan dari jaringan",
      body: "Kirim mengembalikan kebenaran: body request, status, dan respons. Harness memastikan request membawa persis apa yang diketik.",
    },
    step4: {
      title: "Rekam sekali, putar ulang selamanya",
      body: "Setiap tes merekam panggilan ke provider AI, gambar, musik, dan video berbayar pada run pertama, lalu memutarnya ulang sesudahnya. Tanpa tagihan kejutan, hasil selalu sama.",
    },
    step5: {
      title: "Laporkan cakupan",
      body: "Laporan cakupan menghitung setiap endpoint publik: masing-masing satu keberhasilan dan satu penolakan. Celahnya terlihat, bukan ditebak.",
    },
    codeCaption: "Spec lengkap. Tanpa selector, tanpa mock.",
  },
  numbers: {
    title: "Papan skor",
    suites: "suite tes",
    covered: "endpoint publik tercakup penuh",
    security: "celah keamanan ditutup",
    note: "Endpoint sisanya butuh kunci provider berbayar untuk pencarian, scraping, dan suara sebelum bisa direkam.",
  },
  security: {
    title: "Celah keamanan yang ditemukannya",
    intro:
      "Tidak satu pun muncul di type check atau unit test. Semuanya muncul begitu browser asli menjalani alur yang asli.",
    openRedirect: {
      title: "Open redirect di /track",
      body: "Siapa pun bisa membuat tautan yang memantul lewat domain kami ke situs mana saja. Target eksternal kini butuh tanda tangan HMAC.",
    },
    ssrf: {
      title: "SSRF lewat URL dari pengguna",
      body: "URL yang Anda berikan ke AI bisa mengarah ke alamat internal. Sebuah guard kini me-resolve DNS dan mengecek setiap lompatan redirect.",
    },
    ssrCache: {
      title: "Cache server terbagi antar-request",
      body: "Cache query server-render bisa membawa data satu pengguna ke render halaman lain. Kini cache itu terisolasi per request.",
    },
    systemPrompt: {
      title: "Debug system prompt membaca thread apa pun",
      body: "Sebuah endpoint debug tidak mengecek kepemilikan thread. Sekarang mengecek.",
    },
    publicFeed: {
      title: "Feed publik menampilkan thread tersembunyi",
      body: "Thread tersembunyi dan yang sudah dihapus muncul di feed publik. Kini disaring.",
    },
    loginOptions: {
      title: "Opsi login membocorkan akun",
      body: "Respons opsi login mengungkap apakah sebuah email punya akun. Sekarang tidak lagi.",
    },
    resetPassword: {
      title: "Reset mengabaikan konfirmasi",
      body: "Langkah konfirmasi reset kata sandi mengabaikan field konfirmasi. Ketidakcocokan kini ditolak.",
    },
    privateFiles: {
      title: "File pribadi di-cache secara publik",
      body: "File pribadi dikirim dengan Cache-Control: public, sehingga cache bersama bisa menyimpannya. Kini statusnya private.",
    },
  },
  broken: {
    title: "Dan hal-hal yang memang rusak",
    intro: "Bug-bug ini diam-diam merusak pengalaman pengguna sungguhan:",
    items: {
      attachments:
        "URL lampiran chat dan laporan error klien mengembalikan 404.",
      permissions:
        "Izin root tidak pernah diambil: pelanggan tidak bisa memposting di Shared.",
      embed: "Mount widget embed mati.",
      invoices: "Tautan di email invoice mengembalikan 404.",
      models: "Halaman model tidak bisa dipakai.",
      music: "Pembuatan musik di OpenRouter gagal.",
      fixtures: "Cakupan fixture tes membocorkan panggilan live berbayar.",
      pglite:
        "Database PGlite lokal mengembalikan baris yang salah dari INSERT…RETURNING.",
      pagination: "Paginasi pengunjung di /tools rusak.",
    },
    footer:
      "Ditambah deretan panjang teks yang belum diterjemahkan dan perbaikan widget.",
  },
  closing: {
    title: "Apa artinya bagi Anda",
    p1: "Setiap halaman yang Anda pakai untuk daftar, masuk, membayar, chat, membuat konten, atau berlangganan kini punya tes yang membukanya di browser asli dan melakukan apa yang Anda lakukan. Saat kami mengubah sesuatu, robotnya menjalaninya lagi sebelum Anda.",
    p2: "Framework ini ikut dalam next-vibe. Jika Anda membangun di atasnya, endpoint Anda mendapat harness yang sama secara gratis.",
  },
  cta: {
    title: "Pelajari harness-nya. Pakai di kode Anda sendiri.",
    subtitle:
      "Framework E2E ini open source dan bagian dari next-vibe. Satu file spec per fitur, berdampingan dengan definisinya.",
    github: "Lihat di GitHub",
    framework: "Jelajahi next-vibe",
  },
};
