export type ProductCategory =
  | 'Celulares'
  | 'Notebooks'
  | 'PCs'
  | 'Tablets'
  | 'Acessórios';

export type ProductCondition = 'Novo' | 'Seminovo';

export type StockStatus = 'Em estoque' | 'Sob consulta' | 'Esgotado';

export interface ProductSpecs {
  storage: string;
  ram: string;
  processor: string;
  screen: string;
  cameraVideo: string;
  batteryPower: string;
  color: string;
  warranty: string;
  includedItems: string;
}

export interface Product {
  id: string;
  name: string;
  brand: string;
  category: ProductCategory;
  condition: ProductCondition;
  price: number;
  stockStatus: StockStatus;
  featured: boolean;
  published: boolean;
  imageUrl: string;
  shortDescription: string;
  fullDescription: string;
  specs: ProductSpecs;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface StoreSettings {
  companyName: string;
  whatsappNumber: string;
  phoneDisplay: string;
  landline: string;
  instagramHandle: string;
  address: string;
  hoursWeekday: string;
  hoursSaturday: string;
  hoursSunday: string;
  pickupHours: string;
  updatedAt?: unknown;
}

export interface CartItem {
  product: Product;
  quantity: number;
}

export type AdminRole = 'owner' | 'manager';

export interface AdminUser {
  uid: string;
  email: string;
  displayName: string;
  role: AdminRole;
  addedByUid: string;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface BootstrapState {
  revoked: boolean;
  ownerUid: string;
  updatedAt?: unknown;
}
