import React, { useEffect, useState } from 'react';
import {
  View, Text, ScrollView, StyleSheet, TouchableOpacity,
  Alert, TextInput, Modal, ActivityIndicator, Platform,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useLocalSearchParams, router } from 'expo-router';
import { Feather } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import { useColors } from '@/hooks/useColors';
import { useAuth } from '@/context/AuthContext';
import { StatusBadge, UrgencyDot } from '@/components/StatusBadge';
import { getApprovalById, approveItem, rejectItem, requestClarification } from '@/services/mockApi';
import { getAISummary } from '@/services/mcpClient';
import { canApprove } from '@/services/authService';
import type { Approval } from '@/types';

type ActionType = 'reject' | 'clarify' | null;

export default function ApprovalDetailScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { id } = useLocalSearchParams<{ id: string }>();
  const { user } = useAuth();
  const [approval, setApproval] = useState<Approval | null>(null);
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState(false);
  const [actionDone, setActionDone] = useState<string | null>(null);
  const [actionModal, setActionModal] = useState<ActionType>(null);
  const [reason, setReason] = useState('');
  const [aiSummary, setAiSummary] = useState<string | null>(null);
  const [aiLoading, setAiLoading] = useState(false);
  const topInset = Platform.OS === 'web' ? 67 : insets.top;

  useEffect(() => {
    getApprovalById(id!).then((a) => { setApproval(a); setLoading(false); });
  }, [id]);

  const handleApprove = () => {
    Alert.alert('Confirmar aprobación', `¿Aprobás ${approval?.type} ${approval?.number}?`, [
      { text: 'Cancelar', style: 'cancel' },
      {
        text: 'Aprobar',
        onPress: async () => {
          setActionLoading(true);
          Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
          await approveItem(id!);
          setActionDone('Aprobado');
          setActionLoading(false);
        },
      },
    ]);
  };

  const handleAction = async () => {
    if (!reason.trim()) {
      Alert.alert('Motivo requerido', 'Debés indicar un motivo para continuar.');
      return;
    }
    setActionLoading(true);
    setActionModal(null);
    Haptics.notificationAsync(
      actionModal === 'reject'
        ? Haptics.NotificationFeedbackType.Error
        : Haptics.NotificationFeedbackType.Warning
    );
    if (actionModal === 'reject') {
      await rejectItem(id!, reason);
      setActionDone('Rechazado');
    } else {
      await requestClarification(id!, reason);
      setActionDone('Aclaración solicitada');
    }
    setReason('');
    setActionLoading(false);
  };

  const loadAiSummary = async () => {
    setAiLoading(true);
    const s = await getAISummary('approval', id!);
    setAiSummary(s);
    setAiLoading(false);
  };

  const renderMarkdown = (text: string) => {
    return text.split('\n').map((line, i) => {
      const parts = line.split(/(\*\*[^*]+\*\*)/g);
      return (
        <Text key={i} style={[styles.aiLine, { color: colors.foreground }]}>
          {parts.map((part, j) => {
            if (part.startsWith('**') && part.endsWith('**')) {
              return <Text key={j} style={{ fontFamily: 'Inter_700Bold' }}>{part.slice(2, -2)}</Text>;
            }
            return <Text key={j}>{part}</Text>;
          })}
          {'\n'}
        </Text>
      );
    });
  };

  if (loading) {
    return (
      <View style={[styles.center, { backgroundColor: colors.background }]}>
        <ActivityIndicator color={colors.primary} />
      </View>
    );
  }

  if (!approval) {
    return (
      <View style={[styles.center, { backgroundColor: colors.background }]}>
        <Text style={[styles.notFound, { color: colors.mutedForeground }]}>Aprobación no encontrada</Text>
      </View>
    );
  }

  const userCanApprove = user ? canApprove(user) : false;
  const alreadyActed = actionDone !== null;

  return (
    <>
      <ScrollView
        style={[styles.root, { backgroundColor: colors.background }]}
        contentContainerStyle={[styles.content, { paddingTop: topInset + 8, paddingBottom: insets.bottom + 120 }]}
        showsVerticalScrollIndicator={false}
      >
        {/* Back */}
        <TouchableOpacity style={styles.backBtn} onPress={() => router.back()}>
          <Feather name="arrow-left" size={20} color={colors.primary} />
          <Text style={[styles.backText, { color: colors.primary }]}>Aprobaciones</Text>
        </TouchableOpacity>

        {/* Header */}
        <View style={[styles.card, { backgroundColor: colors.card, borderColor: colors.border }]}>
          <View style={styles.typeRow}>
            <Text style={[styles.type, { color: colors.mutedForeground }]}>{approval.type}</Text>
            <UrgencyDot urgency={approval.urgency} />
            <Text style={[styles.urgencyText, {
              color: approval.urgency === 'Alta' ? colors.urgencyHigh :
                approval.urgency === 'Media' ? colors.urgencyMed : colors.urgencyLow
            }]}>{approval.urgency}</Text>
          </View>
          <Text style={[styles.number, { color: colors.foreground }]}>{approval.number}</Text>
          <View style={styles.statusRow}>
            <StatusBadge status={actionDone ?? approval.status} />
            <Text style={[styles.date, { color: colors.mutedForeground }]}>📅 {approval.date}</Text>
          </View>
        </View>

        {/* Details */}
        <View style={[styles.card, { backgroundColor: colors.card, borderColor: colors.border }]}>
          <Text style={[styles.cardTitle, { color: colors.foreground }]}>Datos</Text>
          <InfoRow label="Solicitante" value={approval.requester} />
          {approval.supplier && <InfoRow label="Proveedor" value={approval.supplier} />}
          {approval.costCenter && <InfoRow label="Centro de costo" value={approval.costCenter} />}
          {approval.amount != null && (
            <InfoRow label="Monto" value={`$${approval.amount.toLocaleString('es-AR')} ${approval.currency}`} bold />
          )}
          <InfoRow label="Vencimiento" value={approval.deadline} />
          <View style={styles.descriptionWrap}>
            <Text style={[styles.infoLabel, { color: colors.mutedForeground }]}>Descripción</Text>
            <Text style={[styles.description, { color: colors.foreground }]}>{approval.description}</Text>
          </View>
        </View>

        {/* AI Summary */}
        <TouchableOpacity
          style={[styles.aiBtn, { backgroundColor: colors.secondary, borderColor: colors.primary + '30' }]}
          onPress={loadAiSummary}
          disabled={aiLoading}
          activeOpacity={0.75}
        >
          {aiLoading ? (
            <ActivityIndicator size="small" color={colors.primary} />
          ) : (
            <Feather name="cpu" size={16} color={colors.primary} />
          )}
          <Text style={[styles.aiBtnText, { color: colors.primary }]}>
            {aiLoading ? 'Analizando con IA...' : 'Resumir con IA'}
          </Text>
        </TouchableOpacity>

        {aiSummary && (
          <View style={[styles.card, { backgroundColor: colors.secondary, borderColor: colors.primary + '30' }]}>
            <View style={styles.aiHeader}>
              <Feather name="cpu" size={14} color={colors.primary} />
              <Text style={[styles.aiTitle, { color: colors.primary }]}>Análisis del Asistente</Text>
            </View>
            <View>{renderMarkdown(aiSummary)}</View>
          </View>
        )}

        {/* Attachments */}
        {approval.attachments.length > 0 && (
          <View style={[styles.card, { backgroundColor: colors.card, borderColor: colors.border }]}>
            <Text style={[styles.cardTitle, { color: colors.foreground }]}>Adjuntos</Text>
            {approval.attachments.map((att) => (
              <View key={att.id} style={[styles.attachRow, { borderColor: colors.border }]}>
                <View style={[styles.attachIcon, { backgroundColor: colors.secondary }]}>
                  <Feather name="file" size={14} color={colors.primary} />
                </View>
                <View style={styles.attachInfo}>
                  <Text style={[styles.attachName, { color: colors.foreground }]}>{att.name}</Text>
                  <Text style={[styles.attachSize, { color: colors.mutedForeground }]}>{att.type} · {att.size}</Text>
                </View>
                <Feather name="download" size={16} color={colors.mutedForeground} />
              </View>
            ))}
          </View>
        )}

        {/* Workflow */}
        <View style={[styles.card, { backgroundColor: colors.card, borderColor: colors.border }]}>
          <Text style={[styles.cardTitle, { color: colors.foreground }]}>Historial del workflow</Text>
          {approval.workflowHistory.map((step, i) => (
            <View key={step.id} style={styles.workflowStep}>
              <View style={styles.workflowLeft}>
                <View style={[styles.workflowDot, { backgroundColor: step.status === 'Aprobado' ? colors.approved : step.status === 'Pendiente' ? colors.pending : colors.inProcess }]} />
                {i < approval.workflowHistory.length - 1 && (
                  <View style={[styles.workflowLine, { backgroundColor: colors.border }]} />
                )}
              </View>
              <View style={styles.workflowContent}>
                <Text style={[styles.workflowActor, { color: colors.foreground }]}>{step.actor}</Text>
                <Text style={[styles.workflowAction, { color: colors.mutedForeground }]}>{step.action}</Text>
                <Text style={[styles.workflowDate, { color: colors.mutedForeground }]}>{step.date}</Text>
                {step.comment && (
                  <Text style={[styles.workflowComment, { color: colors.mutedForeground }]}>"{step.comment}"</Text>
                )}
              </View>
            </View>
          ))}
        </View>

        {/* Comments */}
        {approval.comments.length > 0 && (
          <View style={[styles.card, { backgroundColor: colors.card, borderColor: colors.border }]}>
            <Text style={[styles.cardTitle, { color: colors.foreground }]}>Comentarios</Text>
            {approval.comments.map((c) => (
              <View key={c.id} style={[styles.commentCard, { backgroundColor: colors.muted, borderColor: colors.border }]}>
                <Text style={[styles.commentAuthor, { color: colors.foreground }]}>{c.author}</Text>
                <Text style={[styles.commentText, { color: colors.foreground }]}>{c.text}</Text>
                <Text style={[styles.commentDate, { color: colors.mutedForeground }]}>{c.date}</Text>
              </View>
            ))}
          </View>
        )}
      </ScrollView>

      {/* Action bar */}
      {userCanApprove && !alreadyActed && (
        <View style={[styles.actionBar, { backgroundColor: colors.background, borderTopColor: colors.border, paddingBottom: Math.max(insets.bottom, 16) }]}>
          {actionLoading ? (
            <View style={styles.loadingRow}>
              <ActivityIndicator color={colors.primary} />
              <Text style={[styles.loadingText, { color: colors.mutedForeground }]}>Procesando...</Text>
            </View>
          ) : (
            <>
              <TouchableOpacity
                style={[styles.actionBtn, { backgroundColor: colors.rejectedBg, borderColor: colors.rejected }]}
                onPress={() => setActionModal('reject')}
              >
                <Feather name="x" size={16} color={colors.rejected} />
                <Text style={[styles.actionBtnText, { color: colors.rejected }]}>Rechazar</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.actionBtn, { backgroundColor: colors.pendingBg, borderColor: colors.pending }]}
                onPress={() => setActionModal('clarify')}
              >
                <Feather name="message-circle" size={16} color={colors.pending} />
                <Text style={[styles.actionBtnText, { color: colors.pending }]}>Aclaración</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.actionBtn, styles.approveBtn, { backgroundColor: colors.primary }]}
                onPress={handleApprove}
              >
                <Feather name="check" size={16} color="#fff" />
                <Text style={[styles.actionBtnText, { color: '#fff' }]}>Aprobar</Text>
              </TouchableOpacity>
            </>
          )}
        </View>
      )}

      {alreadyActed && (
        <View style={[styles.actionBar, { backgroundColor: colors.approvedBg, borderTopColor: colors.approved + '40', paddingBottom: Math.max(insets.bottom, 16) }]}>
          <Feather name="check-circle" size={18} color={colors.approved} />
          <Text style={[styles.doneText, { color: colors.approved }]}>{actionDone} correctamente</Text>
        </View>
      )}

      {/* Action Modal */}
      <Modal visible={actionModal !== null} transparent animationType="slide">
        <View style={styles.modalOverlay}>
          <View style={[styles.modalContent, { backgroundColor: colors.card, borderColor: colors.border }]}>
            <Text style={[styles.modalTitle, { color: colors.foreground }]}>
              {actionModal === 'reject' ? 'Motivo del rechazo' : 'Motivo de aclaración'}
            </Text>
            <TextInput
              style={[styles.modalInput, { backgroundColor: colors.muted, color: colors.foreground, borderColor: colors.border }]}
              value={reason}
              onChangeText={setReason}
              placeholder="Indicá el motivo..."
              placeholderTextColor={colors.mutedForeground}
              multiline
              numberOfLines={4}
              autoFocus
            />
            <View style={styles.modalBtns}>
              <TouchableOpacity
                style={[styles.modalBtn, { backgroundColor: colors.muted }]}
                onPress={() => { setActionModal(null); setReason(''); }}
              >
                <Text style={[styles.modalBtnText, { color: colors.mutedForeground }]}>Cancelar</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.modalBtn, { backgroundColor: actionModal === 'reject' ? colors.rejected : colors.pending }]}
                onPress={handleAction}
              >
                <Text style={[styles.modalBtnText, { color: '#fff' }]}>Confirmar</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </>
  );
}

