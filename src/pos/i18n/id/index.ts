import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  category: "Kasir",
  tags: {
    pos: "POS",
    terminal: "Terminal",
    session: "Sesi",
    order: "Pesanan",
    payment: "Pembayaran",
    create: "Buat",
    list: "Daftar",
    get: "Ambil",
    open: "Buka",
    close: "Tutup",
    complete: "Selesaikan",
    void: "Batalkan",
    addItem: "Tambah item",
    removeItem: "Hapus item",
    addPayment: "Tambah pembayaran",
  },
  endpointCategories: {
    pos: "Kasir",
    terminals: "Terminal",
    sessions: "Sesi",
    orders: "Pesanan",
  },
  enums: {
    sessionStatus: {
      open: "Buka",
      closed: "Ditutup",
    },
    orderStatus: {
      open: "Buka",
      completed: "Selesai",
      voided: "Dibatalkan",
    },
    paymentMethod: {
      cash: "Tunai",
      card: "Kartu",
      transfer: "Transfer",
      other: "Lainnya",
    },
  },

  // POS Dashboard
  workflow: {
    backToSessionOrders: "Kembali ke pesanan sesi",
    receiptTitle: "Struk",
    amountDue: "Sisa tagihan",
    ledgerCurrencyMismatch:
      "Mata uang pesanan ini berbeda dari mata uang buku besar perusahaan. Gunakan terminal atau pesanan dengan mata uang buku besar sebelum menerima pembayaran.",
    postingUnavailable:
      "Penjualan gagal dibukukan. Periksa mata uang perusahaan, periode akuntansi yang terbuka, dan akun pembukuan.",
    cashCurrencyMismatch:
      "Pembayaran tunai harus memakai mata uang kas. Pilih metode pembayaran lain untuk pesanan ini.",
    tenderMinorUnits:
      "Untuk kas dan pembayaran, masukkan jumlah dalam sen bulat.",
    legacyTenderReview:
      "Pesanan ini punya pembayaran terdahulu dengan pecahan sen. Periksa pembayaran yang tercatat sebelum menagih lagi.",
    legacyTenderRecorded:
      "Nominal asli dengan empat angka desimal tetap tersimpan pada pesanan ini.",
    legacyPostingReview:
      "Nominal yang mengandung pecahan sen tidak bisa masuk ke buku besar. Periksa pembayaran awal sebelum menutup penjualan.",
    viewReceipt: "Lihat struk",
    openDrawer: "Buka laci kas",
    warehouse: "Gudang penjualan",
    noWarehouse: "Belum ada gudang yang dipilih",
    chooseCompanyFirst: "Pilih perusahaan dulu.",
    warehouseInstruction: "Gunakan gudang aktif milik perusahaan yang dipilih.",
    stockUnavailable:
      "Stok tidak tersedia di gudang terminal ini. Cek stok yang tersedia sebelum menyelesaikan penjualan.",
  },
  dashboard: {
    get: {
      title: "Kasir dan penjualan harian",
      titleShort: "Ringkasan",
      description:
        "Buka atau tutup kasir, periksa sif, dan lihat penjualan serta pengembalian dana per mata uang.",
      widget: {
        title: "Kasir dan penjualan harian",
        subtitle:
          "Buka kasir, catat penjualan, lalu hitung uang tunai saat menutup sif.",
        salesHistory: "Penjualan dan struk",
        newTill: "Kasir baru",
        kpiSalesToday: "Penjualan bruto",
        kpiSalesCount: "Penjualan: {{count}}",
        kpiOpenTills: "Kasir terbuka",
        kpiTillsTotal: "{{active}} aktif dari {{total}}",
        kpiRefunds: "Pengembalian dana hari ini",
        kpiRefundsCount: "Pengembalian dana: {{count}}",
        netUnavailable: "Tidak tersedia",
        kpiNet: "Penjualan setelah pengembalian dana",
        kpiNetHint:
          "Penjualan yang selesai dikurangi pengembalian dana yang tercatat pada hari itu.",
        salesDayLabel: "Tanggal penjualan",
        salesDay: "Penjualan tanggal {{date}} (UTC)",
        viewDaySales: "Lihat penjualan harian",
        tillsTitle: "Kasir",
        manageTills: "Kelola kasir",
        emptyTitle: "Belum ada kasir",
        emptyMessage:
          "Tambahkan kasir untuk mulai melayani penjualan di konter.",
        createTill: "Tambah kasir",
        tillSelling: "Sedang melayani",
        tillReady: "Siap",
        tillInactive: "Nonaktif",
        openRegister: "Buka layar kasir",
        openTill: "Buka kasir",
        closeTill: "Tutup kasir",
        loading: "Memuat dasbor...",
        loadingHint: "Mengambil data POS.",
        kpiTerminals: "Terminal (aktif / total)",
        kpiOpenSessions: "Sesi terbuka",
        kpiTodayOrders: "Pesanan hari ini",
        kpiTodaySales: "Pendapatan hari ini",
        terminalsHeading: "Terminal",
        refresh: "Muat ulang",
        openSession: "Buka sesi",
        viewOrders: "Lihat pesanan",
        viewSession: "Periksa sif",
        allTerminals: "Semua terminal",
        statusActive: "Aktif",
        statusInactive: "Nonaktif",
        statusSessionOpen: "Sesi terbuka",
        emptyTerminals: "Belum ada terminal yang disiapkan.",
        emptyTerminalsHint: "Hubungi admin untuk menyiapkan terminal POS.",
      },
      errors: {
        validation: {
          title: "Validasi gagal",
          description: "Periksa kolom wajib",
        },
        unauthorized: {
          title: "Belum masuk",
          description: "Masuk untuk melihat dasbor POS",
        },
        forbidden: {
          title: "Akses ditolak",
          description: "Anda tidak punya akses ke data POS",
        },
        conflict: { title: "Konflik", description: "Konflik data" },
        server: {
          title: "Gangguan server",
          description: "Dasbor gagal dimuat",
        },
        unknown: {
          title: "Kesalahan tidak diketahui",
          description: "Terjadi kesalahan tak terduga",
        },
        network: {
          title: "Gangguan jaringan",
          description: "Periksa koneksi, lalu coba lagi",
        },
        notFound: {
          title: "Tidak ditemukan",
          description: "Data POS tidak ditemukan",
        },
        unsavedChanges: {
          title: "Perubahan belum disimpan",
          description: "Ada perubahan yang belum disimpan",
        },
      },
      success: {
        title: "Dasbor dimuat",
        description: "Ringkasan POS berhasil dimuat",
      },
      response: {
        terminalsTotal: "Total terminal",
        terminalsActive: "Terminal aktif",
        openSessionsCount: "Sesi terbuka",
        todayOrderCount: "Pesanan hari ini",
        todaySalesTotal: "Pendapatan hari ini",
        refundsToday: "Pengembalian dana hari ini",
        currency: "Mata uang",
        terminalId: "ID terminal",
        terminalName: "Nama terminal",
        terminalLocation: "Lokasi",
        terminalCurrency: "Mata uang",
        terminalIsActive: "Aktif",
        terminalHasOpenSession: "Sesi terbuka",
        terminalOpenSessionId: "ID sesi terbuka",
      },
    },
  },

  // Terminal create
  terminalCreate: {
    post: {
      title: "Kasir baru",
      titleShort: "Kasir baru",
      description:
        "Tambahkan kasir ke perusahaan dengan nama, mata uang, akun kas, dan gudang stok.",
      widget: {
        title: "Kasir baru",
        subtitle:
          "Setiap kasir memakai satu mata uang, mencatat kas di satu akun, dan mengambil stok dari satu gudang.",
        subtitleCompany:
          "Tambahkan kasir ke {{company}}. Kasir ini memakai satu mata uang dan mencatat kas di satu akun.",
        back: "Kembali",
        backToList: "Semua kasir",
        openTill: "Buka kasir",
        cancel: "Batal",
        submit: "Buat kasir",
        none: "Tidak ada",
        sectionTill: "Kasir",
        sectionMoney: "Kas dan mata uang",
        sectionMoneyHint:
          "Pilih mata uang penjualan dan akun untuk mencatat kas.",
        sectionStock: "Stok",
        sectionStockHint:
          "Saat penjualan selesai, stok berkurang dari gudang ini. Lewati jika hanya menjual jasa.",
        defaultCashAccount: "Akun kas bawaan perusahaan",
        noWarehouse: "Tanpa pelacakan stok",
        chooseCompanyFirst: "Pilih perusahaan dulu.",
      },
      companyId: {
        label: "Perusahaan",
        description: "Perusahaan pemilik kasir ini",
      },
      name: {
        label: "Nama",
        description: "Nama yang muncul di kartu kasir dan struk",
        placeholder: "Konter depan",
      },
      location: {
        label: "Lokasi",
        description: "Lokasi kasir. Opsional.",
        placeholder: "Lantai dasar",
      },
      currency: {
        label: "Mata uang",
        description: "Semua penjualan di kasir ini menggunakan mata uang ini",
        placeholder: "Pilih mata uang",
      },
      cashAccountNodeId: {
        label: "Akun kas",
        description:
          "Pembayaran tunai yang diterima kasir ini masuk ke akun ini.",
        invalid:
          "Pilih akun kas atau bank perusahaan ini yang dapat menerima pencatatan transaksi.",
      },
      warehouseId: {
        label: "Gudang",
        description: "Stok berkurang dari gudang ini saat penjualan selesai.",
      },
      errors: {
        validation: {
          title: "Periksa data kasir",
          description: "Isi nama dan pilih mata uang.",
        },
        unauthorized: {
          title: "Perlu masuk",
          description: "Masuk untuk menambah kasir.",
        },
        forbidden: {
          title: "Khusus admin",
          description: "Hanya admin perusahaan yang bisa menambah kasir.",
        },
        conflict: {
          title: "Nama sudah dipakai",
          description: "Kasir dengan nama ini sudah ada.",
        },
        server: {
          title: "Gagal membuat kasir",
          description: "Terjadi kesalahan. Coba lagi.",
        },
        unknown: {
          title: "Gagal membuat kasir",
          description: "Terjadi kesalahan. Coba lagi.",
        },
        network: {
          title: "Tidak ada koneksi",
          description: "Periksa koneksi, lalu coba lagi.",
        },
        notFound: {
          title: "Tidak ditemukan",
          description: "Perusahaan atau gudang tidak ditemukan.",
        },
        unsavedChanges: {
          title: "Perubahan belum disimpan",
          description: "Selesaikan atau batalkan perubahan terlebih dahulu.",
        },
      },
      success: {
        title: "Kasir sudah dibuat",
        description:
          "Hitung uang di laci kas, lalu buka kasir untuk mulai berjualan.",
      },
      response: {
        id: "Kasir",
        name: "Nama",
        companyId: "Perusahaan",
        currency: "Mata uang",
        isActive: "Aktif",
      },
    },
  },

  // Terminal list
  terminalList: {
    get: {
      title: "Kasir",
      titleShort: "Kasir",
      description:
        "Lihat semua kasir di perusahaan Anda dan status penjualannya saat ini.",
      widget: {
        title: "Kasir",
        pickTitle: "Pilih kasir",
        subtitle:
          "Lihat semua kasir di konter dan mana yang sedang melayani penjualan.",
        summary: "Kasir: {{total}} · Sedang melayani: {{selling}}",
        newTill: "Kasir baru",
        createTill: "Tambah kasir",
        emptyTitle: "Belum ada kasir",
        emptyMessage:
          "Tambahkan kasir untuk mulai melayani penjualan di konter.",
        selling: "Sedang melayani",
        ready: "Siap",
        inactive: "Nonaktif",
        openRegister: "Buka layar kasir",
        openTill: "Buka kasir",
        loading: "Memuat daftar kasir",
        back: "Kembali",
      },
      companyId: {
        label: "Perusahaan",
        description: "Hanya kasir milik perusahaan ini",
      },
      terminalId: {
        label: "Kasir",
        description: "Hanya kasir ini",
      },
      errors: {
        validation: {
          title: "Periksa filter",
          description: "Perusahaan atau kasir tidak valid.",
        },
        unauthorized: {
          title: "Perlu masuk",
          description: "Masuk untuk melihat daftar kasir.",
        },
        forbidden: {
          title: "Tidak punya akses",
          description: "Anda bukan anggota perusahaan ini.",
        },
        conflict: {
          title: "Konflik",
          description: "Data sudah berubah. Muat ulang, lalu coba lagi.",
        },
        server: {
          title: "Daftar kasir gagal dimuat",
          description: "Terjadi kesalahan. Coba lagi.",
        },
        unknown: {
          title: "Daftar kasir gagal dimuat",
          description: "Terjadi kesalahan. Coba lagi.",
        },
        network: {
          title: "Tidak ada koneksi",
          description: "Periksa koneksi, lalu coba lagi.",
        },
        notFound: {
          title: "Tidak ditemukan",
          description: "Perusahaan ini tidak ditemukan.",
        },
        unsavedChanges: {
          title: "Perubahan belum disimpan",
          description: "Selesaikan atau batalkan perubahan terlebih dahulu.",
        },
      },
      success: {
        title: "Daftar kasir dimuat",
        description: "Daftar kasir sudah memakai data terbaru.",
      },
      response: {
        id: "Kasir",
        name: "Nama",
        location: "Lokasi",
        currency: "Mata uang",
        isActive: "Aktif",
        companyName: "Perusahaan",
        openSessionId: "Sif terbuka",
        createdAt: "Dibuat",
      },
    },
  },

  // Session open
  sessionOpen: {
    post: {
      title: "Buka kasir",
      titleShort: "Buka kasir",
      description:
        "Mulai sif kasir dengan mencatat uang tunai yang ada di laci kas.",
      widget: {
        title: "Buka kasir",
        subtitle: "Hitung uang tunai di laci kas, lalu mulai sif.",
        back: "Kembali",
        cancel: "Batal",
        loadingTill: "Memuat kasir",
        selling: "Sedang melayani",
        ready: "Siap",
        inactive: "Nonaktif",
        alreadyOpen: "Kasir ini sudah buka. Lanjutkan penjualan.",
        openRegister: "Buka layar kasir",
        floatHint:
          "Kas awal adalah uang kembalian yang disiapkan saat sif dimulai. Saat kasir ditutup, uang yang dihitung dibandingkan dengan jumlah awal ini.",
        till: "Kasir",
        chooseTill: "Pilih kasir",
        noTillTitle: "Tidak ada kasir untuk dibuka",
        noTillBody: "Semua kasir sudah buka atau dinonaktifkan.",
        goToTills: "Ke daftar kasir",
      },
      terminalId: {
        label: "Kasir",
        description: "Kasir yang akan dibuka",
      },
      openingFloat: {
        label: "Kas awal",
        description: "Uang tunai di laci kas saat sif dimulai",
        placeholder: "0.00",
      },
      errors: {
        validation: {
          title: "Periksa kas awal",
          description: "Masukkan jumlah uang di laci kas, minimal nol.",
        },
        unauthorized: {
          title: "Perlu masuk",
          description: "Masuk untuk membuka kasir.",
        },
        forbidden: {
          title: "Tidak punya akses",
          description: "Anda bukan anggota perusahaan pemilik kasir ini.",
        },
        conflict: {
          title: "Kasir sudah buka",
          description: "Kasir ini sudah punya sif terbuka.",
        },
        server: {
          title: "Kasir gagal dibuka",
          description: "Terjadi kesalahan. Coba lagi.",
        },
        unknown: {
          title: "Kasir gagal dibuka",
          description: "Terjadi kesalahan. Coba lagi.",
        },
        network: {
          title: "Tidak ada koneksi",
          description: "Periksa koneksi, lalu coba lagi.",
        },
        notFound: {
          title: "Kasir tidak ditemukan",
          description: "Kasir ini tidak ditemukan.",
        },
        unsavedChanges: {
          title: "Perubahan belum disimpan",
          description: "Selesaikan atau batalkan perubahan terlebih dahulu.",
        },
      },
      success: {
        title: "Kasir terbuka",
        description: "Sif sudah dimulai. Catat penjualan pertama.",
      },
      response: {
        id: "Sif",
        terminalId: "Kasir",
        openedAt: "Dibuka",
        status: "Status",
        openingFloat: "Kas awal",
      },
    },
  },

  // Session close
  sessionClose: {
    post: {
      cashDifferenceUnposted:
        "Selisih kas tidak bisa dijurnal. Periksa periode akuntansi yang terbuka, akun kas laci, serta akun beban dan pendapatan untuk selisih kas.",
      mixedCash:
        "Cocokkan dulu pembayaran tunai dalam mata uang lain sebelum menutup kasir ini.",
      title: "Tutup kasir",
      titleShort: "Tutup kasir",
      description: "Tutup sesi kasir dan catat saldo kas akhir.",
      widget: {
        openCashDifference: "Buka jurnal selisih kas",
        backToTerminals: "Kembali",
        sessionSummary: "Ringkasan sesi",
        terminal: "Terminal",
        openedAt: "Dibuka pada",
        orderCount: "Pesanan: {{count}}",
        sessionRevenue: "Pendapatan",
        floatHint: "Hitung semua uang kertas dan koin di laci kas.",
        reconciliation: "Penutupan harian",
        sessionReady: "Sesi",
        active: "Aktif",
        openingFloat: "Kas awal",
        cashSales: "Penjualan tunai",
        expectedClosingFloat: "Kas yang seharusnya ada",
        actualClosingFloat: "Kas hasil hitung",
        variance: "Selisih",
        reconciliationTitle: "Hitung kas",
        title: "Tutup kasir",
        subtitle: "{{terminal}} · buka sejak {{time}}",
        cashRefunds: "Pengembalian dana tunai",
        balanced: "Kas sesuai catatan",
        over: "Lebih {{amount}}",
        short: "Kurang {{amount}}",
        openSaleBlocks:
          "Ada penjualan yang masih terbuka di kasir ini. Selesaikan atau batalkan di layar kasir, lalu tutup kasir.",
        noOpenTills: "Semua kasir sudah tutup",
        backToPos: "Kembali ke POS",
      },
      sessionId: { label: "ID sesi", description: "Sesi yang akan ditutup" },
      closingFloat: {
        label: "Kas hasil hitung",
        description: "Uang tunai yang terhitung di laci saat penutupan",
        placeholder: "0.00",
      },
      errors: {
        validation: {
          title: "Validasi gagal",
          description: "Periksa kolom wajib",
        },
        unauthorized: {
          title: "Belum masuk",
          description: "Masuk untuk menutup sesi",
        },
        forbidden: {
          title: "Akses ditolak",
          description: "Anda hanya bisa menutup sesi sendiri",
        },
        conflict: {
          title: "Sesi sudah ditutup",
          description: "Sesi ini sudah ditutup",
        },
        server: {
          title: "Gangguan server",
          description: "Gagal menutup sesi",
        },
        unknown: {
          title: "Kesalahan tidak diketahui",
          description: "Terjadi kesalahan tak terduga",
        },
        network: {
          title: "Gangguan jaringan",
          description: "Periksa koneksi, lalu coba lagi",
        },
        notFound: {
          title: "Sesi tidak ditemukan",
          description: "Sesi tidak ditemukan",
        },
        unsavedChanges: {
          title: "Perubahan belum disimpan",
          description: "Ada perubahan yang belum disimpan",
        },
      },
      success: {
        title: "Sesi ditutup",
        description: "Sesi berhasil ditutup",
      },
      response: {
        cashDifferenceEntry: "Jurnal selisih kas",
        id: "ID sesi",
        status: "Status",
        closedAt: "Ditutup pada",
        closingFloat: "Kas akhir",
        expectedFloat: "Kas yang diharapkan",
        cashSalesTotal: "Penjualan tunai",
        cashRefundsTotal: "Pengembalian dana tunai",
        openingFloat: "Kas awal",
        variance: "Selisih",
        orderCount: "Jumlah pesanan",
      },
    },
  },

  // Session get
  sessionGet: {
    get: {
      title: "Ringkasan sif",
      titleShort: "Sif",
      description:
        "Lihat jam buka sif, siapa yang bertugas, dan berapa kas yang seharusnya ada.",
      widget: {
        title: "Sif",
        back: "Kembali",
        loading: "Memuat sif",
        selling: "Sedang melayani",
        closed: "Ditutup",
        subtitleOpen: "Buka sejak {{time}}",
        subtitleClosed: "Ditutup {{time}}",
        sales: "Penjualan",
        closeTill: "Tutup kasir",
        openRegister: "Buka layar kasir",
        drawerTitle: "Laci kas",
        variance: "Selisih",
        closeSession: "Tutup kasir",
        newOrder: "Pesanan baru",
      },
      sessionId: {
        label: "Sif",
        description: "Sif yang ingin dilihat",
      },
      errors: {
        validation: {
          title: "Periksa sif",
          description: "Tautan sif ini tidak valid.",
        },
        unauthorized: {
          title: "Perlu masuk",
          description: "Masuk untuk melihat sif.",
        },
        forbidden: {
          title: "Tidak punya akses",
          description: "Anda bukan anggota perusahaan pemilik kasir ini.",
        },
        conflict: {
          title: "Konflik",
          description: "Data sudah berubah. Muat ulang, lalu coba lagi.",
        },
        server: {
          title: "Sif gagal dimuat",
          description: "Terjadi kesalahan. Coba lagi.",
        },
        unknown: {
          title: "Sif gagal dimuat",
          description: "Terjadi kesalahan. Coba lagi.",
        },
        network: {
          title: "Tidak ada koneksi",
          description: "Periksa koneksi, lalu coba lagi.",
        },
        notFound: {
          title: "Sif tidak ditemukan",
          description: "Sif ini tidak ditemukan.",
        },
        unsavedChanges: {
          title: "Perubahan belum disimpan",
          description: "Selesaikan atau batalkan perubahan terlebih dahulu.",
        },
      },
      success: {
        title: "Sif dimuat",
        description: "Angka kas sudah memakai data terbaru.",
      },
      response: {
        cashDifferenceEntry: "Jurnal selisih kas",
        id: "Sif",
        terminalId: "Kasir",
        terminalName: "Kasir",
        companyName: "Perusahaan",
        cashierUserId: "Petugas kasir",
        cashierName: "Petugas kasir",
        status: "Status",
        openedAt: "Dibuka",
        closedAt: "Ditutup",
        openingFloat: "Kas awal",
        closingFloat: "Hasil hitung saat tutup",
        cashSalesTotal: "Penjualan tunai",
        cashRefundsTotal: "Pengembalian dana tunai",
        expectedCash: "Kas yang seharusnya ada",
      },
    },
  },

  // Order create
  orderCreate: {
    post: {
      title: "Pesanan baru",
      titleShort: "Pesanan baru",
      description:
        "Mulai pesanan di kasir yang sudah buka, lalu tambahkan item.",
      widget: {
        addItem: "Tambah item",
        viewOrder: "Lihat pesanan",
        creating: "Membuka pesanan...",
        back: "Kembali",
        chooseTill: "Pilih kasir",
        noTillTitle: "Belum ada kasir yang buka",
        noTillBody: "Buka kasir dulu. Setiap pesanan tercatat pada sifnya.",
        goToTills: "Ke daftar kasir",
      },
      sessionId: {
        label: "Kasir",
        description: "Sesi tempat pesanan dibuat",
      },
      customerId: {
        label: "Pelanggan",
        description: "Referensi pelanggan (opsional)",
      },
      currency: {
        label: "Mata uang",
        description: "Mata uang pesanan",
        placeholder: "EUR",
      },
      errors: {
        validation: {
          title: "Validasi gagal",
          description: "Periksa kolom wajib",
        },
        unauthorized: {
          title: "Belum masuk",
          description: "Masuk untuk membuat pesanan",
        },
        forbidden: {
          title: "Akses ditolak",
          description: "Anda tidak punya akses ke sesi ini",
        },
        conflict: {
          title: "Sesi ditutup",
          description:
            "Sesi yang sudah ditutup tidak bisa menerima pesanan baru",
        },
        server: {
          title: "Gangguan server",
          description: "Gagal membuat pesanan",
        },
        unknown: {
          title: "Kesalahan tidak diketahui",
          description: "Terjadi kesalahan tak terduga",
        },
        network: {
          title: "Gangguan jaringan",
          description: "Periksa koneksi, lalu coba lagi",
        },
        notFound: {
          title: "Sesi tidak ditemukan",
          description: "Sesi tidak ditemukan",
        },
        unsavedChanges: {
          title: "Perubahan belum disimpan",
          description: "Ada perubahan yang belum disimpan",
        },
      },
      success: {
        title: "Pesanan dibuat",
        description: "Pesanan berhasil dibuat",
      },
      response: {
        id: "ID pesanan",
        orderNumber: "Nomor pesanan",
        sessionId: "ID sesi",
        status: "Status",
        currency: "Mata uang",
        total: "Total",
      },
    },
  },

  // Order add item
  orderAddItem: {
    post: {
      title: "Tambah item",
      titleShort: "Tambah item",
      description: "Tambahkan satu baris item ke pesanan terbuka.",
      widget: {
        backToOrder: "Kembali ke pesanan",
        linePreview: "Total baris",
        taxNote: "termasuk pajak",
        multiplier: "×",
        addAnother: "Tambah item lain",
        searchProduct: "Cari di katalog produk",
        searchPlaceholder: "Nama atau SKU…",
        orManual: "Atau masukkan secara manual",
        selectedProduct: "Produk terpilih",
        clearProduct: "Kosongkan",
        searchButton: "Cari",
        noProductResults:
          "Tidak ada hasil yang cocok. Masukkan rincian item di bawah.",
      },
      orderId: {
        label: "ID pesanan",
        description: "Pesanan yang akan ditambahi item",
      },
      productId: {
        label: "ID produk",
        description: "Referensi produk (opsional)",
      },
      itemDescription: {
        label: "Deskripsi",
        description: "Deskripsi item",
        placeholder: "Kopi",
      },
      quantity: {
        label: "Jumlah",
        description: "Jumlah",
        placeholder: "1",
      },
      unitPrice: {
        label: "Harga satuan",
        description: "Harga per unit",
        placeholder: "3.50",
      },
      mergeWithLine: {
        label: "Gabungkan ke baris yang cocok",
        description: "Tambah jumlah pada baris yang sudah berisi produk ini",
      },
      taxRate: {
        label: "Tarif pajak",
        description: "Tarif pajak dalam desimal (misalnya 0.2 untuk 20%)",
        placeholder: "0.20",
      },
      errors: {
        validation: {
          title: "Validasi gagal",
          description: "Periksa kolom wajib",
        },
        unauthorized: {
          title: "Belum masuk",
          description: "Masuk untuk menambah item",
        },
        forbidden: {
          title: "Akses ditolak",
          description: "Anda tidak punya akses ke pesanan ini",
        },
        conflict: {
          title: "Pesanan sudah tidak terbuka",
          description: "Item hanya bisa ditambahkan ke pesanan yang terbuka",
        },
        server: {
          title: "Gangguan server",
          description: "Gagal menambah item",
        },
        unknown: {
          title: "Kesalahan tidak diketahui",
          description: "Terjadi kesalahan tak terduga",
        },
        network: {
          title: "Gangguan jaringan",
          description: "Periksa koneksi, lalu coba lagi",
        },
        notFound: {
          title: "Pesanan tidak ditemukan",
          description: "Pesanan tidak ditemukan",
        },
        unsavedChanges: {
          title: "Perubahan belum disimpan",
          description: "Ada perubahan yang belum disimpan",
        },
      },
      success: {
        title: "Item ditambahkan",
        description: "Item sudah masuk ke pesanan",
      },
      response: {
        id: "ID item",
        description: "Deskripsi",
        quantity: "Jumlah",
        unitPrice: "Harga satuan",
        taxAmount: "Jumlah pajak",
        lineTotal: "Total baris",
        orderTotal: "Total pesanan",
      },
    },
  },

  // Order remove item
  orderRemoveItem: {
    post: {
      title: "Hapus item",
      titleShort: "Hapus item",
      description: "Hapus satu baris item dari pesanan terbuka.",
      widget: {
        chooseLine: "Pilih baris item",
        backToOrder: "Kembali ke pesanan",
      },
      orderId: {
        label: "Pesanan",
        description: "Pesanan yang itemnya ingin dihapus",
      },
      quantity: {
        label: "Jumlah yang akan dihapus",
        description: "Kosongkan untuk menghapus seluruh baris",
      },
      itemId: { label: "Baris item", description: "Item yang akan dihapus" },
      errors: {
        validation: {
          title: "Validasi gagal",
          description: "Periksa kolom wajib",
        },
        unauthorized: {
          title: "Belum masuk",
          description: "Masuk untuk menghapus item",
        },
        forbidden: {
          title: "Akses ditolak",
          description: "Anda tidak punya akses ke pesanan ini",
        },
        conflict: {
          title: "Pesanan sudah tidak terbuka",
          description: "Item hanya bisa dihapus dari pesanan yang terbuka",
        },
        server: {
          title: "Gangguan server",
          description: "Gagal menghapus item",
        },
        unknown: {
          title: "Kesalahan tidak diketahui",
          description: "Terjadi kesalahan tak terduga",
        },
        network: {
          title: "Gangguan jaringan",
          description: "Periksa koneksi, lalu coba lagi",
        },
        notFound: {
          title: "Tidak ditemukan",
          description: "Pesanan atau item tidak ditemukan",
        },
        unsavedChanges: {
          title: "Perubahan belum disimpan",
          description: "Ada perubahan yang belum disimpan",
        },
      },
      success: {
        title: "Item dihapus",
        description: "Item sudah dihapus dari pesanan",
      },
      response: {
        orderId: "ID pesanan",
        orderTotal: "Total terbaru",
      },
    },
  },

  // Order complete
  orderComplete: {
    post: {
      title: "Selesaikan pesanan",
      titleShort: "Selesaikan pesanan",
      description:
        "Selesaikan pesanan setelah pembayaran dinyatakan lunas, lalu bukukan entri jurnalnya.",
      widget: {
        backToList: "Kembali ke daftar pesanan",
        confirmTitle: "Selesaikan pesanan ini?",
        confirmHint:
          "Tindakan ini tidak bisa dibatalkan. Pastikan semua pembayaran sudah diterima.",
        orderNumber: "Pesanan",
        cancel: "Batal",
      },
      orderId: {
        label: "ID pesanan",
        description: "Pesanan yang akan diselesaikan",
      },
      errors: {
        validation: {
          title: "Validasi gagal",
          description: "ID pesanan tidak valid",
        },
        unauthorized: {
          title: "Belum masuk",
          description: "Masuk untuk menyelesaikan pesanan",
        },
        forbidden: {
          title: "Akses ditolak",
          description: "Anda tidak punya akses ke pesanan ini",
        },
        conflict: {
          title: "Belum lunas",
          description: "Total pembayaran masih kurang dari total pesanan",
        },
        server: {
          title: "Gangguan server",
          description: "Gagal menyelesaikan pesanan",
        },
        unknown: {
          title: "Kesalahan tidak diketahui",
          description: "Terjadi kesalahan tak terduga",
        },
        network: {
          title: "Gangguan jaringan",
          description: "Periksa koneksi, lalu coba lagi",
        },
        notFound: {
          title: "Pesanan tidak ditemukan",
          description: "Pesanan tidak ditemukan",
        },
        unsavedChanges: {
          title: "Perubahan belum disimpan",
          description: "Ada perubahan yang belum disimpan",
        },
      },
      success: {
        title: "Pesanan selesai",
        description: "Pesanan selesai dan entri jurnal sudah dibukukan",
      },
      response: {
        id: "ID pesanan",
        status: "Status",
        total: "Total",
        journalEntryId: "ID entri jurnal",
      },
    },
  },

  // Order void
  orderVoid: {
    post: {
      title: "Batalkan pesanan",
      titleShort: "Batalkan pesanan",
      description:
        "Batalkan pesanan terbuka. Tindakan ini tidak bisa diurungkan.",
      widget: {
        tendered:
          "Pembayaran sudah dicatat. Item dan pesanan tidak bisa diubah lagi.",
        closed: "Pesanan ini sudah ditutup.",
        backToList: "Kembali ke daftar pesanan",
      },
      orderId: {
        label: "Pesanan",
        description: "Pesanan yang akan dibatalkan",
      },
      errors: {
        validation: {
          title: "Validasi gagal",
          description: "ID pesanan tidak valid",
        },
        unauthorized: {
          title: "Belum masuk",
          description: "Masuk untuk membatalkan pesanan",
        },
        forbidden: {
          title: "Akses ditolak",
          description: "Anda tidak punya akses ke pesanan ini",
        },
        conflict: {
          title: "Pesanan sudah tidak terbuka",
          description: "Hanya pesanan terbuka yang bisa dibatalkan",
        },
        server: {
          title: "Gangguan server",
          description: "Gagal membatalkan pesanan",
        },
        unknown: {
          title: "Kesalahan tidak diketahui",
          description: "Terjadi kesalahan tak terduga",
        },
        network: {
          title: "Gangguan jaringan",
          description: "Periksa koneksi, lalu coba lagi",
        },
        notFound: {
          title: "Pesanan tidak ditemukan",
          description: "Pesanan tidak ditemukan",
        },
        unsavedChanges: {
          title: "Perubahan belum disimpan",
          description: "Ada perubahan yang belum disimpan",
        },
      },
      success: {
        title: "Pesanan dibatalkan",
        description: "Pesanan sudah dibatalkan",
      },
      response: {
        id: "ID pesanan",
        status: "Status",
      },
    },
  },

  // Order get
  orderGet: {
    get: {
      title: "Ambil pesanan",
      titleShort: "Detail pesanan",
      description: "Ambil satu pesanan beserta item dan pembayarannya.",
      widget: {
        refund: "Kembalikan dana",
        addItem: "Tambah item",
        addPayment: "Tambah pembayaran",
        complete: "Selesaikan pesanan",
        void: "Batalkan pesanan",
        back: "Kembali",
        outstanding: "Sisa tagihan",
        fullyPaid: "Lunas",
        qtyTimesPrice: "×",
        loading: "Memuat pesanan...",
        noItems: "Tambahkan item pertama.",
        viewJournalEntry: "Lihat entri jurnal",
        voidedStamp: "Dibatalkan",
        completedReadOnly: "Pesanan ini sudah selesai dan tidak bisa diubah.",
        select: "Pilih pesanan",
      },
      orderId: {
        label: "ID pesanan",
        description: "Pesanan yang ingin diambil",
      },
      errors: {
        validation: {
          title: "Validasi gagal",
          description: "ID pesanan tidak valid",
        },
        unauthorized: {
          title: "Belum masuk",
          description: "Masuk untuk melihat pesanan",
        },
        forbidden: {
          title: "Akses ditolak",
          description: "Anda tidak punya akses ke pesanan ini",
        },
        conflict: { title: "Konflik", description: "Konflik data" },
        server: {
          title: "Gangguan server",
          description: "Gagal memuat pesanan",
        },
        unknown: {
          title: "Kesalahan tidak diketahui",
          description: "Terjadi kesalahan tak terduga",
        },
        network: {
          title: "Gangguan jaringan",
          description: "Periksa koneksi, lalu coba lagi",
        },
        notFound: {
          title: "Pesanan tidak ditemukan",
          description: "Pesanan tidak ditemukan",
        },
        unsavedChanges: {
          title: "Perubahan belum disimpan",
          description: "Ada perubahan yang belum disimpan",
        },
      },
      success: {
        title: "Pesanan dimuat",
        description: "Detail pesanan berhasil dimuat",
      },
      response: {
        id: "ID pesanan",
        orderNumber: "Nomor pesanan",
        sessionId: "ID sesi",
        customerId: "ID pelanggan",
        status: "Status",
        currency: "Mata uang",
        subtotal: "Subtotal",
        taxAmount: "Pajak",
        total: "Total",
        journalEntryId: "ID entri jurnal",
        createdAt: "Dibuat pada",
        items: "Item",
        itemId: "ID item",
        productId: "ID produk",
        description: "Deskripsi",
        quantity: "Jumlah",
        unitPrice: "Harga satuan",
        taxRate: "Tarif pajak",
        taxAmountItem: "Pajak",
        lineTotal: "Total baris",
        payments: "Pembayaran",
        paymentId: "ID pembayaran",
        method: "Metode",
        amount: "Jumlah",
        change: "Kembalian",
        reference: "Referensi",
      },
    },
  },

  // Order list
  orderList: {
    get: {
      title: "Penjualan dan struk",
      titleShort: "Penjualan dan struk",
      description:
        "Cari penjualan kasir dengan nomor struk, atau buka penjualan untuk melihat struk dan pengembalian dananya.",
      widget: {
        title: "Penjualan dan struk",
        subtitleAll: "Semua penjualan kasir, dari yang terbaru.",
        subtitleSession: "Penjualan pada sesi kasir ini, dari yang terbaru.",
        openRegister: "Buka layar kasir",
        colSale: "Penjualan",
        colTime: "Waktu (UTC)",
        colStatus: "Status",
        colTotal: "Total",
        count: "Penjualan: {{count}}",
        receiptNumber: "Nomor struk",
        receiptNumberHint:
          "Masukkan nomor lengkap yang tertera pada struk kasir.",
        completedOnHint: "Hari penjualan diselesaikan.",
        completedAt: "Selesai pada",
        allDates: "Semua tanggal",
        noMatch: "Tidak ada penjualan yang cocok",
        noMatchHint: "Periksa nomor struk atau hapus filter.",
        clearFilters: "Hapus filter",
        pageTotal: "Total halaman {{amount}}",
        newOrder: "Pesanan baru",
        empty: "Belum ada penjualan",
        emptyHint:
          "Penjualan yang dicatat di kasir akan muncul di sini beserta struknya.",
        back: "Kembali",
        backToTerminals: "Kembali ke daftar terminal",
        selectSession: "Pilih sesi",
        selectSessionHint: "Masukkan ID sesi untuk melihat pesanannya.",
        sessionTotal: "Total sesi",
        filterAll: "Semua",
        loading: "Memuat daftar pesanan...",
        ordersTotal: "pesanan",
        tapToView: "ketuk untuk melihat",
      },
      companyId: {
        label: "Perusahaan",
        description: "Perusahaan yang penjualan kasirnya akan ditampilkan",
      },
      sessionId: {
        label: "ID sesi",
        description: "Sesi yang pesanannya akan ditampilkan",
      },
      status: {
        label: "Status",
        description: "Saring berdasarkan status pesanan",
        placeholder: "Semua status",
      },
      page: { label: "Halaman", description: "Nomor halaman (mulai dari 1)" },
      pageSize: {
        label: "Per halaman",
        description: "Hasil per halaman (maksimal 100)",
      },
      errors: {
        validation: {
          title: "Validasi gagal",
          description: "Periksa kolom wajib",
        },
        unauthorized: {
          title: "Belum masuk",
          description: "Masuk untuk melihat daftar pesanan",
        },
        forbidden: {
          title: "Akses ditolak",
          description: "Anda tidak punya akses ke sesi ini",
        },
        conflict: { title: "Konflik", description: "Konflik data" },
        server: {
          title: "Gangguan server",
          description: "Gagal memuat daftar pesanan",
        },
        unknown: {
          title: "Kesalahan tidak diketahui",
          description: "Terjadi kesalahan tak terduga",
        },
        network: {
          title: "Gangguan jaringan",
          description: "Periksa koneksi, lalu coba lagi",
        },
        notFound: {
          title: "Sesi tidak ditemukan",
          description: "Sesi tidak ditemukan",
        },
        unsavedChanges: {
          title: "Perubahan belum disimpan",
          description: "Ada perubahan yang belum disimpan",
        },
      },
      success: {
        title: "Daftar pesanan dimuat",
        description: "Daftar pesanan berhasil dimuat",
      },
      response: {
        terminalName: "Kasir",
        count: "Total",
        id: "ID pesanan",
        orderNumber: "Struk",
        sessionId: "ID sesi",
        status: "Status",
        currency: "Mata uang",
        total: "Total",
        createdAt: "Dimulai",
      },
    },
  },

  // Product lookup (POS catalog search)
  productLookup: {
    get: {
      title: "Pencarian produk",
      titleShort: "Produk",
      description:
        "Cari produk di katalog berdasarkan nama atau SKU untuk melihat harga dan PPN.",
      widget: {
        title: "Produk",
        pickTitle: "Pilih produk",
        subtitle:
          "Cari lewat nama atau SKU. Kode batang yang dipindai harus sama persis.",
        back: "Kembali",
        loading: "Memuat produk",
        emptyTitle: "Belum ada produk",
        emptyMessage:
          "Produk yang ditambahkan ke katalog akan muncul di sini beserta harganya.",
        noMatchTitle: 'Tidak ada hasil yang cocok dengan "{{query}}"',
        noMatchMessage: "Periksa ejaan atau cari dengan SKU.",
        vat: "PPN {{rate}}",
        noVat: "Tanpa PPN",
        perUnit: "per {{unit}}",
      },
      companyId: {
        label: "Perusahaan",
        description: "Hanya produk milik perusahaan ini",
      },
      query: {
        label: "Cari produk",
        description: "Nama produk atau SKU. Kosongkan untuk melihat semua.",
        placeholder: "Nama atau SKU",
      },
      currency: {
        label: "Mata uang",
        description: "Hanya produk dengan harga dalam mata uang ini",
      },
      page: {
        label: "Halaman",
        description: "Nomor halaman, mulai dari 1",
      },
      pageSize: {
        label: "Per halaman",
        description: "Hasil per halaman, maksimal 50",
      },
      errors: {
        validation: {
          title: "Periksa kata pencarian",
          description: "Gunakan maksimal 120 karakter.",
        },
        unauthorized: {
          title: "Perlu masuk",
          description: "Masuk untuk mencari produk.",
        },
        forbidden: {
          title: "Tidak punya akses",
          description: "Anda bukan anggota perusahaan ini.",
        },
        conflict: {
          title: "Konflik",
          description: "Data sudah berubah. Muat ulang, lalu coba lagi.",
        },
        server: {
          title: "Pencarian gagal",
          description: "Terjadi kesalahan. Coba lagi.",
        },
        unknown: {
          title: "Pencarian gagal",
          description: "Terjadi kesalahan. Coba lagi.",
        },
        network: {
          title: "Tidak ada koneksi",
          description: "Periksa koneksi, lalu coba lagi.",
        },
        notFound: {
          title: "Tidak ditemukan",
          description: "Produk tidak ditemukan.",
        },
        unsavedChanges: {
          title: "Perubahan belum disimpan",
          description: "Selesaikan atau batalkan perubahan terlebih dahulu.",
        },
      },
      success: {
        title: "Produk ditemukan",
        description: "Hasil sudah memakai data terbaru.",
      },
      response: {
        id: "Produk",
        name: "Nama",
        sku: "SKU",
        type: "Jenis",
        basePrice: "Harga",
        currency: "Mata uang",
        defaultTaxRate: "Tarif PPN",
        unit: "Satuan",
      },
    },
  },

  // Order add payment
  orderAddPayment: {
    post: {
      title: "Tambah pembayaran",
      titleShort: "Tambah pembayaran",
      description: "Catat pembayaran untuk pesanan terbuka.",
      widget: {
        fullyPaid: "Lunas",
        backToOrder: "Kembali ke pesanan",
        amountDue: "Sisa tagihan",
        changeLabel: "Kembalian",
        changeHint: "Kembalikan kepada pelanggan",
        addAnotherPayment: "Tambah pembayaran lain",
      },
      orderId: {
        label: "ID pesanan",
        description: "Pesanan yang akan dibayar",
      },
      method: {
        label: "Metode pembayaran",
        description: "Cara pelanggan membayar",
        placeholder: "Pilih metode",
      },
      amount: {
        label: "Jumlah",
        description: "Jumlah yang diserahkan",
        placeholder: "0.00",
      },
      change: {
        label: "Kembalian",
        description: "Kembalian yang diberikan kepada pelanggan",
        placeholder: "0.00",
      },
      reference: {
        label: "Referensi",
        description: "Kode otorisasi kartu atau referensi transfer",
      },
      accountNodeId: {
        label: "Simpul akun",
        description: "Simpul akun penerima (menggantikan akun bawaan terminal)",
      },
      errors: {
        validation: {
          title: "Validasi gagal",
          description: "Periksa kolom wajib",
        },
        unauthorized: {
          title: "Belum masuk",
          description: "Masuk untuk menambah pembayaran",
        },
        forbidden: {
          title: "Akses ditolak",
          description: "Anda tidak punya akses ke pesanan ini",
        },
        conflict: {
          title: "Pesanan sudah tidak terbuka",
          description:
            "Pembayaran hanya bisa dicatat untuk pesanan yang terbuka",
        },
        server: {
          title: "Gangguan server",
          description: "Gagal mencatat pembayaran",
        },
        unknown: {
          title: "Kesalahan tidak diketahui",
          description: "Terjadi kesalahan tak terduga",
        },
        network: {
          title: "Gangguan jaringan",
          description: "Periksa koneksi, lalu coba lagi",
        },
        notFound: {
          title: "Pesanan tidak ditemukan",
          description: "Pesanan tidak ditemukan",
        },
        unsavedChanges: {
          title: "Perubahan belum disimpan",
          description: "Ada perubahan yang belum disimpan",
        },
      },
      success: {
        title: "Pembayaran dicatat",
        description: "Pembayaran sudah dicatat pada pesanan",
      },
      response: {
        id: "ID pembayaran",
        method: "Metode",
        amount: "Jumlah",
        change: "Kembalian",
        totalPaid: "Total dibayar",
        outstanding: "Sisa tagihan",
      },
    },
  },
};
