import type { City, IconName, ServiceType, SpeedKey, StatusKey, PayMethod } from '../types';

export const MOCK_OTP = '123456';
export const SYRIA_CENTER = { lat: 34.8, lng: 38.5 };

/* ---------- حالات الطلب (القسم 7 من الوثيقة) ---------- */
export const STATUS: Record<
  StatusKey,
  { label: string; icon: IconName; color: string; meaning: string; event: string }
> = {
  new: {
    label: 'طلب جديد',
    icon: 'file-plus',
    color: '#3979D9',
    meaning: 'طلب تم إنشاؤه وينتظر المعالجة.',
    event: 'تم إنشاء الطلب',
  },
  processing: {
    label: 'قيد المعالجة',
    icon: 'clock',
    color: '#C58A18',
    meaning: 'الطلب قيد المراجعة أو التجهيز.',
    event: 'الطلب قيد المراجعة والتجهيز',
  },
  assigned: {
    label: 'تم إسناد المندوب',
    icon: 'user-check',
    color: '#7656C9',
    meaning: 'تم تعيين مندوب لتنفيذ الطلب.',
    event: 'تم إسناد الطلب إلى مندوب',
  },
  delivering: {
    label: 'قيد التوصيل',
    icon: 'truck',
    color: '#168DB0',
    meaning: 'المندوب في مرحلة تنفيذ التوصيل.',
    event: 'المندوب في طريقه لتسليم الطلب',
  },
  delivered: {
    label: 'تم التسليم',
    icon: 'check-circle',
    color: '#168B66',
    meaning: 'اكتملت عملية التسليم بنجاح.',
    event: 'تم تسليم الطلب بنجاح',
  },
  stuck: {
    label: 'متعثر / يتطلب إجراء',
    icon: 'alert-circle',
    color: '#D14B4B',
    meaning: 'يوجد عائق يحتاج إلى توضيح أو إجراء.',
    event: 'يوجد عائق يتطلب إجراءً منك',
  },
};

export const FLOW: StatusKey[] = ['new', 'processing', 'assigned', 'delivering', 'delivered'];
// مدة بقاء الطلب في كل مرحلة ضمن المحاكاة (بالميلي ثانية)
export const STAGE_MS: Partial<Record<StatusKey, number>> = {
  new: 12000,
  processing: 12000,
  assigned: 12000,
  delivering: 75000,
};
export const COURIER = { name: 'أحمد الخطيب', phone: '0933000111' };

/* ---------- أنواع الخدمة والسرعة والتسعير (البنود 3 و13 و14) ---------- */
export const SERVICES: Record<
  ServiceType,
  { label: string; fee: number; from: 'door' | 'center'; to: 'door' | 'center' }
> = {
  door_door: { label: 'باب إلى باب', fee: 6, from: 'door', to: 'door' },
  door_center: { label: 'باب إلى مركز', fee: 5, from: 'door', to: 'center' },
  center_door: { label: 'مركز إلى باب', fee: 5, from: 'center', to: 'door' },
};

export const SPEEDS: Record<
  SpeedKey,
  { label: string; duration: string; fee: number; icon: IconName }
> = {
  instant: { label: 'فوري', duration: 'خلال ساعتين', fee: 8, icon: 'zap' },
  fast: { label: 'سريع', duration: 'خلال 24 ساعة', fee: 3, icon: 'clock' },
  economic: { label: 'اقتصادي', duration: 'خلال 120 ساعة (5 أيام)', fee: 0, icon: 'calendar' },
};

export const PAY_METHODS: Record<PayMethod, { label: string; icon: IconName }> = {
  card: { label: 'بطاقة', icon: 'credit-card' },
  sham: { label: 'شام كاش', icon: 'smartphone' },
  syriatel: { label: 'سيريتيل كاش', icon: 'smartphone' },
};

