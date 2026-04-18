// Mock data for demo/preview purposes — shown when no real data exists

export const mockOrders = [
  { id: 'mock-1', dhrufusion_order_id: 'DF-78432', service_name: 'iPhone 15 Pro Max - AT&T USA Factory Unlock', order_type: 'imei', imei: '353456789012345', status: 'completed', created_at: new Date(Date.now() - 1000 * 60 * 30).toISOString(), result: 'Unlock Code: 12345678' },
  { id: 'mock-2', dhrufusion_order_id: 'DF-78433', service_name: 'Samsung Galaxy S24 Ultra - T-Mobile Unlock', order_type: 'imei', imei: '359876543210987', status: 'processing', created_at: new Date(Date.now() - 1000 * 60 * 60 * 2).toISOString(), result: null },
  { id: 'mock-3', dhrufusion_order_id: 'DF-78430', service_name: 'Motorola Moto G - Vivo Brasil Unlock', order_type: 'imei', imei: '351234567890123', status: 'pending', created_at: new Date(Date.now() - 1000 * 60 * 60 * 5).toISOString(), result: null },
  { id: 'mock-4', dhrufusion_order_id: 'DF-78425', service_name: 'iPhone 14 - Claro Brasil Factory Unlock', order_type: 'imei', imei: '356789012345678', status: 'completed', created_at: new Date(Date.now() - 1000 * 60 * 60 * 24).toISOString(), result: 'Desbloqueado via servidor Apple' },
  { id: 'mock-5', dhrufusion_order_id: 'DF-78420', service_name: 'Samsung FRP Remove - Google Account Bypass', order_type: 'file', imei: null, status: 'completed', created_at: new Date(Date.now() - 1000 * 60 * 60 * 48).toISOString(), result: 'Arquivo enviado por email' },
  { id: 'mock-6', dhrufusion_order_id: 'DF-78418', service_name: 'Xiaomi Mi 11 - All Networks Unlock', order_type: 'imei', imei: '862345678901234', status: 'cancelled', created_at: new Date(Date.now() - 1000 * 60 * 60 * 72).toISOString(), result: null },
  { id: 'mock-7', dhrufusion_order_id: 'DF-78415', service_name: 'iPhone 13 - Sprint/T-Mobile Premium Unlock', order_type: 'imei', imei: '354567890123456', status: 'completed', created_at: new Date(Date.now() - 1000 * 60 * 60 * 96).toISOString(), result: 'Unlock Code: 87654321' },
  { id: 'mock-8', dhrufusion_order_id: 'DF-78410', service_name: 'Huawei P40 Pro - Bootloader Unlock', order_type: 'file', imei: '869012345678901', status: 'rejected', created_at: new Date(Date.now() - 1000 * 60 * 60 * 120).toISOString(), result: 'IMEI em blacklist' },
  { id: 'mock-9', dhrufusion_order_id: 'DF-78408', service_name: 'Google Pixel 8 - Verizon Unlock', order_type: 'imei', imei: '357890123456789', status: 'processing', created_at: new Date(Date.now() - 1000 * 60 * 60 * 3).toISOString(), result: null },
  { id: 'mock-10', dhrufusion_order_id: 'DF-78405', service_name: 'Samsung Note 20 - Oi Brasil Unlock', order_type: 'imei', imei: '353210987654321', status: 'completed', created_at: new Date(Date.now() - 1000 * 60 * 60 * 150).toISOString(), result: 'NCK: 1234567890123456' },
];

export const mockTransactions = [
  { id: 'tx-1', type: 'deposit', amount: 100, balance_before: 50, balance_after: 150, description: 'Depósito via PIX', created_at: new Date(Date.now() - 1000 * 60 * 60).toISOString() },
  { id: 'tx-2', type: 'purchase', amount: -25, balance_before: 150, balance_after: 125, description: 'iPhone 15 Pro Max - AT&T USA Factory Unlock', created_at: new Date(Date.now() - 1000 * 60 * 30).toISOString() },
  { id: 'tx-3', type: 'purchase', amount: -15, balance_before: 125, balance_after: 110, description: 'Samsung Galaxy S24 Ultra - T-Mobile Unlock', created_at: new Date(Date.now() - 1000 * 60 * 60 * 2).toISOString() },
  { id: 'tx-4', type: 'refund', amount: 15, balance_before: 110, balance_after: 125, description: 'Reembolso - Xiaomi Mi 11 cancelado', created_at: new Date(Date.now() - 1000 * 60 * 60 * 72).toISOString() },
  { id: 'tx-5', type: 'deposit', amount: 200, balance_before: 0, balance_after: 50, description: 'Depósito inicial via boleto', created_at: new Date(Date.now() - 1000 * 60 * 60 * 168).toISOString() },
  { id: 'tx-6', type: 'purchase', amount: -20, balance_before: 145, balance_after: 125, description: 'Samsung FRP Remove - Google Account Bypass', created_at: new Date(Date.now() - 1000 * 60 * 60 * 48).toISOString() },
  { id: 'tx-7', type: 'credit', amount: 10, balance_before: 115, balance_after: 125, description: 'Bônus de fidelidade', created_at: new Date(Date.now() - 1000 * 60 * 60 * 96).toISOString() },
  { id: 'tx-8', type: 'purchase', amount: -30, balance_before: 155, balance_after: 125, description: 'iPhone 13 - Sprint/T-Mobile Premium Unlock', created_at: new Date(Date.now() - 1000 * 60 * 60 * 96).toISOString() },
];

export const mockChartData = [
  { name: 'seg.', pedidos: 3 },
  { name: 'ter.', pedidos: 5 },
  { name: 'qua.', pedidos: 2 },
  { name: 'qui.', pedidos: 7 },
  { name: 'sex.', pedidos: 4 },
  { name: 'sáb.', pedidos: 1 },
  { name: 'dom.', pedidos: 3 },
];

export const mockTickets = [
  { id: 'tk-1', subject: 'Pedido DF-78430 demorando', status: 'open', priority: 'high', created_at: new Date(Date.now() - 1000 * 60 * 60 * 2).toISOString(), last_reply: 'Estamos verificando com o servidor.' },
  { id: 'tk-2', subject: 'Dúvida sobre desbloqueio Samsung', status: 'answered', priority: 'medium', created_at: new Date(Date.now() - 1000 * 60 * 60 * 24).toISOString(), last_reply: 'O modelo S24 suporta unlock remoto.' },
  { id: 'tk-3', subject: 'Reembolso do pedido cancelado', status: 'closed', priority: 'low', created_at: new Date(Date.now() - 1000 * 60 * 60 * 72).toISOString(), last_reply: 'Crédito estornado com sucesso.' },
];
