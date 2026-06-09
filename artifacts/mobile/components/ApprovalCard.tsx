import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { Feather } from '@expo/vector-icons';
import { useColors } from '@/hooks/useColors';
import { StatusBadge, UrgencyDot } from '@/components/StatusBadge';
import type { Approval } from '@/types';

interface ApprovalCardProps {
  approval: Approval;
  onPress: () => void;
}

const TYPE_ICONS: Record<string, React.ComponentProps<typeof Feather>['name']> = {
  'Factura': 'file-text',
  'Orden de Compra': 'shopping-bag',
  'Requerimiento': 'clipboard',
  'Presupuesto': 'dollar-sign',
  'Alta de Proveedor': 'user-plus',
  'Actualización de Proveedor': 'user-check',
  'Recepción': 'package',
  'Licitación': 'award',
  'Evaluación de Proveedor': 'star',
};

export function ApprovalCard({ approval, onPress }: ApprovalCardProps) {
  const colors = useColors();
  const icon = TYPE_ICONS[approval.type] ?? 'check-circle';

  return (
    <TouchableOpacity
      onPress={onPress}
      activeOpacity={0.75}
      style={[styles.card, { backgroundColor: colors.card, borderColor: colors.border }]}
    >
      <View style={styles.row}>
        <View style={[styles.iconBox, { backgroundColor: colors.secondary }]}>
          <Feather name={icon} size={18} color={colors.primary} />
        </View>
        <View style={styles.content}>
          <View style={styles.topRow}>
            <Text style={[styles.number, { color: colors.mutedForeground }]}>{approval.number}</Text>
            <View style={styles.urgencyRow}>
              <UrgencyDot urgency={approval.urgency} />
              <Text style={[styles.urgencyLabel, {
                color: approval.urgency === 'Alta' ? colors.urgencyHigh :
                  approval.urgency === 'Media' ? colors.urgencyMed : colors.urgencyLow
              }]}>{approval.urgency}</Text>
            </View>
          </View>
          <Text style={[styles.type, { color: colors.foreground }]} numberOfLines={1}>
            {approval.type}
          </Text>
          {approval.supplier && (
            <Text style={[styles.sub, { color: colors.mutedForeground }]} numberOfLines={1}>
              {approval.supplier}
            </Text>
          )}
          {!approval.supplier && (
            <Text style={[styles.sub, { color: colors.mutedForeground }]} numberOfLines={1}>
              {approval.requester}
            </Text>
          )}
        </View>
        <Feather name="chevron-right" size={16} color={colors.mutedForeground} style={{ marginTop: 2 }} />
      </View>

      <View style={styles.footer}>
        <StatusBadge status={approval.status} size="sm" />
        <View style={styles.footerRight}>
          {approval.amount != null && (
            <Text style={[styles.amount, { color: colors.foreground }]}>
              ${approval.amount.toLocaleString('es-AR')} {approval.currency}
            </Text>
          )}
          <View style={styles.deadline}>
            <Feather name="clock" size={11} color={colors.mutedForeground} />
            <Text style={[styles.deadlineText, { color: colors.mutedForeground }]}>
              {approval.deadline}
            </Text>
          </View>
        </View>
      </View>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  card: {
    borderRadius: 16,
    borderWidth: 1,
    padding: 14,
    marginBottom: 10,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 2,
    gap: 12,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 12,
  },
  iconBox: {
    width: 40,
    height: 40,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
    flexShrink: 0,
  },
  content: {
    flex: 1,
    gap: 2,
  },
  topRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  number: {
    fontSize: 11,
    fontFamily: 'Inter_500Medium',
  },
  urgencyRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  urgencyLabel: {
    fontSize: 11,
    fontFamily: 'Inter_600SemiBold',
  },
  type: {
    fontSize: 14,
    fontFamily: 'Inter_600SemiBold',
    marginTop: 2,
  },
  sub: {
    fontSize: 12,
    fontFamily: 'Inter_400Regular',
  },
  footer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  footerRight: {
    alignItems: 'flex-end',
    gap: 2,
  },
  amount: {
    fontSize: 13,
    fontFamily: 'Inter_600SemiBold',
  },
  deadline: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
  },
  deadlineText: {
    fontSize: 11,
    fontFamily: 'Inter_400Regular',
  },
});
