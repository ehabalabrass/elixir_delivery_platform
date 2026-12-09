import React, { useState } from 'react';
import { View } from 'react-native';
import { colors } from '../theme';
import { SYRIA_CENTER } from '../data/constants';
import { useStore } from '../store/useStore';
import { MapPickerModal } from '../components/Maps';
import { Button, Card, Chip, Input, Screen, Sheet, Text } from '../components/ui';
import type { LatLng } from '../types';

/** تعريف المدن والمراكز التي تتعامل معها المنصة (البند 3) */
export default function Locations() {
  const { cities, addCity, addCenter } = useStore();
  const [sheet, setSheet] = useState<{ kind: 'city' } | { kind: 'center'; cityId: string } | null>(
    null,
  );
  const [name, setName] = useState('');
  const [point, setPoint] = useState<LatLng | undefined>();
  const [mapOpen, setMapOpen] = useState(false);
  const [err, setErr] = useState('');

  const open = (s: typeof sheet) => {
    setSheet(s);
    setName('');
    setPoint(undefined);
    setErr('');
  };
  const save = () => {
    if (!name.trim()) return setErr('أدخل الاسم');
    if (!point) return setErr('حدد الموقع على الخريطة');
    if (sheet?.kind === 'city') addCity(name.trim(), point);
    else if (sheet) addCenter(sheet.cityId, name.trim(), point);
    setSheet(null);
  };
  const base = sheet?.kind === 'center' ? cities.find((c) => c.id === sheet.cityId) : undefined;

  return (
    <Screen
      back
      title="المدن والمراكز"
      footer={<Button title="إضافة مدينة" icon="plus" onPress={() => open({ kind: 'city' })} />}
    >
      {cities.map((c) => (
        <Card key={c.id}>
          <View
            style={{
              flexDirection: 'row',
              justifyContent: 'space-between',
              alignItems: 'center',
              marginBottom: 8,
            }}
          >
            <Text variant="h3">{c.name}</Text>
            <Chip
              label="إضافة مركز"
              icon="plus"
              onPress={() => open({ kind: 'center', cityId: c.id })}
            />
          </View>
          {c.centers.length === 0 ? (
            <Text variant="small" color={colors.gray}>
              لا توجد مراكز
            </Text>
          ) : (
            <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
              {c.centers.map((x) => (
                <Chip key={x.id} label={x.name} icon="map-pin" />
              ))}
            </View>
          )}
        </Card>
      ))}

      <Sheet
        visible={!!sheet && !mapOpen}
        onClose={() => setSheet(null)}
        title={sheet?.kind === 'city' ? 'إضافة مدينة' : `إضافة مركز في ${base?.name}`}
      >
        <Input
          testID="loc-name"
          label={sheet?.kind === 'city' ? 'اسم المدينة' : 'اسم المركز'}
          value={name}
          onChangeText={setName}
        />
        <Button
          title={point ? 'تغيير الموقع على الخريطة' : 'تحديد الموقع على الخريطة'}
          icon="map"
          variant="outline"
          onPress={() => setMapOpen(true)}
        />
        {point && (
          <Text latin variant="caption" color={colors.gray} style={{ marginTop: 8 }}>
            {point.lat.toFixed(5)}, {point.lng.toFixed(5)}
          </Text>
        )}
        {!!err && (
          <Text variant="small" color={colors.red} style={{ marginTop: 8 }}>
            {err}
          </Text>
        )}
        <View style={{ height: 12 }} />
        <Button title="حفظ" onPress={save} />
      </Sheet>
      <MapPickerModal
        visible={mapOpen}
        title="تحديد الموقع"
        initial={base ? { lat: base.lat, lng: base.lng } : SYRIA_CENTER}
        selected={point}
        onClose={() => setMapOpen(false)}
        onConfirm={(p) => {
          setPoint(p);
          setMapOpen(false);
          setErr('');
        }}
      />
    </Screen>
  );
}
