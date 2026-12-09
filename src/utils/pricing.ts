import { SERVICES, SPEEDS } from '../data/constants';
import type { Parcel, ServiceType, SpeedKey } from '../types';

export interface Price {
  shipping: number;
  delivery: number;
  speed: number;
  total: number;
}

/** رسوم الشحن حسب وزن كل طرد (قيم تجريبية - البند 13) */
export function shippingFee(parcels: Parcel[]) {
  return parcels.reduce((sum, p) => {
    let f = p.weight <= 1 ? 0 : p.weight <= 5 ? 3 : p.weight <= 10 ? 6 : 11;
    if (p.fragile) f += 1.5;
    if (p.liquid) f += 1;
    return sum + f;
  }, 0);
}

export function calcPrice(parcels: Parcel[], d?: { service: ServiceType; speed: SpeedKey }): Price {
  const shipping = shippingFee(parcels);
  const delivery = d ? SERVICES[d.service].fee : 0;
  const speed = d ? SPEEDS[d.speed].fee : 0;
  return { shipping, delivery, speed, total: shipping + delivery + speed };
}

export const money = (n: number) => `$${Number.isInteger(n) ? n : n.toFixed(2)}`;
