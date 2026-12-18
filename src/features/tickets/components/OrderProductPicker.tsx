"use client";

import { useEffect, useState } from "react";
import { Input } from "@/components/ui/input";
import { useShopifyProducts } from "@/features/shopify/hooks/useShopifyOrders";

// Search the shop's products (asked from Shopify) and pick a variant (a size / colour). Used where an order gets new items.
export function OrderProductPicker({ onPick, hint }: { onPick: (variantId: string, title: string, price: string) => void; hint?: string }) {
  const [typed, setTyped] = useState("");
  const [search, setSearch] = useState("");
  const { products, isLoading, error } = useShopifyProducts(search, true);

  // Ask Shopify a moment after the agent stops typing
  useEffect(() => {
    const timer = setTimeout(() => setSearch(typed.trim()), 300);
    return () => clearTimeout(timer);
  }, [typed]);

  return (
    <div className="space-y-2">
      <Input value={typed} onChange={(e) => setTyped(e.target.value)} placeholder="Search products…" aria-label="Search products" className="w-full" />
      {hint && <p className="text-[11px] text-theme-text-muted">{hint}</p>}
      <div className="max-h-56 overflow-y-auto rounded-lg border border-theme-border-subtle divide-y divide-theme-border-subtle">
        {isLoading && <p className="p-3 text-theme-text-muted">Loading products…</p>}
        {!!error && <p className="p-3 text-rose-500">Could not load the products. Is Shopify connected?</p>}
        {!isLoading && !error && products.length === 0 && <p className="p-3 text-theme-text-muted">No products found.</p>}
        {products.map((product) => (
          <div key={product.id} className="p-2">
            <p className="font-medium text-theme-text-primary">{product.title}</p>
            {product.variants.map((variant) => (
              <button
                key={variant.id}
                type="button"
                onClick={() => onPick(variant.id, `${product.title}${variant.title && variant.title !== "Default Title" ? ` (${variant.title})` : ""}`, variant.price)}
                className="mt-1 mr-1 px-2 py-0.5 rounded-md border border-theme-border-rim text-[11px] hover:bg-theme-subtle cursor-pointer"
              >
                + {variant.title} · {variant.price}
              </button>
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}
