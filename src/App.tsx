import { useEffect, useState } from 'react';
import {
  collection,
  doc,
  limit,
  onSnapshot,
  query,
  where,
} from 'firebase/firestore';
import { AboutLocationSection } from './components/AboutLocationSection';
import { AdminPortal } from './components/AdminPortal';
import { AssistanceSection } from './components/AssistanceSection';
import { CartDrawer } from './components/CartDrawer';
import { CatalogSection } from './components/CatalogSection';
import { ErrorBoundary } from './components/ErrorBoundary';
import { Footer } from './components/Footer';
import { Header } from './components/Header';
import { HeroSection } from './components/HeroSection';
import { ProductDetailPage } from './components/ProductDetailPage';
import {
  DEFAULT_STORE_SETTINGS,
  INITIAL_PRODUCTS,
} from './data/defaultStoreData';
import { db, handleFirestoreError, OperationType } from './lib/firebase';
import type { CartItem, Product, StoreSettings } from './types/store';

const CART_STORAGE_KEY = 'brazcell_cart_v1';

function checkIsAdminRoute(): boolean {
  const hash = window.location.hash.toLowerCase();
  const params = new URLSearchParams(window.location.search);
  const acesso = params.get('acesso')?.toLowerCase();
  return hash === '#gestao-loja' || acesso === 'gestao-loja';
}

function loadSavedCart(): CartItem[] {
  try {
    const raw = window.localStorage.getItem(CART_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(
      (item) =>
        item &&
        item.product &&
        typeof item.product.id === 'string' &&
        typeof item.quantity === 'number' &&
        item.quantity > 0
    );
  } catch {
    return [];
  }
}

function StorefrontApp() {
  const [isAdminRoute, setIsAdminRoute] = useState<boolean>(() =>
    checkIsAdminRoute()
  );
  const [settings, setSettings] = useState<StoreSettings>(
    DEFAULT_STORE_SETTINGS
  );
  const [firestoreProducts, setFirestoreProducts] = useState<Product[]>([]);
  const [productsLoaded, setProductsLoaded] = useState(false);

  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [cart, setCart] = useState<CartItem[]>(() => loadSavedCart());
  const [cartOpen, setCartOpen] = useState(false);

  // Listen to secret admin URL changes (#gestao-loja or ?acesso=gestao-loja)
  useEffect(() => {
    const onUrlChange = () => setIsAdminRoute(checkIsAdminRoute());
    window.addEventListener('hashchange', onUrlChange);
    window.addEventListener('popstate', onUrlChange);
    return () => {
      window.removeEventListener('hashchange', onUrlChange);
      window.removeEventListener('popstate', onUrlChange);
    };
  }, []);

  // Persist cart in localStorage
  useEffect(() => {
    try {
      window.localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(cart));
    } catch {
      // Ignore storage quota issues
    }
  }, [cart]);

  // Real-time public Store Settings listener
  useEffect(() => {
    const unsubSettings = onSnapshot(
      doc(db, 'settings', 'store'),
      (snap) => {
        if (snap.exists()) {
          setSettings({
            ...DEFAULT_STORE_SETTINGS,
            ...(snap.data() as Partial<StoreSettings>),
          });
        }
      },
      (err) => handleFirestoreError(err, OperationType.GET, 'settings/store')
    );
    return unsubSettings;
  }, []);

  // Real-time public Published Products listener (bounded + scoped per security rules)
  useEffect(() => {
    const q = query(
      collection(db, 'products'),
      where('published', '==', true),
      limit(100)
    );
    const unsubProducts = onSnapshot(
      q,
      (snapshot) => {
        const items: Product[] = snapshot.docs.map((d) => ({
          ...(d.data() as Omit<Product, 'id'>),
          id: d.id,
        }));
        setFirestoreProducts(items);
        setProductsLoaded(true);
      },
      (err) => handleFirestoreError(err, OperationType.LIST, 'products')
    );
    return unsubProducts;
  }, []);

  // Display Firestore products when seeded, or initial 10 curated products beforehand
  const displayProducts =
    firestoreProducts.length > 0 ? firestoreProducts : INITIAL_PRODUCTS;

  const handleExitAdmin = () => {
    const url = new URL(window.location.href);
    url.hash = '';
    url.searchParams.delete('acesso');
    window.history.pushState({}, '', url.pathname + url.search);
    setIsAdminRoute(false);
  };

  const handleNavigateSection = (sectionId: string) => {
    if (selectedProduct) {
      setSelectedProduct(null);
      window.setTimeout(() => {
        document.getElementById(sectionId)?.scrollIntoView({ behavior: 'smooth' });
      }, 60);
      return;
    }
    document.getElementById(sectionId)?.scrollIntoView({ behavior: 'smooth' });
  };

  const handleSelectProduct = (product: Product) => {
    setSelectedProduct(product);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleAddToCart = (product: Product, quantity = 1) => {
    setCart((prev) => {
      const existing = prev.find((item) => item.product.id === product.id);
      if (existing) {
        return prev.map((item) =>
          item.product.id === product.id
            ? { ...item, product, quantity: Math.min(20, item.quantity + quantity) }
            : item
        );
      }
      return [...prev, { product, quantity }];
    });
  };

  const handleUpdateCartQuantity = (productId: string, quantity: number) => {
    if (quantity <= 0) {
      setCart((prev) => prev.filter((item) => item.product.id !== productId));
      return;
    }
    setCart((prev) =>
      prev.map((item) =>
        item.product.id === productId
          ? { ...item, quantity: Math.min(20, quantity) }
          : item
      )
    );
  };

  const handleRemoveCartItem = (productId: string) => {
    setCart((prev) => prev.filter((item) => item.product.id !== productId));
  };

  const cartCount = cart.reduce((acc, item) => acc + item.quantity, 0);

  if (isAdminRoute) {
    return (
      <AdminPortal
        currentSettings={settings}
        onExitAdmin={handleExitAdmin}
      />
    );
  }

  return (
    <div className="min-h-screen flex flex-col bg-[#F7F8FA]">
      <Header
        cartCount={cartCount}
        onOpenCart={() => setCartOpen(true)}
        onNavigateSection={handleNavigateSection}
      />

      {selectedProduct ? (
        <ProductDetailPage
          product={selectedProduct}
          allProducts={displayProducts}
          settings={settings}
          onBack={() => {
            setSelectedProduct(null);
            window.setTimeout(() => {
              document
                .getElementById('catalogo')
                ?.scrollIntoView({ behavior: 'smooth' });
            }, 40);
          }}
          onSelectProduct={handleSelectProduct}
          onAddToCart={handleAddToCart}
        />
      ) : (
        <main className="flex-1">
          <HeroSection
            settings={settings}
            onNavigateSection={handleNavigateSection}
          />
          <CatalogSection
            products={displayProducts}
            settings={settings}
            loading={!productsLoaded}
            onSelectProduct={handleSelectProduct}
            onAddToCart={handleAddToCart}
          />
          <AssistanceSection settings={settings} />
          <AboutLocationSection settings={settings} />
        </main>
      )}

      <Footer
        settings={settings}
        onNavigateSection={handleNavigateSection}
      />

      <CartDrawer
        isOpen={cartOpen}
        items={cart}
        settings={settings}
        onClose={() => setCartOpen(false)}
        onUpdateQuantity={handleUpdateCartQuantity}
        onRemoveItem={handleRemoveCartItem}
        onClearCart={() => setCart([])}
      />
    </div>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <StorefrontApp />
    </ErrorBoundary>
  );
}
