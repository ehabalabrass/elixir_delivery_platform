import React, { useEffect, useState } from 'react';
import { Modal, Pressable, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Feather } from '@expo/vector-icons';
import { colors } from '../theme';
import { MOCK_OTP, PAY_METHODS } from '../data/constants';
import { normalizePhone } from '../utils/format';
import { money } from '../utils/pricing';
import { Banner, Button, Input, Text } from './ui';
import type { PayMethod } from '../types';

/** شاشة دفع تجريبية (Mock) للمحافظ الإلكترونية: رقم المحفظة ← رمز التأكيد ← نجاح (البند 12) */
export function PaymentModal({
  visible,
  method,
  amount,
  onSuccess,
  onCancel,
}: {
  visible: boolean;
  method: PayMethod;
  amount: number;
  onSuccess: () => void;
  onCancel: () => void;
}) {
  const [step, setStep] = useState<'wallet' | 'code' | 'done'>('wallet');
  const [wallet, setWallet] = useState('');
  const [code, setCode] = useState('');
  const [err, setErr] = useState('');
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (visible) {
      setStep('wallet');
      setWallet('');
      setCode('');
      setErr('');
      setBusy(false);
    }
  }, [visible]);

  const fake = (fn: () => void) => {
    setBusy(true);
    setErr('');
    setTimeout(() => {
      setBusy(false);
      fn();
    }, 700);
  };
  const next = () => {
    if (step === 'wallet') {
      if (!normalizePhone(wallet)) return setErr('أدخل رقم محفظة صحيحاً (مثال: 0944123456)');
      fake(() => setStep('code'));
    } else {
      if (code !== MOCK_OTP) return setErr('رمز التأكيد غير صحيح');
      fake(() => setStep('done'));
    }
  };

  return (
    <Modal visible={visible} animationType="slide" onRequestClose={onCancel}>
      <SafeAreaView style={{ flex: 1, backgroundColor: colors.cloud }}>
        <View
          style={{ flexDirection: 'row', alignItems: 'center', height: 56, paddingHorizontal: 16 }}
        >
          {step !== 'done' ? (
            <Pressable onPress={onCancel} hitSlop={12}>
              <Feather name="x" size={24} color={colors.navy} />
            </Pressable>
          ) : (
            <View style={{ width: 24 }} />
          )}
          <Text variant="h3" style={{ flex: 1, textAlign: 'center' }}>
            الدفع عبر {PAY_METHODS[method].label}
          </Text>
          <View style={{ width: 24 }} />
        </View>
        <View style={{ padding: 16, flex: 1 }}>
          <Banner
            kind="info"
            text="هذه شاشة دفع تجريبية. لا تتم أي عملية دفع حقيقية ولا يوجد ربط مع المحافظ."
          />
          {step !== 'done' && (
            <View style={{ alignItems: 'center', marginVertical: 16 }}>
              <Text color={colors.gray}>المبلغ</Text>
              <Text latin weight="bold" style={{ fontSize: 34, lineHeight: 46 }}>
                {money(amount)}
              </Text>
            </View>
          )}
          {step === 'wallet' && (
            <>
              <Input
                label={`رقم محفظة ${PAY_METHODS[method].label}`}
                value={wallet}
                onChangeText={(t) => {
                  setWallet(t);
                  setErr('');
                }}
                keyboardType="phone-pad"
                ltr
                placeholder="09XXXXXXXX"
                error={err}
                maxLength={14}
              />
              <Button title="التالي" onPress={next} loading={busy} />
            </>
          )}
          {step === 'code' && (
            <>
              <Banner kind="info" text={`رمز التأكيد التجريبي: ${MOCK_OTP}`} />
              <Input
                label="رمز التأكيد"
                value={code}
                onChangeText={(t) => {
                  setCode(t.replace(/\D/g, ''));
                  setErr('');
                }}
                keyboardType="number-pad"
                ltr
                maxLength={6}
                placeholder="------"
                error={err}
              />
              <Button title="تأكيد الدفع" onPress={next} loading={busy} />
            </>
          )}
          {step === 'done' && (
            <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center' }}>
              <View
                style={{
                  width: 88,
                  height: 88,
                  borderRadius: 44,
                  backgroundColor: colors.green + '1F',
                  alignItems: 'center',
                  justifyContent: 'center',
                  marginBottom: 16,
                }}
              >
                <Feather name="check-circle" size={48} color={colors.green} />
              </View>
              <Text variant="h2">تمت عملية الدفع</Text>
              <Text color={colors.gray} style={{ textAlign: 'center', marginVertical: 8 }}>
                سيتم الآن إنشاء طلبك.
              </Text>
              <View style={{ alignSelf: 'stretch', marginTop: 16 }}>
                <Button title="متابعة" onPress={onSuccess} />
              </View>
            </View>
          )}
        </View>
      </SafeAreaView>
    </Modal>
  );
}
