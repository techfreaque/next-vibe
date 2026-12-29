import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  errors: {
    noCompany:
      "Akun pendapatan dan dimensi analitik hanya bisa dipakai pada dokumen milik perusahaan.",
    revenueAccount:
      "Pilih akun pendapatan aktif milik perusahaan ini yang bisa dibukukan.",
    dimension: "Pilih pusat biaya atau proyek aktif milik perusahaan ini.",
    product: "Pilih produk dari daftar produk perusahaan ini.",
    noPrice: "“{{item}}” belum punya harga. Isi harganya.",
    amount: "Periksa jumlah dan harga baris ini.",
  },
};
