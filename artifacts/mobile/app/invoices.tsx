import React, { useEffect, useState } from 'react';
import {
  View, Text, FlatList, StyleSheet, TouchableOpacity,
  TextInput, Platform, Modal, ScrollView,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { router } from 'expo-router';
import { Feather } from '@expo/vector-icons';
import { useColors } from '@/hooks/useColors';
import { StatusBadge } from '@/components/StatusBadge';
import { EmptyState } from '@/components/EmptyState';
import { getInvoices } from '@/services/mockApi';
import { getAISummary } from '@/services/mcpClient';
import type { Invoice } from '@/types';

export default function InvoicesScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const [invoices, setInvoices] = useState<Invoice[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [selected, setSelected] = useState<Invoice | null>(null);
  const [aiText, setAiText] = useState('');
  const [aiLoading, setAiLoading] = useState(false);
  const topInset = Platform.OS === 'web' ? 67 : insets.top;

  useEffect(() => {
    getInvoices().then((data) => { setInvoices(data); setLoading(false); });
  }, []);

  const filtered = invoices.filter(
    (i) =>
      !search ||
      i.number.toLowerCase().includes(search.toLowerCase()) ||
      i.supplier.toLowerCase().includes(search.toLowerCase())
  );

  const getMatchColor = (status: string) => {
    if (status === 'Match OK') return colors.approved;
    if (status.includes('mismatch') || status.includes('Mismatch')) return colors.rejected;
    return colors.mutedForeground;
  };

  const loadAiExplain = async (inv: Invoice) => {
    setAiLoading(true);
    const text = await getAISummary('invoice', inv.id);
    setAiText(text);
    setAiLoading(false);
  };

  return (
    <View style={[styles.root, { backgroundColor: colors.background }]}>
      <View style={[styles.header, { paddingTop: topInset + 12, backgroundColor: colors.background, borderBottomColor: colors.border }]}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backBtn}>
          <Feather name="arrow-left" size={20} color={colors.primary} />
        </TouchableOpacity>
        <Text style={[styles.title, { color: colors.foreground }]}>Facturas</Text>
      </View>

      <View style={[styles.searchWrap]}>
        <View style={[styles.searchBox, { backgroundColor: colors.muted, borderColor: colors.border }]}>
          <Feather name="search" size={16} color={colors.mutedForeground} />
          <TextInput
            style={[styles.searchInput, { color: colors.foreground }]}
            value={search}
            onChangeText={setSearch}
            placeholder="Buscar factura..."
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
          <TouchableOpacity
            style={[styles.card, { backgroundColor: colors.card, borderColor: colors.border },
              item.status === 'Bloqueada por mismatch' && { borderColor: colors.rejected + '60' }
            ]}
            onPress={() => { setSelected(item); setAiText(''); }}
            activeOpacity={0.75}
          >
            {item.status === 'Bloqueada por mismatch' && (
              <View style={[styles.alertStrip, { backgroundColor: colors.rejected }]} />
            )}
            <View style={styles.cardTop}>
              <View style={styles.cardLeft}>
                <Text style={[styles.cardNumber, { color: colors.foreground }]}>{item.number}</Text>
                <Text style={[styles.cardSupplier, { color: colors.mutedForeground }]}>{item.supplier}</Text>
              </View>
              <StatusBadge status={item.status} size="sm" />
            </View>
            <View style={styles.cardMid}>
              <Text style={[styles.cardAmount, { color: colors.foreground }]}>
                ${item.amount.toLocaleString('es-AR')} {item.currency}
              </Text>
              {item.poNumber && (
                <Text style={[styles.cardPO, { color: colors.mutedForeground }]}>OC: {item.poNumber}</Text>
              )}
            </View>
            <View style={styles.matchRow}>
              <View style={[styles.matchDot, { backgroundColor: getMatchColor(item.matchingStatus) }]} />
              <Text style={[styles.matchText, { color: getMatchColor(item.matchingStatus) }]}>
                {item.matchingStatus}
              </Text>
            </View>
          </TouchableOpacity>
        )}
        ListEmptyComponent={!loading ? <EmptyState icon="file-text" title="Sin facturas" /> : null}
      />

      <Modal visible={selected !== null} transparent animationType="slide">
        <View style={styles.modalOverlay}>
          <View style={[styles.modalContent, { backgroundColor: colors.card, borderColor: colors.border }]}>
            <View style={styles.modalHeader}>
              <Text style={[styles.modalTitle, { color: colors.foreground }]}>{selected?.number}</Text>
              <TouchableOpacity onPress={() => setSelected(null)}>
                <Feather name="x" size={22} color={colors.mutedForeground} />
              </TouchableOpacity>
            </View>
            {selected && (
              <ScrollView showsVerticalScrollIndicator={false}>
                <StatusBadge status={selected.status} />
                <View style={styles.infoBlock}>
                  <InfoRow label="Proveedor" value={selected.supplier} />
                  <InfoRow label="Monto" value={`$${selected.amount.toLocaleString('es-AR')} ${selected.currency}`} />
                  <InfoRow label="Vencimiento" value={selected.dueDate} />
                  {selected.poNumber && <InfoRow label="OC asociada" value={selected.poNumber} />}
                </View>
                <View style={[styles.matchCard, { backgroundColor: selected.matchingStatus === 'Match OK' ? colors.approvedBg : colors.rejectedBg, borderColor: selected.matchingStatus === 'Match OK' ? colors.approved + '40' : colors.rejected + '40' }]}>
                  <Text style={[styles.matchCardTitle, { color: selected.matchingStatus === 'Match OK' ? colors.approved : colors.rejected }]}>
                    {selected.matchingStatus}
                  </Text>
                  <Text style={[styles.matchCardDetail, { color: colors.foreground }]}>{selected.matchingDetail}</Text>
                </View>
                {selected.status === 'Bloqueada por mismatch' && (
                  <TouchableOpacity
                    style={[styles.aiBtn, { backgroundColor: colors.secondary, borderColor: colors.primary + '30' }]}
                    onPress={() => loadAiExplain(selected)}
                    disabled={aiLoading}
                  >
                    <Feather name="cpu" size={14} color={colors.primary} />
                    <Text style={[styles.aiBtnText, { color: colors.primary }]}>
                      {aiLoading ? 'Analizando...' : 'Explicar mismatch con IA'}
                    </Text>
                  </TouchableOpacity>
                )}
                {aiText.length > 0 && (
                  <View style={[styles.aiCard, { backgroundColor: colors.secondary, borderColor: colors.primary + '30' }]}>
                    <Text style={[styles.aiCardText, { color: colors.foreground }]}>{aiText}</Text>
                  </View>
                )}
                <View style={styles.attachHeader}>
                  <Text style={[styles.attachTitle, { color: colors.foreground }]}>Adjuntos (mock)</Text>
                </View>
                {[
                  { name: `${selected.number}.pdf`, type: 'PDF' },
                  { name: `${selected.number}.xml`, type: 'XML' },
                ].map((att) => (
                  <View key={att.name} style={[styles.attachRow, { borderColor: colors.border }]}>
                    <Feather name="file" size={14} color={colors.primary} />
                    <Text style={[styles.attachName, { color: colors.foreground }]}>{att.name}</Text>
                    <Text style={[styles.attachType, { color: colors.mutedForeground }]}>{att.type}</Text>
                  </View>
                ))}
              </ScrollView>
            )}
          </View>
        </View>
      </Modal>
    </View>
  );
}

