import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  post: {
    title: "NOWPayments CLI",
    titleShort: "NOWPayments",
    description: "Jalankan tunnel ngrok untuk meneruskan webhook NOWPayments",
    category: "Pembayaran",
    tags: {
      nowpayments: "NOWPayments",
      cli: "CLI",
      webhook: "Webhook",
    },
    form: {
      title: "Tunnel NOWPayments",
      description:
        "Jalankan tunnel ngrok agar webhook NOWPayments bisa diterima secara lokal",
      fields: {
        port: {
          label: "Port",
          description: "Port lokal yang diteruskan lewat tunnel (bawaan: 3000)",
          placeholder: "3000",
        },
      },
    },
    errors: {
      notInstalled: {
        instructions:
          "Cara memasang ngrok:\n\n1. Buka https://ngrok.com/download\n2. Unduh ngrok untuk platform Anda\n3. Ekstrak dan pindahkan ke PATH\n4. Jalankan: ngrok authtoken YOUR_AUTH_TOKEN (ambil token di https://dashboard.ngrok.com/get-started/your-authtoken)\n\nAnda juga bisa memasangnya lewat pengelola paket:\n- macOS: brew install ngrok/ngrok/ngrok\n- Linux: snap install ngrok\n- Windows: choco install ngrok",
        title: "ngrok belum terpasang",
        description: "Tunnel memerlukan ngrok. Pasang ngrok lalu coba lagi.",
      },
      validationFailed: {
        title: "Kesalahan validasi",
        description: "Parameter tidak valid",
      },
      networkError: {
        title: "Kesalahan jaringan",
        description: "Koneksi jaringan gagal",
      },
      unauthorized: {
        title: "Autentikasi diperlukan",
        description: "Autentikasi diperlukan",
      },
      forbidden: {
        title: "Akses ditolak",
        description: "Akses ditolak",
      },
      notFound: {
        title: "Tidak ditemukan",
        description: "Sumber daya tidak ditemukan",
      },
      serverError: {
        noTunnelUrl: "URL tunnel ngrok tidak dapat dibaca",
        title: "Kesalahan server",
        description: "Gagal menjalankan tunnel",
      },
      unknownError: {
        title: "Kesalahan tidak diketahui",
        description: "Terjadi kesalahan yang tidak diketahui",
      },
      unsavedChanges: {
        title: "Perubahan belum disimpan",
        description: "Ada perubahan yang belum disimpan",
      },
      conflict: {
        title: "Konflik",
        description: "Konflik sumber daya",
      },
    },
    success: {
      title: "Tunnel berhasil dijalankan",
      description: "Tunnel ngrok sedang berjalan",
    },
  },
};
