import React, { useEffect, useState } from 'react';
import {
  View, Text, ScrollView, StyleSheet, TouchableOpacity, RefreshControl, Platform,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { router } from 'expo-router';
import { Feather } from '@expo/vector-icons';
import { useColors } from '@/hooks/useColors';
import { useAuth } from '@/context/AuthContext';
import { MetricCard } from '@/components/MetricCard';
import { StatusBadge, UrgencyDot } from '@/components/StatusBadge';
import { getDashboardMetrics } from '@/services/mockApi';
import { PRIORITY_TASKS, MOCK_NOTIFICATIONS } from '@/constants/mockData';
import type { DashboardMetrics } from '@/types';

export default function HomeScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { user } = useAuth();
  const [metrics, setMetrics] = useState<DashboardMetrics | null>(null);
  const [refreshing, setRefreshing] = useState(false);

  const load = async () => {
    const m = await getDashboardMetrics();
    setMetrics(m);
  };

  useEffect(() => { load(); }, []);

  const onRefresh = async () => {
    setRefreshing(true);
    await load();
    setRefreshing(false);
  };

  const topInset = Platform.OS === 'web' ? 67 : insets.top;
  const unread = MOCK_NOTIFICATIONS.filter((n) => !n.read).length;

  const getGreeting = () => {
    const h = new Date().getHours();
    if (h < 12) return 'Buenos días';
    if (h < 18) return 'Buenas tardes';
    return 'Buenas noches';
  };

  return (
    <ScrollView
      style={[styles.root, { backgroundColor: colors.background }]}
      contentContainerStyle={[styles.content, { paddingTop: topInset + 16, paddingBottom: insets.bottom + 90 }]}
      showsVerticalScrollIndicator={false}
      refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={colors.primary} />}
    >
      {/* Header */}
      <View style={styles.header}>
        <View style={styles.headerLeft}>
          <Text style={[styles.greeting, { color: colors.mutedForeground }]}>{getGreeting()},</Text>
          <Text style={[styles.userName, { color: colors.foreground }]}>
            {user?.name.split(' ')[0] ?? 'Usuario'}
          </Text>
          <View style={[styles.roleBadge, { backgroundColor: colors.secondary }]}>
            <Text style={[styles.roleText, { color: colors.primary }]}>{user?.role}</Text>
          </View>
        </View>
        <TouchableOpacity
          style={[styles.notifBtn, { backgroundColor: colors.card, borderColor: colors.border }]}
          onPress={() => router.push('/notifications')}
        >
          <Feather name="bell" size={20} color={colors.foreground} />
          {unread > 0 && (
            <View style={[styles.badge, { backgroundColor: colors.rejected }]}>
              <Text style={styles.badgeText}>{unread}</Text>
            </View>
          )}
        </TouchableOpacity>
      </View>

      {/* Alert banner */}
      {(metrics?.blockedInvoices ?? 0) > 0 && (
        <TouchableOpacity
          style={[styles.alertBanner, { backgroundColor: '#FEF2F2', borderColor: colors.rejected + '40' }]}
          onPress={() => router.push('/invoices')}
        >
          <Feather name="alert-triangle" size={16} color={colors.rejected} />
          <Text style={[styles.alertText, { color: colors.rejected }]}>
            {metrics!.blockedInvoices} factura(s) bloqueada(s) requieren atención
          </Text>
          <Feather name="chevron-right" size={14} color={colors.rejected} />
        </TouchableOpacity>
      )}

      {/* Metrics */}
      <Text style={[styles.sectionTitle, { color: colors.foreground }]}>Resumen</Text>
      <View style={styles.metricsGrid}>
        <MetricCard
          label="Aprobaciones pendientes"
          value={metrics?.pendingApprovals ?? 0}
          icon="check-circle"
          accent={colors.primary}
          alert
          onPress={() => router.push('/(tabs)/approvals')}
        />
        <MetricCard
          label="OC pendientes"
          value={metrics?.pendingPOs ?? 0}
          icon="shopping-bag"
          accent={colors.inProcess}
          onPress={() => router.push('/purchase-orders')}
        />
        <MetricCard
          label="Facturas bloqueadas"
          value={metrics?.blockedInvoices ?? 0}
          icon="x-circle"
          accent={colors.rejected}
          alert
          onPress={() => router.push('/invoices')}
        />
        <MetricCard
          label="Contratos por vencer"
          value={metrics?.expiringContracts ?? 0}
          icon="file-text"
          accent={colors.blocked}
          alert
          onPress={() => router.push('/contracts')}
        />
      </View>

      {/* Priority tasks */}
      <Text style={[styles.sectionTitle, { color: colors.foreground }]}>Prioridad de hoy</Text>
      <View style={styles.taskList}>
        {PRIORITY_TASKS.map((task) => (
          <TouchableOpacity
            key={task.id}
            style={[styles.taskCard, { backgroundColor: colors.card, borderColor: colors.border }]}
            onPress={() => {
              if (task.type === 'Licitación' || task.type === 'Orden de Compra' || task.type === 'Alta de Proveedor') {
                router.push(`/approval-detail/${task.entityId}`);
              }
            }}
            activeOpacity={0.75}
          >
            <View style={styles.taskRow}>
              <UrgencyDot urgency={task.urgency} />
              <View style={styles.taskContent}>
                <Text style={[styles.taskTitle, { color: colors.foreground }]}>{task.title}</Text>
                <Text style={[styles.taskDesc, { color: colors.mutedForeground }]}>{task.description}</Text>
              </View>
              <Feather name="chevron-right" size={16} color={colors.mutedForeground} />
            </View>
          </TouchableOpacity>
        ))}
      </View>

      {/* Quick access */}
      <Text style={[styles.sectionTitle, { color: colors.foreground }]}>Acceso rápido</Text>
      <View style={styles.quickRow}>
        {[
          { icon: 'shopping-bag' as const, label: 'OC', route: '/purchase-orders' },
          { icon: 'file-text' as const, label: 'Facturas', route: '/invoices' },
          { icon: 'users' as const, label: 'Proveedores', route: '/suppliers' },
          { icon: 'paperclip' as const, label: 'Contratos', route: '/contracts' },
          { icon: 'clipboard' as const, label: 'Requerimientos', route: '/requirements' },
        ].map((item) => (
          <TouchableOpacity
            key={item.label}
            style={[styles.quickItem, { backgroundColor: colors.card, borderColor: colors.border }]}
            onPress={() => router.push(item.route as any)}
            activeOpacity={0.75}
          >
            <View style={[styles.quickIcon, { backgroundColor: colors.secondary }]}>
              <Feather name={item.icon} size={18} color={colors.primary} />
            </View>
            <Text style={[styles.quickLabel, { color: colors.mutedForeground }]}>{item.label}</Text>
          </TouchableOpacity>
        ))}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  content: { paddingHorizontal: 20, gap: 16 },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 4,
  },
  headerLeft: { gap: 2 },
  greeting: { fontSize: 14, fontFamily: 'Inter_400Regular' },
  userName: { fontSize: 24, fontFamily: 'Inter_700Bold' },
  roleBadge: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 20,
    alignSelf: 'flex-start',
    marginTop: 4,
  },
  roleText: { fontSize: 12, fontFamily: 'Inter_600SemiBold' },
  notifBtn: {
    width: 44,
    height: 44,
    borderRadius: 22,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  badge: {
    position: 'absolute',
    top: -2,
    right: -2,
    width: 18,
    height: 18,
    borderRadius: 9,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: '#fff',
  },
  badgeText: { color: '#fff', fontSize: 10, fontFamily: 'Inter_700Bold' },
  alertBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    padding: 12,
    borderRadius: 12,
    borderWidth: 1,
  },
  alertText: { flex: 1, fontSize: 13, fontFamily: 'Inter_500Medium' },
  sectionTitle: { fontSize: 17, fontFamily: 'Inter_700Bold', marginBottom: -4 },
  metricsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
  },
  taskList: { gap: 8 },
  taskCard: {
    borderRadius: 14,
    borderWidth: 1,
    padding: 14,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.04,
    shadowRadius: 4,
    elevation: 1,
  },
  taskRow: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  taskContent: { flex: 1, gap: 2 },
  taskTitle: { fontSize: 14, fontFamily: 'Inter_600SemiBold' },
  taskDesc: { fontSize: 12, fontFamily: 'Inter_400Regular' },
  quickRow: {
    flexDirection: 'row',
    gap: 8,
    flexWrap: 'wrap',
  },
  quickItem: {
    width: 62,
    alignItems: 'center',
    gap: 6,
    padding: 12,
    borderRadius: 14,
    borderWidth: 1,
  },
  quickIcon: {
    width: 38,
    height: 38,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  quickLabel: { fontSize: 11, fontFamily: 'Inter_500Medium', textAlign: 'center' },
});
