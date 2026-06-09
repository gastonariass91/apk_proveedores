import AsyncStorage from '@react-native-async-storage/async-storage';

const KEYS = {
  USER: '@intiza/user',
  CHAT_HISTORY: '@intiza/chat',
  NOTIFICATIONS: '@intiza/notifications',
  APPROVALS: '@intiza/approvals',
};

export async function saveUser(user: object): Promise<void> {
  await AsyncStorage.setItem(KEYS.USER, JSON.stringify(user));
}

export async function loadUser(): Promise<object | null> {
  const data = await AsyncStorage.getItem(KEYS.USER);
  return data ? JSON.parse(data) : null;
}

export async function clearUser(): Promise<void> {
  await AsyncStorage.removeItem(KEYS.USER);
}

export async function saveChatHistory(messages: object[]): Promise<void> {
  await AsyncStorage.setItem(KEYS.CHAT_HISTORY, JSON.stringify(messages));
}

export async function loadChatHistory(): Promise<object[]> {
  const data = await AsyncStorage.getItem(KEYS.CHAT_HISTORY);
  return data ? JSON.parse(data) : [];
}

export async function clearChatHistory(): Promise<void> {
  await AsyncStorage.removeItem(KEYS.CHAT_HISTORY);
}

export async function saveApprovalAction(approvalId: string, action: object): Promise<void> {
  const key = `${KEYS.APPROVALS}/${approvalId}`;
  await AsyncStorage.setItem(key, JSON.stringify(action));
}

export async function loadApprovalAction(approvalId: string): Promise<object | null> {
  const key = `${KEYS.APPROVALS}/${approvalId}`;
  const data = await AsyncStorage.getItem(key);
  return data ? JSON.parse(data) : null;
}

export async function markNotificationRead(notifId: string): Promise<void> {
  const key = `${KEYS.NOTIFICATIONS}/${notifId}`;
  await AsyncStorage.setItem(key, 'read');
}
