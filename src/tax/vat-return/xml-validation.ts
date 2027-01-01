import "server-only";

import { spawn } from "node:child_process";
import { join } from "node:path";

import type { CountryProfile } from "../compliance/profiles";
import type { VatReturnResponseOutput } from "./definition";
import { VatXmlValidation, type VatXmlValidationValue } from "./enum";

interface VatXmlSchema {
  file: string;
  rootElement: string;
}

type VersionId = CountryProfile["vatFilingXmlVersions"][number]["id"];

const SCHEMAS: Record<VersionId, VatXmlSchema> = {
  KVDPHv25: {
    // https://pfseform.financnasprava.sk/Formulare/eFormVzor/DP/form.607.sk.xsd
    // This local schema is self-contained and has no DTD or external references.
    file: join(process.cwd(), "src/tax/vat-return/fixtures/kv_dph_2025.xsd"),
    rootElement: "KVDPH_2025",
  },
};

type VatXmlExport = Pick<
  VatReturnResponseOutput,
  "kvXml" | "kvFileName" | "xmlValidation" | "xmlSchemaVersion"
>;

export const NO_VAT_XML_EXPORT: VatXmlExport = {
  kvXml: "",
  kvFileName: "",
  xmlValidation: VatXmlValidation.NO_XML,
};

async function runXmllint(
  validator: string,
  args: string[],
  xml: string,
): Promise<{ code: number | null; rootElement: string }> {
  // Bun 1.3's node:child_process stdin can close before writing the document.
  if (typeof Bun !== "undefined") {
    const child = Bun.spawn([validator, ...args], {
      stdin: new Blob([xml]),
      stdout: "pipe",
      stderr: "ignore",
    });
    const [code, rootElement] = await Promise.all([
      child.exited,
      new Response(child.stdout).text(),
    ]);
    return { code, rootElement };
  }

  return await new Promise((resolve) => {
    const child = spawn(validator, args, { stdio: ["pipe", "pipe", "ignore"] });
    let rootElement = "";
    child.stdout.setEncoding("utf8").on("data", (chunk: string) => {
      rootElement += chunk;
    });
    child.stdin.on("error", () => {
      // The process may exit early on a missing or unparseable schema.
    });
    child.on("error", () => resolve({ code: null, rootElement: "" }));
    child.on("close", (code) => resolve({ code, rootElement }));
    child.stdin.end(xml, "utf8");
  });
}

export async function validateVatFilingXml(
  xml: string,
  schema: VatXmlSchema,
  validator = "xmllint",
): Promise<typeof VatXmlValidationValue> {
  // Only accept UTF-8 XML without declarations that could load/expand entities.
  if (xml.includes("\0") || /<!\s*(?:DOCTYPE|ENTITY)\b/i.test(xml)) {
    return VatXmlValidation.INVALID;
  }

  try {
    // The local XSD declares transaction elements globally. Check the root as
    // well, so an individual transaction cannot validate as a complete filing.
    const { code, rootElement } = await runXmllint(
      validator,
      [
        "--nonet",
        "--nocatalogs",
        "--noout",
        "--schema",
        schema.file,
        "--xpath",
        "local-name(/*)",
        "-",
      ],
      xml,
    );
    // https://gnome.pages.gitlab.gnome.org/libxml2/xmllint.html#diagnostics
    switch (code) {
      case 0:
        return rootElement.trim() === schema.rootElement
          ? VatXmlValidation.VALID
          : VatXmlValidation.INVALID;
      case 3:
      case 4:
        return VatXmlValidation.INVALID;
      case 5:
        return VatXmlValidation.SCHEMA_UNAVAILABLE;
      default:
        return VatXmlValidation.VALIDATOR_UNAVAILABLE;
    }
  } catch {
    return VatXmlValidation.VALIDATOR_UNAVAILABLE;
  }
}

export async function prepareVatXmlExport(
  profile: CountryProfile,
  periodFrom: string,
  periodTo: string,
  build: () => { xml: string; fileName: string },
): Promise<VatXmlExport> {
  const versions = profile.vatFilingXmlVersions;
  if (versions.length === 0) {
    const { xml, fileName } = build();
    if (!xml) {
      return NO_VAT_XML_EXPORT;
    }
    const years = profile.vatPortalUploadYears;
    if (years !== undefined) {
      const age = new Date().getUTCFullYear() - Number(periodFrom.slice(0, 4));
      return age <= years
        ? {
            kvXml: xml,
            kvFileName: fileName,
            xmlValidation: VatXmlValidation.PORTAL_UPLOAD,
          }
        : {
            ...NO_VAT_XML_EXPORT,
            xmlValidation: VatXmlValidation.UNSUPPORTED_PERIOD,
          };
    }
    return {
      kvXml: xml,
      kvFileName: fileName.replace(/\.xml$/, ".draft.xml"),
      xmlValidation: VatXmlValidation.DRAFT_ONLY,
    };
  }
  const version = versions.find(
    (candidate) =>
      candidate.validFrom <= periodFrom &&
      (!candidate.validTo || candidate.validTo >= periodTo),
  );
  if (!version) {
    return {
      ...NO_VAT_XML_EXPORT,
      xmlValidation: VatXmlValidation.UNSUPPORTED_PERIOD,
    };
  }
  const { xml, fileName } = build();
  const xmlValidation = await validateVatFilingXml(xml, SCHEMAS[version.id]);
  return {
    kvXml: xmlValidation === VatXmlValidation.VALID ? xml : "",
    kvFileName: xmlValidation === VatXmlValidation.VALID ? fileName : "",
    xmlValidation,
    xmlSchemaVersion: version.id,
  };
}
