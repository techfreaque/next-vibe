import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  category: "Produk",
  tags: {
    products: "produk",
    admin: "admin",
  },
  post: {
    title: "Masukkan paket langganan dan paket kredit ke katalog",
    titleShort: "Sinkron katalog paket",
    description:
      "Menulis setiap paket langganan dan paket kredit dari konfigurasi harga ke katalog produk, dengan satu harga per mata uang. Item yang dihentikan dinonaktifkan. Berjalan setiap hari.",
    response: {
      companies: "Perusahaan",
      created: "Produk dibuat",
      updated: "Produk diperbarui",
      prices: "Harga ditulis",
      deactivated: "Dinonaktifkan",
    },
    widget: {
      hint: "Berjalan sendiri setiap hari. Aman dijalankan manual: baris dicocokkan lewat SKU, tidak pernah ganda.",
      submit: "Sinkronkan sekarang",
      summary:
        "{{companies}} perusahaan, {{created}} dibuat, {{updated}} diperbarui, {{prices}} harga, {{deactivated}} dinonaktifkan",
    },
  },
  catalog: {
    monthly: "{{name}} (bulanan)",
    yearly: "{{name}} (tahunan)",
    oneTime: "{{name}}",
    descMonthly: "{{credits}} kredit setiap bulan, ditagih bulanan.",
    descYearly: "{{credits}} kredit setiap bulan, ditagih setahun sekali.",
    descOneTime: "{{credits}} kredit, isi ulang sekali bayar untuk pelanggan.",
  },
  task: {
    description:
      "Menjaga katalog produk tetap sama dengan harga paket langganan dan paket kredit",
  },
  errors: {
    validation: {
      title: "Input tidak valid",
      description: "Periksa permintaan",
    },
    unauthorized: {
      title: "Belum masuk",
      description: "Masuk sebagai admin",
    },
    forbidden: {
      title: "Khusus admin",
      description: "Hanya admin yang boleh menyinkronkan katalog",
    },
    notFound: {
      title: "Tidak ditemukan",
      description: "Data tidak ditemukan",
    },
    conflict: {
      title: "Konflik",
      description: "Data berubah, jalankan lagi",
    },
    server: {
      title: "Kesalahan server",
      description: "Katalog paket gagal disinkronkan",
    },
    network: {
      title: "Kesalahan jaringan",
      description: "Permintaan tidak sampai ke server",
    },
    unknown: {
      title: "Kesalahan tak dikenal",
      description: "Terjadi masalah yang tidak terduga",
    },
    unsavedChanges: {
      title: "Perubahan belum disimpan",
      description: "Simpan atau buang perubahan dulu",
    },
  },
  success: {
    title: "Tersinkron",
    description: "Katalog paket sudah terbaru",
  },
};
