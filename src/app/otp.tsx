import React, { useEffect, useRef, useState } from 'react';
import { Pressable, TextInput, View } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { colors, radius } from '../theme';
import { MOCK_OTP } from '../data/constants';
import { useStore } from '../store/useStore';
import { Banner, Button, Screen, Text } from '../components/ui';

export default function Otp() {
  const { phone } = useLocalSearchParams<{ phone: string }>();
  const router = useRouter();
  const login = useStore((s) => s.login);
  const [code, setCode] = useState('');
  const [err, setErr] = useState('');
  const [loading, setLoading] = useState(false);
  const [left, setLeft] = useState(60);
  const ref = useRef<React.ElementRef<typeof TextInput>>(null);
  useEffect(() => {
    const t = setInterval(() => setLeft((l) => (l > 0 ? l - 1 : 0)), 1000);
    return () => clearInterval(t);
  }, []);

  const verify = (c: string) => {
    setLoading(true);
    setErr('');
    setTimeout(() => {
      if (c === MOCK_OTP) {
        login(String(phone));
        router.replace('/(tabs)/home');
      } else {
        setErr('رمز التحقق غير صحيح، حاول مرة أخرى');
        setCode('');
        setLoading(false);
      }
    }, 700);
  };

  const onChange = (t: string) => {
    const d = t.replace(/\D/g, '').slice(0, 6);
    setCode(d);
    setErr('');
    if (d.length === 6) verify(d);
  };

  return (
    <Screen back title="رمز التحقق">
      <Text color={colors.gray} style={{ marginTop: 8 }}>
        أدخل الرمز المكوّن من 6 أرقام المرسل إلى
      </Text>
      <Text latin weight="bold" style={{ marginBottom: 20 }}>
        {phone}
      </Text>
      <Banner kind="info" text={`نموذج أولي: رمز التحقق التجريبي هو ${MOCK_OTP}`} />

      <Pressable
        onPress={() => ref.current?.focus()}
        style={{
          flexDirection: 'row',
          direction: 'ltr',
          justifyContent: 'space-between',
          marginVertical: 16,
        }}
      >
        {Array.from({ length: 6 }).map((_, i) => (
          <View
            key={i}
            style={{
              width: 48,
              height: 58,
              borderRadius: radius.md,
              borderWidth: 1.5,
              backgroundColor: colors.white,
              alignItems: 'center',
              justifyContent: 'center',
              borderColor: err ? colors.red : i === code.length ? colors.amber : colors.border,
            }}
          >
            <Text latin variant="h2">
              {code[i] ?? ''}
            </Text>
          </View>
        ))}
        <TextInput
          ref={ref}
          value={code}
          onChangeText={onChange}
          keyboardType="number-pad"
          autoFocus
          maxLength={6}
          style={{ position: 'absolute', opacity: 0, width: '100%', height: 58 }}
        />
      </Pressable>

      {!!err && (
        <Text variant="small" color={colors.red} style={{ marginBottom: 12 }}>
          {err}
        </Text>
      )}
      <Button
        title="تأكيد"
        onPress={() => code.length === 6 && verify(code)}
        loading={loading}
        disabled={code.length < 6}
      />
      <View style={{ marginTop: 16 }}>
        {left > 0 ? (
          <Text color={colors.gray} style={{ textAlign: 'center' }}>
            يمكنك طلب رمز جديد بعد{' '}
            <Text latin weight="bold">
              {left}
            </Text>{' '}
            ثانية
          </Text>
        ) : (
          <Button
            title="إعادة إرسال الرمز"
            variant="ghost"
            onPress={() => {
              setLeft(60);
              setCode('');
            }}
          />
        )}
      </View>
    </Screen>
  );
}
