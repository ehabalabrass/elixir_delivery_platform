import React from 'react';
import { act, fireEvent, render, screen } from '@testing-library/react-native';
import { router, useLocalSearchParams } from 'expo-router';
import Otp from '../../app/otp';
import { MOCK_OTP } from '../../data/constants';
import { useStore } from '../../store/useStore';
import { View } from 'react-native';

const input = () => screen.getByDisplayValue(/^\d*$/);
const typeCode = async (v: string) => {
  await fireEvent.changeText(input(), v);
};
const advance = async (ms: number) => {
  await act(async () => {
    jest.advanceTimersByTime(ms);
  });
};

beforeEach(() => {
  jest.clearAllMocks();
  jest.useFakeTimers();
  (useLocalSearchParams as jest.Mock).mockReturnValue({ phone: '0944123456' });
  useStore.setState({ session: null });
});
afterEach(() => jest.useRealTimers());

describe('شاشة رمز التحقق', () => {
  it('تعرض رقم الموبايل ورمز التجربة', async () => {
    await render(<Otp />);
    expect(screen.getByText('0944123456')).toBeTruthy();
    expect(screen.getByText(`نموذج أولي: رمز التحقق التجريبي هو ${MOCK_OTP}`)).toBeTruthy();
  });

  it('زر التأكيد معطّل قبل إدخال 6 أرقام', async () => {
    await render(<Otp />);
    await typeCode('123');
    await fireEvent.press(screen.getByText('تأكيد'));
    await advance(2000);
    expect(useStore.getState().session).toBeNull();
    expect(router.replace).not.toHaveBeenCalled();
  });

  it('يحذف الأحرف غير الرقمية ويقص عند 6 خانات', async () => {
    await render(<Otp />);
    await typeCode('1a2b3');
    expect(input().props.value).toBe('123');
    await typeCode('12345678');
    expect(input().props.value).toBe('123456');
  });

  it('الرمز الصحيح: يسجّل الدخول وينتقل للرئيسية', async () => {
    await render(<Otp />);
    await typeCode(MOCK_OTP);
    expect(useStore.getState().session).toBeNull(); // لم ينتهِ التحقق بعد
    await advance(700);
    expect(useStore.getState().session).toEqual({ phone: '0944123456' });
    expect(router.replace).toHaveBeenCalledWith('/(tabs)/home');
  });

  it('الرمز الخاطئ: يعرض خطأ ويمسح الحقل ولا يسجّل الدخول', async () => {
    await render(<Otp />);
    await typeCode('000000');
    await advance(700);
    expect(screen.getByText('رمز التحقق غير صحيح، حاول مرة أخرى')).toBeTruthy();
    expect(input().props.value).toBe('');
    expect(useStore.getState().session).toBeNull();
    expect(router.replace).not.toHaveBeenCalled();
  });

  it('الكتابة بعد الخطأ تخفي الرسالة', async () => {
    await render(<Otp />);
    await typeCode('000000');
    await advance(700);
    await typeCode('1');
    expect(screen.queryByText('رمز التحقق غير صحيح، حاول مرة أخرى')).toBeNull();
  });

  it('زر التأكيد يتحقق من الرمز عند اكتمال 6 أرقام', async () => {
    await render(<Otp />);
    await typeCode(MOCK_OTP); // يتحقق تلقائياً
    await advance(700);
    expect(router.replace).toHaveBeenCalledTimes(1);
  });

  describe('العدّاد التنازلي', () => {
    it('يبدأ من 60 وينقص كل ثانية', async () => {
      await render(<Otp />);
      expect(screen.getByText('60')).toBeTruthy();
      await advance(5000);
      expect(screen.getByText('55')).toBeTruthy();
    });

    it('بعد 60 ثانية يظهر زر إعادة الإرسال', async () => {
      await render(<Otp />);
      expect(screen.queryByText('إعادة إرسال الرمز')).toBeNull();
      await advance(60_000);
      expect(screen.getByText('إعادة إرسال الرمز')).toBeTruthy();
    });

    it('إعادة الإرسال تعيد العدّاد لـ 60 وتمسح الرمز', async () => {
      await render(<Otp />);
      await typeCode('123');
      await advance(60_000);
      await fireEvent.press(screen.getByText('إعادة إرسال الرمز'));
      expect(screen.getByText('60')).toBeTruthy();
      expect(input().props.value).toBe('');
      expect(screen.queryByText('إعادة إرسال الرمز')).toBeNull();
    });

   it('لا يستمر المؤقّت بعد إزالة الشاشة', async () => {
  const base = await render(<View />);
  await base.unmount();
  const baseline = jest.getTimerCount();

  const { unmount } = await render(<Otp />);
  await unmount();
  expect(jest.getTimerCount()).toBe(baseline);
});
  });
});
