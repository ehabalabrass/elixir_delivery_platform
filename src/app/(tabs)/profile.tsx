import React from 'react';
import { Alert, Pressable, Switch, View } from 'react-native';
import { useRouter } from 'expo-router';
import { Feather } from '@expo/vector-icons';
import { colors } from '../../theme';
import { useStore } from '../../store/useStore';
import { Button, Card, Screen, SectionTitle, Text, nextIcon } from '../../components/ui';
import type { IconName } from '../../types';

function Row({
  icon,
  title,
  sub,
  onPress,
  trailing,
}: {
  icon: IconName;
  title: string;
  sub?: string;
  onPress?: () => void;
  trailing?: React.ReactNode;
}) {
  return (
    <Pressable
      onPress={onPress}
      disabled={!onPress}
      style={{ flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 12 }}
    >
      <View
        style={{
          width: 38,
          height: 38,
          borderRadius: 12,
          backgroundColor: colors.cloud,
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        <Feather name={icon} size={18} color={colors.navy} />
      </View>
      <View style={{ flex: 1 }}>
        <Text weight="medium">{title}</Text>
        {!!sub && (
          <Text variant="small" color={colors.gray}>
            {sub}
          </Text>
        )}
      </View>
      {trailing ?? (onPress && <Feather name={nextIcon} size={18} color={colors.gray} />)}
    </Pressable>
  );
}

/** حسابي: البيانات الشخصية، الشركات والوثائق، الإعدادات، المساعدة، تسجيل الخروج */
export default function Profile() {
  const router = useRouter();
  const { session, profile, companies, pushEnabled, setPush, logout, resetDemo } = useStore();
  const initials = (profile?.fullName || 'م').trim().charAt(0);
  const approved = companies.filter((c) => c.status === 'approved').length;

  return (
    <Screen tab title="حسابي">
      <Card style={{ flexDirection: 'row', alignItems: 'center', gap: 14 }}>
        <View
          style={{
            width: 56,
            height: 56,
            borderRadius: 28,
            backgroundColor: colors.navy,
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          <Text variant="h2" color={colors.amber}>
            {initials}
          </Text>
        </View>
        <View style={{ flex: 1 }}>
          <Text variant="h3">{profile?.fullName || 'مستخدم جديد'}</Text>
          <Text latin color={colors.gray}>
            {session?.phone}
          </Text>
        </View>
      </Card>

      <SectionTitle>البيانات الشخصية</SectionTitle>
      <Card>
        <Row
          icon="user"
          title="البيانات الشخصية وصورة الهوية"
          sub={
            profile?.fullName
              ? profile.idPhotoUri
                ? 'البيانات مكتملة'
                : 'لم تُرفق صورة الهوية بعد'
              : 'لم تُدخل بياناتك بعد'
          }
          onPress={() => router.push('/personal-data')}
        />
      </Card>

      <SectionTitle
        action={
          <Pressable onPress={() => router.push('/company-new')}>
            <Text variant="small" weight="bold" color={colors.gray}>
              + إضافة شركة
            </Text>
          </Pressable>
        }
      >
        الشركات
      </SectionTitle>
      <Card>
        {companies.length === 0 && (
          <Text color={colors.gray}>
            لم تضف أي شركة بعد. أضف شركة وأرفق وثيقتها لاستخدامها في الطلبات.
          </Text>
        )}
        {companies.map((c, i) => (
          <View
            key={c.id}
            style={{
              paddingVertical: 10,
              borderTopWidth: i ? 1 : 0,
              borderTopColor: colors.border,
            }}
          >
            <View
              style={{
                flexDirection: 'row',
                justifyContent: 'space-between',
                alignItems: 'center',
              }}
            >
              <Text weight="bold">{c.name}</Text>
              <View
                style={{
                  flexDirection: 'row',
                  alignItems: 'center',
                  gap: 5,
                  backgroundColor: (c.status === 'approved' ? colors.green : '#C58A18') + '1A',
                  paddingHorizontal: 10,
                  paddingVertical: 4,
                  borderRadius: 99,
                }}
              >
                <Feather
                  name={c.status === 'approved' ? 'check-circle' : 'clock'}
                  size={13}
                  color={c.status === 'approved' ? colors.green : '#C58A18'}
                />
                <Text
                  variant="caption"
                  weight="bold"
                  color={c.status === 'approved' ? colors.green : '#C58A18'}
                >
                  {c.status === 'approved' ? 'موافق عليها' : 'قيد المراجعة'}
                </Text>
              </View>
            </View>
            <Text variant="small" color={colors.gray}>
              سجل تجاري:{' '}
              <Text latin variant="small" color={colors.gray}>
                {c.registerNo}
              </Text>{' '}
              • الوثيقة: {c.docName}
            </Text>
            {c.status === 'pending' && (
              <Button
                title="محاكاة موافقة الإدارة (للتجربة)"
                variant="outline"
                style={{ marginTop: 8, minHeight: 42 }}
                onPress={() => useStore.getState().approveCompany(c.id)}
              />
            )}
          </View>
        ))}
        {companies.length > 0 && (
          <Text variant="caption" color={colors.gray} style={{ marginTop: 6 }}>
            الشركات الموافق عليها: {approved}. لا تُستخدم الشركة قبل الموافقة على وثائقها.
          </Text>
        )}
      </Card>

      <SectionTitle>المنصة</SectionTitle>
      <Card>
        <Row
          icon="map-pin"
          title="المدن والمراكز"
          sub="تعريف المدن والمراكز التي تتعامل معها المنصة"
          onPress={() => router.push('/locations')}
        />
        <Row icon="package" title="طلباتي" onPress={() => router.push('/orders')} />
      </Card>

      <SectionTitle>الإعدادات والمساعدة</SectionTitle>
      <Card>
        <Row
          icon="bell"
          title="إشعارات الطلبات"
          trailing={
            <Switch
              value={pushEnabled}
              onValueChange={setPush}
              trackColor={{ true: colors.amber, false: colors.border }}
              thumbColor={colors.white}
            />
          }
        />
        <Row
          icon="help-circle"
          title="المساعدة"
          sub="الأسئلة الشائعة والتواصل مع الدعم"
          onPress={() =>
            Alert.alert(
              'المساعدة',
              'للمساعدة تواصل مع فريق الدعم عبر الهاتف: 011 000 0000\n\n(بيانات تجريبية في النموذج الأولي)',
            )
          }
        />
        <Row
          icon="refresh-ccw"
          title="إعادة ضبط بيانات التجربة"
          sub="حذف الطلبات والشركات والإشعارات"
          onPress={() =>
            Alert.alert('إعادة الضبط', 'سيتم حذف كل بيانات التجربة. متأكد؟', [
              { text: 'إلغاء', style: 'cancel' },
              { text: 'حذف', style: 'destructive', onPress: resetDemo },
            ])
          }
        />
      </Card>

      <Button
        title="تسجيل الخروج"
        variant="danger"
        icon="log-out"
        onPress={() =>
          Alert.alert('تسجيل الخروج', 'هل تريد تسجيل الخروج؟', [
            { text: 'إلغاء', style: 'cancel' },
            {
              text: 'خروج',
              style: 'destructive',
              onPress: () => {
                logout();
                router.replace('/login');
              },
            },
          ])
        }
      />
    </Screen>
  );
}
