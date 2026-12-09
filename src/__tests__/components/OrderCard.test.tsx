import React from 'react';
import { fireEvent, render, screen } from '@testing-library/react-native';
import { OrderCard } from '../../components/OrderCard';
import { useStore } from '../../store/useStore';
import type { Order } from '../../types';

jest.mock('../../components/ui', () => {
  const { Text: RNText, View } = require('react-native');
  return {
    Text: (p: any) => <RNText {...p} />,
    Card: (p: any) => <View {...p} />,
    StatusBadge: ({ status }: any) => <RNText>{`status:${status}`}</RNText>,
    nextIcon: 'chevron-right',
  };
});
jest.mock('@expo/vector-icons', () => ({ Feather: () => null }));

const order = (over: Partial<Order> = {}): Order => ({
  id: 'o1',
  number: 'DP-2025-000101',
  createdAt: new Date(2025, 0, 5, 7, 3).getTime(),
  capacity: { kind: 'personal', label: 'شخصي', docLabel: '' },
  sender: { name: 'a', phone: '0944123456', registered: true },
  receiver: { name: 'b', phone: '0933222111', registered: true },
  parcels: [
    {
      categoryId: 'other',
      typeName: 'x',
      length: 1,
      width: 1,
      height: 1,
      weight: 4,
      fragile: false,
      liquid: false,
    },
  ],
  cod: false,
  payMethod: null,
  shippingPaid: false,
  status: 'processing',
  timeline: [],
  ...over,
});

describe('OrderCard', () => {
  beforeEach(() => useStore.getState().resetDemo());

  it('إشعار شحن بدون توصيل: يعرض الرقم والمسار والسعر', async () => {
    await render(<OrderCard order={order()} onPress={() => {}} />);
    expect(screen.getByText('DP-2025-000101')).toBeTruthy();
    expect(screen.getByText('status:processing')).toBeTruthy();
    expect(screen.getByText('إشعار شحن بدون توصيل')).toBeTruthy();
    expect(screen.getByText('2025/01/05  07:03')).toBeTruthy();
    expect(screen.getByText('$3')).toBeTruthy();
  });

  it('مع توصيل: يعرض المدن ومجموع السعر (3 + 6 + 8)', async () => {
    const o = order({
      delivery: {
        service: 'door_door',
        speed: 'instant',
        pickup: { kind: 'door', cityId: 'damascus' },
        dropoff: { kind: 'door', cityId: 'aleppo' },
      },
    });
    await render(<OrderCard order={o} onPress={() => {}} />);
    expect(screen.getByText('دمشق ← حلب')).toBeTruthy();
    expect(screen.getByText('$17')).toBeTruthy();
  });

  it('يستدعي onPress عند الضغط', async () => {
    const onPress = jest.fn();
    await render(<OrderCard order={order()} onPress={onPress} />);
    await fireEvent.press(screen.getByText('DP-2025-000101'));
    expect(onPress).toHaveBeenCalledTimes(1);
  });
});
