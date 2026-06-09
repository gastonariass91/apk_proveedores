import React, { useState, useRef, useEffect } from 'react';
import {
  View, Text, FlatList, StyleSheet, TouchableOpacity,
  TextInput, Platform, ActivityIndicator,
} from 'react-native';
import { KeyboardAvoidingView } from 'react-native-keyboard-controller';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Feather } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import { useColors } from '@/hooks/useColors';
import { ChatBubble, TypingIndicator } from '@/components/ChatBubble';
import { askAssistant } from '@/services/mcpClient';
import { saveChatHistory, loadChatHistory, clearChatHistory } from '@/storage/localStorage';
import type { ChatMessage } from '@/types';
import { MOCK_CHAT_SUGGESTIONS } from '@/constants/mockData';

const generateId = () => Date.now().toString() + Math.random().toString(36).substring(2, 7);
const formatTime = (d: Date) =>
  d.toLocaleTimeString('es-AR', { hour: '2-digit', minute: '2-digit' });

const WELCOME: ChatMessage = {
  id: 'welcome',
  role: 'assistant',
  content: '¡Hola! Soy el **Asistente Intiza** — tu copiloto para gestión P2P.\n\nPuedo ayudarte con aprobaciones, facturas, contratos, proveedores y más. ¿Qué necesitás?',
  timestamp: formatTime(new Date()),
};

