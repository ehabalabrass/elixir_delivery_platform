import { useEffect, useState } from 'react';
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { COURIER, FLOW, INITIAL_CITIES, STAGE_MS, STATUS } from '../data/constants';
import { uid } from '../utils/format';
import type {
  Center,
  City,
  Company,
  Delivery,
  LatLng,
  Notif,
  Order,
  PayMethod,
  Profile,
  StatusKey,
} from '../types';

export type OrderDraft = Omit<
  Order,
  'id' | 'number' | 'createdAt' | 'status' | 'timeline' | 'courier'
>;

interface State {
  session: { phone: string } | null;
  profile: Profile | null;
  companies: Company[];
  cities: City[];
  orders: Order[];
  notifications: Notif[];
  counter: number;
  pushEnabled: boolean;

  login: (phone: string) => void;
  logout: () => void;
  saveProfile: (p: Partial<Profile>) => void;
  addCompany: (c: Omit<Company, 'id' | 'status' | 'submittedAt'>) => void;
  approveCompany: (id: string) => void;
  addCity: (name: string, p: LatLng) => void;
  addCenter: (cityId: string, name: string, p: LatLng) => void;
  createOrder: (d: OrderDraft) => string;
  addDelivery: (
    orderId: string,
    x: { delivery: Delivery; cod: boolean; payMethod: PayMethod | null; shippingPaid: boolean },
  ) => void;
  setStatus: (orderId: string, status: StatusKey) => void;
  advanceOrders: () => void;
  markRead: (id: string) => void;
  markAllRead: () => void;
  setPush: (v: boolean) => void;
  resetDemo: () => void;
}

const pushN = (list: Notif[], n: Pick<Notif, 'title' | 'body'> & Partial<Notif>): Notif[] => [
  { id: uid(), at: Date.now(), read: false, ...n },
  ...list,
];

export const useStore = create<State>()(
  persist(
    (set, get) => ({
      session: null,
      profile: null,
      companies: [],
      cities: INITIAL_CITIES,
      orders: [],
      notifications: [],
      counter: 100,
      pushEnabled: true,

      login: (phone) => set({ session: { phone } }),
      logout: () => set({ session: null }),

      saveProfile: (p) =>
        set((s) => ({ profile: { fullName: '', nationalId: '', ...s.profile, ...p } })),

      addCompany: (c) =>
        set((s) => ({
          companies: [
            ...s.companies,
            { ...c, id: uid(), status: 'pending', submittedAt: Date.now() },
          ],
          notifications: pushN(s.notifications, {
            title: 'وثائق الشركة',
            body: `تم إرسال وثائق «${c.name}» للمراجعة`,
          }),
        })),

      // محاكاة موافقة الإدارة (للنموذج الأولي فقط)
      approveCompany: (id) =>
        set((s) => {
          const co = s.companies.find((c) => c.id === id);
          return {
            companies: s.companies.map((c) => (c.id === id ? { ...c, status: 'approved' } : c)),
            notifications: pushN(s.notifications, {
              title: 'وثائق الشركة',
              body: `تمت الموافقة على شركة «${co?.name}»`,
            }),
          };
        }),

      addCity: (name, p) =>
        set((s) => ({
          cities: [...s.cities, { id: uid(), name, lat: p.lat, lng: p.lng, centers: [] }],
        })),

      addCenter: (cityId, name, p) =>
        set((s) => ({
          cities: s.cities.map((c) =>
            c.id === cityId
              ? {
                  ...c,
                  centers: [...c.centers, { id: uid(), name, lat: p.lat, lng: p.lng } as Center],
                }
              : c,
          ),
        })),

      createOrder: (d) => {
        const s = get();
        const n = s.counter + 1;
        const now = Date.now();
        const id = uid();
        const number = `DP-${new Date(now).getFullYear()}-${String(n).padStart(6, '0')}`;
        const order: Order = {
          ...d,
          id,
          number,
          createdAt: now,
          status: 'new',
          timeline: [{ status: 'new', at: now, text: STATUS.new.event }],
        };
        set({
          orders: [order, ...s.orders],
          counter: n,
          notifications: pushN(s.notifications, {
            orderId: id,
            status: 'new',
            title: `الطلب ${number}`,
            body: d.delivery ? 'تم إنشاء طلب التوصيل بنجاح' : 'تم إنشاء إشعار الشحن (بدون توصيل)',
          }),
        });
        return id;
      },

      addDelivery: (orderId, x) =>
        set((s) => {
          const now = Date.now();
          const o = s.orders.find((r) => r.id === orderId);
          return {
            orders: s.orders.map((r) =>
              r.id === orderId
                ? {
                    ...r,
                    delivery: x.delivery,
                    cod: x.cod,
                    payMethod: x.payMethod,
                    shippingPaid: x.shippingPaid,
                    status: 'new',
                    timeline: [
                      ...r.timeline,
                      { status: 'new', at: now, text: 'تمت إضافة طلب توصيل إلى إشعار الشحن' },
                    ],
                  }
                : r,
            ),
            notifications: pushN(s.notifications, {
              orderId,
              status: 'new',
              title: `الطلب ${o?.number}`,
              body: 'تمت إضافة طلب توصيل إلى إشعار الشحن',
            }),
          };
        }),

      setStatus: (orderId, status) =>
        set((s) => {
          const o = s.orders.find((r) => r.id === orderId);
          if (!o || o.status === status) return {};
          const now = Date.now();
          return {
            orders: s.orders.map((r) =>
              r.id === orderId
                ? {
                    ...r,
                    status,
                    courier:
                      status === 'assigned' || status === 'delivering' || status === 'delivered'
                        ? (r.courier ?? COURIER)
                        : r.courier,
                    timeline: [...r.timeline, { status, at: now, text: STATUS[status].event }],
                  }
                : r,
            ),
            notifications: pushN(s.notifications, {
              orderId,
              status,
              title: `الطلب ${o.number}`,
              body: STATUS[status].event,
            }),
          };
        }),

      // محاكاة تقدم الطلبات تلقائياً (النموذج الأولي)
      advanceOrders: () => {
        const now = Date.now();
        get().orders.forEach((o) => {
          if (!o.delivery) return;
          const i = FLOW.indexOf(o.status);
          if (i < 0 || i === FLOW.length - 1) return;
          const last = o.timeline[o.timeline.length - 1].at;
          if (now - last >= (STAGE_MS[o.status] ?? 12000)) get().setStatus(o.id, FLOW[i + 1]);
        });
      },

      markRead: (id) =>
        set((s) => ({
          notifications: s.notifications.map((n) => (n.id === id ? { ...n, read: true } : n)),
        })),
      markAllRead: () =>
        set((s) => ({ notifications: s.notifications.map((n) => ({ ...n, read: true })) })),
      setPush: (v) => set({ pushEnabled: v }),
      resetDemo: () =>
        set({
          orders: [],
          notifications: [],
          companies: [],
          profile: null,
          cities: INITIAL_CITIES,
          counter: 100,
        }),
    }),
    { name: 'delivery-platform-v1', storage: createJSONStorage(() => AsyncStorage) },
  ),
);

export function useHydrated() {
  const [h, setH] = useState(useStore.persist.hasHydrated());
  useEffect(() => {
    const unsub = useStore.persist.onFinishHydration(() => setH(true));
    setH(useStore.persist.hasHydrated());
    return unsub;
  }, []);
  return h;
}
