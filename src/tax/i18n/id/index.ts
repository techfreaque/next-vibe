import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  category: "Pajak",
  endpointCategories: {
    tax: "Pajak",
    taxRates: "Tarif pajak",
    taxReports: "Laporan pajak",
  },

  rate: {
    details: "Rincian tarif",
    create: {
      title: "Tambah tarif pajak",
      titleShort: "Tambah tarif pajak",
      description: "Tambahkan tarif pajak untuk perusahaan Anda",
      widget: {
        save: "Buat tarif pajak",
        backToList: "Kembali ke daftar tarif pajak",
      },
      companyId: {
        label: "Perusahaan",
        description: "Perusahaan yang menggunakan tarif pajak ini",
        placeholder: "Pilih perusahaan",
      },
      name: {
        label: "Nama",
        description: "Nama yang menjelaskan tarif pajak",
        placeholder: "Misalnya VAT 20%",
      },
      code: {
        label: "Kode",
        description: "Kode singkat untuk tarif pajak ini",
        placeholder: "Misalnya AT-VAT20",
      },
      type: {
        label: "Jenis pajak",
        description: "Kategori pajak",
        placeholder: "Pilih jenis pajak",
      },
      rate: {
        label: "Tarif",
        description: "Tarif pajak dalam desimal (0.2 = 20%)",
        placeholder: "0.2000",
      },
      country: {
        label: "Negara",
        description: "Negara tempat tarif pajak ini berlaku (opsional)",
        placeholder: "Misalnya AT",
      },
      region: {
        label: "Wilayah",
        description:
          "Wilayah atau negara bagian tempat tarif ini berlaku (opsional)",
        placeholder: "Misalnya Wina",
      },
      isDefault: {
        label: "Tarif bawaan",
        description: "Gunakan tarif ini sebagai bawaan untuk item baru",
      },
      response: {
        id: "ID tarif pajak",
        code: "Kode tarif pajak",
        name: "Nama tarif pajak",
      },
      success: {
        title: "Tarif pajak ditambahkan",
        description: "Tarif pajak ditambahkan ke perusahaan Anda",
      },
      errors: {
        validation: {
          title: "Kesalahan validasi",
          description: "Periksa isian, lalu coba lagi",
        },
        unauthorized: {
          title: "Perlu masuk",
          description: "Masuk terlebih dahulu",
        },
        forbidden: {
          title: "Akses ditolak",
          description: "Anda tidak memiliki izin untuk mengelola tarif pajak",
        },
        notFound: {
          title: "Tidak ditemukan",
          description: "Perusahaan tidak ditemukan",
        },
        conflict: {
          title: "Kode sudah dipakai",
          description: "Tarif pajak dengan kode ini sudah ada",
        },
        server: {
          title: "Gangguan server",
          description: "Terjadi kesalahan internal",
        },
        network: {
          title: "Gangguan jaringan",
          description: "Terjadi gangguan jaringan",
        },
        unknown: {
          title: "Kesalahan tak dikenal",
          description: "Terjadi kesalahan tak terduga",
        },
        unsavedChanges: {
          title: "Perubahan belum disimpan",
          description: "Ada perubahan yang belum disimpan",
        },
      },
    },
    list: {
      title: "Tarif pajak",
      titleShort: "Tarif pajak",
      description: "Semua tarif pajak yang sudah diatur untuk perusahaan Anda",
      widget: {
        actions: "Tindakan",
        retry: "Coba lagi",
        previous: "Sebelumnya",
        next: "Berikutnya",
        addRate: "Tambah tarif",
        labelDefault: "Bawaan",
        labelActive: "Aktif",
        labelInactive: "Nonaktif",
        labelEdit: "Ubah",
        labelDelete: "Nonaktifkan",
        anyCountry: "Semua negara",
        labelCompound: "Majemuk",
        empty: "Belum ada tarif pajak",
        emptySetup:
          "Atur tarif pajak yang dipakai perusahaan Anda pada faktur.",
        columnRate: "Tarif pajak",
        columnTypeRateActions: "Jenis / Tarif / Status",
        backToCatalog: "← Produk",
      },
      companyId: {
        label: "Perusahaan",
        description: "Perusahaan yang tarif pajaknya akan ditampilkan",
        placeholder: "Pilih perusahaan",
      },
      country: {
        label: "Filter negara",
        description: "Filter menurut kode negara (opsional)",
        placeholder: "Misalnya AT",
      },
      type: {
        label: "Filter jenis",
        description: "Filter menurut jenis pajak (opsional)",
        placeholder: "Pilih jenis pajak",
      },
      page: {
        label: "Halaman",
        description: "Nomor halaman (mulai dari 1)",
      },
      pageSize: {
        label: "Per halaman",
        description: "Jumlah hasil per halaman (maksimal 100)",
      },
      response: {
        total: "Total",
        rates: "Tarif pajak",
        rate: {
          id: "ID",
          company: "Perusahaan",
          name: "Nama",
          code: "Kode",
          type: "Jenis",
          rate: "Tarif",
          country: "Negara",
          region: "Wilayah",
          isDefault: "Bawaan",
          isActive: "Aktif",
          isCompound: "Majemuk",
          createdAt: "Dibuat",
          updatedAt: "Diperbarui",
          validFrom: "Berlaku sejak",
          validTo: "Berlaku sampai",
        },
      },
      success: {
        title: "Tarif pajak dimuat",
        description: "Tarif pajak berhasil dimuat",
      },
      errors: {
        validation: {
          title: "Kesalahan validasi",
          description: "Periksa isian, lalu coba lagi",
        },
        unauthorized: {
          title: "Perlu masuk",
          description: "Masuk terlebih dahulu",
        },
        forbidden: {
          title: "Akses ditolak",
          description: "Anda tidak memiliki izin untuk melihat tarif pajak",
        },
        notFound: {
          title: "Tidak ditemukan",
          description: "Perusahaan tidak ditemukan",
        },
        conflict: { title: "Konflik", description: "Terjadi konflik" },
        server: {
          title: "Gangguan server",
          description: "Terjadi kesalahan internal",
        },
        network: {
          title: "Gangguan jaringan",
          description: "Terjadi gangguan jaringan",
        },
        unknown: {
          title: "Kesalahan tak dikenal",
          description: "Terjadi kesalahan tak terduga",
        },
        unsavedChanges: {
          title: "Perubahan belum disimpan",
          description: "Ada perubahan yang belum disimpan",
        },
      },
      validOn: {
        label: "Berlaku pada",
        description:
          "Tampilkan hanya tarif yang berlaku secara hukum pada tanggal ini",
      },
    },
    update: {
      title: "Edit tarif pajak",
      titleShort: "Edit tarif",
      description: "Ubah tarif pajak",
      widget: {
        save: "Simpan tarif pajak",
        backToList: "Kembali ke daftar tarif pajak",
        failed: "Tarif pajak tidak tersimpan",
        subtitle: "{{company}} · {{code}}",
        notFoundTitle: "Tarif pajak ini sudah tidak ada",
        notFoundMessage:
          "Tarif mungkin sudah dihapus atau milik perusahaan yang tidak dapat Anda buka. Pilih tarif lain dari daftar.",
        loadErrorTitle: "Gagal memuat tarif pajak",
      },
      rateId: {
        label: "ID tarif pajak",
        description: "ID tarif pajak yang akan diperbarui",
        placeholder: "Pilih tarif pajak",
      },
      name: {
        label: "Nama",
        description: "Nama baru untuk tarif pajak",
        placeholder: "Misalnya VAT 20%",
      },
      rate: {
        label: "Tarif",
        description: "Tarif pajak baru dalam desimal (0.2 = 20%)",
        placeholder: "0.2000",
      },
      isDefault: {
        label: "Tarif bawaan",
        description: "Gunakan tarif ini sebagai bawaan untuk item baru",
      },
      isActive: {
        label: "Aktif",
        description: "Menunjukkan apakah tarif pajak ini masih aktif",
      },
      response: {
        updated: "Diperbarui",
      },
      success: {
        title: "Tarif pajak disimpan",
        description: "Tarif pajak telah diperbarui",
      },
      errors: {
        validation: {
          title: "Kesalahan validasi",
          description: "Periksa isian, lalu coba lagi",
        },
        unauthorized: {
          title: "Perlu masuk",
          description: "Masuk terlebih dahulu",
        },
        forbidden: {
          title: "Akses ditolak",
          description: "Anda tidak memiliki izin untuk mengelola tarif pajak",
        },
        notFound: {
          title: "Tidak ditemukan",
          description: "Tarif pajak tidak ditemukan",
        },
        conflict: { title: "Konflik", description: "Terjadi konflik" },
        server: {
          title: "Gangguan server",
          description: "Terjadi kesalahan internal",
        },
        network: {
          title: "Gangguan jaringan",
          description: "Terjadi gangguan jaringan",
        },
        unknown: {
          title: "Kesalahan tak dikenal",
          description: "Terjadi kesalahan tak terduga",
        },
        unsavedChanges: {
          title: "Perubahan belum disimpan",
          description: "Ada perubahan yang belum disimpan",
        },
      },
    },
    delete: {
      title: "Nonaktifkan tarif pajak",
      titleShort: "Nonaktifkan tarif",
      description:
        "Berhenti memakai tarif ini. Dokumen yang sudah ada tetap menyimpannya.",
      widget: {
        backToList: "Kembali ke daftar tarif pajak",
        warning:
          "Tarif pajak ini akan dinonaktifkan. Tindakan ini tidak bisa dibatalkan.",
        confirmTitle: "Nonaktifkan tarif pajak ini?",
        confirmDescription:
          "Tarif yang sudah nonaktif tidak bisa dipakai pada faktur. Rincian pada faktur yang sudah ada tetap sama.",
        confirmButton: "Ya, nonaktifkan",
        cancelButton: "Batal",
      },
      rateId: {
        label: "ID tarif pajak",
        description: "ID tarif pajak yang akan dinonaktifkan",
        placeholder: "Pilih tarif pajak",
      },
      response: {
        deleted: "Dinonaktifkan",
      },
      success: {
        title: "Tarif pajak dinonaktifkan",
        description: "Tarif pajak telah dinonaktifkan",
      },
      errors: {
        validation: {
          title: "Kesalahan validasi",
          description: "Periksa isian, lalu coba lagi",
        },
        unauthorized: {
          title: "Perlu masuk",
          description: "Masuk terlebih dahulu",
        },
        forbidden: {
          title: "Akses ditolak",
          description: "Anda tidak memiliki izin untuk mengelola tarif pajak",
        },
        notFound: {
          title: "Tidak ditemukan",
          description: "Tarif pajak tidak ditemukan",
        },
        conflict: { title: "Konflik", description: "Terjadi konflik" },
        server: {
          title: "Gangguan server",
          description: "Terjadi kesalahan internal",
        },
        network: {
          title: "Gangguan jaringan",
          description: "Terjadi gangguan jaringan",
        },
        unknown: {
          title: "Kesalahan tak dikenal",
          description: "Terjadi kesalahan tak terduga",
        },
        unsavedChanges: {
          title: "Perubahan belum disimpan",
          description: "Ada perubahan yang belum disimpan",
        },
      },
    },
  },

  figures: {
    title: "Angka pajak",
    description:
      "PPN kurang bayar, pajak penjualan dan pembelian, serta pajak menurut tarif sebagai angka untuk dasbor.",
    only: "Hanya angka ini",
    vatDue: {
      label: "PPN kurang bayar",
      description: "Dari SPT Masa PPN periode terpilih atau bulan lalu",
    },
    byRate: "Pajak tercatat per jenis dan tarif",
  },
  report: {
    documents: { title: "Bukti transaksi" },
    title: "Pajak menurut tarif",
    titleShort: "Pajak menurut tarif",
    description:
      "Tinjau pajak yang tercatat pada faktur penjualan, nota kredit, tagihan pemasok, dan penjualan kasir.",
    widget: {
      retry: "Buat ulang laporan",
      scope:
        "Faktur mengikuti tanggal pencatatan di buku besar yang terhubung, atau tanggal pembuatan faktur. Pembelian mengikuti tanggal tagihan. Penjualan kasir memakai tanggal penyelesaian dalam UTC dan mencakup baris dengan tarif positif atau pajak tercatat. Jika faktur terbit dan penjualan kasir tercatat pada entri buku besar yang sama, faktur mewakili penjualan itu.",
      empty:
        "Faktur yang terbit, nota kredit, tagihan pemasok, dan penjualan kasir yang memuat pajak tampil di sini menurut tarif.",
      range: "{{from}} sampai {{to}}",
      total: "Total",
      previousMonth: "Tampilkan bulan sebelumnya",
      unknownRate: "Tarif tidak tersedia",
      run: "Buat laporan",
      running: "Membuat laporan…",
      scopeHint:
        "Bandingkan pajak penjualan dan pembelian menurut tarif untuk satu perusahaan dan periode.",
      selectCompany: "Pilih perusahaan untuk laporan ini.",
      subtitle: "{{company}} · {{from}} sampai {{to}}",
      errorTitle: "Gagal memuat laporan pajak",
      emptyTitle: "Tidak ada dokumen berpajak pada periode ini",
      back: "Kembali",
      openVatReturn: "Buka draf pelaporan VAT",
      period: {
        label: "Periode",
        thisMonth: "Bulan ini",
        lastMonth: "Bulan lalu",
        thisQuarter: "Kuartal ini",
        thisYear: "Tahun ini",
        custom: "Pilih sendiri",
      },
      kpi: {
        salesTax: "Pajak atas penjualan",
        salesBase: "Penjualan kena pajak",
        purchaseTax: "Pajak atas pembelian",
        purchaseBase: "Pembelian kena pajak",
      },
    },
    currency: {
      label: "Mata uang",
      placeholder: "Mata uang perusahaan",
      description: "Secara bawaan, gunakan mata uang perusahaan.",
    },
    currencies: { EUR: "EUR", PLN: "PLN", USD: "USD", GBP: "GBP" },
    companyId: {
      label: "Perusahaan",
      description: "Perusahaan yang akan dibuatkan laporan pajak",
      placeholder: "ID perusahaan",
    },
    dateFrom: {
      label: "Dari",
      description: "Tanggal mulai periode laporan",
      placeholder: "Awal bulan ini",
    },
    dateTo: {
      label: "Sampai",
      description: "Tanggal akhir periode laporan",
      placeholder: "Hari ini",
    },
    response: {
      rows: "Baris laporan",
      row: {
        direction: "Jenis dokumen",
        rate: "Tarif pajak",
        taxableAmount: "Dasar pengenaan pajak",
        taxAmount: "Pajak",
      },
    },
    success: {
      title: "Laporan pajak dibuat",
      description: "Laporan pajak berhasil dimuat",
    },
    errors: {
      validation: {
        title: "Kesalahan validasi",
        description:
          "Pilih tanggal akhir yang sama dengan atau sesudah tanggal mulai.",
      },
      unauthorized: {
        title: "Perlu masuk",
        description: "Masuk terlebih dahulu",
      },
      forbidden: {
        title: "Perlu akses laporan pajak",
        description:
          "Anda tidak memiliki izin untuk melihat laporan pajak perusahaan ini.",
      },
      notFound: {
        title: "Tidak ditemukan",
        description: "Perusahaan tidak ditemukan",
      },
      conflict: { title: "Konflik", description: "Terjadi konflik" },
      server: {
        title: "Gangguan server",
        description: "Terjadi kesalahan internal",
      },
      network: {
        title: "Gangguan jaringan",
        description: "Terjadi gangguan jaringan",
      },
      unknown: {
        title: "Kesalahan tak dikenal",
        description: "Terjadi kesalahan tak terduga",
      },
      unsavedChanges: {
        title: "Perubahan belum disimpan",
        description: "Ada perubahan yang belum disimpan",
      },
    },
  },

  enums: {
    reportDirection: {
      nonDeductible: "VAT pemasok yang tidak dapat dikreditkan",
      reverseCharge: "PPN yang wajib disetor penerima",
      posSales: "Penjualan kasir",
      sales: "Faktur penjualan",
      creditNotes: "Nota kredit penjualan",
      purchases: "Tagihan pemasok",
    },
    taxType: {
      vat: "VAT",
      gst: "GST",
      sales: "Pajak penjualan",
      withholding: "Pajak yang dipotong",
      none: "Tanpa pajak / Bebas pajak",
    },
  },

  tags: {
    tax: "pajak",
    rate: "tarif",
    create: "buat",
    list: "daftar",
    update: "perbarui",
    delete: "hapus",
    report: "laporan",
  },
};
