import React from 'react';
import { render, screen } from '@testing-library/react-native';
import { PriceBreakdown } from '../../components/PriceBreakdown';

jest.mock('../../components/ui', () => {
  const { Text: RNText, View } = require('react-native');
  return {
    Text: (p: any) => <RNText {...p} />,
    Card: (p: any) => <View {...p} />,
  };
});

const price = { shipping: 4.5, delivery: 6, speed: 3, total: 13.5 };

describe('PriceBreakdown', () => {
  it('يعرض كل البنود مع توصيل', async () => {
    await render(<PriceBreakdown price={price} hasDelivery />);
    expect(screen.getByText('تفاصيل السعر')).toBeTruthy();
    expect(screen.getByText('$4.50')).toBeTruthy();
    expect(screen.getByText('$6')).toBeTruthy();
    expect(screen.getByText('$3')).toBeTruthy();
    expect(screen.getByText('$13.50')).toBeTruthy();
  });

  it('بدون توصيل: يعرض — ورسالة توضيحية', async () => {
    await render(
      <PriceBreakdown
        price={{ shipping: 3, delivery: 0, speed: 0, total: 3 }}
        hasDelivery={false}
      />,
    );
    expect(screen.getAllByText('—')).toHaveLength(2);
    expect(screen.getByText('لا يوجد طلب توصيل')).toBeTruthy();
  });

  it('يعرض "مدفوعة سابقاً" عند shippingPaid', async () => {
    await render(<PriceBreakdown price={price} hasDelivery shippingPaid />);
    expect(screen.getByText('مدفوعة سابقاً')).toBeTruthy();
  });

  it('لا يعرض "مدفوعة سابقاً" افتراضياً', async () => {
    await render(<PriceBreakdown price={price} hasDelivery />);
    expect(screen.queryByText('مدفوعة سابقاً')).toBeNull();
  });
});
