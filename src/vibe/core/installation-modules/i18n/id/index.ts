import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  title: "Modul",
  change: "Ubah modul",
  description: "Pilih modul yang tersedia di instalasi ini.",
  loading: "Memuat modul…",
  enabled: "Aktif",
  disabled: "Nonaktif",
  locked: "Semua modul tersedia di instalasi ini.",
  requiredBy: "Dipakai oleh {{names}}",
  requires: "Perlu {{names}}",
  background:
    "Pembayaran, pencatatan otomatis, dan tugas penting tetap berjalan meski modul dinonaktifkan.",
  changeOn: "Mengaktifkan modul ini juga akan mengaktifkan {{names}}.",
  changeOff: "Menonaktifkan modul ini juga akan menonaktifkan {{names}}.",
  apply: "Terapkan perubahan",
  cancel: "Batal",
  reviewFirst: "Periksa modul yang terdampak, lalu konfirmasikan perubahan.",
  changed: "Pengaturan modul telah berubah. Periksa dan coba lagi.",
  unavailable: "Pengaturan modul tidak tersedia.",
  denied:
    "Modul {{module}} sedang nonaktif. Admin dapat mengaktifkannya di Pengaturan > Modul.",
  signInRequired: "Masuk untuk memakai ini.",
  preview: "Tinjau perubahan",
  back: "Kembali",
  continue: "Lanjut",
  skip: "Lewati dulu",
  retry: "Coba lagi",
  modules: {
    website: {
      name: "Situs web",
      description:
        "Halaman publik, pendaftaran, dan pemakaian tanpa akun. Jika nonaktif, semua alamat mengarah ke halaman masuk dan Anda yang membuat pengguna.",
    },
    creditSales: {
      name: "Penjualan kredit",
      description:
        "Semua orang melihat harga dan paket lalu membeli kredit. Jika nonaktif, semua orang memakai batas yang Anda atur dan meminta tambahan ke Anda.",
    },
    invoicing: {
      name: "Pelanggan dan faktur",
      description: "Penagihan rutin dan pengingat pembayaran tetap berjalan.",
    },
    purchasing: {
      name: "Pembelian dan pengeluaran",
      description: "Catat pembelian, tagihan pemasok, dan pengeluaran.",
    },
    accounting: {
      name: "Pembukuan dan pajak",
      description: "Kelola pembukuan dan siapkan laporan pajak.",
    },
    bank: {
      name: "Bank",
      description: "Impor dan cocokkan transaksi bank.",
    },
    stock: {
      name: "Stok dan produk",
      description: "Kelola produk dan pantau stok.",
    },
    pointOfSale: {
      name: "Kasir",
      description: "Terima pembayaran dan catat penjualan di kasir.",
    },
    projects: {
      name: "Proyek",
      description: "Rencanakan proyek dan catat waktu kerja.",
    },
    people: {
      name: "Karyawan",
      description: "Kelola karyawan, cuti, dan jadwal kerja.",
    },
    assets: {
      name: "Aset",
      description: "Catat aset dan penyusutannya.",
    },
    sales: {
      name: "Penjualan dan kontrak",
      description: "Pantau peluang penjualan dan kontrak.",
    },
    marketing: {
      name: "Calon pelanggan dan referral",
      description:
        "Tindak lanjuti calon pelanggan dan beri imbalan untuk referral.",
    },
    newsletter: {
      name: "Buletin",
      description:
        "Buletin dan rangkaian email, lengkap dengan pendaftaran dan berhenti berlangganan.",
    },
    support: {
      name: "Dukungan dan email",
      description: "Tangani tiket bantuan dan kotak masuk bersama.",
    },
    documents: {
      name: "Dokumen",
      description: "Simpan dan cari dokumen bisnis.",
    },
    ai: {
      name: "Chat AI",
      description: "Chat dengan AI dan buat konten multimedia.",
    },
    reports: {
      name: "Laporan",
      description: "Tinjau anggaran dan kinerja bisnis.",
    },
    browser: {
      name: "Kendali browser",
      description:
        "AI membuka halaman di browser sungguhan, mengklik, dan mengisi formulir.",
      danger:
        "AI bertindak dengan semua akun yang sudah login di browser itu. Hanya administrator yang bisa memakainya.",
    },
    desktop: {
      name: "Kendali komputer",
      description:
        "AI melihat layar komputer ini serta memakai mouse dan keyboard-nya.",
      danger:
        "AI bisa membuka, membaca, dan mengubah semua yang ada di komputer ini. Komputernya harus punya layar. Hanya administrator yang bisa memakainya.",
    },
    vibewerkCloud: {
      name: "Vibewerk Cloud",
      description:
        "Pesanan dan instalasi Vibewerk Cloud. Hanya di situs Vibewerk.",
    },
  },
};
