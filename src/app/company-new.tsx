import React, { useState } from 'react';
import { View } from 'react-native';
import { useRouter } from 'expo-router';
import * as DocumentPicker from 'expo-document-picker';
import { colors } from '../theme';
import { useStore } from '../store/useStore';
import { normalizePhone } from '../utils/format';
import { Banner, Button, Card, Input, Screen, Text } from '../components/ui';

/** إضافة شركة وإرفاق وثيقة تثبت صحة معلوماتها؛ تُرسل للمراجعة (البند 5) */
export default function CompanyNew() {
  const router = useRouter();
  const addCompany = useStore((s) => s.addCompany);
  const [f, setF] = useState({ name: '', registerNo: '', address: '', phone: '' });
  const [doc, setDoc] = useState<{ name: string; uri: string } | null>(null);
  const [err, setErr] = useState<Record<string, string>>({});

  const pickDoc = async () => {
    const r = await DocumentPicker.getDocumentAsync({
      type: ['image/*', 'application/pdf'],
      copyToCacheDirectory: true,
    });
    if (!r.canceled) setDoc({ name: r.assets[0].name, uri: r.assets[0].uri });
  };

  const submit = () => {
    const e: Record<string, string> = {};
    if (f.name.trim().length < 2) e.name = 'أدخل اسم الشركة';
    if (f.registerNo.trim().length < 3) e.registerNo = 'أدخل رقم السجل التجاري';
    if (f.address.trim().length < 3) e.address = 'أدخل عنوان الشركة';
    if (!normalizePhone(f.phone)) e.phone = 'أدخل رقم موبايل صحيحاً';
    if (!doc) e.doc = 'أرفق وثيقة تثبت صحة معلومات الشركة';
    setErr(e);
    if (Object.keys(e).length) return;
    addCompany({
      ...f,
      name: f.name.trim(),
      phone: normalizePhone(f.phone)!,
      docName: doc!.name,
      docUri: doc!.uri,
    });
    router.back();
  };

  const set = (k: keyof typeof f) => (t: string) => setF((p) => ({ ...p, [k]: t }));
  return (
    <Screen
      back
      title="إضافة شركة"
      footer={<Button title="إرسال للمراجعة" icon="send" onPress={submit} />}
    >
      <Banner
        kind="info"
        text="تُرسل وثائق الشركة للمراجعة، ولا تصبح الشركة متاحة للاستخدام إلا بعد الموافقة عليها."
      />
      <Input label="اسم الشركة" value={f.name} onChangeText={set('name')} error={err.name} />
      <Input
        label="رقم السجل التجاري"
        value={f.registerNo}
        onChangeText={set('registerNo')}
        ltr
        error={err.registerNo}
      />
      <Input
        label="عنوان الشركة"
        value={f.address}
        onChangeText={set('address')}
        error={err.address}
      />
      <Input
        label="هاتف الشركة"
        value={f.phone}
        onChangeText={set('phone')}
        keyboardType="phone-pad"
        ltr
        error={err.phone}
      />
      <Text variant="label" style={{ marginBottom: 8 }}>
        الوثيقة المثبتة
      </Text>
      <Card>
        <Text color={doc ? colors.navy : colors.gray} style={{ marginBottom: 10 }}>
          {doc ? doc.name : 'لم تُرفق وثيقة بعد (صورة أو PDF).'}
        </Text>
        <View>
          <Button
            title={doc ? 'تغيير الوثيقة' : 'إرفاق وثيقة'}
            icon="paperclip"
            variant="outline"
            onPress={pickDoc}
          />
        </View>
        {!!err.doc && (
          <Text variant="caption" color={colors.red} style={{ marginTop: 6 }}>
            {err.doc}
          </Text>
        )}
      </Card>
    </Screen>
  );
}
