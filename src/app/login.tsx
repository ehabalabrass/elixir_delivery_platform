import React, { useState } from 'react';
import { View } from 'react-native';
import { useRouter } from 'expo-router';
import { colors } from '../theme';
import { Logo } from '../components/Logo';
import { Button, Input, Screen, Text } from '../components/ui';
import { normalizePhone } from '../utils/format';

/** تسجيل الدخول برقم الموبايل السوري (البند 9) */
export default function Login() {
  const router = useRouter();
  const [phone, setPhone] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const submit = () => {
    const n = normalizePhone(phone);
    if (!n) return setError('أدخل رقم موبايل سوري صحيحاً، مثال: 0944123456');
    setLoading(true);
    // إرسال OTP (محاكاة)
    setTimeout(() => {
      setLoading(false);
      router.push({ pathname: '/otp', params: { phone: n } });
    }, 700);
  };

  return (
    <Screen>
      <View style={{ alignItems: 'center', marginTop: 40, marginBottom: 40 }}>
        <Logo size={52} />
      </View>
      <Text variant="h1">تسجيل الدخول الآن</Text>
      <Text color={colors.gray} style={{ marginTop: 6, marginBottom: 28 }}>
        أدخل رقم موبايلك وسنرسل لك رمز تحقق لمرة واحدة.
      </Text>
      <View style={{ direction: 'ltr' }}>
        <Input
          label="رقم الموبايل"
          value={phone}
          onChangeText={(t) => {
            setPhone(t);
            setError('');
          }}
          placeholder="09XX XXX XXX"
          keyboardType="phone-pad"
          maxLength={16}
          ltr
          error={error}
          hint="+963 — رقم سوري"
        />
      </View>
      <Button title="إرسال رمز التحقق" onPress={submit} loading={loading} />
      <Text
        latin
        variant="caption"
        color={colors.gray}
        style={{ textAlign: 'center', marginTop: 40 }}
      >
        Your Delivery. Your Control.
      </Text>
    </Screen>
  );
}
