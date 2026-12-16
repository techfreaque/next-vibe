import { ErrorResponseTypes } from "next-vibe/core/route/response.schema";
import type { WidgetData } from "next-vibe/core/utils/json";
import { readResourceRecord } from "next-vibe/unified-ui/templates/collection/projection";

import type { ToolCall } from "../../../../db";

function isConsentFailure(value: WidgetData, depth = 0): boolean {
  const record = readResourceRecord(value);
  if (!record || depth > 4) {
    return false;
  }
  if (
    record.success === false &&
    readResourceRecord(record.errorType)?.errorKey ===
      ErrorResponseTypes.CONSENT_REQUIRED.errorKey
  ) {
    return true;
  }
  // execute-tool and await-task can deliver the endpoint failure in a result
  // envelope. An outer failure can also retain it as its cause.
  return (
    isConsentFailure(record.result, depth + 1) ||
    (record.success === false && isConsentFailure(record.cause, depth + 1))
  );
}

export function toolNeedsUncensoredConsent(toolCall: ToolCall): boolean {
  return isConsentFailure(toolCall.error) || isConsentFailure(toolCall.result);
}

function isVoiceConsentResult(value: WidgetData, depth = 0): boolean {
  const record = readResourceRecord(value);
  if (!record || depth > 4) {
    return false;
  }
  if (record.consentRequired === true) {
    return true;
  }
  return isVoiceConsentResult(record.result, depth + 1);
}

export function toolNeedsVoiceConsent(toolCall: ToolCall): boolean {
  return isVoiceConsentResult(toolCall.result);
}
