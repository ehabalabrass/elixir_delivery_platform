import {
  FLOW,
  INITIAL_CITIES,
  MOCK_OTP,
  MOCK_USERS,
  PARCEL_CATEGORIES,
  PAY_METHODS,
  SERVICES,
  SPEEDS,
  STAGE_MS,
  STATUS,
} from '../../data/constants';
import { normalizePhone } from '../../utils/format';

describe('سلامة الثوابت', () => {
  it('لكل حالة بيانات كاملة', () => {
    for (const k of Object.keys(STATUS) as (keyof typeof STATUS)[]) {
      expect(STATUS[k].label).toBeTruthy();
      expect(STATUS[k].event).toBeTruthy();
      expect(STATUS[k].color).toMatch(/^#[0-9A-Fa-f]{6}$/);
    }
  });

  it('كل مراحل FLOW معرّفة في STATUS وتبدأ بـ new وتنتهي بـ delivered', () => {
    FLOW.forEach((s) => expect(STATUS[s]).toBeDefined());
    expect(FLOW[0]).toBe('new');
    expect(FLOW[FLOW.length - 1]).toBe('delivered');
  });

  it('STAGE_MS لكل مرحلة ما عدا الأخيرة', () => {
    FLOW.slice(0, -1).forEach((s) => expect(STAGE_MS[s]).toBeGreaterThan(0));
    expect(STAGE_MS.delivered).toBeUndefined();
  });

  it('رسوم الخدمات والسرعات غير سالبة', () => {
    Object.values(SERVICES).forEach((s) => expect(s.fee).toBeGreaterThanOrEqual(0));
    Object.values(SPEEDS).forEach((s) => expect(s.fee).toBeGreaterThanOrEqual(0));
  });

  it('الخدمات متسقة مع from/to', () => {
    expect(SERVICES.door_door).toMatchObject({ from: 'door', to: 'door' });
    expect(SERVICES.door_center).toMatchObject({ from: 'door', to: 'center' });
    expect(SERVICES.center_door).toMatchObject({ from: 'center', to: 'door' });
  });

  it('طرق الدفع الثلاث موجودة', () => {
    expect(Object.keys(PAY_METHODS).sort()).toEqual(['card', 'sham', 'syriatel']);
  });

  it('رمز OTP التجريبي من 6 أرقام', () => {
    expect(MOCK_OTP).toMatch(/^\d{6}$/);
  });

  it('أرقام المستخدمين التجريبيين صالحة', () => {
    MOCK_USERS.forEach((u) => expect(normalizePhone(u.phone)).toBe(u.phone));
  });
});

describe('الطرود', () => {
  it('معرّفات الفئات فريدة ولكل فئة أنواع', () => {
    const ids = PARCEL_CATEGORIES.map((c) => c.id);
    expect(new Set(ids).size).toBe(ids.length);
    PARCEL_CATEGORIES.forEach((c) => expect(c.types.length).toBeGreaterThan(0));
  });

  it('توجد فئة "أخرى"', () => {
    expect(PARCEL_CATEGORIES.some((c) => c.id === 'other')).toBe(true);
  });
});

describe('المدن', () => {
  it('معرّفات المدن والمراكز فريدة', () => {
    const ids = INITIAL_CITIES.flatMap((c) => [c.id, ...c.centers.map((x) => x.id)]);
    expect(new Set(ids).size).toBe(ids.length);
  });

  it('الإحداثيات داخل نطاق سوريا التقريبي', () => {
    const pts = INITIAL_CITIES.flatMap((c) => [c, ...c.centers]);
    pts.forEach((p) => {
      expect(p.lat).toBeGreaterThan(32);
      expect(p.lat).toBeLessThan(38);
      expect(p.lng).toBeGreaterThan(35);
      expect(p.lng).toBeLessThan(43);
    });
  });

  it('لكل مدينة مركز واحد على الأقل', () => {
    INITIAL_CITIES.forEach((c) => expect(c.centers.length).toBeGreaterThan(0));
  });
});
