import React from 'react';
import { fireEvent, render, screen } from '@testing-library/react-native';
import { router } from 'expo-router';
import Notifications from '../../app/(tabs)/notifications';
import { useStore } from '../../store/useStore';
import type { Notif } from '../../types';

const notif = (over: Partial<Notif> = {}): Notif => ({
  id: 'n1',
  title: 'الطلب DP-2025-000101',
  body: 'تم إنشاء الطلب',
  at: Date.now(),
  read: false,
  ...over,
});

beforeEach(() => {
  jest.clearAllMocks();
  useStore.getState().resetDemo();
});

describe('شاشة الإشعارات', () => {
  it('بدون إشعارات: حالة فارغة وبدون زر "قراءة الكل"', async () => {
    await render(<Notifications />);
    expect(screen.getByText('لا توجد إشعارات')).toBeTruthy();
    expect(screen.queryByText('icon:check-square')).toBeNull();
  });

  it('تعرض عنوان ونص ووقت الإشعار', async () => {
    useStore.setState({ notifications: [notif()] });
    await render(<Notifications />);
    expect(screen.getByText('الطلب DP-2025-000101')).toBeTruthy();
    expect(screen.getByText('تم إنشاء الطلب')).toBeTruthy();
    expect(screen.getByText('الآن')).toBeTruthy();
  });

  it('الضغط على إشعار مرتبط بطلب: يعلّمه مقروءاً وينتقل للطلب', async () => {
    useStore.setState({ notifications: [notif({ orderId: 'abc', status: 'new' })] });
    await render(<Notifications />);
    await fireEvent.press(screen.getByText('تم إنشاء الطلب'));
    expect(useStore.getState().notifications[0].read).toBe(true);
    expect(router.push).toHaveBeenCalledWith('/order/abc');
  });

  it('إشعار بدون طلب: يُقرأ بدون تنقل', async () => {
    useStore.setState({ notifications: [notif()] });
    await render(<Notifications />);
    await fireEvent.press(screen.getByText('تم إنشاء الطلب'));
    expect(useStore.getState().notifications[0].read).toBe(true);
    expect(router.push).not.toHaveBeenCalled();
  });

  it('زر "قراءة الكل" يعلّم كل الإشعارات مقروءة ثم يختفي', async () => {
    useStore.setState({
      notifications: [notif({ id: 'a' }), notif({ id: 'b', title: 'ثاني' })],
    });
    await render(<Notifications />);
    await fireEvent.press(screen.getByText('icon:check-square'));
    expect(useStore.getState().notifications.every((n) => n.read)).toBe(true);
    expect(screen.queryByText('icon:check-square')).toBeNull();
  });

  it('زر "قراءة الكل" لا يظهر إذا كلها مقروءة', async () => {
    useStore.setState({ notifications: [notif({ read: true })] });
    await render(<Notifications />);
    expect(screen.queryByText('icon:check-square')).toBeNull();
  });

  it('أيقونة مختلفة بحسب حالة الإشعار', async () => {
    useStore.setState({
      notifications: [
        notif({ id: 'a', status: 'delivered', body: 'سُلّم' }),
        notif({ id: 'b', body: 'عام' }),
      ],
    });
    await render(<Notifications />);
    expect(screen.getByText('icon:check-circle')).toBeTruthy(); // delivered
    expect(screen.getByText('icon:bell')).toBeTruthy(); // بدون حالة
  });
});
