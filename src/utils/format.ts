import type { City, Endpoint, LatLng, Order } from '../types';

/** يقبل 09xxxxxxxx أو 9xxxxxxxx أو +9639xxxxxxxx ويعيد 09xxxxxxxx أو null */
export function normalizePhone(input: string): string | null {
  let d = input.replace(/[^0-9]/g, '');
  if (d.startsWith('00963')) d = d.slice(5);
  else if (d.startsWith('963')) d = d.slice(3);
  if (d.startsWith('0')) d = d.slice(1);
  return /^9\d{8}$/.test(d) ? '0' + d : null;
}

export const uid = () => Math.random().toString(36).slice(2, 10) + Date.now().toString(36);

const p2 = (n: number) => String(n).padStart(2, '0');
export function formatDate(ts: number) {
  const d = new Date(ts);
  return `${d.getFullYear()}/${p2(d.getMonth() + 1)}/${p2(d.getDate())}  ${p2(d.getHours())}:${p2(d.getMinutes())}`;
}

export function timeAgo(ts: number) {
  const s = Math.max(0, Math.round((Date.now() - ts) / 1000));
  if (s < 10) return 'الآن';
  if (s < 60) return `قبل ${s} ثانية`;
  const m = Math.round(s / 60);
  if (m < 60) return `قبل ${m} دقيقة`;
  const h = Math.round(m / 60);
  if (h < 24) return `قبل ${h} ساعة`;
  return `قبل ${Math.round(h / 24)} يوم`;
}

export const num = (s: string) => parseFloat(String(s).replace(',', '.'));

export const cityName = (cities: City[], id: string) =>
  cities.find((c) => c.id === id)?.name ?? '—';

export function endpointPoint(ep: Endpoint, cities: City[]): LatLng {
  const city = cities.find((c) => c.id === ep.cityId);
  if (ep.kind === 'center') {
    const c = city?.centers.find((x) => x.id === ep.centerId);
    if (c) return { lat: c.lat, lng: c.lng };
  }
  if (ep.point) return ep.point;
  return { lat: city?.lat ?? 33.5138, lng: city?.lng ?? 36.2765 };
}

export function endpointLabel(ep: Endpoint, cities: City[]) {
  const city = cityName(cities, ep.cityId);
  if (ep.kind === 'center') {
    const c = cities.find((x) => x.id === ep.cityId)?.centers.find((x) => x.id === ep.centerId);
    return `${c?.name ?? 'مركز'} (${city})`;
  }
  return `${city} — عنوان محدد على الخريطة`;
}

export function routeLabel(o: Order, cities: City[]) {
  if (!o.delivery) return 'إشعار شحن بدون توصيل';
  return `${cityName(cities, o.delivery.pickup.cityId)} ← ${cityName(cities, o.delivery.dropoff.cityId)}`;
}

/** موقع المندوب المحاكى بحسب حالة الطلب */
export function courierPosition(o: Order, from: LatLng, to: LatLng, now: number): LatLng | null {
  const lerp = (t: number) => ({
    lat: from.lat + (to.lat - from.lat) * t,
    lng: from.lng + (to.lng - from.lng) * t,
  });
  if (o.status === 'delivered') return to;
  if (o.status === 'assigned') return from;
  if (o.status === 'delivering') {
    const since = [...o.timeline].reverse().find((t) => t.status === 'delivering')?.at ?? now;
    return lerp(Math.min(1, Math.max(0, (now - since) / 75000)));
  }
  if (o.status === 'stuck')
    return o.timeline.some((t) => t.status === 'delivering') ? lerp(0.5) : from;
  return null;
}
