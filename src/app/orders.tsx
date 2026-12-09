import React, { useState } from 'react';
import { FlatList, View } from 'react-native';
import { useRouter } from 'expo-router';
import { useStore } from '../store/useStore';
import { OrderCard } from '../components/OrderCard';
import { Button, Chip, EmptyState, Screen } from '../components/ui';

export default function Orders() {
  const router = useRouter();
  const orders = useStore((s) => s.orders);
  const [f, setF] = useState<'all' | 'active' | 'done'>('all');
  const list = orders.filter((o) =>
    f === 'all' ? true : f === 'done' ? o.status === 'delivered' : o.status !== 'delivered',
  );
  return (
    <Screen back title="طلباتي" scroll={false}>
      <View style={{ flexDirection: 'row', gap: 8, padding: 16, paddingBottom: 4 }}>
        <Chip label="الكل" selected={f === 'all'} onPress={() => setF('all')} />
        <Chip label="الحالية" selected={f === 'active'} onPress={() => setF('active')} />
        <Chip label="المكتملة" selected={f === 'done'} onPress={() => setF('done')} />
      </View>
      {list.length === 0 ? (
        <EmptyState
          icon="package"
          title="لا توجد طلبات"
          action={
            <Button title="إنشاء طلب جديد" icon="plus" onPress={() => router.push('/create')} />
          }
        />
      ) : (
        <FlatList
          data={list}
          keyExtractor={(o) => o.id}
          contentContainerStyle={{ padding: 16 }}
          renderItem={({ item }) => (
            <OrderCard order={item} onPress={() => router.push(`/order/${item.id}` as any)} />
          )}
        />
      )}
    </Screen>
  );
}
