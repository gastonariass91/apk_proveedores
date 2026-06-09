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
import { getSuppliers } from '@/services/mockApi';
import { getAISummary } from '@/services/mcpClient';
import type { Supplier } from '@/types';

export default function SuppliersScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const [suppliers, setSuppliers] = useState<Supplier[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [selected, setSelected] = useState<Supplier | null>(null);
  const [aiRisk, setAiRisk] = useState('');
  const [aiLoading, setAiLoading] = useState(false);
  const topInset = Platform.OS === 'web' ? 67 : insets.top;

  useEffect(() => {
    getSuppliers().then((data) => { setSuppliers(data); setLoading(false); });
  }, []);

  const filtered = suppliers.filter(
    (s) =>
      !search ||
      s.name.toLowerCase().includes(search.toLowerCase()) ||
      s.taxId.toLowerCase().includes(search.toLowerCase())
  );

  const getScoreColor = (score: number) => {
    if (score >= 80) return colors.approved;
    if (score >= 60) return colors.pending;
    if (score === 0) return colors.mutedForeground;
    return colors.rejected;
  };

  const loadAiRisk = async (s: Supplier) => {
    setAiLoading(true);
    const text = await getAISummary('supplier', s.id);
    setAiRisk(text);
    setAiLoading(false);
  };

  return (
    <View style={[styles.root, { backgroundColor: colors.background }]}>
      <View style={[styles.header, { paddingTop: topInset + 12, backgroundColor: colors.background, borderBottomColor: colors.border }]}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backBtn}>
          <Feather name="arrow-left" size={20} color={colors.primary} />
        </TouchableOpacity>
        <Text style={[styles.title, { color: colors.foreground }]}>Proveedores</Text>
      </View>

      <View style={styles.searchWrap}>
        <View style={[styles.searchBox, { backgroundColor: colors.muted, borderColor: colors.border }]}>
          <Feather name="search" size={16} color={colors.mutedForeground} />
          <TextInput
            style={[styles.searchInput, { color: colors.foreground }]}
            value={search}
            onChangeText={setSearch}
            placeholder="Buscar proveedor..."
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
              (item.hasAlerts || item.documentsExpired) && { borderColor: colors.blocked + '60' }
            ]}
            onPress={() => { setSelected(item); setAiRisk(''); }}
            activeOpacity={0.75}
          >
            <View style={styles.cardTop}>
              <View style={[styles.avatarBox, { backgroundColor: colors.secondary }]}>
                <Text style={[styles.avatarText, { color: colors.primary }]}>
                  {item.name.substring(0, 2).toUpperCase()}
                </Text>
              </View>
              <View style={styles.cardInfo}>
                <Text style={[styles.cardName, { color: colors.foreground }]} numberOfLines={1}>{item.name}</Text>
                <Text style={[styles.cardTaxId, { color: colors.mutedForeground }]}>{item.taxId}</Text>
                <Text style={[styles.cardCategory, { color: colors.mutedForeground }]}>{item.category}</Text>
              </View>
              <View style={styles.cardRight}>
                <StatusBadge status={item.status} size="sm" />
                {item.score > 0 && (
                  <View style={styles.scoreWrap}>
                    <Text style={[styles.scoreValue, { color: getScoreColor(item.score) }]}>{item.score}</Text>
                    <Text style={[styles.scoreLabel, { color: colors.mutedForeground }]}>/100</Text>
                  </View>
                )}
              </View>
            </View>
            {(item.hasAlerts || item.documentsExpired) && (
              <View style={[styles.alertBanner, { backgroundColor: colors.blockedBg }]}>
                <Feather name="alert-triangle" size={13} color={colors.blocked} />
                <Text style={[styles.alertText, { color: colors.blocked }]}>
                  {item.documentsExpired ? 'Documentación vencida' : 'Alertas activas'}
                </Text>
              </View>
            )}
          </TouchableOpacity>
        )}
        ListEmptyComponent={!loading ? <EmptyState icon="users" title="Sin proveedores" /> : null}
      />

      <Modal visible={selected !== null} transparent animationType="slide">
        <View style={styles.modalOverlay}>
          <View style={[styles.modalContent, { backgroundColor: colors.card, borderColor: colors.border }]}>
            <View style={styles.modalHeader}>
              <Text style={[styles.modalTitle, { color: colors.foreground }]} numberOfLines={2}>{selected?.name}</Text>
              <TouchableOpacity onPress={() => setSelected(null)}>
                <Feather name="x" size={22} color={colors.mutedForeground} />
              </TouchableOpacity>
            </View>
            {selected && (
              <ScrollView showsVerticalScrollIndicator={false}>
                <View style={styles.detailRow}>
                  <StatusBadge status={selected.status} />
                  {selected.score > 0 && (
                    <View style={[styles.scorePill, { backgroundColor: getScoreColor(selected.score) + '18' }]}>
                      <Text style={[styles.scorePillText, { color: getScoreColor(selected.score) }]}>
                        Score: {selected.score}/100
                      </Text>
                    </View>
                  )}
                </View>
                <View style={styles.infoBlock}>
                  <InfoRow label="CUIT/Tax ID" value={selected.taxId} />
                  <InfoRow label="Categoría" value={selected.category} />
                  <InfoRow label="País" value={selected.country} />
                  <InfoRow label="Facturas abiertas" value={`${selected.openInvoices}`} />
                  <InfoRow label="Contratos activos" value={`${selected.contracts}`} />
                </View>
                <Text style={[styles.sectionTitle, { color: colors.foreground }]}>Documentación</Text>
                {selected.documents.map((doc, i) => (
                  <View key={i} style={[styles.docRow, { borderColor: colors.border }]}>
                    <View style={[styles.docDot, {
                      backgroundColor: doc.status === 'Vigente' ? colors.approved : doc.status === 'Por vencer' ? colors.blocked : colors.rejected
                    }]} />
                    <View style={styles.docInfo}>
                      <Text style={[styles.docName, { color: colors.foreground }]}>{doc.name}</Text>
                      <Text style={[styles.docDate, { color: colors.mutedForeground }]}>Vence: {doc.expiryDate}</Text>
                    </View>
                    <StatusBadge status={doc.status} size="sm" />
                  </View>
                ))}
                <TouchableOpacity
                  style={[styles.aiBtn, { backgroundColor: colors.secondary, borderColor: colors.primary + '30' }]}
                  onPress={() => loadAiRisk(selected)}
                  disabled={aiLoading}
                >
                  <Feather name="cpu" size={14} color={colors.primary} />
                  <Text style={[styles.aiBtnText, { color: colors.primary }]}>
                    {aiLoading ? 'Analizando...' : 'Explicar riesgo con IA'}
                  </Text>
                </TouchableOpacity>
                {aiRisk.length > 0 && (
                  <View style={[styles.aiCard, { backgroundColor: colors.secondary, borderColor: colors.primary + '30' }]}>
                    <Text style={[styles.aiCardText, { color: colors.foreground }]}>{aiRisk}</Text>
                  </View>
                )}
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
  card: { borderRadius: 16, borderWidth: 1, padding: 14, gap: 8, shadowColor: '#000', shadowOffset: { width: 0, height: 1 }, shadowOpacity: 0.05, shadowRadius: 4, elevation: 2 },
  cardTop: { flexDirection: 'row', alignItems: 'flex-start', gap: 12 },
  avatarBox: { width: 44, height: 44, borderRadius: 22, alignItems: 'center', justifyContent: 'center', flexShrink: 0 },
  avatarText: { fontSize: 16, fontFamily: 'Inter_700Bold' },
  cardInfo: { flex: 1, gap: 2 },
  cardName: { fontSize: 14, fontFamily: 'Inter_700Bold' },
  cardTaxId: { fontSize: 12, fontFamily: 'Inter_400Regular' },
  cardCategory: { fontSize: 12, fontFamily: 'Inter_400Regular' },
  cardRight: { alignItems: 'flex-end', gap: 6 },
  scoreWrap: { flexDirection: 'row', alignItems: 'baseline', gap: 1 },
  scoreValue: { fontSize: 18, fontFamily: 'Inter_700Bold' },
  scoreLabel: { fontSize: 11, fontFamily: 'Inter_400Regular' },
  alertBanner: { flexDirection: 'row', alignItems: 'center', gap: 6, padding: 8, borderRadius: 8 },
  alertText: { fontSize: 12, fontFamily: 'Inter_600SemiBold' },
  modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.5)', justifyContent: 'flex-end' },
  modalContent: { borderTopLeftRadius: 24, borderTopRightRadius: 24, borderWidth: 1, padding: 20, maxHeight: '85%', gap: 12 },
  modalHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', gap: 12 },
  modalTitle: { flex: 1, fontSize: 18, fontFamily: 'Inter_700Bold' },
  detailRow: { flexDirection: 'row', alignItems: 'center', gap: 10, marginBottom: 4 },
  scorePill: { paddingHorizontal: 10, paddingVertical: 4, borderRadius: 20 },
  scorePillText: { fontSize: 12, fontFamily: 'Inter_700Bold' },
  infoBlock: { gap: 0 },
  infoRow: { flexDirection: 'row', justifyContent: 'space-between', paddingVertical: 8, borderBottomWidth: StyleSheet.hairlineWidth, borderBottomColor: '#E5E7EB' },
  infoLabel: { fontSize: 13, fontFamily: 'Inter_400Regular' },
  infoValue: { fontSize: 13, fontFamily: 'Inter_600SemiBold' },
  sectionTitle: { fontSize: 15, fontFamily: 'Inter_700Bold', marginTop: 14, marginBottom: 8 },
  docRow: { flexDirection: 'row', alignItems: 'center', gap: 10, paddingVertical: 8, borderBottomWidth: StyleSheet.hairlineWidth },
  docDot: { width: 10, height: 10, borderRadius: 5, flexShrink: 0 },
  docInfo: { flex: 1, gap: 2 },
  docName: { fontSize: 13, fontFamily: 'Inter_500Medium' },
  docDate: { fontSize: 11, fontFamily: 'Inter_400Regular' },
  aiBtn: { flexDirection: 'row', alignItems: 'center', gap: 8, padding: 12, borderRadius: 12, borderWidth: 1, justifyContent: 'center', marginTop: 12 },
  aiBtnText: { fontSize: 13, fontFamily: 'Inter_600SemiBold' },
  aiCard: { borderRadius: 12, borderWidth: 1, padding: 12, marginTop: 8 },
  aiCardText: { fontSize: 13, fontFamily: 'Inter_400Regular', lineHeight: 18 },
});
