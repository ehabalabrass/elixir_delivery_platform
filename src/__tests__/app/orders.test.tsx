import React from 'react';
import { fireEvent, render, screen } from '@testing-library/react-native';
import { router } from 'expo-router';
import Orders from '../../app/orders';
import { useStore } from '../../store/useStore';
import type { Order, StatusKey } from '../../types';

jest.mock('../../components/Logo', () => ({ Logo: () => null, LogoMark: () => null }));

const mk = (id: string, status: StatusKey): Order => ({
  id,
  number: `DP-2025-${id}`,
  createdAt: new Date(2025, 0, 5, 7, 3).getTime(),
  capacity: { kind: 'personal', label: 'شخصي', docLabel: '' },
  sender: { name: 'a', phone: '0944123456', registered: true },
  receiver: { name: 'b', phone: '0933222111', registered: true },
  parcels: [],
  cod: false,
  payMethod: null,
  shippingPaid: false,
  status,
  timeline: [],
});

beforeEach(() => {
  jest.clearAllMocks();
  useStore.getState().resetDemo();
});

describe('شاشة طلباتي', () => {
  it('بدون طلبات: حالة فارغة وزر إنشاء طلب', async () => {
    await render(<Orders />);
    expect(screen.getByText('لا توجد طلبات')).toBeTruthy();
    await fireEvent.press(screen.getByText('إنشاء طلب جديد'));
    expect(router.push).toHaveBeenCalledWith('/create');
  });

  describe('مع طلبات', () => {
    beforeEach(() => {
      useStore.setState({
        orders: [mk('000101', 'new'), mk('000102', 'delivering'), mk('000103', 'delivered')],
      });
    });

    it('الكل: يعرض الطلبات كلها', async () => {
      await render(<Orders />);
      expect(screen.getByText('DP-2025-000101')).toBeTruthy();
      expect(screen.getByText('DP-2025-000102')).toBeTruthy();
      expect(screen.getByText('DP-2025-000103')).toBeTruthy();
      expect(screen.queryByText('لا توجد طلبات')).toBeNull();
    });

    it('الحالية: يخفي المسلَّمة', async () => {
      await render(<Orders />);
      await fireEvent.press(screen.getByText('الحالية'));
      expect(screen.getByText('DP-2025-000101')).toBeTruthy();
      expect(screen.getByText('DP-2025-000102')).toBeTruthy();
      expect(screen.queryByText('DP-2025-000103')).toBeNull();
    });

    it('المكتملة: يعرض المسلَّمة فقط', async () => {
      await render(<Orders />);
      await fireEvent.press(screen.getByText('المكتملة'));
      expect(screen.getByText('DP-2025-000103')).toBeTruthy();
      expect(screen.queryByText('DP-2025-000101')).toBeNull();
    });

    it('الرجوع إلى "الكل" يعيد عرض كل الطلبات', async () => {
      await render(<Orders />);
      await fireEvent.press(screen.getByText('المكتملة'));
      await fireEvent.press(screen.getByText('الكل'));
      expect(screen.getByText('DP-2025-000101')).toBeTruthy();
    });

    it('فلتر بدون نتائج: يعرض الحالة الفارغة', async () => {
      useStore.setState({ orders: [mk('000101', 'new')] });
      await render(<Orders />);
      await fireEvent.press(screen.getByText('المكتملة'));
      expect(screen.getByText('لا توجد طلبات')).toBeTruthy();
    });

    it('الضغط على طلب ينتقل لصفحته', async () => {
      await render(<Orders />);
      await fireEvent.press(screen.getByText('DP-2025-000102'));
      expect(router.push).toHaveBeenCalledWith('/order/000102');
    });
  });
});