/* ---------- أنواع الطرود (البند 11) ---------- */
export const PARCEL_CATEGORIES: { id: string; name: string; icon: IconName; types: string[] }[] = [
  {
    id: 'electronics',
    name: 'الأجهزة الإلكترونية',
    icon: 'smartphone',
    types: ['حاسوب', 'لابتوب', 'هاتف', 'شاشة', 'تابلت', 'ملحقات وكابلات'],
  },
  {
    id: 'appliances',
    name: 'الأجهزة الكهربائية',
    icon: 'zap',
    types: ['براد', 'غسالة', 'مكيف', 'فرن', 'مكنسة كهربائية'],
  },
  {
    id: 'food',
    name: 'الطعام',
    icon: 'coffee',
    types: ['وجبات جاهزة', 'مواد غذائية', 'خضار وفواكه', 'حلويات', 'مشروبات'],
  },
  {
    id: 'money',
    name: 'الأموال',
    icon: 'dollar-sign',
    types: ['نقد ورقي', 'عملات معدنية', 'شيكات وحوالات'],
  },
  {
    id: 'clothes',
    name: 'الملابس والأحذية',
    icon: 'shopping-bag',
    types: ['ملابس', 'أحذية', 'حقائب', 'أقمشة'],
  },
  {
    id: 'documents',
    name: 'الوثائق والأوراق',
    icon: 'file-text',
    types: ['مستندات رسمية', 'عقود', 'شهادات', 'مغلفات'],
  },
  {
    id: 'medical',
    name: 'الأدوية والمستلزمات الطبية',
    icon: 'plus-square',
    types: ['أدوية', 'أجهزة طبية', 'مستلزمات إسعاف'],
  },
  {
    id: 'books',
    name: 'الكتب والقرطاسية',
    icon: 'book',
    types: ['كتب', 'دفاتر وقرطاسية', 'أدوات مكتبية'],
  },
  {
    id: 'cosmetics',
    name: 'مستحضرات التجميل والعناية',
    icon: 'heart',
    types: ['عطور', 'مكياج', 'عناية بالبشرة والشعر'],
  },
  {
    id: 'furniture',
    name: 'الأثاث والمفروشات',
    icon: 'home',
    types: ['أثاث منزلي', 'سجاد وموكيت', 'ستائر', 'فرشات وأغطية'],
  },
  {
    id: 'parts',
    name: 'قطع الغيار والأدوات',
    icon: 'tool',
    types: ['قطع سيارات', 'عدة وأدوات يدوية', 'قطع كهربائية'],
  },
  {
    id: 'toys',
    name: 'الألعاب ومستلزمات الأطفال',
    icon: 'smile',
    types: ['ألعاب', 'عربات أطفال', 'ملابس أطفال'],
  },
  {
    id: 'jewelry',
    name: 'المجوهرات والإكسسوارات',
    icon: 'watch',
    types: ['ذهب وفضة', 'ساعات', 'إكسسوارات'],
  },
  {
    id: 'gifts',
    name: 'الهدايا والزهور',
    icon: 'gift',
    types: ['باقات ورد', 'هدايا', 'بالونات وتغليف'],
  },
  { id: 'other', name: 'أخرى', icon: 'package', types: ['غير مصنّف'] },
];

/* ---------- مدن ومراكز تجريبية (البند 3) ---------- */
export const INITIAL_CITIES: City[] = [
  {
    id: 'damascus',
    name: 'دمشق',
    lat: 33.5138,
    lng: 36.2765,
    centers: [
      { id: 'dm1', name: 'مركز المزة', lat: 33.5004, lng: 36.2457 },
      { id: 'dm2', name: 'مركز البرامكة', lat: 33.5098, lng: 36.2895 },
    ],
  },
  {
    id: 'rif',
    name: 'ريف دمشق',
    lat: 33.5716,
    lng: 36.4012,
    centers: [{ id: 'rf1', name: 'مركز دوما', lat: 33.5716, lng: 36.4012 }],
  },
  {
    id: 'aleppo',
    name: 'حلب',
    lat: 36.2021,
    lng: 37.1343,
    centers: [
      { id: 'al1', name: 'مركز العزيزية', lat: 36.213, lng: 37.148 },
      { id: 'al2', name: 'مركز الفرقان', lat: 36.215, lng: 37.133 },
    ],
  },
  {
    id: 'homs',
    name: 'حمص',
    lat: 34.7324,
    lng: 36.7137,
    centers: [{ id: 'hs1', name: 'مركز الحمراء', lat: 34.735, lng: 36.711 }],
  },
  {
    id: 'hama',
    name: 'حماة',
    lat: 35.1318,
    lng: 36.7578,
    centers: [{ id: 'hm1', name: 'مركز حماة الرئيسي', lat: 35.135, lng: 36.75 }],
  },
  {
    id: 'latakia',
    name: 'اللاذقية',
    lat: 35.5317,
    lng: 35.79,
    centers: [{ id: 'lt1', name: 'مركز اللاذقية الرئيسي', lat: 35.52, lng: 35.785 }],
  },
  {
    id: 'tartus',
    name: 'طرطوس',
    lat: 34.889,
    lng: 35.8866,
    centers: [{ id: 'tr1', name: 'مركز طرطوس الرئيسي', lat: 34.889, lng: 35.8866 }],
  },
  {
    id: 'daraa',
    name: 'درعا',
    lat: 32.6189,
    lng: 36.1021,
    centers: [{ id: 'dr1', name: 'مركز درعا المحطة', lat: 32.625, lng: 36.105 }],
  },
  {
    id: 'deir',
    name: 'دير الزور',
    lat: 35.3359,
    lng: 40.1408,
    centers: [{ id: 'dz1', name: 'مركز دير الزور الرئيسي', lat: 35.3359, lng: 40.1408 }],
  },
  {
    id: 'idlib',
    name: 'إدلب',
    lat: 35.9306,
    lng: 36.6339,
    centers: [{ id: 'id1', name: 'مركز إدلب الرئيسي', lat: 35.9306, lng: 36.6339 }],
  },
  {
    id: 'suwayda',
    name: 'السويداء',
    lat: 32.709,
    lng: 36.5695,
    centers: [{ id: 'sw1', name: 'مركز السويداء الرئيسي', lat: 32.709, lng: 36.5695 }],
  },
];

// مستخدمون مسجلون وهميون للبحث عن المستلم برقم الموبايل (البند 8)
export const MOCK_USERS = [
  { phone: '0944123456', name: 'سامر العلي' },
  { phone: '0933222111', name: 'ليلى حداد' },
  { phone: '0955888777', name: 'محمد الأحمد' },
];
