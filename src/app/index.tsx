import React, { useEffect, useRef } from 'react';
import { Animated, View } from 'react-native';
import { useRouter } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { colors } from '../theme';
import { LogoMark } from '../components/Logo';
import { Text } from '../components/ui';
import { useStore } from '../store/useStore';

/** Splash: الشعار في المنتصف على خلفية كحلية */
export default function Splash() {
  const router = useRouter();
  const opacity = useRef(new Animated.Value(0)).current;
  const scale = useRef(new Animated.Value(0.85)).current;

  useEffect(() => {
    Animated.parallel([
      Animated.timing(opacity, { toValue: 1, duration: 600, useNativeDriver: true }),
      Animated.spring(scale, { toValue: 1, useNativeDriver: true }),
    ]).start();
    const t = setTimeout(() => {
      router.replace(useStore.getState().session ? '/(tabs)/home' : '/login');
    }, 1800);
    return () => clearTimeout(t);
  }, []);

  return (
    <View
      style={{
        flex: 1,
        backgroundColor: colors.navy,
        alignItems: 'center',
        justifyContent: 'center',
      }}
    >
      <StatusBar style="light" />
      <Animated.View style={{ opacity, transform: [{ scale }], alignItems: 'center' }}>
        <LogoMark size={110} variant="light" />
        <Text
          latin
          weight="bold"
          color={colors.white}
          style={{ fontSize: 26, lineHeight: 36, marginTop: 16 }}
        >
          Delivery Platform
        </Text>
        <Text latin color={colors.amber} variant="small" style={{ marginTop: 6 }}>
          Your Delivery. Your Control.
        </Text>
      </Animated.View>
    </View>
  );
}
