import React from 'react';
import { act, fireEvent, render, screen } from '@testing-library/react-native';
import { router } from 'expo-router';
import Login from '../../app/login';

jest.mock('../../components/Logo', () => ({ Logo: () => null, LogoMark: () => null }));

const type = async (value: string) => {
  await fireEvent.changeText(screen.getByPlaceholderText('09XX XXX XXX'), value);
};
const submit = async () => {
  await fireEvent.press(screen.getByText('إرسال رمز التحقق'));
};

beforeEach(() => {
  jest.clearAllMocks();
  jest.useFakeTimers();
});
afterEach(() => jest.useRealTimers());

describe('شاشة تسجيل الدخول', () => {
  it('تعرض العنوان وحقل الموبايل والزر', async () => {
    await render(<Login />);
    expect(screen.getByText('تسجيل الدخول الآن')).toBeTruthy();
    expect(screen.getByPlaceholderText('09XX XXX XXX')).toBeTruthy();
    expect(screen.getByText('إرسال رمز التحقق')).toBeTruthy();
  });

  it('رقم غير صالح: يعرض رسالة خطأ ولا ينتقل', async () => {
    await render(<Login />);
    await type('12345');
    await submit();
    expect(screen.getByText(/أدخل رقم موبايل سوري صحيحاً/)).toBeTruthy();
    await act(async () => {
      jest.advanceTimersByTime(2000);
    });
    expect(router.push).not.toHaveBeenCalled();
  });

  it('حقل فارغ: يعرض رسالة خطأ', async () => {
    await render(<Login />);
    await submit();
    expect(screen.getByText(/أدخل رقم موبايل سوري صحيحاً/)).toBeTruthy();
  });

  it('الكتابة بعد الخطأ تخفي الرسالة', async () => {
    await render(<Login />);
    await type('1');
    await submit();
    await type('09');
    expect(screen.queryByText(/أدخل رقم موبايل سوري صحيحاً/)).toBeNull();
  });

  it('رقم صالح: ينتقل لشاشة OTP بعد 700ms', async () => {
    await render(<Login />);
    await type('0944123456');
    await submit();
    expect(router.push).not.toHaveBeenCalled();
    await act(async () => {
      jest.advanceTimersByTime(700);
    });
    expect(router.push).toHaveBeenCalledWith({ pathname: '/otp', params: { phone: '0944123456' } });
  });

  it.each([['+963944123456'], ['944123456'], ['0944 123 456']])(
    'يطبّع الرقم %p إلى 0944123456',
    async (input) => {
      await render(<Login />);
      await type(input);
      await submit();
      await act(async () => {
        jest.advanceTimersByTime(700);
      });
      expect(router.push).toHaveBeenCalledWith({
        pathname: '/otp',
        params: { phone: '0944123456' },
      });
    },
  );

  it('أثناء الإرسال: يختفي نص الزر ويظهر مؤشر التحميل', async () => {
    await render(<Login />);
    await type('0944123456');
    await submit();
    expect(screen.queryByText('إرسال رمز التحقق')).toBeNull();
    expect(screen.getByTestId('button-loading')).toBeTruthy();
    await act(async () => {
      jest.advanceTimersByTime(700);
    });
    expect(router.push).toHaveBeenCalledTimes(1);
  });
});
