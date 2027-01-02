import { getOversizedUploadBytes } from "../../core/route/body-limit";
import { MULTIPART_FILE_TYPES_FIELD } from "../../core/route/multipart";
import type { WidgetData } from "../../core/utils/json";

type FormValue = WidgetData | Blob | FormValue[] | { [key: string]: FormValue };

function isJsonObject(value: FormValue): value is Record<string, FormValue> {
  return (
    value !== null &&
    value !== undefined &&
    typeof value === "object" &&
    !Array.isArray(value) &&
    !(value instanceof File) &&
    !(value instanceof Blob) &&
    !(value instanceof Date)
  );
}

export function containsFile(obj: FormValue): boolean {
  if (obj instanceof File) {
    return true;
  }
  if (obj instanceof Blob) {
    return true;
  }
  if (Array.isArray(obj)) {
    return obj.some((item) => containsFile(item));
  }
  if (obj && typeof obj === "object") {
    return Object.values(obj).some((value) => containsFile(value));
  }
  return false;
}

function extractFiles(
  obj: FormValue,
  parentKey = "",
  result: Array<[string, File | Blob]> = [],
): Array<[string, File | Blob]> {
  if (obj instanceof File || obj instanceof Blob) {
    result.push([parentKey, obj]);
  } else if (Array.isArray(obj)) {
    obj.forEach((item, index) => {
      extractFiles(item, `${parentKey}[${index}]`, result);
    });
  } else if (isJsonObject(obj)) {
    for (const [key, value] of Object.entries(obj)) {
      extractFiles(value, parentKey ? `${parentKey}.${key}` : key, result);
    }
  }
  return result;
}

function stripFiles(obj: FormValue): WidgetData {
  if (obj instanceof File || obj instanceof Blob) {
    return null;
  }
  if (Array.isArray(obj)) {
    return obj.map(stripFiles);
  }
  if (isJsonObject(obj)) {
    const result: Record<string, WidgetData> = {};
    for (const [key, value] of Object.entries(obj)) {
      result[key] = stripFiles(value);
    }
    return result;
  }
  return obj;
}

/** Total of the request's file bytes when no server would take it, else null. */
export function oversizedFileBytes(obj: FormValue): number | null {
  return getOversizedUploadBytes(extractFiles(obj).map(([, file]) => file));
}

export function objectToFormData(obj: Record<string, FormValue>): FormData {
  const formData = new FormData();
  const jsonData = stripFiles(obj);
  formData.append("data", JSON.stringify(jsonData));
  const files = extractFiles(obj);
  const fileTypes: [string, string][] = [];
  for (const [key, file] of files) {
    formData.append(key, file);
    if (file.type) {
      fileTypes.push([key, file.type]);
    }
  }
  if (fileTypes.length > 0) {
    formData.append(MULTIPART_FILE_TYPES_FIELD, JSON.stringify(fileTypes));
  }
  return formData;
}
