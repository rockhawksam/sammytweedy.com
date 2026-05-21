import React, { useEffect, useState } from "react";
import { ShoppingBag, ChevronDown } from "lucide-react";
import { getProducts, formatPrice, ShopifyProduct, ShopifyVariant } from "../lib/shopify";
import { useCart } from "../lib/cartContext";

const ImagePlaceholder = () => (
  <div className="w-full h-full bg-gradient-to-br from-neutral-800 to-neutral-900 flex items-center justify-center border border-white/5">
    <div className="w-12 h-12 rounded-full bg-white/5 blur-xl" />
  </div>
);

function ProductCard({ product }: { product: ShopifyProduct }) {
  const { addItem, loading } = useCart();
  const variants = product.variants.edges.map((e) => e.node);
  const [selectedVariant, setSelectedVariant] = useState<ShopifyVariant>(variants[0]);
  const [adding, setAdding] = useState(false);
  const hasVariants = variants.length > 1;

  const images = product.images.edges.map((e) => e.node);
  const [activeImg, setActiveImg] = useState(0);

  const handleAdd = async () => {
    if (!selectedVariant?.availableForSale) return;
    setAdding(true);
    try {
      await addItem(selectedVariant.id);
    } finally {
      setAdding(false);
    }
  };

  const available = selectedVariant?.availableForSale ?? false;

  return (
    <div className="group flex flex-col">
      {/* Image */}
      <div className="aspect-[4/5] rounded-2xl overflow-hidden mb-5 border border-white/5 bg-white/[0.02] relative">
        {images[activeImg] ? (
          <img
            src={images[activeImg].url}
            alt={images[activeImg].altText ?? product.title}
            className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
          />
        ) : (
          <ImagePlaceholder />
        )}

        {/* Thumbnail strip */}
        {images.length > 1 && (
          <div className="absolute bottom-3 left-0 right-0 flex justify-center gap-2">
            {images.map((_, i) => (
              <button
                key={i}
                onClick={() => setActiveImg(i)}
                className={`w-2 h-2 rounded-full transition-all ${
                  i === activeImg ? "bg-white" : "bg-white/30"
                }`}
              />
            ))}
          </div>
        )}

        {!available && (
          <div className="absolute inset-0 bg-black/50 flex items-center justify-center">
            <span className="text-xs font-semibold tracking-widest uppercase text-white/60">
              Sold Out
            </span>
          </div>
        )}
      </div>

      {/* Info */}
      <div className="flex-1 flex flex-col items-center text-center">
        <h3 className="text-lg font-bold font-serif italic mb-1 leading-snug">{product.title}</h3>
        {product.description && (
          <p className="text-sm text-neutral-500 mb-3 line-clamp-2 leading-relaxed">
            {product.description}
          </p>
        )}

        <p className="text-base font-medium text-white/80 mb-4">
          {formatPrice(
            selectedVariant?.price.amount ?? product.priceRange.minVariantPrice.amount,
            selectedVariant?.price.currencyCode ?? product.priceRange.minVariantPrice.currencyCode
          )}
        </p>

        {/* Variant selector */}
        {hasVariants && (
          <div className="relative mb-4">
            <select
              value={selectedVariant?.id}
              onChange={(e) => {
                const v = variants.find((v) => v.id === e.target.value);
                if (v) setSelectedVariant(v);
              }}
              className="w-full appearance-none bg-white/5 border border-white/10 rounded-xl px-4 py-2.5 text-sm pr-9 focus:outline-none focus:border-white/30 transition-colors cursor-pointer"
            >
              {variants.map((v) => (
                <option key={v.id} value={v.id} disabled={!v.availableForSale}>
                  {v.title}{!v.availableForSale ? " — Sold out" : ""}
                </option>
              ))}
            </select>
            <ChevronDown size={14} className="absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none text-neutral-400" />
          </div>
        )}

        <button
          onClick={handleAdd}
          disabled={!available || adding || loading}
          className="mt-auto flex items-center justify-center gap-2 py-3 px-6 rounded-full font-semibold text-sm transition-all disabled:opacity-40 disabled:cursor-not-allowed bg-white text-black hover:bg-neutral-200 active:scale-95"
        >
          <ShoppingBag size={16} />
          {adding ? "Adding…" : available ? "Add to Cart" : "Sold Out"}
        </button>
      </div>
    </div>
  );
}

export function ShopifyPrints() {
  const [products, setProducts] = useState<ShopifyProduct[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    getProducts()
      .then(setProducts)
      .catch((err) => setError(err.message ?? "Failed to load prints"))
      .finally(() => setLoading(false));
  }, []);

  return (
    <section id="prints" className="py-24 md:py-32 border-t border-white/5 bg-neutral-950">
      <div className="container mx-auto px-6 md:px-12">
        <h2 className="text-4xl md:text-5xl font-serif italic font-bold mb-12 text-center">Prints</h2>

        {loading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
            {[1, 2, 3].map((i) => (
              <div key={i} className="aspect-[4/5] bg-white/5 rounded-2xl animate-pulse" />
            ))}
          </div>
        ) : error ? (
          <p className="text-red-400 italic">{error}</p>
        ) : products.length === 0 ? (
          <p className="text-neutral-500 italic text-center w-full">No prints available right now.</p>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-x-8 gap-y-16">
            {products.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
