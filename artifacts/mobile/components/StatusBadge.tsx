import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { useColors } from '@/hooks/useColors';
import type { StatusType, UrgencyType } from '@/types';

interface StatusBadgeProps {
  status: StatusType | string;
  size?: 'sm' | 'md';
}

export function StatusBadge({ status, size = 'md' }: StatusBadgeProps) {
  const colors = useColors();

  const getColors = () => {
    switch (status) {
      case 'Pendiente': return { bg: colors.pendingBg, text: colors.pending };
      case 'Aprobado': return { bg: colors.approvedBg, text: colors.approved };
      case 'Rechazado': return { bg: colors.rejectedBg, text: colors.rejected };
      case 'En proceso': return { bg: colors.inProcessBg, text: colors.inProcess };
      case 'Bloqueado':
      case 'Bloqueada por mismatch': return { bg: colors.blockedBg, text: colors.blocked };
      case 'Informada': return { bg: colors.muted, text: colors.mutedForeground };
      case 'Contabilizada': return { bg: colors.approvedBg, text: colors.approved };
      case 'En aprobación': return { bg: colors.inProcessBg, text: colors.inProcess };
      case 'Cerrada': return { bg: colors.muted, text: colors.mutedForeground };
      case 'Por vencer': return { bg: colors.blockedBg, text: colors.blocked };
      case 'Vigente': return { bg: colors.approvedBg, text: colors.approved };
      case 'Vencida': return { bg: colors.rejectedBg, text: colors.rejected };
      case 'Activo': return { bg: colors.approvedBg, text: colors.approved };
      case 'Bloqueado (supplier)':
      case 'Inactivo': return { bg: colors.rejectedBg, text: colors.rejected };
      case 'En homologación': return { bg: colors.pendingBg, text: colors.pending };
      case 'Match OK': return { bg: colors.approvedBg, text: colors.approved };
      default: return { bg: colors.muted, text: colors.mutedForeground };
    }
  };

  const { bg, text } = getColors();
  const isSmall = size === 'sm';

  return (
    <View style={[styles.badge, { backgroundColor: bg }, isSmall && styles.badgeSm]}>
      <Text style={[styles.text, { color: text }, isSmall && styles.textSm]} numberOfLines={1}>
        {status}
      </Text>
    </View>
  );
}

interface UrgencyDotProps {
  urgency: UrgencyType;
}

export function UrgencyDot({ urgency }: UrgencyDotProps) {
  const colors = useColors();
  const color =
    urgency === 'Alta' ? colors.urgencyHigh :
    urgency === 'Media' ? colors.urgencyMed :
    colors.urgencyLow;

  return <View style={[styles.dot, { backgroundColor: color }]} />;
}

const styles = StyleSheet.create({
  badge: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 20,
    alignSelf: 'flex-start',
  },
  badgeSm: {
    paddingHorizontal: 8,
    paddingVertical: 2,
  },
  text: {
    fontSize: 12,
    fontWeight: '600',
    fontFamily: 'Inter_600SemiBold',
  },
  textSm: {
    fontSize: 11,
  },
  dot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
});
