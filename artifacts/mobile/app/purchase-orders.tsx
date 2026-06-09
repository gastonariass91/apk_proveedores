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
import { getPurchaseOrders } from '@/services/mockApi';
import type { PurchaseOrder } from '@/types';

export default function PurchaseOrdersScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const [orders, setOrders] = useState<PurchaseOrder[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [selected, setSelected] = useState<PurchaseOrder | null>(null);
  const topInset = Platform.OS === 'web' ? 67 : insets.top;

  useEffect(() => {
    getPurchaseOrders().then((data) => { setOrders(data); setLoading(false); });
  }, []);

  const filtered = orders.filter(
    (o) =>
      !search ||
      o.number.toLowerCase().includes(search.toLowerCase()) ||
      o.supplier.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <View style={[styles.root, { backgroundColor: colors.background }]}>
      <View style={[styles.header, { paddingTop: topInset + 12, backgroundColor: colors.background, borderBottomColor: colors.border }]}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backBtn}>
          <Feather name="arrow-left" size={20} color={colors.primary} />
        </TouchableOpacity>
        <Text style={[styles.title, { color: colors.foreground }]}>Órdenes de Compra</Text>
      </View>

      <View style={[styles.searchWrap, { backgroundColor: colors.background }]}>
        <View style={[styles.searchBox, { backgroundColor: colors.muted, borderColor: colors.border }]}>
          <Feather name="search" size={16} color={colors.mutedForeground} />
          <TextInput
            style={[styles.searchInput, { color: colors.foreground }]}
            value={search}
            onChangeText={setSearch}
            placeholder="Buscar OC..."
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
            style={[styles.card, { backgroundColor: colors.card, borderColor: colors.border }]}
            onPress={() => setSelected(item)}
            activeOpacity={0.75}
          >
            <View style={styles.cardTop}>
              <View style={styles.cardLeft}>
                <Text style={[styles.cardNumber, { color: colors.foreground }]}>{item.number}</Text>
                <Text style={[styles.cardSupplier, { color: colors.mutedForeground }]}>{item.supplier}</Text>
              </View>
              <StatusBadge status={item.status} size="sm" />
            </View>
            <View style={styles.cardBottom}>
              <Text style={[styles.cardAmount, { color: colors.foreground }]}>
                ${item.amount.toLocaleString('es-AR')} {item.currency}
              </Text>
              <View style={styles.flags}>
                {item.pendingReception && (
                  <View style={[styles.flag, { backgroundColor: colors.pendingBg }]}>
                    <Feather name="package" size={11} color={colors.pending} />
                    <Text style={[styles.flagText, { color: colors.pending }]}>Recepción</Text>
                  </View>
                )}
                {item.pendingBilling && (
                  <View style={[styles.flag, { backgroundColor: colors.inProcessBg }]}>
                    <Feather name="file-text" size={11} color={colors.inProcess} />
                    <Text style={[styles.flagText, { color: colors.inProcess }]}>Factura</Text>
                  </View>
                )}
              </View>
            </View>
            <Text style={[styles.cardDate, { color: colors.mutedForeground }]}>Emitida: {item.date}</Text>
          </TouchableOpacity>
        )}
        ListEmptyComponent={!loading ? <EmptyState icon="shopping-bag" title="Sin órdenes de compra" /> : null}
      />

      {/* Detail Modal */}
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
              <ScrollView showsVerticalScrollIndicator={false} style={styles.modalScroll}>
                <InfoRow label="Proveedor" value={selected.supplier} />
                <InfoRow label="Monto" value={`$${selected.amount.toLocaleString('es-AR')} ${selected.currency}`} />
                <InfoRow label="Estado" value={selected.status} />
                <InfoRow label="Recepción" value={selected.deliveryStatus} />
                <InfoRow label="Facturación" value={selected.billingStatus} />
                <InfoRow label="Fecha" value={selected.date} />

                <Text style={[styles.linesTitle, { color: colors.foreground }]}>Líneas</Text>
                {selected.lines.map((line) => (
                  <View key={line.id} style={[styles.lineCard, { backgroundColor: colors.muted, borderColor: colors.border }]}>
                    <Text style={[styles.lineDesc, { color: colors.foreground }]}>{line.description}</Text>
                    <View style={styles.lineRow}>
                      <Text style={[styles.lineDetail, { color: colors.mutedForeground }]}>
                        {line.quantity} u. × ${line.unitPrice.toLocaleString('es-AR')}
                      </Text>
                      <Text style={[styles.lineTotal, { color: colors.foreground }]}>
                        ${line.total.toLocaleString('es-AR')}
                      </Text>
                    </View>
                    <StatusBadge status={line.deliveryStatus as any} size="sm" />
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
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingHorizontal: 20,
    paddingBottom: 12,
    borderBottomWidth: 1,
  },
  backBtn: { padding: 4 },
  title: { fontSize: 20, fontFamily: 'Inter_700Bold' },
  searchWrap: { paddingHorizontal: 20, paddingVertical: 12 },
  searchBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingHorizontal: 14,
    height: 44,
    borderRadius: 12,
    borderWidth: 1,
  },
  searchInput: { flex: 1, fontSize: 15, fontFamily: 'Inter_400Regular' },
  list: { paddingHorizontal: 20, gap: 10 },
  card: {
    borderRadius: 16,
    borderWidth: 1,
    padding: 14,
    gap: 8,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 2,
  },
  cardTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start' },
  cardLeft: { gap: 2 },
  cardNumber: { fontSize: 15, fontFamily: 'Inter_700Bold' },
  cardSupplier: { fontSize: 13, fontFamily: 'Inter_400Regular' },
  cardBottom: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  cardAmount: { fontSize: 15, fontFamily: 'Inter_600SemiBold' },
  flags: { flexDirection: 'row', gap: 6 },
  flag: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 10,
  },
  flagText: { fontSize: 10, fontFamily: 'Inter_600SemiBold' },
  cardDate: { fontSize: 11, fontFamily: 'Inter_400Regular' },
  modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.5)', justifyContent: 'flex-end' },
  modalContent: {
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    borderWidth: 1,
    padding: 20,
    maxHeight: '80%',
    gap: 12,
  },
  modalHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  modalTitle: { fontSize: 18, fontFamily: 'Inter_700Bold' },
  modalScroll: { maxHeight: 400 },
  infoRow: { flexDirection: 'row', justifyContent: 'space-between', paddingVertical: 8, borderBottomWidth: StyleSheet.hairlineWidth, borderBottomColor: '#E5E7EB' },
  infoLabel: { fontSize: 13, fontFamily: 'Inter_400Regular' },
  infoValue: { fontSize: 13, fontFamily: 'Inter_600SemiBold' },
  linesTitle: { fontSize: 15, fontFamily: 'Inter_700Bold', marginTop: 16, marginBottom: 8 },
  lineCard: { borderRadius: 10, borderWidth: 1, padding: 12, marginBottom: 8, gap: 6 },
  lineDesc: { fontSize: 13, fontFamily: 'Inter_500Medium' },
  lineRow: { flexDirection: 'row', justifyContent: 'space-between' },
  lineDetail: { fontSize: 12, fontFamily: 'Inter_400Regular' },
  lineTotal: { fontSize: 13, fontFamily: 'Inter_600SemiBold' },
});
