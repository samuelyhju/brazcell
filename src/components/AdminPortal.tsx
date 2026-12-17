import React, { useEffect, useMemo, useState } from 'react';
import {
  onAuthStateChanged,
  sendEmailVerification,
  signInWithEmailAndPassword,
  signInWithPopup,
  signOut,
  type User,
} from 'firebase/auth';
import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  limit,
  onSnapshot,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  writeBatch,
} from 'firebase/firestore';
import {
  AlertTriangle,
  ArrowLeft,
  Check,
  Copy,
  Database,
  Eye,
  EyeOff,
  KeyRound,
  LogOut,
  PackagePlus,
  Pencil,
  Plus,
  ShieldAlert,
  ShieldCheck,
  Star,
  Store,
  Trash2,
  UserPlus,
  Users,
} from 'lucide-react';
import {
  BUILTIN_STUDIO_IMAGES,
  DEFAULT_STORE_SETTINGS,
  INITIAL_PRODUCTS,
} from '../data/defaultStoreData';
import {
  auth,
  BOOTSTRAPPED_DEV_EMAIL,
  db,
  googleProvider,
  handleFirestoreError,
  OperationType,
} from '../lib/firebase';
import type {
  AdminRole,
  AdminUser,
  BootstrapState,
  Product,
  ProductCategory,
  ProductCondition,
  StockStatus,
  StoreSettings,
} from '../types/store';
import {
  PRODUCT_CATEGORIES,
  PRODUCT_CONDITIONS,
  sanitizeAdminUserPayload,
  sanitizeProductPayload,
  sanitizeStoreSettingsPayload,
  slugifyProductId,
  STOCK_STATUSES,
} from '../utils/validation';
import { formatBRL } from '../utils/whatsapp';
import { BrazCellLogo } from './BrazCellLogo';
import { ProductImageRenderer } from './ProductImageRenderer';

interface AdminPortalProps {
  currentSettings: StoreSettings;
  onExitAdmin: () => void;
}

type AdminTab = 'produtos' | 'loja' | 'acessos';

const EMPTY_PRODUCT_FORM: Omit<Product, 'id' | 'createdAt' | 'updatedAt'> = {
  name: '',
  brand: '',
  category: 'Celulares',
  condition: 'Novo',
  price: 0,
  stockStatus: 'Em estoque',
  featured: false,
  published: true,
  imageUrl: BUILTIN_STUDIO_IMAGES[0].url,
  shortDescription: '',
  fullDescription: '',
  specs: {
    storage: '',
    ram: '',
    processor: '',
    screen: '',
    cameraVideo: '',
    batteryPower: '',
    color: '',
    warranty: '12 meses',
    includedItems: '',
  },
};

