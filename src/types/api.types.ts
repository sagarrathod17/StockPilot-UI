export interface PaginationMeta {
  page: number;
  pageSize: number;
  totalCount: number;
  totalPages: number;
  hasPreviousPage: boolean;
  hasNextPage: boolean;
}

export interface ApiResponse<T> {
  success: boolean;
  data: T;
  message: string;
  errors: string[];
  pagination?: PaginationMeta;
}

export interface UserProfile {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  fullName: string;
  profileImageUrl?: string | null;
  isActive: boolean;
  roles: string[];
}

export interface AuthResponse {
  accessToken: string;
  refreshToken: string;
  expiresAt: string;
  user: UserProfile;
}

export interface Product {
  id: number;
  name: string;
  sku: string;
  barcode?: string | null;
  description?: string | null;
  imageUrl?: string | null;
  purchasePrice: number;
  sellingPrice: number;
  reorderLevel: number;
  minimumStockLevel: number;
  isActive: boolean;
  categoryId: number;
  categoryName: string;
  brandId?: number | null;
  brandName?: string | null;
  unitOfMeasureId: number;
  unitOfMeasureName: string;
  unitAbbreviation: string;
  createdAt: string;
}

export interface Category {
  id: number;
  name: string;
  description?: string | null;
  isActive: boolean;
  parentCategoryId?: number | null;
  parentCategoryName?: string | null;
  createdAt: string;
}

export interface Brand {
  id: number;
  name: string;
  description?: string | null;
  isActive: boolean;
  createdAt: string;
}

export interface UnitOfMeasure {
  id: number;
  name: string;
  abbreviation: string;
  isActive: boolean;
}

export interface Warehouse {
  id: number;
  name: string;
  code: string;
  description?: string | null;
  isActive: boolean;
  addressLine1?: string | null;
  phone?: string | null;
  email?: string | null;
  cityName?: string | null;
  stateName?: string | null;
  countryName?: string | null;
  createdAt: string;
}

export interface InventoryBalance {
  id: number;
  productId: number;
  productName: string;
  sku: string;
  warehouseId: number;
  warehouseName: string;
  quantityOnHand: number;
  quantityReserved: number;
  quantityAvailable: number;
  averageCost: number;
  totalValue: number;
  reorderLevel: number;
  isLowStock: boolean;
  isOutOfStock: boolean;
}

export interface InventoryTransaction {
  id: number;
  productId: number;
  productName: string;
  sku: string;
  warehouseId: number;
  warehouseName: string;
  transactionType: number;
  transactionTypeName: string;
  quantity: number;
  unitCost: number;
  totalCost: number;
  balanceAfter: number;
  referenceType?: string | null;
  referenceNumber?: string | null;
  notes?: string | null;
  transactionDate: string;
  createdBy: string;
}

export interface StockTransferItem {
  id: number;
  productId: number;
  productName: string;
  sku: string;
  requestedQuantity: number;
  dispatchedQuantity: number;
  receivedQuantity: number;
  rejectedQuantity: number;
}

export interface StockTransfer {
  id: number;
  transferNumber: string;
  sourceWarehouseId: number;
  sourceWarehouseName: string;
  destinationWarehouseId: number;
  destinationWarehouseName: string;
  status: number;
  statusName: string;
  notes?: string | null;
  transferDate: string;
  items: StockTransferItem[];
}

export interface Supplier {
  id: number;
  name: string;
  contactPerson?: string | null;
  email?: string | null;
  phone?: string | null;
  addressLine1?: string | null;
  taxNumber?: string | null;
  isActive: boolean;
  createdAt: string;
}

export interface PurchaseOrderItem {
  id: number;
  productId: number;
  productName: string;
  sku: string;
  orderedQuantity: number;
  receivedQuantity: number;
  pendingQuantity: number;
  unitCost: number;
  lineTotal: number;
}

export interface PurchaseOrder {
  id: number;
  poNumber: string;
  supplierId: number;
  supplierName: string;
  warehouseId: number;
  warehouseName: string;
  status: number;
  statusName: string;
  orderDate: string;
  expectedDeliveryDate?: string | null;
  totalAmount: number;
  notes?: string | null;
  items: PurchaseOrderItem[];
}

export interface GoodsReceiptItem {
  id: number;
  purchaseOrderItemId: number;
  productId: number;
  productName: string;
  sku: string;
  receivedQuantity: number;
  rejectedQuantity: number;
  acceptedQuantity: number;
  unitCost: number;
}

export interface GoodsReceipt {
  id: number;
  receiptNumber: string;
  purchaseOrderId: number;
  poNumber: string;
  warehouseId: number;
  warehouseName: string;
  status: number;
  statusName: string;
  receiptDate: string;
  isProcessed: boolean;
  items: GoodsReceiptItem[];
}

export interface Customer {
  id: number;
  name: string;
  contactPerson?: string | null;
  email?: string | null;
  phone?: string | null;
  isActive: boolean;
}

export interface SalesOrderItem {
  id: number;
  productId: number;
  productName: string;
  sku: string;
  quantity: number;
  unitPrice: number;
  lineTotal: number;
}

export interface SalesOrder {
  id: number;
  soNumber: string;
  customerId?: number | null;
  customerName?: string | null;
  warehouseId: number;
  warehouseName: string;
  status: number;
  statusName: string;
  orderDate: string;
  totalAmount: number;
  items: SalesOrderItem[];
}

export interface DashboardSummary {
  totalProducts: number;
  totalWarehouses: number;
  totalSuppliers: number;
  totalInventoryValue: number;
  lowStockProductsCount: number;
  outOfStockProductsCount: number;
  stockInVsOut: { date: string; stockIn: number; stockOut: number }[];
  warehouseDistribution: { warehouseName: string; totalQuantity: number; totalValue: number }[];
  inventoryValueByCategory: { categoryName: string; totalValue: number }[];
  topMovingProducts: { productId: number; productName: string; sku: string; totalMoved: number }[];
  recentTransactions: InventoryTransaction[];
  recentPurchaseOrders: PurchaseOrder[];
  lowStockItems: InventoryBalance[];
}

export interface UserRecord {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  fullName: string;
  isActive: boolean;
  createdAt: string;
  lastLoginAt?: string | null;
  roles: string[];
}

export interface AuditLog {
  id: number;
  userId: string;
  userName?: string | null;
  action: string;
  entityType: string;
  entityId?: string | null;
  ipAddress?: string | null;
  createdAt: string;
  isSuccess: boolean;
}
