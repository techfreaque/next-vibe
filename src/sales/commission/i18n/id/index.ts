import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tags: {
    sales: "Penjualan",
    commission: "Komisi",
  },
  enums: {
    basis: {
      invoiced: "Saat ditagih",
      paid: "Saat dibayar",
    },
    source: {
      opportunity: "Penanggung jawab peluang CRM",
      salesOrder: "Pembuat pesanan penjualan",
      none: "Tanpa sales",
    },
    action: {
      save: "Simpan skema",
      remove: "Hapus skema",
    },
  },
  report: {
    title: "Komisi penjualan",
    titleShort: "Komisi",
    description:
      "Berapa yang didapat setiap sales dalam satu periode: penjualan bersih dari faktur, dikurangi nota kredit untuk retur, dikali tarif komisinya.",
    submit: "Hitung komisi",
    success: "Komisi dihitung",
    howItWorks:
      "Sales adalah penanggung jawab peluang di CRM, jika tidak ada maka pembuat pesanan penjualan. Nota kredit mengurangi komisi sales awal di bulan nota itu diterbitkan. Semua jumlah belum termasuk PPN.",
    ownOnly: "Anda hanya melihat komisi Anda sendiri.",
    unattributedNote:
      "{{count}} faktur belum punya sales. Buat faktur dari peluang CRM atau pesanan penjualan agar sales-nya tercatat.",
    withoutPlanNote:
      "{{count}} sales tidak punya skema komisi maupun tarif bawaan perusahaan. Komisi mereka tampil 0.",
    noSales: "Tidak ada faktur atau nota kredit di periode ini.",
    unattributed: "Tanpa sales",
    noPlan: "Tanpa skema",
    creditNote: "nota kredit",
  },
  plan: {
    title: "Skema komisi",
    titleShort: "Skema",
    description:
      "Atur tarif komisi untuk seorang sales, atau tarif bawaan perusahaan untuk semua yang belum punya skema sendiri.",
    submit: "Simpan",
    success: "Skema komisi diperbarui",
    companyDefault: "Bawaan perusahaan",
    noPlans: "Belum ada skema komisi.",
    everyone: "Semua yang belum punya tarif sendiri",
  },
  fields: {
    currency: "Mata uang",
    invoiceCount: "Jumlah faktur",
    creditNoteCount: "Jumlah nota kredit",
    plan: "Skema komisi",
    companyId: "Perusahaan",
    from: "Dari",
    fromHelp: "Kosong: tanggal 1 bulan ini.",
    to: "Sampai",
    reportCompanyName: "Perusahaan",
    ownOnly: "Hanya komisi sendiri",
    salespeople: "Komisi per sales",
    totals: "Total",
    unattributedCount: "Faktur tanpa sales",
    withoutPlanCount: "Sales tanpa skema",
    documents: "Faktur dan nota kredit",
    salesperson: "Sales",
    salespersonUserId: "Sales (ID pengguna)",
    salespersonHelp:
      "Anggota perusahaan ini. Kosong: tarif bawaan perusahaan untuk semua yang belum punya skema sendiri.",
    action: "Tindakan",
    ratePercent: "Tarif",
    ratePercentHelp: "Persen dari penjualan bersih (tanpa PPN), 0 sampai 100.",
    basis: "Dihitung",
    basisHelp:
      "Saat ditagih: masuk ke bulan tanggal faktur. Saat dibayar: masuk ke bulan saat faktur lunas.",
    plans: "Skema komisi",
    updatedAt: "Perubahan terakhir",
    invoicedNet: "Ditagih (bersih)",
    creditedNet: "Nota kredit (bersih)",
    commissionBase: "Dasar komisi",
    commission: "Komisi",
    invoiceNumber: "Nomor",
    invoiceDate: "Tanggal",
    paidDate: "Lunas",
    source: "Ditentukan oleh",
    net: "Bersih",
  },
  errors: {
    validation: {
      title: "Periksa isian",
      description: "Ada nilai yang kosong atau tidak valid.",
    },
    network: {
      title: "Masalah koneksi",
      description: "Permintaan tidak sampai ke server. Coba lagi.",
    },
    unauthorized: {
      title: "Perlu masuk",
      description: "Masuk untuk melihat komisi.",
    },
    forbidden: {
      title: "Tidak ada akses",
      description: "Peran Anda di perusahaan ini tidak mengizinkannya.",
    },
    notFound: {
      title: "Tidak ditemukan",
      description: "Perusahaan tersebut tidak ada di sini.",
    },
    server: {
      title: "Kesalahan server",
      description: "Perhitungan gagal. Coba lagi nanti.",
    },
    unknown: {
      title: "Kesalahan tak terduga",
      description: "Terjadi kesalahan. Coba lagi.",
    },
    unsavedChanges: {
      title: "Perubahan belum disimpan",
      description: "Simpan atau buang perubahan Anda dulu.",
    },
    conflict: {
      title: "Konflik",
      description:
        "Orang lain mengubahnya di saat yang sama. Muat ulang lalu coba lagi.",
    },
    invalidRange: "Tanggal akhir lebih awal dari tanggal mulai.",
    rateRequired: "Isi tarif untuk menyimpan skema.",
    notMember: "Orang ini bukan anggota aktif perusahaan.",
  },
};
