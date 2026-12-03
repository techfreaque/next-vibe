import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  category: "Pembayaran",
  tags: {
    payment: "payment",
    admin: "admin",
  },
  post: {
    title: "Lengkapi harga di Stripe",
    titleShort: "Harga Stripe",
    description:
      "Buat harga untuk semua paket langganan dan paket kredit di akun Stripe yang terhubung, sesuai mata uang dan bahasa. Harga dicari dengan kunci pencarian. Operasi aman diulang dan tidak menyimpan ID harga di .env. Simulasi menampilkan harga yang sudah ada dan yang belum tersedia.",
    fields: {
      dryRun: {
        label: "Simulasi",
        description: "Tampilkan daftar harga tanpa membuat entri apa pun",
      },
    },
    response: {
      dryRun: "Simulasi",
      stripeMode: "Mode Stripe",
      existing: "Sudah ada",
      created: "Baru dibuat",
      missing: "Belum ada",
      prices: "Harga",
      lookupKey: "Kunci pencarian",
      priceId: "ID harga",
      productId: "ID produk",
      amount: "Jumlah",
      status: "Status",
    },
    widget: {
      hint: "Jalankan sekali per akun Stripe setiap kali harga berubah. Saat pelanggan membayar, sistem juga bisa membuat harga yang belum ada.",
      submit: "Lengkapi harga",
      summary:
        "Stripe {{mode}}: {{existing}} sudah ada, {{created}} baru dibuat, {{missing}} belum ada",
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
      description: "Hanya admin yang dapat mengelola harga Stripe",
    },
    notFound: {
      title: "Tidak ditemukan",
      description: "Sumber daya tidak ditemukan",
    },
    conflict: {
      title: "Konflik",
      description: "Data Stripe berubah saat proses berjalan. Jalankan lagi",
    },
    server: {
      title: "Kesalahan server",
      description: "Harga Stripe gagal dilengkapi",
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
      "Stripe belum dikonfigurasi (STRIPE_SECRET_KEY belum tersedia)",
  },
  success: {
    title: "Selesai",
    description: "Harga Stripe sudah diperiksa",
  },
};