export default function AssistantScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const [messages, setMessages] = useState<ChatMessage[]>([WELCOME]);
  const [input, setInput] = useState('');
  const [typing, setTyping] = useState(false);
  const listRef = useRef<FlatList>(null);
  const topInset = Platform.OS === 'web' ? 67 : insets.top;

  useEffect(() => {
    loadChatHistory().then((history) => {
      if ((history as ChatMessage[]).length > 0) {
        setMessages([WELCOME, ...(history as ChatMessage[])]);
      }
    });
  }, []);

  const send = async (text?: string) => {
    const content = (text ?? input).trim();
    if (!content || typing) return;
    setInput('');
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);

    const userMsg: ChatMessage = {
      id: generateId(),
      role: 'user',
      content,
      timestamp: formatTime(new Date()),
    };
    const newMessages = [...messages, userMsg];
    setMessages(newMessages);
    setTyping(true);

    try {
      const response = await askAssistant(content);
      const botMsg: ChatMessage = {
        id: generateId(),
        role: 'assistant',
        content: response,
        timestamp: formatTime(new Date()),
      };
      const finalMessages = [...newMessages, botMsg];
      setMessages(finalMessages);
      await saveChatHistory(finalMessages.filter((m) => m.id !== 'welcome'));
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    } catch {
      const errMsg: ChatMessage = {
        id: generateId(),
        role: 'assistant',
        content: 'No pude procesar tu consulta. Intentá de nuevo.',
        timestamp: formatTime(new Date()),
      };
      setMessages([...newMessages, errMsg]);
    } finally {
      setTyping(false);
    }
  };

  const clearChat = async () => {
    setMessages([WELCOME]);
    await clearChatHistory();
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
  };

  const inverted = [...messages].reverse();

  return (
    <KeyboardAvoidingView
      style={[styles.root, { backgroundColor: colors.background }]}
      behavior="padding"
      keyboardVerticalOffset={0}
    >
      {/* Header */}
      <View style={[styles.header, { paddingTop: topInset + 12, backgroundColor: colors.background, borderBottomColor: colors.border }]}>
        <View style={styles.headerLeft}>
          <View style={[styles.botAvatar, { backgroundColor: colors.primary }]}>
            <Text style={styles.botAvatarText}>I</Text>
          </View>
          <View>
            <Text style={[styles.title, { color: colors.foreground }]}>Asistente Intiza</Text>
            <View style={styles.onlineRow}>
              <View style={[styles.onlineDot, { backgroundColor: colors.approved }]} />
              <Text style={[styles.onlineText, { color: colors.mutedForeground }]}>En línea</Text>
            </View>
          </View>
        </View>
        <TouchableOpacity onPress={clearChat} style={styles.clearBtn}>
          <Feather name="trash-2" size={18} color={colors.mutedForeground} />
        </TouchableOpacity>
      </View>

      {/* Chat list (inverted) */}
      <FlatList
        ref={listRef}
        data={inverted}
        keyExtractor={(m) => m.id}
        inverted
        scrollEnabled={!!inverted.length}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={[styles.chatContent, { paddingBottom: 8 }]}
        ListHeaderComponent={typing ? <TypingIndicator /> : null}
        renderItem={({ item }) => <ChatBubble message={item} />}
        keyboardDismissMode="interactive"
        keyboardShouldPersistTaps="handled"
      />

      {/* Suggestions */}
      {messages.length <= 1 && (
        <FlatList
          horizontal
          data={MOCK_CHAT_SUGGESTIONS}
          keyExtractor={(s) => s}
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.suggestions}
          renderItem={({ item }) => (
            <TouchableOpacity
              style={[styles.suggestion, { backgroundColor: colors.secondary, borderColor: colors.border }]}
              onPress={() => send(item)}
              activeOpacity={0.75}
            >
              <Text style={[styles.suggestionText, { color: colors.primary }]}>{item}</Text>
            </TouchableOpacity>
          )}
        />
      )}

      {/* Input */}
      <View style={[styles.inputArea, { backgroundColor: colors.background, borderTopColor: colors.border, paddingBottom: Math.max(insets.bottom, 16) }]}>
        <View style={[styles.inputBox, { backgroundColor: colors.muted, borderColor: colors.border }]}>
          <TextInput
            style={[styles.input, { color: colors.foreground }]}
            value={input}
            onChangeText={setInput}
            placeholder="Preguntale a Intiza..."
            placeholderTextColor={colors.mutedForeground}
            multiline
            maxLength={500}
            returnKeyType="send"
            onSubmitEditing={() => send()}
          />
          <TouchableOpacity
            onPress={() => send()}
            disabled={!input.trim() || typing}
            style={[styles.sendBtn, { backgroundColor: input.trim() && !typing ? colors.primary : colors.muted }]}
          >
            {typing ? (
              <ActivityIndicator size="small" color={colors.mutedForeground} />
            ) : (
              <Feather name="send" size={16} color={input.trim() ? '#fff' : colors.mutedForeground} />
            )}
          </TouchableOpacity>
        </View>
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingBottom: 12,
    borderBottomWidth: 1,
  },
  headerLeft: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  botAvatar: {
    width: 38,
    height: 38,
    borderRadius: 19,
    alignItems: 'center',
    justifyContent: 'center',
  },
  botAvatarText: { color: '#fff', fontSize: 18, fontFamily: 'Inter_700Bold' },
  title: { fontSize: 16, fontFamily: 'Inter_700Bold' },
  onlineRow: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  onlineDot: { width: 7, height: 7, borderRadius: 4 },
  onlineText: { fontSize: 12, fontFamily: 'Inter_400Regular' },
  clearBtn: { padding: 8 },
  chatContent: { paddingTop: 16, gap: 4 },
  suggestions: { paddingHorizontal: 16, paddingBottom: 8, gap: 8 },
  suggestion: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 20,
    borderWidth: 1,
  },
  suggestionText: { fontSize: 13, fontFamily: 'Inter_500Medium' },
  inputArea: {
    paddingTop: 10,
    paddingHorizontal: 16,
    borderTopWidth: 1,
  },
  inputBox: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    borderRadius: 24,
    borderWidth: 1,
    paddingLeft: 16,
    paddingRight: 6,
    paddingVertical: 6,
    gap: 8,
  },
  input: {
    flex: 1,
    fontSize: 15,
    fontFamily: 'Inter_400Regular',
    maxHeight: 100,
    paddingTop: 4,
    paddingBottom: 4,
  },
  sendBtn: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
    flexShrink: 0,
  },
});
