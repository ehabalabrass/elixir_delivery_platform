import React, { useEffect, useMemo, useState } from 'react';
import { Linking, View } from 'react-native';
import { useLocalSearchParams } from 'expo-router';
import { colors, radius, shadow } from '../../theme';
import { SPEEDS } from '../../data/constants';
import { useStore } from '../../store/useStore';
import { TrackMap } from '../../components/Maps';
import { Button, EmptyState, Screen, StatusBadge, Text } from '../../components/ui';
import { courierPosition, endpointPoint } from '../../utils/format';

function Legend({ color, label }: { color: string; label: string }) {
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
      <View style={{ width: 10, height: 10, borderRadius: 5, backgroundColor: color }} />
      <Text variant="caption" color={colors.gray}>
        {label}
      </Text>
    </View>
  );
}

/** التتبع المباشر (محاكاة): خريطة + موقع المندوب + بطاقة معلومات مختصرة */
export default function Tracking() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { orders, cities } = useStore();
  const o = orders.find((x) => x.id === id);
  const [now, setNow] = useState(Date.now());
  const [updatedAt, setUpdatedAt] = useState(Date.now());

  useEffect(() => {
    const t = setInterval(() => {
      setNow(Date.now());
      setUpdatedAt(Date.now());
    }, 2000);
    return () => clearInterval(t);
  }, []);

  const pts = useMemo(
    () =>
      o?.delivery
        ? {
            from: endpointPoint(o.delivery.pickup, cities),
            to: endpointPoint(o.delivery.dropoff, cities),
          }
        : null,
    [o?.delivery, cities],
  );

  if (!o || !o.delivery || !pts)
    return (
      <Screen back title="التتبع المباشر">
        <EmptyState
          icon="map"
          title="لا يوجد تتبع لهذا الطلب"
          text="التتبع متاح للطلبات التي تحتوي على طلب توصيل."
        />
      </Screen>
    );

  const courier = courierPosition(o, pts.from, pts.to, now);
  const secs = Math.round((now - updatedAt) / 1000);
  const hint =
    o.status === 'new' || o.status === 'processing'
      ? 'لم يتم إسناد مندوب بعد'
      : o.status === 'assigned'
        ? 'المندوب في طريقه إلى موقع الاستلام'
        : o.status === 'delivering'
          ? 'المندوب في طريقه إلى المستلم'
          : o.status === 'delivered'
            ? 'اكتمل التسليم'
            : 'يوجد عائق يتطلب إجراءً';

  return (
    <Screen back title="التتبع المباشر" scroll={false}>
      <View style={{ flex: 1 }}>
        <TrackMap pickup={pts.from} dropoff={pts.to} courier={courier} />
        <View
          style={{
            position: 'absolute',
            left: 12,
            right: 12,
            bottom: 12,
            backgroundColor: colors.white,
            borderRadius: radius.lg,
            padding: 14,
            ...shadow,
            shadowOpacity: 0.18,
          }}
        >
          <View
            style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}
          >
            <StatusBadge status={o.status} />
            <Text latin variant="caption" color={colors.gray}>
              {o.number}
            </Text>
          </View>
          <Text weight="bold" style={{ marginTop: 8 }}>
            {hint}
          </Text>
          <Text variant="small" color={colors.gray}>
            الوقت المتوقع: {SPEEDS[o.delivery.speed].duration} •{' '}
            {courier ? `آخر تحديث للموقع قبل ${secs} ث` : 'الموقع غير متاح بعد'}
          </Text>
          <Text variant="caption" color={colors.gray}>
            تتبع تجريبي (محاكاة) — ليس موقعاً حقيقياً
          </Text>
          <View style={{ flexDirection: 'row', gap: 14, marginVertical: 8 }}>
            <Legend color={colors.navy} label="A الاستلام" />
            <Legend color={colors.green} label="B التسليم" />
            <Legend color={colors.amber} label="المندوب" />
          </View>
          {o.courier && o.status !== 'delivered' && (
            <Button
              title={`الاتصال بالمندوب — ${o.courier.name}`}
              icon="phone"
              variant="outline"
              onPress={() => Linking.openURL(`tel:${o.courier!.phone}`)}
            />
          )}
        </View>
      </View>
    </Screen>
  );
}
