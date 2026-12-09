import React from 'react';
import { Pressable, View } from 'react-native';
import { useRouter } from 'expo-router';
import { Feather } from '@expo/vector-icons';
import { colors, radius } from '../../theme';
import { STATUS } from '../../data/constants';
import { useStore } from '../../store/useStore';
import { Logo } from '../../components/Logo';
import { OrderCard } from '../../components/OrderCard';
import { Button, Card, EmptyState, Screen, SectionTitle, Text } from '../../components/ui';
import { timeAgo } from '../../utils/format';

/** الرئيسية: إبراز إنشاء طلب جديد + ملخص الطلبات الحالية + آخر التحديثات */
export default function Home() {
  const router = useRouter();
  const { profile, orders, notifications } = useStore();
  const active = orders.filter((o) => o.status !== 'delivered');
  const unread = notifications.filter((n) => !n.read).length;

  return (
    <Screen tab>
      <View
        style={{
          flexDirection: 'row',
          justifyContent: 'space-between',
          alignItems: 'center',
          marginBottom: 20,
        }}
      >
        <Logo size={32} />
        <Pressable onPress={() => router.push('/notifications')} hitSlop={10}>
          <Feather name="bell" size={24} color={colors.navy} />
          {unread > 0 && (
            <View
              style={{
                position: 'absolute',
                top: -2,
                right: -2,
                width: 10,
                height: 10,
                borderRadius: 5,
                backgroundColor: colors.amber,
              }}
            />
          )}
        </Pressable>
      </View>

      <Text variant="h2">
        مرحباً{profile?.fullName ? `، ${profile.fullName.split(' ')[0]}` : ''} 👋
      </Text>
      <Text color={colors.gray} style={{ marginBottom: 16 }}>
        طلبك وتوصيلك تحت سيطرتك.
      </Text>

      <View
        style={{
          backgroundColor: colors.navy,
          borderRadius: radius.lg,
          padding: 20,
          marginBottom: 20,
        }}
      >
        <Text variant="h3" color={colors.white}>
          هل لديك شيء لإرساله؟
        </Text>
        <Text variant="small" color="#C9D3E6" style={{ marginTop: 4, marginBottom: 16 }}>
          أنشئ طلباً جديداً في خطوات قصيرة وواضحة.
        </Text>
        <Button title="إنشاء طلب جديد" icon="plus" onPress={() => router.push('/create')} />
      </View>

      <SectionTitle
        action={
          orders.length > 0 ? (
            <Pressable onPress={() => router.push('/orders')}>
              <Text variant="small" weight="bold" color={colors.gray}>
                عرض الكل
              </Text>
            </Pressable>
          ) : undefined
        }
      >
        الطلبات الحالية
      </SectionTitle>
      {active.length === 0 ? (
        <Card>
          <EmptyState
            icon="package"
            title="لا توجد طلبات حالية"
            text="ستظهر هنا طلباتك الجارية فور إنشائها."
          />
        </Card>
      ) : (
        active
          .slice(0, 3)
          .map((o) => (
            <OrderCard key={o.id} order={o} onPress={() => router.push(`/order/${o.id}` as any)} />
          ))
      )}

      <SectionTitle>آخر التحديثات</SectionTitle>
      {notifications.length === 0 ? (
        <Text color={colors.gray}>لا توجد تحديثات بعد.</Text>
      ) : (
        <Card>
          {notifications.slice(0, 3).map((n, i) => (
            <Pressable
              key={n.id}
              onPress={() => n.orderId && router.push(`/order/${n.orderId}` as any)}
              style={{
                flexDirection: 'row',
                gap: 12,
                alignItems: 'center',
                paddingVertical: 10,
                borderTopWidth: i ? 1 : 0,
                borderTopColor: colors.border,
              }}
            >
              <Feather
                name={n.status ? STATUS[n.status].icon : 'bell'}
                size={18}
                color={n.status ? STATUS[n.status].color : colors.gray}
              />
              <View style={{ flex: 1 }}>
                <Text variant="small" weight="medium">
                  {n.body}
                </Text>
                <Text variant="caption" color={colors.gray}>
                  {n.title} • {timeAgo(n.at)}
                </Text>
              </View>
            </Pressable>
          ))}
        </Card>
      )}
    </Screen>
  );
}
