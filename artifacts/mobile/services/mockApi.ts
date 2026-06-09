import type {
  Approval,
  PurchaseOrder,
  Invoice,
  Supplier,
  Contract,
  Requirement,
  AppNotification,
  DashboardMetrics,
  StatusType,
} from '@/types';
import {
  MOCK_APPROVALS,
  MOCK_PURCHASE_ORDERS,
  MOCK_INVOICES,
  MOCK_SUPPLIERS,
  MOCK_CONTRACTS,
  MOCK_REQUIREMENTS,
  MOCK_NOTIFICATIONS,
  MOCK_METRICS,
} from '@/constants/mockData';
import { saveApprovalAction } from '@/storage/localStorage';

const delay = (ms = 600) => new Promise((r) => setTimeout(r, ms));

// Approvals
export async function getApprovals(): Promise<Approval[]> {
  await delay();
  return [...MOCK_APPROVALS];
}

export async function getApprovalById(id: string): Promise<Approval | null> {
  await delay(400);
  return MOCK_APPROVALS.find((a) => a.id === id) ?? null;
}

export async function approveItem(id: string, comment?: string): Promise<void> {
  await delay(800);
  await saveApprovalAction(id, { action: 'approved', comment, date: new Date().toISOString() });
}

export async function rejectItem(id: string, reason: string): Promise<void> {
  await delay(800);
  await saveApprovalAction(id, { action: 'rejected', reason, date: new Date().toISOString() });
}

export async function requestClarification(id: string, reason: string): Promise<void> {
  await delay(800);
  await saveApprovalAction(id, { action: 'clarification', reason, date: new Date().toISOString() });
}

// Purchase Orders
export async function getPurchaseOrders(): Promise<PurchaseOrder[]> {
  await delay();
  return [...MOCK_PURCHASE_ORDERS];
}

export async function getPurchaseOrderById(id: string): Promise<PurchaseOrder | null> {
  await delay(400);
  return MOCK_PURCHASE_ORDERS.find((po) => po.id === id) ?? null;
}

// Invoices
export async function getInvoices(): Promise<Invoice[]> {
  await delay();
  return [...MOCK_INVOICES];
}

export async function getInvoiceById(id: string): Promise<Invoice | null> {
  await delay(400);
  return MOCK_INVOICES.find((inv) => inv.id === id) ?? null;
}

// Suppliers
export async function getSuppliers(): Promise<Supplier[]> {
  await delay();
  return [...MOCK_SUPPLIERS];
}

export async function getSupplierById(id: string): Promise<Supplier | null> {
  await delay(400);
  return MOCK_SUPPLIERS.find((s) => s.id === id) ?? null;
}

// Contracts
export async function getContracts(): Promise<Contract[]> {
  await delay();
  return [...MOCK_CONTRACTS];
}

// Requirements
export async function getRequirements(): Promise<Requirement[]> {
  await delay();
  return [...MOCK_REQUIREMENTS];
}

// Notifications
export async function getNotifications(): Promise<AppNotification[]> {
  await delay(300);
  return [...MOCK_NOTIFICATIONS];
}

// Dashboard
export async function getDashboardMetrics(): Promise<DashboardMetrics> {
  await delay(400);
  return { ...MOCK_METRICS };
}

// Search (cross-entity)
export async function search(query: string): Promise<{
  approvals: Approval[];
  purchaseOrders: PurchaseOrder[];
  invoices: Invoice[];
  suppliers: Supplier[];
}> {
  await delay(500);
  const q = query.toLowerCase();
  return {
    approvals: MOCK_APPROVALS.filter(
      (a) => a.number.toLowerCase().includes(q) || a.supplier?.toLowerCase().includes(q)
    ),
    purchaseOrders: MOCK_PURCHASE_ORDERS.filter(
      (p) => p.number.toLowerCase().includes(q) || p.supplier.toLowerCase().includes(q)
    ),
    invoices: MOCK_INVOICES.filter(
      (i) => i.number.toLowerCase().includes(q) || i.supplier.toLowerCase().includes(q)
    ),
    suppliers: MOCK_SUPPLIERS.filter((s) => s.name.toLowerCase().includes(q)),
  };
}
