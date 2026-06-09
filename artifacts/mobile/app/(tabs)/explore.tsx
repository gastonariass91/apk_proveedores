import React, { useState } from 'react';
import {
  View, Text, StyleSheet, TouchableOpacity, TextInput,
  ScrollView, FlatList, Platform,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { router } from 'expo-router';
import { Feather } from '@expo/vector-icons';
import { useColors } from '@/hooks/useColors';
import { StatusBadge } from '@/components/StatusBadge';
import { EmptyState } from '@/components/EmptyState';
import { search as searchAll } from '@/services/mockApi';

const SECTIONS = [
  { id: 'approvals', label: 'Aprobaciones', icon: 'check-circle' as const },
  { id: 'purchaseOrders', label: 'Órdenes de Compra', icon: 'shopping-bag' as const },
  { id: 'invoices', label: 'Facturas', icon: 'file-text' as const },
  { id: 'suppliers', label: 'Proveedores', icon: 'users' as const },
];

export default function ExploreScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<any>(null);
  const [loading, setLoading] = useState(false);
  const topInset = Platform.OS === 'web' ? 67 : insets.top;

  const handleSearch = async (text: string) => {
    setQuery(text);
    if (text.length < 2) { setResults(null); return; }
    setLoading(true);
    const r = await searchAll(text);
    setResults(r);
    setLoading(false);
  };

  const hasResults = results && (
    results.approvals.length + results.purchaseOrders.length +
    results.invoices.length + results.suppliers.length > 0
  );

  return (
    <View style={[styles.root, { backgroundColor: colors.background }]}>
      <View style={[styles.header, { paddingTop: topInset + 12, backgroundColor: colors.background, borderBottomColor: colors.border }]}>
        <Text style={[styles.title, { color: colors.foreground }]}>Explorar</Text>
      </View>

      <View style={[styles.searchWrap, { backgroundColor: colors.background }]}>
        <View style={[styles.searchBox, { backgroundColor: colors.muted, borderColor: colors.border }]}>
          <Feather name="search" size={16} color={colors.mutedForeground} />
          <TextInput
            style={[styles.searchInput, { color: colors.foreground }]}
            value={query}
            onChangeText={handleSearch}
            placeholder="Buscar OC, factura, proveedor..."
            placeholderTextColor={colors.mutedForeground}
            autoCapitalize="none"
          />
          {query.length > 0 && (
            <TouchableOpacity onPress={() => { setQuery(''); setResults(null); }}>
              <Feather name="x" size={14} color={colors.mutedForeground} />
            </TouchableOpacity>
          )}
        </View>
      </View>

      {!query ? (
        <ScrollView
          contentContainerStyle={[styles.landingContent, { paddingBottom: insets.bottom + 90 }]}
          showsVerticalScrollIndicator={false}
        >
          <Text style={[styles.sectionLabel, { color: colors.mutedForeground }]}>Categorías</Text>
          <View style={styles.categoryGrid}>
            {[
              { label: 'Órdenes de Compra', icon: 'shopping-bag' as const, route: '/purchase-orders', color: colors.inProcess },
              { label: 'Facturas', icon: 'file-text' as const, route: '/invoices', color: colors.blocked },
              { label: 'Proveedores', icon: 'users' as const, route: '/suppliers', color: colors.approved },
              { label: 'Contratos', icon: 'paperclip' as const, route: '/contracts', color: colors.primary },
              { label: 'Requerimientos', icon: 'clipboard' as const, route: '/requirements', color: '#8B5CF6' },
              { label: 'Aprobaciones', icon: 'check-circle' as const, route: '/(tabs)/approvals', color: colors.pending },
            ].map((item) => (
              <TouchableOpacity
                key={item.label}
                style={[styles.categoryCard, { backgroundColor: colors.card, borderColor: colors.border }]}
                onPress={() => router.push(item.route as any)}
                activeOpacity={0.75}
              >
                <View style={[styles.categoryIcon, { backgroundColor: item.color + '18' }]}>
                  <Feather name={item.icon} size={24} color={item.color} />
                </View>
                <Text style={[styles.categoryLabel, { color: colors.foreground }]}>{item.label}</Text>
              </TouchableOpacity>
            ))}
          </View>
        </ScrollView>
      ) : loading ? (
        <View style={styles.loadingWrap}>
          <Text style={[styles.loadingText, { color: colors.mutedForeground }]}>Buscando...</Text>
        </View>
      ) : hasResults ? (
        <ScrollView
          contentContainerStyle={[styles.resultsContent, { paddingBottom: insets.bottom + 90 }]}
          showsVerticalScrollIndicator={false}
        >
          {results.suppliers.length > 0 && (
            <View style={styles.resultSection}>
              <Text style={[styles.resultSectionTitle, { color: colors.mutedForeground }]}>Proveedores</Text>
              {results.suppliers.map((s: any) => (
                <TouchableOpacity
                  key={s.id}
                  style={[styles.resultCard, { backgroundColor: colors.card, borderColor: colors.border }]}
                  onPress={() => router.push('/suppliers')}
                  activeOpacity={0.75}
                >
                  <Feather name="users" size={16} color={colors.primary} />
                  <View style={styles.resultContent}>
                    <Text style={[styles.resultTitle, { color: colors.foreground }]}>{s.name}</Text>
                    <Text style={[styles.resultSub, { color: colors.mutedForeground }]}>{s.taxId} · {s.category}</Text>
                  </View>
                  <StatusBadge status={s.status} size="sm" />
                </TouchableOpacity>
              ))}
            </View>
          )}
          {results.purchaseOrders.length > 0 && (
            <View style={styles.resultSection}>
              <Text style={[styles.resultSectionTitle, { color: colors.mutedForeground }]}>Órdenes de Compra</Text>
              {results.purchaseOrders.map((po: any) => (
                <TouchableOpacity
                  key={po.id}
                  style={[styles.resultCard, { backgroundColor: colors.card, borderColor: colors.border }]}
                  onPress={() => router.push('/purchase-orders')}
                  activeOpacity={0.75}
                >
                  <Feather name="shopping-bag" size={16} color={colors.inProcess} />
                  <View style={styles.resultContent}>
                    <Text style={[styles.resultTitle, { color: colors.foreground }]}>{po.number}</Text>
                    <Text style={[styles.resultSub, { color: colors.mutedForeground }]}>{po.supplier}</Text>
                  </View>
                  <StatusBadge status={po.status} size="sm" />
                </TouchableOpacity>
              ))}
            </View>
          )}
          {results.invoices.length > 0 && (
            <View style={styles.resultSection}>
              <Text style={[styles.resultSectionTitle, { color: colors.mutedForeground }]}>Facturas</Text>
              {results.invoices.map((inv: any) => (
                <TouchableOpacity
                  key={inv.id}
                  style={[styles.resultCard, { backgroundColor: colors.card, borderColor: colors.border }]}
                  onPress={() => router.push('/invoices')}
                  activeOpacity={0.75}
                >
                  <Feather name="file-text" size={16} color={colors.blocked} />
                  <View style={styles.resultContent}>
                    <Text style={[styles.resultTitle, { color: colors.foreground }]}>{inv.number}</Text>
                    <Text style={[styles.resultSub, { color: colors.mutedForeground }]}>{inv.supplier}</Text>
                  </View>
                  <StatusBadge status={inv.status} size="sm" />
                </TouchableOpacity>
              ))}
            </View>
          )}
          {results.approvals.length > 0 && (
            <View style={styles.resultSection}>
              <Text style={[styles.resultSectionTitle, { color: colors.mutedForeground }]}>Aprobaciones</Text>
              {results.approvals.map((a: any) => (
                <TouchableOpacity
                  key={a.id}
                  style={[styles.resultCard, { backgroundColor: colors.card, borderColor: colors.border }]}
                  onPress={() => router.push(`/approval-detail/${a.id}` as any)}
                  activeOpacity={0.75}
                >
                  <Feather name="check-circle" size={16} color={colors.primary} />
                  <View style={styles.resultContent}>
                    <Text style={[styles.resultTitle, { color: colors.foreground }]}>{a.number}</Text>
                    <Text style={[styles.resultSub, { color: colors.mutedForeground }]}>{a.type}</Text>
                  </View>
                  <StatusBadge status={a.status} size="sm" />
                </TouchableOpacity>
              ))}
            </View>
          )}
        </ScrollView>
      ) : (
        <EmptyState icon="search" title="Sin resultados" subtitle={`No encontramos nada para "${query}"`} />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  header: {
    paddingHorizontal: 20,
    paddingBottom: 12,
    borderBottomWidth: 1,
  },
  title: { fontSize: 24, fontFamily: 'Inter_700Bold' },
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
  landingContent: { paddingHorizontal: 20, paddingTop: 8, gap: 12 },
  sectionLabel: { fontSize: 13, fontFamily: 'Inter_500Medium', textTransform: 'uppercase', letterSpacing: 0.5 },
  categoryGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  categoryCard: {
    width: '47%',
    padding: 16,
    borderRadius: 16,
    borderWidth: 1,
    gap: 10,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.04,
    shadowRadius: 4,
    elevation: 1,
  },
  categoryIcon: {
    width: 48,
    height: 48,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  categoryLabel: { fontSize: 14, fontFamily: 'Inter_600SemiBold', lineHeight: 18 },
  loadingWrap: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  loadingText: { fontSize: 15, fontFamily: 'Inter_400Regular' },
  resultsContent: { paddingHorizontal: 20, paddingTop: 4, gap: 20 },
  resultSection: { gap: 8 },
  resultSectionTitle: { fontSize: 12, fontFamily: 'Inter_600SemiBold', textTransform: 'uppercase', letterSpacing: 0.5 },
  resultCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    padding: 14,
    borderRadius: 12,
    borderWidth: 1,
  },
  resultContent: { flex: 1, gap: 2 },
  resultTitle: { fontSize: 14, fontFamily: 'Inter_600SemiBold' },
  resultSub: { fontSize: 12, fontFamily: 'Inter_400Regular' },
});
