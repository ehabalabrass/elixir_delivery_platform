import React from 'react';
import { View } from 'react-native';
import { colors } from '../theme';
import { money, Price } from '../utils/pricing';
import { Card, Text } from './ui';

function Line({ k, v, note, bold }: { k: string; v: string; note?: string; bold?: boolean }) {
  return (
    <View
      style={{
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        paddingVertical: 6,
      }}
    >
      <View style={{ flex: 1 }}>
        <Text weight={bold ? 'bold' : 'regular'} variant={bold ? 'h3' : 'body'}>
          {k}
        </Text>
        {!!note && (
          <Text variant="caption" color={colors.gray}>
            {note}
          </Text>
        )}
      </View>
      <Text latin weight="bold" variant={bold ? 'h3' : 'body'}>
        {v}
      </Text>
    </View>
  );
}

/** تفصيل التكلفة: شحن + توصيل + سرعة = الإجمالي (البند 13) */
export function PriceBreakdown({
  price,
  hasDelivery,
  shippingPaid,
}: {
  price: Price;
  hasDelivery: boolean;
  shippingPaid?: boolean;
}) {
  return (
    <Card>
      <Text variant="h3" style={{ marginBottom: 6 }}>
        تفاصيل السعر
      </Text>
      <Line
        k="رسوم الشحن"
        v={money(price.shipping)}
        note={shippingPaid ? 'مدفوعة سابقاً' : undefined}
      />
      <Line
        k="رسوم التوصيل"
        v={hasDelivery ? money(price.delivery) : '—'}
        note={hasDelivery ? undefined : 'لا يوجد طلب توصيل'}
      />
      <Line k="رسوم السرعة" v={hasDelivery ? money(price.speed) : '—'} />
      <View style={{ height: 1, backgroundColor: colors.border, marginVertical: 6 }} />
      <Line k="الإجمالي" v={money(price.total)} bold />
    </Card>
  );
}
