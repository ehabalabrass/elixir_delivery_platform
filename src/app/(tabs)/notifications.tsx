import React from 'react';
import { FlatList, Pressable, View } from 'react-native';
import { useRouter } from 'expo-router';
import { Feather } from '@expo/vector-icons';
import { colors } from '../../theme';
import { STATUS } from '../../data/constants';
import { useStore } from '../../store/useStore';
import { Card, EmptyState, Screen, Text } from '../../components/ui';
import { timeAgo } from '../../utils/format';

export default function Notifications() {
  const router = useRouter();
  const { notifications, markRead, markAllRead } = useStore();
  return (
    <Screen
      tab
      scroll={false}
      title="الإشعارات"
      right={
        notifications.some((n) => !n.read) ? (
          <Pressable onPress={markAllRead} hitSlop={10}>
            <Feather name="check-square" size={22} color={colors.navy} />
          </Pressable>
        ) : undefined
      }
    >
      {notifications.length === 0 ? (
        <EmptyState icon="bell-off" title="لا توجد إشعارات" text="ستصلك هنا تحديثات طلباتك." />
      ) : (
        <FlatList
          data={notifications}
          keyExtractor={(n) => n.id}
          contentContainerStyle={{ padding: 16 }}
          renderItem={({ item: n }) => {
            const color = n.status ? STATUS[n.status].color : colors.gray;
            return (
              <Pressable
                onPress={() => {
                  markRead(n.id);
                  if (n.orderId) router.push(`/order/${n.orderId}` as any);
                }}
              >
                <Card
                  style={{
                    marginBottom: 10,
                    flexDirection: 'row',
                    gap: 12,
                    alignItems: 'center',
                    backgroundColor: n.read ? colors.white : '#FFF9ED',
                  }}
                >
                  <View
                    style={{
                      width: 40,
                      height: 40,
                      borderRadius: 20,
                      backgroundColor: color + '1A',
                      alignItems: 'center',
                      justifyContent: 'center',
                    }}
                  >
                    <Feather
                      name={n.status ? STATUS[n.status].icon : 'bell'}
                      size={18}
                      color={color}
                    />
                  </View>
                  <View style={{ flex: 1 }}>
                    <Text variant="small" weight="bold">
                      {n.title}
                    </Text>
                    <Text variant="small">{n.body}</Text>
                    <Text variant="caption" color={colors.gray}>
                      {timeAgo(n.at)}
                    </Text>
                  </View>
                  {!n.read && (
                    <View
                      style={{
                        width: 9,
                        height: 9,
                        borderRadius: 5,
                        backgroundColor: colors.amber,
                      }}
                    />
                  )}
                </Card>
              </Pressable>
            );
          }}
        />
      )}
    </Screen>
  );
}
