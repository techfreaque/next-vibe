import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  group: {
    title: "Ubah harga satu kelompok",
    category: "Kelompok produk",
    percent: "Perubahan harga",
    hint: "Masukkan 5 untuk menaikkan harga sebesar 5%. Gunakan tanda minus untuk menurunkannya.",
    apply: "Ubah harga jual",
    saved: "Harga {{count}} produk berubah sebesar {{change}}.",
    view: "Lihat produk dalam kelompok",
    categoryError: "Pilih kelompok yang berisi produk perusahaan ini.",
    percentError: "Masukkan persentase di atas −100 hingga 1000, selain nol.",
    scope:
      "Harga jual kelompok berubah. Dokumen penjualan lama tetap memakai harga sebelumnya dan aturan daftar harga tetap berlaku.",
    preview: "Periksa harga baru",
    before: "Harga saat ini",
    after: "Harga baru",
    example: "{{before}} → {{after}}",
  },
  tags: {
    products: "produk",
  },
  enums: {
    productType: {
      service: "Jasa",
      physical: "Barang",
      digital: "Digital",
    },
  },
  title: "Ubah produk terpilih",
  titleShort: "Ubah produk",
  description:
    "Atur satu kolom di banyak produk sekaligus: jenis, kategori, aktif, satuan, mata uang, atau tarif pajak.",
  success: {
    title: "Produk diperbarui",
    description: "Setiap produk terpilih menunjukkan apakah ia berubah.",
  },
  fields: {
    ids: "Produk",
    type: "Jenis",
    categoryId: "Kategori",
    isActive: "Aktif",
    isActiveHint:
      "Produk nonaktif tetap ada di dokumen lama, tetapi tidak muncul di dokumen baru.",
    unit: "Satuan",
    unitPlaceholder: "mis. buah, jam, kg",
    currency: "Mata uang",
    defaultTaxRate: "Tarif pajak bawaan",
    defaultTaxRateHint: "Dalam pecahan: 0,2 berarti 20 %.",
  },
  response: {
    updated: "Diubah",
    failed: "Tidak diubah",
    results: "Hasil per produk",
  },
  errors: {
    noChange: "Pilih satu kolom untuk diubah.",
    validation: {
      title: "Periksa nilainya",
      description: "Nilai belum diisi atau formatnya salah.",
    },
    network: {
      title: "Tidak ada koneksi",
      description: "Server tidak dapat dihubungi. Coba lagi.",
    },
    unauthorized: {
      title: "Masuk dulu",
      description: "Produk dimiliki oleh sebuah akun.",
    },
    forbidden: {
      title: "Tidak diizinkan",
      description: "Mengubah produk perusahaan memerlukan hak admin.",
    },
    notFound: {
      title: "Tidak ditemukan",
      description: "Beberapa produk tidak ada.",
    },
    server: {
      title: "Kesalahan server",
      description: "Ada masalah di pihak kami. Coba lagi.",
    },
    unknown: {
      title: "Kesalahan tak terduga",
      description: "Coba lagi atau muat ulang halaman.",
    },
    unsavedChanges: {
      title: "Perubahan belum disimpan",
      description: "Simpan atau buang perubahan Anda dulu.",
    },
    conflict: {
      title: "Konflik",
      description: "Perubahan lain lebih dulu masuk. Muat ulang dan coba lagi.",
    },
  },
};
