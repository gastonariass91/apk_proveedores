import React, { useEffect, useState } from 'react';
import {
  View, Text, FlatList, StyleSheet, TouchableOpacity, TextInput, Platform,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { router } from 'expo-router';
import { Feather } from '@expo/vector-icons';
import { useColors } from '@/hooks/useColors';
import { StatusBadge } from '@/components/StatusBadge';
import { EmptyState } from '@/components/EmptyState';
import { getContracts } from '@/services/mockApi';
import type { Contract } from '@/types';

export default function ContractsScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const [contracts, setContracts] = useState<Contract[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const topInset = Platform.OS === 'web' ? 67 : insets.top;

  useEffect(() => {
    getContracts().then((data) => { setContracts(data); setLoading(false); });
  }, []);

  const filtered = contracts.filter(
    (c) =>
      !search ||
      c.name.toLowerCase().includes(search.toLowerCase()) ||
      c.supplier.toLowerCase().includes(search.toLowerCase())
  ).sort((a, b) => a.daysToExpiry - b.daysToExpiry);

  const getDaysColor = (days: number) => {
    if (days <= 30) return colors.rejected;
    if (days <= 60) return colors.blocked;
    return colors.approved;
  };

  return (
    <View style={[styles.root, { backgroundColor: colors.background }]}>
      <View style={[styles.header, { paddingTop: topInset + 12, backgroundColor: colors.background, borderBottomColor: colors.border }]}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backBtn}>
          <Feather name="arrow-left" size={20} color={colors.primary} />
        </TouchableOpacity>
        <Text style={[styles.title, { color: colors.foreground }]}>Contratos</Text>
      </View>

      <View style={styles.searchWrap}>
        <View style={[styles.searchBox, { backgroundColor: colors.muted, borderColor: colors.border }]}>
          <Feather name="search" size={16} color={colors.mutedForeground} />
          <TextInput
            style={[styles.searchInput, { color: colors.foreground }]}
            value={search}
            onChangeText={setSearch}
            placeholder="Buscar contrato..."
            placeholderTextColor={colors.mutedForeground}
          />
        </View>
      </View>

      <FlatList
        data={filtered}
        keyExtractor={(item) => item.id}
        contentContainerStyle={[styles.list, { paddingBottom: insets.bottom + 20 }]}
        scrollEnabled={!!filtered.length}
        showsVerticalScrollIndicator={false}
        renderItem={({ item }) => (
          <View
            style={[styles.card, { backgroundColor: colors.card, borderColor: colors.border },
              item.daysToExpiry <= 30 && { borderColor: colors.rejected + '60' }
            ]}
          >
            {item.daysToExpiry <= 30 && (
              <View style={[styles.urgentBadge, { backgroundColor: colors.rejected }]}>
                <Feather name="alert-triangle" size={11} color="#fff" />
                <Text style={styles.urgentText}>Por vencer</Text>
              </View>
            )}
            <View style={styles.cardTop}>
              <View style={[styles.iconBox, { backgroundColor: colors.secondary }]}>
                <Feather name="paperclip" size={18} color={colors.primary} />
              </View>
              <View style={styles.cardInfo}>
                <Text style={[styles.cardName, { color: colors.foreground }]} numberOfLines={2}>{item.name}</Text>
                <Text style={[styles.cardSupplier, { color: colors.mutedForeground }]}>{item.supplier}</Text>
              </View>
            </View>
            <View style={styles.cardMeta}>
              <StatusBadge status={item.status} size="sm" />
              <Text style={[styles.cardAmount, { color: colors.foreground }]}>
                ${item.amount.toLocaleString('es-AR')} {item.currency}
              </Text>
            </View>
            <View style={styles.cardDates}>
              <View style={styles.dateItem}>
                <Text style={[styles.dateLabel, { color: colors.mutedForeground }]}>Inicio</Text>
                <Text style={[styles.dateValue, { color: colors.foreground }]}>{item.startDate}</Text>
              </View>
              <View style={styles.dateItem}>
                <Text style={[styles.dateLabel, { color: colors.mutedForeground }]}>Vencimiento</Text>
                <Text style={[styles.dateValue, { color: colors.foreground }]}>{item.endDate}</Text>
              </View>
              <View style={[styles.daysBox, { backgroundColor: getDaysColor(item.daysToExpiry) + '18' }]}>
                <Text style={[styles.daysNum, { color: getDaysColor(item.daysToExpiry) }]}>{item.daysToExpiry}</Text>
                <Text style={[styles.daysLabel, { color: getDaysColor(item.daysToExpiry) }]}>días</Text>
              </View>
            </View>
          </View>
        )}
        ListEmptyComponent={!loading ? <EmptyState icon="paperclip" title="Sin contratos" /> : null}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  header: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingHorizontal: 20, paddingBottom: 12, borderBottomWidth: 1 },
  backBtn: { padding: 4 },
  title: { fontSize: 20, fontFamily: 'Inter_700Bold' },
  searchWrap: { paddingHorizontal: 20, paddingVertical: 12 },
  searchBox: { flexDirection: 'row', alignItems: 'center', gap: 10, paddingHorizontal: 14, height: 44, borderRadius: 12, borderWidth: 1 },
  searchInput: { flex: 1, fontSize: 15, fontFamily: 'Inter_400Regular' },
  list: { paddingHorizontal: 20, gap: 10 },
  card: { borderRadius: 16, borderWidth: 1, padding: 14, gap: 10, shadowColor: '#000', shadowOffset: { width: 0, height: 1 }, shadowOpacity: 0.05, shadowRadius: 4, elevation: 2 },
  urgentBadge: { flexDirection: 'row', alignItems: 'center', gap: 4, alignSelf: 'flex-start', paddingHorizontal: 10, paddingVertical: 4, borderRadius: 20 },
  urgentText: { color: '#fff', fontSize: 11, fontFamily: 'Inter_600SemiBold' },
  cardTop: { flexDirection: 'row', alignItems: 'flex-start', gap: 12 },
  iconBox: { width: 40, height: 40, borderRadius: 10, alignItems: 'center', justifyContent: 'center', flexShrink: 0 },
  cardInfo: { flex: 1, gap: 2 },
  cardName: { fontSize: 14, fontFamily: 'Inter_700Bold', lineHeight: 18 },
  cardSupplier: { fontSize: 12, fontFamily: 'Inter_400Regular' },
  cardMeta: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  cardAmount: { fontSize: 14, fontFamily: 'Inter_600SemiBold' },
  cardDates: { flexDirection: 'row', alignItems: 'center', gap: 16 },
  dateItem: { gap: 2 },
  dateLabel: { fontSize: 10, fontFamily: 'Inter_400Regular' },
  dateValue: { fontSize: 12, fontFamily: 'Inter_500Medium' },
  daysBox: { marginLeft: 'auto', borderRadius: 10, padding: 8, alignItems: 'center', minWidth: 48 },
  daysNum: { fontSize: 20, fontFamily: 'Inter_700Bold', lineHeight: 22 },
  daysLabel: { fontSize: 10, fontFamily: 'Inter_500Medium' },
});
