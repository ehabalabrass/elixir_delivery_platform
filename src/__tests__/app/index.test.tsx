import React from 'react';
import { act, render } from '@testing-library/react-native';
import { router } from 'expo-router';
import Splash from '../../app/index';
import { useStore } from '../../store/useStore';

jest.mock('expo-status-bar', () => ({ StatusBar: () => null }));
jest.mock('../../components/Logo', () => ({ Logo: () => null, LogoMark: () => null }));

beforeEach(() => {
  jest.clearAllMocks();
  jest.useFakeTimers();
  useStore.setState({ session: null });
});
afterEach(() => jest.useRealTimers());

describe('شاشة Splash', () => {
  it('لا تنتقل قبل 1800ms', async () => {
    await render(<Splash />);
    await act(async () => {
      jest.advanceTimersByTime(1799);
    });
    expect(router.replace).not.toHaveBeenCalled();
  });

  it('بدون جلسة: تنتقل لتسجيل الدخول', async () => {
    await render(<Splash />);
    await act(async () => {
      jest.advanceTimersByTime(1800);
    });
    expect(router.replace).toHaveBeenCalledWith('/login');
  });

  it('مع جلسة: تنتقل للرئيسية', async () => {
    useStore.setState({ session: { phone: '0944123456' } });
    await render(<Splash />);
    await act(async () => {
      jest.advanceTimersByTime(1800);
    });
    expect(router.replace).toHaveBeenCalledWith('/(tabs)/home');
  });

  it('إزالة الشاشة قبل الوقت تلغي الانتقال', async () => {
    const { unmount } = await render(<Splash />);
    await unmount();
    await act(async () => {
      jest.advanceTimersByTime(5000);
    });
    expect(router.replace).not.toHaveBeenCalled();
  });
});
