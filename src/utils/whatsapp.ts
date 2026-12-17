import type { CartItem, Product } from '../types/store';

export function formatBRL(value: number): string {
  return new Intl.NumberFormat('pt-BR', {
    style: 'currency',
    currency: 'BRL',
  }).format(value);
}

export function buildWhatsAppUrl(whatsappNumber: string, message: string): string {
  const cleanDigits = whatsappNumber.replace(/\D/g, '');
  const normalized =
    cleanDigits.startsWith('55') || cleanDigits.length > 11
      ? cleanDigits
      : `55${cleanDigits}`;
  return `https://wa.me/${normalized}?text=${encodeURIComponent(message)}`;
}

export function buildSingleProductWhatsAppMessage(
  product: Product,
  quantity = 1
): string {
  const subtotal = product.price * quantity;
  return [
    `Olá, Braz Cell! Tenho interesse neste produto:`,
    ``,
    `*Produto:* ${product.name}`,
    `*Marca / Condição:* ${product.brand} · ${product.condition}`,
    `*Quantidade:* ${quantity}`,
    `*Valor unitário:* ${formatBRL(product.price)}`,
    quantity > 1 ? `*Subtotal:* ${formatBRL(subtotal)}` : null,
    `*Disponibilidade no site:* ${product.stockStatus}`,
    ``,
    `Poderia confirmar disponibilidade e condições de retirada/entrega?`,
  ]
    .filter((line) => line !== null)
    .join('\n');
}

export function buildCartWhatsAppMessage(
  items: CartItem[],
  customerName?: string,
  notes?: string
): string {
  const total = items.reduce(
    (acc, item) => acc + item.product.price * item.quantity,
    0
  );
  const lines = [
    `Olá, Braz Cell! Gostaria de finalizar este pedido do catálogo:`,
    customerName?.trim() ? `*Cliente:* ${customerName.trim()}` : null,
    ``,
    ...items.map(
      (item, index) =>
        `${index + 1}. *${item.product.name}* (${item.product.condition}) — ${item.quantity}x ${formatBRL(item.product.price)} = ${formatBRL(item.product.price * item.quantity)}`
    ),
    ``,
    `*Total estimado:* ${formatBRL(total)}`,
    notes?.trim() ? `*Observação:* ${notes.trim()}` : null,
    ``,
    `Aguardo atendimento para combinar pagamento e entrega/retirada.`,
  ].filter((line) => line !== null);

  return lines.join('\n');
}

export function buildAssistanceWhatsAppMessage(params: {
  customerName: string;
  deviceType: string;
  brandModel: string;
  pickupMode: string;
  issueDescription: string;
}): string {
  return [
    `Olá, Braz Cell! Preciso de orçamento para Assistência Técnica:`,
    ``,
    `*Nome:* ${params.customerName.trim()}`,
    `*Tipo de aparelho:* ${params.deviceType}`,
    `*Marca / Modelo:* ${params.brandModel.trim()}`,
    `*Atendimento:* ${params.pickupMode}`,
    `*Descrição do defeito:* ${params.issueDescription.trim()}`,
    ``,
    `Aguardo retorno com previsão e orçamento.`,
  ].join('\n');
}
