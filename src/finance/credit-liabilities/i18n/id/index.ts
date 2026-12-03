import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  title: "Liabilitas kredit pelanggan",
  description:
    "Tinjau liabilitas yang dibukukan untuk paket kredit berbayar yang terkait dengan perusahaan ini.",
  tag: "Liabilitas kredit",
  company: "Perusahaan",
  choose:
    "Pilih perusahaan untuk melihat liabilitas kreditnya dalam pembukuan.",
  empty: "Tidak ada catatan kredit berbayar yang terkait",
  account: "Akun buku besar",
  currency: "Mata uang",
  amount: "Saldo tercatat",
  asOf: "Per tanggal",
  reportDay: "Hingga {{date}} (UTC)",
  scope:
    "Laporan ini hanya mencakup jurnal penjualan, pengembalian dana, pengakuan pendapatan, dan pembalikan yang terkait dengan perusahaan. Kredit dompet dan nominal yang belum terverifikasi kaitannya dengan perusahaan dikecualikan.",
  ledgerScope:
    "Buka akun untuk melihat seluruh buku besarnya, termasuk jurnal di luar laporan ini.",
  supplierLink: "Tinjau saldo prabayar pemasok",
  errors: {
    validation: {
      title: "Periksa perusahaan yang dipilih",
      description: "Pilih perusahaan aktif yang dapat Anda akses.",
    },
    forbidden: {
      title: "Akses ke perusahaan diperlukan",
      description: "Anda tidak memiliki akses ke perusahaan ini.",
    },
    server: {
      title: "Gagal memuat liabilitas kredit",
      description: "Coba muat ulang laporan.",
    },
  },
};
