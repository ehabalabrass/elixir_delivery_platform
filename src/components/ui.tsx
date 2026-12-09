import React, { ReactNode, useState } from 'react';
import {
  ActivityIndicator,
  I18nManager,
  KeyboardAvoidingView,
  Modal,
  Platform,
  Pressable,
  ScrollView,
  StyleProp,
  StyleSheet,
  Text as RNText,
  TextInput,
  TextInputProps,
  TextProps,
  View,
  ViewStyle,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Feather } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { colors, radius, shadow } from '../theme';
import { STATUS } from '../data/constants';
import type { IconName, StatusKey } from '../types';

/* ---------- الخطوط: IBM Plex Sans Arabic للعربية، Inter للإنجليزية والأرقام ---------- */
const AR = {
  regular: 'IBMPlexSansArabic_400Regular',
  medium: 'IBMPlexSansArabic_500Medium',
  bold: 'IBMPlexSansArabic_700Bold',
};
const EN = { regular: 'Inter_400Regular', medium: 'Inter_500Medium', bold: 'Inter_700Bold' };
type Weight = 'regular' | 'medium' | 'bold';
type Variant = 'h1' | 'h2' | 'h3' | 'body' | 'label' | 'small' | 'caption';
// تدرج ثابت لأحجام النصوص
const V: Record<Variant, { size: number; weight: Weight }> = {
  h1: { size: 26, weight: 'bold' },
  h2: { size: 20, weight: 'bold' },
  h3: { size: 16, weight: 'bold' },
  body: { size: 15, weight: 'regular' },
  label: { size: 14, weight: 'medium' },
  small: { size: 13, weight: 'regular' },
  caption: { size: 12, weight: 'regular' },
};

export function Text({
  variant = 'body',
  weight,
  color = colors.navy,
  latin,
  style,
  ...rest
}: TextProps & { variant?: Variant; weight?: Weight; color?: string; latin?: boolean }) {
  const v = V[variant];
  return (
    <RNText
      {...rest}
      style={[
        {
          fontSize: v.size,
          lineHeight: Math.round(v.size * (latin ? 1.4 : 1.6)),
          color,
          fontFamily: (latin ? EN : AR)[weight ?? v.weight],
        },
        latin && { writingDirection: 'ltr' },
        style,
      ]}
    />
  );
}

export const backIcon: IconName = I18nManager.isRTL ? 'arrow-right' : 'arrow-left';
export const nextIcon: IconName = I18nManager.isRTL ? 'chevron-left' : 'chevron-right';

