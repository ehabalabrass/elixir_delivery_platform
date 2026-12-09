import { calcPrice, money, shippingFee } from '../../utils/pricing';
import type { Parcel } from '../../types';

const parcel = (over: Partial<Parcel> = {}): Parcel => ({
  categoryId: 'other',
  typeName: 'غير مصنّف',
  length: 10,
  width: 10,
  height: 10,
  weight: 1,
  fragile: false,
  liquid: false,
  ...over,
});

describe('shippingFee', () => {
  it('يعيد 0 عند عدم وجود طرود', () => {
    expect(shippingFee([])).toBe(0);
  });

  it.each([
    [0.5, 0],
    [1, 0],
    [1.01, 3],
    [5, 3],
    [5.01, 6],
    [10, 6],
    [10.01, 11],
    [50, 11],
  ])('الوزن %p كغ => رسوم %p', (weight, fee) => {
    expect(shippingFee([parcel({ weight })])).toBe(fee);
  });

  it('يضيف 1.5 للطرد القابل للكسر', () => {
    expect(shippingFee([parcel({ weight: 3, fragile: true })])).toBe(4.5);
  });

  it('يضيف 1 للطرد السائل', () => {
    expect(shippingFee([parcel({ weight: 3, liquid: true })])).toBe(4);
  });

  it('يجمع الإضافات معاً (قابل للكسر + سائل)', () => {
    expect(shippingFee([parcel({ weight: 12, fragile: true, liquid: true })])).toBe(13.5);
  });

  it('يجمع رسوم عدة طرود', () => {
    const list = [
      parcel({ weight: 0.5 }),
      parcel({ weight: 4 }),
      parcel({ weight: 8, fragile: true }),
    ];
    expect(shippingFee(list)).toBe(0 + 3 + 7.5);
  });
});

describe('calcPrice', () => {
  const parcels = [parcel({ weight: 4 })]; // شحن = 3

  it('بدون توصيل: الإجمالي = الشحن فقط', () => {
    expect(calcPrice(parcels)).toEqual({ shipping: 3, delivery: 0, speed: 0, total: 3 });
  });

  it('باب إلى باب + فوري', () => {
    expect(calcPrice(parcels, { service: 'door_door', speed: 'instant' })).toEqual({
      shipping: 3,
      delivery: 6,
      speed: 8,
      total: 17,
    });
  });

  it('باب إلى مركز + اقتصادي (رسوم السرعة صفر)', () => {
    expect(calcPrice(parcels, { service: 'door_center', speed: 'economic' })).toEqual({
      shipping: 3,
      delivery: 5,
      speed: 0,
      total: 8,
    });
  });

  it('مركز إلى باب + سريع', () => {
    expect(calcPrice(parcels, { service: 'center_door', speed: 'fast' }).total).toBe(3 + 5 + 3);
  });

  it('الإجمالي يساوي مجموع المكونات دائماً', () => {
    const p = calcPrice([parcel({ weight: 7, fragile: true })], {
      service: 'door_door',
      speed: 'fast',
    });
    expect(p.total).toBe(p.shipping + p.delivery + p.speed);
  });
});

describe('money', () => {
  it('يعرض الأعداد الصحيحة بدون كسور', () => {
    expect(money(5)).toBe('$5');
    expect(money(0)).toBe('$0');
  });

  it('يعرض الكسور بخانتين عشريتين', () => {
    expect(money(4.5)).toBe('$4.50');
    expect(money(13.25)).toBe('$13.25');
  });
});
