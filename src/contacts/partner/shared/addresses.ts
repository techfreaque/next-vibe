import { PartnerAddressType, type PartnerAddressTypeValue } from "../../enum";

/** The invoice address in use among a contact's people and addresses. */
export function invoiceAddressOf<
  TChild extends {
    addressType: typeof PartnerAddressTypeValue;
    isActive: boolean;
  },
>(children: readonly TChild[]): TChild | undefined {
  return children.find(
    ({ addressType, isActive }) =>
      isActive && addressType === PartnerAddressType.INVOICE,
  );
}
