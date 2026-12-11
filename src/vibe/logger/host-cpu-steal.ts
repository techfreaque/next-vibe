/**
 * Event-loop lag explained by hypervisor CPU steal: a hosting vendor problem
 * we raise with the vendor, so it stays a visible warning. Grouped per box
 * and UTC day (fingerprint-evidence.ts), the row's occurrences count the lag
 * windows and its metadata carries the latest evidence for a support ticket.
 */
export const HOST_CPU_STEAL_VENDOR_WARNING =
  "[EventLoop] Lag from host CPU steal on the hosting vendor's machine";
