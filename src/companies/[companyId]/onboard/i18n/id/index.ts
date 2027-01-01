import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  enums: {
    chart: {
      DE_SKR03: "SKR03",
      DE_SKR04: "SKR04",
    },
    country: {
      AT: "Austria (AT)",
      DE: "Jerman (DE)",
      XX: "Bagan umum (atur tarif pajak secara manual)",
      SK: "Slowakia (SK)",
    },
  },
  tags: {
    companies: "perusahaan",
    onboard: "pengaturan awal perusahaan",
    setup: "pengaturan awal",
  },
  post: {
    title: "Siapkan akuntansi",
    titleShort: "Siapkan akuntansi",
    description:
      "Pasang bagan akun dan siapkan akun kas serta bank untuk pembukuan.",
    companyId: { label: "Perusahaan", description: "Perusahaan" },
    chart: "Bagan akun",
    country: {
      genericPreview:
        "Menambahkan bagan akun umum. Atur tarif pajak sebelum menerbitkan faktur.",
      regionalPreview:
        "Memakai bagan akun dan pengaturan PPN bawaan negara tersebut.",
      label: "Templat akuntansi",
      description:
        "Pilih Austria atau Jerman jika perusahaan terdaftar di sana. Untuk negara lain, pilih bagan akun umum.",
      placeholder: "Pilih templat",
    },
    period: {
      title: "Periode akuntansi pertama",
      open: "Buka periode ini saat pengaturan awal",
      description:
        "Periode bawaan adalah bulan ini. Ubah tanggal untuk memakai periode tahunan atau periode pilihan Anda.",
      name: "Nama periode",
      start: "Tanggal mulai",
      end: "Tanggal akhir",
      proposal: "Usulan periode {{name}}, dari {{start}} sampai {{end}}",
      kept: "Kalender fiskal yang sudah ada tetap berlaku.",
      invalid:
        "Masukkan nama periode dan tanggal akhir yang sama dengan atau setelah tanggal mulai.",
      opened: "Periode {{name}} sudah terbuka untuk pembukuan.",
      view: "Lihat periode akuntansi",
      viewHint: "Tinjau kalender fiskal Anda.",
      createHint: "Tentukan tanggal sebelum membukukan jurnal pertama.",
    },
    errors: {
      validation: {
        title: "Kesalahan validasi",
        description: "Periksa semua kolom",
      },
      unauthorized: {
        title: "Belum masuk",
        description: "Masuk untuk menyiapkan akuntansi perusahaan",
      },
      forbidden: { title: "Akses ditolak", description: "Perlu akses admin" },
      conflict: {
        title: "Bagan akun saat ini memakai templat negara lain",
        description:
          "Tinjau bagan akun yang sudah ada sebelum mengganti templat akuntansi.",
      },
      profileMismatch:
        "Pilih templat akuntansi sesuai negara pada profil perusahaan.",
      server: {
        title: "Kesalahan server",
        description: "Gagal menyelesaikan pengaturan awal",
      },
      unknown: {
        title: "Kesalahan tak dikenal",
        description: "Terjadi kesalahan tak terduga",
      },
      network: {
        title: "Gangguan jaringan",
        description: "Periksa koneksi Anda",
      },
      notFound: {
        title: "Perusahaan tidak ditemukan",
        description: "Perusahaan ini tidak ditemukan",
      },
      unsavedChanges: {
        title: "Perubahan belum disimpan",
        description: "Masih ada perubahan yang belum disimpan",
      },
    },
    success: {
      title: "Pengaturan akuntansi selesai",
      description:
        "Bagan akun sudah siap. Anda bisa membuka periode dan mulai membuat dokumen.",
    },
    widget: {
      books: "Pengaturan pembukuan",
      setupCounts: "Akun siap {{accounts}} · Tarif pajak ditambahkan {{rates}}",
      invoiceHint:
        "Siapkan draf untuk perusahaan ini. Anda bisa meninjaunya sebelum diterbitkan.",
      submit: "Siapkan akuntansi",
      company: "Perusahaan: {{name}}",
      back: "Kembali",
      cashAndBankReady: "Akun kas dan bank siap dipakai untuk pembukuan.",
      nextHint: "Buka periode akuntansi sebelum membukukan jurnal.",
      period: "Buat periode",
      invoice: "Buat draf faktur",
    },
    response: {
      accountsCreated: "Akun ditambahkan",
      accountsSkipped: "Akun yang sudah ada",
      taxRatesCreated: "Tarif pajak ditambahkan",
      cashAccountId: "ID akun kas",
      bankAccountId: "ID akun bank",
      success: "Berhasil",
    },
  },
};
