/**
 * The VAT advance return as the file Mein ELSTER takes under "Formulardaten
 * hochladen": form values in the schema of their year, without the transfer
 * envelope that only certified filing software writes.
 * https://www.elster.de/eportal/helpGlobal?themaGlobal=ustva_upload
 * (read on 2027-01-01, schemas from ERiC 45.2.6).
 */

/** Digits before the "0" that separates tax office and district, per state. */
interface StateScheme {
  /** ISO 3166-2 code without "DE-". */
  code: string;
  names: readonly string[];
  /** First digits of the nationwide number. */
  prefix: string;
  /** Digits of the tax office in the nationwide number after the prefix. */
  office: number;
  /** What the state prints in front of the tax office number. */
  printed: string;
}

const STATES: readonly StateScheme[] = [
  {
    code: "BW",
    names: ["badenwurttemberg"],
    prefix: "28",
    office: 2,
    printed: "",
  },
  {
    code: "BY",
    names: ["bayern", "bavaria"],
    prefix: "9",
    office: 3,
    printed: "",
  },
  { code: "BE", names: ["berlin"], prefix: "11", office: 2, printed: "" },
  { code: "BB", names: ["brandenburg"], prefix: "30", office: 2, printed: "0" },
  { code: "HB", names: ["bremen"], prefix: "24", office: 2, printed: "" },
  { code: "HH", names: ["hamburg"], prefix: "22", office: 2, printed: "" },
  {
    code: "HE",
    names: ["hessen", "hesse"],
    prefix: "26",
    office: 2,
    printed: "0",
  },
  {
    code: "MV",
    names: ["mecklenburgvorpommern"],
    prefix: "40",
    office: 2,
    printed: "0",
  },
  {
    code: "NI",
    names: ["niedersachsen", "lowersaxony"],
    prefix: "23",
    office: 2,
    printed: "",
  },
  {
    code: "NW",
    names: ["nordrheinwestfalen", "northrhinewestphalia", "nrw"],
    prefix: "5",
    office: 3,
    printed: "",
  },
  {
    code: "RP",
    names: ["rheinlandpfalz", "rhinelandpalatinate"],
    prefix: "27",
    office: 2,
    printed: "",
  },
  { code: "SL", names: ["saarland"], prefix: "10", office: 2, printed: "0" },
  {
    code: "SN",
    names: ["sachsen", "saxony"],
    prefix: "3",
    office: 3,
    printed: "",
  },
  {
    code: "ST",
    names: ["sachsenanhalt", "saxonyanhalt"],
    prefix: "3",
    office: 3,
    printed: "",
  },
  {
    code: "SH",
    names: ["schleswigholstein"],
    prefix: "21",
    office: 2,
    printed: "",
  },
  {
    code: "TH",
    names: ["thuringen", "thuringia"],
    prefix: "4",
    office: 3,
    printed: "",
  },
];

function stateOf(region: string | null): StateScheme | undefined {
  const plain = (region ?? "")
    .normalize("NFD")
    .toLowerCase()
    .replace(/^de-/u, "")
    .replaceAll("ue", "u")
    .replaceAll(/[^a-z]/gu, "");
  return STATES.find(
    ({ code, names }) => code.toLowerCase() === plain || names.includes(plain),
  );
}

/**
 * The 13 digits all states share, from the number a tax office prints on its
 * letters. Null when the number does not fit the state.
 */
export function elsterTaxNumber(
  taxNumber: string | null,
  region: string | null,
): string | null {
  const digits = (taxNumber ?? "").replaceAll(/\D/gu, "");
  if (/^\d{4}0\d{8}$/u.test(digits)) {
    return digits;
  }
  const state = stateOf(region);
  if (!state) {
    return null;
  }
  const { prefix, office, printed } = state;
  const local =
    printed && digits.length === office + 9 && digits.startsWith(printed)
      ? digits.slice(printed.length)
      : digits;
  return local.length === office + 8
    ? `${prefix}${local.slice(0, office)}0${local.slice(office)}`
    : null;
}

/** Characters the schema does not take. */
const FORBIDDEN = /[^ -~¡-£¥§ª-¬®-³µ¹-»¿-ÿŒœŠšŸŽž€]/gu;

/** A forbidden letter loses its accent; what then still does not fit is left out. */
const schemaText = (value: string, maxLength: number): string =>
  value
    .normalize("NFC")
    // These two have no accent that could be taken off.
    .replaceAll("ł", "l")
    .replaceAll("Ł", "L")
    .replaceAll(/\s+/gu, " ")
    .replaceAll(FORBIDDEN, (char) =>
      char.normalize("NFD").replaceAll(FORBIDDEN, ""),
    )
    .trim()
    .slice(0, maxLength)
    .trim();

/** ASCII with character references: the same bytes in every encoding. */
const xmlText = (value: string): string =>
  value.replaceAll(
    /[&<>]|[^ -~]/gu,
    (char) => `&#${char.codePointAt(0) ?? 0};`,
  );

export interface ElsterReturn {
  sender: {
    name: string;
    street: string | null;
    postalCode: string | null;
    city: string | null;
    phone: string | null;
    email: string | null;
  };
  /** 13 digits, see `elsterTaxNumber`. */
  taxNumber: string;
  year: number;
  /** "01" to "12" or "41" to "44". */
  period: string;
  /** Number of the field to its value; whole euros for taxable amounts. */
  fields: Readonly<Record<number, { value: number; cents: boolean }>>;
}

export function buildElsterXml(
  { sender, taxNumber, year, period, fields }: ElsterReturn,
  createdOn = new Date(),
): string {
  const senderLines = [
    ["Name", sender.name, 45],
    ["Strasse", sender.street, 30],
    ["PLZ", sender.postalCode, 12],
    ["Ort", sender.city, 30],
    ["Telefon", sender.phone, 20],
    ["Email", sender.email, 70],
  ] as const;
  // Ascending numbers are the order of the schema. Kz83 stays also at zero.
  const values = Object.entries(fields)
    .map(([field, entry]) => ({ field: Number(field), ...entry }))
    .filter(({ field, value }) => value !== 0 || field === 83)
    .toSorted((left, right) => left.field - right.field);
  return [
    '<?xml version="1.0" encoding="ISO-8859-15" standalone="no"?>',
    `<Anmeldungssteuern xmlns="http://finkonsens.de/elster/elsteranmeldung/ustva/v${year}" version="${year}">`,
    `  <Erstellungsdatum>${createdOn.toISOString().slice(0, 10).replaceAll("-", "")}</Erstellungsdatum>`,
    "  <DatenLieferant>",
    ...senderLines.flatMap(([tag, value, maxLength]) => {
      const content = schemaText(value ?? "", maxLength);
      return content ? [`    <${tag}>${xmlText(content)}</${tag}>`] : [];
    }),
    "  </DatenLieferant>",
    "  <Steuerfall>",
    "    <Umsatzsteuervoranmeldung>",
    `      <Jahr>${year}</Jahr>`,
    `      <Zeitraum>${period}</Zeitraum>`,
    `      <Steuernummer>${taxNumber}</Steuernummer>`,
    ...values.map(
      ({ field, value, cents }) =>
        `      <Kz${field}>${value.toFixed(cents ? 2 : 0)}</Kz${field}>`,
    ),
    "    </Umsatzsteuervoranmeldung>",
    "  </Steuerfall>",
    "</Anmeldungssteuern>",
    "",
  ].join("\n");
}
