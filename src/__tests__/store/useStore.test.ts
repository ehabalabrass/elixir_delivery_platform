import { useStore } from '../../store/useStore';
import type { OrderDraft } from '../../store/useStore';
import { COURIER, FLOW, INITIAL_CITIES, STAGE_MS, STATUS } from '../../data/constants';

const get = () => useStore.getState();

const draft = (over: Partial<OrderDraft> = {}): OrderDraft => ({
  capacity: { kind: 'personal', label: 'شخصي', docLabel: '' },
  sender: { name: 'سامر', phone: '0944123456', registered: true },
  receiver: { name: 'ليلى', phone: '0933222111', registered: true },
  parcels: [],
  cod: false,
  payMethod: null,
  shippingPaid: false,
  ...over,
});

const delivery = {
  service: 'door_door' as const,
  speed: 'fast' as const,
  pickup: { kind: 'door' as const, cityId: 'damascus' },
  dropoff: { kind: 'door' as const, cityId: 'aleppo' },
};

beforeEach(() => {
  get().resetDemo();
  useStore.setState({ session: null, pushEnabled: true });
  jest.useRealTimers();
});

describe('الجلسة والملف الشخصي', () => {
  it('login / logout', () => {
    get().login('0944123456');
    expect(get().session).toEqual({ phone: '0944123456' });
    get().logout();
    expect(get().session).toBeNull();
  });

  it('saveProfile ينشئ ملفاً بقيم افتراضية', () => {
    get().saveProfile({ fullName: 'سامر العلي' });
    expect(get().profile).toEqual({ fullName: 'سامر العلي', nationalId: '' });
  });

  it('saveProfile يدمج مع القيم السابقة', () => {
    get().saveProfile({ fullName: 'سامر' });
    get().saveProfile({ nationalId: '123' });
    expect(get().profile).toEqual({ fullName: 'سامر', nationalId: '123' });
  });
});

describe('الشركات', () => {
  const company = {
    name: 'شركة الأمل',
    registerNo: '55',
    address: 'دمشق',
    phone: '0944123456',
    docName: 'doc.pdf',
    docUri: 'file://doc.pdf',
  };

  it('addCompany: حالة pending + إشعار', () => {
    get().addCompany(company);
    expect(get().companies).toHaveLength(1);
    expect(get().companies[0]).toMatchObject({ name: 'شركة الأمل', status: 'pending' });
    expect(get().companies[0].id).toBeTruthy();
    expect(get().notifications[0].body).toContain('شركة الأمل');
  });

  it('approveCompany: يغيّر الحالة إلى approved ويضيف إشعاراً', () => {
    get().addCompany(company);
    const id = get().companies[0].id;
    get().approveCompany(id);
    expect(get().companies[0].status).toBe('approved');
    expect(get().notifications).toHaveLength(2);
    expect(get().notifications[0].body).toContain('تمت الموافقة');
  });
});

describe('المدن والمراكز', () => {
  it('addCity', () => {
    get().addCity('الرقة', { lat: 35.9, lng: 39 });
    const added = get().cities[get().cities.length - 1];
    expect(get().cities).toHaveLength(INITIAL_CITIES.length + 1);
    expect(added).toMatchObject({ name: 'الرقة', lat: 35.9, lng: 39, centers: [] });
  });

  it('addCenter يضيف مركزاً للمدينة الصحيحة فقط', () => {
    get().addCenter('homs', 'مركز جديد', { lat: 1, lng: 2 });
    const homs = get().cities.find((c) => c.id === 'homs')!;
    const hama = get().cities.find((c) => c.id === 'hama')!;
    expect(homs.centers.map((c) => c.name)).toContain('مركز جديد');
    expect(hama.centers.map((c) => c.name)).not.toContain('مركز جديد');
  });
});

describe('createOrder', () => {
  it('ينشئ طلباً بحالة new ورقم متسلسل', () => {
    jest.useFakeTimers().setSystemTime(new Date(2025, 5, 1));
    const id = get().createOrder(draft({ delivery }));
    const o = get().orders[0];
    expect(o.id).toBe(id);
    expect(o.number).toBe('DP-2025-000101');
    expect(o.status).toBe('new');
    expect(o.timeline).toHaveLength(1);
    expect(o.timeline[0].text).toBe(STATUS.new.event);
    expect(get().counter).toBe(101);
  });

  it('العدّاد يزيد مع كل طلب والأحدث أولاً', () => {
    get().createOrder(draft());
    get().createOrder(draft());
    expect(get().orders.map((o) => o.number.slice(-6))).toEqual(['000102', '000101']);
  });

  it('إشعار مختلف بحسب وجود التوصيل', () => {
    get().createOrder(draft({ delivery }));
    expect(get().notifications[0].body).toBe('تم إنشاء طلب التوصيل بنجاح');
    get().createOrder(draft());
    expect(get().notifications[0].body).toBe('تم إنشاء إشعار الشحن (بدون توصيل)');
  });

  it('الإشعار غير مقروء ومرتبط بالطلب', () => {
    const id = get().createOrder(draft());
    expect(get().notifications[0]).toMatchObject({ orderId: id, read: false, status: 'new' });
  });
});

