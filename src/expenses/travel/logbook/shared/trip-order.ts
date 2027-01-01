import { TravelOrderStatus, TripPurpose, type TripPurposeDB } from "../../enum";
import type { TravelOrderRow } from "../../orders/shared/order-fields";

export function matchesTravelDrive(
  order: Pick<
    TravelOrderRow,
    "vehicleId" | "employeeId" | "status" | "departAt" | "returnAt"
  >,
  drive: {
    vehicleId?: string;
    driverEmployeeId?: string;
    purpose?: (typeof TripPurposeDB)[number];
    tripDate?: string;
  },
): boolean {
  return (
    order.status !== TravelOrderStatus.REJECTED &&
    order.status !== TravelOrderStatus.WITHDRAWN &&
    Boolean(drive.vehicleId && drive.vehicleId === order.vehicleId) &&
    (!drive.driverEmployeeId || drive.driverEmployeeId === order.employeeId) &&
    drive.purpose === TripPurpose.BUSINESS &&
    Boolean(
      drive.tripDate &&
      drive.tripDate >= order.departAt.slice(0, 10) &&
      drive.tripDate <= order.returnAt.slice(0, 10),
    )
  );
}