/* ---------- الشاشة والترويسة ---------- */
export function Screen({
  title,
  back,
  right,
  scroll = true,
  tab,
  children,
  footer,
}: {
  title?: string;
  back?: boolean;
  right?: ReactNode;
  scroll?: boolean;
  tab?: boolean;
  children: ReactNode;
  footer?: ReactNode;
}) {
  const router = useRouter();
  return (
    <SafeAreaView
      style={{ flex: 1, backgroundColor: colors.cloud }}
      edges={tab ? ['top'] : ['top', 'bottom']}
    >
      {(title || back) && (
        <View style={s.header}>
          {back ? (
            <Pressable onPress={() => router.back()} hitSlop={12} style={s.iconBtn}>
              <Feather name={backIcon} size={22} color={colors.navy} />
            </Pressable>
          ) : (
            <View style={{ width: 40 }} />
          )}
          <Text variant="h3" style={{ flex: 1, textAlign: 'center' }} numberOfLines={1}>
            {title}
          </Text>
          <View style={{ minWidth: 40, alignItems: 'center' }}>{right}</View>
        </View>
      )}
      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        {scroll ? (
          <ScrollView
            contentContainerStyle={{ padding: 16, paddingBottom: 32 }}
            keyboardShouldPersistTaps="handled"
          >
            {children}
          </ScrollView>
        ) : (
          <View style={{ flex: 1 }}>{children}</View>
        )}
        {footer && <View style={s.footer}>{footer}</View>}
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

/* ---------- الأزرار ---------- */
export function Button({
  title,
  onPress,
  variant = 'primary',
  loading,
  disabled,
  icon,
  style,
}: {
  title: string;
  onPress?: () => void;
  variant?: 'primary' | 'secondary' | 'outline' | 'ghost' | 'danger';
  loading?: boolean;
  disabled?: boolean;
  icon?: IconName;
  style?: StyleProp<ViewStyle>;
}) {
  const map = {
    primary: { bg: colors.amber, fg: colors.navy, bd: colors.amber },
    secondary: { bg: colors.navy, fg: colors.white, bd: colors.navy },
    outline: { bg: colors.white, fg: colors.navy, bd: colors.border },
    ghost: { bg: 'transparent', fg: colors.navy, bd: 'transparent' },
    danger: { bg: colors.white, fg: colors.red, bd: colors.red },
  }[variant];
  return (
    <Pressable
      onPress={onPress}
      disabled={disabled || loading}
      style={({ pressed }) => [
        s.btn,
        {
          backgroundColor: map.bg,
          borderColor: map.bd,
          opacity: disabled ? 0.45 : pressed ? 0.85 : 1,
        },
        style,
      ]}
    >
      {loading ? (
        <ActivityIndicator color={map.fg} testID="button-loading"/>
      ) : (
        <>
          {icon && <Feather name={icon} size={18} color={map.fg} />}
          <Text weight="bold" color={map.fg}>
            {title}
          </Text>
        </>
      )}
    </Pressable>
  );
}

/* ---------- الحقول ---------- */
export function Input({
  label,
  error,
  hint,
  ltr,
  style,
  ...props
}: TextInputProps & { label?: string; error?: string; hint?: string; ltr?: boolean }) {
  const [focus, setFocus] = useState(false);
  return (
    <View style={{ marginBottom: 16 }}>
      {label && (
        <Text variant="label" style={{ marginBottom: 6 }}>
          {label}
        </Text>
      )}
      <TextInput
        placeholderTextColor={colors.placeholder}
        {...props}
        onFocus={(e) => {
          setFocus(true);
          props.onFocus?.(e);
        }}
        onBlur={(e) => {
          setFocus(false);
          props.onBlur?.(e);
        }}
        style={[
          s.input,
          { fontFamily: ltr ? EN.regular : AR.regular },
          focus && { borderColor: colors.amber },
          !!error && { borderColor: colors.red },
          ltr && { textAlign: 'left', writingDirection: 'ltr' },
          style,
        ]}
      />
      {!!error && (
        <Text variant="caption" color={colors.red} style={{ marginTop: 4 }}>
          {error}
        </Text>
      )}
      {!error && !!hint && (
        <Text variant="caption" color={colors.gray} style={{ marginTop: 4 }}>
          {hint}
        </Text>
      )}
    </View>
  );
}

export function SelectField({
  label,
  value,
  placeholder,
  onPress,
  disabled,
}: {
  label?: string;
  value?: string;
  placeholder?: string;
  onPress: () => void;
  disabled?: boolean;
}) {
  return (
    <View style={{ marginBottom: 16 }}>
      {label && (
        <Text variant="label" style={{ marginBottom: 6 }}>
          {label}
        </Text>
      )}
      <Pressable
        onPress={onPress}
        disabled={disabled}
        style={[
          s.input,
          { flexDirection: 'row', alignItems: 'center', opacity: disabled ? 0.5 : 1 },
        ]}
      >
        <Text style={{ flex: 1 }} color={value ? colors.navy : colors.placeholder}>
          {value || placeholder}
        </Text>
        <Feather name="chevron-down" size={18} color={colors.gray} />
      </Pressable>
    </View>
  );
}

export function Checkbox({
  checked,
  onChange,
  label,
  description,
  disabled,
}: {
  checked: boolean;
  onChange: (v: boolean) => void;
  label: string;
  description?: string;
  disabled?: boolean;
}) {
  return (
    <Pressable
      onPress={() => onChange(!checked)}
      disabled={disabled}
      style={{
        flexDirection: 'row',
        alignItems: 'flex-start',
        gap: 12,
        paddingVertical: 8,
        opacity: disabled ? 0.5 : 1,
      }}
    >
      <View
        style={[s.box, checked && { backgroundColor: colors.amber, borderColor: colors.amber }]}
      >
        {checked && <Feather name="check" size={16} color={colors.navy} />}
      </View>
      <View style={{ flex: 1 }}>
        <Text weight="medium">{label}</Text>
        {!!description && (
          <Text variant="small" color={colors.gray}>
            {description}
          </Text>
        )}
      </View>
    </Pressable>
  );
}

export function Segmented<T extends string>({
  options,
  value,
  onChange,
}: {
  options: { value: T; label: string }[];
  value: T;
  onChange: (v: T) => void;
}) {
  return (
    <View style={s.segment}>
      {options.map((o) => {
        const on = o.value === value;
        return (
          <Pressable
            key={o.value}
            onPress={() => onChange(o.value)}
            style={[s.segItem, on && { backgroundColor: colors.navy }]}
          >
            <Text
              variant="label"
              weight={on ? 'bold' : 'medium'}
              color={on ? colors.white : colors.gray}
              style={{ textAlign: 'center' }}
            >
              {o.label}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}

export function Chip({
  label,
  selected,
  onPress,
  icon,
}: {
  label: string;
  selected?: boolean;
  onPress?: () => void;
  icon?: IconName;
}) {
  return (
    <Pressable
      onPress={onPress}
      style={[s.chip, selected && { backgroundColor: colors.navy, borderColor: colors.navy }]}
    >
      {icon && <Feather name={icon} size={14} color={selected ? colors.white : colors.gray} />}
      <Text variant="small" weight="medium" color={selected ? colors.white : colors.navy}>
        {label}
      </Text>
    </Pressable>
  );
}

/** بطاقة خيار قابلة للاختيار (نوع الخدمة، السرعة، طريقة الدفع...) */
export function OptionCard({
  title,
  subtitle,
  trailing,
  icon,
  selected,
  onPress,
  disabled,
}: {
  title: string;
  subtitle?: string;
  trailing?: string;
  icon?: IconName;
  selected?: boolean;
  onPress: () => void;
  disabled?: boolean;
}) {
  return (
    <Pressable
      onPress={onPress}
      disabled={disabled}
      style={[
        s.option,
        selected && { borderColor: colors.amber, backgroundColor: '#FFF9ED' },
        disabled && { opacity: 0.5 },
      ]}
    >
      {icon && (
        <View style={[s.optIcon, selected && { backgroundColor: colors.amber }]}>
          <Feather name={icon} size={18} color={colors.navy} />
        </View>
      )}
      <View style={{ flex: 1 }}>
        <Text weight="bold">{title}</Text>
        {!!subtitle && (
          <Text variant="small" color={colors.gray}>
            {subtitle}
          </Text>
        )}
      </View>
      {!!trailing && (
        <Text weight="bold" latin>
          {trailing}
        </Text>
      )}
      <View style={[s.radio, selected && { borderColor: colors.amber }]}>
        {selected && <View style={s.radioDot} />}
      </View>
    </Pressable>
  );
}

/* ---------- البطاقات والعناوين ---------- */
export function Card({ children, style }: { children: ReactNode; style?: StyleProp<ViewStyle> }) {
  return <View style={[s.card, style]}>{children}</View>;
}

export function SectionTitle({ children, action }: { children: string; action?: ReactNode }) {
  return (
    <View
      style={{
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        marginTop: 8,
        marginBottom: 10,
      }}
    >
      <Text variant="h3">{children}</Text>
      {action}
    </View>
  );
}

export function KV({
  k,
  v,
  latin,
  bold,
}: {
  k: string;
  v: string;
  latin?: boolean;
  bold?: boolean;
}) {
  return (
    <View
      style={{
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'flex-start',
        paddingVertical: 5,
        gap: 12,
      }}
    >
      <Text variant="small" color={colors.gray}>
        {k}
      </Text>
      <Text
        variant="small"
        weight={bold ? 'bold' : 'medium'}
        latin={latin}
        style={{ flexShrink: 1, textAlign: 'right' }}
      >
        {v}
      </Text>
    </View>
  );
}

/* ---------- شارة الحالة: اسم + أيقونة + لون (لا يعتمد على اللون وحده) ---------- */
export function StatusBadge({ status, large }: { status: StatusKey; large?: boolean }) {
  const st = STATUS[status];
  return (
    <View
      style={[
        s.badge,
        { backgroundColor: st.color + '1A' },
        large && { paddingHorizontal: 14, paddingVertical: 8 },
      ]}
    >
      <Feather name={st.icon} size={large ? 18 : 14} color={st.color} />
      <Text variant={large ? 'label' : 'caption'} weight="bold" color={st.color}>
        {st.label}
      </Text>
    </View>
  );
}

/* ---------- حالات الواجهة: Loading / Empty / Error / Success ---------- */
export function Loading({ label }: { label?: string }) {
  return (
    <View style={s.center}>
      <ActivityIndicator size="large" color={colors.amber} testID="button-loading" />
      {!!label && (
        <Text color={colors.gray} style={{ marginTop: 12 }}>
          {label}
        </Text>
      )}
    </View>
  );
}

export function EmptyState({
  icon = 'inbox',
  title,
  text,
  action,
}: {
  icon?: IconName;
  title: string;
  text?: string;
  action?: ReactNode;
}) {
  return (
    <View style={s.center}>
      <View style={s.stateIcon}>
        <Feather name={icon} size={28} color={colors.gray} />
      </View>
      <Text variant="h3" style={{ textAlign: 'center' }}>
        {title}
      </Text>
      {!!text && (
        <Text color={colors.gray} style={{ textAlign: 'center', marginTop: 4 }}>
          {text}
        </Text>
      )}
      {action && <View style={{ marginTop: 16, alignSelf: 'stretch' }}>{action}</View>}
    </View>
  );
}

export function ErrorState({ text, onRetry }: { text: string; onRetry?: () => void }) {
  return (
    <View style={s.center}>
      <View style={[s.stateIcon, { backgroundColor: colors.red + '1A' }]}>
        <Feather name="alert-circle" size={28} color={colors.red} />
      </View>
      <Text variant="h3" style={{ textAlign: 'center' }}>
        حدث خطأ
      </Text>
      <Text color={colors.gray} style={{ textAlign: 'center', marginTop: 4 }}>
        {text}
      </Text>
      {onRetry && (
        <View style={{ marginTop: 16, alignSelf: 'stretch' }}>
          <Button title="إعادة المحاولة" variant="outline" icon="refresh-cw" onPress={onRetry} />
        </View>
      )}
    </View>
  );
}

export function Banner({ kind, text }: { kind: 'error' | 'info' | 'success'; text: string }) {
  const c = kind === 'error' ? colors.red : kind === 'success' ? colors.green : colors.gray;
  const icon: IconName =
    kind === 'error' ? 'alert-circle' : kind === 'success' ? 'check-circle' : 'info';
  return (
    <View
      style={{
        flexDirection: 'row',
        gap: 10,
        alignItems: 'flex-start',
        backgroundColor: c + '14',
        borderRadius: radius.md,
        padding: 12,
        marginBottom: 12,
      }}
    >
      <Feather name={icon} size={18} color={c} style={{ marginTop: 2 }} />
      <Text variant="small" color={kind === 'info' ? colors.navy : c} style={{ flex: 1 }}>
        {text}
      </Text>
    </View>
  );
}

/* ---------- مؤشر تقدم الخطوات ---------- */
export function StepIndicator({
  step,
  total,
  title,
}: {
  step: number;
  total: number;
  title: string;
}) {
  return (
    <View style={{ paddingHorizontal: 16, paddingBottom: 8 }}>
      <View style={{ flexDirection: 'row', gap: 6, marginBottom: 8 }}>
        {Array.from({ length: total }).map((_, i) => (
          <View
            key={i}
            style={{
              flex: 1,
              height: 5,
              borderRadius: 3,
              backgroundColor: i < step ? colors.amber : colors.border,
            }}
          />
        ))}
      </View>
      <Text variant="small" color={colors.gray}>
        الخطوة {step} من {total} —{' '}
        <Text variant="small" weight="bold">
          {title}
        </Text>
      </Text>
    </View>
  );
}

/* ---------- نافذة سفلية + قائمة اختيار ---------- */
export function Sheet({
  visible,
  onClose,
  title,
  children,
}: {
  visible: boolean;
  onClose: () => void;
  title: string;
  children: ReactNode;
}) {
  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={onClose}>
      <Pressable style={s.backdrop} onPress={onClose} />
      <View style={s.sheet}>
        <View
          style={{
            flexDirection: 'row',
            alignItems: 'center',
            justifyContent: 'space-between',
            marginBottom: 12,
          }}
        >
          <Text variant="h3">{title}</Text>
          <Pressable onPress={onClose} hitSlop={12}>
            <Feather name="x" size={22} color={colors.gray} />
          </Pressable>
        </View>
        <ScrollView keyboardShouldPersistTaps="handled" style={{ maxHeight: 460 }}>
          {children}
        </ScrollView>
      </View>
    </Modal>
  );
}

export function PickerSheet({
  visible,
  title,
  options,
  value,
  onSelect,
  onClose,
  emptyText,
}: {
  visible: boolean;
  title: string;
  options: { value: string; label: string }[];
  value?: string;
  onSelect: (v: string) => void;
  onClose: () => void;
  emptyText?: string;
}) {
  return (
    <Sheet visible={visible} onClose={onClose} title={title}>
      {options.length === 0 && <Text color={colors.gray}>{emptyText ?? 'لا توجد خيارات'}</Text>}
      {options.map((o) => (
        <Pressable
          key={o.value}
          onPress={() => {
            onSelect(o.value);
            onClose();
          }}
          style={s.pickRow}
        >
          <Text style={{ flex: 1 }} weight={o.value === value ? 'bold' : 'regular'}>
            {o.label}
          </Text>
          {o.value === value && <Feather name="check" size={18} color={colors.green} />}
        </Pressable>
      ))}
    </Sheet>
  );
}

const s = StyleSheet.create({
  header: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 12, height: 56 },
  iconBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
  },
  footer: {
    padding: 16,
    backgroundColor: colors.white,
    borderTopWidth: 1,
    borderTopColor: colors.border,
  },
  btn: {
    minHeight: 52,
    borderRadius: radius.md,
    borderWidth: 1.5,
    paddingHorizontal: 18,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  input: {
    minHeight: 52,
    borderWidth: 1.5,
    borderColor: colors.border,
    borderRadius: radius.md,
    backgroundColor: colors.white,
    paddingHorizontal: 14,
    fontSize: 15,
    color: colors.navy,
  },
  box: {
    width: 24,
    height: 24,
    borderRadius: 7,
    borderWidth: 1.5,
    borderColor: colors.border,
    backgroundColor: colors.white,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 1,
  },
  segment: {
    flexDirection: 'row',
    backgroundColor: colors.white,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
    padding: 4,
    marginBottom: 16,
  },
  segItem: {
    flex: 1,
    paddingVertical: 10,
    paddingHorizontal: 6,
    borderRadius: radius.sm,
    justifyContent: 'center',
  },
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: radius.pill,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.white,
  },
  option: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    padding: 14,
    borderRadius: radius.md,
    borderWidth: 1.5,
    borderColor: colors.border,
    backgroundColor: colors.white,
    marginBottom: 10,
  },
  optIcon: {
    width: 38,
    height: 38,
    borderRadius: 12,
    backgroundColor: colors.cloud,
    alignItems: 'center',
    justifyContent: 'center',
  },
  radio: {
    width: 22,
    height: 22,
    borderRadius: 11,
    borderWidth: 2,
    borderColor: colors.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  radioDot: { width: 10, height: 10, borderRadius: 5, backgroundColor: colors.amber },
  card: {
    backgroundColor: colors.white,
    borderRadius: radius.lg,
    padding: 16,
    marginBottom: 14,
    borderWidth: 1,
    borderColor: colors.border,
    ...shadow,
  },
  badge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    alignSelf: 'flex-start',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: radius.pill,
  },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: 24 },
  stateIcon: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: colors.border,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 12,
  },
  backdrop: { flex: 1, backgroundColor: 'rgba(17,28,50,0.45)' },
  sheet: {
    backgroundColor: colors.white,
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    padding: 20,
    paddingBottom: 32,
  },
  pickRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 14,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
});
