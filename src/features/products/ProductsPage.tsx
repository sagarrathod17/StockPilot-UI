import { useEffect, useState, useCallback } from "react";
import { Plus, Pencil, Trash2 } from "lucide-react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { PageHeader } from "@/components/common/PageHeader";
import { DataTable, type Column } from "@/components/common/DataTable";
import { StatusBadge } from "@/components/common/StatusBadge";
import { ModalDialog } from "@/components/common/ModalDialog";
import { brandsApi, categoriesApi, mastersApi, productsApi } from "@/services/apiServices";
import type { Brand, Category, PaginationMeta, Product, UnitOfMeasure } from "@/types/api.types";
import { formatCurrency } from "@/lib/utils";

const productSchema = z.object({
  name: z.string().min(1, "Name is required"),
  sku: z.string().min(1, "SKU is required"),
  barcode: z.string().optional(),
  purchasePrice: z.number().min(0),
  sellingPrice: z.number().min(0),
  reorderLevel: z.number().min(0),
  minimumStockLevel: z.number().min(0),
  categoryId: z.number().min(1, "Category is required"),
  brandId: z.number().optional().nullable(),
  unitOfMeasureId: z.number().min(1, "Unit is required"),
  isActive: z.boolean(),
});

type ProductFormValues = z.infer<typeof productSchema>;

