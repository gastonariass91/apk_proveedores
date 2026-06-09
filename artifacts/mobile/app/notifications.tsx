import React, { useEffect, useState } from 'react';
import {
  View, Text, FlatList, StyleSheet, TouchableOpacity, Platform,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { router } from 'expo-router';
import { Feather } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import { useColors } from '@/hooks/useColors';
import { EmptyState } from '@/components/EmptyState';
import { getNotifications } from '@/services/mockApi';
import type { AppNotification, NotificationType } from '@/types';

const NOTIF_ICONS: Record<NotificationType, React.ComponentProps<typeof Feather>['name']> = {
  approval: 'check-circle',
  contract: 'paperclip',
  invoice: 'file-text',
  supplier: 'users',
  tender: 'award',
};

const NOTIF_COLORS: Record<NotificationType, string> = {
  approval: '#003CFF',
  contract: '#F97316',
  invoice: '#EF4444',
  supplier: '#8B5CF6',
  tender: '#F59E0B',
};

export default function NotificationsScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const [notifications, setNotifications] = useState<AppNotification[]>([]);
  const [loading, setLoading] = useState(true);
  const topInset = Platform.OS === 'web' ? 67 : insets.top;

  useEffect(() => {
    getNotifications().then((data) => { setNotifications(data); setLoading(false); });
  }, []);

  const markRead = (id: string) => {
    Haptics.selectionAsync();
    setNotifications((prev) =>
      prev.map((n) => (n.id === id ? { ...n, read: true } : n))
    );
  };

  const markAllRead = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
  };

  const formatDate = (dateStr: string) => {
    const date = new Date(dateStr);
    const now = new Date();
    const diffMs = now.getTime() - date.getTime();
    const diffH = Math.floor(diffMs / 3600000);
    if (diffH < 1) return 'Hace unos minutos';
    if (diffH < 24) return `Hace ${diffH}h`;
    const diffD = Math.floor(diffH / 24);
    return `Hace ${diffD}d`;
  };

  const unread = notifications.filter((n) => !n.read).length;

  return (
    <View style={[styles.root, { backgroundColor: colors.background }]}>
      <View style={[styles.header, { paddingTop: topInset + 12, backgroundColor: colors.background, borderBottomColor: colors.border }]}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backBtn}>
          <Feather name="arrow-left" size={20} color={colors.primary} />
        </TouchableOpacity>
        <View style={styles.headerCenter}>
          <Text style={[styles.title, { color: colors.foreground }]}>Alertas</Text>
          {unread > 0 && (
            <View style={[styles.unreadBadge, { backgroundColor: colors.primary }]}>
              <Text style={styles.unreadText}>{unread}</Text>
            </View>
          )}
        </View>
        {unread > 0 && (
          <TouchableOpacity onPress={markAllRead}>
            <Text style={[styles.markAll, { color: colors.primary }]}>Leer todo</Text>
          </TouchableOpacity>
        )}
      </View>

      <FlatList
        data={notifications}
        keyExtractor={(item) => item.id}
        contentContainerStyle={[styles.list, { paddingBottom: insets.bottom + 20 }]}
        scrollEnabled={!!notifications.length}
        showsVerticalScrollIndicator={false}
        renderItem={({ item }) => {
          const accentColor = NOTIF_COLORS[item.type];
          return (
            <TouchableOpacity
              style={[
                styles.card,
                { backgroundColor: item.read ? colors.card : colors.secondary, borderColor: colors.border },
                !item.read && { borderLeftColor: accentColor, borderLeftWidth: 3 },
              ]}
              onPress={() => {
                markRead(item.id);
                if (item.type === 'approval' && item.entityId) {
                  router.push(`/approval-detail/${item.entityId}` as any);
                }
              }}
              activeOpacity={0.75}
            >
              <View style={[styles.iconWrap, { backgroundColor: accentColor + '18' }]}>
                <Feather name={NOTIF_ICONS[item.type]} size={18} color={accentColor} />
              </View>
              <View style={styles.cardContent}>
                <View style={styles.cardTop}>
                  <Text style={[styles.cardTitle, { color: colors.foreground }, !item.read && { fontFamily: 'Inter_700Bold' }]}>
                    {item.title}
                  </Text>
                  {!item.read && <View style={[styles.dot, { backgroundColor: accentColor }]} />}
                </View>
                <Text style={[styles.cardMessage, { color: colors.mutedForeground }]} numberOfLines={2}>
                  {item.message}
                </Text>
                <Text style={[styles.cardTime, { color: colors.mutedForeground }]}>{formatDate(item.date)}</Text>
              </View>
            </TouchableOpacity>
          );
        }}
        ListEmptyComponent={!loading ? (
          <EmptyState icon="bell" title="Sin alertas" subtitle="Estás al día con todas las notificaciones." />
        ) : null}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingBottom: 12,
    borderBottomWidth: 1,
    gap: 10,
  },
  backBtn: { padding: 4 },
  headerCenter: { flex: 1, flexDirection: 'row', alignItems: 'center', gap: 8 },
  title: { fontSize: 20, fontFamily: 'Inter_700Bold' },
  unreadBadge: {
    minWidth: 22,
    height: 22,
    borderRadius: 11,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 6,
  },
  unreadText: { color: '#fff', fontSize: 11, fontFamily: 'Inter_700Bold' },
  markAll: { fontSize: 14, fontFamily: 'Inter_500Medium' },
  list: { paddingHorizontal: 20, paddingTop: 12, gap: 8 },
  card: {
    flexDirection: 'row',
    borderRadius: 14,
    borderWidth: 1,
    padding: 14,
    gap: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.04,
    shadowRadius: 4,
    elevation: 1,
  },
  iconWrap: {
    width: 40,
    height: 40,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
    flexShrink: 0,
  },
  cardContent: { flex: 1, gap: 4 },
  cardTop: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  cardTitle: { flex: 1, fontSize: 14, fontFamily: 'Inter_600SemiBold' },
  dot: { width: 8, height: 8, borderRadius: 4, flexShrink: 0 },
  cardMessage: { fontSize: 13, fontFamily: 'Inter_400Regular', lineHeight: 18 },
  cardTime: { fontSize: 11, fontFamily: 'Inter_400Regular' },
});
