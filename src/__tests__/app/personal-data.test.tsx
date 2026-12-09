import React from 'react';
import { Alert } from 'react-native';
import { fireEvent, render, screen, waitFor } from '@testing-library/react-native';
import { router } from 'expo-router';
import * as ImagePicker from 'expo-image-picker';
import PersonalData from '../../app/personal-data';
import { useStore } from '../../store/useStore';

jest.mock(
  'expo-image-picker',
  () => ({
    requestCameraPermissionsAsync: jest.fn(),
    requestMediaLibraryPermissionsAsync: jest.fn(),
    launchCameraAsync: jest.fn(),
    launchImageLibraryAsync: jest.fn(),
  }),
  { virtual: true },
);

const picker = ImagePicker as jest.Mocked<typeof ImagePicker>;
// [الاسم, الرقم الوطني, الموبايل]
const inputs = () => [
  screen.getByTestId('pd-name'),
  screen.getByTestId('pd-nid'),
  screen.getByDisplayValue('0944123456'),
];
const save = async () => {
  await fireEvent.press(screen.getByText('حفظ'));
};

beforeEach(() => {
  jest.clearAllMocks();
  useStore.getState().resetDemo();
  useStore.setState({ session: { phone: '0944123456' } });
  jest.spyOn(Alert, 'alert').mockImplementation(() => {});
});
afterEach(() => jest.restoreAllMocks());

