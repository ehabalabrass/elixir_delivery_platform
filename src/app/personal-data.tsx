import React, { useState } from 'react';
import { Alert, Image, View } from 'react-native';
import { useRouter } from 'expo-router';
import * as ImagePicker from 'expo-image-picker';
import { colors, radius } from '../theme';
import { useStore } from '../store/useStore';
import { Button, Card, Input, Screen, Text } from '../components/ui';

/** إدخال البيانات الشخصية وإرفاق صورة الهوية (البند 5) */
export default function PersonalData() {
  const router = useRouter();
  const { profile, saveProfile, session } = useStore();
  const [name, setName] = useState(profile?.fullName ?? '');
  const [nid, setNid] = useState(profile?.nationalId ?? '');
  const [photo, setPhoto] = useState(profile?.idPhotoUri);
  const [err, setErr] = useState<{ name?: string; nid?: string }>({});

  const pick = async (camera: boolean) => {
    const perm = camera
      ? await ImagePicker.requestCameraPermissionsAsync()
      : await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!perm.granted)
      return Alert.alert('الصلاحية مطلوبة', 'اسمح للتطبيق بالوصول لإرفاق صورة الهوية.');
    const r = camera
      ? await ImagePicker.launchCameraAsync({ quality: 0.7 })
      : await ImagePicker.launchImageLibraryAsync({ mediaTypes: ['images'], quality: 0.7 });
    if (!r.canceled) setPhoto(r.assets[0].uri);
  };

  const save = () => {
    const e: typeof err = {};
    if (name.trim().length < 3) e.name = 'أدخل الاسم الكامل';
    if (!/^\d{11}$/.test(nid)) e.nid = 'الرقم الوطني مكوّن من 11 رقماً';
    setErr(e);
    if (Object.keys(e).length) return;
    saveProfile({ fullName: name.trim(), nationalId: nid, idPhotoUri: photo });
    router.back();
  };

  return (
    <Screen back title="البيانات الشخصية" footer={<Button title="حفظ" onPress={save} />}>
      <Input
        testID="pd-name"
        label="الاسم الكامل"
        value={name}
        onChangeText={setName}
        error={err.name}
        placeholder="الاسم الثلاثي"
      />
      <Input
        testID="pd-nid"
        label="الرقم الوطني"
        value={nid}
        onChangeText={(t) => setNid(t.replace(/\D/g, ''))}
        keyboardType="number-pad"
        maxLength={11}
        ltr
        error={err.nid}
      />
      <Input
        label="رقم الموبايل"
        value={session?.phone ?? ''}
        editable={false}
        ltr
        hint="رقم الدخول إلى التطبيق"
      />

      <Text variant="label" style={{ marginBottom: 8 }}>
        صورة الهوية الشخصية
      </Text>
      <Card>
        {photo ? (
          <Image
            source={{ uri: photo }}
            style={{ width: '100%', height: 190, borderRadius: radius.md, marginBottom: 12 }}
            resizeMode="cover"
          />
        ) : (
          <Text color={colors.gray} style={{ marginBottom: 12 }}>
            لم تُرفق صورة بعد.
          </Text>
        )}
        <View style={{ flexDirection: 'row', gap: 10 }}>
          <Button
            title="من المعرض"
            icon="image"
            variant="outline"
            style={{ flex: 1 }}
            onPress={() => pick(false)}
          />
          <Button
            title="التقاط صورة"
            icon="camera"
            variant="outline"
            style={{ flex: 1 }}
            onPress={() => pick(true)}
          />
        </View>
      </Card>
    </Screen>
  );
}
