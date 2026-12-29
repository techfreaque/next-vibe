import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  category: "Penagihan",
  tags: {
    payment: "pembayaran",
    invoice: "faktur",
    ar: "piutang usaha",
    creditNote: "nota kredit",
  },
  post: {
    title: "Buat nota kredit",
    titleShort: "Nota kredit",
    description:
      "Terbitkan nota kredit untuk seluruh atau sebagian nilai faktur yang sudah dibukukan. Nota ini membalik pencatatan piutang, pendapatan, dan PPN terkait.",
    form: {
      title: "Buat nota kredit",
      description: "Terbitkan nota kredit untuk faktur yang sudah ada",
    },
    response: {
      success: "Nota kredit dibuat",
      message: "Pesan status",
      creditNote: {
        title: "Nota kredit",
        subtitle: "Rincian nota kredit yang dibuat",
        id: "ID nota kredit",
        invoiceId: "ID faktur asal",
        companyId: "ID perusahaan",
        currency: "Mata uang",
        status: "Status",
        amount: "Jumlah",
        reason: "Alasan",
        createdAt: "Waktu dibuat",
        updatedAt: "Waktu diperbarui",
      },
    },
    errors: {
      invalidCorrection:
        "Masukkan harga yang lebih rendah agar total faktur berkurang.",
      alreadyCorrected:
        "Harga barang ini sudah dikoreksi. Buka nota kredit untuk melihat koreksinya.",
      creditLines:
        "Masukkan item yang dikreditkan dengan jumlah positif dan tarif PPN sesuai faktur asal.",
      creditLimit:
        "Ini melebihi nilai yang masih bisa dikreditkan pada faktur ini.",
      originalPosting:
        "Rekonsiliasi jurnal faktur asal sebelum menerbitkan nota kredit.",
      posting:
        "Periksa mata uang perusahaan, periode akuntansi yang terbuka, dan akun pada jurnal asal.",
      unauthorized: {
        title: "Perlu masuk",
        description: "Perlu autentikasi",
      },
      validation: {
        title: "Kesalahan validasi",
        description: "Parameter tidak valid",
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
        description: "Akses ditolak",
      },
      notFound: {
        title: "Tidak ditemukan",
        description: "Faktur tidak ditemukan",
      },
      conflict: {
        title: "Nota kredit tidak bisa dibuat",
        description:
          "Nota kredit hanya dapat diterbitkan untuk faktur yang belum atau sudah dibayar",
      },
      unsavedChanges: {
        title: "Perubahan belum disimpan",
        description: "Ada perubahan yang belum disimpan",
      },
    },
    success: {
      title: "Berhasil",
      description: "Nota kredit dibuat dan jurnal dibukukan",
    },
    widget: {
      correctionHint: "Masukkan harga yang benar.",
      correctPrice: "Koreksi harga pada faktur",
      chooseLine: "Harga barang mana yang salah?",
      newPrice: "Harga satuan yang benar sebelum PPN",
      openAfter: "Sisa tagihan setelah koreksi {{amount}}",
      sentNote: "Nota kredit sudah dikirim",
      resendNote: "Kirim ulang",
      prepareSupplement: "Siapkan faktur untuk selisihnya",
      openAfterSupplement:
        "Setelah faktur tambahan diterbitkan, total yang harus dibayar pelanggan adalah {{amount}}.",
      supplementHint:
        "Tagih tambahan {{amount}} secara terpisah. Pembayaran yang sudah dicatat tetap terkait dengan faktur awal.",
      supplementLine: "{{item}} (selisih harga untuk {{reference}})",
      sendNote: "Kirim nota kredit",
      readFailed: "Gagal memuat faktur yang dipilih",
      retryRead: "Coba muat faktur lagi",
      number: "Nomor nota kredit",
      amountLabel: "{{label}} · {{amount}}",
      available: "Nilai yang bisa dikreditkan",
      dismiss: "Tutup",
      namedSource: "Faktur asal {{reference}}",
      sourceInvoice: "Faktur asal",
      changeInvoice: "Ganti faktur",
      openNamedNote: "Buka nota kredit {{reference}}",
      openNote: "Buka nota kredit",
      itemsHint:
        "Ubah jumlah atau harga sesuai yang Anda kreditkan. Anda memeriksa semuanya sebelum diterbitkan.",
      remainsAfter: "Total faktur setelah koreksi {{amount}}",
      settleCredit: "Kembalikan atau simpan",
      reviewCredit: "Tinjau nota kredit",
      backToItems: "Kembali ke daftar item",
      reviewStep: "Item yang dikreditkan",
      openNamedSource: "Buka faktur {{reference}}",
      openSource: "Buka faktur asal",
      chooseInvoice: "Pilih faktur yang sudah terbit",
      modes: {
        amount: "Jumlah uang",
        items: "Item yang dipilih",
        full: "Seluruh faktur",
      },
      amountQuestion: "Berapa kelebihannya?",
      amountHint: "Termasuk PPN. Pajaknya ikut dikoreksi.",
      amountLimit:
        "Paling banyak {{amount}} yang bisa dikreditkan. Masukkan jumlah yang lebih kecil.",
      amountLine: "Koreksi harga untuk {{reference}}",
      partial: "Item yang dipilih",
      creditTotal: "Jumlah yang akan dikreditkan",
      unavailable:
        "Tidak ada sisa nilai yang bisa dikreditkan pada faktur ini.",
      issue: "Terbitkan nota kredit",
      issued: "Nota kredit diterbitkan",
      back: "Kembali",
      submit: "Buat nota kredit",
    },
  },
  invoiceId: {
    label: "ID faktur",
    description: "Faktur yang akan dikreditkan",
    placeholder: "Masukkan ID faktur",
  },
  companyId: {
    label: "ID perusahaan",
    description: "Perusahaan yang menerbitkan nota kredit",
    placeholder: "Masukkan ID perusahaan",
  },
  reason: {
    label: "Alasan",
    description: "Alasan penerbitan nota kredit ini",
    placeholder: "Jelaskan alasan penerbitan nota kredit",
  },
  lineItems: {
    label: "Rincian item",
    description:
      "Isi item jika hanya sebagian yang akan dikreditkan. Jika dikosongkan, seluruh nilai faktur akan dikreditkan.",
    placeholder: "",
  },
};
