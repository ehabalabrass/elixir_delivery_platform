import React, { useEffect, useMemo, useState } from 'react';
import { Pressable, View } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { Feather } from '@expo/vector-icons';
import { colors, radius } from '../theme';
import {
  PARCEL_CATEGORIES,
  PAY_METHODS,
  SERVICES,
  SPEEDS,
  SYRIA_CENTER,
  MOCK_USERS,
} from '../data/constants';
import { useStore } from '../store/useStore';
import { MapPickerModal } from '../components/Maps';
import { PaymentModal } from '../components/PaymentModal';
import { PriceBreakdown } from '../components/PriceBreakdown';
import {
  Banner,
  Button,
  Card,
  Checkbox,
  Chip,
  Input,
  KV,
  OptionCard,
  PickerSheet,
  Screen,
  Segmented,
  SelectField,
  Sheet,
  StepIndicator,
  Text,
} from '../components/ui';
import { calcPrice, money } from '../utils/pricing';
import { endpointLabel, normalizePhone, num } from '../utils/format';
import type {
  Capacity,
  City,
  Delivery,
  Endpoint,
  Order,
  Parcel,
  PayMethod,
  Party,
  ServiceType,
  SpeedKey,
} from '../types';

/* ---------- نموذج الإدخال ---------- */
interface ParcelForm {
  categoryId: string;
  typeName: string;
  length: string;
  width: string;
  height: string;
  weight: string;
  fragile: boolean;
  liquid: boolean;
}
const emptyParcel = (): ParcelForm => ({
  categoryId: '',
  typeName: '',
  length: '',
  width: '',
  height: '',
  weight: '',
  fragile: false,
  liquid: false,
});
const emptyEndpoint = (kind: 'door' | 'center'): Endpoint => ({ kind, cityId: '' });

interface Form {
  withDelivery: boolean;
  capKind: 'personal' | 'company';
  companyId: string;
  pName: string;
  pNid: string;
  receiverPhone: string;
  receiverState: 'idle' | 'searching' | 'found' | 'notfound';
  receiver: Party | null;
  manualName: string;
  parcels: ParcelForm[];
  service: ServiceType;
  speed: SpeedKey;
  pickup: Endpoint;
  dropoff: Endpoint;
  cod: boolean;
  payMethod: PayMethod | null;
}

const STEP_TITLES: Record<string, string> = {
  type: 'نوع الطلب والصفة',
  parties: 'المرسل والمستلم',
  parcels: 'الطرود',
  delivery: 'الخدمة والعناوين',
  review: 'المراجعة والدفع',
};

