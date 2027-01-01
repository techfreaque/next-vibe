/** The plate comes first: it tells two cars apart and is never cut off. */
export function carName(car: { name: string; plate: string }): string {
  return `${car.plate} · ${car.name}`;
}