export function ProductsPage() {
  const [products, setProducts] = useState<Product[]>([]);
  const [pagination, setPagination] = useState<PaginationMeta | undefined>();
  const [categories, setCategories] = useState<Category[]>([]);
  const [brands, setBrands] = useState<Brand[]>([]);
  const [units, setUnits] = useState<UnitOfMeasure[]>([]);
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<Product | null>(null);
  const [apiError, setApiError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<ProductFormValues>({
    resolver: zodResolver(productSchema),
  });

  const loadProducts = useCallback(async () => {
    setLoading(true);
    try {
      const res = await productsApi.getAll({ page, pageSize: 15, search: search || undefined });
      setProducts(res.data);
      setPagination(res.pagination);
    } finally {
      setLoading(false);
    }
  }, [page, search]);

  useEffect(() => {
    loadProducts();
  }, [loadProducts]);

  useEffect(() => {
    Promise.all([
      categoriesApi.getAll({ pageSize: 100 }),
      brandsApi.getAll({ pageSize: 100 }),
      mastersApi.getUnits(),
    ]).then(([c, b, u]) => {
      setCategories(c.data);
      setBrands(b.data);
      setUnits(u.data);
    });
  }, []);

  const openCreate = () => {
    setEditing(null);
    setApiError(null);
    reset({
      name: "",
      sku: "",
      barcode: "",
      purchasePrice: 0,
      sellingPrice: 0,
      reorderLevel: 5,
      minimumStockLevel: 0,
      categoryId: categories[0]?.id ?? 0,
      brandId: brands[0]?.id ?? null,
      unitOfMeasureId: units[0]?.id ?? 0,
      isActive: true,
    });
    setModalOpen(true);
  };

  const openEdit = (product: Product) => {
    setEditing(product);
    setApiError(null);
    reset({
      name: product.name,
      sku: product.sku,
      barcode: product.barcode ?? "",
      purchasePrice: product.purchasePrice,
      sellingPrice: product.sellingPrice,
      reorderLevel: product.reorderLevel,
      minimumStockLevel: product.minimumStockLevel,
      categoryId: product.categoryId,
      brandId: product.brandId ?? null,
      unitOfMeasureId: product.unitOfMeasureId,
      isActive: product.isActive,
    });
    setModalOpen(true);
  };

  const onSubmit = async (values: ProductFormValues) => {
    setApiError(null);
    try {
      const payload = { ...values, brandId: values.brandId || null };
      if (editing) {
        await productsApi.update(editing.id, payload);
      } else {
        await productsApi.create(payload);
      }
      setModalOpen(false);
      await loadProducts();
    } catch (err: unknown) {
      const msg =
        (err as { response?: { data?: { message?: string } } })?.response?.data?.message ||
        "Failed to save product.";
      setApiError(msg);
    }
  };

  const handleDelete = async (id: number) => {
    if (!confirm("Are you sure you want to delete this product?")) return;
    try {
      await productsApi.delete(id);
      await loadProducts();
    } catch (err: unknown) {
      alert(
        (err as { response?: { data?: { message?: string } } })?.response?.data?.message ||
          "Could not delete product."
      );
    }
  };

  const columns: Column<Product>[] = [
    { key: "sku", header: "SKU", render: (p) => <span className="font-mono text-xs font-semibold text-slate-900">{p.sku}</span> },
    { key: "name", header: "Product", render: (p) => <span className="font-medium text-slate-900">{p.name}</span> },
    { key: "category", header: "Category", render: (p) => p.categoryName },
    { key: "brand", header: "Brand", render: (p) => p.brandName ?? "—" },
    { key: "purchase", header: "Purchase Price", render: (p) => formatCurrency(p.purchasePrice) },
    { key: "selling", header: "Selling Price", render: (p) => formatCurrency(p.sellingPrice) },
    { key: "status", header: "Status", render: (p) => <StatusBadge status={p.isActive ? "Active" : "Inactive"} /> },
    {
      key: "actions",
      header: "Actions",
      render: (p) => (
        <div className="flex items-center gap-2">
          <button type="button" onClick={() => openEdit(p)} className="rounded p-1 text-slate-500 hover:bg-slate-100 hover:text-blue-600">
            <Pencil className="h-4 w-4" />
          </button>
          <button type="button" onClick={() => handleDelete(p.id)} className="rounded p-1 text-slate-500 hover:bg-slate-100 hover:text-rose-600">
            <Trash2 className="h-4 w-4" />
          </button>
        </div>
      ),
    },
  ];

  return (
    <div>
      <PageHeader
        title="Products"
        description="Manage product catalog, SKUs, pricing, and reorder thresholds"
        actions={
          <button
            type="button"
            onClick={openCreate}
            className="inline-flex items-center gap-1.5 rounded-lg bg-blue-600 px-3.5 py-2 text-sm font-medium text-white hover:bg-blue-700"
          >
            <Plus className="h-4 w-4" /> Add Product
          </button>
        }
      />

      <DataTable
        columns={columns}
        data={products}
        keyExtractor={(p) => p.id}
        loading={loading}
        search={search}
        onSearchChange={(val) => {
          setPage(1);
          setSearch(val);
        }}
        searchPlaceholder="Search by name, SKU, or barcode..."
        pagination={pagination}
        onPageChange={setPage}
      />

      <ModalDialog
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editing ? "Edit Product" : "New Product"}
        maxWidth="max-w-2xl"
      >
        {apiError && (
          <div className="mb-4 rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-sm text-rose-700">
            {apiError}
          </div>
        )}

        <form onSubmit={handleSubmit(onSubmit)} className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label className="mb-1 block text-xs font-medium text-slate-700">Name *</label>
            <input {...register("name")} className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm" />
            {errors.name && <p className="mt-1 text-xs text-rose-600">{errors.name.message}</p>}
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium text-slate-700">SKU *</label>
            <input {...register("sku")} className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm" />
            {errors.sku && <p className="mt-1 text-xs text-rose-600">{errors.sku.message}</p>}
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium text-slate-700">Category *</label>
            <select {...register("categoryId", { valueAsNumber: true })} className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm">
              {categories.map((c) => (
                <option key={c.id} value={c.id}>{c.name}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium text-slate-700">Brand</label>
            <select {...register("brandId", { setValueAs: (v) => (v === "" ? null : Number(v)) })} className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm">
              <option value="">None</option>
              {brands.map((b) => (
                <option key={b.id} value={b.id}>{b.name}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium text-slate-700">Unit of Measure *</label>
            <select {...register("unitOfMeasureId", { valueAsNumber: true })} className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm">
              {units.map((u) => (
                <option key={u.id} value={u.id}>{u.name} ({u.abbreviation})</option>
              ))}
            </select>
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium text-slate-700">Barcode</label>
            <input {...register("barcode")} className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm" />
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium text-slate-700">Purchase Price</label>
            <input type="number" step="0.01" {...register("purchasePrice", { valueAsNumber: true })} className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm" />
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium text-slate-700">Selling Price</label>
            <input type="number" step="0.01" {...register("sellingPrice", { valueAsNumber: true })} className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm" />
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium text-slate-700">Reorder Level</label>
            <input type="number" step="1" {...register("reorderLevel", { valueAsNumber: true })} className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm" />
          </div>
          <div className="flex items-center gap-2 pt-6">
            <input type="checkbox" id="prod-active" {...register("isActive")} className="h-4 w-4 rounded border-slate-300" />
            <label htmlFor="prod-active" className="text-sm text-slate-700">Active</label>
          </div>

          <div className="col-span-full flex justify-end gap-2 border-t border-slate-200 pt-4">
            <button type="button" onClick={() => setModalOpen(false)} className="rounded-lg border border-slate-200 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50">
              Cancel
            </button>
            <button type="submit" disabled={isSubmitting} className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700 disabled:opacity-60">
              {isSubmitting ? "Saving..." : "Save Product"}
            </button>
          </div>
        </form>
      </ModalDialog>
    </div>
  );
}
