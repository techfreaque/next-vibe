import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  error: {
    title: "Chyba",
    message: "Vyskytla sa chyba. Skús znova.",
    general: {
      unknown_validation_error: "Vyskytla sa neznáma chyba overenia údajov.",
    },
  },
  errorTypes: {
    auth_error: "Chyba overenia totožnosti",
    bad_request: "Chybná požiadavka",
    database_error: "Chyba databázy",
    email_error: "Chyba e-mailu",
    external_service_error: "Chyba externej služby",
    content_refused: "Filter obsahu poskytovateľa",
    forbidden: "Prístup zamietnutý",
    http_error: "Chyba HTTP",
    internal_error: "Interná chyba",
    invalid_credentials_error: "Neplatné prihlasovacie údaje",
    invalid_data_error: "Neplatné údaje",
    invalid_format_error: "Neplatný formát",
    invalid_input_error: "Neplatný vstup",
    invalid_method_error: "Neplatná metóda",
    invalid_parameter_error: "Neplatný parameter",
    invalid_path_error: "Neplatná cesta",
    invalid_payload_error: "Neplatný obsah požiadavky",
    invalid_query_error: "Neplatný dopyt",
    invalid_request_error: "Neplatná požiadavka",
    invalid_response_error: "Neplatná odpoveď",
    invalid_status_error: "Neplatný stav",
    invalid_token_error: "Neplatný token",
    invalid_url_error: "Neplatná adresa URL",
    no_response_data: "Odpoveď neobsahuje údaje",
    not_found: "Nenašlo sa",
    partial_failure: "Čiastočné zlyhanie",
    payment_failed: "Platba zlyhala",
    payment_required: "Vyžaduje sa platba",
    permission_denied: "Prístup zamietnutý",
    permission_error: "Chyba oprávnení",
    sms_error: "Chyba SMS",
    token_expired_error: "Platnosť tokenu vypršala",
    email_confirmation_required: "Potvrdzovací kód z e-mailu",
    two_factor_required: "Vyžaduje sa dvojfaktorové overenie",
    unauthorized: "Vyžaduje sa prihlásenie",
    unknown_error: "Neznáma chyba",
    validation_error: "Chyba overenia údajov",
  },
  stats: {
    chartType: {
      area: "Plošný",
      bar: "Stĺpcový",
      donut: "Prstencový",
      line: "Čiarový",
      pie: "Koláčový",
    },
    dateRange: {
      custom: "Vlastný rozsah",
      last30Days: "Posledných 30 dní",
      last7Days: "Posledných 7 dní",
      last90Days: "Posledných 90 dní",
      lastMonth: "Minulý mesiac",
      lastQuarter: "Minulý štvrťrok",
      lastWeek: "Minulý týždeň",
      lastYear: "Minulý rok",
      thisMonth: "Tento mesiac",
      thisQuarter: "Tento štvrťrok",
      thisWeek: "Tento týždeň",
      thisYear: "Tento rok",
      today: "Dnes",
      yesterday: "Včera",
    },
    timePeriod: {
      day: "Deň",
      month: "Mesiac",
      quarter: "Štvrťrok",
      week: "Týždeň",
      year: "Rok",
    },
  },
  errors: {
    invalid_request_data: "Neplatné údaje požiadavky",
    serverError: {
      description: "Vyskytla sa chyba servera. Skús znova.",
    },
    validationFailed: {
      description: "Overenie údajov zlyhalo. Skontroluj zadanie.",
    },
  },
  cli: {
    vibe: {
      errors: {
        routeNotFound: "Pre nástroj {{toolName}} sa nenašla cesta",
        routeUnavailableOnServer:
          "Nástroj {{toolName}} funguje iba v rozhraní vibe CLI. Tento server ho neponúka.",
        executionFailed: "Spustenie zlyhalo",
        // Bare label - the CLI error formatter renders it param-free as its
        // last-resort fallback, so the cause gets its own key.
        unknownError: "Vyskytla sa neznáma chyba",
        unknownErrorDetail: "Vyskytla sa neznáma chyba: {{error}}",
      },
    },
  },
  shared: {
    permissions: {
      errors: {
        definitionError: "Chyba v definícii koncového bodu",
        platformAccessDenied:
          "Prístup z platformy {{platform}} bol zamietnutý: {{reason}}",
        insufficientRoles:
          "Používateľ {{userId}} nemá požadované roly: {{requiredRoles}}",
      },
    },
    endpoints: {
      definition: {
        loader: {
          errors: {
            endpointNotFound: "Koncový bod sa nenašiel",
            loadFailed: "Koncový bod sa nepodarilo načítať",
            batchLoadFailed: "Koncové body sa nepodarilo načítať",
          },
        },
      },
    },
  },
  utils: {
    parseJsonWithComments: {
      errors: {
        invalid_json: "Neplatný JSON",
      },
    },
    time: {
      errors: {
        invalid_time_format: {
          title: "Neplatný formát času",
        },
        invalid_time_range: {
          title: "Neplatný časový rozsah",
        },
      },
    },
  },
};
