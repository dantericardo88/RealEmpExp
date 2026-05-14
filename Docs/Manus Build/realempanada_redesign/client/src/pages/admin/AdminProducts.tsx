import { useState } from "react";
import { trpc } from "@/lib/trpc";
import { useAuth } from "@/_core/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { toast } from "sonner";
import { Package, Edit2, Eye, EyeOff, AlertCircle, Loader2 } from "lucide-react";
import AdminLayout from "@/components/layout/AdminLayout";

export default function AdminProducts() {
  const { user, isAuthenticated } = useAuth();
  const utils = trpc.useUtils();
  const [editingId, setEditingId] = useState<number | null>(null);
  const [editForm, setEditForm] = useState<Record<string, any>>({});

  const { data: products, isLoading } = trpc.products.adminList.useQuery(undefined, {
    enabled: isAuthenticated && user?.role === "admin",
  });

  const updateMutation = trpc.products.update.useMutation({
    onSuccess: () => {
      toast.success("Product updated");
      setEditingId(null);
      utils.products.adminList.invalidate();
    },
    onError: () => toast.error("Failed to update product"),
  });

  const startEdit = (product: any) => {
    setEditingId(product.id);
    setEditForm({
      name: product.name,
      shortDescription: product.shortDescription ?? "",
      priceCents: product.priceCents,
      isAvailable: product.isAvailable,
      isPopular: product.isPopular,
      isSoldOut: product.isSoldOut,
      stockQuantity: product.stockQuantity ?? "",
    });
  };

  const saveEdit = () => {
    if (!editingId) return;
    updateMutation.mutate({
      id: editingId,
      ...editForm,
      priceCents: Number(editForm.priceCents),
      stockQuantity: editForm.stockQuantity ? Number(editForm.stockQuantity) : undefined,
    });
  };

  return (
    <AdminLayout title="Products">
      {isLoading ? (
        <div className="flex items-center justify-center py-20">
          <Loader2 className="w-8 h-8 text-amber-500 animate-spin" />
        </div>
      ) : !products?.length ? (
        <div className="text-center py-20">
          <Package className="w-12 h-12 text-amber-300 mx-auto mb-3" />
          <p className="text-[#8B6914]">No products found.</p>
        </div>
      ) : (
        <div className="space-y-3">
          {products.map((product) => (
            <div key={product.id} className="bg-white border border-amber-100 rounded-xl p-4 shadow-sm">
              {editingId === product.id ? (
                <div className="space-y-3">
                  <div className="grid sm:grid-cols-2 gap-3">
                    <div>
                      <label className="text-xs text-[#8B6914] font-medium">Name</label>
                      <Input
                        value={editForm.name}
                        onChange={e => setEditForm(f => ({ ...f, name: e.target.value }))}
                        className="mt-1 border-amber-200 focus:border-amber-400"
                      />
                    </div>
                    <div>
                      <label className="text-xs text-[#8B6914] font-medium">Price (cents)</label>
                      <Input
                        type="number"
                        value={editForm.priceCents}
                        onChange={e => setEditForm(f => ({ ...f, priceCents: e.target.value }))}
                        className="mt-1 border-amber-200 focus:border-amber-400"
                      />
                    </div>
                  </div>
                  <div>
                    <label className="text-xs text-[#8B6914] font-medium">Short Description</label>
                    <Input
                      value={editForm.shortDescription}
                      onChange={e => setEditForm(f => ({ ...f, shortDescription: e.target.value }))}
                      className="mt-1 border-amber-200 focus:border-amber-400"
                    />
                  </div>
                  <div className="flex flex-wrap gap-4">
                    {[
                      { key: "isAvailable", label: "Available" },
                      { key: "isPopular", label: "Popular" },
                      { key: "isSoldOut", label: "Sold Out" },
                    ].map(({ key, label }) => (
                      <label key={key} className="flex items-center gap-2 text-sm cursor-pointer text-[#5C3D1E]">
                        <input
                          type="checkbox"
                          checked={!!editForm[key]}
                          onChange={e => setEditForm(f => ({ ...f, [key]: e.target.checked }))}
                          className="accent-amber-500"
                        />
                        {label}
                      </label>
                    ))}
                  </div>
                  <div className="flex gap-2">
                    <Button
                      size="sm"
                      className="bg-[#C8860A] hover:bg-[#A06A08] text-white"
                      onClick={saveEdit}
                      disabled={updateMutation.isPending}
                    >
                      {updateMutation.isPending ? <><Loader2 className="w-3 h-3 mr-1 animate-spin" /> Saving…</> : "Save Changes"}
                    </Button>
                    <Button size="sm" variant="ghost" className="text-[#8B6914]" onClick={() => setEditingId(null)}>
                      Cancel
                    </Button>
                  </div>
                </div>
              ) : (
                <div className="flex items-center justify-between gap-4">
                  <div className="flex items-center gap-3">
                    <div className="w-9 h-9 bg-amber-50 rounded-lg flex items-center justify-center flex-shrink-0">
                      <Package className="w-4 h-4 text-amber-600" />
                    </div>
                    <div>
                      <div className="font-semibold text-[#1C1008]">{product.name}</div>
                      <div className="text-xs text-[#8B6914]">{product.shortDescription}</div>
                      <div className="flex flex-wrap gap-1 mt-1">
                        <span className="text-xs font-medium text-amber-700">${(product.priceCents / 100).toFixed(2)}</span>
                        {product.isAvailable ? (
                          <Badge className="text-xs bg-green-50 text-green-700 border-green-200">Available</Badge>
                        ) : (
                          <Badge className="text-xs bg-red-50 text-red-700 border-red-200">Unavailable</Badge>
                        )}
                        {product.isPopular && (
                          <Badge className="text-xs bg-amber-50 text-amber-700 border-amber-200">Popular</Badge>
                        )}
                        {product.isSoldOut && (
                          <Badge className="text-xs bg-gray-100 text-gray-600 border-gray-200 flex items-center gap-1">
                            <AlertCircle className="w-3 h-3" /> Sold Out
                          </Badge>
                        )}
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center gap-1">
                    <Button
                      size="sm"
                      variant="ghost"
                      className="text-[#8B6914] hover:text-[#1C1008] hover:bg-amber-50"
                      title={product.isAvailable ? "Hide product" : "Show product"}
                      onClick={() => updateMutation.mutate({ id: product.id, isAvailable: !product.isAvailable })}
                    >
                      {product.isAvailable ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </Button>
                    <Button
                      size="sm"
                      variant="ghost"
                      className="text-[#8B6914] hover:text-[#1C1008] hover:bg-amber-50"
                      title="Edit product"
                      onClick={() => startEdit(product)}
                    >
                      <Edit2 className="w-4 h-4" />
                    </Button>
                  </div>
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </AdminLayout>
  );
}
