import React, { useState } from 'react';
import {
  MessageCircle,
  Minus,
  Plus,
  ShoppingBag,
  Trash2,
  X,
} from 'lucide-react';
import type { CartItem, StoreSettings } from '../types/store';
import {
  buildCartWhatsAppMessage,
  buildWhatsAppUrl,
  formatBRL,
} from '../utils/whatsapp';
import { ProductImageRenderer } from './ProductImageRenderer';

interface CartDrawerProps {
  isOpen: boolean;
  items: CartItem[];
  settings: StoreSettings;
  onClose: () => void;
  onUpdateQuantity: (productId: string, quantity: number) => void;
  onRemoveItem: (productId: string) => void;
  onClearCart: () => void;
}

export const CartDrawer: React.FC<CartDrawerProps> = ({
  isOpen,
  items,
  settings,
  onClose,
  onUpdateQuantity,
  onRemoveItem,
  onClearCart,
}) => {
  const [customerName, setCustomerName] = useState('');
  const [notes, setNotes] = useState('');

  if (!isOpen) return null;

  const total = items.reduce(
    (sum, item) => sum + item.product.price * item.quantity,
    0
  );

  const whatsappUrl = buildWhatsAppUrl(
    settings.whatsappNumber,
    buildCartWhatsAppMessage(items, customerName, notes)
  );

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-[#0F131A]/60 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-label="Carrinho de orçamento"
    >
      <div className="w-full max-w-md bg-white h-full flex flex-col border-l border-[#E2E7F0] shadow-2xl">
        {/* Drawer Header */}
        <div className="px-6 py-4 border-b border-[#E2E7F0] flex items-center justify-between gap-4">
          <div className="flex items-center gap-2.5">
            <ShoppingBag className="w-5 h-5 text-[#1E54D7]" />
            <h2 className="font-display text-lg font-bold text-[#0F172A]">
              Seu Carrinho ({items.reduce((acc, i) => acc + i.quantity, 0)})
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="w-9 h-9 rounded-lg inline-flex items-center justify-center text-[#64748B] hover:text-[#0F172A] hover:bg-[#F1F5F9] transition-colors cursor-pointer"
            aria-label="Fechar carrinho"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Drawer Items */}
        <div className="flex-1 overflow-y-auto p-6 space-y-4">
          {items.length === 0 ? (
            <div className="text-center py-14">
              <ShoppingBag className="w-10 h-10 text-[#CBD5E1] mx-auto mb-3" />
              <p className="font-display text-base font-semibold text-[#0F172A] mb-1">
                Seu carrinho está vazio
              </p>
              <p className="text-sm text-[#64748B]">
                Adicione produtos do catálogo para enviar o pedido completo pelo
                WhatsApp da loja.
              </p>
            </div>
          ) : (
            <>
              {items.map(({ product, quantity }) => (
                <div
                  key={product.id}
                  className="flex gap-3.5 pb-4 border-b border-[#F1F5F9]"
                >
                  <div className="w-20 h-16 rounded-lg overflow-hidden bg-[#ECEFF4] border border-[#E2E7F0] shrink-0">
                    <ProductImageRenderer
                      imageUrl={product.imageUrl}
                      alt={product.name}
                    />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-xs text-[#64748B]">
                      {product.brand} · {product.condition}
                    </p>
                    <h3 className="text-sm font-semibold text-[#0F172A] truncate">
                      {product.name}
                    </h3>
                    <p className="font-mono-num text-sm font-bold text-[#0F172A] mt-1">
                      {formatBRL(product.price * quantity)}
                    </p>
                    <div className="mt-2 flex items-center justify-between">
                      <div className="inline-flex items-center border border-[#E2E7F0] rounded-md bg-[#F8FAFC]">
                        <button
                          type="button"
                          onClick={() =>
                            onUpdateQuantity(product.id, quantity - 1)
                          }
                          className="w-7 h-7 inline-flex items-center justify-center text-[#0F172A] hover:bg-[#E2E7F0] rounded-l-md cursor-pointer"
                          aria-label={`Diminuir ${product.name}`}
                        >
                          <Minus className="w-3.5 h-3.5" />
                        </button>
                        <span className="w-8 text-center font-mono-num text-xs font-semibold">
                          {quantity}
                        </span>
                        <button
                          type="button"
                          onClick={() =>
                            onUpdateQuantity(product.id, quantity + 1)
                          }
                          className="w-7 h-7 inline-flex items-center justify-center text-[#0F172A] hover:bg-[#E2E7F0] rounded-r-md cursor-pointer"
                          aria-label={`Aumentar ${product.name}`}
                        >
                          <Plus className="w-3.5 h-3.5" />
                        </button>
                      </div>

                      <button
                        type="button"
                        onClick={() => onRemoveItem(product.id)}
                        className="text-xs text-[#64748B] hover:text-[#B91C1C] inline-flex items-center gap-1 cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                        <span>Remover</span>
                      </button>
                    </div>
                  </div>
                </div>
              ))}

              {/* Optional Customer Info */}
              <div className="pt-2 space-y-3">
                <div>
                  <label
                    htmlFor="cart-customer-name"
                    className="block text-xs font-semibold text-[#475569] mb-1"
                  >
                    Seu nome (opcional)
                  </label>
                  <input
                    id="cart-customer-name"
                    type="text"
                    value={customerName}
                    onChange={(e) => setCustomerName(e.target.value)}
                    placeholder="Ex: João Pedro"
                    className="w-full px-3 py-2 bg-[#F8FAFC] border border-[#E2E7F0] rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#1E54D7]"
                  />
                </div>
                <div>
                  <label
                    htmlFor="cart-customer-notes"
                    className="block text-xs font-semibold text-[#475569] mb-1"
                  >
                    Observação para a loja (opcional)
                  </label>
                  <input
                    id="cart-customer-notes"
                    type="text"
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    placeholder="Ex: Vou retirar hoje à tarde / Quero entrega"
                    className="w-full px-3 py-2 bg-[#F8FAFC] border border-[#E2E7F0] rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#1E54D7]"
                  />
                </div>
              </div>
            </>
          )}
        </div>

        {/* Drawer Footer */}
        {items.length > 0 && (
          <div className="p-6 border-t border-[#E2E7F0] bg-[#F8FAFC] space-y-3">
            <div className="flex items-baseline justify-between">
              <span className="text-sm font-medium text-[#475569]">
                Total estimado
              </span>
              <span className="font-mono-num text-2xl font-bold text-[#0F172A]">
                {formatBRL(total)}
              </span>
            </div>

            <a
              href={whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="w-full inline-flex items-center justify-center gap-2 px-5 py-3.5 bg-[#15803D] hover:bg-[#166534] text-white text-sm font-semibold rounded-lg transition-colors"
            >
              <MessageCircle className="w-4 h-4" />
              <span>Enviar Pedido no WhatsApp</span>
            </a>

            <button
              type="button"
              onClick={onClearCart}
              className="w-full py-2 text-xs font-medium text-[#64748B] hover:text-[#0F172A] transition-colors cursor-pointer"
            >
              Limpar itens do carrinho
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
