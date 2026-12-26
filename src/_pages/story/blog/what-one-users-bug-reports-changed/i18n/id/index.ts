import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  meta: {
    title: "Yang berubah berkat laporan bug dari satu pengguna",
    description:
      "Satu pengguna, lebih dari 50 tiket dalam sepuluh hari. Apa yang kami perbaiki, mana yang butuh beberapa kali, apa yang belum beres, dan berapa imbalannya.",
    category: "Di balik layar",
    imageAlt: "Bagaimana laporan bug satu pengguna mengubah {{appName}}",
    keywords:
      "laporan bug, masukan pengguna, bug chat AI, tiket bantuan, agen AI, {{appName}}",
  },
  hero: {
    backToBlog: "Kembali ke Blog",
    category: "Di balik layar",
    readTime: "5 menit baca",
    title: "Lebih dari 50 tiket dari satu pengguna. Untung ada dia.",
    subtitle:
      "Ada yang langsung beres. Ada satu masalah yang sudah lima kali kami perbaiki. Beberapa bug masih terbuka. Begini ceritanya.",
  },
  intro: {
    lead: "Saya menjalankan unbottled.ai. Antara 17 dan 26 Desember, satu pengguna membuka lebih dari 50 tiket: bug, pertanyaan, ide. Namanya Travis G. Dale, dan dia mengizinkan kami menyebutnya.",
    p2: "Lebih dari 40 perubahan kode yang kini sudah aktif berawal dari tiket-tiket itu. Thea, agen ops AI kami, menerima laporannya, lalu agen-agen pemrograman mencari penyebabnya. Inilah kasus yang layak diceritakan, termasuk yang salahnya ada di kami.",
  },
  quote: {
    title: "Kata dia sendiri",
    translation:
      "Dalam bahasa Indonesia: “Saya rutin memakai unbottled.ai untuk menguji habis-habisan alur kerja, kasus-kasus ekstrem, dan alat yang bekerja dalam banyak langkah, saat saya butuh hasil yang lugas dan bisa diandalkan tanpa hambatan yang tidak perlu. [...] beberapa bug yang bisa diulang, yang saya laporkan lewat tiket, diperbaiki dalam hitungan hari. Senang melihat tim AI yang benar-benar merilis perbaikan dan mendengarkan pengguna beratnya.”",
    disclosure:
      "Travis menulisnya sendiri, dan [...] menandai bagian yang dipotong. Kami tidak membayarnya untuk kutipan ini. Untuk laporan bug-nya, dia mendapat kredit. Cara kerjanya ada di bawah.",
  },
  queue: {
    title: "Pesan yang tak pernah dijawab",
    p1: "Dia mengirim pesan saat AI masih menjawab. Aplikasi memasukkannya ke antrean, mengeluarkannya, lalu menghilangkannya. Chat terus menampilkan bahwa AI sedang bekerja. Padahal tidak ada yang berjalan.",
    p2: "Itu ulah kami sendiri. Pada 14 Desember kami menambahkan pemeriksaan supaya satu pesan tidak tersimpan dua kali. Pesan dari antrean malah dikira duplikat, dan jawabannya tidak pernah dimulai.",
    p3: "Pengguna lain ikut kena. Tadinya 4 sampai 13 pesan sehari tidak terjawab, lalu naik menjadi 23 sampai 53. Laporannya masuk pada pagi 19 Desember. Sekitar 70 menit kemudian perbaikannya sudah aktif.",
    p4: "Urusan antrean belum selesai. Pada 20 Desember kami memperbaiki pesan antrean yang tetap masuk ke model lama walau Anda sudah menggantinya. Pada 25 Desember, giliran pesan yang terus berwarna abu-abu. Yang terakhir ini dilaporkan pengguna lain.",
  },
  selection: {
    title: "Chat yang lupa model pilihan Anda",
    p1: "Anda memilih model untuk chat baru, kembali ke chat lama, dan ternyata chat itu ikut berganti. Pesan berikutnya di sana masuk ke model yang salah, dengan harga model itu.",
    p2: "Perbaikan pertama, 19 Desember, mengingat pilihan Anda selama tab masih terbuka. Selebihnya menebak dari jawaban terakhir. Sehari kemudian kami membuangnya dan membuatnya dengan benar. Sekarang pilihan Anda tersimpan di chat itu sendiri.",
  },
  rules: {
    title: "Aturan tetap: lima perbaikan sejauh ini",
    intro:
      "Aturan tetap cukup Anda sebut sekali dan harus berlaku sepanjang chat. Misalnya, bagaimana chat itu dinamai. Tidak ada hal lain yang sesering ini kami perbaiki ulang.",
    titles: {
      date: "18 Des",
      title: "Judul Anda tetap",
      body: "Aplikasi menyuruh model mengganti nama chat setiap kali topiknya bergeser. Judul yang Anda minta ikut tertimpa. Sekarang judul itu tidak disentuh.",
    },
    wording: {
      date: "21 Des",
      title: "Aturan nama ikut dihitung",
      body: "Aturan seperti “ganti nama chat ini setiap rilis” masih saja hilang. Sekarang kami memberi tahu model dengan jelas bahwa aturan itu berlaku.",
    },
    pinned: {
      date: "22 Des",
      title: "Aturan yang disematkan maju ke depan",
      body: "Aturan yang disematkan kini juga mengawali setiap permintaan ke model. Chat panjang boleh diringkas, aturannya tidak ikut terbuang.",
    },
    summary: {
      date: "23 Des",
      title: "Ringkasan membawa aturan Anda",
      body: "Chat panjang diringkas supaya muat di model. Sekarang ringkasannya wajib memuat aturan Anda. Yang ini berkat laporan pengguna lain.",
    },
    pin: {
      date: "26 Des",
      title: "Sematan yang lepas",
      body: "Saat AI menulis ulang file yang disematkan, sematannya lepas dan aturannya tidak lagi terkirim. Sekarang sematannya bertahan.",
    },
    callout:
      "Sudah beres? Saya tidak akan bilang begitu. Kami bisa memastikan aturan Anda sampai ke model. Kami tidak bisa menjamin model mematuhinya. Tiketnya tetap terbuka.",
  },
  runaway: {
    title: "Saat model berantakan di tengah jawaban",
    p1: "Pada 23 Desember Travis melaporkan jawaban yang berubah menjadi deretan kata lepas yang mirip-mirip, tanpa satu kalimat pun. Kami menambahkan pemeriksaan yang waktu itu memotong jawaban seperti itu dan menyimpan bagian baik sebelumnya.",
    p2: "Keesokan paginya sebuah model mengulang satu karakter sekitar 12.000 kali. Pemeriksaan baru itu hanya melihat kata, jadi pasti lolos. Kami menambahkan satu lagi.",
    p3: "Pada 26 Desember keduanya kami cabut lagi. Tidak ada pemeriksaan yang bisa membedakan dengan pasti jawaban yang rusak dari jawaban yang sekadar tidak biasa, dan memotongnya tidak menyembuhkan apa pun. Sekarang kami mengerjakan penyebabnya. Belum semua alasan kenapa model berantakan seperti itu kami ketahui.",
  },
  small: {
    title: "Yang kecil juga penting",
    intro: "Tidak ada yang menghentikan pekerjaan. Semuanya menyebalkan.",
    balance:
      "Di ponsel, saldo kredit yang panjang meluber keluar dari kartunya.",
    toolCard: "Di layar sempit, label status sebuah alat menutupi teks.",
    picker:
      "Daftar alat melompat ke atas lagi setiap kali Anda menyalakan atau mematikan satu alat.",
    code: "Sebagian blok kode punya warna dan nomor baris, sebagian lagi tidak.",
  },
  open: {
    title: "Yang masih terbuka",
    intro:
      "Per 26 Desember. Kalau daftar ini kosong, saya sendiri tidak akan percaya.",
    overloaded:
      "Kadang chat bilang model kelebihan beban, padahal permintaannya pendek. Pada 21 Desember, satu penyedia berulang kali memutus permintaan setelah sekitar satu menit, sependek apa pun isinya. Kalau modelnya juga tersedia di penyedia lain, jawabannya sekarang dilanjutkan di sana. Kalau tidak, error ini masih bisa muncul.",
    repeats:
      "Ada jawaban yang datang dua kali. Kami belum berhasil mengulanginya.",
    continue:
      "Kalau penyedia terputus di tengah pekerjaan, “Lanjutkan” tidak selalu menyambung dengan rapi. Sebagian sudah diperbaiki, sebagian belum.",
  },
  report: {
    title: "Laporan seperti apa yang membantu",
    intro:
      "Anda tidak perlu paham kode kami. Dengan empat hal ini kami lebih cepat sampai ke penyebabnya:",
    steps: "Apa yang Anda lakukan tepat sebelumnya.",
    expected: "Apa yang Anda harapkan dan apa yang terjadi.",
    setup: "Skill dan model mana yang Anda pakai.",
    time: "Perkiraan jamnya, supaya kami bisa menemukan error-nya di log.",
    privacy:
      "Kami tidak membaca chat Anda untuk mencari bug. Kalau chat-nya memang penting, lampirkan ke tiket. Anda yang memutuskan.",
  },
  rewards: {
    title: "Apa imbalan sebuah laporan",
    intro:
      "Setelah laporan Anda terbukti dan perbaikannya aktif, kredit masuk ke akun Anda. Jumlahnya tergantung dampaknya:",
    critical: "kredit untuk bug kritis",
    bug: "kredit untuk bug",
    feature: "kredit untuk ide yang kami wujudkan",
    small: "kredit untuk perbaikan kecil",
    p1: "Satu tiket, satu imbalan. Jadi buka tiket terpisah untuk setiap bug.",
  },
  cta: {
    title: "Ada yang rusak? Beri tahu kami.",
    subtitle:
      "Setiap laporan dibaca, dan Anda kami kabari begitu perbaikannya aktif.",
    report: "Laporkan bug",
    chat: "Buka chat",
  },
};
