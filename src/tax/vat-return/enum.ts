import { createEnumOptions } from "next-vibe/unified-ui/_shared/enum";

import { scopedTranslation } from "./i18n";

export const { enum: VatXmlValidation, Value: VatXmlValidationValue } =
  createEnumOptions(scopedTranslation, {
    NO_XML: "enums.vatXmlValidation.noXml",
    DRAFT_ONLY: "enums.vatXmlValidation.draftOnly",
    UNSUPPORTED_PERIOD: "enums.vatXmlValidation.unsupportedPeriod",
    VALIDATOR_UNAVAILABLE: "enums.vatXmlValidation.validatorUnavailable",
    SCHEMA_UNAVAILABLE: "enums.vatXmlValidation.schemaUnavailable",
    INVALID: "enums.vatXmlValidation.invalid",
    VALID: "enums.vatXmlValidation.valid",
  });