describe('addDelivery', () => {
  it('يضيف التوصيل لإشعار شحن موجود ويسجّل حدثاً في الخط الزمني', () => {
    const id = get().createOrder(draft());
    get().addDelivery(id, { delivery, cod: true, payMethod: 'card', shippingPaid: true });
    const o = get().orders[0];
    expect(o.delivery).toEqual(delivery);
    expect(o).toMatchObject({ cod: true, payMethod: 'card', shippingPaid: true, status: 'new' });
    expect(o.timeline).toHaveLength(2);
  });

  it('لا يلمس الطلبات الأخرى', () => {
    const a = get().createOrder(draft());
    const b = get().createOrder(draft());
    get().addDelivery(a, { delivery, cod: false, payMethod: null, shippingPaid: false });
    expect(get().orders.find((o) => o.id === b)!.delivery).toBeUndefined();
  });
});

describe('setStatus', () => {
  it('يحدّث الحالة والخط الزمني والإشعار', () => {
    const id = get().createOrder(draft({ delivery }));
    get().setStatus(id, 'processing');
    const o = get().orders[0];
    expect(o.status).toBe('processing');
    expect(o.timeline).toHaveLength(2);
    expect(o.timeline[1].text).toBe(STATUS.processing.event);
    expect(get().notifications[0].body).toBe(STATUS.processing.event);
  });

  it('يتجاهل نفس الحالة', () => {
    const id = get().createOrder(draft());
    const before = get().notifications.length;
    get().setStatus(id, 'new');
    expect(get().orders[0].timeline).toHaveLength(1);
    expect(get().notifications).toHaveLength(before);
  });

  it('يتجاهل طلباً غير موجود', () => {
    get().createOrder(draft());
    const before = get().notifications.length;
    get().setStatus('nope', 'delivered');
    expect(get().notifications).toHaveLength(before);
  });

  it.each(['assigned', 'delivering', 'delivered'] as const)('يعيّن المندوب عند %s', (status) => {
    const id = get().createOrder(draft({ delivery }));
    get().setStatus(id, status);
    expect(get().orders[0].courier).toEqual(COURIER);
  });

  it.each(['processing', 'stuck'] as const)('لا يعيّن مندوباً عند %s', (status) => {
    const id = get().createOrder(draft({ delivery }));
    get().setStatus(id, status);
    expect(get().orders[0].courier).toBeUndefined();
  });

  it('يحافظ على المندوب بعد التعثر', () => {
    const id = get().createOrder(draft({ delivery }));
    get().setStatus(id, 'assigned');
    get().setStatus(id, 'stuck');
    expect(get().orders[0].courier).toEqual(COURIER);
  });
});

describe('advanceOrders (محاكاة التقدم)', () => {
  const T0 = new Date(2025, 0, 1).getTime();

  beforeEach(() => jest.useFakeTimers().setSystemTime(T0));

  it('لا يتقدم قبل انتهاء مدة المرحلة', () => {
    get().createOrder(draft({ delivery }));
    jest.setSystemTime(T0 + STAGE_MS.new! - 1);
    get().advanceOrders();
    expect(get().orders[0].status).toBe('new');
  });

  it('يتقدم عند انتهاء المدة', () => {
    get().createOrder(draft({ delivery }));
    jest.setSystemTime(T0 + STAGE_MS.new!);
    get().advanceOrders();
    expect(get().orders[0].status).toBe('processing');
  });

  it('يمر بكل مراحل FLOW حتى التسليم ثم يتوقف', () => {
    get().createOrder(draft({ delivery }));
    let t = T0;
    for (let i = 0; i < FLOW.length + 2; i++) {
      t += 100_000;
      jest.setSystemTime(t);
      get().advanceOrders();
    }
    const o = get().orders[0];
    expect(o.status).toBe('delivered');
    expect(o.timeline.map((x) => x.status)).toEqual(FLOW);
  });

  it('يتجاهل إشعارات الشحن بدون توصيل', () => {
    get().createOrder(draft());
    jest.setSystemTime(T0 + 1_000_000);
    get().advanceOrders();
    expect(get().orders[0].status).toBe('new');
  });

  it('لا يحرّك الطلبات المتعثرة', () => {
    const id = get().createOrder(draft({ delivery }));
    get().setStatus(id, 'stuck');
    jest.setSystemTime(T0 + 1_000_000);
    get().advanceOrders();
    expect(get().orders[0].status).toBe('stuck');
  });
});

describe('الإشعارات', () => {
  beforeEach(() => {
    get().createOrder(draft());
    get().createOrder(draft());
  });

  it('markRead يعلّم إشعاراً واحداً فقط', () => {
    const id = get().notifications[0].id;
    get().markRead(id);
    expect(get().notifications.filter((n) => n.read)).toHaveLength(1);
    expect(get().notifications.find((n) => n.id === id)!.read).toBe(true);
  });

  it('markAllRead', () => {
    get().markAllRead();
    expect(get().notifications.every((n) => n.read)).toBe(true);
  });

  it('setPush', () => {
    get().setPush(false);
    expect(get().pushEnabled).toBe(false);
  });
});

describe('resetDemo', () => {
  it('يعيد البيانات للحالة الأولية', () => {
    get().saveProfile({ fullName: 'x' });
    get().addCity('مدينة', { lat: 0, lng: 0 });
    get().createOrder(draft());
    get().resetDemo();
    expect(get()).toMatchObject({
      orders: [],
      notifications: [],
      companies: [],
      profile: null,
      counter: 100,
    });
    expect(get().cities).toEqual(INITIAL_CITIES);
  });
});
