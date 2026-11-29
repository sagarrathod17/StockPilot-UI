import { apiClient } from "@/lib/axios";
import type {
  ApiResponse,
  AuditLog,
  AuthResponse,
  Brand,
  Category,
  Customer,
  DashboardSummary,
  GoodsReceipt,
  InventoryBalance,
  InventoryTransaction,
  Product,
  PurchaseOrder,
  SalesOrder,
  StockTransfer,
  Supplier,
  UnitOfMeasure,
  UserProfile,
  UserRecord,
  Warehouse,
} from "@/types/api.types";

export const authApi = {
  login: (data: { email: string; password: string }) =>
    apiClient.post<ApiResponse<AuthResponse>>("/auth/login", data).then((r) => r.data),
  logout: (refreshToken: string) =>
    apiClient.post<ApiResponse<null>>("/auth/logout", { refreshToken }).then((r) => r.data),
  me: () => apiClient.get<ApiResponse<UserProfile>>("/auth/me").then((r) => r.data),
  changePassword: (data: { currentPassword: string; newPassword: string }) =>
    apiClient.post<ApiResponse<null>>("/auth/change-password", data).then((r) => r.data),
};

export const dashboardApi = {
  getSummary: () => apiClient.get<ApiResponse<DashboardSummary>>("/dashboard/summary").then((r) => r.data),
};

export const productsApi = {
  getAll: (params?: { page?: number; pageSize?: number; search?: string; categoryId?: number }) =>
    apiClient.get<ApiResponse<Product[]>>("/products", { params }).then((r) => r.data),
  create: (data: Partial<Product>) => apiClient.post<ApiResponse<Product>>("/products", data).then((r) => r.data),
  update: (id: number, data: Partial<Product>) =>
    apiClient.put<ApiResponse<Product>>(`/products/${id}`, data).then((r) => r.data),
  delete: (id: number) => apiClient.delete<ApiResponse<null>>(`/products/${id}`).then((r) => r.data),
};

export const categoriesApi = {
  getAll: (params?: { page?: number; pageSize?: number; search?: string }) =>
    apiClient.get<ApiResponse<Category[]>>("/categories", { params }).then((r) => r.data),
  create: (data: { name: string; description?: string; parentCategoryId?: number | null; isActive?: boolean }) =>
    apiClient.post<ApiResponse<Category>>("/categories", data).then((r) => r.data),
  update: (id: number, data: { name: string; description?: string; parentCategoryId?: number | null; isActive?: boolean }) =>
    apiClient.put<ApiResponse<Category>>(`/categories/${id}`, data).then((r) => r.data),
  delete: (id: number) => apiClient.delete<ApiResponse<null>>(`/categories/${id}`).then((r) => r.data),
};

export const brandsApi = {
  getAll: (params?: { page?: number; pageSize?: number; search?: string }) =>
    apiClient.get<ApiResponse<Brand[]>>("/brands", { params }).then((r) => r.data),
  create: (data: { name: string; description?: string; isActive?: boolean }) =>
    apiClient.post<ApiResponse<Brand>>("/brands", data).then((r) => r.data),
  update: (id: number, data: { name: string; description?: string; isActive?: boolean }) =>
    apiClient.put<ApiResponse<Brand>>(`/brands/${id}`, data).then((r) => r.data),
  delete: (id: number) => apiClient.delete<ApiResponse<null>>(`/brands/${id}`).then((r) => r.data),
};

export const mastersApi = {
  getUnits: () => apiClient.get<ApiResponse<UnitOfMeasure[]>>("/masters/units-of-measure").then((r) => r.data),
};

export const warehousesApi = {
  getAll: (params?: { page?: number; pageSize?: number; search?: string }) =>
    apiClient.get<ApiResponse<Warehouse[]>>("/warehouses", { params }).then((r) => r.data),
  create: (data: Partial<Warehouse>) => apiClient.post<ApiResponse<Warehouse>>("/warehouses", data).then((r) => r.data),
  update: (id: number, data: Partial<Warehouse>) =>
    apiClient.put<ApiResponse<Warehouse>>(`/warehouses/${id}`, data).then((r) => r.data),
  delete: (id: number) => apiClient.delete<ApiResponse<null>>(`/warehouses/${id}`).then((r) => r.data),
};

