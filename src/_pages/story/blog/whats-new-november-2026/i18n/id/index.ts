import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  meta: {
    title: "Yang baru: enam bulan dalam satu halaman ({{appName}})",
    description:
      "Stop berarti berhenti. Suara jalan di iPhone. AI Anda berjalan di semua mesin Anda. Host sendiri tanpa Docker. Robot uji menutup 8 celah keamanan.",
    category: "Pembaruan produk",
    imageAlt: "{{appName}}: pembaruan produk November 2026",
    keywords:
      "{{appName}}, pembaruan produk, Hermes, Thea, PGlite, host sendiri, suara ke teks, tes E2E, keamanan",
  },
  hero: {
    backToBlog: "Kembali ke Blog",
    category: "Pembaruan produk",
    readTime: "6 menit baca",
    title:
      "Enam bulan dalam satu halaman: lebih cepat, lebih aman, jalan di mana saja.",
    subtitle:
      "Stop berarti berhenti. Suara berfungsi di iPhone. AI Anda mengikuti Anda di semua mesin. Host sendiri tanpa Docker. Dan robot uji menutup delapan celah keamanan.",
  },
  intro: {
    lead: "Pembaruan terakhir kami di bulan Mei. Sejak itu kami membongkar codebase sampai ke rangkanya, membangunnya ulang lebih ramping, dan menghabiskan berbulan-bulan memperbaiki apa yang dialami orang sungguhan di produksi.",
    p1: "Bukan daftar 200 poin tanpa isi. Ini yang benar-benar akan Anda rasakan, dikelompokkan berdasarkan di mana Anda merasakannya.",
  },
  chat: {
    title: "Chat yang menurut",
    intro:
      "Hal-hal kecil yang dulu membuat chat terasa lambat atau keras kepala.",
    stop: {
      title: "Stop berarti berhenti",
      body: "Tekan stop dan token berhenti muncul saat itu juga: tanpa menunggu server selesai berbenah. Stop kini juga berfungsi di chat incognito dan saat belum masuk, yang dulu tidak terpengaruh sama sekali.",
    },
    input: {
      title: "Input sesuai model Anda",
      body: "Kotak pesan tahu berapa ruang yang tersisa untuk model terpilih di thread ini, bukan satu batas yang sama untuk semua model.",
    },
    reasoning: {
      title: "Model tetap ingat alur pikirnya",
      body: "Blok reasoning dikirim kembali ke model di giliran berikutnya alih-alih dibuang, jadi model berpikir melanjutkan apa yang sudah mereka kerjakan.",
    },
    queue: {
      title: "Ketik sambil ia bekerja",
      body: "Kirim pesan saat AI sedang menjawab. Pesan masuk antrean sesuai urutan. Proses tool yang panjang memadatkan konteksnya di tengah jalan alih-alih mentok.",
    },
  },
  voice: {
    title: "Suara yang berfungsi di mana saja",
    intro: "Suara ke teks akhirnya mendapat perhatian yang dibutuhkan.",
    ios: {
      title: "iPhone dan iPad sudah beres",
      body: "Safari di iOS menangguhkan mesin audio, sehingga dikte diam-diam mati. Kini ia berlanjut dengan benar.",
    },
    long: {
      title: "Rekam selama yang Anda mau",
      body: "Rekaman dipecah menjadi potongan, jadi dikte tidak lagi dibatasi oleh satu unggahan.",
    },
    windows: {
      title: "Windows sudah beres",
      body: "Serangkaian perbaikan membuat suara ke teks berfungsi di desktop Windows.",
    },
  },
  agents: {
    title: "AI Anda, di semua mesin Anda",
    intro:
      "Thea berjalan di cloud. Hermes berjalan di komputer Anda. Kini keduanya benar-benar bekerja sama.",
    twoWay: {
      title: "Thread jarak jauh dua arah",
      body: "Serahkan thread dari cloud ke mesin Anda atau sebaliknya, ke dua arah. Jika sisi lain tidak punya kunci API, sisi Anda mengambil alih dan menjalankannya secara lokal.",
      link: "Cara Hermes dan Thea berkomunikasi",
    },
    coding: {
      title: "Agen coding yang bisa Anda tonton",
      body: "Thea bisa menjalankan agen coding interaktif di mesin Anda dalam jendela konsol sungguhan. Ia melacak sesi sebagai tugas dan melaporkan hasilnya kembali.",
      link: "Kenali agen coding",
    },
    tools: {
      title: "Tool yang lebih tajam",
      body: "Otomatisasi browser yang lebih baik dengan emulasi perangkat, tool desktop di Windows, dan tool SSH untuk setiap pelanggan, bukan hanya admin.",
    },
  },
  selfHost: {
    title: "Host sendiri jadi mudah",
    intro:
      "Dulu menjalankan instance sendiri berarti Docker dan toolchain C++. Sekarang tidak lagi.",
    pglite: {
      title: "Tanpa Docker",
      body: "Arahkan DATABASE_URL ke sebuah file dan server berjalan di Postgres tertanam (PGlite). Migrasi dan seed langsung jalan.",
    },
    windows: {
      title: "Windows kelas satu",
      body: "Perbaikan Windows selama berbulan-bulan: path, kunci file, seeding pengguna, fungsi database. Clone, instal, jalankan.",
    },
    native: {
      title: "Tanpa compiler",
      body: "Hashing kata sandi pindah ke binary siap pakai: tanpa node-gyp, tanpa build tool. Algoritmanya sama, hash yang ada tetap valid.",
    },
    revive: {
      title: "Bangkit sendiri",
      body: "Server produksi restart sendiri setelah crash, dan restart database tidak bisa lagi ikut menjatuhkan aplikasi.",
    },
  },
  security: {
    title: "Lebih aman sejak awal",
    intro:
      "Pekerjaan keamanan yang tidak akan pernah Anda lihat, dan memang itu tujuannya.",
    e2e: {
      title: "Robot menguji setiap halaman",
      body: "60 suite end-to-end kini menjalankan halaman asli di browser asli. Mereka menemukan delapan celah keamanan dan kami menutupnya, dari open redirect sampai file pribadi yang di-cache secara publik.",
      link: "Baca apa saja temuannya",
    },
    patches: {
      title: "Base image yang sudah ditambal",
      body: "Container kami menarik patch keamanan Alpine terbaru, termasuk perbaikan untuk CVE-2026-111497.",
    },
    toolCalls: {
      title: "Lebih sedikit tool call yang rusak",
      body: "Saat model mengirim JSON tool call yang cacat, JSON itu diperbaiki alih-alih menggagalkan seluruh giliran.",
    },
  },
  cta: {
    title: "Lihat sendiri.",
    subtitle:
      "Semua perubahan di atas sudah aktif di {{appName}} hari ini, dan ada di kode open source jika Anda menjalankan instance sendiri.",
    chat: "Mulai chat",
    selfHost: "Host sendiri",
  },
};
