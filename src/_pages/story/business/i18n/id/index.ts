import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  meta: {
    title: "Akuntansi, CRM & AI di server Anda sendiri | {{appName}}",
    description:
      "Akuntansi, faktur, pembelian, inventaris, POS, CRM, dan newsletter open source dalam satu aplikasi di server Anda. Tiap fitur bisa dijalankan AI Anda.",
    category: "Bisnis",
    imageAlt: "Paket bisnis self-hosted {{appName}}: akuntansi, CRM, dan AI",
    keywords:
      "software akuntansi self-hosted, ERP open source, akuntansi open source, pembukuan berpasangan, software faktur, akuntansi AI, CRM self-hosted, {{appName}}",
  },
  hero: {
    badge: "Paket bisnis open source",
    title: "Pembukuan Anda. Server Anda.",
    titleHighlight: "AI sudah di dalamnya.",
    subtitle:
      "Pembukuan berpasangan, faktur, pembelian, inventaris, kasir, CRM, dan newsletter dalam satu aplikasi open source. Berjalan di server Anda. Setiap fitur adalah tool yang bisa dipakai AI Anda.",
    ctaStart: "Jalankan sendiri",
    ctaGithub: "Lihat di GitHub",
    shotAlt: "Neraca saldo perusahaan demo: debit sama dengan kredit",
    stats: {
      actions: "aksi yang bisa dijalankan AI Anda",
      reports: "laporan buku besar, langsung",
      charts: "bagan akun: SKR03, ÖKR, SK, IFRS",
      languages: "bahasa bawaan",
    },
  },
  trialBalance: {
    sample: "Akun pilihan · {{date}} · EUR",
    account: "Akun",
    debit: "Debit",
    credit: "Kredit",
    bank: "Bank",
    sales: "Penjualan",
    wages: "Gaji",
    total: "Total laporan",
    open: "Lihat laporan lengkap",
  },
  ledger: {
    eyebrow: "Pembukuan",
    title: "Pembukuan berpasangan. Wajib seimbang.",
    intro:
      "Faktur, tagihan, pembayaran, dan penjualan kasir otomatis diposting ke buku besar, termasuk entri multi-mata uang dengan kurs harian ECB, laba dan rugi selisih kurs yang terealisasi, serta revaluasi akhir periode. Debit harus sama dengan kredit, atau tidak ada yang diposting.",
    points: {
      balanced: {
        title: "Seimbang atau ditolak",
        body: "Setiap entri jurnal butuh minimal dua baris dan keseimbangan yang persis. Dicek saat dibuat, diposting, dan dibalik.",
      },
      final: {
        title: "Diposting berarti final",
        body: "Tidak ada edit diam-diam. Kesalahan diperbaiki dengan entri pembalik yang mencerminkan entri asli dan tertaut ke sana.",
      },
      periods: {
        title: "Periode yang bisa ditutup",
        body: "Entri harus masuk ke periode yang terbuka. Penutupan diblokir selama masih ada draf, dan tercatat siapa yang menutupnya.",
      },
      templates: {
        title: "Mulai dari negara Anda",
        body: "Jerman (SKR03), Austria (ÖKR), atau Slovakia (SK): tarif PPN, akun kas, dan akun bank sudah tersedia. Di negara lain: bagan IFRS generik, tarifnya Anda tambahkan sendiri.",
      },
    },
    reportsLabel: "Laporan, langsung dari buku besar",
    reports: {
      balanceSheet: "Neraca",
      profitLoss: "Laba rugi",
      trialBalance: "Neraca saldo",
      aging: "Umur piutang",
      vat: "Laporan PPN",
      payablesAging: "Umur utang",
      journalExport: "Ekspor jurnal CSV",
      taxFilings:
        "Pelaporan pajak per negara (DE UStVA/EÜR, AT UVA, SK DPH/KV, PPN generik)",
    },
    shotAlt: "Tagihan pemasok dengan status dan jumlah di admin {{appName}}",
  },
  flows: {
    eyebrow: "Uang masuk, uang keluar",
    title: "Dari penawaran ke buku besar tanpa ketik ulang.",
    intro:
      "Setiap dokumen berpindah ke tahap berikutnya dengan satu aksi. Pembukuannya terjadi di sepanjang jalan.",
    posted: "Diposting ke buku besar",
    sales: {
      title: "Penjualan",
      steps: {
        estimate: "Penawaran",
        invoice: "Faktur",
        payment: "Pembayaran dicatat",
      },
      note: "Nota kredit, PDF bermerek dengan ZUGFeRD dan kode pembayaran QR, pengiriman email dengan log kirim ulang, jadwal berulang, dan tautan pembayaran online Stripe.",
    },
    purchasing: {
      title: "Pembelian",
      steps: {
        order: "Pesanan pembelian",
        receipt: "Barang diterima",
        bill: "Tagihan pemasok",
        payment: "Tagihan dibayar",
      },
      note: "Vendor dengan tarif pajak default. Pengiriman sebagian dilacak per baris. Penerimaan barang mencatat stok ke gudang.",
    },
    pos: {
      title: "Kasir",
      steps: {
        session: "Buka kasir",
        order: "Catat penjualan",
        payment: "Tunai, kartu, atau transfer",
      },
      note: "Penjualan dan pengembalian memindahkan stok dari gudang kasir dan membukukan HPP dengan aturan stok negatif yang bisa diatur. Saat tutup kasir, uang tunai dihitung dan dicocokkan dengan pesanan sesi itu.",
    },
    inventory: {
      title: "Inventaris",
      body: "Gudang, penerimaan stok, pengeluaran dan penyesuaian, transfer antarlokasi. Setiap pergerakan masuk ke log yang hanya bisa ditambah, lengkap dengan siapa yang melakukannya.",
    },
  },
  suite: {
    eyebrow: "Di sekitar pembukuan",
    title: "Bagian lain perusahaan, di aplikasi yang sama.",
    intro:
      "Login sama, database sama, admin sama. Tanpa sinkronisasi antara lima langganan.",
    aiLabel: "Model apa pun",
    toolCount: "{{count}} aksi",
    cards: {
      crm: {
        title: "CRM dan prospek",
        body: "Impor kontak dari CSV, lacak deal dan outreach, ekspor saat Anda butuh.",
      },
      newsletter: {
        title: "Newsletter dan kampanye",
        body: "Double opt-in, berhenti berlangganan sekali klik, penanganan bounce, rangkaian email otomatis.",
      },
      messaging: {
        title: "Kotak masuk dan pesan",
        body: "Kotak surat Anda lewat IMAP dan SMTP, plus SMS, Telegram, dan WhatsApp Business.",
      },
      payments: {
        title: "Penagihan langganan",
        body: "Checkout Stripe dan kripto, webhook, dan pengembalian dana untuk paket langganan.",
      },
      team: {
        title: "Perusahaan dan peran",
        body: "Kelola beberapa perusahaan. Undang tim Anda sebagai owner, admin, akuntan, anggota, atau viewer.",
      },
      ai: {
        title: "Agen terjadwal",
        body: "Agen menjalankan laporan dan pengecekan sesuai jadwal. Pakai akun {{appName}} Anda atau key penyedia Anda sendiri.",
      },
    },
  },
  ai: {
    eyebrow: "AI yang ikut bekerja",
    title: "Tanya pembukuan Anda. Dapat jawaban, bukan grafik.",
    intro:
      "Setiap aksi akuntansi adalah tool bertipe. AI Anda memanggil kode yang sama dengan tombol admin, dengan pengecekan yang sama.",
    points: {
      chat: "Tanya dengan bahasa sehari-hari. Model menjalankan laporan dan menjelaskannya.",
      cli: "Otomatiskan tutup buku bulanan dari terminal. Setiap tool adalah perintah CLI.",
      mcp: "Claude Code, Cursor, dan Codex menjangkau tool yang sama lewat MCP.",
      permissions:
        "Agen bertindak sebagai pengguna yang menjalankannya. Peran perusahaan sama, pengecekan sama.",
    },
    demo: {
      label: "Contoh",
      question:
        "Siapa yang masih berutang ke kita, dan sudah telat berapa lama?",
      tool: "Umur piutang",
      answer:
        "Tiga pelanggan sudah lewat jatuh tempo, total 4.180 EUR. Yang terbesar, 2.380 EUR, telat 47 hari. Mau nomor fakturnya?",
    },
    tabs: {
      cli: "CLI",
      mcp: "MCP",
    },
  },
  compare: {
    eyebrow: "Bedanya",
    title: "SaaS akuntansi biasa vs server Anda sendiri.",
    intro:
      "Tool yang di-host memang praktis. Ini yang Anda korbankan untuk itu, dan di mana mereka masih unggul.",
    colSaas: "SaaS akuntansi biasa",
    colUs: "{{appName}}, self-hosted",
    colSaasShort: "SaaS",
    colUsShort: "Self-hosted",
    rows: {
      data: {
        label: "Tempat pembukuan Anda disimpan",
        saas: "Cloud mereka, aturan mereka",
        us: "Server Anda, Postgres Anda",
      },
      seats: {
        label: "Harga per pengguna",
        saas: "Biaya bulanan per kursi",
        us: "Tanpa biaya per kursi. Anda membayar hosting dan AI yang Anda pakai.",
      },
      ai: {
        label: "AI",
        saas: "Add-on, atau tidak ada sama sekali",
        us: "Setiap fitur adalah tool AI, model apa pun",
      },
      code: {
        label: "Kode sumber",
        saas: "Tertutup",
        us: "Terbuka di GitHub",
      },
      missing: {
        label: "Fitur yang Anda butuhkan",
        saas: "Tunggu roadmap",
        us: "Bangun sendiri: satu file definisi",
      },
      exit: {
        label: "Kalau mau pindah",
        saas: "Ekspor sebatas yang mereka izinkan",
        us: "Database-nya memang sudah milik Anda",
      },
      filings: {
        label: "Feed bank dan pelaporan pajak",
        saas: "Sering sudah tersedia",
        us: "Sudah tersedia: feed Enable Banking, impor dan pencocokan mutasi CAMT.053/MT940/CSV, plus ekspor DE UStVA/EÜR, AT UVA, SK DPH/KV, dan PPN generik.",
      },
      hosting: {
        label: "Menjalankannya",
        saas: "Diurus untuk Anda",
        us: "Anda yang menjalankan. Kami bantu kalau diminta.",
      },
    },
  },
  start: {
    eyebrow: "Penyiapan",
    title: "Tiga perintah. Lalu buat perusahaan Anda.",
    intro:
      "Clone, install, jalankan. Wizard penyiapan mengurus login admin dan AI. Lalu tambahkan perusahaan Anda di admin. Jerman, Austria, atau Slovakia: bagan akun, tarif PPN, akun kas, dan akun bank dalam satu langkah. Di negara lain: bagan IFRS generik sebagai dasar.",
    terminalTitle: "Jalankan instance Anda",
    guide: "Panduan lengkap self-hosting",
    developers: "Bangun modul Anda sendiri",
    dpaIntro: "Memakai versi hosted kami dengan data pelanggan atau karyawan?",
    dpaLink: "Perjanjian pemrosesan data (Pasal 28 GDPR)",
  },
  code: {
    copy: "Salin",
    copied: "Tersalin",
    wrap: "Bungkus baris",
  },
  help: {
    title: "Mau memindahkan perusahaan ke sini?",
    description:
      "Bantuan penyiapan, migrasi data, modul kustom. Setiap pesan dibaca manusia.",
  },
};