export const AdminPortal: React.FC<AdminPortalProps> = ({
  currentSettings,
  onExitAdmin,
}) => {
  const [authReady, setAuthReady] = useState(false);
  const [user, setUser] = useState<User | null>(null);
  const [bootstrapState, setBootstrapState] = useState<BootstrapState | null>(
    null
  );
  const [ownAdminRecord, setOwnAdminRecord] = useState<AdminUser | null>(null);
  const [checkingAccess, setCheckingAccess] = useState(false);

  // Login form state (Sign-in only — no public sign-up)
  const [emailInput, setEmailInput] = useState('');
  const [passwordInput, setPasswordInput] = useState('');
  const [authError, setAuthError] = useState('');
  const [authBusy, setAuthBusy] = useState(false);
  const [verificationSent, setVerificationSent] = useState(false);

  // Admin panel data
  const [activeTab, setActiveTab] = useState<AdminTab>('produtos');
  const [dbProducts, setDbProducts] = useState<Product[]>([]);
  const [adminsList, setAdminsList] = useState<AdminUser[]>([]);
  const [statusBanner, setStatusBanner] = useState<{
    type: 'success' | 'error';
    text: string;
  } | null>(null);

  // Product editor state
  const [editingProductId, setEditingProductId] = useState<string | null>(null);
  const [showProductForm, setShowProductForm] = useState(false);
  const [productForm, setProductForm] = useState(EMPTY_PRODUCT_FORM);
  const [savingProduct, setSavingProduct] = useState(false);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [seedingBusy, setSeedingBusy] = useState(false);

  // Store settings form state
  const [settingsForm, setSettingsForm] =
    useState<StoreSettings>(currentSettings);
  const [savingSettings, setSavingSettings] = useState(false);

  // Access management form state
  const [newAdminUid, setNewAdminUid] = useState('');
  const [newAdminEmail, setNewAdminEmail] = useState('');
  const [newAdminName, setNewAdminName] = useState('');
  const [newAdminRole, setNewAdminRole] = useState<AdminRole>('owner');
  const [savingAdmin, setSavingAdmin] = useState(false);
  const [copiedUid, setCopiedUid] = useState<string | null>(null);

  // Transfer ownership state
  const [transferTargetUid, setTransferTargetUid] = useState('');
  const [transferConfirmText, setTransferConfirmText] = useState('');
  const [transferBusy, setTransferBusy] = useState(false);

  useEffect(() => {
    setSettingsForm(currentSettings);
  }, [currentSettings]);

  // Auth listener
  useEffect(() => {
    const unsub = onAuthStateChanged(auth, async (firebaseUser) => {
      setUser(firebaseUser);
      setVerificationSent(false);
      if (!firebaseUser) {
        setOwnAdminRecord(null);
        setBootstrapState(null);
        setAuthReady(true);
        return;
      }

      setCheckingAccess(true);
      try {
        const [bootstrapSnap, adminSnap] = await Promise.all([
          getDoc(doc(db, 'system', 'bootstrap')).catch(() => null),
          firebaseUser.emailVerified
            ? getDoc(doc(db, 'admins', firebaseUser.uid)).catch(() => null)
            : Promise.resolve(null),
        ]);

        if (bootstrapSnap && bootstrapSnap.exists()) {
          setBootstrapState(bootstrapSnap.data() as BootstrapState);
        } else {
          setBootstrapState(null);
        }

        if (adminSnap && adminSnap.exists()) {
          setOwnAdminRecord(adminSnap.data() as AdminUser);
        } else {
          setOwnAdminRecord(null);
        }
      } finally {
        setCheckingAccess(false);
        setAuthReady(true);
      }
    });
    return unsub;
  }, []);

  const isBootstrapActive = !bootstrapState || !bootstrapState.revoked;
  const isBootstrappedDev =
    Boolean(user) &&
    Boolean(user?.emailVerified) &&
    user?.email?.toLowerCase() === BOOTSTRAPPED_DEV_EMAIL.toLowerCase() &&
    isBootstrapActive;

  const isAuthorizedAdmin =
    Boolean(user?.emailVerified) &&
    (Boolean(ownAdminRecord) || isBootstrappedDev);

  const isOwner =
    isBootstrappedDev ||
    (Boolean(ownAdminRecord) && ownAdminRecord?.role === 'owner');

  // Real-time Firestore listeners gated on verified authorized admin
  useEffect(() => {
    if (!authReady || !isAuthorizedAdmin) return;

    const productsQuery = query(collection(db, 'products'), limit(100));
    const unsubProducts = onSnapshot(
      productsQuery,
      (snapshot) => {
        const list: Product[] = snapshot.docs.map((d) => ({
          ...(d.data() as Omit<Product, 'id'>),
          id: d.id,
        }));
        setDbProducts(list);
      },
      (err) => handleFirestoreError(err, OperationType.LIST, 'products')
    );

    const adminsQuery = query(collection(db, 'admins'), limit(50));
    const unsubAdmins = onSnapshot(
      adminsQuery,
      (snapshot) => {
        const list: AdminUser[] = snapshot.docs.map(
          (d) => d.data() as AdminUser
        );
        setAdminsList(list);
      },
      (err) => handleFirestoreError(err, OperationType.LIST, 'admins')
    );

    return () => {
      unsubProducts();
      unsubAdmins();
    };
  }, [authReady, isAuthorizedAdmin]);

  const ownerCandidates = useMemo(
    () =>
      adminsList.filter(
        (a) => a.uid !== user?.uid && a.email.toLowerCase() !== BOOTSTRAPPED_DEV_EMAIL.toLowerCase()
      ),
    [adminsList, user?.uid]
  );

  useEffect(() => {
    if (ownerCandidates.length > 0 && !transferTargetUid) {
      const preferredOwner =
        ownerCandidates.find((a) => a.role === 'owner') || ownerCandidates[0];
      setTransferTargetUid(preferredOwner.uid);
    }
  }, [ownerCandidates, transferTargetUid]);

  const notify = (type: 'success' | 'error', text: string) => {
    setStatusBanner({ type, text });
    window.setTimeout(() => {
      setStatusBanner((curr) => (curr?.text === text ? null : curr));
    }, 5000);
  };

  const handleCopyUid = async (uid: string) => {
    try {
      await navigator.clipboard.writeText(uid);
      setCopiedUid(uid);
      window.setTimeout(() => setCopiedUid(null), 2000);
    } catch {
      notify('error', 'Não foi possível copiar automaticamente. Selecione o UID manualmente.');
    }
  };

  const handleGoogleLogin = async () => {
    setAuthError('');
    setAuthBusy(true);
    try {
      await signInWithPopup(auth, googleProvider);
    } catch (err) {
      const msg = err instanceof Error ? err.message : String(err);
      setAuthError(
        msg.includes('popup-closed-by-user')
          ? 'Login cancelado antes da conclusão.'
          : 'Não foi possível entrar com o Google. Verifique se popups estão permitidos.'
      );
    } finally {
      setAuthBusy(false);
    }
  };

  const handleEmailLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError('');
    setAuthBusy(true);
    try {
      await signInWithEmailAndPassword(
        auth,
        emailInput.trim(),
        passwordInput
      );
    } catch (err) {
      const msg = err instanceof Error ? err.message : String(err);
      if (msg.includes('operation-not-allowed')) {
        setAuthError(
          'O login por E-mail/Senha ainda não foi ativado no Firebase Console (Authentication > Sign-in method). Ative-o lá ou entre com sua conta Google.'
        );
      } else if (
        msg.includes('invalid-credential') ||
        msg.includes('wrong-password') ||
        msg.includes('user-not-found')
      ) {
        setAuthError('E-mail ou senha incorretos.');
      } else {
        setAuthError('Falha ao autenticar. Tente novamente.');
      }
    } finally {
      setAuthBusy(false);
    }
  };

  const handleSeedInitialProducts = async () => {
    setSeedingBusy(true);
    try {
      const existingIds = new Set(dbProducts.map((p) => p.id));
      const toImport = INITIAL_PRODUCTS.filter((p) => !existingIds.has(p.id));
      if (toImport.length === 0) {
        notify('success', 'Todos os 10 produtos de exemplo já estão no banco.');
        setSeedingBusy(false);
        return;
      }

      const batch = writeBatch(db);
      for (const item of toImport) {
        const sanitized = sanitizeProductPayload(item);
        const ref = doc(db, 'products', item.id);
        batch.set(ref, {
          ...sanitized,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
      }
      await batch.commit();
      notify(
        'success',
        `${toImport.length} produtos de exemplo importados para o banco em tempo real!`
      );
    } catch (err) {
      handleFirestoreError(err, OperationType.WRITE, 'products');
    } finally {
      setSeedingBusy(false);
    }
  };

  const openCreateForm = () => {
    setEditingProductId(null);
    setProductForm({
      ...EMPTY_PRODUCT_FORM,
      specs: { ...EMPTY_PRODUCT_FORM.specs },
    });
    setShowProductForm(true);
  };

  const openEditForm = (product: Product) => {
    setEditingProductId(product.id);
    setProductForm({
      name: product.name,
      brand: product.brand,
      category: product.category,
      condition: product.condition,
      price: product.price,
      stockStatus: product.stockStatus,
      featured: product.featured,
      published: product.published,
      imageUrl: product.imageUrl,
      shortDescription: product.shortDescription,
      fullDescription: product.fullDescription,
      specs: { ...product.specs },
    });
    setShowProductForm(true);
  };

  const handleSaveProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingProduct(true);
    try {
      const sanitized = sanitizeProductPayload(productForm);
      const id = editingProductId || slugifyProductId(sanitized.name);
      const productRef = doc(db, 'products', id);

      if (editingProductId) {
        await updateDoc(productRef, {
          ...sanitized,
          updatedAt: serverTimestamp(),
        });
        notify('success', `Produto "${sanitized.name}" atualizado.`);
      } else {
        await setDoc(productRef, {
          ...sanitized,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
        notify('success', `Produto "${sanitized.name}" cadastrado no catálogo.`);
      }

      setShowProductForm(false);
      setEditingProductId(null);
    } catch (err) {
      if (err instanceof Error && !err.message.startsWith('{')) {
        notify('error', err.message);
      } else {
        handleFirestoreError(err, OperationType.WRITE, 'products');
      }
    } finally {
      setSavingProduct(false);
    }
  };

  const handleToggleProductField = async (
    product: Product,
    field: 'featured' | 'published' | 'stockStatus',
    value: boolean | StockStatus
  ) => {
    try {
      await updateDoc(doc(db, 'products', product.id), {
        [field]: value,
        updatedAt: serverTimestamp(),
      });
    } catch (err) {
      handleFirestoreError(err, OperationType.UPDATE, `products/${product.id}`);
    }
  };

  const handleDeleteProduct = async (productId: string) => {
    try {
      await deleteDoc(doc(db, 'products', productId));
      setConfirmDeleteId(null);
      notify('success', 'Produto removido do banco de dados.');
    } catch (err) {
      handleFirestoreError(err, OperationType.DELETE, `products/${productId}`);
    }
  };

  const handleSaveStoreSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingSettings(true);
    try {
      const sanitized = sanitizeStoreSettingsPayload(settingsForm);
      await setDoc(doc(db, 'settings', 'store'), {
        ...sanitized,
        updatedAt: serverTimestamp(),
      });
      notify(
        'success',
        'Dados da loja atualizados em tempo real em todo o site!'
      );
    } catch (err) {
      if (err instanceof Error && !err.message.startsWith('{')) {
        notify('error', err.message);
      } else {
        handleFirestoreError(err, OperationType.WRITE, 'settings/store');
      }
    } finally {
      setSavingSettings(false);
    }
  };

  const handleAddAdmin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;
    setSavingAdmin(true);
    try {
      const sanitized = sanitizeAdminUserPayload({
        uid: newAdminUid,
        email: newAdminEmail,
        displayName: newAdminName,
        role: newAdminRole,
        addedByUid: user.uid,
      });

      const existingTarget = adminsList.find((a) => a.uid === sanitized.uid);
      if (existingTarget) {
        await updateDoc(doc(db, 'admins', sanitized.uid), {
          email: sanitized.email,
          displayName: sanitized.displayName,
          role: sanitized.role,
          addedByUid: user.uid,
          updatedAt: serverTimestamp(),
        });
      } else {
        await setDoc(doc(db, 'admins', sanitized.uid), {
          ...sanitized,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
      }

      setNewAdminUid('');
      setNewAdminEmail('');
      setNewAdminName('');
      notify(
        'success',
        `Acesso autorizado para ${sanitized.displayName} (${sanitized.role === 'owner' ? 'Proprietário' : 'Gerente'}).`
      );
    } catch (err) {
      if (err instanceof Error && !err.message.startsWith('{')) {
        notify('error', err.message);
      } else {
        handleFirestoreError(err, OperationType.WRITE, 'admins');
      }
    } finally {
      setSavingAdmin(false);
    }
  };

  const handleRemoveAdmin = async (targetUid: string) => {
    try {
      await deleteDoc(doc(db, 'admins', targetUid));
      notify('success', 'Acesso do usuário removido.');
    } catch (err) {
      handleFirestoreError(err, OperationType.DELETE, `admins/${targetUid}`);
    }
  };

  const handleTransferOwnershipAndRevokeDev = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user || !isBootstrappedDev) return;

    const target = ownerCandidates.find((a) => a.uid === transferTargetUid);
    if (!target) {
      notify(
        'error',
        'Autorize primeiro a conta do empresário cliente antes de transferir a propriedade.'
      );
      return;
    }
    if (transferConfirmText.trim().toUpperCase() !== 'TRANSFERIR') {
      notify('error', 'Digite TRANSFERIR no campo de confirmação.');
      return;
    }

    setTransferBusy(true);
    try {
      const batch = writeBatch(db);
      // 1. Ensure target user is owner
      batch.update(doc(db, 'admins', target.uid), {
        role: 'owner',
        updatedAt: serverTimestamp(),
      });

      // 2. Permanently revoke developer bootstrap email in /system/bootstrap
      if (bootstrapState) {
        batch.update(doc(db, 'system', 'bootstrap'), {
          revoked: true,
          ownerUid: target.uid,
          updatedAt: serverTimestamp(),
        });
      } else {
        batch.set(doc(db, 'system', 'bootstrap'), {
          revoked: true,
          ownerUid: target.uid,
          updatedAt: serverTimestamp(),
        });
      }

      // 3. Remove developer doc if registered in /admins
      if (ownAdminRecord) {
        batch.delete(doc(db, 'admins', user.uid));
      }

      await batch.commit();
      await signOut(auth);
    } catch (err) {
      handleFirestoreError(err, OperationType.WRITE, 'system/bootstrap');
    } finally {
      setTransferBusy(false);
    }
  };

  // --- Screen 1: Loading Auth ---
  if (!authReady || checkingAccess) {
    return (
      <div className="min-h-screen bg-[#0F131A] text-white flex items-center justify-center p-6">
        <div className="text-center space-y-3">
          <BrazCellLogo variant="dark" size="lg" />
          <p className="text-sm text-[#94A3B8]">
            Verificando credenciais administrativas...
          </p>
        </div>
      </div>
    );
  }

  // --- Screen 2: Private Login Screen (NO Sign-up) ---
  if (!user) {
    return (
      <div className="min-h-screen bg-[#0F131A] text-white flex flex-col justify-between p-6">
        <div className="max-w-md w-full mx-auto my-auto bg-[#171C26] border border-[#262E3D] rounded-xl p-6 sm:p-8">
          <div className="mb-6">
            <BrazCellLogo variant="dark" size="md" />
            <h1 className="font-display text-2xl font-bold text-white mt-5">
              Gestão da Loja
            </h1>
            <p className="text-sm text-[#94A3B8] mt-1">
              Acesso restrito aos administradores autorizados da Braz Cell.
            </p>
          </div>

          <button
            type="button"
            disabled={authBusy}
            onClick={handleGoogleLogin}
            className="w-full inline-flex items-center justify-center gap-2.5 px-4 py-3 bg-white hover:bg-[#F1F5F9] text-[#0F172A] text-sm font-semibold rounded-lg transition-colors cursor-pointer disabled:opacity-50"
          >
            <KeyRound className="w-4 h-4 text-[#1E54D7]" />
            <span>Entrar com Google</span>
          </button>

          <div className="my-6 flex items-center gap-3">
            <div className="h-px flex-1 bg-[#262E3D]" />
            <span className="text-xs text-[#64748B]">ou com e-mail e senha</span>
            <div className="h-px flex-1 bg-[#262E3D]" />
          </div>

          <form onSubmit={handleEmailLogin} className="space-y-4">
            <div>
              <label
                htmlFor="admin-email"
                className="block text-xs font-semibold text-[#CBD5E1] mb-1.5"
              >
                E-mail corporativo
              </label>
              <input
                id="admin-email"
                type="email"
                required
                value={emailInput}
                onChange={(e) => setEmailInput(e.target.value)}
                placeholder="contato@brazcell.com"
                className="w-full px-3.5 py-2.5 bg-[#0F131A] border border-[#262E3D] rounded-lg text-sm text-white placeholder:text-[#64748B] focus:outline-none focus:ring-2 focus:ring-[#1E54D7]"
              />
            </div>

            <div>
              <label
                htmlFor="admin-password"
                className="block text-xs font-semibold text-[#CBD5E1] mb-1.5"
              >
                Senha
              </label>
              <input
                id="admin-password"
                type="password"
                required
                value={passwordInput}
                onChange={(e) => setPasswordInput(e.target.value)}
                placeholder="••••••••"
                className="w-full px-3.5 py-2.5 bg-[#0F131A] border border-[#262E3D] rounded-lg text-sm text-white placeholder:text-[#64748B] focus:outline-none focus:ring-2 focus:ring-[#1E54D7]"
              />
            </div>

            {authError && (
              <p className="text-xs font-medium text-[#FCA5A5] bg-[#7F1D1D]/30 border border-[#991B1B] rounded-lg p-3 leading-relaxed">
                {authError}
              </p>
            )}

            <button
              type="submit"
              disabled={authBusy}
              className="w-full py-3 bg-[#1E54D7] hover:bg-[#2B66F6] text-white text-sm font-semibold rounded-lg transition-colors cursor-pointer disabled:opacity-50"
            >
              {authBusy ? 'Entrando...' : 'Entrar no Painel'}
            </button>
          </form>

          <div className="mt-6 pt-5 border-t border-[#262E3D] flex items-center justify-between">
            <button
              type="button"
              onClick={onExitAdmin}
              className="inline-flex items-center gap-1.5 text-xs font-medium text-[#94A3B8] hover:text-white transition-colors cursor-pointer"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Voltar para a loja pública</span>
            </button>
            <span className="text-[11px] text-[#64748B]">Sem cadastro público</span>
          </div>
        </div>
      </div>
    );
  }

  // --- Screen 3: Signed in, but email not verified OR not authorized ---
  if (!isAuthorizedAdmin) {
    return (
      <div className="min-h-screen bg-[#0F131A] text-white flex items-center justify-center p-6">
        <div className="max-w-lg w-full bg-[#171C26] border border-[#262E3D] rounded-xl p-6 sm:p-8">
          <div className="flex items-center gap-3 text-[#FBBF24] mb-4">
            <ShieldAlert className="w-6 h-6 shrink-0" />
            <h1 className="font-display text-xl font-bold text-white">
              {!user.emailVerified
                ? 'Confirme seu e-mail para continuar'
                : 'Conta aguardando autorização'}
            </h1>
          </div>

          {!user.emailVerified ? (
            <div className="space-y-4">
              <p className="text-sm text-[#CBD5E1] leading-relaxed">
                Por segurança, apenas contas com e-mail verificado podem acessar
                o painel da loja. Verifique sua caixa de entrada para{' '}
                <strong className="text-white">{user.email}</strong>.
              </p>
              <button
                type="button"
                onClick={async () => {
                  await sendEmailVerification(user);
                  setVerificationSent(true);
                }}
                className="px-4 py-2.5 bg-[#1E54D7] hover:bg-[#2B66F6] text-white text-xs font-semibold rounded-lg transition-colors cursor-pointer"
              >
                {verificationSent
                  ? 'E-mail de verificação reenviado!'
                  : 'Reenviar e-mail de verificação'}
              </button>
            </div>
          ) : (
            <div className="space-y-4">
              <p className="text-sm text-[#CBD5E1] leading-relaxed">
                Você entrou com <strong className="text-white">{user.email}</strong>,
                mas este usuário ainda não está na lista de lojistas autorizados
                da Braz Cell.
              </p>
              <p className="text-xs text-[#94A3B8] leading-relaxed">
                Se você é o proprietário da loja, copie o código{' '}
                <strong className="text-white">UID</strong> abaixo e envie ao
                responsável atual para liberar seu acesso:
              </p>

              <div className="bg-[#0F131A] border border-[#262E3D] rounded-lg p-3.5 flex items-center justify-between gap-3">
                <div className="min-w-0">
                  <p className="text-[11px] uppercase tracking-wider text-[#64748B]">
                    Seu UID de Usuário
                  </p>
                  <p className="font-mono-num text-xs sm:text-sm text-white truncate mt-0.5">
                    {user.uid}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => handleCopyUid(user.uid)}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-[#1E54D7] hover:bg-[#2B66F6] text-white text-xs font-semibold rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  {copiedUid === user.uid ? (
                    <>
                      <Check className="w-3.5 h-3.5" />
                      <span>UID copiado</span>
                    </>
                  ) : (
                    <>
                      <Copy className="w-3.5 h-3.5" />
                      <span>Copiar UID</span>
                    </>
                  )}
                </button>
              </div>
            </div>
          )}

          <div className="mt-6 pt-5 border-t border-[#262E3D] flex flex-wrap items-center justify-between gap-3">
            <button
              type="button"
              onClick={onExitAdmin}
              className="inline-flex items-center gap-1.5 text-xs font-medium text-[#94A3B8] hover:text-white cursor-pointer"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Voltar para a loja pública</span>
            </button>

            <button
              type="button"
              onClick={() => signOut(auth)}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 border border-[#334155] hover:bg-white/5 text-xs font-semibold text-white rounded-lg cursor-pointer"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span>Sair da conta</span>
            </button>
          </div>
        </div>
      </div>
    );
  }

  // --- Screen 4: Authorized Admin Dashboard ---
  return (
    <div className="min-h-screen bg-[#F7F8FA] text-[#0F172A]">
      {/* Admin Top Header */}
      <header className="bg-[#0F131A] text-white border-b border-[#1E2532]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
          <div className="flex items-center gap-4 min-w-0">
            <BrazCellLogo variant="dark" size="sm" />
            <span className="hidden sm:inline text-xs text-[#94A3B8] truncate">
              Painel Administrativo · {user.email}
            </span>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={onExitAdmin}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-[#CBD5E1] hover:text-white border border-[#262E3D] rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Ver Loja Pública</span>
            </button>
            <button
              type="button"
              onClick={() => signOut(auth)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-white/10 hover:bg-white/20 text-xs font-semibold text-white rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span>Sair</span>
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Status Banner */}
        {statusBanner && (
          <div
            className={`mb-6 p-4 rounded-xl border text-sm font-medium ${
              statusBanner.type === 'success'
                ? 'bg-[#ECFDF5] border-[#BBF7D0] text-[#166534]'
                : 'bg-[#FEF2F2] border-[#FECACA] text-[#991B1B]'
            }`}
          >
            {statusBanner.text}
          </div>
        )}

        {/* Navigation Tabs */}
        <div className="flex flex-wrap items-center justify-between gap-4 pb-6 border-b border-[#E2E7F0]">
          <div className="inline-flex items-center gap-1 p-1 bg-[#E9EEF5] rounded-lg">
            <button
              type="button"
              onClick={() => setActiveTab('produtos')}
              className={`inline-flex items-center gap-2 px-4 py-2 text-xs sm:text-sm font-semibold rounded-md transition-colors cursor-pointer ${
                activeTab === 'produtos'
                  ? 'bg-white text-[#0F172A] shadow-xs'
                  : 'text-[#475569] hover:text-[#0F172A]'
              }`}
            >
              <PackagePlus className="w-4 h-4" />
              <span>Produtos ({dbProducts.length})</span>
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('loja')}
              className={`inline-flex items-center gap-2 px-4 py-2 text-xs sm:text-sm font-semibold rounded-md transition-colors cursor-pointer ${
                activeTab === 'loja'
                  ? 'bg-white text-[#0F172A] shadow-xs'
                  : 'text-[#475569] hover:text-[#0F172A]'
              }`}
            >
              <Store className="w-4 h-4" />
              <span>Dados da Loja</span>
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('acessos')}
              className={`inline-flex items-center gap-2 px-4 py-2 text-xs sm:text-sm font-semibold rounded-md transition-colors cursor-pointer ${
                activeTab === 'acessos'
                  ? 'bg-white text-[#0F172A] shadow-xs'
                  : 'text-[#475569] hover:text-[#0F172A]'
              }`}
            >
              <Users className="w-4 h-4" />
              <span>Acessos</span>
            </button>
          </div>

          <div className="text-xs text-[#64748B]">
            Perfil atual:{' '}
            <strong className="text-[#0F172A]">
              {isBootstrappedDev
                ? 'Desenvolvedor (Bootstrap inicial)'
                : isOwner
                  ? 'Proprietário'
                  : 'Gerente'}
            </strong>
          </div>
        </div>

        {/* ================= TAB 1: PRODUTOS ================= */}
        {activeTab === 'produtos' && (
          <div className="mt-6 space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div>
                <h2 className="font-display text-xl font-bold text-[#0F172A]">
                  Catálogo em Tempo Real
                </h2>
                <p className="text-sm text-[#475569]">
                  Qualquer alteração aqui atualiza imediatamente a loja pública.
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-3">
                {dbProducts.length < INITIAL_PRODUCTS.length && (
                  <button
                    type="button"
                    disabled={seedingBusy}
                    onClick={handleSeedInitialProducts}
                    className="inline-flex items-center gap-2 px-4 py-2.5 bg-white hover:bg-[#F1F5F9] border border-[#E2E7F0] text-[#0F172A] text-xs sm:text-sm font-semibold rounded-lg transition-colors cursor-pointer disabled:opacity-50"
                  >
                    <Database className="w-4 h-4 text-[#1E54D7]" />
                    <span>
                      {seedingBusy
                        ? 'Importando...'
                        : 'Importar 10 produtos de exemplo'}
                    </span>
                  </button>
                )}

                <button
                  type="button"
                  onClick={openCreateForm}
                  className="inline-flex items-center gap-2 px-4 py-2.5 bg-[#1E54D7] hover:bg-[#1642B0] text-white text-xs sm:text-sm font-semibold rounded-lg transition-colors cursor-pointer"
                >
                  <Plus className="w-4 h-4" />
                  <span>Novo Produto</span>
                </button>
              </div>
            </div>

            {/* Product Create / Edit Form */}
            {showProductForm && (
              <form
                onSubmit={handleSaveProduct}
                className="bg-white border border-[#E2E7F0] rounded-xl p-6 space-y-6"
              >
                <div className="flex items-center justify-between pb-4 border-b border-[#F1F5F9]">
                  <h3 className="font-display text-lg font-bold text-[#0F172A]">
                    {editingProductId
                      ? 'Editar Produto'
                      : 'Cadastrar Novo Produto'}
                  </h3>
                  <button
                    type="button"
                    onClick={() => setShowProductForm(false)}
                    className="text-xs font-semibold text-[#64748B] hover:text-[#0F172A] cursor-pointer"
                  >
                    Cancelar
                  </button>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  <div className="lg:col-span-2">
                    <label className="block text-xs font-semibold text-[#334155] mb-1">
                      Nome do produto *
                    </label>
                    <input
                      type="text"
                      required
                      value={productForm.name}
                      onChange={(e) =>
                        setProductForm({ ...productForm, name: e.target.value })
                      }
                      placeholder="Ex: iPhone 15 Pro 256GB Titânio Natural"
                      className="w-full px-3.5 py-2 border border-[#E2E7F0] rounded-lg text-sm"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-[#334155] mb-1">
                      Marca *
                    </label>
                    <input
                      type="text"
                      required
                      value={productForm.brand}
                      onChange={(e) =>
                        setProductForm({ ...productForm, brand: e.target.value })
                      }
                      placeholder="Ex: Apple, Samsung, Dell..."
                      className="w-full px-3.5 py-2 border border-[#E2E7F0] rounded-lg text-sm"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-[#334155] mb-1">
                      Categoria *
                    </label>
                    <select
                      value={productForm.category}
                      onChange={(e) =>
                        setProductForm({
                          ...productForm,
                          category: e.target.value as ProductCategory,
                        })
                      }
                      className="w-full px-3.5 py-2 border border-[#E2E7F0] rounded-lg text-sm bg-white"
                    >
                      {PRODUCT_CATEGORIES.map((c) => (
                        <option key={c} value={c}>
                          {c}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-[#334155] mb-1">
                      Condição *
                    </label>
                    <select
                      value={productForm.condition}
                      onChange={(e) =>
                        setProductForm({
                          ...productForm,
                          condition: e.target.value as ProductCondition,
                        })
                      }
                      className="w-full px-3.5 py-2 border border-[#E2E7F0] rounded-lg text-sm bg-white"
                    >
                      {PRODUCT_CONDITIONS.map((cond) => (
                        <option key={cond} value={cond}>
                          {cond}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-[#334155] mb-1">
                      Preço à vista (R$) *
                    </label>
                    <input
                      type="number"
                      step="0.01"
                      min="0"
                      required
                      value={productForm.price}
                      onChange={(e) =>
                        setProductForm({
                          ...productForm,
                          price: Number(e.target.value),
                        })
                      }
                      className="w-full px-3.5 py-2 border border-[#E2E7F0] rounded-lg text-sm font-mono-num"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-[#334155] mb-1">
                      Status de Estoque *
                    </label>
                    <select
                      value={productForm.stockStatus}
                      onChange={(e) =>
                        setProductForm({
                          ...productForm,
                          stockStatus: e.target.value as StockStatus,
                        })
                      }
                      className="w-full px-3.5 py-2 border border-[#E2E7F0] rounded-lg text-sm bg-white"
                    >
                      {STOCK_STATUSES.map((st) => (
                        <option key={st} value={st}>
                          {st}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-[#334155] mb-1">
                      Escolher imagem da galeria
                    </label>
                    <select
                      value={
                        BUILTIN_STUDIO_IMAGES.some(
                          (img) => img.url === productForm.imageUrl
                        )
                          ? productForm.imageUrl
                          : ''
                      }
                      onChange={(e) => {
                        if (e.target.value) {
                          setProductForm({
                            ...productForm,
                            imageUrl: e.target.value,
                          });
                        }
                      }}
                      className="w-full px-3.5 py-2 border border-[#E2E7F0] rounded-lg text-sm bg-white"
                    >
                      <option value="">URL personalizada abaixo</option>
                      {BUILTIN_STUDIO_IMAGES.map((img) => (
                        <option key={img.url} value={img.url}>
                          {img.label}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-[#334155] mb-1">
                      URL da imagem *
                    </label>
                    <input
                      type="text"
                      required
                      value={productForm.imageUrl}
                      onChange={(e) =>
                        setProductForm({
                          ...productForm,
                          imageUrl: e.target.value,
                        })
                      }
                      placeholder="https://... ou /src/assets/..."
                      className="w-full px-3.5 py-2 border border-[#E2E7F0] rounded-lg text-sm"
                    />
                  </div>
                </div>

                <div className="flex flex-wrap gap-6">
                  <label className="inline-flex items-center gap-2 text-sm font-medium text-[#0F172A] cursor-pointer">
                    <input
                      type="checkbox"
                      checked={productForm.featured}
                      onChange={(e) =>
                        setProductForm({
                          ...productForm,
                          featured: e.target.checked,
                        })
                      }
                      className="w-4 h-4 accent-[#1E54D7]"
                    />
                    <span>Destacar no topo do catálogo</span>
                  </label>

                  <label className="inline-flex items-center gap-2 text-sm font-medium text-[#0F172A] cursor-pointer">
                    <input
                      type="checkbox"
                      checked={productForm.published}
                      onChange={(e) =>
                        setProductForm({
                          ...productForm,
                          published: e.target.checked,
                        })
                      }
                      className="w-4 h-4 accent-[#1E54D7]"
                    />
                    <span>Visível no site público</span>
                  </label>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-[#334155] mb-1">
                      Descrição curta (resumo)
                    </label>
                    <textarea
                      rows={3}
                      value={productForm.shortDescription}
                      onChange={(e) =>
                        setProductForm({
                          ...productForm,
                          shortDescription: e.target.value,
                        })
                      }
                      className="w-full px-3.5 py-2 border border-[#E2E7F0] rounded-lg text-sm"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-[#334155] mb-1">
                      Descrição completa (página do produto)
                    </label>
                    <textarea
                      rows={3}
                      value={productForm.fullDescription}
                      onChange={(e) =>
                        setProductForm({
                          ...productForm,
                          fullDescription: e.target.value,
                        })
                      }
                      className="w-full px-3.5 py-2 border border-[#E2E7F0] rounded-lg text-sm"
                    />
                  </div>
                </div>

                {/* Full 9-Field Technical Specification Sheet */}
                <div className="pt-4 border-t border-[#F1F5F9]">
                  <h4 className="font-display text-sm font-bold text-[#0F172A] mb-3">
                    Ficha Técnica Completa
                  </h4>
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                    {[
                      { key: 'storage', label: 'Armazenamento', ph: 'Ex: 256 GB NVMe' },
                      { key: 'ram', label: 'Memória RAM', ph: 'Ex: 8 GB' },
                      { key: 'processor', label: 'Processador', ph: 'Ex: Apple A17 Pro' },
                      { key: 'screen', label: 'Tela', ph: 'Ex: 6,1" OLED 120Hz' },
                      { key: 'cameraVideo', label: 'Câmera / Vídeo', ph: 'Ex: Tripla 48MP · 4K' },
                      { key: 'batteryPower', label: 'Bateria / Energia', ph: 'Ex: 4.000 mAh / Fonte 65W' },
                      { key: 'color', label: 'Cor', ph: 'Ex: Titânio Natural' },
                      { key: 'warranty', label: 'Garantia', ph: 'Ex: 12 meses' },
                      { key: 'includedItems', label: 'Itens Inclusos', ph: 'Ex: Aparelho, cabo USB-C' },
                    ].map((field) => (
                      <div key={field.key}>
                        <label className="block text-xs font-semibold text-[#334155] mb-1">
                          {field.label}
                        </label>
                        <input
                          type="text"
                          value={
                            productForm.specs[
                              field.key as keyof typeof productForm.specs
                            ]
                          }
                          onChange={(e) =>
                            setProductForm({
                              ...productForm,
                              specs: {
                                ...productForm.specs,
                                [field.key]: e.target.value,
                              },
                            })
                          }
                          placeholder={field.ph}
                          className="w-full px-3 py-2 border border-[#E2E7F0] rounded-lg text-sm"
                        />
                      </div>
                    ))}
                  </div>
                </div>

                <div className="flex items-center justify-end gap-3 pt-4 border-t border-[#F1F5F9]">
                  <button
                    type="button"
                    onClick={() => setShowProductForm(false)}
                    className="px-4 py-2.5 text-sm font-semibold text-[#475569] hover:text-[#0F172A] cursor-pointer"
                  >
                    Cancelar
                  </button>
                  <button
                    type="submit"
                    disabled={savingProduct}
                    className="px-6 py-2.5 bg-[#1E54D7] hover:bg-[#1642B0] text-white text-sm font-semibold rounded-lg transition-colors cursor-pointer disabled:opacity-50"
                  >
                    {savingProduct
                      ? 'Salvando...'
                      : editingProductId
                        ? 'Salvar Alterações'
                        : 'Cadastrar Produto'}
                  </button>
                </div>
              </form>
            )}

            {/* Empty Database Guidance */}
            {dbProducts.length === 0 ? (
              <div className="bg-white border border-[#E2E7F0] rounded-xl p-10 text-center">
                <Database className="w-10 h-10 text-[#1E54D7] mx-auto mb-3" />
                <h3 className="font-display text-lg font-bold text-[#0F172A] mb-2">
                  Nenhum produto salvo no banco ainda
                </h3>
                <p className="text-sm text-[#475569] max-w-md mx-auto mb-6">
                  Atualmente o site exibe os 10 itens iniciais de demonstração.
                  Importe-os para o banco de dados para editar preços, estoque e
                  descrições em tempo real.
                </p>
                <button
                  type="button"
                  disabled={seedingBusy}
                  onClick={handleSeedInitialProducts}
                  className="inline-flex items-center gap-2 px-5 py-3 bg-[#1E54D7] hover:bg-[#1642B0] text-white text-sm font-semibold rounded-lg transition-colors cursor-pointer"
                >
                  <Database className="w-4 h-4" />
                  <span>
                    {seedingBusy
                      ? 'Importando...'
                      : 'Importar 10 produtos de exemplo agora'}
                  </span>
                </button>
              </div>
            ) : (
              <div className="bg-white border border-[#E2E7F0] rounded-xl overflow-hidden">
                <div className="overflow-x-auto">
                  <table className="w-full text-sm text-left border-collapse">
                    <thead>
                      <tr className="border-b border-[#E2E7F0] bg-[#F8FAFC] text-xs font-semibold text-[#475569]">
                        <th className="py-3.5 px-4">Produto</th>
                        <th className="py-3.5 px-4">Preço</th>
                        <th className="py-3.5 px-4">Estoque</th>
                        <th className="py-3.5 px-4">Visibilidade</th>
                        <th className="py-3.5 px-4 text-right">Ações</th>
                      </tr>
                    </thead>
                    <tbody>
                      {dbProducts.map((product) => (
                        <tr
                          key={product.id}
                          className="border-b border-[#F1F5F9] last:border-b-0 hover:bg-[#F8FAFC]/60"
                        >
                          <td className="py-3.5 px-4">
                            <div className="flex items-center gap-3">
                              <div className="w-14 h-11 rounded-md overflow-hidden bg-[#ECEFF4] border border-[#E2E7F0] shrink-0">
                                <ProductImageRenderer
                                  imageUrl={product.imageUrl}
                                  alt={product.name}
                                />
                              </div>
                              <div className="min-w-0">
                                <p className="font-semibold text-[#0F172A] truncate max-w-[260px]">
                                  {product.name}
                                </p>
                                <p className="text-xs text-[#64748B]">
                                  {product.brand} · {product.category} ·{' '}
                                  {product.condition}
                                </p>
                              </div>
                            </div>
                          </td>

                          <td className="py-3.5 px-4 font-mono-num font-bold text-[#0F172A] whitespace-nowrap">
                            {formatBRL(product.price)}
                          </td>

                          <td className="py-3.5 px-4">
                            <select
                              value={product.stockStatus}
                              onChange={(e) =>
                                handleToggleProductField(
                                  product,
                                  'stockStatus',
                                  e.target.value as StockStatus
                                )
                              }
                              aria-label={`Estoque de ${product.name}`}
                              className="px-2.5 py-1.5 border border-[#E2E7F0] rounded-md text-xs font-medium bg-white"
                            >
                              {STOCK_STATUSES.map((st) => (
                                <option key={st} value={st}>
                                  {st}
                                </option>
                              ))}
                            </select>
                          </td>

                          <td className="py-3.5 px-4">
                            <div className="flex items-center gap-2">
                              <button
                                type="button"
                                onClick={() =>
                                  handleToggleProductField(
                                    product,
                                    'featured',
                                    !product.featured
                                  )
                                }
                                title="Alternar destaque"
                                className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-xs font-semibold border cursor-pointer ${
                                  product.featured
                                    ? 'bg-[#EFF4FF] border-[#BFDBFE] text-[#1E54D7]'
                                    : 'bg-white border-[#E2E7F0] text-[#64748B]'
                                }`}
                              >
                                <Star className="w-3.5 h-3.5" />
                                <span>Destaque</span>
                              </button>

                              <button
                                type="button"
                                onClick={() =>
                                  handleToggleProductField(
                                    product,
                                    'published',
                                    !product.published
                                  )
                                }
                                title="Exibir ou ocultar no site"
                                className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-xs font-semibold border cursor-pointer ${
                                  product.published
                                    ? 'bg-[#ECFDF5] border-[#BBF7D0] text-[#15803D]'
                                    : 'bg-[#F1F5F9] border-[#CBD5E1] text-[#475569]'
                                }`}
                              >
                                {product.published ? (
                                  <>
                                    <Eye className="w-3.5 h-3.5" />
                                    <span>Visível</span>
                                  </>
                                ) : (
                                  <>
                                    <EyeOff className="w-3.5 h-3.5" />
                                    <span>Oculto</span>
                                  </>
                                )}
                              </button>
                            </div>
                          </td>

                          <td className="py-3.5 px-4 text-right whitespace-nowrap">
                            {confirmDeleteId === product.id ? (
                              <div className="inline-flex items-center gap-2">
                                <button
                                  type="button"
                                  onClick={() => handleDeleteProduct(product.id)}
                                  className="px-2.5 py-1 bg-[#B91C1C] text-white text-xs font-semibold rounded cursor-pointer"
                                >
                                  Confirmar
                                </button>
                                <button
                                  type="button"
                                  onClick={() => setConfirmDeleteId(null)}
                                  className="px-2.5 py-1 border border-[#E2E7F0] text-xs font-semibold rounded cursor-pointer"
                                >
                                  Cancelar
                                </button>
                              </div>
                            ) : (
                              <div className="inline-flex items-center gap-2">
                                <button
                                  type="button"
                                  onClick={() => openEditForm(product)}
                                  className="inline-flex items-center gap-1 px-2.5 py-1.5 border border-[#E2E7F0] hover:bg-[#F1F5F9] rounded-md text-xs font-semibold text-[#0F172A] cursor-pointer"
                                >
                                  <Pencil className="w-3.5 h-3.5" />
                                  <span>Editar</span>
                                </button>
                                <button
                                  type="button"
                                  onClick={() => setConfirmDeleteId(product.id)}
                                  className="inline-flex items-center gap-1 px-2.5 py-1.5 border border-[#FECACA] hover:bg-[#FEF2F2] rounded-md text-xs font-semibold text-[#B91C1C] cursor-pointer"
                                >
                                  <Trash2 className="w-3.5 h-3.5" />
                                  <span>Excluir</span>
                                </button>
                              </div>
                            )}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}
          </div>
        )}

        {/* ================= TAB 2: DADOS DA LOJA ================= */}
        {activeTab === 'loja' && (
          <form
            onSubmit={handleSaveStoreSettings}
            className="mt-6 bg-white border border-[#E2E7F0] rounded-xl p-6 sm:p-8 max-w-4xl space-y-6"
          >
            <div>
              <h2 className="font-display text-xl font-bold text-[#0F172A]">
                Informações Públicas da Loja
              </h2>
              <p className="text-sm text-[#475569] mt-1">
                Altere WhatsApp, telefone, endereço e horários sem mexer no
                código.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-[#334155] mb-1">
                  Nome da empresa
                </label>
                <input
                  type="text"
                  required
                  value={settingsForm.companyName}
                  onChange={(e) =>
                    setSettingsForm({
                      ...settingsForm,
                      companyName: e.target.value,
                    })
                  }
                  className="w-full px-3.5 py-2.5 border border-[#E2E7F0] rounded-lg text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#334155] mb-1">
                  WhatsApp (DDI + DDD + número, somente dígitos)
                </label>
                <input
                  type="text"
                  required
                  value={settingsForm.whatsappNumber}
                  onChange={(e) =>
                    setSettingsForm({
                      ...settingsForm,
                      whatsappNumber: e.target.value,
                    })
                  }
                  placeholder="5563985026788"
                  className="w-full px-3.5 py-2.5 border border-[#E2E7F0] rounded-lg text-sm font-mono-num"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#334155] mb-1">
                  Telefone exibido no site
                </label>
                <input
                  type="text"
                  required
                  value={settingsForm.phoneDisplay}
                  onChange={(e) =>
                    setSettingsForm({
                      ...settingsForm,
                      phoneDisplay: e.target.value,
                    })
                  }
                  className="w-full px-3.5 py-2.5 border border-[#E2E7F0] rounded-lg text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#334155] mb-1">
                  Telefone fixo / secundário
                </label>
                <input
                  type="text"
                  value={settingsForm.landline}
                  onChange={(e) =>
                    setSettingsForm({
                      ...settingsForm,
                      landline: e.target.value,
                    })
                  }
                  className="w-full px-3.5 py-2.5 border border-[#E2E7F0] rounded-lg text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#334155] mb-1">
                  Instagram
                </label>
                <input
                  type="text"
                  value={settingsForm.instagramHandle}
                  onChange={(e) =>
                    setSettingsForm({
                      ...settingsForm,
                      instagramHandle: e.target.value,
                    })
                  }
                  className="w-full px-3.5 py-2.5 border border-[#E2E7F0] rounded-lg text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#334155] mb-1">
                  Endereço completo
                </label>
                <input
                  type="text"
                  required
                  value={settingsForm.address}
                  onChange={(e) =>
                    setSettingsForm({
                      ...settingsForm,
                      address: e.target.value,
                    })
                  }
                  className="w-full px-3.5 py-2.5 border border-[#E2E7F0] rounded-lg text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#334155] mb-1">
                  Horário Segunda à Sexta
                </label>
                <input
                  type="text"
                  value={settingsForm.hoursWeekday}
                  onChange={(e) =>
                    setSettingsForm({
                      ...settingsForm,
                      hoursWeekday: e.target.value,
                    })
                  }
                  className="w-full px-3.5 py-2.5 border border-[#E2E7F0] rounded-lg text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#334155] mb-1">
                  Horário Sábado
                </label>
                <input
                  type="text"
                  value={settingsForm.hoursSaturday}
                  onChange={(e) =>
                    setSettingsForm({
                      ...settingsForm,
                      hoursSaturday: e.target.value,
                    })
                  }
                  className="w-full px-3.5 py-2.5 border border-[#E2E7F0] rounded-lg text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#334155] mb-1">
                  Horário Domingo
                </label>
                <input
                  type="text"
                  value={settingsForm.hoursSunday}
                  onChange={(e) =>
                    setSettingsForm({
                      ...settingsForm,
                      hoursSunday: e.target.value,
                    })
                  }
                  className="w-full px-3.5 py-2.5 border border-[#E2E7F0] rounded-lg text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#334155] mb-1">
                  Horário Leva e Traz (Coleta)
                </label>
                <input
                  type="text"
                  value={settingsForm.pickupHours}
                  onChange={(e) =>
                    setSettingsForm({
                      ...settingsForm,
                      pickupHours: e.target.value,
                    })
                  }
                  className="w-full px-3.5 py-2.5 border border-[#E2E7F0] rounded-lg text-sm"
                />
              </div>
            </div>

            <div className="pt-4 border-t border-[#F1F5F9] flex items-center justify-between gap-4">
              <button
                type="button"
                onClick={() => setSettingsForm(DEFAULT_STORE_SETTINGS)}
                className="text-xs font-semibold text-[#64748B] hover:text-[#0F172A] cursor-pointer"
              >
                Restaurar valores padrão Braz Cell
              </button>

              <button
                type="submit"
                disabled={savingSettings}
                className="px-6 py-2.5 bg-[#1E54D7] hover:bg-[#1642B0] text-white text-sm font-semibold rounded-lg transition-colors cursor-pointer disabled:opacity-50"
              >
                {savingSettings ? 'Salvando...' : 'Salvar Dados da Loja'}
              </button>
            </div>
          </form>
        )}

        {/* ================= TAB 3: ACESSOS E TRANSFERÊNCIA ================= */}
        {activeTab === 'acessos' && (
          <div className="mt-6 space-y-6 max-w-5xl">
            {/* Step-by-step Onboarding Guide for Client Entrepreneur */}
            <div className="bg-white border border-[#E2E7F0] rounded-xl p-6">
              <h2 className="font-display text-lg font-bold text-[#0F172A] mb-3">
                Passo a passo para autorizar a conta do empresário cliente
              </h2>
              <ol className="space-y-2 text-sm text-[#475569] list-decimal list-inside">
                <li>
                  Envie o link oculto do painel ao cliente e peça para ele fazer
                  login com a conta Google dele.
                </li>
                <li>
                  Na tela de acesso restrito que aparecer para ele, haverá um
                  botão <strong className="text-[#0F172A]">"Copiar UID"</strong>{' '}
                  — peça para ele copiar e enviar esse UID e o e-mail dele.
                </li>
                <li>
                  Cadastre o UID e o e-mail dele no formulário abaixo como{' '}
                  <strong className="text-[#0F172A]">Proprietário</strong>.
                </li>
                <li>
                  Depois de confirmar que o empresário já acessa o painel
                  normalmente, use a seção{' '}
                  <strong className="text-[#0F172A]">
                    "Transferir Propriedade e Remover Meu Acesso"
                  </strong>{' '}
                  para revogar definitivamente o e-mail de desenvolvedor.
                </li>
              </ol>
            </div>

            {/* Authorized Admins List */}
            <div className="bg-white border border-[#E2E7F0] rounded-xl p-6">
              <div className="flex items-center justify-between gap-4 mb-4">
                <h3 className="font-display text-lg font-bold text-[#0F172A]">
                  Lojistas Autorizados ({adminsList.length})
                </h3>
                <div className="flex items-center gap-2 text-xs text-[#64748B]">
                  <span>Seu UID:</span>
                  <code className="font-mono-num bg-[#F1F5F9] px-2 py-1 rounded text-[#0F172A]">
                    {user.uid.slice(0, 12)}...
                  </code>
                  <button
                    type="button"
                    onClick={() => handleCopyUid(user.uid)}
                    className="inline-flex items-center gap-1 text-[#1E54D7] font-semibold hover:underline cursor-pointer"
                  >
                    <Copy className="w-3.5 h-3.5" />
                    <span>
                      {copiedUid === user.uid ? 'Copiado!' : 'Copiar UID'}
                    </span>
                  </button>
                </div>
              </div>

              {adminsList.length === 0 ? (
                <p className="text-sm text-[#64748B] py-4">
                  Nenhum lojista cadastrado na coleção de administradores ainda.
                  Use o formulário abaixo para autorizar o empresário cliente.
                </p>
              ) : (
                <div className="divide-y divide-[#F1F5F9]">
                  {adminsList.map((admin) => (
                    <div
                      key={admin.uid}
                      className="py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                    >
                      <div>
                        <p className="text-sm font-bold text-[#0F172A]">
                          {admin.displayName}{' '}
                          <span className="font-normal text-xs text-[#1E54D7]">
                            ·{' '}
                            {admin.role === 'owner'
                              ? 'Proprietário'
                              : 'Gerente'}
                          </span>
                        </p>
                        <p className="text-xs text-[#475569]">{admin.email}</p>
                        <p className="font-mono-num text-[11px] text-[#64748B] mt-0.5">
                          UID: {admin.uid}
                        </p>
                      </div>

                      <div className="flex items-center gap-2 shrink-0">
                        <button
                          type="button"
                          onClick={() => handleCopyUid(admin.uid)}
                          className="inline-flex items-center gap-1 px-3 py-1.5 border border-[#E2E7F0] hover:bg-[#F8FAFC] rounded-lg text-xs font-semibold text-[#0F172A] cursor-pointer"
                        >
                          <Copy className="w-3.5 h-3.5" />
                          <span>
                            {copiedUid === admin.uid ? 'Copiado' : 'Copiar UID'}
                          </span>
                        </button>

                        {isOwner && admin.uid !== user.uid && (
                          <button
                            type="button"
                            onClick={() => handleRemoveAdmin(admin.uid)}
                            className="inline-flex items-center gap-1 px-3 py-1.5 border border-[#FECACA] hover:bg-[#FEF2F2] rounded-lg text-xs font-semibold text-[#B91C1C] cursor-pointer"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                            <span>Remover</span>
                          </button>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Authorize New Store Owner / Manager Form */}
            {isOwner && (
              <form
                onSubmit={handleAddAdmin}
                className="bg-white border border-[#E2E7F0] rounded-xl p-6 space-y-4"
              >
                <div className="flex items-center gap-2">
                  <UserPlus className="w-5 h-5 text-[#1E54D7]" />
                  <h3 className="font-display text-lg font-bold text-[#0F172A]">
                    Autorizar Nova Conta de Lojista
                  </h3>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-[#334155] mb-1">
                      UID do usuário *
                    </label>
                    <input
                      type="text"
                      required
                      value={newAdminUid}
                      onChange={(e) => setNewAdminUid(e.target.value)}
                      placeholder="Cole aqui o UID copiado"
                      className="w-full px-3.5 py-2.5 border border-[#E2E7F0] rounded-lg text-sm font-mono-num"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-[#334155] mb-1">
                      E-mail da conta *
                    </label>
                    <input
                      type="email"
                      required
                      value={newAdminEmail}
                      onChange={(e) => setNewAdminEmail(e.target.value)}
                      placeholder="empresario@gmail.com"
                      className="w-full px-3.5 py-2.5 border border-[#E2E7F0] rounded-lg text-sm"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-[#334155] mb-1">
                      Nome do responsável
                    </label>
                    <input
                      type="text"
                      value={newAdminName}
                      onChange={(e) => setNewAdminName(e.target.value)}
                      placeholder="Ex: Proprietário Braz Cell"
                      className="w-full px-3.5 py-2.5 border border-[#E2E7F0] rounded-lg text-sm"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-[#334155] mb-1">
                      Nível de permissão
                    </label>
                    <select
                      value={newAdminRole}
                      onChange={(e) =>
                        setNewAdminRole(e.target.value as AdminRole)
                      }
                      className="w-full px-3.5 py-2.5 border border-[#E2E7F0] rounded-lg text-sm bg-white"
                    >
                      <option value="owner">
                        Proprietário (controle total e acessos)
                      </option>
                      <option value="manager">
                        Gerente (produtos e dados da loja)
                      </option>
                    </select>
                  </div>
                </div>

                <div className="pt-2">
                  <button
                    type="submit"
                    disabled={savingAdmin}
                    className="inline-flex items-center gap-2 px-5 py-2.5 bg-[#1E54D7] hover:bg-[#1642B0] text-white text-sm font-semibold rounded-lg transition-colors cursor-pointer disabled:opacity-50"
                  >
                    <ShieldCheck className="w-4 h-4" />
                    <span>
                      {savingAdmin ? 'Autorizando...' : 'Autorizar Lojista'}
                    </span>
                  </button>
                </div>
              </form>
            )}

            {/* Transfer Ownership & Revoke Developer Access */}
            {isBootstrappedDev && (
              <form
                onSubmit={handleTransferOwnershipAndRevokeDev}
                className="bg-[#FEF2F2] border border-[#FECACA] rounded-xl p-6 space-y-4"
              >
                <div className="flex items-start gap-3">
                  <AlertTriangle className="w-6 h-6 text-[#B91C1C] shrink-0 mt-0.5" />
                  <div>
                    <h3 className="font-display text-lg font-bold text-[#7F1D1D]">
                      Transferir Propriedade e Remover Meu Acesso
                    </h3>
                    <p className="text-sm text-[#991B1B] mt-1 leading-relaxed">
                      Ao executar esta ação após entregar o site, o e-mail de
                      desenvolvedor ({BOOTSTRAPPED_DEV_EMAIL}) será
                      definitivamente revogado nas regras de segurança do banco
                      de dados e você será desconectado imediatamente.
                    </p>
                  </div>
                </div>

                {ownerCandidates.length === 0 ? (
                  <p className="text-xs font-semibold text-[#991B1B] bg-white/80 border border-[#FECACA] rounded-lg p-3">
                    Autorize primeiro a conta do empresário cliente no
                    formulário acima antes de transferir a propriedade.
                  </p>
                ) : (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-semibold text-[#7F1D1D] mb-1">
                        Novo Proprietário definitivo
                      </label>
                      <select
                        value={transferTargetUid}
                        onChange={(e) => setTransferTargetUid(e.target.value)}
                        className="w-full px-3.5 py-2.5 bg-white border border-[#FECACA] rounded-lg text-sm text-[#0F172A]"
                      >
                        {ownerCandidates.map((cand) => (
                          <option key={cand.uid} value={cand.uid}>
                            {cand.displayName} ({cand.email})
                          </option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label className="block text-xs font-semibold text-[#7F1D1D] mb-1">
                        Digite TRANSFERIR para confirmar
                      </label>
                      <input
                        type="text"
                        value={transferConfirmText}
                        onChange={(e) => setTransferConfirmText(e.target.value)}
                        placeholder="TRANSFERIR"
                        className="w-full px-3.5 py-2.5 bg-white border border-[#FECACA] rounded-lg text-sm text-[#0F172A]"
                      />
                    </div>
                  </div>
                )}

                <button
                  type="submit"
                  disabled={transferBusy || ownerCandidates.length === 0}
                  className="px-5 py-2.5 bg-[#B91C1C] hover:bg-[#991B1B] text-white text-sm font-semibold rounded-lg transition-colors cursor-pointer disabled:opacity-45 disabled:cursor-not-allowed"
                >
                  {transferBusy
                    ? 'Transferindo e revogando...'
                    : 'Transferir Propriedade e Remover Meu Acesso'}
                </button>
              </form>
            )}
          </div>
        )}
      </main>
    </div>
  );
};
