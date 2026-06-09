import type { User } from '@/types';
import { MOCK_USERS } from '@/constants/mockData';
import { saveUser, clearUser } from '@/storage/localStorage';

export async function login(email: string, password: string): Promise<User> {
  await new Promise((r) => setTimeout(r, 800));
  const found = MOCK_USERS.find((u) => u.email.toLowerCase() === email.toLowerCase());
  if (!found || password.length < 4) {
    throw new Error('Credenciales incorrectas. Verificá tu email y contraseña.');
  }
  await saveUser(found);
  return found;
}

export async function logout(): Promise<void> {
  await clearUser();
}

export function hasPermission(user: User, permission: string): boolean {
  return user.permissions.includes(permission);
}

export function canApprove(user: User): boolean {
  return ['Aprobador', 'Gerente', 'Administrador'].includes(user.role);
}

export function canViewFinancials(user: User): boolean {
  return ['Gerente', 'Administrador', 'Cuentas a Pagar', 'Comprador'].includes(user.role);
}

export function canManageSuppliers(user: User): boolean {
  return ['Gerente', 'Administrador', 'Comprador', 'Evaluador'].includes(user.role);
}
