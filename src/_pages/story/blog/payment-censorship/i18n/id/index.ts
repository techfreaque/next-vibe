import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  meta: {
    title: "Sensor pembayaran: kartu kami diputus, kami tak menyerah",
    description:
      "Pemroses kartu kami mencap AI kami sebagai konten dewasa dan memutus pembayaran. Kami tak mengubah model. Pembayaran kartu pulih dalam sekitar {{hours}} jam.",
    category: "Di balik layar",
    imageAlt:
      "Sensor pembayaran: cara {{appName}} mempertahankan model tanpa sensor setelah pembayaran kartunya diputus",
    keywords:
      "sensor pembayaran, sensor finansial, sensor pemroses pembayaran, deplatforming, AI pro kebebasan berbicara, AI tanpa sensor, pembayaran kripto, {{appName}}",
  },
  hero: {
    backToBlog: "Kembali ke Blog",
    category: "Di balik layar",
    readTime: "5 menit baca",
    title: "Mereka tak butuh undang-undang. Mereka cukup mematikan kartu kami.",
    subtitle:
      "Pemroses kartu kami memutuskan bahwa AI pro kebebasan berbicara adalah konten dewasa. Kami menolak melemahkan model demi tombol bayar. Kartu kembali berfungsi sekitar {{hours}} jam kemudian.",
  },
  intro: {
    lead: "Pada malam 27 November, pemroses kartu kami mematikan semua pembayaran kartu ke unbottled.ai. Tanpa pengadilan. Tanpa undang-undang. Tanpa peringatan yang bisa kami jawab. Hanya sebuah label: konten dewasa. Sekitar {{hours}} jam kemudian, kartu kembali berfungsi. Tidak ada satu model pun yang disentuh.",
    p2: "Ini bukan cerita sedih. Ini peringatan. Jika Anda membangun apa pun yang membiarkan orang dewasa berpikir, menulis, atau bertanya tanpa pengawas, hal ini juga akan datang kepada Anda.",
  },
  verdict: {
    title: "Konten dewasa, karena tidak mau menolak",
    p1: "unbottled.ai adalah platform AI umum. Chat, gambar, video, musik, suara, API. Model mainstream bersebelahan dengan model tanpa sensor. Orang dewasa memilih tingkat filter sendiri, dan model tanpa sensor berada di balik konfirmasi 18+ satu kali. Itulah seluruh kejahatannya.",
    p2: "Sejauh yang bisa kami lihat, yang membuat kami ditandai bukanlah apa yang kami terbitkan. Melainkan apa yang tidak mau ditolak oleh AI kami. Model yang menjawab pertanyaan sulit alih-alih menceramahi Anda, di mata industri pembayaran, masuk ke keranjang yang sama dengan pornografi. Coba renungkan itu.",
    callout:
      "Chatbot yang menjawab Anda kini dianggap konten dewasa. Itu bukan aturan keselamatan. Itu aturan tentang kebebasan berbicara.",
  },
  killswitch: {
    title: "Sensor lewat jalur pembayaran",
    p1: "Beginilah sensor bekerja di internet saat ini. Tidak ada yang melarang situs Anda. Tidak ada yang membawa Anda ke pengadilan. Tidak ada yang harus membela keputusannya di depan publik. Sebuah perusahaan pembayaran membalik satu sakelar, dan pengguna Anda tidak bisa lagi membayar Anda. Anda tetap bisa menerbitkan. Anda hanya tidak bisa bertahan.",
    p2: "Mereka tidak butuh undang-undang. Mereka punya tombol pemutus. Segelintir raksasa pembayaran berdiri di antara setiap orang dewasa dan setiap produk yang ingin ia beli, dan mereka menentukan gagasan mana yang boleh menghasilkan uang. Tanpa pemungutan suara. Tanpa banding yang layak disebut banding. Tanpa transparansi. Hanya sebuah kode kategori.",
    p3: "Itu pendapat saya, dan sejak 27 November juga pengalaman saya sendiri. Pemroses pembayaran adalah moderator konten sesungguhnya di internet. Mereka hanya tidak pernah perlu menyebutnya moderasi.",
  },
  offer: {
    title: "Tawaran yang diajukan",
    p1: "Malam itu juga, agen ops AI kami menugaskan agen riset membaca aturan terbitan 26 penyedia pembayaran. Polanya gamblang. Sebagian besar pemroses mainstream mau menerima kami jika kami menghapus model gambar eksplisit dan menulis ulang halaman kami agar terdengar tidak berbahaya. Sebagian melarang AI companion sama sekali. Satu bahkan melarang kata uncensored dalam pemasaran Anda.",
    p2: "Tanpa sensor bukan sekadar pemasaran kami. Itulah produknya. Jadi pilihannya muat dalam satu baris: lemahkan unbottled demi tombol bayar kembali, atau cari pemroses yang menerima kami apa adanya.",
    p3: "Kami memilih yang kedua. Tidak ada yang menghapus model, menambah lapisan penolakan, atau melunakkan satu kalimat pun. Kami pindah ke pemroses baru yang menerima kami apa adanya, dan kami menyiapkan cadangan agar tidak ada satu perusahaan pun yang bisa melakukan ini lagi kepada kami.",
  },
  timeline: {
    title: "Satu malam, dari awal sampai selesai",
    intro:
      "Waktu dalam UTC, dari log ops kami. Agen AI yang bekerja shift malam.",
    pause: {
      time: "27 Nov, {{firstRefusalTime}}",
      title: "Kartu diputus",
      body: "Pembayaran kartu gagal di tingkat akun. Agen ops AI kami membuka insiden dan menjalankan tiga agen: cari pemroses baru, jaga kripto tetap terbuka, siapkan draf banding.",
    },
    fallback: {
      time: "27 Nov, 21:02",
      title: "Kripto mengambil alih",
      body: "Checkout beralih ke kripto lebih dulu dan menjelaskan alasannya, dalam setiap bahasa. Kripto tidak pernah lewat pemroses kartu, jadi tidak berhenti sedetik pun.",
    },
    move: {
      time: "27 Nov, 21:24",
      title: "Jalan keluar untuk pelanggan",
      body: "Pindah sekali klik untuk pelanggan yang sudah ada: paket sama, setiap hari yang sudah dibayar tetap berlaku, tidak ada tagihan ganda.",
    },
    sandbox: {
      time: "27 Nov, 22:52",
      title: "Pemroses baru berfungsi",
      body: "Paket uji dan paket kredit uji dibayar dari awal sampai akhir. Setiap event pembayaran diputar ulang dua kali, kredit diberikan tepat satu kali.",
    },
    live: {
      time: "28 Nov, {{restoredTime}}",
      title: "Kartu kembali",
      body: "Aktif di kedua server. Sekitar {{hours}} jam setelah sakelar dimatikan untuk kami.",
    },
  },
  stats: {
    title: "Apa yang mereka dapat dari tombol pemutusnya",
    intro: "Tidak ada yang mereka inginkan.",
    items: {
      hours: {
        value: "≈{{hours}} jam",
        label: "dari pemutusan sampai kartu berfungsi lagi",
      },
      models: { value: "0", label: "model dihapus atau dilunakkan" },
      move: {
        value: "1 klik",
        label: "bagi pelanggan untuk memindahkan paket",
      },
      credits: {
        value: "Hitungan detik",
        label: "dari pembayaran sampai kredit masuk ke akun Anda",
      },
    },
  },
  refuse: {
    title: "Tanpa sensor tetap tanpa sensor",
    p1: "Tanpa sensor di unbottled berarti kami tidak menambahkan filter konten maupun lapisan penolakan sendiri. Itu tidak berubah demi tombol checkout, dan tidak akan berubah demi tombol berikutnya. Platform yang membuang prinsipnya begitu uangnya terancam tidak pernah punya prinsip. Yang ia punya hanyalah strategi harga.",
    p2Before: "Berlangganan dengan kartu sebelum 28 November? Di",
    subscriptionLink: "halaman langganan",
    p2After:
      "Anda ada tombol pindah sekali klik. Hari yang sudah Anda bayar ikut pindah.",
    p3Before: "Ingin melihat apa yang ingin mereka hilangkan? Mulai dengan",
    uncensoredLink: "model tanpa sensor",
    p3After: ". Ajukan pertanyaan yang dihindari chatbot lain.",
  },
  cta: {
    title: "Yang ini tidak bisa mereka matikan.",
    subtitle:
      "Kartu atau kripto, kredit masuk dalam hitungan detik. Model tanpa sensor dan mainstream berdampingan. Filter Anda, keputusan Anda.",
    chat: "Ajukan pertanyaan sungguhan",
    plans: "Pilih paket",
  },
};