/* ---------- محرر عنوان (باب: مدينة + خريطة، مركز: مدينة + مركز) ---------- */
function EndpointEditor({
  title,
  value,
  onChange,
  cities,
}: {
  title: string;
  value: Endpoint;
  onChange: (e: Endpoint) => void;
  cities: City[];
}) {
  const [cityOpen, setCityOpen] = useState(false);
  const [centerOpen, setCenterOpen] = useState(false);
  const [mapOpen, setMapOpen] = useState(false);
  const city = cities.find((c) => c.id === value.cityId);
  const center = city?.centers.find((c) => c.id === value.centerId);
  return (
    <Card>
      <Text variant="h3" style={{ marginBottom: 10 }}>
        {title} — {value.kind === 'door' ? 'من الباب' : 'من مركز'}
      </Text>
      <SelectField
        label="المدينة"
        value={city?.name}
        placeholder="اختر المدينة"
        onPress={() => setCityOpen(true)}
      />
      {value.kind === 'center' ? (
        <SelectField
          label="المركز"
          value={center?.name}
          placeholder={city ? 'اختر المركز' : 'اختر المدينة أولاً'}
          disabled={!city}
          onPress={() => setCenterOpen(true)}
        />
      ) : (
        <>
          <Button
            title={value.point ? 'تغيير الموقع على الخريطة' : 'تحديد الموقع على الخريطة'}
            icon="map-pin"
            variant="outline"
            disabled={!city}
            onPress={() => setMapOpen(true)}
          />
          {value.point && (
            <Text latin variant="caption" color={colors.gray} style={{ marginTop: 6 }}>
              {value.point.lat.toFixed(5)}, {value.point.lng.toFixed(5)}
            </Text>
          )}
          <View style={{ height: 12 }} />
          <Input
            label="وصف العنوان (اختياري)"
            value={value.note}
            onChangeText={(t) => onChange({ ...value, note: t })}
            placeholder="الشارع، البناء، علامة مميزة..."
          />
        </>
      )}
      <PickerSheet
        visible={cityOpen}
        title="اختر المدينة"
        value={value.cityId}
        options={cities.map((c) => ({ value: c.id, label: c.name }))}
        onSelect={(v) => onChange({ ...value, cityId: v, centerId: undefined, point: undefined })}
        onClose={() => setCityOpen(false)}
      />
      <PickerSheet
        visible={centerOpen}
        title="اختر المركز"
        value={value.centerId}
        options={(city?.centers ?? []).map((c) => ({ value: c.id, label: c.name }))}
        emptyText="لا توجد مراكز في هذه المدينة. أضفها من حسابي ← المدن والمراكز."
        onSelect={(v) => onChange({ ...value, centerId: v })}
        onClose={() => setCenterOpen(false)}
      />
      <MapPickerModal
        visible={mapOpen}
        title={title}
        initial={city ? { lat: city.lat, lng: city.lng } : SYRIA_CENTER}
        selected={value.point}
        onClose={() => setMapOpen(false)}
        onConfirm={(p) => {
          onChange({ ...value, point: p });
          setMapOpen(false);
        }}
      />
    </Card>
  );
}

/* ---------- محرر طرد ---------- */
function ParcelEditor({
  index,
  p,
  onChange,
}: {
  index: number;
  p: ParcelForm;
  onChange: (p: ParcelForm) => void;
}) {
  const [open, setOpen] = useState(false);
  const [cat, setCat] = useState<string>(p.categoryId);
  const category = PARCEL_CATEGORIES.find((c) => c.id === p.categoryId);
  const dim = (k: 'length' | 'width' | 'height' | 'weight', label: string) => (
    <View style={{ flex: 1 }}>
      <Input
        testID={`parcel-${index}-${k}`}
        label={label}
        value={p[k]}
        onChangeText={(t) => onChange({ ...p, [k]: t.replace(/[^0-9.,]/g, '') })}
        keyboardType="decimal-pad"
        ltr
        placeholder="0"
      />
    </View>
  );
  return (
    <Card>
      <Text variant="h3" style={{ marginBottom: 10 }}>
        الطرد {index + 1}
      </Text>
      <SelectField
        label="نوع الطرد"
        value={category ? `${category.name} — ${p.typeName}` : undefined}
        placeholder="اختر الفئة والنوع"
        onPress={() => {
          setCat(p.categoryId);
          setOpen(true);
        }}
      />
      <View style={{ flexDirection: 'row', gap: 10 }}>
        {dim('length', 'الطول (سم)')}
        {dim('width', 'العرض (سم)')}
        {dim('height', 'الارتفاع (سم)')}
      </View>
      {dim('weight', 'الوزن (كغ)')}
      <Checkbox
        checked={p.fragile}
        onChange={(v) => onChange({ ...p, fragile: v })}
        label="قابل للكسر"
        description="رسم إضافي 1.5 دولار"
      />
      <Checkbox
        checked={p.liquid}
        onChange={(v) => onChange({ ...p, liquid: v })}
        label="يحتوي على سوائل"
        description="رسم إضافي 1 دولار"
      />

      <Sheet visible={open} onClose={() => setOpen(false)} title="فئة ونوع الطرد">
        {PARCEL_CATEGORIES.map((c) => (
          <View key={c.id}>
            <Pressable
              onPress={() => {
                if (c.id === 'other') {
                  onChange({ ...p, categoryId: c.id, typeName: c.types[0] });
                  setOpen(false);
                } else setCat(c.id);
              }}
              style={{ flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 12 }}
            >
              <View
                style={{
                  width: 36,
                  height: 36,
                  borderRadius: 11,
                  backgroundColor: colors.cloud,
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                <Feather name={c.icon} size={17} color={colors.navy} />
              </View>
              <Text style={{ flex: 1 }} weight={cat === c.id ? 'bold' : 'regular'}>
                {c.name}
              </Text>
              {c.id !== 'other' && (
                <Feather
                  name={cat === c.id ? 'chevron-up' : 'chevron-down'}
                  size={18}
                  color={colors.gray}
                />
              )}
            </Pressable>
            {cat === c.id && c.id !== 'other' && (
              <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8, paddingBottom: 12 }}>
                {c.types.map((t) => (
                  <Chip
                    key={t}
                    label={t}
                    selected={p.categoryId === c.id && p.typeName === t}
                    onPress={() => {
                      onChange({ ...p, categoryId: c.id, typeName: t });
                      setOpen(false);
                    }}
                  />
                ))}
              </View>
            )}
          </View>
        ))}
      </Sheet>
    </Card>
  );
}

