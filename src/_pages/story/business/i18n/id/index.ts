import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  meta: {
    title: "Pembukuan dan pengelolaan usaha dengan {{appName}}",
    category: "Perangkat lunak usaha",
    description:
      "Faktur, tagihan pemasok, pencocokan bank, akuntansi, pajak, CRM, kasir, stok, proyek dan data karyawan dalam satu paket next-vibe di server Anda sendiri.",
  },
  hero: {
    label: "Pembukuan dan pengelolaan usaha",
    title: "Tutup toko, waktunya istirahat",
    subtitle:
      "Toko sudah tutup, tapi faktur belum dikirim. Tagihan pemasok masih menumpuk, mutasi bank belum cocok, dan angka untuk laporan pajak belum terkumpul.",
    demo: "Jelajahi contoh usaha",
    start: "Lihat cara memulai",
  },
  launcher: {
    hint: "Ketuk aplikasi untuk langsung ke sana",
  },
  workflow: {
    title: "Dari penjualan sampai pembukuan",
    intro:
      "Semua aplikasi di peluncur di atas, dikelompokkan menurut pekerjaannya. Contohnya memakai layar asli dengan data bengkel mebel fiktif.",
    sample: "Data contoh · Hanya baca",
  },
  features: {
    contracts: {
      title: "Pantau batas waktu pemberitahuan",
      subline:
        "Kontrak pelanggan dan pemasok dengan tanggal berakhir, periode pemberitahuan, dan biaya bulanan.",
      body: "Buka kontrak dari daftar saat perlu memperpanjang atau mengakhirinya.",
      cta: "Lihat daftar kontrak",
    },
    payroll: {
      title: "Lihat gaji yang belum dibayar",
      subline:
        "Rekap penggajian yang diimpor menampilkan gaji bersih dan sisa pembayaran.",
      body: "Periksa setiap rekap dan catat pembayaran setelah dilakukan.",
      cta: "Lihat rekap penggajian",
    },
    invoices: {
      title: "Cek siapa belum bayar",
      subline:
        "Buat faktur pelanggan dan lihat pembayaran yang masih tertunda.",
      body: "Ubah penawaran menjadi faktur, lalu catat pembayaran begitu diterima. Daftar faktur memuat sisa tagihan dan tanggal jatuh tempo tiap pelanggan.",
      cta: "Lihat faktur yang belum lunas",
    },
    bills: {
      title: "Jangan lewatkan jatuh tempo",
      subline:
        "Lihat tagihan pemasok, tanggal jatuh tempo, dan sisa pembayaran dalam satu daftar.",
      body: "Catat tagihan pemasok dan setujui sebelum membukukannya. Sebelum transfer, cek berapa yang masih harus dibayar.",
      cta: "Periksa sisa tagihan pemasok",
    },
    bank: {
      title: "Cocokkan mutasi dengan tagihan",
      subline:
        "Hubungkan uang masuk dan keluar dengan faktur pelanggan dan tagihan pemasok.",
      body: "Impor rekening koran atau sinkronkan transaksi dari bank yang didukung. Periksa dokumen yang disarankan sebelum mengonfirmasi kecocokan.",
      cta: "Tinjau contoh mutasi bank",
    },
    reports: {
      title: "Lihat hasil bersih usaha",
      subline:
        "Periksa pendapatan, biaya, dan laba untuk periode yang dipilih.",
      body: "Laporan mengambil angka dari transaksi yang sudah dibukukan. Buka neraca atau laporan PPN saat menutup buku bulanan.",
      cta: "Baca laporan laba rugi",
    },
    crm: {
      title: "Hubungi pelanggan tepat waktu",
      subline:
        "Lihat penjualan yang sedang diupayakan dan kapan perlu menindaklanjutinya.",
      body: "Catat kebutuhan pelanggan dan perbarui tahap negosiasinya. Saat pelanggan siap, buat penawaran langsung dari catatan peluang penjualan.",
      cta: "Tinjau peluang penjualan",
    },
    pos: {
      title: "Temukan penjualan lewat struk",
      subline:
        "Catat barang dan pembayaran, lalu periksa penjualan yang sudah selesai.",
      body: "Buka sesi kasir dan masukkan barang ke pesanan. Sesudah pembayaran, cari penjualan di riwayat dengan nomor struk.",
      cta: "Lihat penjualan yang sudah selesai",
    },
    projects: {
      title: "Lihat ke mana jam kerja pergi",
      subline:
        "Setiap tugas menunjukkan siapa yang mengerjakan, tenggatnya, dan jam yang sudah tercatat dibanding rencana.",
      body: "Atur pekerjaan di papan tugas dan catat waktu sambil bekerja. Begitu pekerjaan selesai, tagih jam kerjanya langsung dari proyek.",
      cta: "Lihat daftar tugas",
    },
    employees: {
      title: "Seluruh tim dalam satu daftar",
      subline:
        "Jabatan, departemen, dan jenis kontrak setiap orang yang bekerja untuk Anda.",
      body: "Tambahkan karyawan, kelompokkan per departemen, dan setujui pengajuan cuti. Akses masuk hanya untuk yang benar-benar perlu.",
      cta: "Lihat daftar tim",
    },
    salesOrders: {
      title: "Sudah terjual, belum ditagih?",
      subline:
        "Setiap pesanan menunjukkan tanggal kirim dan apakah sudah difakturkan.",
      body: "Ubah penawaran yang disetujui menjadi pesanan, kirim barangnya, dan tagih apa yang sudah keluar. Tidak ada pengiriman yang lolos tanpa faktur.",
      cta: "Lihat pesanan terbuka",
    },
    contacts: {
      title: "Setiap pelanggan dan pemasok, cukup sekali",
      subline:
        "Satu daftar berisi alamat, NPWP, termin pembayaran, dan rekening bank.",
      body: "Pelanggan dan pemasok ada di daftar yang sama, jadi faktur penjualan dan tagihan pembelian selalu memakai data yang sama. Filter menampilkan salah satunya saja.",
      cta: "Lihat daftar kontak",
    },
    purchasing: {
      title: "Pesan ke pemasok, pantau pengiriman",
      subline:
        "Setiap pesanan pembelian menunjukkan pemasok, total, dan kapan barang tiba.",
      body: "Kirim pesanan, catat penerimaan barang, dan cocokkan tagihan pemasok. Sekali lihat, Anda tahu apa yang masih dalam perjalanan.",
      cta: "Lihat pesanan pembelian",
    },
    expenses: {
      title: "Struk masuk, uang kembali",
      subline:
        "Karyawan menyerahkan struk, Anda menyetujui, lalu pencatatan dan penggantian menyusul.",
      body: "Karyawan mengumpulkan struk menjadi satu klaim. Anda menyetujui atau menolak, mencatatnya, dan menandainya sudah diganti.",
      cta: "Lihat klaim biaya",
    },
    tax: {
      title: "SPT PPN, sudah terhitung",
      subline:
        "PPN keluaran, PPN masukan, dan jumlah yang harus dibayar, dari catatan yang sudah diposting.",
      body: "Pilih periode dan angkanya sudah siap. Negara dengan profil bawaan mendapat formulir resmi, negara lain ringkasan jelas per tarif.",
      cta: "Periksa angka PPN",
    },
    products: {
      title: "Satu daftar harga untuk semuanya",
      subline: "Produk, jasa, dan harganya, sama di faktur maupun kasir.",
      body: "Tetapkan harga sekali dan muncul di penawaran, faktur, dan kasir. Jasa seperti perakitan ditagih per jam.",
      cta: "Lihat produk",
    },
    inventory: {
      title: "Cek sisa stok sebelum berjanji",
      subline:
        "Stok ada, dipesan pelanggan, sedang dipesan, dan tersedia untuk tiap barang, dengan peringatan stok menipis.",
      body: "Stok bergerak saat barang diterima, dijual, atau dipindah. Barang di bawah titik pesan ulang langsung terlihat.",
      cta: "Lihat stok",
    },
    documents: {
      title: "Setiap dokumen di samping catatannya",
      subline:
        "Pesanan bertanda tangan, surat jalan, dan tagihan pemasok, tersimpan bersama catatan yang tepat.",
      body: "Lampirkan file ke pesanan, tagihan, atau kontak dan temukan lagi dalam satu daftar. Saat konsultan pajak meminta, filter per jenis catatan.",
      cta: "Lihat daftar file",
    },
    notifications: {
      title: "Pengingat sebelum tenggat",
      subline:
        "Pemberitahuan sebelum kontrak pelanggan berakhir atau masa pemberitahuan dimulai.",
      body: "Notifikasi mengumpulkan hal yang perlu perhatian Anda, yang belum dibaca di atas. Anda memutuskan tepat waktu, bukan terlambat.",
      cta: "Lihat notifikasi",
    },
    newsletter: {
      title: "Siapa yang menerima email Anda?",
      subline: "Lihat siapa saja yang berlangganan buletin perusahaan Anda.",
      body: "Sebelum menyiapkan kampanye, periksa jumlah penerima dan bahasa pilihan mereka.",
      cta: "Lihat daftar penerima",
    },
    support: {
      title: "Bantuan saat Anda buntu",
      subline: "Tanyakan ke tim kami dan ikuti tiketnya sampai selesai.",
      body: "Setiap pertanyaan menjadi tiket dengan riwayat lengkap. Anda langsung tahu kalau ada jawaban yang menunggu.",
      cta: "Lihat daftar tiket",
    },
    settings: {
      title: "Data perusahaan di satu tempat",
      subline:
        "Nama, nomor PPN, negara, mata uang, dan kontak yang dipakai dokumen Anda.",
      body: "Isi profil perusahaan sekali dan setiap faktur serta laporan memakainya. Anggota tim dan kolom kustom ada di aplikasi yang sama.",
      cta: "Lihat profil perusahaan",
    },
    chat: {
      title: "Tanya, tidak perlu klik",
      subline:
        "Tanyakan dengan kata-kata Anda dan AI menjalankan alat yang tepat untuk Anda.",
      body: "Di sini seseorang bertanya faktur mana yang belum dibayar dan mendapat daftar faktur yang asli. Pilih model populer, terbuka, atau tanpa sensor, dengan filter sesuai keinginan.",
      cta: "Lihat chat",
    },
  },
  groups: {
    sell: {
      label: "Penjualan",
      title: "Dapatkan order, terima bayaran",
      intro:
        "Pantau setiap peluang, simpan semua pelanggan di satu daftar kontak, dan ubah pesanan yang terkirim menjadi faktur.",
    },
    buy: {
      label: "Pembelian",
      title: "Pesan, terima, bayar",
      intro:
        "Kirim pesanan pembelian ke pemasok, catat tagihan mereka, dan ganti struk yang diserahkan karyawan.",
    },
    books: {
      label: "Uang dan pembukuan",
      title: "Angka siap untuk kantor pajak",
      intro:
        "Cocokkan pembayaran bank dengan faktur dan tagihan, baca laba rugi, dan periksa PPN dari catatan yang sama.",
    },
    shop: {
      label: "Toko dan stok",
      title: "Kasir dan stok yang selalu cocok",
      intro:
        "Catat penjualan di kasir, pakai satu daftar produk untuk toko dan faktur, dan lihat sisa barang di gudang.",
    },
    team: {
      label: "Tim dan proyek",
      title: "Atur pekerjaan, tim tetap tahu",
      intro:
        "Tugas dan jam per proyek, data karyawan beserta cuti, semua dokumen lampiran, dan pertanyaan pelanggan yang menunggu jawaban.",
    },
    workspace: {
      label: "Selalu siap",
      title: "Chat dan pengaturan sudah termasuk",
      intro:
        "Tanya model AI saat Anda buntu, dan atur profil, login, serta tagihan di satu tempat.",
    },
  },
  coverage: {
    title: "Ketersediaan menurut negara",
    tax: {
      title: "Profil pajak setempat",
      body: "Tersedia profil dengan aturan PPN dan format laporan setempat untuk {{countries}}. Negara lain memakai profil umum.",
    },
    einvoice: {
      title: "Faktur elektronik",
      body: "Ekspor XML berformat Peppol atau XRechnung. Pengiriman Peppol bisa diuji secara lokal. Pengiriman faktur sungguhan melalui jaringan Peppol memerlukan penyedia aktif.",
    },
    banks: {
      title: "Sambungan bank",
      body: "Enable Banking menampilkan bank berdasarkan negara dan jenis rekening. Periksa rekening usaha atau pribadi di menu sambungan. Jika banknya tidak ada, impor rekening koran.",
    },
  },
  start: {
    title: "Siapkan sistem untuk usaha Anda",
    intro:
      "Jalankan perangkat lunak usaha di server sendiri. Jika juga ingin memakai chat dan alat AI dari unbottled.ai, lihat paket kreditnya secara terpisah.",
    selfHostTitle: "Perangkat lunak di server sendiri",
    selfHostBody:
      "Tidak ada biaya lisensi untuk menjalankan perangkat lunak di server sendiri. Hosting dan layanan lain yang tersambung dapat dikenai biaya tersendiri.",
    selfHostCta: "Buka panduan pemasangan",
    plansTitle: "Paket AI opsional",
    plansBody:
      "Paket AI {{plan}} berharga {{price}} per bulan. Jumlah kredit dan pilihan penagihan tersedia di halaman harga.",
    plansCta: "Bandingkan paket AI",
  },
  help: {
    title: "Ada pertanyaan soal pemasangan?",
    body: "Beri tahu negara tempat usaha Anda berjalan serta faktur, rekening koran, atau laporan yang perlu Anda tangani.",
  },
  sample: {
    account: "Rekening usaha",
    sales: "Penjualan mebel",
    materials: "Bahan dan perlengkapan",
    stage: "Penawaran dikirim",
    opportunity: "Perabot ruang makan",
    terminal: "Kasir toko",
    project: "Showroom Casa Riva",
    taskTable: "Membuat meja makan kayu ek",
    taskDelivery: "Kirim dan pasang",
    carpenter: "Tukang kayu",
    shopAssistant: "Pramuniaga",
    workshop: "Bengkel",
    shop: "Toko",
    expenseTrip: "Pameran kayu, kereta dan hotel",
    expenseSupplies: "Lem dan amplas",
    productTable: "Meja makan kayu ek",
    productBench: "Bangku kayu ek",
    unitPiece: "buah",
    unitHour: "jam",
    stockBoards: "Papan kayu ek, 27 mm",
    warehouse: "Gudang bengkel",
    documentSigned: "Ditandatangani pelanggan",
    documentDelivery: "Surat jalan terlampir",
    notifyEndingTitle: "Kontrak servis Casa Riva segera berakhir",
    notifyEndingBody:
      "Berakhir pada 31 Januari. Perpanjang atau biarkan selesai.",
    notifyNoticeTitle: "Masa pemberitahuan Atelier Nora dimulai",
    notifyNoticeBody:
      "Batalkan sebelum 15 Januari jika tidak ingin diperpanjang.",
    ticketTitle: "Bagaimana cara menambah gudang kedua?",
    ticketReply:
      "Buka Inventaris, lalu Pengaturan dan Gudang, dan tambahkan yang baru di sana.",
    chatQuestion: "Faktur pelanggan mana yang masih terbuka?",
  },
};
