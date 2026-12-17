import React, { useMemo, useState } from 'react';
import {
  ArrowLeft,
  CheckCircle2,
  Clock,
  MessageCircle,
  Minus,
  Plus,
  ShoppingBag,
  XCircle,
} from 'lucide-react';
import type { Product, StoreSettings } from '../types/store';
import {
  buildSingleProductWhatsAppMessage,
  buildWhatsAppUrl,
  formatBRL,
} from '../utils/whatsapp';
import { ProductImageRenderer } from './ProductImageRenderer';

interface ProductDetailPageProps {
  product: Product;
  allProducts: Product[];
  settings: StoreSettings;
  onBack: () => void;
  onSelectProduct: (product: Product) => void;
  onAddToCart: (product: Product, quantity: number) => void;
}

export const ProductDetailPage: React.FC<ProductDetailPageProps> = ({
  product,
  allProducts,
  settings,
  onBack,
  onSelectProduct,
  onAddToCart,
}) => {
  const [quantity, setQuantity] = useState(1);
  const [addedFeedback, setAddedFeedback] = useState(false);

  const relatedProducts = useMemo(() => {
    const sameCategory = allProducts.filter(
      (p) => p.published && p.id !== product.id && p.category === product.category
    );
    const others = allProducts.filter(
      (p) => p.published && p.id !== product.id && p.category !== product.category
    );
    return [...sameCategory, ...others].slice(0, 3);
  }, [allProducts, product.id, product.category]);

  const whatsappUrl = buildWhatsAppUrl(
    settings.whatsappNumber,
    buildSingleProductWhatsAppMessage(product, quantity)
  );

  const isOutOfStock = product.stockStatus === 'Esgotado';

  const handleAdd = () => {
    onAddToCart(product, quantity);
    setAddedFeedback(true);
    window.setTimeout(() => setAddedFeedback(false), 1600);
  };

  const specRows = [
    { label: 'Armazenamento', value: product.specs.storage },
    { label: 'Memória RAM', value: product.specs.ram },
    { label: 'Processador', value: product.specs.processor },
    { label: 'Tela', value: product.specs.screen },
    { label: 'Câmera / Vídeo', value: product.specs.cameraVideo },
    { label: 'Bateria / Energia', value: product.specs.batteryPower },
    { label: 'Cor', value: product.specs.color },
    { label: 'Garantia', value: product.specs.warranty },
    { label: 'Itens Inclusos', value: product.specs.includedItems },
  ];

  return (
    <div className="min-h-screen bg-[#F7F8FA]">
      {/* Sticky Top Return & Breadcrumb Bar */}
      <div className="bg-white border-b border-[#E2E7F0]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-14 flex items-center justify-between gap-4">
          <button
            type="button"
            onClick={onBack}
            className="inline-flex items-center gap-2 text-sm font-semibold text-[#0F172A] hover:text-[#1E54D7] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Voltar ao catálogo</span>
          </button>

          <nav
            className="hidden sm:flex items-center gap-2 text-xs text-[#64748B] truncate"
            aria-label="Caminho do produto"
          >
            <span>Catálogo</span>
            <span aria-hidden="true">/</span>
            <span>{product.category}</span>
            <span aria-hidden="true">/</span>
            <span className="text-[#0F172A] font-medium truncate">
              {product.name}
            </span>
          </nav>
        </div>
      </div>

      {/* Main Full-Page E-Commerce Product Layout */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 lg:py-12">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
          {/* Left Gallery (7 cols) */}
          <div className="lg:col-span-7 lg:sticky lg:top-24">
            <div className="aspect-[4/3] w-full rounded-xl overflow-hidden bg-[#ECEFF4] border border-[#E2E7F0]">
              <ProductImageRenderer
                imageUrl={product.imageUrl}
                alt={product.name}
              />
            </div>
          </div>

          {/* Right Contiguous Purchase Module (5 cols) */}
          <div className="lg:col-span-5 bg-white border border-[#E2E7F0] rounded-xl p-6 sm:p-8">
            <p className="text-xs font-medium text-[#64748B] mb-2">
              {product.brand} · {product.category} · {product.condition}
            </p>

            <h1 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-[#0F172A] text-balance">
              {product.name}
            </h1>

            <div className="mt-5 pt-5 border-t border-[#F1F5F9] flex items-baseline justify-between gap-4">
              <div>
                <p className="text-xs text-[#64748B] mb-1">Valor à vista</p>
                <p className="font-mono-num text-3xl font-bold text-[#0F172A]">
                  {formatBRL(product.price)}
                </p>
              </div>

              <div>
                {product.stockStatus === 'Em estoque' && (
                  <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#15803D]">
                    <CheckCircle2 className="w-4 h-4" />
                    <span>Em estoque</span>
                  </span>
                )}
                {product.stockStatus === 'Sob consulta' && (
                  <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#B45309]">
                    <Clock className="w-4 h-4" />
                    <span>Sob consulta</span>
                  </span>
                )}
                {product.stockStatus === 'Esgotado' && (
                  <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#B91C1C]">
                    <XCircle className="w-4 h-4" />
                    <span>Esgotado</span>
                  </span>
                )}
              </div>
            </div>

            <p className="mt-5 text-sm text-[#475569] leading-relaxed">
              {product.shortDescription}
            </p>

            {/* Quantity Stepper */}
            <div className="mt-6 pt-5 border-t border-[#F1F5F9]">
              <label className="block text-xs font-semibold text-[#475569] mb-2">
                Quantidade
              </label>
              <div className="inline-flex items-center border border-[#E2E7F0] rounded-lg bg-[#F8FAFC]">
                <button
                  type="button"
                  onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                  className="w-10 h-10 inline-flex items-center justify-center text-[#0F172A] hover:bg-[#E2E7F0]/60 rounded-l-lg transition-colors cursor-pointer"
                  aria-label="Diminuir quantidade"
                >
                  <Minus className="w-4 h-4" />
                </button>
                <span className="w-12 text-center font-mono-num text-sm font-semibold text-[#0F172A]">
                  {quantity}
                </span>
                <button
                  type="button"
                  onClick={() => setQuantity((q) => Math.min(20, q + 1))}
                  className="w-10 h-10 inline-flex items-center justify-center text-[#0F172A] hover:bg-[#E2E7F0]/60 rounded-r-lg transition-colors cursor-pointer"
                  aria-label="Aumentar quantidade"
                >
                  <Plus className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* Purchase CTAs */}
            <div className="mt-6 space-y-3">
              <button
                type="button"
                disabled={isOutOfStock}
                onClick={handleAdd}
                className={`w-full inline-flex items-center justify-center gap-2 px-5 py-3.5 text-sm font-semibold rounded-lg transition-colors cursor-pointer disabled:opacity-45 disabled:cursor-not-allowed ${
                  addedFeedback
                    ? 'bg-[#15803D] text-white'
                    : 'bg-[#0F131A] hover:bg-[#1E54D7] text-white'
                }`}
              >
                <ShoppingBag className="w-4 h-4" />
                <span>
                  {addedFeedback
                    ? 'Adicionado ao carrinho'
                    : '+ Adicionar ao Carrinho'}
                </span>
              </button>

              <a
                href={whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full inline-flex items-center justify-center gap-2 px-5 py-3.5 bg-[#15803D] hover:bg-[#166534] text-white text-sm font-semibold rounded-lg transition-colors"
              >
                <MessageCircle className="w-4 h-4" />
                <span>Comprar no WhatsApp</span>
              </a>
            </div>

            <p className="mt-4 text-xs text-[#64748B] leading-relaxed">
              Sem pagamento online: você reserva ou combina entrega/retirada na{' '}
              <strong className="text-[#0F172A]">{settings.companyName}</strong>{' '}
              diretamente com nossa equipe.
            </p>
          </div>
        </div>

        {/* Full Description & Technical Specification Table */}
        <div className="mt-12 grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12">
          <section className="lg:col-span-5 bg-white border border-[#E2E7F0] rounded-xl p-6 sm:p-8">
            <h2 className="font-display text-xl font-bold text-[#0F172A] mb-4">
              Descrição completa
            </h2>
            <p className="text-sm text-[#334155] leading-relaxed whitespace-pre-line">
              {product.fullDescription || product.shortDescription}
            </p>
          </section>

          <section className="lg:col-span-7 bg-white border border-[#E2E7F0] rounded-xl p-6 sm:p-8">
            <h2 className="font-display text-xl font-bold text-[#0F172A] mb-4">
              Ficha técnica detalhada
            </h2>
            <div className="overflow-x-auto">
              <table className="w-full text-sm border-collapse">
                <tbody>
                  {specRows.map((row) => (
                    <tr
                      key={row.label}
                      className="border-b border-[#F1F5F9] last:border-b-0"
                    >
                      <th
                        scope="row"
                        className="py-3 pr-4 text-left font-medium text-[#64748B] w-44 align-top"
                      >
                        {row.label}
                      </th>
                      <td className="py-3 text-[#0F172A] font-medium">
                        {row.value || 'Não informado'}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        </div>

        {/* Related Products */}
        {relatedProducts.length > 0 && (
          <section className="mt-14 pt-10 border-t border-[#E2E7F0]">
            <h2 className="font-display text-2xl font-bold text-[#0F172A] mb-6">
              Produtos relacionados
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {relatedProducts.map((rel) => (
                <button
                  key={rel.id}
                  type="button"
                  onClick={() => {
                    setQuantity(1);
                    onSelectProduct(rel);
                  }}
                  className="group bg-white border border-[#E2E7F0] rounded-xl overflow-hidden text-left transition-transform duration-200 hover:-translate-y-0.5 hover:shadow-md cursor-pointer"
                >
                  <div className="aspect-[4/3] bg-[#ECEFF4] overflow-hidden">
                    <ProductImageRenderer
                      imageUrl={rel.imageUrl}
                      alt={rel.name}
                      className="transition-transform duration-300 group-hover:scale-[1.03]"
                    />
                  </div>
                  <div className="p-4">
                    <p className="text-xs text-[#64748B] mb-1">
                      {rel.brand} · {rel.condition}
                    </p>
                    <h3 className="font-display text-base font-bold text-[#0F172A] group-hover:text-[#1E54D7] line-clamp-1">
                      {rel.name}
                    </h3>
                    <p className="font-mono-num text-base font-bold text-[#0F172A] mt-2">
                      {formatBRL(rel.price)}
                    </p>
                  </div>
                </button>
              ))}
            </div>
          </section>
        )}
      </main>
    </div>
  );
};
