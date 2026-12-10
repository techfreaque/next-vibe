import { TransferStatus, type TransferStatusDbValue } from "../enum";

export function transferStatusVariant(
  status: TransferStatusDbValue,
): "muted" | "info" | "success" {
  if (status === TransferStatus.IN_TRANSIT) {
    return "info";
  }
  if (status === TransferStatus.RECEIVED) {
    return "success";
  }
  return "muted";
}
