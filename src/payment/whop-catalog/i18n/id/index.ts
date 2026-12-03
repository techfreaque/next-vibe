import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  category: "Pembayaran",
  tags: {
    payment: "payment",
    admin: "admin",
  },
  post: {
    title: "Sinkronkan katalog Whop",
    titleShort: "Katalog Whop",
    description:
      "Buat semua paket langganan dan paket kredit di akun Whop yang terhubung. Setiap paket punya satu produk dan tiap kombinasi interval, mata uang, dan harga punya satu varian. Sistem mencarinya lewat kunci kami di metadata. Operasi aman diulang. Simulasi menampilkan entri yang sudah ada dan yang belum tersedia.",
    fields: {
      dryRun: {
        label: "Simulasi",
        description: "Tampilkan daftar varian tanpa membuat entri apa pun",
      },
    },
    response: {
      dryRun: "Simulasi",
      environment: "Lingkungan Whop",
      accountId: "Akun Whop",
      existing: "Sudah ada",
      created: "Baru dibuat",
      missing: "Belum ada",
      variants: "Varian",
      key: "Kunci",
      variantId: "ID varian",
      productId: "Produk Whop",
      amount: "Jumlah",
      status: "Status",
      purchaseUrl: "Tautan pembelian",
    },
    widget: {
      hint: "Jalankan sekali per akun Whop setiap kali harga berubah. Saat pelanggan membayar, sistem juga bisa membuat varian yang belum ada.",
      submit: "Sinkronkan katalog",
      summary:
        "Whop {{environment}} ({{accountId}}): {{existing}} sudah ada, {{created}} baru dibuat, {{missing}} belum ada",
    },
  },
  errors: {
    validation: {
      title: "Masukan tidak valid",
      description: "Periksa permintaan",
    },
    unauthorized: {
      title: "Belum masuk",
      description: "Masuk sebagai admin",
    },
    forbidden: {
      title: "Khusus admin",
      description: "Hanya admin yang dapat menyinkronkan katalog Whop",
    },
    notFound: {
      title: "Tidak ditemukan",
      description: "Sumber daya tidak ditemukan",
    },
    conflict: {
      title: "Konflik",
      description: "Data Whop berubah saat proses berjalan. Jalankan lagi.",
    },
    server: {
      title: "Kesalahan server",
      description: "Katalog Whop gagal disinkronkan",
    },
    network: {
      title: "Kesalahan jaringan",
      description: "Permintaan tidak sampai ke server",
    },
    unknown: {
      title: "Kesalahan tidak diketahui",
      description: "Terjadi kegagalan tak terduga",
    },
    unsavedChanges: {
      title: "Perubahan belum disimpan",
      description: "Simpan atau buang perubahan terlebih dahulu",
    },
    notConfigured:
      "Whop belum dikonfigurasi (kunci API untuk WHOP_ENVIRONMENT yang aktif belum tersedia)",
    syncFailed: "Sinkronisasi katalog Whop gagal: {{error}}",
  },
  success: {
    title: "Selesai",
    description: "Katalog Whop sudah diperiksa",
  },
};
