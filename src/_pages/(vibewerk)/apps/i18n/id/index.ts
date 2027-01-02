import type { translations as enTranslations } from "../en";

/** Each app: the question it answers, the answer in one line, three things. */
export const translations: typeof enTranslations = {
  title: "{{count}} aplikasi.\nDan masih ada tempat untuk punya Anda.",
  text: "Semuanya ada sejak hari pertama, tanpa biaya tambahan. Yang tidak perlu, matikan saja.",
  metaTitle: "Semua aplikasi {{name}}",
  metaDescription:
    "{{count}} aplikasi untuk faktur, pembukuan, pembelian, stok, proyek, dan karyawan. Semua termasuk, berapa pun jumlah orangnya.",
  pageTitle: "{{app}}: {{question}}",
  /** On the note or button that opens the app to use it. */
  open: "Coba sendiri",
  all: "Semua aplikasi",
  worksWith: "Tersambung dengan",
  duties: "Perlu diketahui",
  enquiry: "Kami tertarik dengan aplikasi {{app}}.",
  /** Takes the place of the texts below where a country has its own rules. */
  country: {
    accounting: {
      DE_HGB: {
        title: "Serahkan semuanya ke akuntan",
        text: "Satu unduhan dalam format DATEV, lengkap dengan jurnal dan dokumen. Sebelumnya Anda diberi tahu apa yang masih kurang.",
      },
    },
    tax: {
      DE_USTVA: {
        answer: "PPN langsung dari pembukuan Anda, lengkap dengan tenggatnya.",
        title: "Siapkan laporan PPN",
        text: "PPN dipungut, PPN dibayar, dan selisihnya. Plus file yang Anda unggah ke portal pajak Jerman.",
      },
      AT_UVA: {
        answer: "PPN langsung dari pembukuan Anda, lengkap dengan tenggatnya.",
        title: "Siapkan laporan UVA",
        text: "PPN dipungut, PPN dibayar, dan selisihnya, masing-masing dengan nomor kolom untuk FinanzOnline.",
      },
      SK_DPH: {
        answer: "PPN langsung dari pembukuan Anda, lengkap dengan tenggatnya.",
        title: "Siapkan laporan PPN",
        text: "PPN dipungut, PPN dibayar, dan selisihnya, baris demi baris seperti di formulir. Plus laporan kontrol sebagai file.",
      },
    },
  },
  /** The note on the page of an app that lies on no desk. */
  notes: {
    cancel: {
      text: "Kontrak teleponnya harus diputus.",
      done: "Pemutusan dicatat. Suratnya tinggal dikirim.",
    },
    cash: {
      text: "Roti Fajar Mekar bayar tunai.",
      done: "Pembayaran sudah dicatat.",
    },
    delivery: {
      text: "Kabelnya sudah datang. Tapi lengkap tidak?",
      done: "Yang datang sudah masuk stok.",
    },
    expense: {
      text: "Joko bayar solar pakai uang sendiri.",
      done: "Uang solar disetujui.",
    },
    handover: {
      text: "Akuntan sudah menunggu pembukuan.",
      done: "File untuk akuntan sudah siap.",
    },
    logHours: {
      text: "Joko 3 jam di rumah Bu Ratna. Belum dicatat.",
      done: "3 jam sudah dicatat.",
    },
    newNumber: {
      text: "Kabel Arunika ganti nomor: {{phone}}.",
      done: "Nomor baru tersimpan.",
    },
    nextCall: {
      text: "Toko Lembah Hijau menelepon. Sebelum lupa …",
      done: "Telepon sudah dicatat.",
    },
    payBill: {
      text: "Kabel Arunika sudah dibayar. Cuma bank yang tahu.",
      done: "Ditandai lunas.",
    },
    price: {
      text: "Harga stopkontak putih mau naik.",
      done: "Harga baru sudah dipasang.",
    },
    vatReturn: {
      text: "Kantor pajak menunggu laporan PPN.",
      done: "Berkas untuk ELSTER sudah siap.",
    },
  },
  items: {
    businessDocuments: {
      question: "Siapa yang belum bayar ke Anda?",
      answer:
        "Buat faktur, lihat siapa yang belum bayar, ingatkan dengan sopan.",
      things: {
        first: {
          title: "Lihat yang belum lunas",
          text: "Setiap faktur dengan jumlah, jatuh tempo, dan sisanya. Yang telat langsung kelihatan.",
        },
        second: {
          title: "Kirim pengingat yang sopan",
          text: "AI yang menulis. Anda baca, lalu bilang ya.",
        },
        third: {
          title: "Tahu yang sudah dibayar",
          text: "Begitu uang masuk, cocokkan dengan fakturnya. Bayar sebagian? Sisanya tetap terbuka.",
        },
      },
    },
    bills: {
      question: "Minggu ini harus bayar apa saja?",
      answer: "Semua tagihan pemasok, dari hari datang sampai hari dibayar.",
      things: {
        first: {
          title: "Tidak ada tagihan terlewat",
          text: "Setiap pemasok, jumlah, dan tanggal. Yang jatuh tempo berikutnya langsung kelihatan.",
        },
        second: {
          title: "Mulai dari pesanan",
          text: "Ubah pesanan pembelian jadi tagihan tanpa mengetik ulang. Kalau tidak cocok, kelihatan.",
        },
        third: {
          title: "Cocokkan pembayaran",
          text: "Setiap pembayaran ada tagihannya. Di sini kelihatan yang mana.",
        },
      },
    },
    bank: {
      question: "Uang itu untuk apa?",
      answer: "Mutasi bank di satu sisi, faktur di sisi lain. Di sini bertemu.",
      things: {
        first: {
          title: "Impor mutasi rekening",
          text: "Unggah file dari bank dan periksa baris demi baris. Yang tidak ada buktinya langsung menonjol.",
        },
        second: {
          title: "Cocokkan uang masuk",
          text: "Pelanggan baru bayar sebagian? Di fakturnya kelihatan sisanya.",
        },
        third: {
          title: "Jelaskan uang keluar",
          text: "Tagihan dari grosir dan pembayarannya. Dua-duanya kelihatan di sini.",
        },
      },
    },
    accounting: {
      question: "Akhirnya sisa berapa?",
      answer: "Pendapatan, biaya, dan laba, dari jurnal di pembukuan Anda.",
      things: {
        first: {
          title: "Lihat laba rugi",
          text: "Untuk periode yang Anda pilih. Pusat biaya menunjukkan uang lari ke mana.",
        },
        second: {
          title: "Cocokkan mutasi bank",
          text: "Telusuri mutasinya dan cocokkan. Pembukuan Anda beres.",
        },
        third: {
          title: "Serahkan semuanya ke akuntan",
          text: "Buku besar keluar sebagai file CSV. Setiap kuitansi menempel di tagihannya, jadi tidak ada yang perlu minta ke Anda.",
        },
      },
    },
    tax: {
      question: "Kantor pajak minta apa sekarang?",
      answer: "Pajak langsung dari pembukuan Anda, dijumlahkan per tarif.",
      things: {
        first: {
          title: "Jumlahkan pajaknya",
          text: "Pajak dipungut, pajak dibayar, dan selisihnya. Angkanya Anda salin ke SPT.",
        },
        second: {
          title: "Pajak dari faktur Anda",
          text: "Yang Anda tagihkan ke pelanggan sudah terhitung.",
        },
        third: {
          title: "Pajak dari tagihan pemasok",
          text: "Yang ditagihkan pemasok ke Anda juga.",
        },
      },
    },
    expenses: {
      question: "Solarnya dibayar siapa?",
      answer:
        "Pengeluaran, perjalanan dinas, dan buku jarak tempuh di satu tempat.",
      things: {
        first: {
          title: "Uang Anda kembali",
          text: "Solar, mata bor, parkir: serahkan kuitansi, disetujui, diganti.",
        },
        second: {
          title: "Lacak pembayaran kartu",
          text: "SPBU-nya ada di mutasi, tapi kuitansinya mana? Di sini kelihatan yang kurang.",
        },
        third: {
          title: "Lihat biaya ke mana",
          text: "Mobil, bahan, gaji: pembukuan memisahkannya.",
        },
      },
    },
    sales: {
      question: "Siapa yang belum jawab penawaran Anda?",
      answer:
        "Penawaran, pesanan, pengiriman, faktur: satu menyambung ke berikutnya.",
      things: {
        first: {
          title: "Tindak lanjuti penawaran",
          text: "Lihat siapa yang setuju, dan penawaran mana yang hampir habis masa berlakunya. Pelanggan bisa menyetujui langsung dari email.",
        },
        second: {
          title: "Tagih yang sudah dikirim",
          text: "Pesanan jadi faktur. Uang muka dipotong dari faktur akhir.",
        },
        third: {
          title: "Cek stok sebelum janji",
          text: "Lihat yang masih bebas dan yang sudah disisihkan untuk pesanan lain.",
        },
      },
    },
    crm: {
      question: "Hari ini harus telepon siapa?",
      answer:
        "Setiap calon pesanan dengan tahap, nilai, dan tanggal berikutnya.",
      things: {
        first: {
          title: "Tidak ada yang hilang",
          text: "Dari telepon pertama sampai jadi pesanan. Kelihatan juga berapa banyak pekerjaan yang akan datang.",
        },
        second: {
          title: "Pelanggan sudah dikenal",
          text: "Alamat dan syarat bayar tersimpan di kontak, jadi tidak perlu diketik lagi untuk penawaran.",
        },
        third: {
          title: "Catat langkah berikutnya",
          text: "Siapa yang menghubungi, dan kapan? Jadi tugas dengan nama dan tanggal.",
        },
      },
    },
    contacts: {
      question: "Pemasok yang itu namanya apa?",
      answer: "Pelanggan dan pemasok. Isi sekali, pakai di mana saja.",
      things: {
        first: {
          title: "Isi sekali",
          text: "Alamat, nomor pajak, dan rekening di satu tempat. Pelanggan dan pemasok punya daftar sendiri.",
        },
        second: {
          title: "Pilih saat memesan",
          text: "Penawaran dan pesanan memakai kontak yang sama, tidak perlu ketik dua kali.",
        },
        third: {
          title: "Sudah ada di faktur",
          text: "Nama dan alamat juga terisi di sana.",
        },
      },
    },
    messenger: {
      question: "Hari ini ada kabar apa?",
      answer: "Kabar dari semua aplikasi, dalam satu daftar.",
      things: {
        first: {
          title: "Tahu tepat waktu",
          text: "Kalau kontrak mau diperpanjang otomatis, Anda membacanya di sini sebelum tenggat lewat.",
        },
        second: {
          title: "Langsung ke kontraknya",
          text: "Sekali ketuk, sampai ke hal yang dibahas.",
        },
        third: {
          title: "Setujui pembayaran",
          text: "Kalau ada pembayaran menunggu persetujuan Anda, Anda dapat pesan.",
        },
      },
    },
    purchasing: {
      question: "Bahannya sudah dipesan belum?",
      answer: "Minta harga, pesan, terima barang, periksa tagihan.",
      things: {
        first: {
          title: "Pantau pesanan",
          text: "Setiap pesanan dengan pemasok, jumlah, dan tanggal kirim.",
        },
        second: {
          title: "Pesan sebelum kehabisan",
          text: "Kalau stok di bawah batas minimum, muncul di sini dengan jumlah, pemasok, dan harga.",
        },
        third: {
          title: "Jadikan tagihan",
          text: "Pesanan jadi tagihan pemasok. Tidak ada yang mengetik ulang.",
        },
      },
    },
    contracts: {
      question: "Kapan paling lambat memutus kontrak?",
      answer: "Setiap kontrak dengan masa berlaku, tenggat, dan biaya bulanan.",
      things: {
        first: {
          title: "Lihat tenggatnya",
          text: "Hari terakhir untuk memutus tertulis di kontraknya. Biaya per bulan juga.",
        },
        second: {
          title: "Diingatkan",
          text: "Anda dapat pesan sebelum tenggatnya lewat.",
        },
        third: {
          title: "Tagih biaya perawatan",
          text: "Kalau tiap bulan sama, tulis sekali. Setelah itu terkirim sebagai faktur berulang.",
        },
      },
    },
    inventory: {
      question: "Kabelnya masih cukup?",
      answer: "Yang ada, yang disisihkan, dan yang sedang dikirim.",
      things: {
        first: {
          title: "Tahu apa yang Anda punya",
          text: "Di gudang dan di mobil. Yang disisihkan untuk suatu pekerjaan tidak dihitung bebas.",
        },
        second: {
          title: "Pesan lagi tepat waktu",
          text: "Kalau ada yang menipis, muncul di sini dengan jumlah, pemasok, dan harga. Anda tinggal pesan.",
        },
        third: {
          title: "Tahu yang sedang dikirim",
          text: "Pesanan menunjukkan tanggal kirim. Begitu barang datang, masukkan ke stok.",
        },
      },
    },
    products: {
      question: "Itu harganya berapa ya?",
      answer: "Barang, jasa, dan harga, sama untuk semua orang.",
      things: {
        first: {
          title: "Pasang harga sekali",
          text: "Tarif per jam Anda ada tepat di sebelah stopkontak. Pelanggan tetap bisa punya daftar harga sendiri.",
        },
        second: {
          title: "Pakai di pesanan",
          text: "Pilih barang, isi jumlah. Harganya terisi sendiri.",
        },
        third: {
          title: "Lihat stoknya juga",
          text: "Untuk barang, kelihatan juga berapa yang ada di gudang.",
        },
      },
    },
    projects: {
      question: "Siapa mengerjakan apa, sampai kapan?",
      answer: "Tugas dengan nama, tanggal, dan jam yang sudah dikerjakan.",
      things: {
        first: {
          title: "Bagi pekerjaan",
          text: "Setiap tugas ada nama dan tanggal. Jam rencana dan jam terpakai berdampingan.",
        },
        second: {
          title: "Catat jam kerja",
          text: "Tim mengisi sendiri, bisa lewat ponsel. Orang kantor tidak perlu mengetik ulang catatan.",
        },
        third: {
          title: "Tagih jam kerja",
          text: "Jam yang belum ditagih jadi draf faktur. Anda periksa, lalu kirim.",
        },
      },
    },
    documents: {
      question: "Surat jalannya di mana?",
      answer: "Di tempatnya: bersama pesanan atau tagihannya.",
      things: {
        first: {
          title: "Cari berkas",
          text: "Ketik namanya, langsung ketemu, beserta catatan tempat berkas itu menempel.",
        },
        second: {
          title: "Simpan bukti bersama tagihan",
          text: "Surat jalan menempel di tagihannya.",
        },
        third: {
          title: "Arsipkan yang sudah diteken",
          text: "Konfirmasi pesanan yang sudah ditandatangani menempel di pesanan, bukan di dinding.",
        },
      },
    },
    hr: {
      question: "Senin siapa saja yang masuk?",
      answer:
        "Cuti, hari kuliah, pengajuan baru: kelihatan siapa yang tidak masuk.",
      things: {
        first: {
          title: "Setujui cuti",
          text: "Ada yang mengajukan, Anda setujui. Sebelum menyusun jadwal, Anda tahu siapa yang tidak ada.",
        },
        second: {
          title: "Kenal tim Anda",
          text: "Jabatan, bagian, dan tanggal masuk dalam satu daftar. Anda yang menentukan siapa dapat akun.",
        },
        third: {
          title: "Lihat gajinya juga",
          text: "Impor hasil hitungan dari bagian penggajian. Gaji kotor, bersih, dan yang belum dibayar, per bulan.",
        },
      },
    },
    payroll: {
      question: "Tim Anda sebulan habis berapa?",
      answer: "Hitungan dari bagian penggajian, dan yang masih harus dibayar.",
      things: {
        first: {
          title: "Impor data gaji",
          text: "Unggah file dari bagian penggajian, tidak perlu diketik. Menghitung gaji tetap tugas mereka.",
        },
        second: {
          title: "Gaji di samping biaya lain",
          text: "Di laporan laba rugi, letaknya tepat di bawah bahan.",
        },
        third: {
          title: "Tahu siapa ada di tim",
          text: "Siapa yang baru masuk dan siapa yang keluar: ada di daftar karyawan.",
        },
      },
    },
    aiChat: {
      question: "Yang itu tadi di mana ya?",
      answer:
        "Tanya saja. AI mencari di aplikasi Anda, menjawab, dan mengerjakan yang Anda setujui.",
      things: {
        first: {
          title: "Tinggal tanya",
          text: "Tulis seperti Anda bicara. AI mencarinya dan menunjukkan dari mana jawabannya.",
        },
        second: {
          title: "Keputusan tetap di Anda",
          text: "Anda tentukan kapan AI harus bertanya dulu. Di sini ia menunggu persetujuan Anda. Silakan coba.",
        },
        third: {
          title: "Tiap pagi, yang jatuh tempo",
          text: "Pekerjaan yang berulang jalan sesuai jadwal, sekalipun tidak ada yang ingat.",
        },
      },
    },
  },
};