function InfoRow({ label, value, bold }: { label: string; value: string; bold?: boolean }) {
  const colors = useColors();
  return (
    <View style={styles.infoRow}>
      <Text style={[styles.infoLabel, { color: colors.mutedForeground }]}>{label}</Text>
      <Text style={[styles.infoValue, { color: colors.foreground }, bold && styles.bold]}>{value}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  notFound: { fontSize: 16, fontFamily: 'Inter_400Regular' },
  content: { paddingHorizontal: 20, gap: 12 },
  backBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginBottom: 4,
  },
  backText: { fontSize: 15, fontFamily: 'Inter_500Medium' },
  card: {
    borderRadius: 16,
    borderWidth: 1,
    padding: 16,
    gap: 10,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 2,
  },
  typeRow: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  type: { fontSize: 13, fontFamily: 'Inter_500Medium' },
  urgencyText: { fontSize: 12, fontFamily: 'Inter_600SemiBold' },
  number: { fontSize: 22, fontFamily: 'Inter_700Bold' },
  statusRow: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  date: { fontSize: 12, fontFamily: 'Inter_400Regular' },
  cardTitle: { fontSize: 15, fontFamily: 'Inter_700Bold', marginBottom: 4 },
  infoRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', gap: 16 },
  infoLabel: { fontSize: 13, fontFamily: 'Inter_400Regular', flex: 1 },
  infoValue: { fontSize: 13, fontFamily: 'Inter_500Medium', flex: 2, textAlign: 'right' },
  bold: { fontFamily: 'Inter_700Bold' },
  descriptionWrap: { gap: 4 },
  description: { fontSize: 14, fontFamily: 'Inter_400Regular', lineHeight: 20 },
  aiBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    padding: 14,
    borderRadius: 14,
    borderWidth: 1,
    justifyContent: 'center',
  },
  aiBtnText: { fontSize: 14, fontFamily: 'Inter_600SemiBold' },
  aiHeader: { flexDirection: 'row', alignItems: 'center', gap: 6, marginBottom: 4 },
  aiTitle: { fontSize: 13, fontFamily: 'Inter_600SemiBold' },
  aiLine: { fontSize: 13, fontFamily: 'Inter_400Regular', lineHeight: 20 },
  attachRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingVertical: 8,
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  attachIcon: {
    width: 34,
    height: 34,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
  },
  attachInfo: { flex: 1, gap: 2 },
  attachName: { fontSize: 13, fontFamily: 'Inter_500Medium' },
  attachSize: { fontSize: 11, fontFamily: 'Inter_400Regular' },
  workflowStep: { flexDirection: 'row', gap: 12, paddingBottom: 8 },
  workflowLeft: { alignItems: 'center', width: 16 },
  workflowDot: { width: 12, height: 12, borderRadius: 6 },
  workflowLine: { width: 2, flex: 1, marginTop: 4 },
  workflowContent: { flex: 1, gap: 2, paddingBottom: 12 },
  workflowActor: { fontSize: 13, fontFamily: 'Inter_600SemiBold' },
  workflowAction: { fontSize: 12, fontFamily: 'Inter_400Regular' },
  workflowDate: { fontSize: 11, fontFamily: 'Inter_400Regular' },
  workflowComment: { fontSize: 11, fontFamily: 'Inter_400Regular', fontStyle: 'italic', marginTop: 4 },
  commentCard: { borderRadius: 10, borderWidth: 1, padding: 12, gap: 4 },
  commentAuthor: { fontSize: 13, fontFamily: 'Inter_600SemiBold' },
  commentText: { fontSize: 13, fontFamily: 'Inter_400Regular', lineHeight: 18 },
  commentDate: { fontSize: 11, fontFamily: 'Inter_400Regular' },
  actionBar: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingHorizontal: 20,
    paddingTop: 12,
    borderTopWidth: 1,
  },
  actionBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingVertical: 12,
    borderRadius: 12,
    borderWidth: 1,
  },
  approveBtn: { flex: 1.4, borderWidth: 0 },
  actionBtnText: { fontSize: 14, fontFamily: 'Inter_600SemiBold' },
  loadingRow: { flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 10 },
  loadingText: { fontSize: 14, fontFamily: 'Inter_400Regular' },
  doneText: { fontSize: 15, fontFamily: 'Inter_600SemiBold' },
  modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.5)', justifyContent: 'flex-end' },
  modalContent: {
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    borderWidth: 1,
    padding: 24,
    gap: 16,
  },
  modalTitle: { fontSize: 18, fontFamily: 'Inter_700Bold' },
  modalInput: {
    borderRadius: 12,
    borderWidth: 1,
    padding: 14,
    fontSize: 14,
    fontFamily: 'Inter_400Regular',
    minHeight: 100,
    textAlignVertical: 'top',
  },
  modalBtns: { flexDirection: 'row', gap: 10 },
  modalBtn: {
    flex: 1,
    padding: 14,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  modalBtnText: { fontSize: 15, fontFamily: 'Inter_600SemiBold' },
});
