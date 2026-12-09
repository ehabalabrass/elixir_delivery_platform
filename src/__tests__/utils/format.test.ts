import {
  cityName,
  courierPosition,
  endpointLabel,
  endpointPoint,
  formatDate,
  normalizePhone,
  num,
  routeLabel,
  timeAgo,
  uid,
} from '../../utils/format';
import { INITIAL_CITIES } from '../../data/constants';
import type { Endpoint, Order } from '../../types';

describe('normalizePhone', () => {
  it.each([
    ['0944123456', '0944123456'],
    ['944123456', '0944123456'],
    ['+963944123456', '0944123456'],
    ['00963944123456', '0944123456'],
    ['0944 123 456', '0944123456'],
    ['0944-123-456', '0944123456'],
    ['+963 944 123 456', '0944123456'],
  ])('يقبل %p', (input, expected) => {
    expect(normalizePhone(input)).toBe(expected);
  });

  it.each([
    [''],
    ['abc'],
    ['0844123456'], // لا يبدأ بـ 9 بعد الصفر
    ['094412345'], // قصير
    ['09441234567'], // طويل
    ['+96394412'],
  ])('يرفض %p', (input) => {
    expect(normalizePhone(input)).toBeNull();
  });
});

describe('uid', () => {
  it('يولّد نصاً غير فارغ', () => {
    expect(typeof uid()).toBe('string');
    expect(uid().length).toBeGreaterThan(8);
  });

  it('يولّد قيماً مختلفة', () => {
    const ids = new Set(Array.from({ length: 200 }, () => uid()));
    expect(ids.size).toBe(200);
  });
});

describe('formatDate', () => {
  it('ينسّق التاريخ yyyy/MM/dd  HH:mm مع الأصفار البادئة', () => {
    const ts = new Date(2025, 0, 5, 7, 3).getTime();
    expect(formatDate(ts)).toBe('2025/01/05  07:03');
  });

  it('ينسّق تاريخاً بعد الظهر', () => {
    const ts = new Date(2024, 11, 31, 23, 59).getTime();
    expect(formatDate(ts)).toBe('2024/12/31  23:59');
  });
});

describe('timeAgo', () => {
  const NOW = 1_700_000_000_000;
  beforeEach(() => jest.spyOn(Date, 'now').mockReturnValue(NOW));
  afterEach(() => jest.restoreAllMocks());

  it.each([
    [0, 'الآن'],
    [9_000, 'الآن'],
    [30_000, 'قبل 30 ثانية'],
    [5 * 60_000, 'قبل 5 دقيقة'],
    [3 * 3_600_000, 'قبل 3 ساعة'],
    [2 * 86_400_000, 'قبل 2 يوم'],
  ])('قبل %p ms => %p', (diff, expected) => {
    expect(timeAgo(NOW - diff)).toBe(expected);
  });

  it('الوقت في المستقبل يُعامل كـ "الآن"', () => {
    expect(timeAgo(NOW + 60_000)).toBe('الآن');
  });
});

describe('num', () => {
  it('يحوّل نصاً عادياً', () => expect(num('12.5')).toBe(12.5));
  it('يقبل الفاصلة العشرية', () => expect(num('12,5')).toBe(12.5));
  it('يعيد NaN لنص غير رقمي', () => expect(num('abc')).toBeNaN());
});

describe('cityName', () => {
  it('يعيد اسم المدينة', () => expect(cityName(INITIAL_CITIES, 'aleppo')).toBe('حلب'));
  it('يعيد — عند عدم وجودها', () => expect(cityName(INITIAL_CITIES, 'nope')).toBe('—'));
});

describe('endpointPoint', () => {
  it('المركز: يعيد إحداثيات المركز', () => {
    const ep: Endpoint = { kind: 'center', cityId: 'damascus', centerId: 'dm1' };
    expect(endpointPoint(ep, INITIAL_CITIES)).toEqual({ lat: 33.5004, lng: 36.2457 });
  });

  it('الباب: يعيد النقطة المحددة', () => {
    const ep: Endpoint = { kind: 'door', cityId: 'homs', point: { lat: 1, lng: 2 } };
    expect(endpointPoint(ep, INITIAL_CITIES)).toEqual({ lat: 1, lng: 2 });
  });

  it('الباب بدون نقطة: يعيد إحداثيات المدينة', () => {
    const ep: Endpoint = { kind: 'door', cityId: 'homs' };
    expect(endpointPoint(ep, INITIAL_CITIES)).toEqual({ lat: 34.7324, lng: 36.7137 });
  });

  it('مركز غير موجود: يرجع للنقطة ثم للمدينة', () => {
    const ep: Endpoint = { kind: 'center', cityId: 'homs', centerId: 'zzz' };
    expect(endpointPoint(ep, INITIAL_CITIES)).toEqual({ lat: 34.7324, lng: 36.7137 });
  });

  it('مدينة غير موجودة: يرجع لإحداثيات دمشق الافتراضية', () => {
    const ep: Endpoint = { kind: 'door', cityId: 'unknown' };
    expect(endpointPoint(ep, INITIAL_CITIES)).toEqual({ lat: 33.5138, lng: 36.2765 });
  });
});

