import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  category: "Penagihan",
  tags: {
    payment: "Pembayaran",
    invoice: "Faktur",
    ar: "Piutang usaha",
  },
  post: {
    title: "Faktur baru",
    titleShort: "Faktur baru",
    description: "Siapkan faktur untuk pelanggan.",
    form: {
      title: "Faktur baru",
      description: "Isi rincian faktur",
    },
    response: {
      success: "Faktur dibuat",
      message: "Pesan status",
      invoice: {
        title: "Faktur",
        subtitle: "Faktur yang dibuat",
        id: "ID faktur",
        companyId: "ID perusahaan",
        customerId: "ID pelanggan",
        invoiceSequenceNumber: "Nomor faktur",
        currency: "Mata uang",
        status: "Status",
        dueDate: "Jatuh tempo",
        notes: "Catatan",
        amount: "Nominal",
        createdAt: "Waktu pembuatan",
        updatedAt: "Pembaruan terakhir",
      },
    },
    errors: {
      unauthorized: {
        title: "Belum masuk",
        description: "Autentikasi diperlukan",
      },
      validation: {
        title: "Kesalahan validasi",
        description: "Parameter faktur tidak valid",
      },
      server: {
        title: "Kesalahan server",
        description: "Terjadi kesalahan internal pada server",
      },
      unknown: {
        title: "Kesalahan tidak dikenal",
        description: "Terjadi kesalahan yang tidak dikenal",
      },
      network: {
        title: "Gangguan jaringan",
        description: "Terjadi gangguan jaringan",
      },
      forbidden: {
        title: "Akses ditolak",
        description:
          "Hanya admin atau akuntan perusahaan ini yang bisa melakukannya",
      },
      notFound: {
        title: "Tidak ditemukan",
        description: "Perusahaan tidak ditemukan",
      },
      conflict: {
        title: "Konflik",
        description: "Terjadi konflik",
      },
      unsavedChanges: {
        title: "Perubahan belum disimpan",
        description: "Ada perubahan yang belum disimpan",
      },
    },
    success: {
      title: "Faktur dibuat",
      description: "Faktur dibuat sebagai draf",
    },
    widget: {
      issueOnly: "Terbitkan tanpa mengirim email",
      issuedNumber: "Faktur {{number}} telah diterbitkan",
      issuedWithoutEmail:
        "{{amount}} masih harus dibayar. Tidak ada email yang dikirim.",
      taxHelp: "Masukkan harga sebelum PPN. Totalnya sudah termasuk PPN.",
      sendNow: "Terbitkan faktur",
      customerMissing: "Pilih siapa yang menerima faktur ini.",
      closeDefaults: "Selesai",
      changeDefaults: "Ubah",
      suppliedOn: "diserahkan {{date}}",
      suppliedToday: "diserahkan hari ini",
      ownDate: "Tanggal sendiri",
      termsCustomerNamed: "Sesuai kesepakatan pelanggan: {{name}}",
      termsCustomer: "Sesuai kesepakatan pelanggan: {{days}} hari",
      termsStandard: "{{days}} hari",
      draftNext:
        "Jumlahnya {{amount}}. Sekarang kamu bisa memeriksa, menerbitkan, atau mengirim faktur.",
      draftSaved: "Draf faktur tersimpan",
      draftSavedNumber: "Draf faktur #{{number}} tersimpan",
      draftHint: "Simpan draf untuk ditinjau sebelum faktur diterbitkan.",
      items: "Rincian barang dan jasa",
      itemsDescription:
        "Rincian draf ini opsional. Gunakan tarif PPN dalam bentuk desimal dari 0 sampai 1.",
      itemsTotalError: "Total melebihi batas untuk satu faktur.",
      customerSelected: "Pelanggan dipilih",
      clearCustomer: "Hapus pilihan pelanggan",
      back: "Kembali",
      submit: "Simpan draf",
      saving: "Menyimpan draf…",
      retrySave: "Coba simpan draf lagi",
      saveFailed: "Draf faktur gagal disimpan",
      saveFailedHint:
        "Isian Anda masih ada. Periksa, lalu coba simpan draf lagi.",
      viewButton: "Lihat faktur",
    },
  },
  update: {
    title: "Ubah draf",
    titleShort: "Ubah",
    description:
      "Ubah pelanggan, tanggal, baris, atau catatan sebelum faktur dikirim.",
    submit: "Simpan perubahan",
    notFound: "Faktur ini tidak ada.",
    onlyDrafts:
      "Faktur ini sudah diterbitkan. Batalkan atau buat nota kredit untuk memperbaikinya.",
    invoiceId: { label: "Faktur", description: "Draf yang ingin diubah" },
    linesDescription:
      "Daftar lengkap baris. Baris dengan ID diubah, tanpa ID ditambahkan, yang tidak ada dihapus.",
    success: {
      title: "Draf tersimpan",
      description: "Faktur menampilkan perubahan Anda.",
    },
  },
  companyId: {
    label: "Perusahaan",
    description: "Perusahaan yang menerbitkan faktur ini",
    placeholder: "Masukkan ID perusahaan",
  },
  partnerId: {
    label: "Pelanggan",
    description:
      "Pilih pelanggan dari kontak Anda. Nama, email, dan jangka waktu pembayaran diambil darinya.",
  },
  paymentTermsId: {
    label: "Syarat pembayaran",
    description:
      "Cicilan dan diskon bayar cepat. Kosongkan untuk memakai syarat pelanggan.",
  },
  customerId: {
    label: "Akun pelanggan (daftar online)",
    description: "Cari pelanggan berdasarkan nama.",
    placeholder: "Masukkan ID pelanggan",
  },
  dueDate: {
    label: "Jatuh tempo",
    description:
      "Kosongkan untuk memakai syarat pembayaran pelanggan, atau 30 hari jika belum ada.",
    placeholder: "Pilih tanggal jatuh tempo",
  },
  currency: {
    code: "{{code}}",
    label: "Mata uang",
    description: "Mata uang faktur",
    placeholder: "Mata uang perusahaan",
  },
  notes: {
    label: "Catatan",
    description: "Catatan opsional yang tampil di faktur",
    placeholder: "Misalnya, tempo pembayaran 30 hari",
  },
  supplyDate: {
    label: "Tanggal penyerahan",
    description:
      "Tanggal penyerahan barang atau jasa. Jika kosong, tanggal penerbitan akan digunakan.",
  },
  vatTreatment: {
    label: "Perlakuan PPN",
    description:
      "PPN dalam negeri, pemungutan terbalik, atau pembebasan. Pemungutan terbalik dan penyerahan ke UE memerlukan nomor PPN pelanggan.",
    options: {
      DOMESTIC: "Penjualan dalam negeri dengan PPN",
      REVERSE_CHARGE_DOMESTIC: "Pemungutan terbalik dalam negeri",
      EU_SERVICES_REVERSE_CHARGE:
        "Jasa untuk perusahaan di UE (pemungutan terbalik)",
      EU_GOODS_EXEMPT: "Barang untuk perusahaan di UE (bebas PPN)",
      EU_TRIANGULAR: "Transaksi segitiga intra-UE (perantara)",
      EXPORT_EXEMPT: "Ekspor ke luar UE (bebas PPN)",
      SERVICES_OUTSIDE_EU:
        "Jasa ke pelanggan di luar UE (tidak kena PPN di sini)",
      EXEMPT: "Penyerahan yang dibebaskan dari PPN",
    },
  },
};