export const inventoryApi = {
  getBalances: (params?: { page?: number; pageSize?: number; warehouseId?: number; search?: string; lowStockOnly?: boolean }) =>
    apiClient.get<ApiResponse<InventoryBalance[]>>("/inventory", { params }).then((r) => r.data),
  getTransactions: (params?: { page?: number; pageSize?: number; warehouseId?: number; productId?: number; search?: string }) =>
    apiClient.get<ApiResponse<InventoryTransaction[]>>("/inventory/transactions", { params }).then((r) => r.data),
  stockIn: (data: { productId: number; warehouseId: number; quantity: number; unitCost?: number; notes?: string }) =>
    apiClient.post<ApiResponse<InventoryBalance>>("/inventory/stock-in", data).then((r) => r.data),
  stockOut: (data: { productId: number; warehouseId: number; quantity: number; notes?: string }) =>
    apiClient.post<ApiResponse<InventoryBalance>>("/inventory/stock-out", data).then((r) => r.data),
  adjust: (data: { productId: number; warehouseId: number; adjustmentType: number; quantity: number; notes?: string }) =>
    apiClient.post<ApiResponse<InventoryBalance>>("/inventory/adjustment", data).then((r) => r.data),
};

export const transfersApi = {
  getAll: (params?: { page?: number; pageSize?: number; search?: string }) =>
    apiClient.get<ApiResponse<StockTransfer[]>>("/transfers", { params }).then((r) => r.data),
  create: (data: { sourceWarehouseId: number; destinationWarehouseId: number; notes?: string; items: { productId: number; requestedQuantity: number }[] }) =>
    apiClient.post<ApiResponse<StockTransfer>>("/transfers", data).then((r) => r.data),
  approve: (id: number) => apiClient.post<ApiResponse<StockTransfer>>(`/transfers/${id}/approve`).then((r) => r.data),
  dispatch: (id: number) => apiClient.post<ApiResponse<StockTransfer>>(`/transfers/${id}/dispatch`).then((r) => r.data),
  receive: (id: number, data: { notes?: string; items: { stockTransferItemId: number; receivedQuantity: number; rejectedQuantity: number }[] }) =>
    apiClient.post<ApiResponse<StockTransfer>>(`/transfers/${id}/receive`, data).then((r) => r.data),
  cancel: (id: number) => apiClient.post<ApiResponse<StockTransfer>>(`/transfers/${id}/cancel`).then((r) => r.data),
};

export const suppliersApi = {
  getAll: (params?: { page?: number; pageSize?: number; search?: string }) =>
    apiClient.get<ApiResponse<Supplier[]>>("/suppliers", { params }).then((r) => r.data),
  create: (data: Partial<Supplier>) => apiClient.post<ApiResponse<Supplier>>("/suppliers", data).then((r) => r.data),
  update: (id: number, data: Partial<Supplier>) =>
    apiClient.put<ApiResponse<Supplier>>(`/suppliers/${id}`, data).then((r) => r.data),
  delete: (id: number) => apiClient.delete<ApiResponse<null>>(`/suppliers/${id}`).then((r) => r.data),
};

export const purchaseOrdersApi = {
  getAll: (params?: { page?: number; pageSize?: number; search?: string }) =>
    apiClient.get<ApiResponse<PurchaseOrder[]>>("/purchase-orders", { params }).then((r) => r.data),
  create: (data: {
    supplierId: number;
    warehouseId: number;
    notes?: string;
    items: { productId: number; orderedQuantity: number; unitCost: number; taxPercent?: number; discountPercent?: number }[];
  }) => apiClient.post<ApiResponse<PurchaseOrder>>("/purchase-orders", data).then((r) => r.data),
  submit: (id: number) => apiClient.post<ApiResponse<PurchaseOrder>>(`/purchase-orders/${id}/submit`).then((r) => r.data),
  approve: (id: number) => apiClient.post<ApiResponse<PurchaseOrder>>(`/purchase-orders/${id}/approve`).then((r) => r.data),
  cancel: (id: number) => apiClient.post<ApiResponse<PurchaseOrder>>(`/purchase-orders/${id}/cancel`).then((r) => r.data),
};

