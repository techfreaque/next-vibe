import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  anomalyMail: {
    member: "Keanggotaan Whop kedua pada akun yang sama ({{amount}})",
    checkoutTwice: "Checkout Whop yang sama dibayar dua kali ({{amount}})",
    sameCheckout:
      "Checkout Whop yang sama dibayar lagi dan membuat keanggotaan kedua.",
    activePlan:
      "Keanggotaan Whop kedua dibayar pada akun yang sudah memiliki paket aktif.",
    untrackedRenewal:
      "Whop kembali menagih keanggotaan yang tidak tercatat di paket saat ini.",
    packIntro:
      "Whop menerima dua pembayaran pada checkout yang sama. Pembayaran kedua mendapat kredit tersendiri.",
    account: "Akun",
    primary: "Keanggotaan saat ini",
    extra: "Keanggotaan tambahan",
    payment: "Pembayaran",
    checkout: "Checkout",
    credits: "Kredit untuk keanggotaan tambahan",
    renewal: "Perpanjangan otomatis",
    untracked: "Putuskan di Whop",
    stopped: "Dinonaktifkan pada akhir periode",
    stopFailed: "Gagal dinonaktifkan. Batalkan di Whop.",
    failed: "Checkout gagal dalam {{hours}} jam",
    risk: "Periksa kemungkinan uji coba kartu sebelum mempertahankan pembayaran.",
    action:
      "Putuskan di Whop apakah pembayaran tambahan akan dipertahankan atau dikembalikan. Setelah pengembalian dikonfirmasi, kredit terkait akan ditarik.",
    first: "Pembayaran pertama",
    second: "Pembayaran kedua",
    unknown: "Tidak diketahui",
  },
  reviewMail: {
    methodsSubject: "Risiko tinggi pada akun {{id}}",
    methodsIntro:
      "Beberapa metode pembayaran dicoba dalam {{minutes}} menit. Periksa percobaan dan riwayat akun.",
    earlierPayments: "Pembelian yang sudah dibayar",
    method: "Metode pembayaran",
    action: "Yang perlu dilakukan",
    decide:
      "Buka peninjauan dan putuskan pembayaran mana yang akan dipertahankan atau dikembalikan.",
    verifyOutcome:
      "Buka berkas pembayaran untuk memeriksa hasil yang tercatat.",
    reviewList: "Pembayaran untuk ditinjau",
    automaticRefunds: "Pengembalian dana otomatis",
    amount: "Jumlah",
    account: "Akun",
    dossier: "Riwayat akun",
    payment: "Pembayaran",
    risk: "Risiko",
    signals: "Sinyal",
    refund: "Pengembalian dana",
    clearSubject: "Pembayaran {{id}} perlu keputusan pengembalian dana",
    clearIntro:
      "Aturan pencegahan penipuan menandai pembayaran kartu yang telah ditagih ini untuk ditinjau manual. Belum ada pengembalian dana.",
    issuer: "Penerbit kartu",
    case: "Kasus Pusat Resolusi",
    flaggedSubject: "{{source}} menandai {{id}}. Pembayaran terbuka: {{count}}",
    flaggedIntro: "{{source}} menandai pembayaran {{id}}.",
    noReason: "Alasan tidak diberikan",
    started:
      "Pengembalian dana preventif telah dimulai untuk pembayaran dari akun yang sama ini. Setiap konfirmasi akan dikirim melalui email terpisah.",
    failed:
      "Pengembalian dana preventif untuk pembayaran dari akun yang sama ini gagal dimulai. Kembalikan dananya secara manual.",
    pending: "Pembayaran ini masih menunggu keputusan pengembalian dana.",
    manual:
      "Untuk mengembalikan dana secara manual, jalankan satu perintah per akun:",
  },
  // Import sub-domain translations
  checkout: {
    // Main checkout titles and descriptions
    title: "Siapkan pembayaran langganan",
    description: "Buat sesi pembayaran langganan di Stripe",
    category: "Langganan",

    // Tags
    tags: {
      subscription: "langganan",
      checkout: "proses bayar",
      stripe: "stripe",
    },

    // Form configuration
    form: {
      title: "Pengaturan pembayaran",
      description: "Atur sesi pembayaran",
      fields: {
        planId: {
          label: "Paket langganan",
          description: "Pilih paket langganan",
          placeholder: "Pilih paket",
        },
        billingInterval: {
          label: "Interval penagihan",
          description: "Tentukan seberapa sering tagihan diterbitkan",
          placeholder: "Pilih interval penagihan",
        },
        provider: {
          label: "Penyedia pembayaran",
          description: "Pilih cara bayar",
          placeholder: "Pilih penyedia pembayaran",
        },
        metadata: {
          label: "Metadata",
          description: "Metadata tambahan untuk sesi pembayaran",
          placeholder: "Masukkan metadata dalam format JSON",
        },
      },
    },

    // Response fields
    response: {
      success: "Sesi pembayaran siap",
      sessionId: "ID sesi Stripe",
      checkoutUrl: "URL pembayaran",
      message: "Pesan status",
    },

    // Error types
    errors: {
      validation: {
        title: "Kesalahan validasi",
        description: "Parameter permintaan tidak valid",
      },
      network: {
        title: "Gangguan jaringan",
        description: "Koneksi jaringan bermasalah",
      },
      unauthorized: {
        title: "Perlu autentikasi",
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
        title: "Kesalahan server",
        description: "Terjadi kesalahan internal pada server",
      },
      unknown: {
        title: "Kesalahan tak dikenal",
        description: "Terjadi kesalahan tak dikenal",
      },
      unsavedChanges: {
        title: "Perubahan belum disimpan",
        description: "Ada perubahan yang belum disimpan",
      },
      conflict: {
        title: "Konflik",
        description: "Terjadi konflik data",
      },
    },

    // Success types
    success: {
      title: "Berhasil",
      description: "Sesi pembayaran siap",
    },

    // POST endpoint specific translations
    post: {
      title: "Buat sesi pembayaran",
      description: "Buat sesi pembayaran baru untuk langganan",
      form: {
        title: "Pengaturan sesi pembayaran",
        description: "Atur parameter sesi pembayaran",
      },
      response: {
        title: "Respons pembayaran",
        description: "Data respons sesi pembayaran",
      },
      errors: {
        alreadySubscribed: {
          title: "Sudah berlangganan",
          description: "Langganan Anda masih aktif",
        },
        validation: {
          title: "Kesalahan validasi",
          description: "Parameter pembayaran tidak valid",
          reason: {
            enterpriseCustomPricing: "Paket ENTERPRISE memerlukan harga khusus",
          },
        },
        network: {
          title: "Gangguan jaringan",
          description: "Koneksi jaringan bermasalah",
        },
        unauthorized: {
          title: "Perlu autentikasi",
          description: "Autentikasi diperlukan",
        },
        forbidden: {
          title: "Akses ditolak",
          description: "Akses ditolak",
        },
        notFound: {
          title: "Tidak ditemukan",
          description: "Sesi pembayaran tidak ditemukan",
        },
        server: {
          title: "Kesalahan server",
          description: "Terjadi kesalahan internal pada server",
        },
        unknown: {
          title: "Kesalahan tak dikenal",
          description: "Terjadi kesalahan tak dikenal",
        },
        unsavedChanges: {
          title: "Perubahan belum disimpan",
          description: "Ada perubahan yang belum disimpan",
        },
        conflict: {
          title: "Konflik",
          description: "Terjadi konflik data",
        },
      },
      success: {
        title: "Berhasil",
        description: "Sesi pembayaran siap",
      },
    },

    // General error message
    error: "Terjadi kesalahan saat menyiapkan pembayaran",

    // Subscription plan labels
    plans: {
      starter: {
        title: "Starter",
      },
    },

    // Billing interval labels
    billing: {
      monthly: "Bulanan",
      yearly: "Tahunan",
    },
  },
  invoice: {
    category: "Penagihan",
    tags: {
      payment: "pembayaran",
      invoice: "faktur",
      transactions: "transaksi",
    },
    defaultItem: "Item faktur",
    success: {
      created: "Faktur berhasil dibuat",
    },
    post: {
      title: "Faktur",
      description: "Endpoint faktur",
      form: {
        title: "Pengaturan faktur",
        description: "Atur parameter faktur",
      },
      response: {
        success: "Faktur berhasil dibuat",
        message: "Pesan status",
        invoice: {
          title: "Rincian faktur",
          description: "Informasi faktur yang dibuat",
          id: "ID faktur",
          userId: "ID pengguna",
          stripeInvoiceId: "ID faktur Stripe",
          invoiceNumber: "Nomor faktur",
          amount: "Jumlah",
          currency: "Mata uang",
          status: "Status",
          invoiceUrl: "URL faktur",
          invoicePdf: "PDF faktur",
          dueDate: "Jatuh tempo",
          paidAt: "Dibayar pada",
          createdAt: "Dibuat pada",
          updatedAt: "Diperbarui pada",
        },
      },
      errors: {
        unauthorized: {
          title: "Perlu autentikasi",
          description: "Autentikasi diperlukan",
        },
        validation: {
          title: "Kesalahan validasi",
          description: "Parameter permintaan tidak valid",
        },
        server: {
          title: "Kesalahan server",
          description: "Terjadi kesalahan internal pada server",
        },
        unknown: {
          title: "Kesalahan tak dikenal",
          description: "Terjadi kesalahan tak dikenal",
        },
        network: {
          title: "Gangguan jaringan",
          description: "Terjadi gangguan jaringan",
        },
        forbidden: {
          title: "Akses ditolak",
          description: "Akses ditolak",
        },
        notFound: {
          title: "Tidak ditemukan",
          description: "Sumber daya tidak ditemukan",
        },
        conflict: {
          title: "Konflik",
          description: "Terjadi konflik data",
        },
        unsavedChanges: {
          title: "Perubahan belum disimpan",
          description: "Ada perubahan yang belum disimpan",
        },
      },
      success: {
        title: "Berhasil",
        description: "Proses selesai",
      },
      widget: {
        back: "Kembali",
      },
    },
    customerId: {
      label: "ID pelanggan",
      description: "Pengenal pelanggan di Stripe",
      placeholder: "Masukkan ID pelanggan",
    },
    amount: {
      label: "Jumlah",
      description: "Jumlah tagihan",
      placeholder: "Masukkan jumlah",
    },
    currency: {
      label: "Mata uang",
      description: "Kode mata uang",
      placeholder: "Pilih mata uang",
      usd: "Dolar AS (USD)",
      eur: "Euro (EUR)",
      pln: "Zloty Polandia (PLN)",
    },
    description: {
      label: "Deskripsi",
      description: "Keterangan faktur",
      placeholder: "Masukkan keterangan",
    },
    dueDate: {
      label: "Jatuh tempo",
      description: "Batas waktu pembayaran",
      placeholder: "Pilih tanggal jatuh tempo",
    },
    metadata: {
      label: "Metadata",
      description: "Metadata tambahan",
      placeholder: "Masukkan metadata dalam format JSON",
    },
  },
  portal: {
    success: {
      created: "Sesi portal pelanggan siap",
    },
    post: {
      title: "Portal pelanggan",
      description: "Buat sesi portal agar pelanggan bisa mengelola tagihan",
      form: {
        title: "Pengaturan portal",
        description: "Atur parameter portal pelanggan",
      },
      returnUrl: {
        label: "URL tujuan kembali",
        description: "URL tujuan setelah sesi portal berakhir",
        placeholder: "https://example.com/dashboard",
      },
      response: {
        success: "Sesi portal siap",
        message: "Pesan status",
        customerPortalUrl: "URL portal pelanggan",
      },
      errors: {
        unauthorized: {
          title: "Perlu autentikasi",
          description: "Autentikasi diperlukan",
        },
        validation: {
          title: "Kesalahan validasi",
          description: "Parameter permintaan tidak valid",
        },
        server: {
          title: "Kesalahan server",
          description: "Terjadi kesalahan internal pada server",
        },
        unknown: {
          title: "Kesalahan tak dikenal",
          description: "Terjadi kesalahan tak dikenal",
        },
        network: {
          title: "Gangguan jaringan",
          description: "Terjadi gangguan jaringan",
        },
        forbidden: {
          title: "Akses ditolak",
          description: "Akses ditolak",
        },
        notFound: {
          title: "Tidak ditemukan",
          description: "Sumber daya tidak ditemukan",
        },
        conflict: {
          title: "Konflik",
          description: "Terjadi konflik data",
        },
        unsavedChanges: {
          title: "Perubahan belum disimpan",
          description: "Ada perubahan yang belum disimpan",
        },
      },
      success: {
        title: "Berhasil",
        description: "Proses selesai",
      },
    },
  },
  refund: {
    title: "Proses pengembalian dana",
    description: "Kembalikan dana untuk transaksi pembayaran",
    category: "Pengembalian dana pembayaran",

    tags: {
      refund: "pengembalian dana",
      transaction: "transaksi",
    },

    success: {
      created: "Dana telah dikembalikan",
    },

    reason: {
      requestedByCustomer: "Atas permintaan pelanggan",
    },

    form: {
      title: "Formulir pengembalian dana",
      description: "Isi rincian pengembalian dana",
      fields: {
        transactionId: {
          label: "ID transaksi",
          description: "ID transaksi yang dananya akan dikembalikan",
          placeholder: "Masukkan ID transaksi",
        },
        amount: {
          label: "Jumlah dana yang dikembalikan",
          description:
            "Jumlah yang akan dikembalikan (opsional, semua dana dikembalikan jika dikosongkan)",
          placeholder: "Masukkan jumlah",
        },
        reason: {
          label: "Alasan pengembalian dana",
          description: "Alasan pengembalian dana",
          placeholder: "Masukkan alasan",
        },
        metadata: {
          label: "Metadata",
          description: "Metadata tambahan untuk pengembalian dana",
          placeholder: "Masukkan metadata dalam format JSON",
        },
      },
    },

    post: {
      title: "Proses pengembalian dana",
      description: "Kembalikan dana pembayaran",
      response: {
        success: "Dana telah dikembalikan",
        message: "Pesan status",
        refund: {
          title: "Rincian pengembalian dana",
          description: "Informasi pengembalian dana yang telah diproses",
          id: "ID pengembalian dana",
          userId: "ID pengguna",
          transactionId: "ID transaksi",
          stripeRefundId: "ID pengembalian dana Stripe",
          amount: "Jumlah dana yang dikembalikan",
          currency: "Mata uang",
          status: "Status pengembalian dana",
          reason: "Alasan pengembalian dana",
          createdAt: "Dibuat pada",
          updatedAt: "Diperbarui pada",
        },
      },
      errors: {
        validation: {
          title: "Kesalahan validasi",
          description: "Parameter pengembalian dana tidak valid",
        },
        unauthorized: {
          title: "Perlu autentikasi",
          description: "Autentikasi diperlukan",
        },
        forbidden: {
          title: "Akses ditolak",
          description: "Izin ditolak",
        },
        notFound: {
          title: "Tidak ditemukan",
          description: "Transaksi tidak ditemukan",
        },
        server: {
          title: "Kesalahan server",
          description: "Terjadi kesalahan internal pada server",
        },
        network: {
          title: "Gangguan jaringan",
          description: "Koneksi jaringan bermasalah",
        },
        unknown: {
          title: "Kesalahan tak dikenal",
          description: "Terjadi kesalahan tak terduga",
        },
        conflict: {
          title: "Konflik",
          description: "Terdeteksi konflik pengembalian dana",
        },
        unsavedChanges: {
          title: "Perubahan belum disimpan",
          description: "Ada perubahan yang belum disimpan",
        },
      },
      success: {
        title: "Berhasil",
        description: "Dana telah dikembalikan",
      },
    },
  },
  providers: {
    stripe: {
      title: "Integrasi Stripe CLI",
      description: "Kelola Stripe CLI dan penerimaan webhook",
      category: "Integrasi pembayaran",
      tags: {
        stripe: "Stripe",
        cli: "Baris perintah",
        webhook: "Webhook",
      },

      operations: {
        check: "Periksa instalasi",
        install: "Instal Stripe CLI",
        listen: "Mulai terima webhook",
        login: "Masuk ke Stripe",
        status: "Periksa status",
      },

      form: {
        title: "Pengaturan Stripe CLI",
        description: "Atur operasi Stripe CLI dan webhook",
        fields: {
          operation: {
            label: "Jenis operasi",
            description: "Pilih operasi Stripe CLI yang ingin dijalankan",
            placeholder: "Pilih operasi...",
          },
          port: {
            label: "Nomor port",
            description: "Nomor port untuk meneruskan webhook (1000-65535)",
            placeholder: "4242",
          },
          events: {
            label: "Peristiwa webhook",
            description: "Pilih peristiwa Stripe yang ingin dipantau",
            placeholder: "Pilih peristiwa yang ingin dipantau...",
            paymentIntentSucceeded: "Payment Intent berhasil",
            paymentIntentFailed: "Payment Intent gagal",
            subscriptionCreated: "Langganan dibuat",
            subscriptionUpdated: "Langganan diperbarui",
            invoicePaymentSucceeded: "Pembayaran faktur berhasil",
            invoicePaymentFailed: "Pembayaran faktur gagal",
          },
          forwardTo: {
            label: "Teruskan ke URL",
            description: "Endpoint lokal tujuan penerusan peristiwa webhook",
            placeholder: "localhost:3000/api/webhooks/stripe",
          },
          skipSslVerify: {
            label: "Lewati verifikasi SSL",
            description: "Lewati verifikasi sertifikat SSL untuk pengembangan",
          },
        },
      },

      response: {
        success: "Proses selesai",
        installed: "Status instalasi Stripe CLI",
        version: "Versi Stripe CLI yang terpasang",
        status: "Status operasi saat ini",
        output: "Keluaran dan log perintah",
        instructions: "Petunjuk langkah selanjutnya",
        webhookEndpoint: "URL endpoint webhook",
      },

      login: {
        instructions:
          "Jalankan 'stripe login' di terminal, lalu ikuti petunjuk untuk menghubungkan akun Stripe.",
      },

      status: {
        authenticated: "Autentikasi berhasil, siap digunakan",
        not_authenticated: "Jalankan 'stripe login' untuk masuk",
        not_installed: "Stripe CLI belum terpasang",
      },

      errors: {
        validation: {
          title: "Pengaturan tidak valid",
          description: "Periksa pengaturan Stripe CLI, lalu coba lagi",
        },
        network: {
          title: "Gangguan jaringan",
          description: "Tidak dapat terhubung ke layanan Stripe",
        },
        unauthorized: {
          title: "Perlu autentikasi",
          description: "Anda tidak punya izin untuk menjalankan operasi ini",
        },
        forbidden: {
          title: "Akses ditolak",
          description: "Operasi ini tidak tersedia untuk akun Anda",
        },
        notFound: {
          title: "Sumber daya tidak ditemukan",
          description: "Sumber daya Stripe yang diminta tidak ditemukan",
        },
        serverError: {
          title: "Kesalahan server",
          description: "Terjadi kesalahan saat menjalankan operasi Stripe",
        },
        unknown: {
          title: "Kesalahan tak dikenal",
          description: "Terjadi kesalahan tak terduga pada Stripe CLI",
        },
        customerRetrievalFailed: {
          title: "Gagal mengambil data pelanggan",
          description: "Gagal mengambil informasi pelanggan Stripe",
        },
        unsavedChanges: {
          title: "Perubahan belum disimpan",
          description: "Ada perubahan pengaturan yang belum disimpan",
        },
        conflict: {
          title: "Konflik operasi",
          description: "Operasi Stripe lain sedang berjalan",
        },
        execution_failed: "Operasi Stripe CLI gagal dijalankan",
        userNotFound: {
          title: "Pengguna tidak ditemukan",
          description: "Pengguna yang diminta tidak ditemukan",
        },
        customerCreationFailed: {
          title: "Gagal membuat data pelanggan",
          description: "Gagal membuat data pelanggan di Stripe",
        },
        checkoutCreationFailed: {
          title: "Gagal menyiapkan pembayaran",
          description: "Gagal membuat sesi pembayaran di Stripe",
        },
        webhookVerificationFailed: {
          title: "Verifikasi webhook gagal",
          description: "Gagal memverifikasi tanda tangan webhook",
        },
        subscriptionRetrievalFailed: {
          title: "Gagal mengambil data langganan",
          description: "Gagal mengambil data langganan dari Stripe",
        },
        subscriptionCancellationFailed: {
          title: "Gagal membatalkan langganan",
          description: "Gagal membatalkan langganan di Stripe",
        },
        priceCreationFailed: {
          title: "Gagal membuat harga",
          description: "Gagal membuat harga di Stripe",
        },
        notConfigured: {
          title: "Stripe belum diatur",
          description: "Untuk menyiapkan Stripe, isi STRIPE_SECRET_KEY di .env",
        },
        stripeCliNotInstalled: "Stripe CLI belum terpasang",
        listenerFailed: "Gagal mulai menerima webhook Stripe",
      },

      success: {
        title: "Operasi berhasil",
        description: "Operasi Stripe CLI berhasil",
      },

      installInstructions: {
        documentation:
          "Ikuti panduan resmi untuk memasang Stripe CLI di https://docs.stripe.com/stripe-cli",
        quickInstallation: "Cara cepat memasang Stripe CLI",
        macOS: {
          title: "macOS (dengan Homebrew)",
          command: "brew install stripe/stripe-cli/stripe",
        },
        linux: {
          title: "Linux (dengan pengelola paket)",
          debian: {
            title: "Debian/Ubuntu",
          },
          fedora: {
            title: "CentOS/RHEL/Fedora",
          },
        },
        windows: {
          title: "Windows",
          scoop: {
            title: "Dengan Scoop",
          },
          github: {
            title: "Atau unduh langsung dari rilis GitHub",
            url: "https://github.com/stripe/stripe-cli/releases",
          },
        },
        authentication: {
          title: "Setelah selesai memasang, jalankan perintah masuk",
          command: "stripe login",
        },
      },
    },
    nowpayments: {
      name: "NOWPayments",
      description: "Penyedia pembayaran kripto yang mendukung langganan",

      cli: {
        post: {
          title: "NOWPayments CLI",
          description: "Kelola terowongan ngrok untuk webhook NOWPayments",
          category: "Pembayaran",
          tags: {
            nowpayments: "NOWPayments",
            cli: "CLI",
            webhook: "Webhook",
          },
          operations: {
            check: "Periksa",
            install: "Instal",
            tunnel: "Terowongan",
            status: "Status",
          },
          form: {
            title: "Operasi NOWPayments CLI",
            description:
              "Atur dan kelola terowongan ngrok untuk webhook NOWPayments",
            fields: {
              operation: {
                label: "Operasi",
                description: "Pilih operasi yang ingin dijalankan",
                placeholder: "Pilih operasi",
              },
              port: {
                label: "Port",
                description: "Port lokal untuk terowongan (bawaan: 3000)",
                placeholder: "3000",
              },
            },
          },
          errors: {
            validationFailed: {
              title: "Kesalahan validasi",
              description: "Operasi atau parameter tidak valid",
            },
            networkError: {
              title: "Gangguan jaringan",
              description: "Gagal terhubung ke jaringan",
            },
            unauthorized: {
              title: "Perlu autentikasi",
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
              title: "Kesalahan server",
              description: "Gagal menjalankan operasi",
            },
            unknownError: {
              title: "Kesalahan tak dikenal",
              description: "Terjadi kesalahan tak dikenal",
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
          response: {
            title: "Respons",
            description: "Hasil operasi",
            fields: {
              success: "Berhasil",
              installed: "Terpasang",
              version: "Versi",
              status: "Status",
              output: "Keluaran",
              instructions: "Petunjuk",
              tunnelUrl: "URL terowongan",
              webhookUrl: "URL webhook",
            },
          },
          success: {
            title: "Berhasil",
            description: "Proses selesai",
          },
        },
      },

      errors: {
        userNotFound: {
          title: "Pengguna tidak ditemukan",
          description: "Pengguna yang diminta tidak ditemukan",
        },
        customerCreationFailed: {
          title: "Gagal membuat data pelanggan",
          description: "Gagal menyiapkan data pelanggan NOWPayments: {error}",
        },
        productNotFound: {
          title: "Produk tidak ditemukan",
          description: "Produk yang diminta tidak ditemukan: {productId}",
        },
        userEmailRequired: {
          title: "Email pengguna diperlukan",
          description: "Email pengguna diperlukan untuk langganan: {userId}",
        },
        checkoutCreationFailed: {
          title: "Gagal menyiapkan pembayaran",
          description: "Gagal membuat sesi pembayaran NOWPayments: {error}",
        },
        invoiceCreationFailed: {
          title: "Gagal membuat faktur",
          description: "Gagal membuat faktur NOWPayments: {error}",
        },
        invalidApiKey: {
          title: "Kunci API tidak valid",
          description:
            "Kunci API NOWPayments tidak valid. Periksa pengaturan dan pastikan kunci API dari https://nowpayments.io/app/dashboard masih berlaku",
        },
        planCreationFailed: {
          title: "Gagal membuat paket",
          description: "Gagal membuat paket langganan NOWPayments: {error}",
        },
        subscriptionCreationFailed: {
          title: "Gagal membuat langganan",
          description: "Gagal membuat langganan NOWPayments: {error}",
        },
        subscriptionRetrievalFailed: {
          title: "Gagal mengambil data langganan",
          description: "Gagal mengambil data langganan NOWPayments: {error}",
        },
        subscriptionCancellationFailed: {
          title: "Gagal membatalkan langganan",
          description: "Gagal membatalkan langganan NOWPayments: {error}",
        },
        subscriptionListFailed: {
          title: "Gagal memuat daftar langganan",
          description: "Gagal memuat daftar langganan NOWPayments: {error}",
        },
        notConfigured: {
          title: "NOWPayments belum diatur",
          description:
            "Untuk menyiapkan NOWPayments, isi NOWPAYMENTS_API_KEY dan NOWPAYMENTS_IPN_SECRET di .env",
        },
        webhookVerificationFailed: {
          title: "Verifikasi webhook gagal",
          description:
            "Gagal memverifikasi tanda tangan webhook NOWPayments: {error}",
        },
        paymentStatusFailed: {
          title: "Gagal mengambil status pembayaran",
          description:
            "Gagal mengambil status pembayaran dari NOWPayments: {error}",
        },
      },

      success: {
        invoiceCreated: {
          title: "Faktur dibuat",
          description: "Faktur NOWPayments berhasil dibuat",
        },
        webhookVerified: {
          title: "Webhook terverifikasi",
          description: "Webhook NOWPayments berhasil diverifikasi",
        },
        paymentStatusRetrieved: {
          title: "Status pembayaran tersedia",
          description: "Status pembayaran NOWPayments berhasil diambil",
        },
      },
    },
  },

  // Main payment domain
  category: "Penagihan",

  // Main form configuration
  form: {
    title: "Pengaturan pembayaran",
    description: "Atur parameter pembayaran",
  },

  // Tags
  tags: {
    payment: "pembayaran",
    stripe: "stripe",
    checkout: "proses bayar",
    list: "daftar",
    transactions: "transaksi",
    info: "info",
  },

  // Create payment endpoint
  create: {
    title: "Buat sesi pembayaran",
    titleShort: "Buat sesi",
    description: "Buat sesi pembayaran baru di Stripe",
    form: {
      title: "Pengaturan pembayaran",
      description: "Atur parameter sesi pembayaran",
    },
    paymentMethodTypes: {
      label: "Metode pembayaran",
      description: "Pilih metode pembayaran yang diterima",
    },
    successUrl: {
      label: "URL setelah pembayaran berhasil",
      description: "URL tujuan setelah pembayaran berhasil",
      placeholder: "https://example.com/success",
    },
    cancelUrl: {
      label: "URL setelah pembayaran batal",
      description: "URL tujuan jika pembayaran dibatalkan",
      placeholder: "https://example.com/cancel",
    },
    customerEmail: {
      label: "Email pelanggan",
      description: "Alamat email pelanggan untuk pembayaran ini",
      placeholder: "customer@example.com",
    },
    response: {
      success: "Sesi pembayaran siap",
      sessionId: "ID sesi Stripe",
      sessionUrl: "URL sesi Stripe",
      checkoutUrl: "URL pembayaran",
      message: "Pesan status",
    },
    errors: {
      validation: {
        title: "Kesalahan validasi",
        description: "Parameter pembayaran tidak valid",
      },
      internal: {
        title: "Kesalahan internal",
        description: "Terjadi kesalahan internal",
      },
      unauthorized: {
        title: "Perlu autentikasi",
        description: "Autentikasi diperlukan",
      },
      forbidden: {
        title: "Akses ditolak",
        description: "Izin ditolak",
      },
      notFound: {
        detail: "Akun untuk pengguna {{userId}} tidak ditemukan",
        title: "Tidak ditemukan",
        description: "Sesi pembayaran tidak ditemukan",
      },
      server: {
        detail: "Gagal membuat sesi pembayaran: {{error}}",
        stripeNotConfigured:
          "Stripe belum diatur. Tambahkan STRIPE_SECRET_KEY ke variabel lingkungan.",
        title: "Kesalahan server",
        description: "Terjadi kesalahan internal pada server",
      },
      network: {
        title: "Gangguan jaringan",
        description: "Koneksi jaringan bermasalah",
      },
      unknown: {
        title: "Kesalahan tak dikenal",
        description: "Terjadi kesalahan tak terduga",
      },
      unsavedChanges: {
        title: "Perubahan belum disimpan",
        description: "Ada perubahan yang belum disimpan",
      },
      conflict: {
        title: "Konflik",
        description: "Terdeteksi konflik pembayaran",
      },
    },
    success: {
      title: "Berhasil",
      description: "Sesi pembayaran siap",
      message: "Sesi pembayaran siap",
    },
  },

  // Get payment endpoint
  get: {
    title: "Pembayaran Anda",
    titleShort: "Pembayaran",
    description: "Lihat hingga sepuluh pembayaran terakhir di akun Anda.",
    summary: {
      empty: "Belum ada pembayaran",
      emptyDescription: "Riwayat pembayaran Anda akan muncul di sini.",
      loading: "Memuat riwayat pembayaran…",
      error: "Gagal memuat riwayat pembayaran",
      retry: "Coba lagi",
      amountUnavailable: "Jumlah tidak tersedia",
    },
    form: {
      title: "Pencarian pembayaran",
      description: "Cari informasi pembayaran",
    },
    response: {
      success: "Data pembayaran berhasil diambil",
      sessionUrl: "URL sesi pembayaran",
      sessionId: "ID sesi pembayaran",
      message: "Pesan status",
      transactions: "Transaksi pembayaran",
      paymentMethods: "Metode pembayaran",
    },
    errors: {
      validation: {
        title: "Kesalahan validasi",
        description: "Parameter pencarian tidak valid",
      },
      internal: {
        title: "Kesalahan internal",
        description: "Terjadi kesalahan internal",
      },
      unauthorized: {
        title: "Perlu autentikasi",
        description: "Autentikasi diperlukan",
      },
      forbidden: {
        title: "Akses ditolak",
        description: "Izin ditolak",
      },
      notFound: {
        title: "Tidak ditemukan",
        description: "Informasi pembayaran tidak ditemukan",
      },
      server: {
        detail: "Gagal memuat informasi pembayaran: {{error}}",
        title: "Kesalahan server",
        description: "Terjadi kesalahan internal pada server",
      },
      network: {
        title: "Gangguan jaringan",
        description: "Koneksi jaringan bermasalah",
      },
      unknown: {
        title: "Kesalahan tak dikenal",
        description: "Terjadi kesalahan tak terduga",
      },
      unsavedChanges: {
        title: "Perubahan belum disimpan",
        description: "Ada perubahan yang belum disimpan",
      },
      conflict: {
        title: "Konflik",
        description: "Terdeteksi konflik pembayaran",
      },
    },
    success: {
      title: "Berhasil",
      description: "Informasi pembayaran berhasil diambil",
    },
  },

  // Top-level error handling
  errors: {
    validation: {
      title: "Kesalahan validasi",
      description: "Parameter pembayaran tidak valid",
    },
    notFound: {
      title: "Tidak ditemukan",
      description: "Pembayaran tidak ditemukan",
    },
    unauthorized: {
      signInRequired: "Masuk untuk mengelola pembayaran",
      title: "Perlu autentikasi",
      description: "Autentikasi diperlukan",
    },
    forbidden: {
      title: "Akses ditolak",
      description: "Izin ditolak",
    },
    server: {
      detail: "Gagal memproses webhook pembayaran: {{error}}",
      title: "Kesalahan server",
      description: "Terjadi kesalahan internal pada server",
    },
    network: {
      title: "Gangguan jaringan",
      description: "Koneksi jaringan bermasalah",
    },
    unknown: {
      title: "Kesalahan tak dikenal",
      description: "Terjadi kesalahan tak terduga",
    },
    unsavedChanges: {
      title: "Perubahan belum disimpan",
      description: "Ada perubahan yang belum disimpan",
    },
    conflict: {
      title: "Konflik",
      description: "Terdeteksi konflik pembayaran",
    },
    notImplemented: {
      title: "Belum tersedia",
      description: "Fitur penyedia pembayaran ini belum tersedia",
    },
    customerCreationFailed: "Gagal membuat data pelanggan di Stripe",
    customerNotFound: "Pelanggan Stripe tidak ditemukan",
    localMode: "Pembayaran tidak aktif dalam mode pengembangan lokal.",
    webhookVerificationFailed:
      "Gagal memverifikasi tanda tangan webhook: {{error}}",
  },

  // Top-level success
  success: {
    title: "Berhasil",
    description: "Proses selesai",
    sessionCreated: "Sesi pembayaran siap",
    infoRetrieved: "Informasi pembayaran berhasil diambil",
  },

  // Field labels and descriptions
  amount: {
    label: "Jumlah",
    description: "Jumlah pembayaran dalam mata uang yang ditentukan",
    placeholder: "Masukkan jumlah",
  },
  currency: {
    label: "Mata uang",
    description: "Mata uang pembayaran",
    placeholder: "Pilih mata uang",
    usd: "Dolar AS (USD)",
    eur: "Euro (EUR)",
    pln: "Zloty Polandia (PLN)",
  },
  mode: {
    label: "Mode pembayaran",
    description: "Jenis sesi pembayaran",
    placeholder: "Pilih mode pembayaran",
  },
  successUrl: {
    label: "URL setelah pembayaran berhasil",
    description: "URL tujuan setelah pembayaran berhasil",
    placeholder: "https://example.com/success",
  },
  cancelUrl: {
    label: "URL setelah pembayaran batal",
    description: "URL tujuan jika pembayaran dibatalkan",
    placeholder: "https://example.com/cancel",
  },
  metadata: {
    label: "Metadata",
    description: "Metadata tambahan untuk sesi pembayaran",
    placeholder: "Masukkan metadata dalam format JSON",
  },
  paymentId: {
    label: "ID pembayaran",
    description: "ID pembayaran yang ingin dicari",
    placeholder: "Masukkan ID pembayaran",
  },
  sessionId: {
    label: "ID sesi",
    description: "ID sesi Stripe yang ingin dicari",
    placeholder: "Masukkan ID sesi",
  },
  limit: {
    label: "Batas",
    description: "Jumlah maksimum hasil",
    placeholder: "20",
  },
  offset: {
    label: "Offset",
    description: "Jumlah hasil yang dilewati",
    placeholder: "0",
  },
  priceId: {
    label: "ID harga",
    description: "Pengenal harga produk di Stripe",
    placeholder: "price_1234567890",
  },
  provider: {
    label: "Penyedia pembayaran",
    description: "Pilih cara bayar",
    placeholder: "Pilih penyedia pembayaran",
  },

  // Enum translations
  enums: {
    paymentProvider: {
      stripe: "Stripe",
      nowpayments: "NOWPayments",
      whop: "Whop",
    },
    paymentStatus: {
      pending: "Tertunda",
      processing: "Sedang diproses",
      succeeded: "Berhasil",
      failed: "Gagal",
      canceled: "Dibatalkan",
      refunded: "Dana dikembalikan",
      expired: "Kedaluwarsa",
    },
    paymentMethodType: {
      card: "Kartu kredit/debit",
      bankTransfer: "Transfer bank",
      paypal: "PayPal",
      applePay: "Apple Pay",
      googlePay: "Google Pay",
      sepaDebit: "Debit langsung SEPA",
    },
    paymentIntentStatus: {
      requiresPaymentMethod: "Memerlukan metode pembayaran",
      requiresConfirmation: "Perlu konfirmasi",
      requiresAction: "Perlu tindakan",
      processing: "Sedang diproses",
      requiresCapture: "Dana perlu ditagih",
      canceled: "Dibatalkan",
      succeeded: "Berhasil",
    },
    checkoutMode: {
      payment: "Pembayaran",
      subscription: "Langganan",
      setup: "Penyiapan",
    },
    refundStatus: {
      pending: "Tertunda",
      succeeded: "Berhasil",
      failed: "Gagal",
      canceled: "Dibatalkan",
    },
    disputeStatus: {
      warningNeedsResponse: "Peringatan: perlu tanggapan",
      warningUnderReview: "Peringatan: sedang ditinjau",
      warningClosed: "Peringatan: ditutup",
      needsResponse: "Perlu tanggapan",
      underReview: "Sedang ditinjau",
      chargeRefunded: "Dana pembayaran dikembalikan",
      won: "Menang",
      lost: "Kalah",
    },
    invoiceStatus: {
      draft: "Draf",
      open: "Terbuka",
      paid: "Lunas",
      void: "Batal",
      uncollectible: "Tidak tertagih",
    },
    taxStatus: {
      complete: "Selesai",
      failed: "Gagal",
      requiresLocation: "Lokasi diperlukan",
    },
    paymentInterval: {
      month: "Bulanan",
      year: "Tahunan",
      one_time: "Sekali bayar",
    },
    manualPaymentMethod: {
      cash: "Tunai",
      bankTransfer: "Transfer bank",
      other: "Lainnya",
    },
    billStatus: {
      AWAITING_BANK: "Sudah dibayar, menunggu mutasi bank",
      DRAFT: "Draf",
      RECEIVED: "Diterima",
      APPROVED: "Disetujui",
      PAID: "Lunas",
      DISPUTED: "Disengketakan",
      VOIDED: "Dibatalkan",
    },
    estimateStatus: {
      DRAFT: "Draf",
      SENT: "Terkirim",
      ACCEPTED: "Diterima",
      DECLINED: "Ditolak",
      EXPIRED: "Kedaluwarsa",
      CONVERTED: "Dikonversi",
    },
  },
};
