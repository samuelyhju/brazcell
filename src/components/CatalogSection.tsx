import React, { useMemo, useState } from 'react';
import {
  CheckCircle2,
  Clock,
  MessageCircle,
  Plus,
  Search,
  ShoppingBag,
  XCircle,
} from 'lucide-react';
import type {
  Product,
  ProductCategory,
  ProductCondition,
  StockStatus,
  StoreSettings,
} from '../types/store';
import { PRODUCT_CATEGORIES } from '../utils/validation';
import {
  buildSingleProductWhatsAppMessage,
  buildWhatsAppUrl,
  formatBRL,
} from '../utils/whatsapp';
import { ProductImageRenderer } from './ProductImageRenderer';

interface CatalogSectionProps {
  products: Product[];
  settings: StoreSettings;
  loading: boolean;
  onSelectProduct: (product: Product) => void;
  onAddToCart: (product: Product, quantity?: number) => void;
}

const StockIndicator: React.FC<{ status: StockStatus }> = ({ status }) => {
  if (status === 'Em estoque') {
    return (
      <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#15803D]">
        <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
        <span>Em estoque</span>
      </span>
    );
  }
  if (status === 'Sob consulta') {
    return (
      <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#B45309]">
        <Clock className="w-3.5 h-3.5 shrink-0" />
        <span>Sob consulta</span>
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#B91C1C]">
      <XCircle className="w-3.5 h-3.5 shrink-0" />
      <span>Esgotado</span>
    </span>
  );
};

export const CatalogSection: React.FC<CatalogSectionProps> = ({
  products,
  settings,
  loading,
  onSelectProduct,
  onAddToCart,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<
    'Todos' | ProductCategory
  >('Todos');
  const [selectedCondition, setSelectedCondition] = useState<
    'Todas' | ProductCondition
  >('Todas');
  const [justAddedId, setJustAddedId] = useState<string | null>(null);

  const filteredProducts = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return products
      .filter((item) => item.published)
      .filter((item) =>
        selectedCategory === 'Todos' ? true : item.category === selectedCategory
      )
      .filter((item) =>
        selectedCondition === 'Todas'
          ? true
          : item.condition === selectedCondition
      )
      .filter((item) => {
        if (!q) return true;
        return (
          item.name.toLowerCase().includes(q) ||
          item.brand.toLowerCase().includes(q) ||
          item.category.toLowerCase().includes(q) ||
          item.specs.processor.toLowerCase().includes(q) ||
          item.specs.storage.toLowerCase().includes(q)
        );
      })
      .sort((a, b) => Number(b.featured) - Number(a.featured));
  }, [products, searchQuery, selectedCategory, selectedCondition]);

  const handleQuickAdd = (product: Product) => {
    onAddToCart(product, 1);
    setJustAddedId(product.id);
    window.setTimeout(() => {
      setJustAddedId((curr) => (curr === product.id ? null : curr));
    }, 1400);
  };

  return (
    <section id="catalogo" className="py-14 lg:py-20 bg-[#F7F8FA]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-8 border-b border-[#E2E7F0]">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-[#1E54D7] mb-2">
              Catálogo Braz Cell
            </p>
            <h2 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-[#0F172A] text-balance">
              Aparelhos e equipamentos disponíveis
            </h2>
          </div>
          <p className="text-sm text-[#475569] max-w-md">
            Monte seu pedido no carrinho ou clique em WhatsApp para fechar a compra
            direto com nossos consultores.
          </p>
        </div>

        {/* Search & Filter Bar */}
        <div className="py-6 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          {/* Search Input */}
          <div className="relative w-full lg:max-w-sm">
            <Search className="w-4 h-4 text-[#64748B] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Buscar modelo, marca ou processador..."
              aria-label="Buscar produtos no catálogo"
              className="w-full pl-10 pr-4 py-2.5 bg-white border border-[#E2E7F0] rounded-lg text-sm text-[#0F172A] placeholder:text-[#94A3B8] focus:outline-none focus:ring-2 focus:ring-[#1E54D7] focus:border-transparent"
            />
          </div>

          <div className="flex flex-wrap items-center gap-3">
            {/* Category Filter Tabs */}
            <div
              className="flex flex-wrap items-center gap-1 p-1 bg-[#E9EEF5] rounded-lg"
              role="group"
              aria-label="Filtrar por categoria"
            >
              {(['Todos', ...PRODUCT_CATEGORIES] as const).map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setSelectedCategory(cat)}
                  className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    selectedCategory === cat
                      ? 'bg-white text-[#0F172A] shadow-xs'
                      : 'text-[#475569] hover:text-[#0F172A]'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>

            {/* Condition Filter Tabs */}
            <div
              className="flex items-center gap-1 p-1 bg-[#E9EEF5] rounded-lg"
              role="group"
              aria-label="Filtrar por condição"
            >
              {(['Todas', 'Novo', 'Seminovo'] as const).map((cond) => (
                <button
                  key={cond}
                  type="button"
                  onClick={() => setSelectedCondition(cond)}
                  className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    selectedCondition === cond
                      ? 'bg-[#0F131A] text-white'
                      : 'text-[#475569] hover:text-[#0F172A]'
                  }`}
                >
                  {cond}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Loading State */}
        {loading && (
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-5 mt-2">
            {Array.from({ length: 8 }).map((_, idx) => (
              <div
                key={idx}
                className="bg-white border border-[#E2E7F0] rounded-xl overflow-hidden animate-pulse"
              >
                <div className="aspect-[4/3] bg-[#E2E7F0]" />
                <div className="p-3 sm:p-4 space-y-3">
                  <div className="h-3 w-24 bg-[#E2E7F0] rounded" />
                  <div className="h-4 w-3/4 bg-[#E2E7F0] rounded" />
                  <div className="h-14 w-full bg-[#F1F5F9] rounded" />
                  <div className="h-9 w-full bg-[#E2E7F0] rounded" />
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Empty State */}
        {!loading && filteredProducts.length === 0 && (
          <div className="bg-white border border-[#E2E7F0] rounded-xl p-12 text-center mt-2">
            <p className="font-display text-lg font-semibold text-[#0F172A] mb-2">
              Nenhum produto encontrado com esses filtros
            </p>
            <p className="text-sm text-[#475569] mb-5">
              Limpe a busca ou altere a categoria selecionada para ver todos os
              itens disponíveis.
            </p>
            <button
              type="button"
              onClick={() => {
                setSearchQuery('');
                setSelectedCategory('Todos');
                setSelectedCondition('Todas');
              }}
              className="px-4 py-2 bg-[#1E54D7] hover:bg-[#1642B0] text-white text-sm font-semibold rounded-lg transition-colors cursor-pointer"
            >
              Mostrar todos os produtos
            </button>
          </div>
        )}

        {/* Product Grid: 2 cols on mobile, 3 on tablet, 4 on desktop */}
        {!loading && filteredProducts.length > 0 && (
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-5 mt-2">
            {filteredProducts.map((product) => {
              const whatsappUrl = buildWhatsAppUrl(
                settings.whatsappNumber,
                buildSingleProductWhatsAppMessage(product, 1)
              );
              const isOutOfStock = product.stockStatus === 'Esgotado';
              const isAdded = justAddedId === product.id;

              return (
                <article
                  key={product.id}
                  className="group bg-white border border-[#E2E7F0] rounded-xl overflow-hidden flex flex-col transition-transform duration-200 hover:-translate-y-0.5 hover:shadow-md"
                >
                  {/* 4:3 Studio Photo / Render */}
                  <button
                    type="button"
                    onClick={() => onSelectProduct(product)}
                    className="relative aspect-[4/3] w-full bg-[#ECEFF4] overflow-hidden cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#1E54D7]"
                    aria-label={`Ver detalhes de ${product.name}`}
                  >
                    <ProductImageRenderer
                      imageUrl={product.imageUrl}
                      alt={product.name}
                      className="transition-transform duration-300 group-hover:scale-[1.03]"
                    />
                  </button>

                  <div className="p-3 sm:p-4 flex-1 flex flex-col">
                    {/* Unboxed Metadata Line (Zero-Pill Rule) */}
                    <div className="flex items-center justify-between gap-1.5 text-[11px] sm:text-xs text-[#64748B] mb-1">
                      <span className="truncate font-medium">
                        {product.brand} · {product.category} · {product.condition}
                      </span>
                      {product.featured && (
                        <span className="font-semibold text-[#1E54D7] shrink-0 hidden sm:inline">
                          Destaque
                        </span>
                      )}
                    </div>

                    {/* Product Title */}
                    <button
                      type="button"
                      onClick={() => onSelectProduct(product)}
                      className="text-left cursor-pointer focus-visible:outline-none focus-visible:underline"
                    >
                      <h3 className="font-display text-sm sm:text-base font-bold text-[#0F172A] leading-snug group-hover:text-[#1E54D7] transition-colors line-clamp-2">
                        {product.name}
                      </h3>
                    </button>

                    {/* Summarized Technical Specs (4 required highlights) */}
                    <dl className="mt-3 pt-2.5 border-t border-[#F1F5F9] grid grid-cols-1 sm:grid-cols-2 gap-x-2.5 gap-y-1.5 text-[11px] sm:text-xs">
                      <div>
                        <dt className="text-[#64748B]">Armazenamento</dt>
                        <dd className="font-medium text-[#0F172A] truncate">
                          {product.specs.storage}
                        </dd>
                      </div>
                      <div>
                        <dt className="text-[#64748B]">Memória RAM</dt>
                        <dd className="font-medium text-[#0F172A] truncate">
                          {product.specs.ram}
                        </dd>
                      </div>
                      <div>
                        <dt className="text-[#64748B]">Processador</dt>
                        <dd className="font-medium text-[#0F172A] truncate">
                          {product.specs.processor}
                        </dd>
                      </div>
                      <div>
                        <dt className="text-[#64748B]">Tela</dt>
                        <dd className="font-medium text-[#0F172A] truncate">
                          {product.specs.screen}
                        </dd>
                      </div>
                    </dl>

                    {/* Price + Stock Baseline */}
                    <div className="mt-auto pt-3 border-t border-[#F1F5F9] flex flex-col sm:flex-row sm:items-baseline sm:justify-between gap-1">
                      <span className="font-mono-num text-base sm:text-lg font-bold text-[#0F172A]">
                        {formatBRL(product.price)}
                      </span>
                      <StockIndicator status={product.stockStatus} />
                    </div>

                    {/* Two Non-Transactional Actions */}
                    <div className="mt-3 grid grid-cols-1 sm:grid-cols-2 gap-1.5 sm:gap-2">
                      <button
                        type="button"
                        disabled={isOutOfStock}
                        onClick={() => handleQuickAdd(product)}
                        className={`inline-flex items-center justify-center gap-1.5 px-2.5 py-2 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer disabled:opacity-45 disabled:cursor-not-allowed ${
                          isAdded
                            ? 'bg-[#15803D] text-white'
                            : 'bg-[#0F131A] hover:bg-[#1E54D7] text-white'
                        }`}
                      >
                        {isAdded ? (
                          <>
                            <ShoppingBag className="w-3.5 h-3.5" />
                            <span>Adicionado</span>
                          </>
                        ) : (
                          <>
                            <Plus className="w-3.5 h-3.5" />
                            <span>Carrinho</span>
                          </>
                        )}
                      </button>

                      <a
                        href={whatsappUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center justify-center gap-1.5 px-2.5 py-2 bg-[#15803D] hover:bg-[#166534] text-white text-xs font-semibold rounded-lg transition-colors whitespace-nowrap shrink-0"
                      >
                        <MessageCircle className="w-3.5 h-3.5" />
                        <span>WhatsApp</span>
                      </a>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
};
