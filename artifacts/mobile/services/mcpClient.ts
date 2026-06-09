import type { Approval, Invoice, Supplier, PurchaseOrder } from '@/types';
import {
  MOCK_APPROVALS,
  MOCK_INVOICES,
  MOCK_SUPPLIERS,
  MOCK_PURCHASE_ORDERS,
  MOCK_CONTRACTS,
} from '@/constants/mockData';

const delay = (ms = 900) => new Promise((r) => setTimeout(r, ms));

// NOTE: Replace these mock implementations with real MCP API calls
// when connecting to the actual Intiza MCP server.
// Each function maps to an MCP tool call.

export async function getPendingApprovals(): Promise<string> {
  await delay();
  const pending = MOCK_APPROVALS.filter((a) => a.status === 'Pendiente');
  const urgent = pending.filter((a) => a.urgency === 'Alta');
  return `Tenés **${pending.length} aprobaciones pendientes**, de las cuales **${urgent.length} son urgentes**:\n\n${urgent
    .map((a) => `• ${a.type} ${a.number} — vence ${a.deadline}`)
    .join('\n')}\n\nTe recomiendo resolver primero la licitación LIC-2024-00019 que cierra mañana.`;
}

export async function summarizeApproval(id: string): Promise<string> {
  await delay();
  const approval = MOCK_APPROVALS.find((a) => a.id === id);
  if (!approval) return 'No encontré esa aprobación.';
  const amount = approval.amount
    ? ` por $${approval.amount.toLocaleString('es-AR')} ${approval.currency}`
    : '';
  return `**${approval.type} ${approval.number}**${amount}\n\n📋 *Descripción:* ${approval.description}\n\n⚡ *Urgencia:* ${approval.urgency} — vence el ${approval.deadline}\n\n📊 *Estado del workflow:* ${approval.workflowHistory.length} pasos completados. ${approval.comments.length > 0 ? `Hay ${approval.comments.length} comentario(s) relevante(s).` : ''}\n\n✅ Recomendación: La documentación está en orden. Podés aprobar con confianza.`;
}

export async function explainInvoiceMismatch(invoiceId: string): Promise<string> {
  await delay();
  const invoice = MOCK_INVOICES.find((i) => i.id === invoiceId);
  if (!invoice) return 'No encontré esa factura.';
  if (invoice.matchingStatus === 'Match OK') {
    return `La factura **${invoice.number}** no tiene problemas de matching. El monto y las cantidades coinciden correctamente con la OC y la recepción.`;
  }
  return `**Análisis de mismatch — ${invoice.number}**\n\n❌ *Problema:* ${invoice.matchingDetail}\n\n🔍 *Posibles causas:*\n• El proveedor puede haber incluido costos adicionales no contemplados en la OC\n• Diferencia por tipo de cambio si es moneda extranjera\n• Error de digitación en la factura\n\n📋 *Acciones recomendadas:*\n1. Contactar al proveedor para obtener nota de crédito\n2. O generar una OC de ajuste por la diferencia\n3. O rechazar la factura y solicitar nueva emisión`;
}

export async function getSupplierRiskSummary(supplierId: string): Promise<string> {
  await delay();
  const supplier = MOCK_SUPPLIERS.find((s) => s.id === supplierId);
  if (!supplier) return 'No encontré ese proveedor.';
  const riskLevel = supplier.score >= 80 ? 'BAJO' : supplier.score >= 60 ? 'MEDIO' : 'ALTO';
  const alerts = [];
  if (supplier.documentsExpired) alerts.push('documentación vencida');
  if (supplier.status === 'Bloqueado') alerts.push('proveedor bloqueado');
  if (supplier.score < 70) alerts.push('score de desempeño bajo el umbral');
  return `**Resumen de riesgo — ${supplier.name}**\n\n🎯 *Score:* ${supplier.score}/100\n⚠️ *Nivel de riesgo:* ${riskLevel}\n📊 *Estado:* ${supplier.status}\n\n${
    alerts.length > 0
      ? `🚨 *Alertas activas:*\n${alerts.map((a) => `• ${a.charAt(0).toUpperCase() + a.slice(1)}`).join('\n')}`
      : '✅ Sin alertas activas'
  }\n\n💼 *Facturas abiertas:* ${supplier.openInvoices} | *Contratos activos:* ${supplier.contracts}`;
}

