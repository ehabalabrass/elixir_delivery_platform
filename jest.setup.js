// mock بسيط وثابت لـ AsyncStorage (يعمل مع أي إصدار، بدون الاعتماد على مسار mock الخاص بالمكتبة)
jest.mock('@react-native-async-storage/async-storage', () => {
  let store = {};
  const api = {
    getItem: jest.fn(async (k) => (k in store ? store[k] : null)),
    setItem: jest.fn(async (k, v) => {
      store[k] = String(v);
    }),
    removeItem: jest.fn(async (k) => {
      delete store[k];
    }),
    clear: jest.fn(async () => {
      store = {};
    }),
    getAllKeys: jest.fn(async () => Object.keys(store)),
    multiGet: jest.fn(async (ks) => ks.map((k) => [k, k in store ? store[k] : null])),
    multiSet: jest.fn(async (kv) => {
      kv.forEach(([k, v]) => {
        store[k] = String(v);
      });
    }),
    multiRemove: jest.fn(async (ks) => {
      ks.forEach((k) => delete store[k]);
    }),
  };
  return { __esModule: true, default: api, ...api };
});

/* ---------- mocks مشتركة لاختبارات الشاشات ---------- */

// expo-router: كائن router واحد مشترك لنتحقق من التنقل
jest.mock('expo-router', () => {
  const router = { push: jest.fn(), replace: jest.fn(), back: jest.fn() };
  return {
    __esModule: true,
    router,
    useRouter: () => router,
    useLocalSearchParams: jest.fn(() => ({})),
    useFocusEffect: jest.fn(),
    Link: ({ children }) => children,
  };
});

jest.mock('react-native-safe-area-context', () => {
  const React = require('react');
  const { View } = require('react-native');
  return {
    SafeAreaProvider: ({ children }) => children,
    SafeAreaView: (props) => React.createElement(View, props),
    useSafeAreaInsets: () => ({ top: 0, bottom: 0, left: 0, right: 0 }),
  };
});

// الأيقونة تُرسم كنص "icon:<name>" لنقدر نضغط عليها في الاختبارات
jest.mock('@expo/vector-icons', () => {
  const React = require('react');
  const { Text } = require('react-native');
  return { Feather: ({ name }) => React.createElement(Text, null, `icon:${name}`) };
});
