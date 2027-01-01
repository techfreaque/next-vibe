import {
  TravelOrderStatus,
  TravelTransport,
  TripPurpose,
  type TripPurposeDB,
} from "../../enum";
import type { TravelOrderRow } from "../../orders/shared/order-fields";

export function matchesTravelDrive(
  order: Pick<
    TravelOrderRow,
    | "transport"
    | "vehicleAssetId"
    | "employeeId"
    | "status"
    | "departAt"
    | "returnAt"
  >,
  drive: {
    vehicleAssetId?: string;
    driverEmployeeId?: string;
    purpose?: (typeof TripPurposeDB)[number];
    tripDate?: string;
  },
): boolean {
  return (
    order.transport === TravelTransport.COMPANY_VEHICLE &&
    order.status !== TravelOrderStatus.REJECTED &&
    order.status !== TravelOrderStatus.WITHDRAWN &&
    Boolean(
      drive.vehicleAssetId && drive.vehicleAssetId === order.vehicleAssetId,
    ) &&
    (!drive.driverEmployeeId || drive.driverEmployeeId === order.employeeId) &&
    drive.purpose === TripPurpose.BUSINESS &&
    Boolean(
      drive.tripDate &&
      drive.tripDate >= order.departAt.slice(0, 10) &&
      drive.tripDate <= order.returnAt.slice(0, 10),
    )
  );
}