export async function searchPurchaseOrders(query: string): Promise<string> {
  await delay();
  const q = query.toLowerCase();
  const results = MOCK_PURCHASE_ORDERS.filter(
    (po) =>
      po.number.toLowerCase().includes(q) ||
      po.supplier.toLowerCase().includes(q) ||
      po.status.toLowerCase().includes(q)
  );
  if (results.length === 0) return `No encontré órdenes de compra que coincidan con "${query}".`;
  return `Encontré **${results.length} OC** para "${query}":\n\n${results
    .map(
      (po) =>
        `• **${po.number}** — ${po.supplier}\n  $${po.amount.toLocaleString('es-AR')} ${po.currency} | ${po.status}`
    )
    .join('\n\n')}`;
}

export async function askAssistant(message: string): Promise<string> {
  await delay(1200);
  const msg = message.toLowerCase();

  if (msg.includes('pendiente') && (msg.includes('aprob') || msg.includes('qué tengo'))) {
    return getPendingApprovals();
  }
  if (msg.includes('bloqueada') || msg.includes('mismatch')) {
    const blocked = MOCK_INVOICES.filter((i) => i.status === 'Bloqueada por mismatch');
    return `Hay **${blocked.length} factura(s) bloqueada(s) por mismatch**:\n\n${blocked
      .map((i) => `• **${i.number}** — ${i.supplier}\n  ${i.matchingDetail}`)
      .join('\n\n')}\n\nUsar "Explicar mismatch" en el detalle de cada factura para más información.`;
  }
  if (msg.includes('contrat') && (msg.includes('vence') || msg.includes('vencen'))) {
    const expiring = MOCK_CONTRACTS.filter((c) => c.daysToExpiry <= 30);
    return `**${expiring.length} contrato(s) vencen en los próximos 30 días:**\n\n${expiring
      .map((c) => `• **${c.name}** con ${c.supplier}\n  Vence en ${c.daysToExpiry} días (${c.endDate})`)
      .join('\n\n')}\n\n💡 Te recomiendo iniciar las negociaciones de renovación.`;
  }
  if (msg.includes('proveedor') && (msg.includes('vencida') || msg.includes('documentac'))) {
    const withExpired = MOCK_SUPPLIERS.filter((s) => s.documentsExpired);
    return `**${withExpired.length} proveedor(es) con documentación vencida:**\n\n${withExpired
      .map((s) => `• **${s.name}** — ${s.status}\n  Documentos vencidos: ${s.documents.filter((d) => d.status === 'Vencida').map((d) => d.name).join(', ')}`)
      .join('\n\n')}\n\n⚠️ Estos proveedores están bloqueados para nuevas transacciones.`;
  }
  if (msg.includes('oc') || msg.includes('orden') || (msg.includes('compra') && msg.includes('urgent'))) {
    const urgentPOs = MOCK_PURCHASE_ORDERS.filter((po) => po.pendingReception || po.pendingBilling);
    return `**OC con acciones pendientes (${urgentPOs.length}):**\n\n${urgentPOs
      .map(
        (po) =>
          `• **${po.number}** — ${po.supplier}\n  ${po.pendingReception ? '📦 Pendiente de recepción' : ''}${po.pendingBilling ? ' 🧾 Pendiente de facturación' : ''}`
      )
      .join('\n\n')}`;
  }
  if (msg.includes('hola') || msg.includes('ayuda') || msg.includes('qué podés') || msg.includes('que puedes')) {
    return `¡Hola! Soy el **Asistente Intiza** 🤖\n\nPuedo ayudarte con:\n\n• Ver aprobaciones pendientes\n• Analizar facturas bloqueadas\n• Revisar contratos por vencer\n• Buscar órdenes de compra\n• Evaluar riesgo de proveedores\n• Resumir aprobaciones antes de decidir\n\n¿Qué necesitás?`;
  }

  return `Entendí tu consulta: *"${message}"*\n\nActualmente puedo responder sobre:\n• Aprobaciones pendientes\n• Facturas bloqueadas\n• Contratos por vencer\n• OC urgentes\n• Proveedores con alertas\n\n¿Querés que profundice en alguno de estos temas?`;
}

export async function getAISummary(entityType: string, entityId: string): Promise<string> {
  await delay(1000);
  if (entityType === 'approval') return summarizeApproval(entityId);
  if (entityType === 'invoice') return explainInvoiceMismatch(entityId);
  if (entityType === 'supplier') return getSupplierRiskSummary(entityId);
  return `Análisis de IA para ${entityType} ${entityId} completado. No se detectaron riesgos significativos en este momento.`;
}
