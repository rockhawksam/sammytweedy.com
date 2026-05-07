import React from "react";
import { X, Minus, Plus, ShoppingBag } from "lucide-react";
import { useCart } from "../lib/cartContext";
import { formatPrice } from "../lib/shopify";

export function CartDrawer() {
  const { cart, cartOpen, closeCart, removeItem, updateItem, loading } = useCart();

  const lines = cart?.lines.edges.map((e) => e.node) ?? [];
  const total = cart?.cost.totalAmount;

  return (
    <>
      {/* Backdrop */}
      {cartOpen && (
        <div
          className="fixed inset-0 bg-black/60 z-40 backdrop-blur-sm"
          onClick={closeCart}
        />
      )}

      {/* Drawer */}
      <div
        className={`fixed top-0 right-0 h-full w-full max-w-md bg-neutral-950 border-l border-white/10 z-50 flex flex-col transition-transform duration-300 ease-in-out ${
          cartOpen ? "translate-x-0" : "translate-x-full"
        }`}
      >
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-5 border-b border-white/10">
          <div className="flex items-center gap-3">
            <ShoppingBag size={20} />
            <h2 className="text-lg font-bold font-serif italic">Your Cart</h2>
            {lines.length > 0 && (
              <span className="text-xs bg-white text-black font-bold rounded-full w-5 h-5 flex items-center justify-center">
                {lines.reduce((s, l) => s + l.quantity, 0)}
              </span>
            )}
          </div>
          <button
            onClick={closeCart}
            className="w-8 h-8 rounded-full flex items-center justify-center hover:bg-white/10 transition-colors"
          >
            <X size={18} />
          </button>
        </div>

        {/* Lines */}
        <div className="flex-1 overflow-y-auto px-6 py-4 space-y-6">
          {lines.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-full text-neutral-500 gap-4 py-20">
              <ShoppingBag size={40} strokeWidth={1} />
              <p className="italic">Your cart is empty.</p>
            </div>
          ) : (
            lines.map((line) => {
              const img = line.merchandise.product.images.edges[0]?.node;
              return (
                <div key={line.id} className="flex gap-4">
                  <div className="w-20 h-20 rounded-xl overflow-hidden border border-white/10 flex-shrink-0 bg-white/5">
                    {img && (
                      <img
                        src={img.url}
                        alt={img.altText ?? line.merchandise.product.title}
                        className="w-full h-full object-cover"
                      />
                    )}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="font-semibold text-sm leading-snug truncate">
                      {line.merchandise.product.title}
                    </p>
                    {line.merchandise.title !== "Default Title" && (
                      <p className="text-xs text-neutral-400 mt-0.5">{line.merchandise.title}</p>
                    )}
                    <p className="text-sm text-neutral-300 mt-1">
                      {formatPrice(line.merchandise.price.amount, line.merchandise.price.currencyCode)}
                    </p>

                    <div className="flex items-center gap-3 mt-3">
                      <button
                        disabled={loading}
                        onClick={() =>
                          line.quantity === 1
                            ? removeItem(line.id)
                            : updateItem(line.id, line.quantity - 1)
                        }
                        className="w-7 h-7 rounded-full border border-white/20 flex items-center justify-center hover:bg-white/10 transition-colors disabled:opacity-40"
                      >
                        <Minus size={12} />
                      </button>
                      <span className="text-sm w-4 text-center">{line.quantity}</span>
                      <button
                        disabled={loading}
                        onClick={() => updateItem(line.id, line.quantity + 1)}
                        className="w-7 h-7 rounded-full border border-white/20 flex items-center justify-center hover:bg-white/10 transition-colors disabled:opacity-40"
                      >
                        <Plus size={12} />
                      </button>
                    </div>
                  </div>
                  <button
                    onClick={() => removeItem(line.id)}
                    className="self-start mt-1 text-neutral-600 hover:text-white transition-colors"
                  >
                    <X size={14} />
                  </button>
                </div>
              );
            })
          )}
        </div>

        {/* Footer */}
        {lines.length > 0 && (
          <div className="px-6 py-6 border-t border-white/10 space-y-4">
            <div className="flex justify-between items-center">
              <span className="text-neutral-400 text-sm">Total</span>
              <span className="text-xl font-bold">
                {total ? formatPrice(total.amount, total.currencyCode) : "—"}
              </span>
            </div>
            <a
              href={cart?.checkoutUrl ?? "#"}
              target="_blank"
              rel="noopener noreferrer"
              className="block w-full py-4 bg-white text-black text-center font-bold rounded-full hover:bg-neutral-200 transition-colors"
            >
              Checkout →
            </a>
            <p className="text-xs text-neutral-600 text-center">
              Secure checkout powered by Shopify
            </p>
          </div>
        )}
      </div>
    </>
  );
}
