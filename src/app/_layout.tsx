import React, { useEffect } from 'react';
import { DevSettings, I18nManager } from 'react-native';
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import * as SplashScreen from 'expo-splash-screen';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useFonts } from 'expo-font';
import {
  IBMPlexSansArabic_400Regular,
  IBMPlexSansArabic_500Medium,
  IBMPlexSansArabic_700Bold,
} from '@expo-google-fonts/ibm-plex-sans-arabic';
import { Inter_400Regular, Inter_500Medium, Inter_700Bold } from '@expo-google-fonts/inter';
import { useHydrated, useStore } from '../store/useStore';

SplashScreen.preventAutoHideAsync();

// الواجهة عربية RTL
I18nManager.allowRTL(true);
I18nManager.forceRTL(true);

export default function RootLayout() {
  const [fontsLoaded] = useFonts({
    IBMPlexSansArabic_400Regular,
    IBMPlexSansArabic_500Medium,
    IBMPlexSansArabic_700Bold,
    Inter_400Regular,
    Inter_500Medium,
    Inter_700Bold,
  });
  const hydrated = useHydrated();
  const advanceOrders = useStore((s) => s.advanceOrders);

  // أول تشغيل: تفعيل RTL يحتاج إعادة تحميل مرة واحدة (مع حماية من الدوران اللانهائي)
  useEffect(() => {
    if (I18nManager.isRTL) return;
    AsyncStorage.getItem('rtl-reloaded').then((v) => {
      if (!v) AsyncStorage.setItem('rtl-reloaded', '1').then(() => __DEV__ && DevSettings.reload());
    });
  }, []);

  useEffect(() => {
    if (fontsLoaded && hydrated) SplashScreen.hideAsync();
  }, [fontsLoaded, hydrated]);

  // محاكاة تقدم حالات الطلبات (النموذج الأولي)
  useEffect(() => {
    const t = setInterval(advanceOrders, 4000);
    return () => clearInterval(t);
  }, [advanceOrders]);

  if (!fontsLoaded || !hydrated) return null;
  return (
    <>
      <StatusBar style="dark" />
      <Stack screenOptions={{ headerShown: false, animation: 'slide_from_right' }}>
        <Stack.Screen name="index" options={{ animation: 'fade' }} />
        <Stack.Screen name="(tabs)" options={{ animation: 'fade' }} />
      </Stack>
    </>
  );
}
