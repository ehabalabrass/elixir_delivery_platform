import React from 'react';
import { View } from 'react-native';
import Svg, { Path, Polygon } from 'react-native-svg';
import { colors } from '../theme';
import { Text } from './ui';

type Variant = 'color' | 'light' | 'mono';

/** الرمز: صندوق طرد + سهم حركة. ثلاث نسخ: ملونة، للخلفيات الداكنة، أحادية اللون */
export function LogoMark({
  size = 48,
  variant = 'color',
  tone = colors.navy,
}: {
  size?: number;
  variant?: Variant;
  tone?: string;
}) {
  const c =
    variant === 'color'
      ? {
          top: colors.amber,
          left: colors.navy,
          right: colors.navy2,
          arrow: colors.amber,
          o: [1, 1, 1],
        }
      : variant === 'light'
        ? {
            top: colors.amber,
            left: '#FFFFFF',
            right: '#C9D3E6',
            arrow: colors.amber,
            o: [1, 1, 1],
          }
        : { top: tone, left: tone, right: tone, arrow: tone, o: [1, 0.8, 0.55] };
  return (
    <Svg width={size} height={size} viewBox="0 0 64 64">
      <Polygon points="30,4 50,15 30,26 10,15" fill={c.top} opacity={c.o[0]} />
      <Polygon points="10,15 30,26 30,48 10,37" fill={c.left} opacity={c.o[1]} />
      <Polygon points="50,15 30,26 30,48 50,37" fill={c.right} opacity={c.o[2]} />
      <Path d="M6 57 H50" stroke={c.arrow} strokeWidth={4.5} strokeLinecap="round" />
      <Polygon points="50,50 62,57 50,64" fill={c.arrow} />
    </Svg>
  );
}

/** النسخة الأفقية: الرمز + اسم Delivery Platform */
export function Logo({
  size = 40,
  variant = 'color',
  tone,
}: {
  size?: number;
  variant?: Variant;
  tone?: string;
}) {
  const textColor =
    variant === 'light' ? colors.white : variant === 'mono' ? (tone ?? colors.navy) : colors.navy;
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10, direction: 'ltr' }}>
      <LogoMark size={size} variant={variant} tone={tone} />
      <Text
        latin
        weight="bold"
        color={textColor}
        style={{ fontSize: size * 0.48, lineHeight: size * 0.7 }}
      >
        Delivery Platform
      </Text>
    </View>
  );
}