/* ---------- الشاشة الرئيسية للمعالج ---------- */
export default function CreateOrder() {
  const { orderId } = useLocalSearchParams<{ orderId?: string }>();
  const router = useRouter();
  const { session, profile, companies, cities, orders, saveProfile, createOrder, addDelivery } =
    useStore();
  const existing: Order | undefined = orderId ? orders.find((o) => o.id === orderId) : undefined;
  const addMode = !!existing; // إضافة توصيل إلى إشعار شحن موجود (البند 2)

  const [f, setF] = useState<Form>({
    withDelivery: true,
    capKind: 'personal',
    companyId: '',
    pName: profile?.fullName ?? '',
    pNid: profile?.nationalId ?? '',
    receiverPhone: '',
    receiverState: 'idle',
    receiver: null,
    manualName: '',
    parcels: [emptyParcel()],
    service: 'door_door',
    speed: 'fast',
    pickup: emptyEndpoint('door'),
    dropoff: emptyEndpoint('door'),
    cod: existing?.cod ?? false,
    payMethod: null,
  });
  const set = (p: Partial<Form>) => setF((prev) => ({ ...prev, ...p }));
  const [i, setI] = useState(0);
  const [error, setError] = useState('');
  const [payOpen, setPayOpen] = useState(false);

  const steps = addMode
    ? ['delivery', 'review']
    : f.withDelivery
      ? ['type', 'parties', 'parcels', 'delivery', 'review']
      : ['type', 'parties', 'parcels', 'review'];
  const step = steps[i];

  // نوع الخدمة يحدد نوع كل عنوان (باب/مركز)
  useEffect(() => {
    const sv = SERVICES[f.service];
    setF((p) => ({
      ...p,
      pickup: p.pickup.kind === sv.from ? p.pickup : emptyEndpoint(sv.from),
      dropoff: p.dropoff.kind === sv.to ? p.dropoff : emptyEndpoint(sv.to),
    }));
  }, [f.service]);

  // البحث عن المستلم برقم الموبايل (البند 8) - محاكاة
  useEffect(() => {
    const n = normalizePhone(f.receiverPhone);
    if (!n) {
      if (f.receiverState !== 'idle') set({ receiverState: 'idle', receiver: null });
      return;
    }
    set({ receiverState: 'searching', receiver: null });
    const t = setTimeout(() => {
      const u = MOCK_USERS.find((x) => x.phone === n);
      set(
        u
          ? { receiverState: 'found', receiver: { name: u.name, phone: n, registered: true } }
          : { receiverState: 'notfound', receiver: null },
      );
    }, 600);
    return () => clearTimeout(t);
  }, [f.receiverPhone]);

  const approved = companies.filter((c) => c.status === 'approved');
  const pending = companies.filter((c) => c.status === 'pending');
  const company = approved.find((c) => c.id === f.companyId);

  const capacity: Capacity =
    existing?.capacity ??
    (f.capKind === 'personal'
      ? { kind: 'personal', label: 'شخصي', docLabel: 'الوثيقة الشخصية (الهوية)' }
      : {
          kind: 'company',
          companyId: company?.id,
          label: company?.name ?? '',
          docLabel: `وثيقة الشركة: ${company?.name ?? ''}`,
        });

  const parcels: Parcel[] = useMemo(
    () =>
      f.parcels.map((p) => ({
        categoryId: p.categoryId,
        typeName: p.typeName,
        length: num(p.length) || 0,
        width: num(p.width) || 0,
        height: num(p.height) || 0,
        weight: num(p.weight) || 0,
        fragile: p.fragile,
        liquid: p.liquid,
      })),
    [f.parcels],
  );
  const parcelsFinal = existing?.parcels ?? parcels;
  const delivery: Delivery | undefined =
    addMode || f.withDelivery
      ? { service: f.service, speed: f.speed, pickup: f.pickup, dropoff: f.dropoff }
      : undefined;
  const price = calcPrice(parcelsFinal, delivery);
  const due = addMode && existing!.shippingPaid ? price.total - price.shipping : price.total;
  const receiver: Party | null =
    existing?.receiver ??
    f.receiver ??
    (f.receiverState === 'notfound' &&
    f.manualName.trim().length >= 2 &&
    normalizePhone(f.receiverPhone)
      ? { name: f.manualName.trim(), phone: normalizePhone(f.receiverPhone)!, registered: false }
      : null);
  const senderName = profile?.fullName || f.pName || 'المرسل';

  /* ---- التحقق من كل خطوة ---- */
  const validate = (s: string): string => {
    if (s === 'type') {
      if (f.capKind === 'personal') {
        if (!profile && (f.pName.trim().length < 3 || !/^\d{11}$/.test(f.pNid)))
          return 'أدخل اسمك الكامل ورقمك الوطني (11 رقماً)';
      } else if (!company) return 'اختر شركة موافقاً عليها، أو أضف شركة وانتظر الموافقة على وثائقها';
    }
    if (s === 'parties' && !receiver)
      return 'حدد المستلم: ابحث برقم الموبايل، أو أدخل اسمه يدوياً إن لم يكن لديه حساب';
    if (s === 'parcels') {
      for (let k = 0; k < parcels.length; k++) {
        const p = parcels[k],
          raw = f.parcels[k];
        if (!raw.categoryId) return `اختر نوع الطرد ${k + 1}`;
        if (!(p.length > 0 && p.width > 0 && p.height > 0 && p.weight > 0))
          return `أدخل الطول والعرض والارتفاع والوزن للطرد ${k + 1}`;
      }
    }
    if (s === 'delivery') {
      for (const [ep, nm] of [
        [f.pickup, 'الاستلام'],
        [f.dropoff, 'التسليم'],
      ] as const) {
        if (!ep.cityId) return `اختر مدينة ${nm}`;
        if (ep.kind === 'center' && !ep.centerId) return `اختر مركز ${nm}`;
        if (ep.kind === 'door' && !ep.point) return `حدد موقع ${nm} على الخريطة`;
      }
    }
    if (s === 'review' && !f.cod && due > 0 && !f.payMethod)
      return 'اختر طريقة الدفع أو فعّل «ضد الدفع»';
    return '';
  };

  const next = () => {
    const e = validate(step);
    if (e) return setError(e);
    setError('');
    if (step === 'type' && f.capKind === 'personal' && !profile)
      saveProfile({ fullName: f.pName.trim(), nationalId: f.pNid }); // تُحفظ لمرة واحدة
    setI(i + 1);
  };
  const back = () => {
    setError('');
    i === 0 ? router.back() : setI(i - 1);
  };

  const finish = () => {
    const payMethod = f.cod ? null : f.payMethod;
    let id: string;
    if (addMode) {
      id = existing!.id;
      addDelivery(id, {
        delivery: delivery!,
        cod: f.cod,
        payMethod,
        shippingPaid: existing!.shippingPaid || !f.cod,
      });
    } else {
      id = createOrder({
        capacity,
        sender: { name: senderName, phone: session?.phone ?? '', registered: true },
        receiver: receiver!,
        parcels: parcelsFinal,
        cod: f.cod,
        payMethod,
        shippingPaid: !f.cod,
        delivery,
      });
    }
    router.replace(`/order/${id}` as any);
  };

  const confirm = () => {
    const e = validate('review');
    if (e) return setError(e);
    setError('');
    if (!f.cod && due > 0 && (f.payMethod === 'sham' || f.payMethod === 'syriatel'))
      setPayOpen(true);
    else finish();
  };

  /* ---- عرض كل خطوة ---- */
  const renderStep = () => {
    if (step === 'type')
      return (
        <>
          <Text variant="label" style={{ marginBottom: 8 }}>
            ما الذي تريد إنشاءه؟
          </Text>
          <Segmented
            value={f.withDelivery ? 'yes' : 'no'}
            onChange={(v) => set({ withDelivery: v === 'yes' })}
            options={[
              { value: 'yes', label: 'إشعار شحن + توصيل' },
              { value: 'no', label: 'إشعار شحن فقط' },
            ]}
          />
          {!f.withDelivery && (
            <Banner
              kind="info"
              text="سيظهر كـ «إشعار شحن بدون توصيل»، ويمكنك إضافة طلب توصيل إليه لاحقاً دون إنشاء إشعار جديد."
            />
          )}

          <Text variant="label" style={{ marginBottom: 8 }}>
            صفة مقدم الطلب
          </Text>
          <Segmented
            value={f.capKind}
            onChange={(v) => set({ capKind: v })}
            options={[
              { value: 'personal', label: 'شخصي' },
              { value: 'company', label: 'شركة' },
            ]}
          />

          {f.capKind === 'personal' ? (
            <>
              <Banner
                kind="info"
                text="الوثيقة المستخدمة في إشعار الشحن: الوثيقة الشخصية (الهوية)."
              />
              {!profile && (
                <Card>
                  <Text variant="h3" style={{ marginBottom: 4 }}>
                    بياناتك الشخصية
                  </Text>
                  <Text variant="small" color={colors.gray} style={{ marginBottom: 12 }}>
                    تُدخل لمرة واحدة فقط وتُحفظ للطلبات القادمة.
                  </Text>
                  <Input
                    testID="create-pname"
                    label="الاسم الكامل"
                    value={f.pName}
                    onChangeText={(t) => set({ pName: t })}
                  />
                  <Input
                    testID="create-pnid"
                    label="الرقم الوطني"
                    value={f.pNid}
                    onChangeText={(t) => set({ pNid: t.replace(/\D/g, '') })}
                    keyboardType="number-pad"
                    maxLength={11}
                    ltr
                  />
                </Card>
              )}
            </>
          ) : (
            <>
              {approved.length === 0 && (
                <Banner
                  kind="error"
                  text={
                    pending.length > 0
                      ? 'شركتك قيد المراجعة ولا يمكن استخدامها قبل الموافقة على وثائقها.'
                      : 'لا توجد شركة مسجّلة. أضف شركة وأرسل وثائقها للمراجعة.'
                  }
                />
              )}
              {approved.map((c) => (
                <OptionCard
                  key={c.id}
                  icon="briefcase"
                  title={c.name}
                  subtitle={`الوثيقة: ${c.docName}`}
                  selected={f.companyId === c.id}
                  onPress={() => set({ companyId: c.id })}
                />
              ))}
              {pending.map((c) => (
                <OptionCard
                  key={c.id}
                  icon="clock"
                  title={c.name}
                  subtitle="قيد المراجعة — غير متاحة بعد"
                  onPress={() => {}}
                  disabled
                />
              ))}
              <Button
                title="إضافة شركة وإرسال وثائقها"
                icon="plus"
                variant="outline"
                onPress={() => router.push('/company-new')}
              />
            </>
          )}
        </>
      );

    if (step === 'parties')
      return (
        <>
          <Card>
            <Text variant="small" color={colors.gray}>
              المرسل
            </Text>
            <Text weight="bold">{senderName}</Text>
            <Text latin color={colors.gray}>
              {session?.phone}
            </Text>
            <Text variant="caption" color={colors.gray} style={{ marginTop: 4 }}>
              بصفة: {capacity.label || '—'}
            </Text>
          </Card>
          <Input
            testID="create-receiver-phone"
            label="رقم موبايل المستلم"
            value={f.receiverPhone}
            onChangeText={(t) => set({ receiverPhone: t })}
            keyboardType="phone-pad"
            ltr
            placeholder="09XXXXXXXX"
            maxLength={16}
            hint="ابحث عن المستلم برقم الموبايل (جرّب 0944123456)"
          />
          {f.receiverState === 'searching' && <Text color={colors.gray}>جاري البحث...</Text>}
          {f.receiverState === 'found' && f.receiver && (
            <Card style={{ borderColor: colors.green }}>
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
                <Feather name="user-check" size={22} color={colors.green} />
                <View>
                  <Text weight="bold">{f.receiver.name}</Text>
                  <Text variant="small" color={colors.green}>
                    مستخدم مسجّل في التطبيق — تم اختياره مستلماً
                  </Text>
                </View>
              </View>
            </Card>
          )}
          {f.receiverState === 'notfound' && (
            <>
              <Banner kind="info" text="لا يوجد حساب بهذا الرقم. أدخل بيانات المستلم يدوياً." />
              <Input
                testID="create-manual-name"
                label="اسم المستلم"
                value={f.manualName}
                onChangeText={(t) => set({ manualName: t })}
              />
            </>
          )}
        </>
      );

    if (step === 'parcels')
      return (
        <>
          <Card
            style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}
          >
            <Text variant="h3">عدد الطرود</Text>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 16 }}>
              <Pressable
                onPress={() => f.parcels.length > 1 && set({ parcels: f.parcels.slice(0, -1) })}
                style={stepper}
              >
                <Feather name="minus" size={18} color={colors.navy} />
              </Pressable>
              <Text latin variant="h2">
                {f.parcels.length}
              </Text>
              <Pressable
                onPress={() =>
                  f.parcels.length < 10 && set({ parcels: [...f.parcels, emptyParcel()] })
                }
                style={stepper}
              >
                <Feather name="plus" size={18} color={colors.navy} />
              </Pressable>
            </View>
          </Card>
          {f.parcels.map((p, k) => (
            <ParcelEditor
              key={k}
              index={k}
              p={p}
              onChange={(np) => set({ parcels: f.parcels.map((x, j) => (j === k ? np : x)) })}
            />
          ))}
        </>
      );

    if (step === 'delivery')
      return (
        <>
          <Text variant="label" style={{ marginBottom: 8 }}>
            نوع الخدمة
          </Text>
          {(Object.keys(SERVICES) as ServiceType[]).map((k) => (
            <OptionCard
              key={k}
              title={SERVICES[k].label}
              trailing={money(SERVICES[k].fee)}
              selected={f.service === k}
              onPress={() => set({ service: k })}
            />
          ))}
          <Text variant="label" style={{ marginVertical: 8 }}>
            سرعة التوصيل
          </Text>
          {(Object.keys(SPEEDS) as SpeedKey[]).map((k) => (
            <OptionCard
              key={k}
              icon={SPEEDS[k].icon}
              title={SPEEDS[k].label}
              subtitle={SPEEDS[k].duration}
              trailing={SPEEDS[k].fee ? `+${money(SPEEDS[k].fee)}` : 'مجاناً'}
              selected={f.speed === k}
              onPress={() => set({ speed: k })}
            />
          ))}
          <View style={{ height: 8 }} />
          <EndpointEditor
            title="الاستلام"
            value={f.pickup}
            cities={cities}
            onChange={(e) => set({ pickup: e })}
          />
          <EndpointEditor
            title="التسليم"
            value={f.dropoff}
            cities={cities}
            onChange={(e) => set({ dropoff: e })}
          />
        </>
      );

    // review
    return (
      <>
        <Card>
          <Text variant="h3" style={{ marginBottom: 6 }}>
            ملخص الطلب
          </Text>
          <KV k="الصفة" v={capacity.label} />
          <KV k="الوثيقة المستخدمة" v={capacity.docLabel} />
          <KV k="المستلم" v={`${receiver?.name} (${receiver?.phone})`} />
          <KV k="عدد الطرود" v={String(parcelsFinal.length)} />
          {delivery ? (
            <>
              <KV k="الخدمة" v={SERVICES[delivery.service].label} />
              <KV
                k="السرعة"
                v={`${SPEEDS[delivery.speed].label} — ${SPEEDS[delivery.speed].duration}`}
              />
              <KV k="من" v={endpointLabel(delivery.pickup, cities)} />
              <KV k="إلى" v={endpointLabel(delivery.dropoff, cities)} />
            </>
          ) : (
            <KV k="النوع" v="إشعار شحن بدون توصيل" />
          )}
        </Card>

        <PriceBreakdown
          price={price}
          hasDelivery={!!delivery}
          shippingPaid={addMode && existing!.shippingPaid}
        />

        <Card>
          <Checkbox
            checked={f.cod}
            onChange={(v) => set({ cod: v, payMethod: v ? null : f.payMethod })}
            label="ضد الدفع"
            description="المستلم هو من يدفع تكلفة الطلب للمندوب عند التسليم."
          />
          {f.cod && (
            <View style={{ marginTop: 6 }}>
              {delivery ? (
                <KV
                  k="المبلغ المطلوب من المستلم (يُحتسب تلقائياً)"
                  v={money(price.total)}
                  latin
                  bold
                />
              ) : (
                <Text variant="small" color={colors.gray}>
                  سيُسجَّل الخيار دون مبلغ، ويُحتسب المبلغ تلقائياً عند إضافة طلب التوصيل لاحقاً.
                </Text>
              )}
              <Text variant="small" color={colors.gray} style={{ marginTop: 4 }}>
                الدفع: يدفعها المستلم
              </Text>
            </View>
          )}
        </Card>

        {!f.cod && due > 0 && (
          <>
            <Text variant="label" style={{ marginBottom: 8 }}>
              طريقة الدفع — المبلغ المستحق{' '}
              <Text latin weight="bold">
                {money(due)}
              </Text>
            </Text>
            {(Object.keys(PAY_METHODS) as PayMethod[]).map((k) => (
              <OptionCard
                key={k}
                icon={PAY_METHODS[k].icon}
                title={PAY_METHODS[k].label}
                subtitle={
                  k === 'card' ? 'دفع بالبطاقة (محاكاة)' : 'محفظة إلكترونية (شاشة دفع تجريبية)'
                }
                selected={f.payMethod === k}
                onPress={() => set({ payMethod: k })}
              />
            ))}
          </>
        )}
      </>
    );
  };

  const isLast = i === steps.length - 1;
  return (
    <Screen
      back
      title={addMode ? 'إضافة طلب توصيل' : 'إنشاء طلب'}
      footer={
        <View style={{ gap: 10 }}>
          {!!error && <Banner kind="error" text={error} />}
          <View style={{ flexDirection: 'row', gap: 10 }}>
            {i > 0 && (
              <Button title="السابق" variant="outline" onPress={back} style={{ flex: 1 }} />
            )}
            <Button
              title={isLast ? 'تأكيد الطلب' : 'التالي'}
              onPress={isLast ? confirm : next}
              style={{ flex: 2 }}
              icon={isLast ? 'check' : undefined}
            />
          </View>
        </View>
      }
    >
      <View style={{ marginHorizontal: -16, marginTop: -8 }}>
        <StepIndicator step={i + 1} total={steps.length} title={STEP_TITLES[step]} />
      </View>
      <View style={{ height: 8 }} />
      {renderStep()}
      {/* إغلاق شاشة الدفع قبل إتمامها يلغي إنشاء الطلب (البند 12) */}
      <PaymentModal
        visible={payOpen}
        method={(f.payMethod ?? 'sham') as PayMethod}
        amount={due}
        onCancel={() => setPayOpen(false)}
        onSuccess={() => {
          setPayOpen(false);
          finish();
        }}
      />
    </Screen>
  );
}

const stepper = {
  width: 40,
  height: 40,
  borderRadius: radius.pill,
  borderWidth: 1.5,
  borderColor: colors.border,
  alignItems: 'center',
  justifyContent: 'center',
} as const;
