import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, ShoppingBag, Trash2, Plus, Minus, ArrowRight, PackageOpen } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useCart } from '../context/CartContext';

export default function CartDrawer({ isOpen, onClose }) {
  const { items, cartTotal, removeFromCart, updateQuantity, loading } = useCart();

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/60 backdrop-blur-sm z-[90]"
            onClick={onClose}
          />

          {/* Drawer */}
          <motion.div
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ type: 'spring', damping: 25, stiffness: 200 }}
            className="fixed right-0 top-0 h-full w-full max-w-md glass-panel border-l border-white/10 z-[95] flex flex-col"
          >
            {/* Header */}
            <div className="flex items-center justify-between px-6 py-5 border-b border-white/10">
              <div className="flex items-center gap-3">
                <ShoppingBag className="w-5 h-5 text-primary" />
                <h2 className="text-lg font-bold text-white">
                  Cart <span className="text-sm font-normal text-gray-400">({items.length} items)</span>
                </h2>
              </div>
              <button
                onClick={onClose}
                className="p-2 text-gray-400 hover:text-white hover:bg-white/10 rounded-lg transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Items */}
            <div className="flex-1 overflow-y-auto px-6 py-4 space-y-4">
              {loading && (
                <div className="flex justify-center py-12">
                  <div className="w-8 h-8 border-2 border-primary border-t-transparent rounded-full animate-spin" />
                </div>
              )}

              {!loading && items.length === 0 && (
                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="flex flex-col items-center justify-center py-16 text-center"
                >
                  <PackageOpen className="w-16 h-16 text-gray-600 mb-4" />
                  <p className="text-gray-400 font-medium mb-1">Your cart is empty</p>
                  <p className="text-gray-600 text-sm">Add some gaming gear to get started</p>
                  <Link
                    to="/products"
                    onClick={onClose}
                    className="mt-6 btn-gold px-5 py-2.5 rounded-lg text-sm font-semibold inline-flex items-center gap-2"
                  >
                    Browse Products <ArrowRight className="w-4 h-4" />
                  </Link>
                </motion.div>
              )}

              <AnimatePresence initial={false}>
                {items.map((item) => {
                  const p = item.products;
                  const image = p?.images?.[0];
                  const key = item.id || item.product_id;
                  return (
                    <motion.div
                      key={key}
                      layout
                      initial={{ opacity: 0, x: 30 }}
                      animate={{ opacity: 1, x: 0 }}
                      exit={{ opacity: 0, x: -30, height: 0 }}
                      className="flex gap-4 p-3 rounded-xl bg-white/5 border border-white/10 group"
                    >
                      {/* Image */}
                      <div className="w-20 h-20 rounded-lg bg-white/5 flex-shrink-0 overflow-hidden flex items-center justify-center">
                        {image ? (
                          <img src={image} alt={p?.name} className="w-full h-full object-cover" />
                        ) : (
                          <ShoppingBag className="w-8 h-8 text-gray-600" />
                        )}
                      </div>

                      {/* Info */}
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium text-white line-clamp-2 leading-tight mb-1">
                          {p?.name}
                        </p>
                        <p className="text-xs text-gray-500 mb-3">{p?.brand}</p>

                        <div className="flex items-center justify-between">
                          {/* Qty */}
                          <div className="flex items-center gap-1 border border-white/10 rounded-lg overflow-hidden">
                            <button
                              onClick={() => updateQuantity(item.id || item.product_id, item.quantity - 1)}
                              className="px-2.5 py-1.5 text-gray-400 hover:text-white hover:bg-white/10 transition-colors"
                            >
                              <Minus className="w-3 h-3" />
                            </button>
                            <span className="px-2 text-sm text-white font-medium">{item.quantity}</span>
                            <button
                              onClick={() => updateQuantity(item.id || item.product_id, item.quantity + 1)}
                              className="px-2.5 py-1.5 text-gray-400 hover:text-white hover:bg-white/10 transition-colors"
                            >
                              <Plus className="w-3 h-3" />
                            </button>
                          </div>

                          <p className="text-sm font-bold text-white">
                            ₹{((p?.price || 0) * item.quantity).toLocaleString('en-IN')}
                          </p>
                        </div>
                      </div>

                      {/* Delete */}
                      <button
                        onClick={() => removeFromCart(item.id || item.product_id)}
                        className="self-start p-1.5 text-gray-600 hover:text-red-400 hover:bg-red-400/10 rounded-lg transition-colors opacity-0 group-hover:opacity-100"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </motion.div>
                  );
                })}
              </AnimatePresence>
            </div>

            {/* Footer */}
            {items.length > 0 && (
              <div className="border-t border-white/10 px-6 py-5 space-y-4">
                <div className="flex justify-between items-center">
                  <span className="text-gray-400">Subtotal</span>
                  <span className="text-2xl font-bold text-white">
                    ₹{cartTotal.toLocaleString('en-IN')}
                  </span>
                </div>
                <p className="text-xs text-gray-500">
                  {cartTotal > 10000 ? '✅ Free shipping on this order!' : `Add ₹${(10000 - cartTotal).toLocaleString('en-IN')} more for free shipping`}
                </p>
                <button className="w-full btn-gold py-3.5 rounded-xl font-semibold flex items-center justify-center gap-2">
                  Checkout <ArrowRight className="w-4 h-4" />
                </button>
                <Link
                  to="/products"
                  onClick={onClose}
                  className="w-full py-2.5 rounded-xl text-sm text-gray-400 hover:text-white text-center block transition-colors"
                >
                  Continue Shopping
                </Link>
              </div>
            )}
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
