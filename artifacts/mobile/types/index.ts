export type UserRole =
  | 'Aprobador'
  | 'Comprador'
  | 'Gerente'
  | 'Cuentas a Pagar'
  | 'Evaluador'
  | 'Administrador';

export interface User {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  company: string;
  department: string;
  permissions: string[];
  initials: string;
}

export type ApprovalType =
  | 'Requerimiento'
  | 'Presupuesto'
  | 'Orden de Compra'
  | 'Factura'
  | 'Alta de Proveedor'
  | 'Actualización de Proveedor'
  | 'Recepción'
  | 'Licitación'
  | 'Evaluación de Proveedor';

export type StatusType =
  | 'Pendiente'
  | 'Aprobado'
  | 'Rechazado'
  | 'En proceso'
  | 'Bloqueado'
  | 'Informada'
  | 'Contabilizada'
  | 'Cerrada'
  | 'Vencida';

export type UrgencyType = 'Alta' | 'Media' | 'Baja';

export interface Attachment {
  id: string;
  name: string;
  type: 'PDF' | 'XML' | 'IMG';
  size: string;
}

export interface WorkflowStep {
  id: string;
  actor: string;
  action: string;
  date: string;
  comment?: string;
  status: 'Aprobado' | 'Rechazado' | 'Pendiente' | 'En proceso';
}

export interface ApprovalComment {
  id: string;
  author: string;
  text: string;
  date: string;
}

export interface Approval {
  id: string;
  type: ApprovalType;
  number: string;
  supplier?: string;
  requester: string;
  amount?: number;
  currency?: string;
  status: StatusType;
  urgency: UrgencyType;
  deadline: string;
  date: string;
  description: string;
  costCenter?: string;
  attachments: Attachment[];
  workflowHistory: WorkflowStep[];
  comments: ApprovalComment[];
}

export interface POLine {
  id: string;
  description: string;
  quantity: number;
  unitPrice: number;
  total: number;
  deliveryStatus: string;
}

export interface PurchaseOrder {
  id: string;
  number: string;
  supplier: string;
  amount: number;
  currency: string;
  status: StatusType;
  date: string;
  pendingReception: boolean;
  pendingBilling: boolean;
  lines: POLine[];
  deliveryStatus: string;
  billingStatus: string;
}

export type InvoiceStatus =
  | 'Informada'
  | 'En aprobación'
  | 'Aprobada'
  | 'Contabilizada'
  | 'Bloqueada por mismatch'
  | 'Rechazada';

export interface Invoice {
  id: string;
  number: string;
  supplier: string;
  amount: number;
  currency: string;
  status: InvoiceStatus;
  poNumber?: string;
  matchingStatus: string;
  matchingDetail: string;
  date: string;
  dueDate: string;
}

export interface SupplierDocument {
  name: string;
  status: 'Vigente' | 'Por vencer' | 'Vencida';
  expiryDate: string;
}

export interface Supplier {
  id: string;
  name: string;
  taxId: string;
  status: 'Activo' | 'Inactivo' | 'Bloqueado' | 'En homologación';
  score: number;
  hasAlerts: boolean;
  documentsExpired: boolean;
  category: string;
  country: string;
  documents: SupplierDocument[];
  openInvoices: number;
  contracts: number;
}

export interface Contract {
  id: string;
  supplier: string;
  name: string;
  startDate: string;
  endDate: string;
  status: 'Vigente' | 'Por vencer' | 'Vencida' | 'Rescindida';
  daysToExpiry: number;
  amount: number;
  currency: string;
  category: string;
}

export interface RequirementItem {
  description: string;
  quantity: number;
  unit: string;
}

export interface Requirement {
  id: string;
  number: string;
  requester: string;
  area: string;
  status: StatusType;
  date: string;
  items: RequirementItem[];
  poLinked?: string;
  invoiceLinked?: string;
  priority: UrgencyType;
}

export type NotificationType =
  | 'approval'
  | 'contract'
  | 'invoice'
  | 'supplier'
  | 'tender';

export interface AppNotification {
  id: string;
  type: NotificationType;
  title: string;
  message: string;
  date: string;
  read: boolean;
  entityId?: string;
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: string;
}

export interface DashboardMetrics {
  pendingApprovals: number;
  pendingPOs: number;
  blockedInvoices: number;
  expiringContracts: number;
  suppliersWithExpiredDocs: number;
}