function InfoRow({ label, value }: { label: string; value: string }) {
  const colors = useColors();
  return (
    <View style={styles.infoRow}>
      <Text style={[styles.infoLabel, { color: colors.mutedForeground }]}>{label}</Text>
      <Text style={[styles.infoValue, { color: colors.foreground }]}>{value}</Text>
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
  card: { borderRadius: 16, borderWidth: 1, padding: 14, gap: 8, overflow: 'hidden', shadowColor: '#000', shadowOffset: { width: 0, height: 1 }, shadowOpacity: 0.05, shadowRadius: 4, elevation: 2 },
  alertStrip: { position: 'absolute', left: 0, top: 0, bottom: 0, width: 4 },
  cardTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start' },
  cardLeft: { gap: 2 },
  cardNumber: { fontSize: 15, fontFamily: 'Inter_700Bold' },
  cardSupplier: { fontSize: 13, fontFamily: 'Inter_400Regular' },
  cardMid: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  cardAmount: { fontSize: 15, fontFamily: 'Inter_600SemiBold' },
  cardPO: { fontSize: 12, fontFamily: 'Inter_400Regular' },
  matchRow: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  matchDot: { width: 7, height: 7, borderRadius: 4 },
  matchText: { fontSize: 12, fontFamily: 'Inter_500Medium' },
  modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.5)', justifyContent: 'flex-end' },
  modalContent: { borderTopLeftRadius: 24, borderTopRightRadius: 24, borderWidth: 1, padding: 20, maxHeight: '85%', gap: 12 },
  modalHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 },
  modalTitle: { fontSize: 18, fontFamily: 'Inter_700Bold' },
  infoBlock: { marginTop: 12, gap: 0 },
  infoRow: { flexDirection: 'row', justifyContent: 'space-between', paddingVertical: 8, borderBottomWidth: StyleSheet.hairlineWidth, borderBottomColor: '#E5E7EB' },
  infoLabel: { fontSize: 13, fontFamily: 'Inter_400Regular' },
  infoValue: { fontSize: 13, fontFamily: 'Inter_600SemiBold' },
  matchCard: { borderRadius: 12, borderWidth: 1, padding: 12, gap: 6, marginTop: 12 },
  matchCardTitle: { fontSize: 13, fontFamily: 'Inter_700Bold' },
  matchCardDetail: { fontSize: 13, fontFamily: 'Inter_400Regular', lineHeight: 18 },
  aiBtn: { flexDirection: 'row', alignItems: 'center', gap: 8, padding: 12, borderRadius: 12, borderWidth: 1, justifyContent: 'center', marginTop: 10 },
  aiBtnText: { fontSize: 13, fontFamily: 'Inter_600SemiBold' },
  aiCard: { borderRadius: 12, borderWidth: 1, padding: 12, marginTop: 8 },
  aiCardText: { fontSize: 13, fontFamily: 'Inter_400Regular', lineHeight: 18 },
  attachHeader: { marginTop: 12, marginBottom: 6 },
  attachTitle: { fontSize: 14, fontFamily: 'Inter_700Bold' },
  attachRow: { flexDirection: 'row', alignItems: 'center', gap: 10, paddingVertical: 8, borderBottomWidth: StyleSheet.hairlineWidth },
  attachName: { flex: 1, fontSize: 13, fontFamily: 'Inter_400Regular' },
  attachType: { fontSize: 12, fontFamily: 'Inter_500Medium' },
});