describe('endpointLabel', () => {
  it('مركز', () => {
    const ep: Endpoint = { kind: 'center', cityId: 'aleppo', centerId: 'al1' };
    expect(endpointLabel(ep, INITIAL_CITIES)).toBe('مركز العزيزية (حلب)');
  });

  it('مركز غير معروف يعرض "مركز"', () => {
    const ep: Endpoint = { kind: 'center', cityId: 'aleppo', centerId: 'x' };
    expect(endpointLabel(ep, INITIAL_CITIES)).toBe('مركز (حلب)');
  });

  it('عنوان على الخريطة', () => {
    const ep: Endpoint = { kind: 'door', cityId: 'hama' };
    expect(endpointLabel(ep, INITIAL_CITIES)).toBe('حماة — عنوان محدد على الخريطة');
  });
});

const baseOrder = (over: Partial<Order> = {}): Order => ({
  id: 'o1',
  number: 'DP-2025-000101',
  createdAt: 0,
  capacity: { kind: 'personal', label: 'شخصي', docLabel: '' },
  sender: { name: 'a', phone: '0944123456', registered: true },
  receiver: { name: 'b', phone: '0933222111', registered: true },
  parcels: [],
  cod: false,
  payMethod: null,
  shippingPaid: false,
  status: 'new',
  timeline: [],
  ...over,
});

describe('routeLabel', () => {
  it('بدون توصيل', () => {
    expect(routeLabel(baseOrder(), INITIAL_CITIES)).toBe('إشعار شحن بدون توصيل');
  });

  it('مع توصيل', () => {
    const o = baseOrder({
      delivery: {
        service: 'door_door',
        speed: 'fast',
        pickup: { kind: 'door', cityId: 'damascus' },
        dropoff: { kind: 'door', cityId: 'aleppo' },
      },
    });
    expect(routeLabel(o, INITIAL_CITIES)).toBe('دمشق ← حلب');
  });
});

describe('courierPosition', () => {
  const from = { lat: 0, lng: 0 };
  const to = { lat: 10, lng: 20 };
  const NOW = 1_000_000;

  it('delivered => الوجهة', () => {
    expect(courierPosition(baseOrder({ status: 'delivered' }), from, to, NOW)).toEqual(to);
  });

  it('assigned => نقطة الانطلاق', () => {
    expect(courierPosition(baseOrder({ status: 'assigned' }), from, to, NOW)).toEqual(from);
  });

  it.each(['new', 'processing'] as const)('%s => null', (status) => {
    expect(courierPosition(baseOrder({ status }), from, to, NOW)).toBeNull();
  });

  it('delivering: نصف المدة (37.5 ثانية) => منتصف الطريق', () => {
    const o = baseOrder({
      status: 'delivering',
      timeline: [{ status: 'delivering', at: NOW - 37_500, text: '' }],
    });
    const p = courierPosition(o, from, to, NOW)!;
    expect(p.lat).toBeCloseTo(5);
    expect(p.lng).toBeCloseTo(10);
  });

  it('delivering: بعد انتهاء المدة لا يتجاوز الوجهة', () => {
    const o = baseOrder({
      status: 'delivering',
      timeline: [{ status: 'delivering', at: NOW - 500_000, text: '' }],
    });
    expect(courierPosition(o, from, to, NOW)).toEqual(to);
  });

  it('delivering: قبل البدء لا يرجع خلف نقطة الانطلاق', () => {
    const o = baseOrder({
      status: 'delivering',
      timeline: [{ status: 'delivering', at: NOW + 10_000, text: '' }],
    });
    expect(courierPosition(o, from, to, NOW)).toEqual(from);
  });

  it('stuck بعد بدء التوصيل => منتصف الطريق', () => {
    const o = baseOrder({
      status: 'stuck',
      timeline: [{ status: 'delivering', at: 1, text: '' }],
    });
    expect(courierPosition(o, from, to, NOW)).toEqual({ lat: 5, lng: 10 });
  });

  it('stuck قبل بدء التوصيل => نقطة الانطلاق', () => {
    expect(courierPosition(baseOrder({ status: 'stuck' }), from, to, NOW)).toEqual(from);
  });
});