describe('شاشة البيانات الشخصية', () => {
  it('تعرض رقم الموبايل من الجلسة (غير قابل للتعديل)', async () => {
    await render(<PersonalData />);
    expect(inputs()[2].props.value).toBe('0944123456');
    expect(inputs()[2].props.editable).toBe(false);
  });

  it('تعبّئ الحقول من الملف الشخصي المحفوظ', async () => {
    useStore.setState({ profile: { fullName: 'سامر العلي', nationalId: '12345678901' } });
    await render(<PersonalData />);
    expect(inputs()[0].props.value).toBe('سامر العلي');
    expect(inputs()[1].props.value).toBe('12345678901');
  });

  it('الرقم الوطني: يحذف غير الأرقام', async () => {
    await render(<PersonalData />);
    await fireEvent.changeText(inputs()[1], '12ab34-5');
    expect(inputs()[1].props.value).toBe('12345');
  });

  describe('التحقق عند الحفظ', () => {
    it('اسم قصير ورقم وطني ناقص: يعرض الخطأين ولا يحفظ', async () => {
      await render(<PersonalData />);
      await fireEvent.changeText(inputs()[0], 'ab');
      await fireEvent.changeText(inputs()[1], '123');
      await save();
      expect(screen.getByText('أدخل الاسم الكامل')).toBeTruthy();
      expect(screen.getByText('الرقم الوطني مكوّن من 11 رقماً')).toBeTruthy();
      expect(useStore.getState().profile).toBeNull();
      expect(router.back).not.toHaveBeenCalled();
    });

    it('الاسم من فراغات فقط يُرفض', async () => {
      await render(<PersonalData />);
      await fireEvent.changeText(inputs()[0], '     ');
      await fireEvent.changeText(inputs()[1], '12345678901');
      await save();
      expect(screen.getByText('أدخل الاسم الكامل')).toBeTruthy();
      expect(screen.queryByText('الرقم الوطني مكوّن من 11 رقماً')).toBeNull();
    });

    it('رقم وطني من 12 رقماً لا يُقبل', async () => {
      await render(<PersonalData />);
      await fireEvent.changeText(inputs()[0], 'سامر العلي');
      await fireEvent.changeText(inputs()[1], '123456789012');
      await save();
      // maxLength في TextInput الحقيقي يمنع هذا، لكن المنطق نفسه يرفضه
      expect(useStore.getState().profile).toBeNull();
    });

    it('الخطأ يختفي بعد التصحيح والحفظ', async () => {
      await render(<PersonalData />);
      await save();
      expect(screen.getByText('أدخل الاسم الكامل')).toBeTruthy();
      await fireEvent.changeText(inputs()[0], 'سامر العلي');
      await fireEvent.changeText(inputs()[1], '12345678901');
      await save();
      expect(screen.queryByText('أدخل الاسم الكامل')).toBeNull();
    });
  });

  it('حفظ ناجح: يخزّن الاسم بعد trim ويرجع للخلف', async () => {
    await render(<PersonalData />);
    await fireEvent.changeText(inputs()[0], '  سامر العلي  ');
    await fireEvent.changeText(inputs()[1], '12345678901');
    await save();
    expect(useStore.getState().profile).toMatchObject({
      fullName: 'سامر العلي',
      nationalId: '12345678901',
    });
    expect(router.back).toHaveBeenCalledTimes(1);
  });

  describe('صورة الهوية', () => {
    it('بدون صورة: تظهر رسالة "لم تُرفق صورة بعد"', async () => {
      await render(<PersonalData />);
      expect(screen.getByText('لم تُرفق صورة بعد.')).toBeTruthy();
    });

    it('رفض صلاحية المعرض: تنبيه ولا يفتح المعرض', async () => {
      picker.requestMediaLibraryPermissionsAsync.mockResolvedValue({ granted: false } as any);
      await render(<PersonalData />);
      await fireEvent.press(screen.getByText('من المعرض'));
      await waitFor(() =>
        expect(Alert.alert).toHaveBeenCalledWith('الصلاحية مطلوبة', expect.any(String)),
      );
      expect(picker.launchImageLibraryAsync).not.toHaveBeenCalled();
    });

    it('رفض صلاحية الكاميرا: تنبيه ولا تفتح الكاميرا', async () => {
      picker.requestCameraPermissionsAsync.mockResolvedValue({ granted: false } as any);
      await render(<PersonalData />);
      await fireEvent.press(screen.getByText('التقاط صورة'));
      await waitFor(() => expect(Alert.alert).toHaveBeenCalled());
      expect(picker.launchCameraAsync).not.toHaveBeenCalled();
    });

    it('اختيار من المعرض: تظهر الصورة وتُحفظ مع الملف', async () => {
      picker.requestMediaLibraryPermissionsAsync.mockResolvedValue({ granted: true } as any);
      picker.launchImageLibraryAsync.mockResolvedValue({
        canceled: false,
        assets: [{ uri: 'file://id.jpg' }],
      } as any);
      await render(<PersonalData />);
      await fireEvent.press(screen.getByText('من المعرض'));
      await waitFor(() => expect(screen.queryByText('لم تُرفق صورة بعد.')).toBeNull());

      await fireEvent.changeText(inputs()[0], 'سامر العلي');
      await fireEvent.changeText(inputs()[1], '12345678901');
      await save();
      expect(useStore.getState().profile?.idPhotoUri).toBe('file://id.jpg');
    });

    it('التقاط بالكاميرا: يحدّد الجودة 0.7', async () => {
      picker.requestCameraPermissionsAsync.mockResolvedValue({ granted: true } as any);
      picker.launchCameraAsync.mockResolvedValue({
        canceled: false,
        assets: [{ uri: 'file://cam.jpg' }],
      } as any);
      await render(<PersonalData />);
      await fireEvent.press(screen.getByText('التقاط صورة'));
      await waitFor(() => expect(picker.launchCameraAsync).toHaveBeenCalledWith({ quality: 0.7 }));
    });

    it('إلغاء الاختيار: لا تتغير الحالة', async () => {
      picker.requestMediaLibraryPermissionsAsync.mockResolvedValue({ granted: true } as any);
      picker.launchImageLibraryAsync.mockResolvedValue({ canceled: true, assets: null } as any);
      await render(<PersonalData />);
      await fireEvent.press(screen.getByText('من المعرض'));
      await waitFor(() => expect(picker.launchImageLibraryAsync).toHaveBeenCalled());
      expect(screen.getByText('لم تُرفق صورة بعد.')).toBeTruthy();
    });
  });
});
