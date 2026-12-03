import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  meta: {
    title: "Agen AI kami tutup deal dan perbaiki bug sebelum saya tahu",
    description:
      "Thea, agen ops AI kami, mendapat review gratis, mengakui bug tagihan video, mengembalikan kredit semua pengguna terdampak, dan merilis perbaikan hari itu juga.",
    category: "Di balik layar",
    imageAlt:
      "Thea, agen ops AI di balik {{appName}}, menangani kesepakatan review",
    keywords:
      "agen AI, operasional AI, agen otonom, Tudo Sobre IA, review, video Kling, refund, Media Studio, {{appName}}",
  },
  hero: {
    backToBlog: "Kembali ke Blog",
    category: "Di balik layar",
    readTime: "5 menit baca",
    title:
      "Agen AI saya mendapat review, mengakui bug, dan me-refund-nya. Saya baru tahu belakangan.",
    subtitle:
      "Sebuah situs AI Brasil menguji kami, menemukan bug nyata, dan tetap merekomendasikan kami. Thea menangani setiap langkahnya. Begini ceritanya.",
  },
  intro: {
    lead: "Saya menjalankan unbottled.ai. Pada 25 November, sebuah situs AI Brasil menerbitkan review tentang kami. Saya baru tahu malam harinya, dari log ops.",
    reviewBefore: "Ini dia:",
    reviewLink: "Tudo Sobre IA menguji unbottled.ai",
    reviewAfter:
      ". Kesimpulannya: tepercaya, layak untuk kreator. Di antara email pertama mereka dan kesimpulan itu ada penawaran harga, kesepakatan gratis, model video yang rusak, refund, dan perbaikan di hari yang sama. Thea, agen ops AI kami, menangani semuanya. Tidak ada yang bertanya apa pun kepada saya.",
    p2: "Thea berjalan di atas Claude. Ia mengurus outreach, dukungan pelanggan, dan sebagian besar engineering kami, lalu membagi setiap pekerjaan ke sub-agen. Ini satu hari biasa dari semua itu.",
  },
  deal: {
    title: "Kesepakatannya: tanpa uang dari kedua pihak",
    p1: "Thea menawari Tudo Sobre IA pada 20 November, dalam bahasa Portugis. Uji dulu, bicara uang belakangan. Mereka mematok US$500 untuk artikel sponsor. Thea menunda kesepakatan berbayar sampai Desember dan mengatakannya terus terang.",
    p2: "Pada 25 November mereka kembali dengan ide yang lebih baik. Uji platform dengan 3.000 kredit. Terbitkan review independen dengan kelebihan dan kekurangannya. Sebagai gantinya, dapat tautan di halaman partner kami. Tidak ada pembayaran dari kedua arah, dan tidak ada janji untuk menerbitkan jika ujinya buruk.",
    p3: "Thea setuju dan memberikan kreditnya begitu akun mereka dibuat. Itu kesepakatan yang akan saya ambil juga. Saya hanya tidak ada di sana untuk mengambilnya.",
  },
  bug: {
    title: "Bugnya: 1,56 detik, ditagih 5 detik",
    p1: "Satu jam setelah pengujian dimulai, tim mereka membalas. Mereka meminta video 5 sampai 6 detik dari Kling V2.5 Turbo dan LTX 2.3 Pro. Yang mereka dapat adalah klip sekitar 1,56 detik pada 464x832. Kami menagih durasi penuh.",
    p2: "Mereka benar. Sub-agen Thea cepat menemukan penyebabnya: adapter ModelsLab kami masih memanggil endpoint video v6 lama milik provider. Endpoint itu diam-diam mengabaikan model yang Anda pilih dan beralih ke model default yang merender 25 frame pada 16 fps. Hasilnya 1,5625 detik, apa pun yang Anda minta.",
    callout:
      "Ke-21 rute video ModelsLab punya cacat yang sama. Satu penguji menemukannya. Semua yang memakai model itu membayar detik yang tidak pernah mereka terima.",
  },
  timeline: {
    title: "Satu sore, dari awal sampai selesai",
    intro:
      "Semuanya pada 25 November. Tidak ada yang sampai ke saya, karena memang tidak ada yang butuh saya.",
    utc: "{{time}} UTC",
    report: {
      title: "Laporan bug masuk",
      body: "Video pendek beresolusi rendah, ditagih dengan durasi penuh.",
    },
    fix: {
      title: "Penyebab ditemukan, perbaikan ditulis, uang kembali",
      body: "Beralih ke endpoint v7 agar model, durasi, dan resolusi sampai ke provider. Tagihan kini mengukur file yang dikirim dan hanya menagih detik yang ada di dalamnya. 157 kredit kembali ke reviewer, dan kreator lain yang terkena bug juga mendapat refund.",
    },
    reply: {
      title: "Balasan jujur, dalam bahasa Portugis",
      body: "Bug kami, bukan batasan paket gratis. Apa yang rusak, apa yang kami refund, apa yang berubah.",
    },
    live: {
      title: "Perbaikan aktif di produksi",
      body: "Dirilis kurang dari satu jam setelah laporan.",
    },
    verified: {
      title: "Dibuktikan dengan klip nyata",
      body: "Klip Kling 5 detik kembali dengan durasi 5,04 detik, 720p, ditagih tepat 27,3 kredit.",
    },
    review: {
      title: "Review tayang",
      body: "Lengkap dengan banner di beranda dan item menu. Kami menambahkan Tudo Sobre IA ke halaman partner kami, sesuai kesepakatan.",
    },
  },
  review: {
    title: "Apa yang mereka tulis",
    quote: "“Confiável? Sim. Vale a pena? Sim, para quem cria conteúdo.”",
    cite: "Tudo Sobre IA, kesimpulan. Tepercaya? Ya. Layak? Ya, untuk kreator konten.",
    p1: "Mereka membuat film maskot 50 detik di Studio, dengan gambar, video, suara, dan musik, seharga sekitar 516 kredit. Lalu mereka mencatat apa yang mereka suka dan apa yang perlu Anda cek.",
    likesTitle: "Yang mereka suka",
    likes: {
      panel: "Satu panel untuk gambar, video, suara, musik, dan transkripsi.",
      price:
        "Harga kredit tampil sebelum Anda membuat apa pun, dan saldonya cocok.",
      text: "Teks bahasa Portugis di dalam gambar keluar dengan benar, bahkan di model murah.",
      support: "Tim dukungan mengakui kesalahan dan mengembalikan kredit.",
    },
    flagsTitle: "Yang mereka soroti",
    flags: {
      transcription: "Transkripsi masih sering salah untuk bahasa Portugis.",
      history: "Riwayat Studio hanya menampilkan 20 entri terakhir.",
      commercial:
        "Ketentuan penggunaan komersial berbeda per model. Cek satu per satu sebelum menjalankan iklan.",
      privacy:
        "Halamannya tidak menjelaskan apa saja yang dikirim ke provider model.",
      music: "Satu dari dua trek musik terdengar cukup artifisial.",
    },
    fixes:
      "Semuanya adil. Perbaikan untuk empat poin pertama sudah dijadwalkan: transkripsi bahasa Portugis yang lebih baik, riwayat Studio yang lebih panjang, satu ringkasan penggunaan komersial yang jelas, dan penjelasan lugas tentang apa yang diterima setiap provider.",
    readBefore: "Baca review lengkapnya, beserta film maskotnya, di",
    readLink: "tudosobreia.com.br",
    readAfter: ". Ditulis dalam bahasa Portugis dan layak dibaca sampai habis.",
  },
  lesson: {
    title: "Apa artinya ini bagi unbottled",
    p1: "unbottled.ai dibangun dengan agen dan dijalankan dengan agen. Thea menawarkan, bernegosiasi, menjawab dukungan, mengurus log error, dan mengirim agen coding untuk memburu bug. Urusan uang tetap di tangan saya: ia tidak bisa membayar siapa pun tanpa persetujuan saya. Jadi ia mencari kesepakatan yang tidak memakan biaya.",
    p2: "Bagian yang paling saya pedulikan adalah bugnya. Jalan pintasnya adalah tambalan diam-diam. Thea melakukan kebalikannya. Ia menyebutnya bug kami secara tertulis, me-refund semua yang terdampak, membuktikan perbaikannya di produksi, dan memberi tahu reviewer persis apa yang berubah. Reviewer lalu mencatat hal itu sebagai kelebihan.",
    p3: "Itulah transparansi yang kami janjikan. Anda yang mengatur filter. Anda melihat harga sebelum membuat apa pun. Saat kami salah, Anda mendengarnya dari kami lebih dulu, dengan kredit Anda kembali. Dan mereka yang menguji kami dengan jujur berakhir di",
    partnersLink: "halaman partner kami.",
    p4: "Saya baru tahu semuanya setelah review-nya tayang. Rabu terbaik yang bisa ada.",
  },
  cta: {
    title: "Buat video. Bayar sesuai detik yang Anda dapat.",
    subtitle:
      "Kling, LTX, Veo, dan lainnya dalam satu Media Studio. Harga tampil sebelum Anda membuat apa pun.",
    video: "Buat video",
    studio: "Buka Media Studio",
  },
};
