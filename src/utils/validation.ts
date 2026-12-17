import type {
  AdminUser,
  Product,
  ProductCategory,
  ProductCondition,
  StockStatus,
  StoreSettings,
} from '../types/store';

export const PRODUCT_CATEGORIES: ProductCategory[] = [
  'Celulares',
  'Notebooks',
  'PCs',
  'Tablets',
  'Acessórios',
];

export const PRODUCT_CONDITIONS: ProductCondition[] = ['Novo', 'Seminovo'];

export const STOCK_STATUSES: StockStatus[] = [
  'Em estoque',
  'Sob consulta',
  'Esgotado',
];

const ID_PATTERN = /^[a-zA-Z0-9_-]{1,128}$/;
const WHATSAPP_PATTERN = /^[0-9]{10,15}$/;

export function isValidFirestoreId(id: string): boolean {
  return ID_PATTERN.test(id);
}

export function slugifyProductId(name: string): string {
  const base = name
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 60);
  const suffix = Math.random().toString(36).slice(2, 6);
  return `${base || 'produto'}-${suffix}`;
}

function clampString(val: string, max: number): string {
  return val.trim().slice(0, max);
}

export function sanitizeProductPayload(
  input: Omit<Product, 'id' | 'createdAt' | 'updatedAt'>
): Omit<Product, 'id' | 'createdAt' | 'updatedAt'> {
  const name = clampString(input.name, 120);
  const brand = clampString(input.brand, 60);
  if (name.length < 2) {
    throw new Error('O nome do produto deve ter pelo menos 2 caracteres.');
  }
  if (brand.length < 1) {
    throw new Error('Informe a marca do produto.');
  }
  const price = Number(input.price);
  if (!Number.isFinite(price) || price < 0 || price > 1000000) {
    throw new Error('Informe um preço válido entre R$ 0 e R$ 1.000.000.');
  }
  const imageUrl = clampString(input.imageUrl, 1000);
  if (imageUrl.length < 1) {
    throw new Error('Informe a imagem do produto.');
  }

  return {
    name,
    brand,
    category: PRODUCT_CATEGORIES.includes(input.category)
      ? input.category
      : 'Celulares',
    condition: PRODUCT_CONDITIONS.includes(input.condition)
      ? input.condition
      : 'Novo',
    price: Math.round(price * 100) / 100,
    stockStatus: STOCK_STATUSES.includes(input.stockStatus)
      ? input.stockStatus
      : 'Em estoque',
    featured: Boolean(input.featured),
    published: Boolean(input.published),
    imageUrl,
    shortDescription: clampString(input.shortDescription, 280),
    fullDescription: clampString(input.fullDescription, 3000),
    specs: {
      storage: clampString(input.specs.storage || 'Não informado', 120),
      ram: clampString(input.specs.ram || 'Não informado', 120),
      processor: clampString(input.specs.processor || 'Não informado', 120),
      screen: clampString(input.specs.screen || 'Não informado', 120),
      cameraVideo: clampString(input.specs.cameraVideo || 'Não informado', 200),
      batteryPower: clampString(input.specs.batteryPower || 'Não informado', 200),
      color: clampString(input.specs.color || 'Não informado', 80),
      warranty: clampString(input.specs.warranty || 'Garantia Braz Cell', 120),
      includedItems: clampString(input.specs.includedItems || 'Conforme fabricante', 400),
    },
  };
}

export function sanitizeStoreSettingsPayload(
  input: StoreSettings
): Omit<StoreSettings, 'updatedAt'> {
  const companyName = clampString(input.companyName, 100);
  const whatsappDigits = input.whatsappNumber.replace(/\D/g, '').slice(0, 20);
  const phoneDisplay = clampString(input.phoneDisplay, 30);
  const address = clampString(input.address, 220);

  if (companyName.length < 2) {
    throw new Error('Nome da empresa deve ter ao menos 2 caracteres.');
  }
  if (!WHATSAPP_PATTERN.test(whatsappDigits)) {
    throw new Error(
      'WhatsApp deve conter entre 10 e 15 dígitos numéricos (ex: 5563985026788).'
    );
  }
  if (phoneDisplay.length < 8) {
    throw new Error('Informe um telefone de exibição válido.');
  }
  if (address.length < 5) {
    throw new Error('Informe o endereço completo da loja.');
  }

  return {
    companyName,
    whatsappNumber: whatsappDigits,
    phoneDisplay,
    landline: clampString(input.landline, 30),
    instagramHandle: clampString(input.instagramHandle, 60),
    address,
    hoursWeekday: clampString(input.hoursWeekday, 120),
    hoursSaturday: clampString(input.hoursSaturday, 120),
    hoursSunday: clampString(input.hoursSunday, 80),
    pickupHours: clampString(input.pickupHours, 120),
  };
}

export function sanitizeAdminUserPayload(input: {
  uid: string;
  email: string;
  displayName: string;
  role: 'owner' | 'manager';
  addedByUid: string;
}): Omit<AdminUser, 'createdAt' | 'updatedAt'> {
  const uid = clampString(input.uid, 128);
  const email = clampString(input.email, 160).toLowerCase();
  const displayName = clampString(input.displayName, 120);
  const addedByUid = clampString(input.addedByUid, 128);

  if (!isValidFirestoreId(uid) || uid.length < 6) {
    throw new Error('UID inválido. Copie o UID exato exibido na tela do usuário.');
  }
  if (!email.includes('@') || email.length < 5) {
    throw new Error('Informe um endereço de e-mail válido.');
  }
  if (!isValidFirestoreId(addedByUid) || addedByUid.length < 6) {
    throw new Error('UID do autorizador inválido.');
  }

  return {
    uid,
    email,
    displayName: displayName || email.split('@')[0],
    role: input.role === 'owner' ? 'owner' : 'manager',
    addedByUid,
  };
}
