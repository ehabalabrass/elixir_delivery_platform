import React from 'react';
import { Pressable, View } from 'react-native';
import { Feather } from '@expo/vector-icons';
import { colors } from '../theme';
import { useStore } from '../store/useStore';
import { calcPrice, money } from '../utils/pricing';
import { formatDate, routeLabel } from '../utils/format';
import { Card, StatusBadge, Text, nextIcon } from './ui';
import type { Order } from '../types';

export function OrderCard({ order, onPress }: { order: Order; onPress: () => void }) {
  const cities = useStore((s) => s.cities);
  const price = calcPrice(order.parcels, order.delivery);
  return (
    <Pressable onPress={onPress}>
      <Card style={{ marginBottom: 12 }}>
        <View
          style={{
            flexDirection: 'row',
            justifyContent: 'space-between',
            alignItems: 'center',
            marginBottom: 10,
          }}
        >
          <Text latin weight="bold">
            {order.number}
          </Text>
          <StatusBadge status={order.status} />
        </View>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
          <Feather name={order.delivery ? 'map-pin' : 'file-text'} size={16} color={colors.gray} />
          <Text variant="small" style={{ flex: 1 }}>
            {routeLabel(order, cities)}
          </Text>
        </View>
        <View
          style={{
            flexDirection: 'row',
            justifyContent: 'space-between',
            alignItems: 'center',
            marginTop: 10,
          }}
        >
          <Text variant="caption" color={colors.gray} latin>
            {formatDate(order.createdAt)}
          </Text>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
            <Text latin weight="bold">
              {money(price.total)}
            </Text>
            <Feather name={nextIcon} size={18} color={colors.gray} />
          </View>
        </View>
      </Card>
    </Pressable>
  );
}
