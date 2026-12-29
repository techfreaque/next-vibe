import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  category: "Penawaran harga",
  tags: {
    payment: "pembayaran",
    estimate: "penawaran harga",
    ar: "piutang usaha",
  },
  post: {
    title: "Penawaran harga baru",
    titleShort: "Penawaran harga baru",
    description:
      "Apa yang Anda tawarkan dan berapa harganya. Tetap draf sampai dikirim.",
    form: {
      title: "Buat penawaran harga",
      description: "Isi rincian penawaran harga",
    },
    response: {
      success: "Penawaran harga dibuat",
      message: "Pesan status",
      estimate: {
        title: "Penawaran harga",
        subtitle: "Penawaran harga yang dibuat",
        id: "ID penawaran",
        companyId: "ID perusahaan",
        estimateNumber: "Nomor penawaran",
        status: "Status",
        customerId: "ID pelanggan",
        customerEmail: "Email pelanggan",
        customerName: "Nama pelanggan",
        currency: "Mata uang",
        validUntil: "Berlaku sampai",
        title_field: "Judul",
        notes: "Catatan",
        terms: "Ketentuan",
        subtotal: "Subtotal",
        taxAmount: "Jumlah pajak",
        total: "Total",
        invoiceId: "ID faktur",
        createdAt: "Waktu dibuat",
        updatedAt: "Waktu diperbarui",
      },
    },
    errors: {
      unauthorized: {
        title: "Perlu masuk",
        description: "Perlu autentikasi",
      },
      validation: {
        title: "Kesalahan validasi",
        description: "Parameter penawaran harga tidak valid",
      },
      server: {
        title: "Kesalahan server",
        description: "Terjadi kesalahan internal server",
      },
      unknown: {
        title: "Kesalahan tak dikenal",
        description: "Terjadi kesalahan tak dikenal",
      },
      network: {
        title: "Gangguan jaringan",
        description: "Terjadi gangguan jaringan",
      },
      forbidden: {
        title: "Akses ditolak",
        description: "Perlu akses admin atau akuntan perusahaan ini",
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
      title: "Berhasil",
      description: "Draf penawaran harga berhasil dibuat",
    },
    widget: {
      send: "Kirim ke pelanggan",
      more: "Catatan dan ketentuan",
      linePlaceholder: "Apa yang ditawarkan?",
      otherRate: "Tarif lain",
      item: "Deskripsi",
      quantity: "Jumlah",
      price: "Harga satuan",
      vatRate: "PPN %",
      add: "Tambah item",
      remove: "Hapus item",
      empty: "Tambahkan barang atau jasa yang ingin Anda tawarkan.",
      summary: "Ringkasan",

      back: "Kembali",
      submit: "Simpan penawaran",
      viewButton: "Lihat penawaran",
    },
  },
  companyId: {
    label: "ID perusahaan",
    description: "Perusahaan yang menerbitkan penawaran harga ini",
    placeholder: "Masukkan ID perusahaan",
  },
  opportunityId: {
    label: "Peluang",
    description:
      "Peluang tempat penawaran ini berada. Peluang maju saat penawaran dikirim dan dimenangkan saat pelanggan menerima.",
  },
  update: {
    title: "Ubah penawaran",
    titleShort: "Ubah",
    description:
      "Ubah pelanggan, item, harga, dan catatan. Bisa dilakukan sampai penawaran dikirim.",
    linesDescription:
      "Semua item penawaran. Yang tidak disertakan akan dihapus.",
    success: "Penawaran disimpan",
    submit: "Simpan penawaran",
    notFound: "Penawaran ini sudah tidak ada.",
    onlyDrafts:
      "Penawaran ini sudah dikirim. Duplikat jika Anda ingin mengubahnya.",
  },
  partnerId: {
    label: "Pelanggan",
    description:
      "Pilih pelanggan dari kontak Anda. Nama dan email diambil darinya.",
  },
  customerId: {
    label: "ID pelanggan",
    description: "UUID pelanggan (opsional)",
    placeholder: "Masukkan ID pelanggan",
  },
  customerEmail: {
    label: "Email pelanggan",
    description: "Alamat email pelanggan",
    placeholder: "customer@example.com",
  },
  customerName: {
    label: "Nama pelanggan",
    description: "Nama pelanggan",
    placeholder: "Masukkan nama pelanggan",
  },
  currency: {
    code: "{{code}}",
    label: "Mata uang",
    description: "Mata uang penawaran harga",
    placeholder: "Mata uang perusahaan",
  },
  validUntil: {
    label: "Berlaku sampai",
    description: "Tanggal terakhir penawaran ini berlaku",
    placeholder: "Pilih tanggal berakhir",
  },
  title: {
    label: "Judul",
    description: "Judul singkat untuk penawaran ini",
    placeholder: "Mis. Penawaran desain ulang situs web",
  },
  notes: {
    label: "Catatan",
    description: "Catatan opsional yang tampil pada penawaran",
    placeholder: "Mis. Harga berlaku selama 30 hari",
  },
  terms: {
    label: "Ketentuan",
    description: "Ketentuan pembayaran atau pengiriman",
    placeholder: "Mis. 50% di muka, 50% saat serah terima",
  },
  lines: {
    label: "Rincian item",
    description: "Item dalam penawaran harga ini",
  },
};
