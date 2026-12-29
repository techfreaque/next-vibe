import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  title: "Hentikan langganan buletin seseorang",
  description:
    "Masukkan alamat email untuk mencari langganan. Penghentian langganan tidak mengirim pemberitahuan.",
  failed: "Langganan tidak dapat dihentikan.",
  missing:
    "Tidak ada langganan untuk alamat email ini. Periksa kembali alamatnya, lalu coba lagi.",
  complete: "Pemeriksaan penghentian langganan selesai.",
  email: "Email pelanggan",
  emailRequired: "Masukkan alamat email pelanggan.",
  subscriptionId: "ID langganan",
  dryRun: "Simulasi",
  dryRunHelp: "Periksa hasilnya tanpa mengubah status langganan.",
  wouldRemove: "Langganan akan dihentikan",
  removed: "Langganan dihentikan",
  widget: {
    match: "Langganan ditemukan",
    name: "Nama pelanggan",
    removing: "Menghentikan langganan…",
    check: "Cari langganan",
    checking: "Memeriksa langganan…",
    confirm: "Hentikan langganan",
    cancel: "Kembali",
    eligible: "Periksa alamat email sebelum menghentikan langganan.",
    alreadyRemoved: "Langganan alamat ini sudah dihentikan",
    confirmAddress:
      "Hentikan langganan {{email}} tanpa mengirim pemberitahuan?",
    verifyAgain:
      "Periksa kembali alamat ini sebelum menghentikan langganannya.",
  },
};
