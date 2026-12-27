import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  category: "Autentikasi",
  search: {
    tag: "Autentikasi",
  },
  authClient: {
    errors: {
      status_save_failed: "Gagal menyimpan status autentikasi",
      status_remove_failed: "Gagal menghapus status autentikasi",
      status_check_failed: "Gagal memeriksa status autentikasi",
      token_save_failed: "Gagal menyimpan token autentikasi",
      token_get_failed: "Gagal mengambil token autentikasi",
      token_remove_failed: "Gagal menghapus token autentikasi",
      token_save_failed_detail: "Gagal menyimpan token autentikasi: {{error}}",
      token_get_failed_detail: "Gagal mengambil token autentikasi: {{error}}",
      token_remove_failed_detail:
        "Gagal menghapus token autentikasi: {{error}}",
    },
  },
  debug: {
    getAuthMinimalUserNext: {
      start: "getAuthMinimalUserNext: Memeriksa autentikasi terlebih dahulu",
      result: "getAuthMinimalUserNext: Hasil getCurrentUserNext",
      authenticated:
        "getAuthMinimalUserNext: Pengguna terautentikasi, mengambil leadId",
      returningAuth:
        "getAuthMinimalUserNext: Mengembalikan data pengguna terautentikasi",
      notAuthenticated:
        "getAuthMinimalUserNext: Pengguna belum terautentikasi, mengembalikan data pengguna publik",
    },
    signingJwt: "Menandatangani JWT",
    jwtSignedSuccessfully: "JWT berhasil ditandatangani",
    errorSigningJwt: "Gagal menandatangani JWT",
    verifyingJwt: "Memverifikasi JWT",
    invalidTokenPayload: "Payload token tidak valid",
    jwtVerifiedSuccessfully: "JWT berhasil diverifikasi",
    errorVerifyingJwt: "Gagal memverifikasi JWT",
    userIdNotExistsInDb: "ID pengguna tidak ada di basis data",
    sessionNotFound: "Sesi tidak ditemukan",
    sessionExpired: "Sesi kedaluwarsa",
    errorValidatingUserSession: "Gagal memvalidasi sesi pengguna",
    errorGettingUserRoles: "Gagal mengambil peran pengguna",
    errorCheckingUserAuth: "Gagal memeriksa autentikasi pengguna",
    authenticatingCliUserWithPayload:
      "Mengautentikasi pengguna CLI dengan payload",
    errorAuthenticatingCliUserWithPayload:
      "Gagal mengautentikasi pengguna CLI dengan payload",
    creatingCliToken: "Membuat token CLI",
    errorCreatingCliToken: "Gagal membuat token CLI",
    validatingCliToken: "Memvalidasi token CLI",
    errorValidatingCliToken: "Gagal memvalidasi token CLI",
    gettingCurrentUserFromNextjs:
      "Mengambil data pengguna saat ini dari Next.js",
    errorGettingAuthUserForNextjs:
      "Gagal mengambil data pengguna terautentikasi untuk Next.js",
    settingNextjsAuthCookies: "Mengatur cookie autentikasi Next.js",
    clearingNextjsAuthCookies: "Menghapus cookie autentikasi Next.js",
    gettingCurrentUserFromToken: "Mengambil data pengguna saat ini dari token",
    errorGettingCurrentUserFromCli:
      "Gagal mengambil data pengguna saat ini dari CLI",
    errorGettingAuthUserForCli:
      "Gagal mengambil data pengguna terautentikasi untuk CLI",
    errorGettingUserRolesForCli: "Gagal mengambil peran pengguna untuk CLI",
    tokenFromAuthHeader: "Token dari header autentikasi",
    tokenFromCookie: "Token dari cookie",
    noTokenFound: "Token tidak ditemukan",
    errorExtractingToken: "Gagal mengekstrak token",
    errorParsingCookies: "Gagal mengurai cookie",
  },
  errors: {
    token_generation_failed: "Gagal membuat token autentikasi",
    idleSession:
      "Sesi Anda berakhir karena tidak aktif. Masuk lagi untuk melanjutkan.",
    invalid_session: "Sesi tidak valid atau sudah kedaluwarsa",
    missing_request_context: "Konteks permintaan tidak tersedia",
    missing_locale: "Lokal tidak tersedia dalam permintaan",
    unsupported_platform: "Platform tidak didukung",
    session_retrieval_failed: "Gagal mengambil sesi",
    missing_token: "Token autentikasi tidak tersedia",
    invalid_token_signature: "Tanda tangan token tidak valid",
    invalid_token_signature_detail:
      "Pemeriksaan tanda tangan token gagal: {{error}}",
    jwt_payload_missing_id: "Payload JWT tidak memuat ID pengguna",
    cookie_set_failed: "Gagal mengatur cookie autentikasi: {{error}}",
    cookie_clear_failed: "Gagal menghapus cookie autentikasi: {{error}}",
    publicPayloadNotSupported:
      "Autentikasi CLI tidak mendukung payload JWT publik",
    jwt_signing_failed: "Gagal menandatangani token JWT: {{error}}",
    authentication_failed: "Autentikasi gagal: {{error}}",
    user_not_authenticated: "Pengguna belum terautentikasi: {{email}}",
    publicUserNotAllowed:
      "Pengguna publik tidak diizinkan mengakses endpoint ini",
    validation_failed: "Validasi gagal",
    failed_to_create_lead: "Gagal membuat prospek",
    native: {
      unsupported: "React Native tidak mendukung metode autentikasi ini",
      storage_failed: "Gagal menyimpan data autentikasi: {{error}}",
      clear_failed: "Gagal menghapus data autentikasi: {{error}}",
    },
    not_implemented_native: "Fitur ini belum tersedia di React Native",
    unknownError: "Terjadi kesalahan yang tidak diketahui saat autentikasi",
  },
  post: {
    title: "Autentikasi",
    description: "Endpoint autentikasi",
    form: {
      title: "Pengaturan autentikasi",
      description: "Atur parameter autentikasi",
    },
    response: {
      title: "Respons",
      description: "Data respons autentikasi",
    },
    errors: {
      unauthorized: {
        title: "Perlu masuk",
        description: "Masuk untuk melanjutkan",
      },
      validation: {
        title: "Kesalahan validasi",
        description: "Parameter permintaan tidak valid",
      },
      missing_locale: {
        title: "Lokal belum ditentukan",
        description: "Parameter lokal wajib diisi",
      },
      server: {
        title: "Kesalahan server",
        description: "Terjadi kesalahan internal pada server",
      },
      unknown: {
        title: "Kesalahan tak dikenal",
        description: "Terjadi kesalahan yang tidak diketahui",
      },
      network: {
        title: "Kesalahan jaringan",
        description: "Terjadi kesalahan jaringan",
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
      token_generation_failed: {
        title: "Gagal membuat token",
        description: "Gagal membuat token autentikasi",
      },
      invalid_session: {
        title: "Sesi tidak valid",
        description: "Sesi tidak valid atau sudah kedaluwarsa",
      },
      missing_request_context: {
        title: "Konteks permintaan tidak tersedia",
        description: "Konteks permintaan tidak tersedia",
      },
      unsupported_platform: {
        title: "Platform tidak didukung",
        description: "Platform tidak didukung",
      },
      session_retrieval_failed: {
        title: "Gagal mengambil sesi",
        description: "Gagal mengambil sesi",
      },
      missing_token: {
        title: "Token tidak tersedia",
        description: "Token autentikasi tidak tersedia",
      },
      invalid_token_signature: {
        title: "Tanda tangan token tidak valid",
        description: "Tanda tangan token tidak valid",
      },
      jwt_payload_missing_id: {
        title: "ID tidak tersedia di payload JWT",
        description: "Payload JWT tidak memuat ID pengguna",
      },
      cookie_set_failed: {
        title: "Gagal mengatur cookie",
        description: "Gagal mengatur cookie autentikasi",
      },
      cookie_clear_failed: {
        title: "Gagal menghapus cookie",
        description: "Gagal menghapus cookie autentikasi",
      },
    },
    success: {
      title: "Berhasil",
      description: "Operasi selesai",
    },
  },
  check: {
    get: {
      title: "Periksa autentikasi",
      description: "Periksa status autentikasi saat ini",
      response: {
        title: "Status autentikasi",
        description: "Status autentikasi saat ini",
        authenticated: "Terautentikasi",
        tokenValid: "Token valid",
      },
    },
  },
  enums: {
    webSocketErrorCode: {
      unauthorized: "Perlu masuk",
      forbidden: "Akses ditolak",
      invalidToken: "Token tidak valid",
      tokenExpired: "Token kedaluwarsa",
      serverError: "Kesalahan server",
    },
  },
};
