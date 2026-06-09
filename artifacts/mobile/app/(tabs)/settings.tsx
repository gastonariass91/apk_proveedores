import React from 'react';
import {
  View, Text, StyleSheet, TouchableOpacity, ScrollView, Alert, Platform,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { router } from 'expo-router';
import { Feather } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import { useColors } from '@/hooks/useColors';
import { useAuth } from '@/context/AuthContext';

interface RowProps {
  icon: React.ComponentProps<typeof Feather>['name'];
  label: string;
  value?: string;
  onPress?: () => void;
  destructive?: boolean;
  tintColor?: string;
}

function SettingsRow({ icon, label, value, onPress, destructive, tintColor }: RowProps) {
  const colors = useColors();
  const color = destructive ? colors.rejected : (tintColor ?? colors.primary);
  return (
    <TouchableOpacity
      onPress={onPress}
      activeOpacity={onPress ? 0.7 : 1}
      style={[styles.row, { borderBottomColor: colors.border }]}
      disabled={!onPress}
    >
      <View style={[styles.rowIcon, { backgroundColor: color + '18' }]}>
        <Feather name={icon} size={17} color={color} />
      </View>
      <Text style={[styles.rowLabel, { color: destructive ? colors.rejected : colors.foreground }]}>
        {label}
      </Text>
      <View style={styles.rowRight}>
        {value && <Text style={[styles.rowValue, { color: colors.mutedForeground }]}>{value}</Text>}
        {onPress && <Feather name="chevron-right" size={15} color={colors.mutedForeground} />}
      </View>
    </TouchableOpacity>
  );
}

export default function SettingsScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { user, logout } = useAuth();
  const topInset = Platform.OS === 'web' ? 67 : insets.top;

  const handleLogout = () => {
    Alert.alert('Cerrar sesión', '¿Estás seguro que querés salir?', [
      { text: 'Cancelar', style: 'cancel' },
      {
        text: 'Salir',
        style: 'destructive',
        onPress: async () => {
          Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning);
          await logout();
          router.replace('/login');
        },
      },
    ]);
  };

  return (
    <ScrollView
      style={[styles.root, { backgroundColor: colors.background }]}
      contentContainerStyle={[styles.content, { paddingTop: topInset + 12, paddingBottom: insets.bottom + 90 }]}
      showsVerticalScrollIndicator={false}
    >
      <Text style={[styles.title, { color: colors.foreground }]}>Configuración</Text>

      {/* Profile */}
      <View style={[styles.profileCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
        <View style={[styles.avatar, { backgroundColor: colors.primary }]}>
          <Text style={styles.avatarText}>{user?.initials ?? 'U'}</Text>
        </View>
        <View style={styles.profileInfo}>
          <Text style={[styles.profileName, { color: colors.foreground }]}>{user?.name}</Text>
          <Text style={[styles.profileEmail, { color: colors.mutedForeground }]}>{user?.email}</Text>
          <View style={[styles.rolePill, { backgroundColor: colors.secondary }]}>
            <Text style={[styles.roleText, { color: colors.primary }]}>{user?.role}</Text>
          </View>
        </View>
      </View>

      {/* Account section */}
      <Text style={[styles.sectionTitle, { color: colors.mutedForeground }]}>Cuenta</Text>
      <View style={[styles.section, { backgroundColor: colors.card, borderColor: colors.border }]}>
        <SettingsRow icon="building" label="Empresa" value={user?.company} />
        <SettingsRow icon="briefcase" label="Departamento" value={user?.department} />
        <SettingsRow icon="shield" label="Rol" value={user?.role} />
        <SettingsRow icon="key" label="Permisos" value={`${user?.permissions.length ?? 0} activos`} />
      </View>

      {/* App section */}
      <Text style={[styles.sectionTitle, { color: colors.mutedForeground }]}>Aplicación</Text>
      <View style={[styles.section, { backgroundColor: colors.card, borderColor: colors.border }]}>
        <SettingsRow icon="bell" label="Notificaciones" value="Activadas" tintColor={colors.approved} />
        <SettingsRow icon="lock" label="Autenticación biométrica" value="No disponible" />
        <SettingsRow icon="globe" label="Idioma" value="Español" />
      </View>

      {/* Data section */}
      <Text style={[styles.sectionTitle, { color: colors.mutedForeground }]}>Datos</Text>
      <View style={[styles.section, { backgroundColor: colors.card, borderColor: colors.border }]}>
        <SettingsRow
          icon="trash-2"
          label="Limpiar historial del asistente"
          tintColor={colors.blocked}
          onPress={() => {
            Alert.alert('Limpiar historial', 'Se eliminará el historial de chat con el asistente.', [
              { text: 'Cancelar', style: 'cancel' },
              { text: 'Limpiar', style: 'destructive' },
            ]);
          }}
        />
      </View>

      {/* About section */}
      <Text style={[styles.sectionTitle, { color: colors.mutedForeground }]}>Acerca de</Text>
      <View style={[styles.section, { backgroundColor: colors.card, borderColor: colors.border }]}>
        <SettingsRow icon="info" label="Versión" value="1.0.0 (Beta)" />
        <SettingsRow icon="cpu" label="Modo de datos" value="Mock / Demo" />
        <SettingsRow icon="code" label="Entorno" value="Desarrollo" />
      </View>

      {/* Logout */}
      <TouchableOpacity
        style={[styles.logoutBtn, { borderColor: colors.rejected + '40', backgroundColor: colors.rejectedBg }]}
        onPress={handleLogout}
        activeOpacity={0.8}
      >
        <Feather name="log-out" size={18} color={colors.rejected} />
        <Text style={[styles.logoutText, { color: colors.rejected }]}>Cerrar sesión</Text>
      </TouchableOpacity>

      <Text style={[styles.footer, { color: colors.mutedForeground }]}>
        Intiza Mobile — Plataforma P2P Enterprise{'\n'}© 2024 Intiza. Todos los derechos reservados.
      </Text>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  content: { paddingHorizontal: 20, gap: 12 },
  title: { fontSize: 24, fontFamily: 'Inter_700Bold', marginBottom: 4 },
  profileCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
    padding: 16,
    borderRadius: 16,
    borderWidth: 1,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 2,
  },
  avatar: {
    width: 56,
    height: 56,
    borderRadius: 28,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarText: { color: '#fff', fontSize: 20, fontFamily: 'Inter_700Bold' },
  profileInfo: { flex: 1, gap: 4 },
  profileName: { fontSize: 16, fontFamily: 'Inter_700Bold' },
  profileEmail: { fontSize: 13, fontFamily: 'Inter_400Regular' },
  rolePill: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 20,
    alignSelf: 'flex-start',
    marginTop: 2,
  },
  roleText: { fontSize: 11, fontFamily: 'Inter_600SemiBold' },
  sectionTitle: {
    fontSize: 12,
    fontFamily: 'Inter_600SemiBold',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
    marginTop: 4,
  },
  section: {
    borderRadius: 16,
    borderWidth: 1,
    overflow: 'hidden',
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    paddingHorizontal: 16,
    paddingVertical: 14,
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  rowIcon: {
    width: 34,
    height: 34,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
  },
  rowLabel: { flex: 1, fontSize: 14, fontFamily: 'Inter_500Medium' },
  rowRight: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  rowValue: { fontSize: 13, fontFamily: 'Inter_400Regular' },
  logoutBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
    padding: 16,
    borderRadius: 14,
    borderWidth: 1,
    marginTop: 8,
  },
  logoutText: { fontSize: 15, fontFamily: 'Inter_600SemiBold' },
  footer: {
    fontSize: 11,
    fontFamily: 'Inter_400Regular',
    textAlign: 'center',
    lineHeight: 16,
    marginTop: 8,
  },
});
