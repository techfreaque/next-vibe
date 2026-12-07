import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  enums: {
    accountType: {
      ASSET: "Aset",
      LIABILITY: "Liabilitas",
      EQUITY: "Ekuitas",
      REVENUE: "Pendapatan",
      EXPENSE: "Beban",
    },
    accountSubtype: {
      CURRENT_ASSET: "Aset lancar",
      FIXED_ASSET: "Aset tetap",
      BANK: "Bank",
      CASH: "Kas",
      ACCOUNTS_RECEIVABLE: "Piutang usaha",
      INVENTORY: "Persediaan",
      PREPAID: "Beban dibayar di muka",
      ACCOUNTS_PAYABLE: "Utang usaha",
      VAT_PAYABLE: "Utang PPN",
      VAT_RECEIVABLE: "Piutang PPN",
      ACCRUED_LIABILITY: "Beban akrual",
      SHORT_TERM_DEBT: "Utang jangka pendek",
      LONG_TERM_DEBT: "Utang jangka panjang",
      SHARE_CAPITAL: "Modal saham",
      RETAINED_EARNINGS: "Laba ditahan",
      REVENUE_SALES: "Pendapatan penjualan",
      REVENUE_SERVICE: "Pendapatan jasa",
      COGS: "Harga pokok penjualan",
      PAYROLL: "Penggajian",
      RENT: "Sewa",
      UTILITIES: "Utilitas",
      OPEX: "Beban operasional",
      FINANCIAL_INCOME: "Pendapatan keuangan",
      FINANCIAL_EXPENSE: "Beban keuangan",
      TAX_EXPENSE: "Beban pajak",
      GOODS_RECEIVED_NOT_INVOICED: "Barang diterima belum ditagih",
      CUSTOMER_ADVANCE: "Uang muka pelanggan",
      SUPPLIER_ADVANCE: "Uang muka pemasok",
      EMPLOYEE_PAYABLE: "Utang penggantian biaya karyawan",
      OTHER: "Lainnya",
    },
  },
  post: {
    title: "Buat akun",
    titleShort: "Akun baru",
    description: "Tambahkan akun khusus ke bagan akun perusahaan",
    companyId: {
      label: "Perusahaan",
      description: "Perusahaan yang bagan akunnya akan menerima akun ini",
      placeholder: "Pilih perusahaan",
    },
    code: {
      label: "Kode akun",
      description: "Kode angka unik untuk akun ini",
      placeholder: "mis. 1150",
    },
    name: {
      label: "Nama akun",
      description: "Nama yang menjelaskan fungsi akun",
      placeholder: "mis. Kas kecil",
    },
    type: {
      label: "Jenis akun",
      description: "Klasifikasi akun tingkat atas",
      placeholder: "Pilih jenis",
    },
    subtype: {
      label: "Subjenis akun",
      description: "Klasifikasi terperinci di dalam jenis akun",
      placeholder: "Pilih subjenis",
    },
    parentId: {
      label: "Akun induk",
      description: "Mengelompokkan akun ini di bawah akun lain dalam laporan",
      placeholder: "Tidak ada (tingkat atas)",
    },
    response: {
      id: "Akun",
      code: "Kode",
      name: "Nama",
    },
    errors: {
      unauthorized: {
        title: "Perlu masuk",
        description: "Masuk untuk melanjutkan",
      },
      validation: {
        title: "Kesalahan validasi",
        description: "Periksa semua kolom wajib",
      },
      forbidden: {
        title: "Akses ditolak",
        description: "Izin tidak mencukupi",
      },
      server: {
        title: "Kesalahan server",
        description: "Gagal membuat akun",
      },
      unknown: {
        title: "Kesalahan tak dikenal",
        description: "Terjadi kesalahan yang tidak terduga",
      },
      conflict: {
        title: "Kode sudah dipakai",
        description: "Akun dengan kode ini sudah ada",
      },
      network: {
        title: "Gangguan jaringan",
        description: "Tidak dapat terhubung ke server",
      },
      notFound: {
        title: "Tidak ditemukan",
        description: "Perusahaan tidak ditemukan",
      },
      unsavedChanges: {
        title: "Perubahan belum disimpan",
        description: "Masih ada perubahan yang belum disimpan",
      },
    },
    success: {
      title: "Akun dibuat",
      description: "Akun sudah ditambahkan",
    },
    widget: {
      viewButton: "Buka akun",
      addAnotherButton: "Tambah akun lain",
      back: "Kembali",
      save: "Buat akun",
      sectionAccount: "Akun",
      sectionClassification: "Klasifikasi",
    },
  },
  title: "Buat akun",
  description: "Tambahkan akun khusus",
  category: "Bagan akun",
  tag: "Akun",
};