export const goodsReceiptsApi = {
  getAll: (params?: { page?: number; pageSize?: number; search?: string }) =>
    apiClient.get<ApiResponse<GoodsReceipt[]>>("/goods-receipts", { params }).then((r) => r.data),
  create: (data: { purchaseOrderId: number; notes?: string; items: { purchaseOrderItemId: number; receivedQuantity: number; rejectedQuantity?: number }[] }) =>
    apiClient.post<ApiResponse<GoodsReceipt>>("/goods-receipts", data).then((r) => r.data),
  confirm: (id: number) => apiClient.post<ApiResponse<GoodsReceipt>>(`/goods-receipts/${id}/confirm`).then((r) => r.data),
};

export const salesApi = {
  getAll: (params?: { page?: number; pageSize?: number; search?: string }) =>
    apiClient.get<ApiResponse<SalesOrder[]>>("/sales", { params }).then((r) => r.data),
  create: (data: {
    customerId?: number | null;
    warehouseId: number;
    notes?: string;
    items: { productId: number; quantity: number; unitPrice: number }[];
  }) => apiClient.post<ApiResponse<SalesOrder>>("/sales", data).then((r) => r.data),
  confirm: (id: number) => apiClient.post<ApiResponse<SalesOrder>>(`/sales/${id}/confirm`).then((r) => r.data),
  cancel: (id: number) => apiClient.post<ApiResponse<SalesOrder>>(`/sales/${id}/cancel`).then((r) => r.data),
  getCustomers: () => apiClient.get<ApiResponse<Customer[]>>("/sales/customers").then((r) => r.data),
  createCustomer: (data: { name: string; email?: string; phone?: string }) =>
    apiClient.post<ApiResponse<Customer>>("/sales/customers", data).then((r) => r.data),
};

export const reportsApi = {
  inventoryValuation: (params?: { warehouseId?: number }) =>
    apiClient.get<ApiResponse<{ productId: number; productName: string; sku: string; categoryName: string; warehouseName: string; quantityOnHand: number; averageCost: number; totalValue: number }[]>>("/reports/inventory-valuation", { params }).then((r) => r.data),
  purchases: (params?: { warehouseId?: number; fromDate?: string; toDate?: string }) =>
    apiClient.get<ApiResponse<{ purchaseOrderId: number; poNumber: string; supplierName: string; warehouseName: string; orderDate: string; status: string; totalAmount: number }[]>>("/reports/purchases", { params }).then((r) => r.data),
  sales: (params?: { warehouseId?: number; fromDate?: string; toDate?: string }) =>
    apiClient.get<ApiResponse<{ salesOrderId: number; soNumber: string; customerName: string; warehouseName: string; orderDate: string; status: string; totalAmount: number }[]>>("/reports/sales", { params }).then((r) => r.data),
};

export const usersApi = {
  getAll: (params?: { page?: number; pageSize?: number; search?: string }) =>
    apiClient.get<ApiResponse<UserRecord[]>>("/users", { params }).then((r) => r.data),
  create: (data: { email: string; password: string; firstName: string; lastName: string; roles: string[] }) =>
    apiClient.post<ApiResponse<UserRecord>>("/users", data).then((r) => r.data),
  update: (id: string, data: { firstName: string; lastName: string; isActive: boolean; roles: string[] }) =>
    apiClient.put<ApiResponse<UserRecord>>(`/users/${id}`, data).then((r) => r.data),
  getAuditLogs: (params?: { page?: number; pageSize?: number; search?: string }) =>
    apiClient.get<ApiResponse<AuditLog[]>>("/users/audit-logs", { params }).then((r) => r.data),
};
