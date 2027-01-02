import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  meta: {
    title:
      "{{name}}: satu program untuk seluruh usaha. Yang kurang, dibuatkan AI.",
    description:
      "{{count}} aplikasi untuk faktur, pembelian, stok, proyek, dan karyawan. Perlu yang lain? Jelaskan dalam satu kalimat, AI membuatnya. Satu harga untuk seluruh tim.",
    category: "Software untuk usaha dan kantor pemerintah",
  },
  nav: {
    label: "Menu utama",
    apps: "Aplikasi",
    industries: "Bidang",
    prices: "Harga",
    contact: "Minta penawaran",
    /** The same on a phone, where the whole menu shares one line: 9 letters at most. */
    contactShort: "Tanya",
    home: "Halaman depan",
    toContent: "Langsung ke isi",
    account: "Akun Anda",
  },
  hero: {
    title: "Pulang kerja,\nmeja sudah bersih.",
    text: "Vibewerk itu satu program untuk seluruh usaha: faktur, jam kerja, stok, karyawan. Silakan, ambil satu catatan.",
    action: "Minta penawaran",
    price: "Satu harga untuk satu tim, bukan per orang",
  },
  /** An evening at the sample company. Each note opens the real app. */
  desk: {
    left: "Tinggal {{count}} catatan.",
    lastOne: "Tinggal satu.",
    clear: "Beres semua.",
    evening: "Saatnya pulang.",
    again: "Taruh lagi catatannya",
    back: "Kembalikan catatan",
    /** The button that ends a finished job, and the note with it. */
    away: "Singkirkan catatan",
    yours: "Di meja Anda ada apa?",
    write: "Tulis di sini.",
    send: "Minta penawaran untuk ini",
    /** What lies on the desk of each company, the easiest first. */
    companies: {
      /** The evening on the start page. It is the trade company too. */
      start: {
        sample:
          "Suatu sore di Wijaya Listrik Terang, tim 12 orang. Semua datanya contoh.",
        notes: {
          reminder: {
            text: "Praktik dr. Hartono belum juga bayar.",
            done: "Pengingat sudah terkirim.",
          },
          payment: {
            text: "Kenanga Teduh sudah transfer. Tapi faktur yang mana?",
            done: "Pembayaran sudah dicocokkan.",
          },
          cable: {
            text: "Kabel sudah mau habis.",
            done: "Draf pesanan siap. Tinggal dikirim.",
          },
          leave: {
            text: "Sari mau minta cuti.",
            done: "Sari sudah dapat jawaban.",
          },
        },
      },
      trade: {
        sample:
          "Suatu sore di Wijaya Listrik Terang, tim 12 orang. Semua datanya contoh.",
        notes: {
          signOff: {
            text: "Hotel Mahkota sudah setuju lampu lorongnya.",
            done: "Serah terima sudah dicentang.",
          },
          extra: {
            text: "Bu Ratna mau tambah satu charger lagi.",
            done: "Penawaran tambahan sudah terkirim.",
          },
          hours: {
            text: "15 jam kerja belum masuk faktur mana pun.",
            done: "Draf faktur sudah siap.",
          },
          quoteToInvoice: {
            text: "Charger di Lintang Timur sudah jalan. Belum ditagih.",
            done: "Faktur sudah terkirim.",
          },
        },
      },
      townHall: {
        sample:
          "Suatu sore di Kantor Desa Sumber Asri, 12 orang. Semua datanya contoh.",
        notes: {
          quoteToInvoice: {
            text: "Sanggar musik sudah pentas. Belum ditagih.",
            done: "Faktur sudah terkirim.",
          },
          payment: {
            text: "Kenanga Teduh sudah transfer. Tapi untuk apa?",
            done: "Pembayaran sudah dicocokkan.",
          },
          cable: {
            text: "Kaporit sudah mau habis.",
            done: "Draf pesanan siap. Tinggal dikirim.",
          },
          key: {
            text: "Kunci aula masih dibawa sanggar musik.",
            done: "Kunci sudah tergantung lagi di tempatnya.",
          },
        },
      },
      office: {
        sample:
          "Suatu sore di Studio Rancang Pranata, tim 12 orang. Semua datanya contoh.",
        notes: {
          reminder: {
            text: "Praktik dr. Hartono belum juga bayar.",
            done: "Pengingat sudah terkirim.",
          },
          quoteToInvoice: {
            text: "Surveinya sudah selesai. Belum ditagih.",
            done: "Faktur sudah terkirim.",
          },
          cable: {
            text: "Kertas fotokopi sudah mau habis.",
            done: "Draf pesanan siap. Tinggal dikirim.",
          },
          cancel: {
            text: "Putus telepon sekarang, atau bayar setahun lagi.",
            done: "Pemutusan dicatat. Suratnya tinggal dikirim.",
          },
        },
      },
      security: {
        sample:
          "Suatu sore di Benteng Siber Nusa, tim 12 orang. Semua datanya contoh.",
        notes: {
          quoteToInvoice: {
            text: "Uji di Lintang Timur sudah beres. Belum ditagih.",
            done: "Faktur sudah terkirim.",
          },
          payment: {
            text: "Kenanga Teduh sudah transfer. Tapi faktur yang mana?",
            done: "Pembayaran sudah dicocokkan.",
          },
          cable: {
            text: "Kabel jaringan sudah menipis.",
            done: "Draf pesanan siap. Tinggal dikirim.",
          },
          finding: {
            text: "Akun admin yang lama belum juga dikunci.",
            done: "Pengingat ke Eko Prasetyo sudah terkirim.",
          },
        },
      },
    },
  },
  wall: {
    title: "{{count}} aplikasi siap pakai.\nBerikutnya punya Anda.",
    text: "Semua sudah termasuk harga. Yang tidak perlu, matikan saja.",
    yours: { name: "Aplikasi Anda", question: "Apa yang masih kurang?" },
  },
  day: {
    letter: "Ini pengingatnya:",
    approve: "Sudah pas, kirim",
    decline: "Jangan dikirim",
  },
  jobs: {
    names: {
      money: "Uang",
      customers: "Pelanggan",
      stock: "Stok dan pembelian",
      people: "Karyawan",
      projects: "Proyek dan kantor",
    },
    all: "Lihat semua {{count}} aplikasi",
  },
  sample: {
    note: "Data contoh",
    scheduleQuestion: "Apa yang Anda kerjakan tiap hari tanpa disuruh?",
    scheduleAnswer:
      "Setiap pagi jam 7 saya cek tugas Anda yang belum selesai. Pengecekan pagi ini sudah jalan.",
    schedule: "Tugas belum selesai, tiap pagi",
    contractQuestion: "Kapan paling lambat memutus kontrak telepon?",
    contractAnswer: "{{date}}. Lewat itu, kontraknya diperpanjang.",
    invoiceQuestion: "Faktur mana yang belum dibayar?",
    invoiceAnswer:
      "Satu sudah lewat jatuh tempo: {{invoice}}, {{customer}}, {{amount}}. Yang lain masih ada waktu.",
  },
  yours: {
    get: "AI yang membuat",
  },
  talk: {
    message: "{{customer}} belum bayar. Kirim pengingat yang sopan.",
    confirmed: "Pengingat ke {{customer}} sudah terkirim, fakturnya terlampir.",
    again: "Coba lagi",
    reminder:
      "Dengan hormat,\n\nfaktur kami {{invoice}} sebesar {{amount}} jatuh tempo pada {{due}}. Mungkin terlewat. Mohon dibayarkan paling lambat {{until}}.\n\nHormat kami\n{{company}}",
    denied: "Baik, tidak ada yang saya kirim.",
    finding: {
      message: "Ingatkan {{name}} soal akun administrator.",
      letter:
        "Halo {{name}},\n\nsatu hal dari laporan audit masih terbuka: {{task}}. Batasnya {{due}}. Bisa selesai sebelum itu?",
      confirmed: "Pengingat ke {{name}} sudah terkirim.",
    },
  },
  tools: {
    tag: "Contoh",
    save: "Simpan",
    note: "Silakan dicoba. Isian Anda hilang saat halaman dimuat ulang.",
    added: "Tersimpan. Sudah masuk daftar.",
    pickDay: "Pilih hari",
    saved: "Tersimpan.",
    failed: "Tidak berhasil.",
    keys: {
      list: "Kunci yang dipinjam",
      until: "kembali {{date}}",
      paid: "jaminan {{amount}}",
      entries: {
        first: { key: "Kantor desa, pintu samping" },
        second: { key: "Ruang pemuda", holder: "Sanggar musik" },
      },
      title: "Catat peminjaman kunci",
      key: "Kunci",
      holder: "Dipegang siapa",
      back: "Kembali tanggal",
      deposit: "Uang jaminan",
      sample: { key: "Gedung olahraga", holder: "Klub olahraga" },
    },
    siteReport: {
      list: "Laporan minggu ini",
      worked: "{{hours}} jam",
      missing: "belum: {{what}}",
      entries: {
        first: {
          site: "Penginapan Kenanga Teduh",
          material: "6 stopkontak",
          open: "dua bingkai",
        },
        second: {
          site: "Lintang Timur Motor",
          material: "8 lampu LED",
          open: "serah terima",
        },
      },
      title: "Laporan harian",
      site: "Lokasi",
      hours: "Jam",
      material: "Bahan terpasang",
      open: "Yang belum",
      sample: {
        site: "Keluarga Kusuma",
        material: "12 m kabel",
        open: "tutupnya",
      },
    },
    calls: {
      list: "Telepon yang harus dibalas",
      returns: "{{name}} yang menelepon balik",
      until: "paling lambat {{date}}",
      entries: {
        first: { about: "Tanya soal faktur" },
        second: { about: "Mau geser jadwal" },
      },
      title: "Catat telepon",
      caller: "Siapa yang menelepon",
      about: "Soal apa",
      who: "Siapa menelepon balik",
      due: "Balas sebelum",
      sample: { about: "Minta penawaran" },
    },
    snags: {
      list: "Kekurangan sebelum serah terima",
      until: "paling lambat {{date}}",
      entries: {
        first: { room: "Dapur", what: "Tutup sakelar" },
        second: { room: "Gudang bawah", what: "Label di kotak sekring" },
      },
      title: "Catat kekurangan",
      room: "Ruangan",
      what: "Apa yang kurang",
      who: "Siapa yang bereskan",
      due: "Selesai tanggal",
      sample: { room: "Lorong atas", what: "Alarm asap" },
    },
    weakness: {
      list: "Celah keamanan terbuka",
      until: "tutup sebelum {{date}}",
      entries: {
        first: {
          system: "Layanan direktori",
          what: "Akun administrator lama",
        },
        second: { system: "Server web", what: "Sertifikat hampir habis" },
      },
      title: "Catat celah keamanan",
      system: "Sistem",
      severity: "Tingkat bahaya",
      what: "Uraian",
      due: "Tutup sebelum",
      levels: { high: "Tinggi", medium: "Sedang", low: "Rendah" },
      sample: { system: "Server email", what: "Port terbuka" },
    },
  },
  /** For the one who runs the servers. */
  technology: {
    metaTitle: "Teknologi di balik {{name}}",
    title: "Untuk tim IT Anda.",
    text: "Apa jalan di mana, apa yang keluar dari kantor, dan bagaimana Anda bisa berhenti.",
    source: "Baca kode sumbernya di GitHub",
    drawing: {
      server: "Server Anda",
      stays: {
        database: "Basis data: semua catatan, semua pelanggan",
        files: "Semua berkas dan kuitansi",
        access: "Akun, hak akses, dan persetujuan",
      },
      asks: "Hanya kalau Anda memakai AI",
      provider: "Penyedia AI",
      gets: "Untuk menjawab, ia menerima:",
      leaves: {
        question: "Pertanyaan Anda",
        read: "Yang dibaca AI di aplikasi Anda",
      },
    },
    items: {
      server: {
        title: "Server",
        text: "Setiap usaha mendapat server sendiri dengan basis data sendiri. Program berjalan di sana dalam Docker dengan PostgreSQL. Servernya kami sediakan di Jerman, atau pakai server Anda.",
      },
      models: {
        title: "Apa yang dikirim ke AI",
        text: "Model berjalan di penyedianya masing-masing. Penyedia melihat pertanyaan dan data yang dibaca AI untuk menjawabnya. Anda yang memilih model mana yang boleh dipakai.",
      },
      rights: {
        title: "Hak akses",
        text: "Anda yang menentukan siapa boleh apa. AI tidak pernah bisa lebih dari orang yang bertanya kepadanya.",
      },
      ask: {
        title: "Persetujuan",
        text: "Untuk tiap tindakan, Anda tentukan apakah AI harus bertanya dulu.",
      },
      budgets: {
        title: "Anggaran",
        text: "Pasang batas per hari, minggu, atau bulan: satu untuk semua, atau per orang.",
      },
      export: {
        title: "Software lain",
        text: "Apa pun yang bisa dilakukan di program ini bisa juga dilakukan software lain lewat API. Toko online Anda, misalnya, bisa memasukkan pesanan. Sambungannya kami buat dalam jam pemasangan Anda.",
      },
      exit: {
        title: "Kalau berhenti",
        text: "Anda menerima basis data dan semua berkas. Kode sumbernya terbuka (GPL-3.0 untuk inti, MIT untuk sisanya) dengan nama next-vibe. Dengan dua hal itu, sistem bisa Anda jalankan tanpa kami.",
      },
      contract: {
        title: "Pemrosesan data",
        text: "Sebelum menerima data apa pun dari Anda, kami menandatangani perjanjian pemrosesan data dengan Anda.",
      },
    },
  },
  duties: {
    title: "{{country}}: yang sudah bisa, yang belum.",
    general: "Pajak, e-faktur,\ndan pindah data.",
    states: { full: "Bisa", partly: "Sebagian" },
    /** Under the title: which country the answers are for. */
    country: {
      own: "Keadaan saat ini. Negara: {{country}}.",
      general:
        "Aturan pajak negara Anda belum tersedia. Yang di bawah ini sudah bisa.",
      other:
        "{{country}}: aturan pajak Anda belum tersedia. Yang tampil di sini berlaku untuk {{shown}}.",
      open: "Pilih negara Anda di atas untuk melihat apa yang bisa di sana.",
      list: "Yang sudah tersedia: {{countries}}.",
    },
    items: {
      eInvoice: {
        DE: {
          title: "E-faktur",
          text: "Anda bisa mengirim dan membaca ZUGFeRD dan XRechnung. Yang belum ada hanya pengiriman lewat Peppol.",
        },
        AT: {
          title: "E-faktur",
          text: "Anda bisa membuat dan membaca file ZUGFeRD dan Peppol. Untuk sekarang, file-nya Anda teruskan sendiri.",
        },
        SK: {
          title: "eFaktúra",
          text: "Di Slowakia ini wajib mulai {{from}}. {{name}} membuat dan membaca file-nya. Pengirimannya harus lewat layanan bersertifikat.",
        },
        XX: {
          title: "E-faktur",
          text: "Anda bisa membuat dan membaca file Factur-X dan Peppol. Kalau negara Anda punya portal sendiri, faktur Anda laporkan sendiri di sana.",
        },
        PL: {
          title: "E-faktur",
          text: "Anda bisa membuat dan membaca file Factur-X dan Peppol. {{name}} belum melapor ke KSeF.",
        },
        IT: {
          title: "E-faktur",
          text: "Anda bisa membuat dan membaca file Factur-X dan Peppol. {{name}} belum mengirim ke SdI.",
        },
        GLOBAL: {
          title: "E-faktur",
          text: "Anda bisa membuat dan membaca file Factur-X dan Peppol. Untuk sekarang, file-nya Anda teruskan sendiri.",
        },
      },
      books: {
        DE_HGB: {
          title: "DATEV",
          text: "Akuntan Anda menerima jurnal dan dokumen dalam format DATEV, untuk SKR03 atau SKR04. Jurnal penutup dari mereka masuk kembali lewat file.",
        },
        AT_UGB: {
          title: "Pembukuan",
          text: "Akun, neraca, dan laba rugi mengikuti UGB Austria. Akuntan Anda menerima buku besar sebagai file CSV, bukan format BMD.",
        },
        SK_MUJ: {
          title: "Pembukuan",
          text: "Bagan akun Slowakia dan tutup buku untuk usaha kecil sudah tersedia. Periksa tutup buku pertama bersama akuntan Anda.",
        },
        IFRS: {
          title: "Pembukuan",
          text: "Anda mulai dari bagan akun umum lalu menyesuaikannya. Bagan akun resmi negara Anda belum tersedia.",
        },
        GLOBAL: {
          title: "Pembukuan",
          text: "Anda mulai dari bagan akun umum lalu menyesuaikannya. Bagan akun nasional tersedia untuk: {{countries}}.",
        },
      },
      vat: {
        DE_USTVA: {
          title: "ELSTER",
          text: "{{name}} menghitung laporan PPN Jerman Anda dan menyiapkan file untuk Mein ELSTER. Pengirimannya Anda lakukan sendiri di sana.",
        },
        AT_UVA: {
          title: "Laporan PPN (UVA)",
          text: "{{name}} menghitung setiap kolom formulir U30. Angkanya Anda ketik sendiri di FinanzOnline.",
        },
        SK_DPH: {
          title: "Laporan PPN (DPH)",
          text: "{{name}} menghitung laporan PPN Anda baris demi baris. Laporan kontrol tersedia sebagai file. Keduanya Anda kirim sendiri.",
        },
        GENERIC: {
          title: "Laporan pajak",
          text: "Anda isi tarif pajaknya, {{name}} menjumlahkan pajaknya. Angkanya Anda salin sendiri ke SPT.",
        },
      },
      audit: {
        GDPDU: {
          title: "GoBD",
          text: "Faktur yang sudah terbit tidak bisa diubah siapa pun. Untuk pemeriksaan pajak, Anda ekspor data satu tahun penuh. Kami tidak punya sertifikat audit.",
        },
        NONE: {
          title: "Pemeriksaan pajak",
          text: "Faktur yang sudah terbit tidak bisa diubah siapa pun. Untuk pemeriksaan, buku besar diserahkan sebagai file CSV, bukan format khusus kantor pajak.",
        },
      },
      people: {
        RATES: {
          title: "Gaji dan perjalanan dinas",
          text: "Gaji dihitung oleh bagian penggajian Anda, hasilnya Anda impor. {{name}} tahu uang harian dan tarif per kilometer negara Anda.",
        },
        NO_RATES: {
          title: "Gaji dan perjalanan dinas",
          text: "Gaji dihitung oleh bagian penggajian Anda, hasilnya Anda impor. Untuk perjalanan, Anda isi biaya yang benar-benar keluar.",
        },
      },
      move: {
        DE: {
          title: "Memindahkan data",
          text: "Pelanggan, pemasok, dan barang dipindahkan dari lexoffice, sevdesk, atau Excel. Anda melihat setiap baris sebelum disimpan.",
        },
        AT: {
          title: "Memindahkan data",
          text: "Pelanggan, pemasok, dan barang dipindahkan dari sevdesk atau Excel. Anda melihat setiap baris sebelum disimpan.",
        },
        SK: {
          title: "Memindahkan data",
          text: "Pelanggan dan barang dipindahkan dari Excel, faktur pemasok dari POHODA. Anda melihat setiap baris sebelum disimpan.",
        },
        XX: {
          title: "Memindahkan data",
          text: "Pelanggan, pemasok, dan barang dipindahkan dari daftar Excel atau CSV. Anda melihat setiap baris sebelum disimpan.",
        },
      },
    },
    /** Goes on behind the text about wages and travel. */
    holidays: {
      KNOWN: "Hari libur nasional sudah terisi.",
      NONE: "Hari libur nasional Anda isi sendiri.",
    },
  },
  wish: {
    /** What people ask for. Each part in brackets becomes a field, in this order. */
    examples: {
      siteReport: {
        sentence:
          "Tiap sore saya mau tim saya mengisi [tadi di mana], [berapa lama], dan [apa yang dipasang].",
        question: "Apakah mereka juga mencatat yang belum selesai?",
      },
      snags: {
        sentence:
          "Sebelum serah terima, saya mau semua kekurangan di satu daftar: [ruangan mana], [apa yang kurang], dan [siapa yang bereskan].",
        question: "Perlu tanggal untuk tiap kekurangan?",
      },
      keys: {
        sentence:
          "Saya mau tahu [kunci mana] yang keluar, [siapa yang pegang], dan [kapan kembali].",
        question: "Uang jaminannya saya catat juga?",
      },
      calls: {
        sentence:
          "Untuk tiap telepon saya mau tahu [dari siapa], [soal apa], dan [siapa telepon balik].",
        question: "Perlu saya tambah batas waktu telepon balik?",
      },
      weakness: {
        sentence:
          "Untuk tiap celah keamanan saya mau tahu [sistem mana], [seberapa parah], dan [apa persisnya yang salah].",
        question: "Perlu saya beri tenggat untuk masing-masing?",
      },
    },
    title: "Satu kalimat.\nSatu aplikasi lagi.",
    text: "Tulis apa yang kurang. AI membuatnya. Anda mencobanya.",
    asks: "AI mau bertanya",
    yes: "Ya",
    no: "Tidak",
    added: "Sudah ditambahkan.",
    left: "Baik, tidak dipakai.",
    sample: "Contoh siap pakai",
    own: "Tulis kalimat sendiri",
    how: "Pemasangan sudah termasuk {{hours}} jam untuk ini. Setelah itu {{price}} per jam, dan hanya kalau Anda memintanya.",
  },
  job: {
    title: "Cukup ketik sekali.",
    text: "Lintang Timur Motor setuju dengan penawaran. Penawaran jadi pesanan, pesanan jadi faktur. Begitu uang masuk, Anda unggah file dari bank, dan program tahu itu pembayaran untuk apa.",
    label: "Satu pekerjaan, dari penawaran sampai uang masuk",
    steps: {
      quote: "Penawaran",
      order: "Pesanan",
      invoice: "Faktur",
      bank: "Uang",
    },
    /** Where the sale stands, above each of the four screens. */
    state: {
      accepted: "Disetujui",
      toInvoice: "Sudah dikirim, belum ditagih",
      invoiced: "Sudah dikirim dan ditagih",
      noInvoice: "Belum ada yang membuat",
      sent: "{{number}} sudah terkirim",
      noMoney: "Fakturnya dulu",
      arrived: "Uang sudah masuk. Cocokkan?",
      matched: "Lunas dan cocok",
    },
    open: "Kirim fakturnya sendiri",
    openBank: "Cocokkan uangnya sendiri",
    see: "Lihat fakturnya",
    sent: "Faktur sudah terkirim.",
    next: "Lihat di halaman",
  },
  cost: {
    amount: "per bulan.\nUntuk semua orang.",
    text: "Ditambah {{setup}}, sekali saja, untuk pemasangan. AI dibayar sesuai pemakaian: tim {{people}} orang kira-kira {{low}} sampai {{high}} per bulan, tidak pernah melebihi anggaran Anda. Harga belum termasuk PPN. Bisa berhenti kapan saja, berlaku di akhir bulan.",
    ai: "Ditambah AI sesuai pemakaian, tidak pernah melebihi anggaran Anda. Tim {{people}} orang kira-kira {{low}} sampai {{high}} per bulan.",
    term: "Bisa berhenti kapan saja, per akhir bulan",
    exit: {
      server: {
        title: "Server sendiri",
        text: "Usaha Anda punya server dan basis data sendiri. Datanya milik Anda.",
      },
      word: {
        title: "Keputusan tetap di tangan Anda",
        text: "Anda tentukan apa yang harus ditanyakan AI dulu. Dan AI tidak pernah menampilkan apa yang tidak boleh dilihat orang itu.",
      },
      source: {
        title: "Kode sumbernya terbuka",
        text: "Kalau suatu saat kami tutup, program Anda tetap jalan. Perusahaan IT mana pun bisa mengambil alih.",
      },
    },
    includes: {
      install: {
        title: "Sistem Anda sendiri",
        text: "Terpasang dan siap, di server kami atau di server Anda.",
      },
      access: {
        title: "Akun untuk tim Anda",
        text: "Tiap orang punya akun sendiri dan hanya melihat yang semestinya.",
      },
      hours: {
        title: "{{hours}} jam tenaga kami",
        text: "Misalnya untuk memindahkan data atau membuat aplikasi pertama Anda. Setelah itu {{price}} per jam belum termasuk PPN, dan hanya kalau Anda memintanya.",
      },
    },
    all: "Lihat semua harga",
  },
  prices: {
    metaTitle: "Harga {{name}}",
    text: "Tiga orang atau tiga puluh, satu aplikasi atau semua {{count}}: harganya sama.",
    start: "Mulai dengan {{price}}.\nIni yang Anda dapat:",
    terms:
      "Belum termasuk PPN, di server kami. Bisa berhenti kapan saja, berlaku di akhir bulan.",
    perMonthNet: "per bulan, belum PPN",
    cloud: {
      name: "Di server kami",
      text: "Server khusus untuk usaha Anda. Kami memasangnya bersama Anda secara langsung. Hosting, pembaruan, dan perawatan sudah termasuk.",
    },
    server: {
      name: "Di server Anda",
      text: "Semuanya berjalan di gedung Anda. Kami yang memasang dan merawat. Hanya yang dibutuhkan AI untuk menjawab yang dikirim ke penyedia model.",
      cta: "Minta penawaran",
      enquiry: "Kami ingin menjalankan {{name}} di server kami sendiri.",
    },
    self: {
      text: "Punya orang IT sendiri? Software di balik {{name}} terbuka, jadi bisa juga Anda pasang dan jalankan sendiri, gratis.",
      cta: "Selengkapnya soal teknologi",
    },
    setup: "Pemasangan, sekali saja",
    safety: {
      title: "Bagaimana kalau …",
      items: {
        backup: {
          title: "servernya mati?",
          text: "Kalau server kami, kami hidupkan lagi tanpa biaya tambahan. Data Anda dipulihkan dari cadangan. Seberapa sering dicadangkan dan di mana disimpan tertulis di penawaran Anda. Sebelum mulai, kami pulihkan satu cadangan sebagai bukti.",
        },
        help: {
          title: "ada yang tidak jalan?",
          text: "Kirim email, kami bereskan. Kami tidak punya layanan telepon.",
        },
        leave: {
          title: "Anda mau berhenti?",
          text: "Kirim email, langganan selesai di akhir bulan. Mau datanya? Anda dapat semuanya: basis data dan semua berkas. Salinannya kami simpan 90 hari, lalu kami hapus.",
        },
        gone: {
          title: "{{name}} tutup?",
          text: "Kode sumbernya terbuka dan datanya milik Anda. Perusahaan IT mana pun bisa terus menjalankan programnya untuk Anda.",
        },
      },
    },
    detailsTitle: "Ada lagi soal harga?",
    details: {
      usage: {
        title: "Berapa biaya AI-nya?",
        text: "Misalkan {{people}} orang masing-masing bertanya {{questions}} kali sehari, {{days}} hari kerja sebulan. Dengan {{small}}, sekitar {{low}} per bulan. Dengan {{large}}, sekitar {{high}}. Keduanya belum termasuk PPN, dan tidak pernah melebihi anggaran yang Anda tetapkan.",
      },
      pay: {
        title: "Bagaimana membayarnya?",
        text: "Kami kirim faktur tiap bulan. Bayar lewat transfer bank atau kartu. Bulan pertama dihitung sejak sistem Anda siap.",
      },
      who: {
        title: "Siapa yang bisa berlangganan?",
        text: "Badan usaha dan kantor pemerintah. Kami tidak menjual ke perorangan.",
      },
    },
  },
  contact: {
    /** What the page was about decides what it asks at the end. */
    about: {
      desk: {
        title: "Apa yang masih menumpuk di meja Anda?",
        text: "Satu kalimat saja cukup. Kami balas paling lambat hari kerja berikutnya.",
      },
      prices: {
        title: "Apa yang Anda butuhkan?",
        text: "Satu kalimat saja cukup. Kami balas paling lambat hari kerja berikutnya.",
      },
      technology: {
        title: "Masih ada yang mau ditanyakan?",
        text: "Tanyakan ke kami, atau teruskan dulu ke tim IT Anda. Kami balas paling lambat hari kerja berikutnya.",
      },
    },
    direct: "Lebih suka lewat email?",
    reads: "Pesan Anda dibaca oleh pemilik dan Thea, asisten AI kami.",
    plain: "Saya tertarik dengan {{name}}. Mohon hubungi saya.",
    fields: {
      message: "Kalimat Anda (boleh kosong)",
      name: "Nama Anda",
      email: "Alamat email Anda",
    },
    problems: {
      message: "Teksnya terlalu panjang. Mohon dipersingkat.",
      name: "Mohon isi nama Anda.",
      email: "Mohon isi alamat email yang benar supaya kami bisa membalas.",
    },
    send: "Kirim pertanyaan",
    failed:
      "Pesan Anda tidak terkirim. Silakan coba lagi, atau tulis ke alamat di informasi hukum.",
    sent: {
      title: "Terima kasih. Sudah kami terima.",
      text: "Kami akan membalas lewat email paling lambat hari kerja berikutnya.",
    },
  },
  footer: {
    imprint: "Informasi hukum",
    privacy: "Privasi",
    technology: "Teknologi",
  },
  missing: {
    metaTitle: "Halaman tidak ditemukan",
    title: "Halaman ini\ntidak ada.",
    text: "Mungkin sudah pindah. Semua aplikasi dan harga kami ada di sini:",
  },
  imprint: {
    title: "Informasi hukum",
    description: "Siapa yang menjalankan {{name}}, dan cara menghubungi kami.",
    provider: "Penyedia",
    contact: "Kontak",
    responsible: "Penanggung jawab isi",
  },
  privacy: {
    title: "Privasi",
    description: "Data apa yang diproses situs web ini, dan mengapa.",
    controller: {
      title: "Pengendali data",
    },
    visit: {
      title: "Saat Anda mengunjungi halaman",
      text: "Pada kunjungan pertama, server kami membuat catatan: ID peramban acak, alamat IP Anda beserta negaranya, peramban, perangkat, dan bahasa Anda, serta halaman asal Anda. Kami menggunakannya untuk melindungi situs dari serangan dan formulir dari penyalahgunaan, serta untuk melihat bagaimana pengunjung menemukan kami. Itu adalah kepentingan sah kami (Pasal 6 ayat (1) huruf f GDPR). Kami tidak memakai analitik pihak ketiga.",
    },
    cookies: {
      title: "Cookie",
      text: "Dua cookie menyimpan ID peramban dan bertahan hingga sepuluh tahun. Satu cookie melindungi formulir dari permintaan palsu dan kedaluwarsa setelah satu hari. Cookie lainnya mengingat bahasa dan negara Anda. Tidak ada cookie iklan di sini.",
    },
    form: {
      title: "Saat Anda menulis kepada kami",
      text: "Kami menyimpan nama, alamat email, dan pesan Anda, waktu pengiriman, serta halaman tempat Anda mengirim formulir. Kami memerlukannya untuk menjawab Anda dan menyiapkan penawaran (Pasal 6 ayat (1) huruf b GDPR).",
    },
    readers: {
      title: "Siapa yang membaca pesan Anda",
      text: "Pesan Anda disimpan di basis data kami dan dikirim lewat email ke dua kotak surat di server email kami. Satu milik pengelola, satu lagi milik asisten AI kami, Thea. Saat Thea membacanya, isinya dikirim ke penyedia model bahasanya di Amerika Serikat, Anthropic atau OpenAI.",
    },
    hosting: {
      title: "Di mana data disimpan",
      text: "Kami menyewa server dari Hostinger di pusat data di Jerman. Server email kami ada di hosttech di Swiss, yang tercakup dalam keputusan kecukupan Uni Eropa. Email ke alamat di Microsoft dan Deutsche Telekom dikirim melalui Amazon SES di Swedia.",
    },
    storage: {
      title: "Berapa lama kami menyimpannya",
      text: "Log kesalahan kami hapus setelah 180 hari. Catatan pengunjung Anda kami hapus jika Anda tidak pernah menulis kepada kami dan tidak berkunjung selama dua belas bulan. Pesan Anda tidak dihapus otomatis, tetapi segera dihapus begitu Anda memintanya.",
    },
    rights: {
      title: "Hak Anda",
      text: "Anda dapat meminta akses, perbaikan, penghapusan, pembatasan, dan pemindahan data Anda, serta menolak pemrosesannya. Anda dapat mengajukan keluhan ke otoritas perlindungan data Bavaria (BayLDA) di Ansbach.",
    },
  },
};
