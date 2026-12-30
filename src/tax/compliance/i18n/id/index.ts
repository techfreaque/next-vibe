import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tags: { compliance: "Kepatuhan", tax: "Pajak" },
  enums: {
    vatTreatment: {
      domestic: "Penjualan domestik dengan PPN",
      reverseChargeDomestic: "Reverse charge domestik",
      euServices: "Jasa ke bisnis UE (reverse charge)",
      euGoods: "Barang ke bisnis UE (bebas PPN)",
      euTriangular: "Transaksi segitiga intra-UE (perantara)",
      export: "Ekspor ke luar UE (bebas PPN)",
      servicesOutsideEu:
        "Jasa ke pelanggan di luar UE (tidak kena PPN di sini)",
      euOss: "Penjualan ke konsumen UE dengan PPN negaranya (OSS)",
      exempt: "Penyerahan bebas PPN",
    },
    severity: {
      error: "Memblokir penerbitan",
      warning: "Periksa",
      info: "Catatan",
    },
  },
  issues: {
    issuerAddressMissing:
      "Tambahkan jalan, kota, dan kode pos perusahaan. Faktur wajib mencantumkan alamat lengkap.",
    issuerRegistrationMissing:
      "Tambahkan nomor registrasi perusahaan (IČO). Nomor ini wajib tampil di setiap faktur.",
    issuerRegistrationInvalid:
      "Nomor registrasi (IČO) tidak valid. Harus terdiri dari 8 digit dengan digit pemeriksa.",
    issuerTaxIdMissing:
      "Tambahkan nomor pajak (DIČ). Nomor ini wajib tampil di setiap faktur.",
    issuerTaxIdInvalid:
      "Nomor pajak (DIČ) tidak valid. Harus terdiri dari 10 digit.",
    issuerVatIdMissing:
      "Tambahkan ID PPN (IČ DPH). Perusahaan terdaftar PPN wajib mencantumkannya di faktur.",
    issuerVatIdInvalid:
      "ID PPN (IČ DPH) tidak valid. Formatnya adalah SK diikuti 10 digit.",
    customerVatIdMissing:
      "Tambahkan ID PPN pelanggan pada alamat penagihan. Reverse charge dan penyerahan UE memerlukannya.",
    customerVatIdInvalid: "ID PPN pelanggan tidak valid.",
    customerNotForeignEu:
      "Perlakuan UE memerlukan ID PPN pelanggan dari negara UE lain.",
    customerNotDomestic:
      "Reverse charge domestik memerlukan ID PPN pelanggan dari negara Anda.",
    treatmentNotAllowed:
      "Perlakuan PPN ini tidak sesuai dengan rezim PPN perusahaan. Pilih perlakuan lain atau perbarui rezimnya.",
    treatmentRequiresZeroRate:
      "Reverse charge dan penyerahan bebas PPN tidak dikenai PPN. Atur setiap baris ke 0 %.",
    rateNotValidOnDate:
      "PPN {{rate}} % tidak berlaku pada {{date}}. Gunakan tarif yang berlaku pada tanggal penyerahan.",
    zeroRateWithoutReason:
      "Ada baris dengan PPN 0 % pada penjualan domestik. Pilih perlakuan bebas PPN atau reverse charge yang sesuai.",
    issueDeadlinePassed:
      "Diterbitkan {{days}} hari setelah penyerahan. Batas hukumnya adalah {{limit}} hari.",
    regimeNotElected:
      "Belum ada rezim PPN yang dicatat. ERP memperlakukan perusahaan sebagai wajib PPN hingga Anda memilihnya.",
    chartTemplateMismatch:
      "Bagan akun tidak berasal dari templat untuk negara ini.",
    taxRatesMissing:
      "Tarif pajak untuk negara ini belum ada. Tambahkan agar dokumen dapat menggunakannya.",
    taxRatesOutdated:
      "Beberapa tarif pajak aktif sudah tidak berlaku hari ini. Nonaktifkan atau tetapkan tanggal berakhirnya.",
    fiscalProviderMissing:
      "Penjualan tunai dan kartu memerlukan mesin kasir eKasa tersertifikasi. Penjualan POS tetap diblokir sampai ada yang terhubung.",
    eInvoicingUpcoming:
      "E-faktur terstruktur mulai wajib pada {{date}}. Ekspor Peppol UBL sudah siap.",
    vatThresholdNear:
      "Omzet tahun kalender ini adalah {{turnover}}. Pendaftaran PPN wajib di atas {{threshold}}.",
    vatThresholdExceeded:
      "Omzet tahun kalender ini adalah {{turnover}}, melewati ambang batas PPN {{threshold}}. Segera daftar PPN.",
  },
  review: {
    title: "Pemeriksaan kepatuhan negara",
    titleShort: "Pemeriksaan kepatuhan",
    description:
      "Periksa detail perusahaan, rezim PPN, tarif pajak, dan celah pengaturan untuk negara ini.",
    company: {
      label: "Perusahaan",
      description: "Perusahaan yang akan diperiksa",
    },
    disclaimer:
      "Kami menyediakan perangkat lunak, bukan nasihat pajak. Pastikan pelaporan Anda bersama konsultan pajak.",
    country: "Aturan negara",
    regime: "Rezim PPN",
    findings: "Temuan",
    findingCode: "Temuan",
    findingSeverity: "Tingkat",
    allClear:
      "Tidak ada celah pengaturan ditemukan untuk pemeriksaan negara ini.",
    countries: {
      SK: "Slovakia",
      DE: "Jerman",
      AT: "Austria",
      XX: "Umum (tanpa aturan negara)",
    },
    facts: {
      title: "Yang disiapkan ERP",
      vatReturn: "Draf dan ekspor SPT PPN",
      statements: "Draf laporan keuangan negara",
      fiscal: "Struk fiskal",
      eInvoicing: "E-faktur wajib mulai",
      yes: "Tersedia",
      no: "Tidak tersedia untuk negara ini",
      notRequired: "Tidak diwajibkan",
      required: "Wajib, melalui mesin kasir eKasa tersertifikasi",
    },
    actions: {
      company: "Edit detail perusahaan",
      regime: "Pilih rezim PPN",
      rates: "Tinjau tarif pajak",
      chart: "Atur bagan akun",
      vatReturn: "Buka SPT PPN",
      fiscal: "Buka pengaturan fiskal POS",
    },
    pickCompany: "Pilih perusahaan untuk diperiksa.",
    back: "Kembali",
    loading: "Menjalankan pemeriksaan pengaturan…",
    errors: {
      validation: {
        title: "Permintaan tidak valid",
        description: "Pilih perusahaan yang Anda ikuti.",
      },
      unauthorized: {
        title: "Perlu masuk",
        description: "Masuk untuk memeriksa kepatuhan.",
      },
      forbidden: {
        title: "Tidak ada akses",
        description: "Anda bukan anggota perusahaan ini.",
      },
      notFound: {
        title: "Perusahaan tidak ditemukan",
        description: "Perusahaan tidak ada atau tidak aktif.",
      },
      conflict: {
        title: "Konflik",
        description: "Data perusahaan berubah saat diperiksa. Coba lagi.",
      },
      server: {
        title: "Pemeriksaan gagal",
        description: "Pemeriksaan kepatuhan tidak dapat dijalankan. Coba lagi.",
      },
      network: {
        title: "Gangguan jaringan",
        description: "Periksa koneksi Anda lalu coba lagi.",
      },
      unknown: {
        title: "Kesalahan tak terduga",
        description: "Terjadi kesalahan. Coba lagi.",
      },
      unsavedChanges: {
        title: "Perubahan belum disimpan",
        description: "Simpan atau batalkan perubahan Anda terlebih dahulu.",
      },
    },
    success: {
      title: "Kepatuhan diperiksa",
      description: "Temuan mencerminkan data perusahaan saat ini.",
    },
  },
};
