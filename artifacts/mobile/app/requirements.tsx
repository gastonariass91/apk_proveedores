import React, { useEffect, useState } from 'react';
import {
  View, Text, FlatList, StyleSheet, TouchableOpacity, TextInput, Platform,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { router } from 'expo-router';
import { Feather } from '@expo/vector-icons';
import { useColors } from '@/hooks/useColors';
import { StatusBadge, UrgencyDot } from '@/components/StatusBadge';
import { EmptyState } from '@/components/EmptyState';
import { getRequirements } from '@/services/mockApi';
import type { Requirement } from '@/types';

export default function RequirementsScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const [requirements, setRequirements] = useState<Requirement[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const topInset = Platform.OS === 'web' ? 67 : insets.top;

  useEffect(() => {
    getRequirements().then((data) => { setRequirements(data); setLoading(false); });
  }, []);

  const filtered = requirements.filter(
    (r) =>
      !search ||
      r.number.toLowerCase().includes(search.toLowerCase()) ||
      r.requester.toLowerCase().includes(search.toLowerCase()) ||
      r.area.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <View style={[styles.root, { backgroundColor: colors.background }]}>
      <View style={[styles.header, { paddingTop: topInset + 12, backgroundColor: colors.background, borderBottomColor: colors.border }]}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backBtn}>
          <Feather name="arrow-left" size={20} color={colors.primary} />
        </TouchableOpacity>
        <Text style={[styles.title, { color: colors.foreground }]}>Requerimientos</Text>
      </View>

      <View style={styles.searchWrap}>
        <View style={[styles.searchBox, { backgroundColor: colors.muted, borderColor: colors.border }]}>
          <Feather name="search" size={16} color={colors.mutedForeground} />
          <TextInput
            style={[styles.searchInput, { color: colors.foreground }]}
            value={search}
            onChangeText={setSearch}
            placeholder="Buscar requerimiento..."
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
          <View style={[styles.card, { backgroundColor: colors.card, borderColor: colors.border }]}>
            <View style={styles.cardTop}>
              <View style={styles.cardLeft}>
                <Text style={[styles.cardNumber, { color: colors.mutedForeground }]}>{item.number}</Text>
                <Text style={[styles.cardRequester, { color: colors.foreground }]}>{item.requester}</Text>
                <Text style={[styles.cardArea, { color: colors.mutedForeground }]}>{item.area} · {item.date}</Text>
              </View>
              <View style={styles.cardRight}>
                <StatusBadge status={item.status} size="sm" />
                <View style={styles.priorityRow}>
                  <UrgencyDot urgency={item.priority} />
                  <Text style={[styles.priorityText, {
                    color: item.priority === 'Alta' ? colors.urgencyHigh : item.priority === 'Media' ? colors.urgencyMed : colors.urgencyLow
                  }]}>{item.priority}</Text>
                </View>
              </View>
            </View>

            <View style={[styles.itemsBox, { backgroundColor: colors.muted }]}>
              {item.items.map((i, idx) => (
                <View key={idx} style={styles.itemRow}>
                  <Feather name="minus" size={12} color={colors.mutedForeground} />
                  <Text style={[styles.itemText, { color: colors.foreground }]}>
                    {i.description} × {i.quantity} {i.unit}
                  </Text>
                </View>
              ))}
            </View>

            {(item.poLinked || item.invoiceLinked) && (
              <View style={styles.linkedRow}>
                {item.poLinked && (
                  <View style={[styles.linkedChip, { backgroundColor: colors.inProcessBg }]}>
                    <Feather name="shopping-bag" size={11} color={colors.inProcess} />
                    <Text style={[styles.linkedText, { color: colors.inProcess }]}>{item.poLinked}</Text>
                  </View>
                )}
                {item.invoiceLinked && (
                  <View style={[styles.linkedChip, { backgroundColor: colors.approvedBg }]}>
                    <Feather name="file-text" size={11} color={colors.approved} />
                    <Text style={[styles.linkedText, { color: colors.approved }]}>{item.invoiceLinked}</Text>
                  </View>
                )}
              </View>
            )}
          </View>
        )}
        ListEmptyComponent={!loading ? <EmptyState icon="clipboard" title="Sin requerimientos" /> : null}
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
  cardTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', gap: 10 },
  cardLeft: { flex: 1, gap: 2 },
  cardNumber: { fontSize: 11, fontFamily: 'Inter_500Medium' },
  cardRequester: { fontSize: 14, fontFamily: 'Inter_700Bold' },
  cardArea: { fontSize: 12, fontFamily: 'Inter_400Regular' },
  cardRight: { alignItems: 'flex-end', gap: 6 },
  priorityRow: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  priorityText: { fontSize: 11, fontFamily: 'Inter_600SemiBold' },
  itemsBox: { borderRadius: 10, padding: 10, gap: 4 },
  itemRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  itemText: { flex: 1, fontSize: 13, fontFamily: 'Inter_400Regular' },
  linkedRow: { flexDirection: 'row', gap: 8, flexWrap: 'wrap' },
  linkedChip: { flexDirection: 'row', alignItems: 'center', gap: 4, paddingHorizontal: 10, paddingVertical: 4, borderRadius: 20 },
  linkedText: { fontSize: 11, fontFamily: 'Inter_600SemiBold' },
});
