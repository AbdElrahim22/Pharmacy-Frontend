export interface BaseEntity {
  id: string;
  createdAt?: Date;
  updatedAt?: Date;
  isDeleted?: boolean;
}

// Product Model
export interface Product extends BaseEntity {
  name: string;
  brand?: string;
  description?: string;
  barcode?: string;
  activeIngredient?: string;
  sellingPrice: number;
  isPrescriptionRequired: boolean;
  dosageInformation?: string;
  categoryId?: string;
  categoryName?: string; // Flattened name
  category?: Category;
  images?: ProductImage[];
  stocks?: Stock[];
  createdAt?: Date;
  isDeleted?: boolean;
}


export interface ProductImage {
  id: string;
  productId: string;
  imageUrl: string;
}

// Category Model
export interface Category extends BaseEntity {
  name: string;
  description?: string;
  parentCategoryId?: string;
  parentCategory?: Category;
  children?: Category[];
  products?: Product[];
  displayOrder: number;
  createdAt?: Date;
  isDeleted?: boolean;
}


// Supplier Model
export interface Supplier extends BaseEntity {
  name: string;
  contactPerson: string;
  phoneNumber: string;
  email: string;
  address: string;
}

// Cart Models
export interface Cart {
  id: string;
  userId: string;
  lastUpdated?: Date;
  cartItems: CartItem[];
}

export interface CartItem {
  id: string;
  cartId: string;
  productId: string;
  product?: Product;
  quantity: number;
  unitPrice?: number;
}

export interface CartAddItemDto {
  userId: string;
  productId: string;
  quantity: number;
}

// Order Models
export interface Order {
  id?: string;
  orderNumber?: string;
  userId: string;
  status: OrderStatus;
  items?: OrderItem[];
  subTotal?: number;
  shipping?: number;
  tax?: number;
  total?: number;
  payment?: Payment;
  paidAt?: Date;
  shippingAddress?: string;
  buyerName?: string;
  createdAt?: Date;
}

export interface OrderItem {
  id?: string;
  orderId?: string;
  productId: string;
  product?: Product;
  quantity: number;
  unitPrice: number;
}

export enum OrderStatus {
  Pending = 'Pending',
  Paid = 'Paid',
  Processing = 'Processing',
  Shipped = 'Shipped',
  Delivered = 'Delivered',
  Cancelled = 'Cancelled',
  Refunded = 'Refunded'
}

// Payment Model
export interface Payment {
  id: string;
  orderId: string;
  paymentProvider?: string;
  paymentReference?: string;
  amount?: number;
  paidAt?: Date;
  paymentStatus?: string;
}

// User & Auth Models
export interface User {
  id: string;
  email: string;
  fullName?: string;
  role: UserRole | string;
  addressLine?: string;
  city?: string;
  country?: string;
}

export enum UserRole {
  Customer = 0,
  Admin = 1
}

export interface LoginDto {
  email: string;
  password: string;
}

export interface RegisterDto {
  email: string;
  password: string;
  fullName: string;
  role?: UserRole;
}

export interface AuthResponse {
  token: string;
}

// Notification Model
export interface Notification {
  id: string;
  userId: string;
  title?: string;
  message?: string;
  productId?: string;
  stockId?: string;
  isRead: boolean;
  sentAt: Date;
}

// Stock Models
export interface Stock extends BaseEntity {
  productId?: string;
  quantity?: number;
  purchasePrice?: number;
  expiryDate?: Date;
  purchaseDetailId?: string;
  batchNumber?: string;
  isDamaged: boolean;
}

export interface ExpiredStock extends BaseEntity {
  stockId?: string;
  quantity?: number;
  expiredDate?: Date;
  processedByUserId?: string;
}

export interface DamagedStock extends BaseEntity {
  stockId?: string;
  quantity?: number;
  reason?: string;
  processedByUserId?: string;
  recordedAt?: Date;
}

export interface ReturnedStock extends BaseEntity {
  stockId?: string;
  quantity?: number;
  returnReason?: string;
  returnedToSupplier?: boolean;
  processedByUserId?: string;
  returnedAt?: Date;
}

// Purchase Models
export interface Purchase extends BaseEntity {
  supplierId?: string;
  purchaseNumber?: string;
  purchaseDate?: Date;
  totalAmount?: number;
  paidAmount?: number;
  remainingAmount?: number;
  purchaseDetails?: PurchaseDetail[];
  payments?: PurchasePayment[];
}

export interface PurchaseDetail extends BaseEntity {
  purchaseId?: string;
  productId?: string;
  quantity?: number;
  unitPurchasePrice?: number;
  expiryDate?: Date;
  stocks?: Stock[];
}

export interface PurchasePayment extends BaseEntity {
  purchaseId?: string;
  amount?: number;
  paymentDate?: Date;
  paymentMethod?: string;
  referenceNumber?: string;
}

// AuditLog Model
export interface AuditLog extends BaseEntity {
  userId?: string;
  actionType?: string;
  entityName?: string;
  entityId?: string;
  description?: string;
}

// LoginHistory Model
export interface LoginHistory extends BaseEntity {
  userId?: string;
  email?: string;
  loginTime: Date;
  logoutTime?: Date;
  ipAddress?: string;
  userAgent?: string;
  isSuccessful: boolean;
  failureReason?: string;
  deviceType?: string;
  browser?: string;
  operatingSystem?: string;
  location?: string;
}

// Paginated Response (used by LoginHistory endpoints)
export interface PaginatedResponse<T> {
  totalCount: number;
  page: number;
  pageSize: number;
  data: T[];
}
